import type { Metadata } from "next";
import { AlertTriangle, Camera, Clock, MapPin } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SetupNotice } from "@/components/ui/setup-notice";
import { ReportForm } from "@/components/report/report-form";
import { requireUser } from "@/lib/auth";
import { getSupabaseConfig } from "@/lib/supabase/config";

export const metadata: Metadata = {
  title: "Report noise pollution",
  description: "Submit a noise complaint with source, location, severity and photographic evidence.",
};

const TIPS = [
  { icon: Camera, title: "Photo evidence helps", text: "Attach a clear photo of the source — loudspeakers, machinery, traffic or the venue. JPG, PNG or WebP, up to 5 MB." },
  { icon: MapPin, title: "Pin the exact spot", text: "Click the map or use your current location so enforcement teams find the site faster." },
  { icon: Clock, title: "Note the incident time", text: "Tell us when the noise happened — night-time violations are prioritised." },
  { icon: AlertTriangle, title: "Be accurate and safe", text: "Describe only what you observed. Never confront the source — let the authorities handle it." },
];

export default async function ReportPage() {
  const { profile } = await requireUser("/report");
  const configured = getSupabaseConfig().configured;

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-semibold text-teal-600">Citizen portal</p>
        <h1 className="mt-1 font-display text-2xl font-extrabold tracking-tight text-navy-950 sm:text-3xl">Report noise pollution</h1>
        <p className="mt-1.5 text-sm text-navy-500">
          Tell us what is happening, where and when. Your complaint gets a unique reference ID so you can track every step.
        </p>
      </div>

      {!configured ? (
        <SetupNotice compact />
      ) : null}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Complaint details</CardTitle>
            </CardHeader>
            <CardContent>
              <ReportForm defaultAddress={profile.locality ?? ""} />
            </CardContent>
          </Card>
        </div>

        <aside className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Tips for a strong report</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {TIPS.map((tip) => {
                const Icon = tip.icon;
                return (
                  <div key={tip.title} className="flex gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                      <Icon className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-navy-900">{tip.title}</p>
                      <p className="mt-0.5 text-xs leading-relaxed text-navy-500">{tip.text}</p>
                    </div>
                  </div>
                );
              })}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>What happens next</CardTitle>
            </CardHeader>
            <CardContent>
              <ol className="space-y-3 text-sm text-navy-600">
                <li className="flex gap-2.5"><span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-navy-900 text-[11px] font-bold text-white">1</span> Your complaint is queued as <span className="font-semibold text-navy-900">Submitted</span>.</li>
                <li className="flex gap-2.5"><span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-navy-900 text-[11px] font-bold text-white">2</span> A moderator verifies the details (<span className="font-semibold text-navy-900">Under Review</span>).</li>
                <li className="flex gap-2.5"><span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-navy-900 text-[11px] font-bold text-white">3</span> Authorities act on the noise source (<span className="font-semibold text-navy-900">In Progress</span>).</li>
                <li className="flex gap-2.5"><span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-[11px] font-bold text-white">4</span> You get an official response once it is <span className="font-semibold text-navy-900">Resolved</span>.</li>
              </ol>
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  );
}
