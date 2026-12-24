import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import {
  hasPublicSupabaseEnv,
  isPhotoKeyOwnedByUser,
  listingInputSchema
} from "@/lib/validation";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (!hasPublicSupabaseEnv()) {
    return NextResponse.json(
      { error: "Database is not configured yet." },
      { status: 503 }
    );
  }

  const supabase = await createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Sign in to publish a good." }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid listing request." }, { status: 400 });
  }

  const parsed = listingInputSchema.safeParse(body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]?.message ?? "Check the listing details and try again.";
    return NextResponse.json({ error: firstIssue }, { status: 400 });
  }

  if (!isPhotoKeyOwnedByUser(parsed.data.photo_key, user.id)) {
    return NextResponse.json(
      { error: "Upload a fresh photo with your account before publishing." },
      { status: 403 }
    );
  }

  const { data, error } = await supabase
    .from("listings")
    .insert({
      seller_id: user.id,
      title: parsed.data.title,
      price_ugx: parsed.data.price_ugx,
      area: parsed.data.area,
      photo_key: parsed.data.photo_key
    })
    .select("id")
    .single();

  if (error || !data) {
    return NextResponse.json(
      { error: "Could not publish. Check the details and try again." },
      { status: 500 }
    );
  }

  return NextResponse.json({ id: data.id }, { status: 201 });
}
