import { describe, expect, it } from "vitest";
import { getPhotoUrl, sanitizePhotoKey, signR2PutRequest } from "@/lib/r2";

describe("R2 helpers", () => {
  it("sanitizes valid photo keys and rejects traversal", () => {
    expect(sanitizePhotoKey("listings/a/b.webp")).toBe("listings/a/b.webp");
    expect(sanitizePhotoKey("/leading.webp")).toBeNull();
    expect(sanitizePhotoKey("listings/../b.webp")).toBeNull();
    expect(sanitizePhotoKey("listings/a\\b.webp")).toBeNull();
    expect(sanitizePhotoKey("   ")).toBeNull();
  });

  it("builds public photo URLs safely", () => {
    expect(getPhotoUrl("listings/a/b.webp", "https://cdn.example.com/")).toBe(
      "https://cdn.example.com/listings/a/b.webp"
    );
    expect(getPhotoUrl(null, "https://cdn.example.com")).toBeNull();
    expect(getPhotoUrl("listings/../b.webp", "https://cdn.example.com")).toBeNull();
    expect(getPhotoUrl("listings/a/b.webp", "javascript:alert(1)")).toBeNull();
  });

  it("produces deterministic AWS4-HMAC-SHA256 headers for R2 PUT", () => {
    const signed = signR2PutRequest({
      config: {
        accountId: "acct123",
        accessKeyId: "AKIAEXAMPLE",
        secretAccessKey: "secret-key",
        bucketName: "intelgram-media"
      },
      key: "listings/user/item.webp",
      body: new Uint8Array([1, 2, 3]),
      contentType: "image/webp",
      now: new Date("2026-12-24T09:00:00.000Z")
    });

    expect(signed.url).toBe(
      "https://acct123.r2.cloudflarestorage.com/intelgram-media/listings/user/item.webp"
    );
    expect(signed.headers["x-amz-date"]).toBe("20261224T090000Z");
    expect(signed.headers["Content-Type"]).toBe("image/webp");
    expect(signed.headers.Authorization).toMatch(
      /^AWS4-HMAC-SHA256 Credential=AKIAEXAMPLE\/20261224\/auto\/s3\/aws4_request, SignedHeaders=content-type;host;x-amz-content-sha256;x-amz-date, Signature=[0-9a-f]{64}$/
    );
  });
});
