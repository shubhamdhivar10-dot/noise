import type { Metadata } from "next";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { SetupNotice } from "@/components/ui/setup-notice";
import { Hero } from "@/components/landing/hero";
import { Awareness } from "@/components/landing/awareness";
import { HowItWorks } from "@/components/landing/how-it-works";
import { StatsSection } from "@/components/landing/stats-section";
import { NoiseTypes } from "@/components/landing/noise-types";
import { Features } from "@/components/landing/features";
import { getSessionContext } from "@/lib/auth";
import { getPublicStats } from "@/lib/queries/stats";
import { getSupabaseConfig } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { StatsPayload } from "@/lib/types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "NoiseWatch – Report Noise. Create Peace.",
  description:
    "Report neighbourhood noise pollution with photo evidence and a pinned location, then track your complaint from submission to resolution. Real-time statistics and a secure admin console included.",
};

export default async function HomePage() {
  const { configured } = getSupabaseConfig();
  const session = configured ? await getSessionContext() : null;

  let stats: StatsPayload | null = null;
  if (configured) {
    try {
      const supabase = await createSupabaseServerClient();
      if (supabase) stats = await getPublicStats(supabase);
    } catch {
      stats = null;
    }
  }

  return (
    <>
      <Navbar
        user={session ? { name: session.profile.full_name, role: session.profile.role } : null}
      />

      <main>
        <Hero />

        {!configured ? (
          <div className="container-page pt-8">
            <SetupNotice compact />
          </div>
        ) : null}

        <Awareness />
        <HowItWorks />
        <StatsSection stats={stats} configured={configured} />
        <NoiseTypes />
        <Features />
      </main>

      <Footer />
    </>
  );
}
