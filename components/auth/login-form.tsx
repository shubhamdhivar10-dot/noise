"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { AlertTriangle, CheckCircle2, Eye, EyeOff, LockKeyhole, LogIn, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FieldError, Input, Label } from "@/components/ui/form";
import { Spinner } from "@/components/ui/spinner";
import { signInAction } from "@/lib/actions/auth";

export function LoginForm({
  next,
  registered,
  prefillEmail,
  errorCode,
  notice,
}: {
  next?: string;
  registered?: boolean;
  prefillEmail?: string;
  errorCode?: string;
  notice?: string;
}) {
  const router = useRouter();
  const [email, setEmail] = useState(prefillEmail ?? "");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const callbackError =
    errorCode === "callback"
      ? "That confirmation link is invalid or has expired. Try signing in, or register again to receive a new link."
      : errorCode === "setup"
        ? "NoiseWatch is not connected to its database yet. Please try again once setup is complete."
        : null;

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);
    setFieldErrors({});
    startTransition(async () => {
      const result = await signInAction({ email, password, next });
      if (!result.ok) {
        setFormError(result.error ?? "We couldn't sign you in.");
        setFieldErrors(result.fieldErrors ?? {});
        return;
      }
      router.replace(result.data?.redirectTo ?? "/dashboard");
      router.refresh();
    });
  };

  return (
    <div className="rounded-3xl border border-navy-100 bg-white p-7 shadow-[0_24px_60px_-30px_rgba(8,22,40,0.35)] sm:p-8">
      <div className="mb-6">
        <h2 className="font-display text-2xl font-extrabold tracking-tight text-navy-900">Welcome back</h2>
        <p className="mt-1.5 text-sm text-navy-500">Sign in to track complaints and report new noise issues.</p>
      </div>

      {registered ? (
        <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800" role="status">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          <span>Account created. If your email needs confirming, click the link in your inbox, then sign in.</span>
        </div>
      ) : null}

      {notice ? (
        <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900" role="status">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{notice}</span>
        </div>
      ) : null}

      {callbackError ? (
        <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700" role="alert">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{callbackError}</span>
        </div>
      ) : null}

      {formError ? (
        <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700" role="alert">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{formError}</span>
        </div>
      ) : null}

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div>
          <Label htmlFor="email">Email address</Label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-navy-400" />
            <Input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="pl-10"
              aria-invalid={Boolean(fieldErrors.email)}
              aria-describedby={fieldErrors.email ? "email-error" : undefined}
              required
            />
          </div>
          <FieldError id="email-error" message={fieldErrors.email} />
        </div>

        <div>
          <div className="flex items-center justify-between">
            <Label htmlFor="password">Password</Label>
          </div>
          <div className="relative">
            <LockKeyhole className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-navy-400" />
            <Input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="Enter your password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="pl-10 pr-11"
              aria-invalid={Boolean(fieldErrors.password)}
              aria-describedby={fieldErrors.password ? "password-error" : undefined}
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-2 text-navy-400 transition hover:bg-navy-50 hover:text-navy-700"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          <FieldError id="password-error" message={fieldErrors.password} />
        </div>

        <Button type="submit" size="lg" className="w-full" disabled={pending}>
          {pending ? <Spinner className="h-4 w-4" /> : <LogIn className="h-4 w-4" />}
          {pending ? "Signing in…" : "Sign in"}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-navy-500">
        New to NoiseWatch?{" "}
        <Link href="/register" className="font-semibold text-teal-600 underline-offset-4 hover:underline">
          Create a citizen account
        </Link>
      </p>
    </div>
  );
}
