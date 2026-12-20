import type { ComplaintStatus, NoiseCategory, Severity, UserRole } from "./constants";

export interface Profile {
  id: string;
  full_name: string;
  email: string | null;
  phone: string | null;
  locality: string | null;
  role: UserRole;
  created_at: string;
  updated_at: string;
}

export interface Complaint {
  id: string;
  reference_code: string;
  user_id: string;
  title: string;
  category: NoiseCategory;
  location_address: string;
  latitude: number | null;
  longitude: number | null;
  description: string;
  occurred_at: string;
  severity: Severity;
  image_path: string | null;
  status: ComplaintStatus;
  created_at: string;
  updated_at: string;
  resolved_at: string | null;
}

export interface StatusHistoryEntry {
  id: string;
  complaint_id: string;
  status: ComplaintStatus;
  note: string | null;
  changed_by: string | null;
  created_at: string;
}

export interface AdminResponse {
  id: string;
  complaint_id: string;
  admin_id: string;
  message: string;
  created_at: string;
}

export interface ComplaintDetail extends Complaint {
  complaint_status_history: StatusHistoryEntry[];
  admin_responses: AdminResponse[];
}

export interface ComplaintListItem extends Complaint {
  profiles?: { full_name: string; email: string | null } | null;
}

export type MapComplaint = Pick<
  Complaint,
  | "id"
  | "reference_code"
  | "title"
  | "category"
  | "status"
  | "severity"
  | "location_address"
  | "latitude"
  | "longitude"
  | "created_at"
>;

export interface StatsPayload {
  total: number;
  by_status: Record<ComplaintStatus, number>;
  by_category: Record<NoiseCategory, number>;
  by_severity: Record<Severity, number>;
  avg_resolution_hours: number | null;
  monthly: { month: string; count: number }[];
}

export interface ActionResult<T = undefined> {
  ok: boolean;
  data?: T;
  error?: string;
  fieldErrors?: Record<string, string>;
  message?: string;
}
