import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  CalendarClock,
  CheckCircle2,
  Clock,
  MapPin,
  MessageSquareText,
  ShieldCheck,
} from "lucide-react";
import { buttonClasses } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { CategoryIcon, categoryLabel } from "@/components/complaints/category-chip";
import { ComplaintTimeline } from "@/components/complaints/complaint-timeline";
import { ComplaintImage } from "@/components/complaints/image-lightbox";
import { SeverityBadge, StatusBadge } from "@/components/complaints/status-badge";
import { ComplaintLocationMap } from "@/components/maps/complaint-location-map";
import { requireUser } from "@/lib/auth";
import { SEVERITY_META, STATUS_META } from "@/lib/constants";
import { getComplaintById, getSignedImageUrls } from "@/lib/queries/complaints";
import { formatDateTime, timeAgo } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Complaint details",
  description: "Track the status, official responses and progress history of your noise complaint.",
};

export default async function ComplaintDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ created?: string }>;
}) {
  const { supabase, user } = await requireUser();
  const { id } = await params;
  const { created } = await searchParams;

  const complaint = await getComplaintById(supabase, id);
  if (!complaint || complaint.user_id !== user.id) notFound();

  const images = await getSignedImageUrls(supabase, [complaint.image_path]);
  const imageUrl = complaint.image_path ? images[complaint.image_path] : null;
  const statusMeta = STATUS_META[complaint.status];

  return (
    <div className="space-y-6">
      {created === "1" ? (
        <div role="status" className="flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          <p>
            <strong className="font-semibold">Complaint submitted.</strong> We&apos;ve logged it under reference{" "}
            <span className="font-mono font-semibold">{complaint.reference_code}</span>. You can track its progress on this page.
          </p>
        </div>
      ) : null}

      <div>
        <Link href="/dashboard/complaints" className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy-500 transition hover:text-teal-700">
          <ArrowLeft className="h-4 w-4" /> Back to my complaints
        </Link>
        <div className="mt-3 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex items-start gap-3.5">
            <CategoryIcon category={complaint.category} />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-sm font-bold text-teal-700">{complaint.reference_code}</span>
                <StatusBadge status={complaint.status} />
                <SeverityBadge severity={complaint.severity} />
              </div>
              <h1 className="mt-1.5 font-display text-2xl font-extrabold tracking-tight text-navy-950 sm:text-3xl">{complaint.title}</h1>
              <p className="mt-1.5 text-sm text-navy-500">
                {categoryLabel(complaint.category)} · Submitted {formatDateTime(complaint.created_at)} ({timeAgo(complaint.created_at)})
              </p>
            </div>
          </div>
          <Link href="/report" className={buttonClasses({ variant: "outline", size: "md", className: "shrink-0" })}>
            Report another issue
          </Link>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Progress</CardTitle>
          <CardDescription>{statusMeta.description}</CardDescription>
        </CardHeader>
        <CardContent>
          <ComplaintTimeline status={complaint.status} history={complaint.complaint_status_history} createdAt={complaint.created_at} />
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Issue description</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="whitespace-pre-line text-sm leading-relaxed text-navy-700">{complaint.description}</p>
              <dl className="grid gap-3 rounded-2xl border border-navy-100 bg-navy-50/50 p-4 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-navy-400">Noise source</dt>
                  <dd className="mt-0.5 font-medium text-navy-900">{categoryLabel(complaint.category)}</dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-navy-400">Severity</dt>
                  <dd className="mt-0.5 font-medium text-navy-900">
                    {SEVERITY_META[complaint.severity].label} — {SEVERITY_META[complaint.severity].hint}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-navy-400">Incident happened</dt>
                  <dd className="mt-0.5 flex items-center gap-1.5 font-medium text-navy-900">
                    <CalendarClock className="h-3.5 w-3.5 text-navy-400" /> {formatDateTime(complaint.occurred_at)}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-navy-400">Location</dt>
                  <dd className="mt-0.5 flex items-start gap-1.5 font-medium text-navy-900">
                    <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-navy-400" /> {complaint.location_address}
                  </dd>
                </div>
              </dl>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Attached evidence</CardTitle>
              <CardDescription>Photo uploaded with your complaint.</CardDescription>
            </CardHeader>
            <CardContent>
              <ComplaintImage
                url={imageUrl}
                alt={`Evidence for complaint ${complaint.reference_code}`}
                className="aspect-video"
              />
            </CardContent>
          </Card>

          {complaint.latitude !== null && complaint.longitude !== null ? (
            <Card>
              <CardHeader>
                <CardTitle>Pinned location</CardTitle>
                <CardDescription>Where the noise incident was reported.</CardDescription>
              </CardHeader>
              <CardContent>
                <ComplaintLocationMap
                  latitude={complaint.latitude}
                  longitude={complaint.longitude}
                  title={complaint.title}
                  subtitle={complaint.location_address}
                />
              </CardContent>
            </Card>
          ) : null}
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Official responses</CardTitle>
              <CardDescription>Messages from NoiseWatch administrators.</CardDescription>
            </CardHeader>
            <CardContent>
              {complaint.admin_responses.length === 0 ? (
                <EmptyState
                  icon={MessageSquareText}
                  title="No responses yet"
                  description="When an administrator reviews your complaint, their reply will appear here."
                />
              ) : (
                <ul className="space-y-3">
                  {complaint.admin_responses.map((response) => (
                    <li key={response.id} className="rounded-2xl border border-teal-100 bg-teal-50/60 p-4">
                      <p className="flex items-center gap-1.5 text-xs font-semibold text-teal-800">
                        <ShieldCheck className="h-3.5 w-3.5" /> NoiseWatch Team · {formatDateTime(response.created_at)}
                      </p>
                      <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-navy-800">{response.message}</p>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Key dates</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <p className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-1.5 text-navy-500"><Clock className="h-3.5 w-3.5" /> Submitted</span>
                <span className="font-medium text-navy-900">{formatDateTime(complaint.created_at)}</span>
              </p>
              <p className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-1.5 text-navy-500"><Clock className="h-3.5 w-3.5" /> Last updated</span>
                <span className="font-medium text-navy-900">{formatDateTime(complaint.updated_at)}</span>
              </p>
              {complaint.resolved_at ? (
                <p className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 text-emerald-600"><CheckCircle2 className="h-3.5 w-3.5" /> Resolved</span>
                  <span className="font-medium text-navy-900">{formatDateTime(complaint.resolved_at)}</span>
                </p>
              ) : null}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
