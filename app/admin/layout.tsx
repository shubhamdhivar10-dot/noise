import type { ReactNode } from "react";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { requireAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const { profile } = await requireAdmin();
  return (
    <DashboardShell
      variant="admin"
      user={{
        name: profile.full_name || "Administrator",
        email: profile.email ?? "",
        role: "Administrator",
        locality: profile.locality,
      }}
    >
      {children}
    </DashboardShell>
  );
}
