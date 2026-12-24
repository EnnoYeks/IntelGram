import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { getPhotoUrl, getR2Config, putObjectToR2 } from "@/lib/r2";
import { createClient } from "@/lib/supabase/server";
import {
  detectAllowedImageType,
  hasPublicSupabaseEnv,
  MAX_LISTING_PHOTO_BYTES
} from "@/lib/validation";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (!hasPublicSupabaseEnv()) {
    return NextResponse.json(
      { error: "Sign-in service is not configured yet." },
      { status: 503 }
    );
  }

  const supabase = await createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Sign in to upload a photo." }, { status: 401 });
  }

  const r2Config = getR2Config();
  if (!r2Config) {
    return NextResponse.json(
      { error: "Photo storage is not configured yet." },
      { status: 503 }
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "Send a valid photo upload." }, { status: 400 });
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Add a photo before publishing." }, { status: 400 });
  }

  if (file.size === 0 || file.size > MAX_LISTING_PHOTO_BYTES) {
    return NextResponse.json(
      { error: "Photo must be under 2 MB after compression." },
      { status: 400 }
    );
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  const detected = detectAllowedImageType(bytes);
  if (!detected) {
    return NextResponse.json(
      { error: "Only JPEG and WebP photos are allowed." },
      { status: 400 }
    );
  }

  const photoKey = `listings/${user.id}/${randomUUID()}.${detected.extension}`;

  try {
    await putObjectToR2({
      config: r2Config,
      key: photoKey,
      body: bytes,
      contentType: detected.contentType
    });
  } catch {
    return NextResponse.json(
      { error: "Could not save photo right now. Try again." },
      { status: 502 }
    );
  }

  return NextResponse.json(
    {
      photoKey,
      photoUrl: getPhotoUrl(photoKey, r2Config.publicBaseUrl)
    },
    { status: 201 }
  );
}
