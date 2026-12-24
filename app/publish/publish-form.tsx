"use client";

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { compressListingPhoto } from "@/lib/image-compress";
import { parsePositiveUgx } from "@/lib/money";
import { createClient } from "@/lib/supabase/client";

export function PublishForm() {
  const router = useRouter();
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [price, setPrice] = useState("");
  const [area, setArea] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!photoFile) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(photoFile);
    setPreviewUrl(url);
    return () => {
      URL.revokeObjectURL(url);
    };
  }, [photoFile]);

  function onPhotoChange(event: ChangeEvent<HTMLInputElement>) {
    setError("");
    const file = event.target.files?.[0] ?? null;
    setPhotoFile(file);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");

    try {
      const supabase = createClient();
      const {
        data: { user }
      } = await supabase.auth.getUser();

      if (!user) {
        setBusy(false);
        router.replace("/login?next=/publish");
        return;
      }

      if (!photoFile) {
        setError("Add a photo before publishing.");
        return;
      }

      const trimmedTitle = title.trim();
      if (!trimmedTitle) {
        setError("Enter a title.");
        return;
      }

      const priceUgx = parsePositiveUgx(price);
      if (priceUgx === null) {
        setError("Enter a whole price in UGX.");
        return;
      }

      const trimmedArea = area.trim();
      if (!trimmedArea) {
        setError("Enter the market or area.");
        return;
      }

      const compressed = await compressListingPhoto(photoFile);
      const formData = new FormData();
      formData.append("file", compressed.blob, compressed.filename);

      const uploadResponse = await fetch("/api/uploads/listing-photo", {
        method: "POST",
        body: formData
      });

      if (uploadResponse.status === 401) {
        setBusy(false);
        router.replace("/login?next=/publish");
        return;
      }

      const uploadPayload = (await uploadResponse.json().catch(() => null)) as {
        photoKey?: string;
        error?: string;
      } | null;

      const photoKey = uploadPayload?.photoKey?.trim() ?? "";
      if (!uploadResponse.ok || !photoKey) {
        setError(uploadPayload?.error ?? "Could not upload photo. Try again.");
        return;
      }

      const createResponse = await fetch("/api/listings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: trimmedTitle,
          price_ugx: priceUgx,
          area: trimmedArea,
          photo_key: photoKey
        })
      });

      if (createResponse.status === 401) {
        setBusy(false);
        router.replace("/login?next=/publish");
        return;
      }

      if (!createResponse.ok) {
        const createPayload = (await createResponse.json().catch(() => null)) as {
          error?: string;
        } | null;
        setError(createPayload?.error ?? "Could not publish. Check the details and try again.");
        return;
      }

      router.replace("/");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not publish. Check your connection and try again."
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center px-5 py-10">
      <Link
        className="w-fit text-sm font-semibold tracking-[0.2em] text-brand-soft"
        href="/"
      >
        INTELGRAM
      </Link>
      <h1 className="mt-4 text-3xl font-semibold text-balance">Publish a good</h1>
      <p className="mt-2 text-sm leading-6 text-muted text-pretty">
        Add a photo, title, whole UGX price, and the public market or area. Photos are compressed
        on your phone before upload.
      </p>

      <form className="mt-6 space-y-4" onSubmit={submit}>
        <label className="block text-sm font-medium" htmlFor="listing-photo">
          Photo
          <input
            accept="image/jpeg,image/png,image/webp"
            className="mt-2 block min-h-11 w-full rounded-xl border border-line bg-surface px-3 py-2.5 text-sm text-muted file:mr-3 file:min-h-8 file:rounded-lg file:border-0 file:bg-brand file:px-3 file:py-1 file:text-xs file:font-semibold file:text-ink"
            id="listing-photo"
            onChange={onPhotoChange}
            required
            type="file"
          />
        </label>

        {previewUrl ? (
          <div className="overflow-hidden rounded-xl border border-line bg-surface">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              alt="Selected good preview"
              className="aspect-[4/3] w-full object-cover"
              src={previewUrl}
            />
          </div>
        ) : null}

        <label className="block text-sm font-medium" htmlFor="listing-title">
          Title
          <input
            className="mt-2 min-h-11 w-full rounded-xl border border-line bg-surface px-4 py-3 text-foreground"
            id="listing-title"
            maxLength={120}
            onChange={(e) => setTitle(e.target.value)}
            required
            value={title}
          />
        </label>

        <label className="block text-sm font-medium" htmlFor="listing-price">
          Price (UGX)
          <input
            className="mt-2 min-h-11 w-full rounded-xl border border-line bg-surface px-4 py-3 text-foreground tabular-nums"
            id="listing-price"
            inputMode="numeric"
            min={1}
            onChange={(e) => setPrice(e.target.value)}
            required
            step={1}
            type="number"
            value={price}
          />
        </label>

        <label className="block text-sm font-medium" htmlFor="listing-area">
          Area
          <input
            className="mt-2 min-h-11 w-full rounded-xl border border-line bg-surface px-4 py-3 text-foreground placeholder:text-muted/70"
            id="listing-area"
            maxLength={80}
            onChange={(e) => setArea(e.target.value)}
            placeholder="Market or neighbourhood"
            required
            value={area}
          />
        </label>

        {error ? (
          <p className="text-sm text-rose-300" role="alert">
            {error}
          </p>
        ) : null}

        <button
          className="min-h-11 w-full rounded-xl bg-brand px-4 py-3 font-semibold text-ink disabled:opacity-60"
          disabled={busy}
          type="submit"
        >
          {busy ? "Publishing…" : "Publish"}
        </button>
      </form>
    </main>
  );
}
