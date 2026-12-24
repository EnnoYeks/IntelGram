import { z } from "zod";

export const MAX_LISTING_PHOTO_BYTES = 2 * 1024 * 1024;
export const LISTING_PHOTO_KEY_PATTERN =
  /^listings\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|webp)$/i;

export const listingInputSchema = z.object({
  title: z.string().trim().min(1, "Enter a title.").max(120, "Title must be 120 characters or less."),
  price_ugx: z
    .number()
    .int("Enter a whole price in UGX.")
    .positive("Price must be greater than 0 UGX.")
    .max(2_147_483_647, "Price is too large."),
  area: z
    .string()
    .trim()
    .min(1, "Enter the market or area.")
    .max(80, "Area must be 80 characters or less."),
  photo_key: z
    .string()
    .trim()
    .min(1, "Add a photo before publishing.")
    .regex(LISTING_PHOTO_KEY_PATTERN, "Upload a valid listing photo before publishing.")
});

export type ListingInput = z.infer<typeof listingInputSchema>;

export function isPhotoKeyOwnedByUser(photoKey: string, userId: string): boolean {
  if (!LISTING_PHOTO_KEY_PATTERN.test(photoKey)) return false;
  return photoKey.toLowerCase().startsWith(`listings/${userId.toLowerCase()}/`);
}

export function safeRedirectPath(value: string | null | undefined, fallback = "/"): string {
  if (!value) return fallback;
  if (!value.startsWith("/") || value.startsWith("//")) return fallback;
  if (value.includes("\\") || /[\u0000-\u001f\u007f]/.test(value)) return fallback;
  return value;
}

export interface AllowedImageType {
  contentType: "image/jpeg" | "image/webp";
  extension: "jpg" | "webp";
}

export function detectAllowedImageType(bytes: Uint8Array): AllowedImageType | null {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return { contentType: "image/jpeg", extension: "jpg" };
  }
  if (
    bytes.length >= 12 &&
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return { contentType: "image/webp", extension: "webp" };
  }
  return null;
}

export function hasPublicSupabaseEnv(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  );
}
