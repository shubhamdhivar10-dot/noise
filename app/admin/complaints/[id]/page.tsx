import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  CalendarClock,
  Mail,
  MapPin,
  MessageSquareText,
  Phone,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { buttonClasses } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { StatusBadge, SeverityBadge } from "@/components/complaints/status-badge";
import { CategoryIcon, categoryLabel } from "@/components/complaints/category-chip";
import { ComplaintImage } from "@/components/complaints/image-lightbox";
import { ComplaintTimeline } from "@/components/complaints/complaint-timeline";
import { ComplaintLocationMap } from "@/components/maps/complaint-location-map";
import { StatusUpdateForm } from "@/components/admin/status-update-form";
import { requireAdmin } from "@/lib/auth";
import { getComplaintById, getSignedImageUrls } from "@/lib/queries/complaints";
import { formatDateTime, timeAgo } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Complaint detail",
  description: "Review a noise complaint, inspect evidence and update its status.",
};

export default async function AdminComplaintDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { supabase } = await requireAdmin();
  const { id } = await params;
  const complaint = await getComplaintById(supabase, id);
  if (!complaint) notFound();

  const images = await getSignedImageUrls(supabase, [complaint.image_path]);
  const imageUrl = complaint.image_path ? images[complaint.image_path] ?? null : null;

  const citizen = (complaint as unknown as { profiles?: { full_name?: string | null; email?: string | null; locality?: string | null } | null })
    .profiles;

  const hasCoords =
    typeof complaint.latitude === "number" &&
    typeof complaint.longitude === "number" &&
    Number.isFinite(complaint.latitude) &&
    Number.isFinite(complaint.longitude);

  const statusHistory = [...(complaint.complaint_status_history ?? [])].sort(
    (a, b) => Date.parse(a.created_at) - Date.parse(b.created_at),
  );
  const responses = [...(complaint.admin_responses ?? [])].sort(
    (a, b) => Date.parse(b.created_at) - Date.parse(a.created_at),
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Link
            href="/admin/complaints"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700 hover:text-teal-800"
          >
            <ArrowLeft className="h-4 w-4" /> Back to all complaints
          </Link>
          <h1 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-navy-950 sm:text-3xl">
            {complaint.title}
          </h1>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <Badge tone="teal" className="font-mono">
              {complaint.reference_code}
            </Badge>
            <StatusBadge status={complaint.status} />
            <SeverityBadge severity={complaint.severity} />
            <Badge tone="slate">
              <CategoryIcon category={complaint.category} className="h-6 w-6 rounded-md" />
              {categoryLabel(complaint.category)}
            </Badge>
          </div>
        </div>
        <div className="text-right text-xs text-navy-400">
          <p>Submitted {formatDateTime(complaint.created_at)}</p>
          <p className="mt-0.5">{timeAgo(complaint.created_at)}</p>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.55fr_1fr]">
        <div className="space-y-5">
          <Card>
            <CardHeader>
              <div>
                <CardTitle>Complaint details</CardTitle>
                <CardDescription>What the citizen reported</CardDescription>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="whitespace-pre-line text-sm leading-relaxed text-navy-700">{complaint.description}</p>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-navy-100 bg-navy-50/40 p-3">
                  <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-navy-400">
                    <MapPin className="h-3.5 w-3.5" /> Location
                  </p>
                  <p className="mt-1.5 text-sm font-medium text-navy-900">{complaint.location_address}</p>
                </div>
                <div className="rounded-xl border border-navy-100 bg-navy-50/40 p-3">
                  <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-navy-400">
                    <CalendarClock className="h-3.5 w-3.5" /> Incident occurred
                  </p>
                  <p className="mt-1.5 text-sm font-medium text-navy-900">
                    {formatDateTime(complaint.occurred_at)}
                  </p>
                </div>
              </div>

              {hasCoords ? (
                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wide text-navy-400">Pinned location</p>
                  <ComplaintLocationMap
                    latitude={complaint.latitude as number}
                    longitude={complaint.longitude as number}
                    title={complaint.title}
                    subtitle={complaint.location_address}
                    height={220}
                  />
                </div>
              ) : (
                <p className="rounded-xl border border-dashed border-navy-200 bg-navy-50/40 px-3 py-2.5 text-xs text-navy-400">
                  No coordinates were attached. The address is shown as typed by the citizen.
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div>
                <CardTitle>Photo evidence</CardTitle>
                <CardDescription>Uploaded by the citizen at submission time</CardDescription>
              </div>
            </CardHeader>
            <CardContent>
              {imageUrl ? (
                <ComplaintImage url={imageUrl} alt={`Photo evidence for ${complaint.reference_code}`} className="aspect-[16/10]" />
              ) : (
                <p className="rounded-2xl border border-dashed border-navy-200 bg-navy-50/40 px-4 py-8 text-center text-sm text-navy-400">
                  No image was attached to this complaint.
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div>
                <CardTitle>Progress timeline</CardTitle>
                <CardDescription>Every status transition since submission</CardDescription>
              </div>
            </CardHeader>
            <CardContent>
              <ComplaintTimeline
                status={complaint.status}
                history={statusHistory}
                createdAt={complaint.created_at}
              />
            </CardContent>
          </Card>
        </div>

        <div className="space-y-5">
          <Card>
            <CardHeader>
              <div>
                <CardTitle>Update status</CardTitle>
                <CardDescription>Move the complaint forward and reply to the citizen</CardDescription>
              </div>
            </CardHeader>
            <CardContent>
              <StatusUpdateForm
                complaintId={complaint.id}
                currentStatus={complaint.status}
                referenceCode={complaint.reference_code}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div>
                <CardTitle>Reported by</CardTitle>
                <CardDescription>Private citizen information (admin only)</CardDescription>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-navy-50 text-navy-700 ring-1 ring-navy-100">
                  <UserRound className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-navy-900">
                    {citizen?.full_name || "NoiseWatch citizen"}
                  </p>
                  {citizen?.locality ? (
                    <p className="truncate text-xs text-navy-400">{citizen.locality}</p>
                  ) : null}
                </div>
              </div>
              {citizen?.email ? (
                <p className="flex items-center gap-2 text-sm text-navy-600">
                  <Mail className="h-4 w-4 text-navy-400" /> {citizen.email}
                </p>
              ) : null}
              <p className="flex items-center gap-2 text-xs text-navy-400">
                <Phone className="h-3.5 w-3.5" />
                Contact details stay private and are only visible to administrators.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div>
                <CardTitle>Official responses</CardTitle>
                <CardDescription>Messages visible to the citizen</CardDescription>
              </div>
              <Badge tone="teal">{responses.length}</Badge>
            </CardHeader>
            <CardContent>
              {responses.length === 0 ? (
                <p className="flex items-start gap-2 rounded-xl border border-dashed border-navy-200 bg-navy-50/40 px-4 py-6 text-sm text-navy-400">
                  <MessageSquareText className="mt-0.5 h-4 w-4 shrink-0" />
                  No official response has been sent yet. Use the status panel to reply.
                </p>
              ) : (
                <ul className="space-y-3">
                  {responses.map((item) => (
                    <li key={item.id} className="rounded-xl border border-navy-100 bg-white p-3.5">
                      <p className="whitespace-pre-line text-sm text-navy-700">{item.message}</p>
                      <p className="mt-2 flex items-center gap-1.5 text-[11px] font-medium text-navy-400">
                        <ShieldCheck className="h-3.5 w-3.5 text-teal-600" />
                        Official response · {formatDateTime(item.created_at)}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>

          <Link href="/admin/complaints" className={buttonClasses({ variant: "outline", size: "md", className: "w-full" })}>
            <ArrowLeft className="h-4 w-4" /> Back to all complaints
          </Link>
        </div>
      </div>
    </div>
  );
}
