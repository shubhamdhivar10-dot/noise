import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { SetupNotice } from "@/components/ui/setup-notice";
import { LoginForm } from "@/components/auth/login-form";
import { getSessionContext } from "@/lib/auth";
import { getSupabaseConfig } from "@/lib/supabase/config";
import { safeRedirectPath } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to your NoiseWatch account to report and track noise complaints.",
};

const NOTICES: Record<string, string> = {
  "admin-only": "That area is reserved for NoiseWatch administrators.",
  "signin-required": "Please sign in to continue.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; registered?: string; email?: string; error?: string; notice?: string }>;
}) {
  const params = await searchParams;
  const { configured } = getSupabaseConfig();
  const next = safeRedirectPath(params.next, "/dashboard");

  if (configured) {
    const session = await getSessionContext();
    if (session) redirect(next);
  }

  return (
    <div className="space-y-5">
      {!configured ? <SetupNotice compact /> : null}
      <LoginForm
        next={next}
        registered={params.registered === "1"}
        prefillEmail={params.email}
        errorCode={params.error}
        notice={params.notice ? NOTICES[params.notice] ?? undefined : undefined}
      />
    </div>
  );
}
