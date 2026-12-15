import Link from "next/link";

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col justify-center px-6 py-16">
      <p className="text-sm font-semibold tracking-[0.2em] text-blue-300">INTELGRAM</p>
      <h1 className="mt-4 text-4xl font-semibold tracking-tight sm:text-5xl">Who is selling right now.</h1>
      <p className="mt-4 max-w-xl leading-7 text-slate-300">
        Post a photo and a price. Go live on the map. Buyers message you in the app.
      </p>
      <div className="mt-8 flex gap-3">
        <Link className="w-fit rounded-xl bg-blue-500 px-5 py-3 font-semibold text-white" href="/publish">
          Publish a good
        </Link>
        <Link className="w-fit rounded-xl border border-slate-700 px-5 py-3 font-semibold text-white" href="/login">
          Sign in
        </Link>
      </div>
    </main>
  );
}
