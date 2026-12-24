"use client";

const MAX_DIMENSION = 1200;
const TARGET_MAX_BYTES = 600 * 1024;
const QUALITIES = [0.8, 0.65, 0.5];

export interface CompressedPhoto {
  blob: Blob;
  contentType: "image/webp" | "image/jpeg";
  filename: string;
}

function loadImageElement(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("Could not read that image. Choose a JPEG, PNG, or WebP photo."));
    };
    img.src = objectUrl;
  });
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  mimeType: "image/webp" | "image/jpeg",
  quality: number
): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), mimeType, quality);
  });
}

export async function compressListingPhoto(file: File): Promise<CompressedPhoto> {
  if (!file.type.startsWith("image/")) {
    throw new Error("Choose an image file (JPEG, PNG, or WebP).");
  }

  const img = await loadImageElement(file);
  const scale = Math.min(1, MAX_DIMENSION / Math.max(img.naturalWidth, img.naturalHeight));
  const width = Math.max(1, Math.round(img.naturalWidth * scale));
  const height = Math.max(1, Math.round(img.naturalHeight * scale));

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Could not compress photo on this browser.");
  }
  ctx.drawImage(img, 0, 0, width, height);

  let selected: Blob | null = null;
  let contentType: "image/webp" | "image/jpeg" = "image/webp";

  for (const mime of ["image/webp", "image/jpeg"] as const) {
    for (const quality of QUALITIES) {
      const candidate = await canvasToBlob(canvas, mime, quality);
      if (!candidate || candidate.type !== mime) {
        break;
      }
      selected = candidate;
      contentType = mime;
      if (candidate.size <= TARGET_MAX_BYTES) {
        break;
      }
    }
    if (selected) break;
  }

  if (!selected) {
    throw new Error("Could not compress photo to JPEG or WebP.");
  }

  const ext = contentType === "image/webp" ? "webp" : "jpg";
  return {
    blob: selected,
    contentType,
    filename: `listing.${ext}`
  };
}
