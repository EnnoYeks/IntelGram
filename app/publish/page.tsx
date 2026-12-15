"use client";

import {FormEvent, useState} from "react";
import {useRouter} from "next/navigation";
import {createClient} from "@/lib/supabase/client";

export default function PublishPage() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [price, setPrice] = useState("");
  const [area, setArea] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");

    const supabase = createClient();
    const {data: {user}} = await supabase.auth.getUser();
    if (!user) {
      router.replace("/login");
      return;
    }

    const priceUgx = Number(price);
    if (!Number.isInteger(priceUgx) || priceUgx <= 0) {
      setBusy(false);
      setError("Enter a whole price in UGX.");
      return;
    }

    const {error: insertError} = await supabase.from("listings").insert({
      seller_id: user.id,
      title: title.trim(),
      price_ugx: priceUgx,
      area: area.trim(),
    });

    setBusy(false);
    if (insertError) {
      setError("Could not publish. Check the details and try again.");
      return;
    }

    router.replace("/");
    router.refresh();
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-6 py-12">
      <p className="text-sm font-semibold tracking-[0.2em] text-blue-300">INTELGRAM</p>
      <h1 className="mt-4 text-3xl font-semibold">Publish a good</h1>
      <p className="mt-2 text-sm leading-6 text-slate-300">
        Photo comes next. A post needs a title, a UGX price, and the market or area.
      </p>
      <form className="mt-8 space-y-4" onSubmit={submit}>
        <label className="block text-sm font-medium">
          Title
          <input
            className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-900 px-4 py-3"
            onChange={(e) => setTitle(e.target.value)}
            required
            value={title}
          />
        </label>
        <label className="block text-sm font-medium">
          Price (UGX)
          <input
            className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-900 px-4 py-3"
            inputMode="numeric"
            min={1}
            onChange={(e) => setPrice(e.target.value)}
            required
            type="number"
            value={price}
          />
        </label>
        <label className="block text-sm font-medium">
          Area
          <input
            className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-900 px-4 py-3"
            onChange={(e) => setArea(e.target.value)}
            placeholder="Market or neighbourhood"
            required
            value={area}
          />
        </label>
        {error ? <p className="text-sm text-rose-300" role="alert">{error}</p> : null}
        <button
          className="w-full rounded-xl bg-blue-500 px-4 py-3 font-semibold text-white disabled:opacity-60"
          disabled={busy}
          type="submit"
        >
          {busy ? "Publishing…" : "Publish"}
        </button>
      </form>
    </main>
  );
}
