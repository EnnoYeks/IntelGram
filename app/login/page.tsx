import type { Metadata } from "next";
import { safeRedirectPath } from "@/lib/validation";
import { LoginForm } from "./login-form";

export const metadata: Metadata = {
  title: "Sign in — IntelGram",
  description: "Sign in or create a trader account on IntelGram."
};

interface LoginPageProps {
  searchParams: Promise<{ next?: string | string[]; error?: string | string[] }>;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const rawNext = Array.isArray(params.next) ? params.next[0] : params.next;
  const rawError = Array.isArray(params.error) ? params.error[0] : params.error;
  const nextPath = safeRedirectPath(rawNext, "/");
  const initialError =
    rawError === "confirmation_failed" || rawError === "missing_code"
      ? "Email confirmation link expired or was invalid. Sign in or try again."
      : "";

  return <LoginForm initialError={initialError} nextPath={nextPath} />;
}
