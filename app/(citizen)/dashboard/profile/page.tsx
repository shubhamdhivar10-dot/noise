import type { Metadata } from "next";
import { CalendarDays, CheckCircle2, ClipboardList, MapPin, ShieldCheck, UserRound } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ProfileForm } from "@/components/profile/profile-form";
import { Badge } from "@/components/ui/badge";
import { requireUser } from "@/lib/auth";
import { getCitizenStatusCounts } from "@/lib/queries/complaints";
import { formatDate, getInitials } from "@/lib/utils";

export const metadata: Metadata = {
  title: "My profile",
  description: "View and update your NoiseWatch account details.",
};

export default async function ProfilePage() {
  const { supabase, user, profile } = await requireUser("/dashboard/profile");
  const { counts, total } = await getCitizenStatusCounts(supabase, user.id);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-semibold text-teal-600">Citizen portal</p>
        <h1 className="mt-1 font-display text-2xl font-extrabold tracking-tight text-navy-950 sm:text-3xl">My profile</h1>
        <p className="mt-1.5 text-sm text-navy-500">Keep your contact details current so authorities can follow up on your complaints.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-navy-900 font-display text-xl font-bold text-white">
                  {getInitials(profile.full_name || profile.email || "Citizen")}
                </span>
                <div className="min-w-0">
                  <p className="truncate font-display text-lg font-bold text-navy-950">{profile.full_name || "Citizen"}</p>
                  <p className="truncate text-sm text-navy-500">{profile.email}</p>
                  <div className="mt-1.5">
                    <Badge tone={profile.role === "admin" ? "teal" : "navy"}>
                      {profile.role === "admin" ? <ShieldCheck className="h-3 w-3" /> : <UserRound className="h-3 w-3" />}
                      {profile.role === "admin" ? "Administrator" : "Citizen"}
                    </Badge>
                  </div>
                </div>
              </div>

              <dl className="mt-6 space-y-3 border-t border-navy-100 pt-5 text-sm">
                <div className="flex items-center justify-between gap-2">
                  <dt className="flex items-center gap-1.5 text-navy-500"><CalendarDays className="h-3.5 w-3.5" /> Member since</dt>
                  <dd className="font-medium text-navy-900">{formatDate(profile.created_at, { month: "long", day: "numeric", year: "numeric" })}</dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <dt className="flex items-center gap-1.5 text-navy-500"><ClipboardList className="h-3.5 w-3.5" /> Complaints filed</dt>
                  <dd className="font-medium text-navy-900">{total}</dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <dt className="flex items-center gap-1.5 text-navy-500"><CheckCircle2 className="h-3.5 w-3.5" /> Resolved</dt>
                  <dd className="font-medium text-navy-900">{counts.resolved}</dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <dt className="flex items-center gap-1.5 text-navy-500"><MapPin className="h-3.5 w-3.5" /> Locality</dt>
                  <dd className="max-w-[60%] truncate text-right font-medium text-navy-900">{profile.locality || "Not set"}</dd>
                </div>
              </dl>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Privacy note</CardTitle>
              <CardDescription>Your data stays yours.</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm leading-relaxed text-navy-600">
                Your name, email and phone are never shown publicly. Administrators only see the details needed to act on the complaints you submit — public
                statistics are aggregate counts only.
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Edit profile</CardTitle>
              <CardDescription>Update your name, phone number and locality.</CardDescription>
            </CardHeader>
            <CardContent>
              <ProfileForm profile={profile} />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
