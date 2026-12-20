import type { ReactNode } from "react";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { requireUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function CitizenLayout({ children }: { children: ReactNode }) {
  const { profile } = await requireUser();
  return (
    <DashboardShell
      variant="citizen"
      user={{
        name: profile.full_name || "Citizen",
        email: profile.email ?? "",
        role: profile.role,
        locality: profile.locality,
      }}
    >
      {children}
    </DashboardShell>
  );
}
