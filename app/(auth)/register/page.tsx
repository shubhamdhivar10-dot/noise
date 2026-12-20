import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { SetupNotice } from "@/components/ui/setup-notice";
import { RegisterForm } from "@/components/auth/register-form";
import { getSessionContext } from "@/lib/auth";
import { getSupabaseConfig } from "@/lib/supabase/config";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Create account",
  description: "Create a free NoiseWatch citizen account to report noise pollution and track complaints.",
};

export default async function RegisterPage() {
  const { configured } = getSupabaseConfig();
  if (configured) {
    const session = await getSessionContext();
    if (session) redirect("/dashboard");
  }

  return (
    <div className="space-y-5">
      {!configured ? <SetupNotice compact /> : null}
      <RegisterForm />
    </div>
  );
}
