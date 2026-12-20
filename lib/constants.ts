import {
  Car,
  CheckCircle2,
  CircleSlash,
  ClipboardList,
  Construction,
  Factory,
  FileCheck2,
  Megaphone,
  PartyPopper,
  Search,
  Volume2,
  Wrench,
  type LucideIcon,
} from "lucide-react";

export type BadgeTone = "navy" | "teal" | "emerald" | "amber" | "rose" | "slate" | "sky";

export const NOISE_CATEGORIES = [
  "construction",
  "traffic",
  "loudspeakers",
  "industrial",
  "events",
  "other",
] as const;
export type NoiseCategory = (typeof NOISE_CATEGORIES)[number];

export const CATEGORY_META: Record<
  NoiseCategory,
  { label: string; description: string; examples: string; icon: LucideIcon }
> = {
  construction: {
    label: "Construction",
    description: "Drilling, demolition, jackhammers and building work outside permitted hours.",
    examples: "Drills · Demolition · Renovation",
    icon: Construction,
  },
  traffic: {
    label: "Traffic",
    description: "Excessive honking, modified silencers and heavy vehicles on residential streets.",
    examples: "Honking · Modified exhausts · Night traffic",
    icon: Car,
  },
  loudspeakers: {
    label: "Loudspeakers",
    description: "Public address systems, religious or commercial loudspeakers beyond permitted limits.",
    examples: "PA systems · Street announcements",
    icon: Megaphone,
  },
  industrial: {
    label: "Industrial Noise",
    description: "Factories, generators, compressors and workshops operating near residential zones.",
    examples: "Generators · Machinery · Compressors",
    icon: Factory,
  },
  events: {
    label: "Events and Parties",
    description: "Late-night parties, wedding processions and amplified music in your neighbourhood.",
    examples: "Parties · Weddings · Concerts",
    icon: PartyPopper,
  },
  other: {
    label: "Other",
    description: "Any other persistent or excessive noise that disturbs your locality.",
    examples: "Pets · Appliances · Unclassified",
    icon: Volume2,
  },
};

export const COMPLAINT_STATUSES = [
  "submitted",
  "under_review",
  "in_progress",
  "resolved",
  "rejected",
] as const;
export type ComplaintStatus = (typeof COMPLAINT_STATUSES)[number];

export const STATUS_META: Record<
  ComplaintStatus,
  { label: string; description: string; tone: BadgeTone; icon: LucideIcon }
> = {
  submitted: {
    label: "Submitted",
    description: "Your complaint has been received and queued for review.",
    tone: "navy",
    icon: ClipboardList,
  },
  under_review: {
    label: "Under Review",
    description: "A moderator is verifying the details of your complaint.",
    tone: "amber",
    icon: Search,
  },
  in_progress: {
    label: "In Progress",
    description: "Authorities are actively acting on this complaint.",
    tone: "sky",
    icon: Wrench,
  },
  resolved: {
    label: "Resolved",
    description: "The issue has been addressed and the complaint is closed.",
    tone: "emerald",
    icon: CheckCircle2,
  },
  rejected: {
    label: "Rejected",
    description: "The complaint could not be actioned after review.",
    tone: "rose",
    icon: CircleSlash,
  },
};

/** Ordered stages a complaint moves through before closure. */
export const PROGRESS_FLOW: ComplaintStatus[] = ["submitted", "under_review", "in_progress", "resolved"];

export const SEVERITIES = ["low", "medium", "high", "critical"] as const;
export type Severity = (typeof SEVERITIES)[number];

export const SEVERITY_META: Record<
  Severity,
  { label: string; hint: string; tone: BadgeTone; dot: string }
> = {
  low: { label: "Low", hint: "Noticeable but occasional", tone: "slate", dot: "bg-slate-400" },
  medium: { label: "Moderate", hint: "Frequent disturbance", tone: "amber", dot: "bg-amber-500" },
  high: { label: "High", hint: "Disrupts sleep or work", tone: "rose", dot: "bg-rose-500" },
  critical: { label: "Critical", hint: "Continuous, unbearable", tone: "rose", dot: "bg-rose-700" },
};

export type UserRole = "citizen" | "admin";

export const STORAGE_BUCKET = "complaint-images";
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;

/** Default map view: India, used until the citizen pins a location. */
export const DEFAULT_MAP_CENTER: [number, number] = [20.5937, 78.9629];
export const DEFAULT_MAP_ZOOM = 5;

export const SITE = {
  name: "NoiseWatch",
  tagline: "Report Noise. Create Peace.",
  email: "support@noisewatch.app",
  phone: "+91 1800 000 2468",
  address: "Civic Tech Park, Bengaluru 560001, India",
} as const;
