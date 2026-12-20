import { z } from "zod";
import { COMPLAINT_STATUSES, NOISE_CATEGORIES, SEVERITIES } from "./constants";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const emailField = z
  .string()
  .trim()
  .min(1, "Email is required")
  .max(254, "Email is too long")
  .refine((value) => EMAIL_RE.test(value), "Enter a valid email address")
  .transform((value) => value.toLowerCase());

const passwordField = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .max(72, "Password must be 72 characters or fewer")
  .regex(/[A-Za-z]/, "Password must include at least one letter")
  .regex(/[0-9]/, "Password must include at least one number");

export const registerSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(2, "Full name must be at least 2 characters")
      .max(80, "Full name must be 80 characters or fewer"),
    email: emailField,
    locality: z.string().trim().max(120, "Locality must be 120 characters or fewer").optional().default(""),
    password: passwordField,
    confirmPassword: z.string().min(1, "Confirm your password"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const loginSchema = z.object({
  email: emailField,
  password: z.string().min(1, "Password is required").max(72, "Password must be 72 characters or fewer"),
  next: z.string().optional(),
});

const optionalCoordinate = (label: string) =>
  z
    .union([z.number(), z.string(), z.null(), z.undefined()])
    .transform((value) => {
      if (value === null || value === undefined || value === "") return null;
      return typeof value === "number" ? value : Number(value);
    })
    .refine((value) => value === null || Number.isFinite(value), `Invalid ${label}`);

export const complaintSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(5, "Title must be at least 5 characters")
      .max(120, "Title must be 120 characters or fewer"),
    category: z.enum(NOISE_CATEGORIES),
    locationAddress: z
      .string()
      .trim()
      .min(5, "Enter the location or address")
      .max(220, "Address must be 220 characters or fewer"),
    latitude: optionalCoordinate("latitude").refine(
      (value) => value === null || (value >= -90 && value <= 90),
      "Latitude must be between -90 and 90",
    ),
    longitude: optionalCoordinate("longitude").refine(
      (value) => value === null || (value >= -180 && value <= 180),
      "Longitude must be between -180 and 180",
    ),
    description: z
      .string()
      .trim()
      .min(20, "Please describe the issue in at least 20 characters")
      .max(2000, "Description must be 2000 characters or fewer"),
    occurredAt: z
      .string()
      .min(1, "Select when the noise occurred")
      .refine((value) => !Number.isNaN(Date.parse(value)), "Enter a valid date and time")
      .refine((value) => Date.parse(value) <= Date.now() + 5 * 60 * 1000, "Incident date cannot be in the future")
      .refine(
        (value) => Date.parse(value) >= Date.now() - 366 * 24 * 60 * 60 * 1000,
        "Incident date must be within the last year",
      ),
    severity: z.enum(SEVERITIES),
  })
  .refine((data) => (data.latitude === null) === (data.longitude === null), {
    message: "Select the complaint location on the map",
    path: ["latitude"],
  });

export const statusUpdateSchema = z.object({
  complaintId: z.string().regex(UUID_RE, "Invalid complaint reference"),
  status: z.enum(COMPLAINT_STATUSES),
  note: z.string().trim().max(500, "Note must be 500 characters or fewer").optional().default(""),
  response: z.string().trim().max(1200, "Response must be 1200 characters or fewer").optional().default(""),
});

export const profileSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters")
    .max(80, "Full name must be 80 characters or fewer"),
  phone: z
    .string()
    .trim()
    .max(20, "Phone number must be 20 characters or fewer")
    .refine((value) => value === "" || /^[+0-9()\-\s]{6,20}$/.test(value), "Enter a valid phone number")
    .optional()
    .default(""),
  locality: z.string().trim().max(120, "Locality must be 120 characters or fewer").optional().default(""),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type ComplaintInput = z.infer<typeof complaintSchema>;
export type StatusUpdateInput = z.infer<typeof statusUpdateSchema>;
export type ProfileInput = z.infer<typeof profileSchema>;

/** Maps a Zod error into a { field: firstMessage } record for form display. */
export function toFieldErrors(error: z.ZodError): Record<string, string> {
  const fieldErrors: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = typeof issue.path[0] === "string" ? issue.path[0] : "form";
    if (!fieldErrors[key]) fieldErrors[key] = issue.message;
  }
  return fieldErrors;
}
