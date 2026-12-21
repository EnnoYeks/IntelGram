import Link from "next/link";

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col justify-center px-6 py-16">
      <img alt="IntelGram" className="size-28" height={112} src="/icon.png" width={112} />
      <p className="mt-6 text-sm font-semibold tracking-[0.2em] text-brand-soft">INTELGRAM</p>
      <h1 className="mt-4 text-4xl font-semibold tracking-tight sm:text-5xl">Who is selling right now.</h1>
      <p className="mt-4 max-w-xl leading-7 text-muted">
        Post a photo and a price. Go live on the map. Buyers message you in the app.
      </p>
      <div className="mt-8 flex gap-3">
        <Link className="w-fit rounded-xl bg-brand px-5 py-3 font-semibold text-ink" href="/publish">
          Publish a good
        </Link>
        <Link className="w-fit rounded-xl border border-line px-5 py-3 font-semibold text-foreground" href="/login">
          Sign in
        </Link>
      </div>
    </main>
  );
}
