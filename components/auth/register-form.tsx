"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { AlertTriangle, Eye, EyeOff, LockKeyhole, Mail, MapPin, UserPlus, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FieldError, FieldHint, Input, Label } from "@/components/ui/form";
import { Spinner } from "@/components/ui/spinner";
import { signUpAction } from "@/lib/actions/auth";

export function RegisterForm() {
  const router = useRouter();
  const [values, setValues] = useState({
    fullName: "",
    email: "",
    locality: "",
    password: "",
    confirmPassword: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const update = (key: keyof typeof values) => (event: React.ChangeEvent<HTMLInputElement>) =>
    setValues((current) => ({ ...current, [key]: event.target.value }));

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);
    setFieldErrors({});
    startTransition(async () => {
      const result = await signUpAction(values);
      if (!result.ok) {
        setFormError(result.error ?? "We couldn't create your account.");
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
        <h2 className="font-display text-2xl font-extrabold tracking-tight text-navy-900">Create your account</h2>
        <p className="mt-1.5 text-sm text-navy-500">Report noise issues in your locality and follow every update.</p>
      </div>

      {formError ? (
        <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700" role="alert">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{formError}</span>
        </div>
      ) : null}

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div>
          <Label htmlFor="fullName">Full name</Label>
          <div className="relative">
            <UserRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-navy-400" />
            <Input
              id="fullName"
              name="fullName"
              autoComplete="name"
              placeholder="e.g. Anaya Sharma"
              value={values.fullName}
              onChange={update("fullName")}
              className="pl-10"
              aria-invalid={Boolean(fieldErrors.fullName)}
              aria-describedby={fieldErrors.fullName ? "fullName-error" : undefined}
              required
            />
          </div>
          <FieldError id="fullName-error" message={fieldErrors.fullName} />
        </div>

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
              value={values.email}
              onChange={update("email")}
              className="pl-10"
              aria-invalid={Boolean(fieldErrors.email)}
              aria-describedby={fieldErrors.email ? "email-error" : undefined}
              required
            />
          </div>
          <FieldError id="email-error" message={fieldErrors.email} />
        </div>

        <div>
          <Label htmlFor="locality">
            Locality <span className="font-normal text-navy-400">(optional)</span>
          </Label>
          <div className="relative">
            <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-navy-400" />
            <Input
              id="locality"
              name="locality"
              autoComplete="address-level2"
              placeholder="Neighborhood or city"
              value={values.locality}
              onChange={update("locality")}
              className="pl-10"
              aria-invalid={Boolean(fieldErrors.locality)}
            />
          </div>
          <FieldError id="locality-error" message={fieldErrors.locality} />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="password">Password</Label>
            <div className="relative">
              <LockKeyhole className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-navy-400" />
              <Input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                placeholder="Min 8 chars, letter + number"
                value={values.password}
                onChange={update("password")}
                className="pl-10 pr-11"
                aria-invalid={Boolean(fieldErrors.password)}
                aria-describedby={fieldErrors.password ? "password-error" : "password-hint"}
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
            {!fieldErrors.password ? (
              <FieldHint className="mt-1.5">
                <span id="password-hint">At least 8 characters, one letter and one number.</span>
              </FieldHint>
            ) : null}
          </div>

          <div>
            <Label htmlFor="confirmPassword">Confirm password</Label>
            <div className="relative">
              <LockKeyhole className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-navy-400" />
              <Input
                id="confirmPassword"
                name="confirmPassword"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                placeholder="Repeat password"
                value={values.confirmPassword}
                onChange={update("confirmPassword")}
                className="pl-10"
                aria-invalid={Boolean(fieldErrors.confirmPassword)}
                aria-describedby={fieldErrors.confirmPassword ? "confirmPassword-error" : undefined}
                required
              />
            </div>
            <FieldError id="confirmPassword-error" message={fieldErrors.confirmPassword} />
          </div>
        </div>

        <Button type="submit" size="lg" className="w-full" disabled={pending}>
          {pending ? <Spinner className="h-4 w-4" /> : <UserPlus className="h-4 w-4" />}
          {pending ? "Creating account…" : "Create account"}
        </Button>

        <p className="text-center text-xs leading-relaxed text-navy-400">
          By creating an account you agree to use NoiseWatch responsibly and submit truthful reports.
        </p>
      </form>

      <p className="mt-6 text-center text-sm text-navy-500">
        Already have an account?{" "}
        <Link href="/login" className="font-semibold text-teal-600 underline-offset-4 hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}
