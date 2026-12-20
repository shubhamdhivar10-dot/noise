# NoiseWatch – Smart Noise Pollution Complaint & Monitoring Portal

**Tagline:** Report Noise. Create Peace.

NoiseWatch is a full-stack civic-tech web application that lets citizens report local noise pollution with photo evidence and a pinned map location, then track their complaint from submission to resolution. Administrators get a secure console with live analytics, search and filtering, status workflow, official responses and a geographic complaints map.

---

## Tech stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js 16 (App Router) + React 19 + TypeScript |
| Styling | Tailwind CSS v4 design system (deep navy, white, teal, subtle green) |
| Icons / charts | Lucide icons, Recharts |
| Maps | Leaflet + OpenStreetMap (react-leaflet) |
| Database | Supabase PostgreSQL with Row Level Security |
| Auth | Supabase Authentication (email + password, cookie sessions via `@supabase/ssr`) |
| Storage | Supabase Storage (private `complaint-images` bucket, signed URLs) |
| Validation | Zod (shared client/server schemas) |

---

## Features

**Public**
- Landing page: hero (“Make Your Neighborhood Quieter.”), noise-pollution awareness, how it works, live database-backed complaint statistics, noise types, feature grid and footer.
- Setup notice whenever Supabase credentials are absent, so the app degrades gracefully.

**Citizens**
- Register / login / logout with email + password, form validation and protected routes.
- Submit a complaint: title, noise source (Construction, Traffic, Loudspeakers, Industrial Noise, Events and Parties, Other), address + interactive map picker, description, incident date/time, severity, and photo upload (validated type/size, stored in Supabase Storage).
- Dashboard with totals (submitted, pending, in-progress, resolved, rejected), recent history and status tracking.
- Complaint list with search + status/category filters and pagination.
- Complaint detail with unique complaint ID (`NW-…` reference code), visual progress timeline, full status history and official admin responses.
- Profile editing (name, phone, locality).

**Administrators**
- Secure admin console; all `/admin` routes and mutations are gated by role checks (`requireAdmin` on pages, `getAdminContext` inside server actions) and RLS.
- KPI cards + Recharts analytics (status donut, category bars, monthly trend, severity bars).
- Complaint list with search, filter by status/category/severity and date range, pagination.
- Complaint detail with photo preview, location map, timeline, private citizen info, status update with note, and admin response.
- Geographic map of pinned complaints with status filters and a linked complaint list (no citizen identity shown).

---

## Getting started

### 1. Prerequisites
- Node.js 20.9+ (22 LTS recommended)
- A Supabase project (free tier is sufficient)

### 2. Configure environment
Create `.env.local` from `.env.example`:

```bash
SUPABASE_URL=https://your-project-ref.supabase.co
SUPABASE_ANON_KEY=your-anon-key
```

Only the public **anon key** is used. No service-role key exists anywhere in the application; all authorization is enforced by the database via RLS and `SECURITY DEFINER` RPCs.

### 3. Apply the database schema
Open your Supabase project → **SQL Editor** and run, in order:

1. [`supabase/schema.sql`](supabase/schema.sql) – tables, indexes, triggers, RLS policies, storage bucket + policies, RPC functions.
2. [`supabase/seed.sql`](supabase/seed.sql) – optional demo data (see below).

### 4. Run locally

```bash
npm install
npm run dev          # http://localhost:3000
npm run typecheck
npm run build && npm start
```

> `npm run test:db` validates `schema.sql` + `seed.sql` against a local PostgreSQL install (requires PostgreSQL server binaries; skipped elsewhere).

---

## Database design

| Table | Purpose |
| --- | --- |
| `profiles` | Citizen/admin profile, 1:1 with `auth.users`. `role` is `citizen` or `admin`. |
| `complaints` | Complaint record: reference code, title, category, address + lat/lng, description, occurrence time, severity, status, `image_path`, `resolved_at`, timestamps. |
| `complaint_status_history` | Immutable audit trail of every status transition (`submitted`, `under_review`, `in_progress`, `resolved`, `rejected`) with note and actor. |
| `admin_responses` | Official messages from administrators, visible to the complaining citizen. |

**Relationships:** `profiles.id (auth.users)` → `complaints.user_id`; `complaints.id` → `complaint_status_history.complaint_id` and `admin_responses.complaint_id`.

**Automation (triggers/functions):**
- `handle_new_user()` creates a profile on signup.
- `complaints_before_update()` maintains `resolved_at`.
- `complaints_after_insert()` records the initial history row.
- `public_stats()` – aggregate-only public stats (no personal data).
- `admin_stats()` – dashboard aggregates (admin check inside).
- `admin_update_complaint(complaint_id, status, note, response)` – atomic status update + history entry + optional official response (admin check inside).

### Row Level Security summary
- **profiles:** read own or admin; insert own as citizen; update own text fields (column grants prevent role escalation) or admin.
- **complaints:** citizens select/insert only their own; only admins update/delete.
- **complaint_status_history / admin_responses:** select by owner or admin; insert by admin only.
- **storage:** images live in the private `complaint-images` bucket; citizens upload only under their own `userId/` folder, and objects are read via short-lived signed URLs scoped by ownership or admin role.

---

## Admin access & demo data

`supabase/seed.sql` (run after `schema.sql`) is intended for testing. It contains seeded citizens, complaints, status history and admin responses. To create a real administrator, register a normal account, then promote it once in the SQL editor:

```sql
update public.profiles set role = 'admin' where email = 'you@example.com';
```

---

## Security notes
- Server-side Zod validation on every mutation + RLS as the final authority.
- Upload validation: images only (jpeg/png/webp), size-capped, randomized storage paths.
- No secrets in client code; only `NEXT_PUBLIC_*`-safe anon credentials are read.
- Signed URLs expire after 1 hour.

---

## Project structure

```
app/                 App Router routes (landing, auth, citizen, admin, API callback)
components/          Reusable UI, landing, complaint, map, admin and report components
lib/                 constants, types, utils, validation, supabase clients, auth, queries, server actions
supabase/            schema.sql (tables + RLS + RPCs + storage) and seed.sql
scripts/             local database validation script
```
