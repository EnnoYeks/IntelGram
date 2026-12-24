import { createHash, createHmac } from "node:crypto";

export interface R2Config {
  accountId: string;
  accessKeyId: string;
  secretAccessKey: string;
  bucketName: string;
  publicBaseUrl: string | null;
}

export function getR2Config(): R2Config | null {
  const accountId = process.env.R2_ACCOUNT_ID?.trim();
  const accessKeyId = process.env.R2_ACCESS_KEY_ID?.trim();
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY?.trim();
  const bucketName = process.env.R2_BUCKET_NAME?.trim();
  if (!accountId || !accessKeyId || !secretAccessKey || !bucketName) return null;

  const rawBase = process.env.R2_PUBLIC_BASE_URL?.trim();
  let publicBaseUrl: string | null = null;
  if (rawBase) {
    try {
      const parsed = new URL(rawBase);
      if (parsed.protocol === "https:" || parsed.protocol === "http:") {
        publicBaseUrl = parsed.toString().replace(/\/+$/, "");
      }
    } catch {
      publicBaseUrl = null;
    }
  }

  return {
    accountId,
    accessKeyId,
    secretAccessKey,
    bucketName,
    publicBaseUrl
  };
}

function encodeRfc3986Segment(value: string): string {
  return encodeURIComponent(value).replace(/[!'()*]/g, (char) =>
    `%${char.charCodeAt(0).toString(16).toUpperCase()}`
  );
}

export function sanitizePhotoKey(photoKey: string): string | null {
  const trimmed = photoKey.trim();
  if (!trimmed || trimmed.startsWith("/") || trimmed.includes("\\") || trimmed.includes("..")) {
    return null;
  }
  if (/[\s\u0000-\u001f\u007f]/.test(trimmed)) return null;
  return trimmed;
}

export function getPhotoUrl(
  photoKey: string | null | undefined,
  baseUrlOverride?: string | null
): string | null {
  if (!photoKey) return null;
  const safeKey = sanitizePhotoKey(photoKey);
  if (!safeKey) return null;

  const rawBase = (baseUrlOverride ?? process.env.R2_PUBLIC_BASE_URL)?.trim();
  if (!rawBase) return null;

  try {
    const parsed = new URL(rawBase);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return null;
    const base = parsed.toString().replace(/\/+$/, "");
    const encodedKey = safeKey.split("/").map(encodeRfc3986Segment).join("/");
    return `${base}/${encodedKey}`;
  } catch {
    return null;
  }
}

function sha256Hex(data: Uint8Array | string): string {
  return createHash("sha256").update(data).digest("hex");
}

function hmacSha256(key: Buffer | string, data: string): Buffer {
  return createHmac("sha256", key).update(data).digest();
}

export function formatAmzDate(date: Date): { amzDate: string; dateStamp: string } {
  const iso = date.toISOString().replace(/[:-]|\.\d{3}/g, "");
  return {
    amzDate: iso,
    dateStamp: iso.slice(0, 8)
  };
}

export interface SignedR2PutRequest {
  url: string;
  headers: Record<string, string>;
}

export function signR2PutRequest(params: {
  config: Pick<R2Config, "accountId" | "accessKeyId" | "secretAccessKey" | "bucketName">;
  key: string;
  body: Uint8Array;
  contentType: string;
  now?: Date;
}): SignedR2PutRequest {
  const safeKey = sanitizePhotoKey(params.key);
  if (!safeKey) {
    throw new Error("Invalid R2 object key.");
  }

  const host = `${params.config.accountId}.r2.cloudflarestorage.com`;
  const encodedBucket = encodeRfc3986Segment(params.config.bucketName);
  const encodedKey = safeKey.split("/").map(encodeRfc3986Segment).join("/");
  const canonicalUri = `/${encodedBucket}/${encodedKey}`;
  const url = `https://${host}${canonicalUri}`;

  const { amzDate, dateStamp } = formatAmzDate(params.now ?? new Date());
  const payloadHash = sha256Hex(params.body);
  const region = "auto";
  const service = "s3";

  const canonicalHeaders =
    `content-type:${params.contentType}\n` +
    `host:${host}\n` +
    `x-amz-content-sha256:${payloadHash}\n` +
    `x-amz-date:${amzDate}\n`;
  const signedHeaders = "content-type;host;x-amz-content-sha256;x-amz-date";

  const canonicalRequest = [
    "PUT",
    canonicalUri,
    "",
    canonicalHeaders,
    signedHeaders,
    payloadHash
  ].join("\n");

  const credentialScope = `${dateStamp}/${region}/${service}/aws4_request`;
  const stringToSign = [
    "AWS4-HMAC-SHA256",
    amzDate,
    credentialScope,
    sha256Hex(canonicalRequest)
  ].join("\n");

  const kDate = hmacSha256(`AWS4${params.config.secretAccessKey}`, dateStamp);
  const kRegion = hmacSha256(kDate, region);
  const kService = hmacSha256(kRegion, service);
  const kSigning = hmacSha256(kService, "aws4_request");
  const signature = createHmac("sha256", kSigning).update(stringToSign).digest("hex");

  const authorization =
    `AWS4-HMAC-SHA256 Credential=${params.config.accessKeyId}/${credentialScope}, ` +
    `SignedHeaders=${signedHeaders}, Signature=${signature}`;

  return {
    url,
    headers: {
      "Content-Type": params.contentType,
      "x-amz-content-sha256": payloadHash,
      "x-amz-date": amzDate,
      Authorization: authorization,
      "Cache-Control": "public, max-age=31536000, immutable"
    }
  };
}

export async function putObjectToR2(params: {
  config: R2Config;
  key: string;
  body: Uint8Array;
  contentType: "image/jpeg" | "image/webp";
}): Promise<void> {
  const signed = signR2PutRequest(params);
  const response = await fetch(signed.url, {
    method: "PUT",
    headers: signed.headers,
    body: Buffer.from(params.body)
  });
  if (!response.ok) {
    throw new Error(`R2 upload failed with status ${response.status}.`);
  }
}
