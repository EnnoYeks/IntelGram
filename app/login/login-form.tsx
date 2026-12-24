"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type AuthMode = "signin" | "signup";

interface LoginFormProps {
  nextPath: string;
  initialError?: string;
}

export function LoginForm({ nextPath, initialError = "" }: LoginFormProps) {
  const router = useRouter();
  const [mode, setMode] = useState<AuthMode>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(initialError);
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");

    try {
      const supabase = createClient();

      if (mode === "signin") {
        const { error: authError } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password
        });
        if (authError) {
          setError("Sign-in failed. Check your details and try again.");
          return;
        }
        router.replace(nextPath);
        router.refresh();
        return;
      }

      if (password.length < 8) {
        setError("Use a password with at least 8 characters.");
        return;
      }

      const callbackUrl = new URL("/auth/callback", window.location.origin);
      callbackUrl.searchParams.set("next", nextPath);

      const { data, error: signUpError } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          emailRedirectTo: callbackUrl.toString()
        }
      });

      if (signUpError) {
        setError("Could not create account. Check your email and password and try again.");
        return;
      }

      if (data.session) {
        router.replace(nextPath);
        router.refresh();
        return;
      }

      setNotice("Check your email to confirm your account, then sign in.");
      setPassword("");
      setMode("signin");
    } catch {
      setError("Could not reach sign-in service. Try again.");
    } finally {
      setBusy(false);
    }
  }

  function switchMode(nextMode: AuthMode) {
    setMode(nextMode);
    setError("");
    setNotice("");
  }

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center px-5 py-10">
      <Link
        className="w-fit text-sm font-semibold tracking-[0.2em] text-brand-soft"
        href="/"
      >
        INTELGRAM
      </Link>
      <h1 className="mt-4 text-3xl font-semibold text-balance">
        {mode === "signin" ? "Sign in" : "Create trader account"}
      </h1>
      <p className="mt-2 text-sm leading-6 text-muted text-pretty">
        {mode === "signin"
          ? "Sign in with email and password to view listings, publish goods, or open your shop."
          : "Sign up with email and password to post a photo, price, and area."}
      </p>

      <div
        aria-label="Account action"
        className="mt-6 grid grid-cols-2 gap-2 rounded-xl border border-line bg-surface p-1"
        role="tablist"
      >
        <button
          aria-selected={mode === "signin"}
          className={`min-h-11 rounded-lg px-3 text-sm font-semibold ${
            mode === "signin" ? "bg-brand text-ink" : "text-muted"
          }`}
          onClick={() => switchMode("signin")}
          role="tab"
          type="button"
        >
          Sign in
        </button>
        <button
          aria-selected={mode === "signup"}
          className={`min-h-11 rounded-lg px-3 text-sm font-semibold ${
            mode === "signup" ? "bg-brand text-ink" : "text-muted"
          }`}
          onClick={() => switchMode("signup")}
          role="tab"
          type="button"
        >
          Create account
        </button>
      </div>

      <form className="mt-6 space-y-4" onSubmit={submit}>
        <label className="block text-sm font-medium" htmlFor="auth-email">
          Email
          <input
            autoComplete="email"
            className="mt-2 min-h-11 w-full rounded-xl border border-line bg-surface px-4 py-3 text-foreground placeholder:text-muted/70"
            id="auth-email"
            onChange={(e) => setEmail(e.target.value)}
            required
            type="email"
            value={email}
          />
        </label>

        <label className="block text-sm font-medium" htmlFor="auth-password">
          Password
          <input
            autoComplete={mode === "signin" ? "current-password" : "new-password"}
            className="mt-2 min-h-11 w-full rounded-xl border border-line bg-surface px-4 py-3 text-foreground placeholder:text-muted/70"
            id="auth-password"
            minLength={mode === "signup" ? 8 : undefined}
            onChange={(e) => setPassword(e.target.value)}
            required
            type="password"
            value={password}
          />
        </label>

        {mode === "signup" ? (
          <p className="text-xs text-muted">Minimum 8 characters.</p>
        ) : null}

        {notice ? (
          <p
            className="rounded-xl border border-line bg-surface px-4 py-3 text-sm text-brand-soft"
            role="status"
          >
            {notice}
          </p>
        ) : null}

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
          {busy
            ? mode === "signin"
              ? "Signing in…"
              : "Creating account…"
            : mode === "signin"
              ? "Sign in"
              : "Create account"}
        </button>
      </form>
    </main>
  );
}
