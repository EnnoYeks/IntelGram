import { describe, expect, it } from "vitest";
import {
  detectAllowedImageType,
  isPhotoKeyOwnedByUser,
  listingInputSchema,
  safeRedirectPath
} from "@/lib/validation";

const USER_ID = "10000000-0000-4000-8000-000000000001";
const OTHER_USER_ID = "20000000-0000-4000-8000-000000000002";
const PHOTO_ID = "30000000-0000-4000-8000-000000000003";
const VALID_KEY = `listings/${USER_ID}/${PHOTO_ID}.webp`;

describe("listingInputSchema", () => {
  it("accepts a valid listing with required photo_key", () => {
    const parsed = listingInputSchema.safeParse({
      title: "Fresh tomatoes",
      price_ugx: 15000,
      area: "Central market",
      photo_key: VALID_KEY
    });
    expect(parsed.success).toBe(true);
  });

  it("rejects empty photo_key", () => {
    const parsed = listingInputSchema.safeParse({
      title: "Fresh tomatoes",
      price_ugx: 15000,
      area: "Central market",
      photo_key: ""
    });
    expect(parsed.success).toBe(false);
  });

  it("rejects fractional or zero UGX prices", () => {
    expect(
      listingInputSchema.safeParse({
        title: "Beans",
        price_ugx: 0,
        area: "Main stage",
        photo_key: VALID_KEY
      }).success
    ).toBe(false);
    expect(
      listingInputSchema.safeParse({
        title: "Beans",
        price_ugx: 1500.5,
        area: "Main stage",
        photo_key: VALID_KEY
      }).success
    ).toBe(false);
  });
});

describe("isPhotoKeyOwnedByUser", () => {
  it("allows only keys prefixed with the user id", () => {
    expect(isPhotoKeyOwnedByUser(VALID_KEY, USER_ID)).toBe(true);
    expect(isPhotoKeyOwnedByUser(VALID_KEY, OTHER_USER_ID)).toBe(false);
    expect(isPhotoKeyOwnedByUser("listings/../secret.webp", USER_ID)).toBe(false);
  });
});

describe("safeRedirectPath", () => {
  it("allows local paths and blocks open redirects", () => {
    expect(safeRedirectPath("/publish")).toBe("/publish");
    expect(safeRedirectPath("/login?next=/publish")).toBe("/login?next=/publish");
    expect(safeRedirectPath("https://evil.example")).toBe("/");
    expect(safeRedirectPath("//evil.example")).toBe("/");
    expect(safeRedirectPath("/\\evil.example")).toBe("/");
    expect(safeRedirectPath(undefined)).toBe("/");
  });
});

describe("detectAllowedImageType", () => {
  it("detects JPEG and WebP magic bytes and rejects others", () => {
    expect(detectAllowedImageType(new Uint8Array([0xff, 0xd8, 0xff, 0xe0]))).toEqual({
      contentType: "image/jpeg",
      extension: "jpg"
    });
    expect(
      detectAllowedImageType(
        new Uint8Array([0x52, 0x49, 0x46, 0x46, 0x00, 0x00, 0x00, 0x00, 0x57, 0x45, 0x42, 0x50])
      )
    ).toEqual({
      contentType: "image/webp",
      extension: "webp"
    });
    expect(detectAllowedImageType(new Uint8Array([0x89, 0x50, 0x4e, 0x47]))).toBeNull();
  });
});
