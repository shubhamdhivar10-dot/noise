-- =============================================================================
-- NoiseWatch – demo / seed data
-- Run AFTER supabase/schema.sql in the Supabase SQL Editor.
-- Creates two demo citizens and one administrator (email already confirmed),
-- plus realistic complaints, status history and admin responses.
--
-- Demo accounts (change the passwords immediately in any shared environment):
--   admin@noisewatch.app    / Admin@1234     (administrator)
--   citizen@noisewatch.app  / Citizen@1234   (citizen)
--   rohan@noisewatch.app    / Citizen@1234   (citizen)
-- =============================================================================

create extension if not exists pgcrypto with schema extensions;

-- -----------------------------------------------------------------------------
-- Helpers (session-scoped temporary functions)
-- -----------------------------------------------------------------------------
create or replace function pg_temp.seed_user(
  p_email text, p_password text, p_full_name text, p_locality text, p_role text, p_created timestamptz default now()
) returns uuid
language plpgsql
as $$
declare
  v_id uuid;
begin
  select id into v_id from auth.users where email = lower(p_email) limit 1;

  if v_id is null then
    v_id := gen_random_uuid();
    insert into auth.users (
      id, instance_id, aud, role, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at
    ) values (
      v_id,
      '00000000-0000-0000-0000-000000000000',
      'authenticated',
      'authenticated',
      lower(p_email),
      extensions.crypt(p_password, extensions.gen_salt('bf')),
      now(),
      '{"provider":"email","providers":["email"]}'::jsonb,
      jsonb_build_object('full_name', p_full_name, 'locality', p_locality),
      p_created,
      p_created
    );

    insert into auth.identities (id, provider_id, user_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
    values (
      gen_random_uuid(),
      v_id::text,
      v_id,
      jsonb_build_object('sub', v_id::text, 'email', lower(p_email), 'email_verified', true, 'phone_verified', false, 'full_name', p_full_name),
      'email',
      now(),
      p_created,
      p_created
    )
    on conflict do nothing;
  end if;

  -- Profile row is created by the on_auth_user_created trigger; make sure it exists and is up to date.
  insert into public.profiles (id, full_name, email, locality, role, created_at, updated_at)
  values (v_id, p_full_name, lower(p_email), p_locality, p_role, p_created, p_created)
  on conflict (id) do update
    set full_name = excluded.full_name,
        email = excluded.email,
        locality = excluded.locality,
        role = excluded.role;

  return v_id;
end;
$$;

create or replace function pg_temp.seed_complaint(
  p_user uuid,
  p_admin uuid,
  p_title text,
  p_category text,
  p_address text,
  p_lat double precision,
  p_lng double precision,
  p_description text,
  p_severity text,
  p_status text,
  p_created timestamptz,
  p_occurred timestamptz,
  p_resolved_hours numeric default null,
  p_steps jsonb default '[]'::jsonb,
  p_responses jsonb default '[]'::jsonb
) returns uuid
language plpgsql
as $$
declare
  v_id uuid;
  v_step jsonb;
  v_response jsonb;
  v_resolved_at timestamptz := null;
begin
  if p_status = 'resolved' and p_resolved_hours is not null then
    v_resolved_at := p_created + make_interval(hours => p_resolved_hours);
  end if;

  insert into public.complaints (
    user_id, title, category, location_address, latitude, longitude, description,
    occurred_at, severity, status, created_at, updated_at, resolved_at
  ) values (
    p_user, p_title, p_category, p_address, p_lat, p_lng, p_description,
    p_occurred, p_severity, p_status, p_created, coalesce(v_resolved_at, p_created), v_resolved_at
  )
  returning id into v_id;

  -- The insert trigger logged the initial "submitted" entry at now(); align it with the seeded timeline.
  update public.complaint_status_history
     set created_at = p_created,
         note = 'Complaint received by NoiseWatch.'
   where complaint_id = v_id and status = 'submitted';

  for v_step in select * from jsonb_array_elements(p_steps) loop
    insert into public.complaint_status_history (complaint_id, status, note, changed_by, created_at)
    values (
      v_id,
      v_step ->> 'status',
      nullif(v_step ->> 'note', ''),
      p_admin,
      p_created + make_interval(hours => coalesce((v_step ->> 'hours')::numeric, 1))
    );
  end loop;

  for v_response in select * from jsonb_array_elements(p_responses) loop
    insert into public.admin_responses (complaint_id, admin_id, message, created_at)
    values (
      v_id,
      p_admin,
      v_response ->> 'message',
      p_created + make_interval(hours => coalesce((v_response ->> 'hours')::numeric, 2))
    );
  end loop;

  return v_id;
end;
$$;

-- -----------------------------------------------------------------------------
-- Demo users
-- -----------------------------------------------------------------------------
do $$
declare
  v_admin uuid;
  v_priya uuid;
  v_rohan uuid;
  v_has_data boolean;
begin
  select exists (select 1 from public.complaints) into v_has_data;

  v_admin := pg_temp.seed_user('admin@noisewatch.app',  'Admin@1234',   'Aarav Mehta',  'Bengaluru, Karnataka', 'admin',   now() - interval '180 days');
  v_priya := pg_temp.seed_user('citizen@noisewatch.app','Citizen@1234', 'Priya Sharma', 'Indiranagar, Bengaluru', 'citizen', now() - interval '160 days');
  v_rohan := pg_temp.seed_user('rohan@noisewatch.app',  'Citizen@1234', 'Rohan Verma',  'Koramangala, Bengaluru', 'citizen', now() - interval '150 days');

  if v_has_data then
    raise notice 'NoiseWatch seed skipped: complaints already exist.';
    return;
  end if;

  -- ===================== Priya Sharma =====================
  perform pg_temp.seed_complaint(
    v_priya, v_admin,
    'Illegal drilling after 10 PM at construction site', 'construction',
    '100 Feet Road, Indiranagar, Bengaluru 560038', 12.9719, 77.6412,
    'A high-rise construction site has been running jackhammers and drilling well past 10 PM for the last four nights. The vibration and noise are unbearable in the adjacent residential buildings and children are unable to sleep.',
    'high', 'in_progress', now() - interval '3 days', now() - interval '3 days 2 hours',
    null,
    jsonb_build_array(
      jsonb_build_object('status', 'under_review', 'note', 'Complaint verified against municipal permitted construction hours.', 'hours', 9),
      jsonb_build_object('status', 'in_progress', 'note', 'Site inspector assigned. Show-cause notice issued to the contractor.', 'hours', 22)
    ),
    jsonb_build_array(
      jsonb_build_object('message', 'Our field team visited the site on the night of the report and recorded drilling activity after permitted hours. A noise compliance notice has been served on the contractor and night work is now under monitoring.', 'hours', 26)
    )
  );

  perform pg_temp.seed_complaint(
    v_priya, v_admin,
    'Loud DJ music from rooftop party every weekend', 'events',
    '12th Main, HAL 2nd Stage, Indiranagar, Bengaluru 560008', 12.9668, 77.6390,
    'The rooftop venue on our street hosts parties with large speakers every Friday and Saturday until 2 AM. The bass carries into every room of our apartment and has been going on for over a month.',
    'medium', 'resolved', now() - interval '12 days', now() - interval '12 days 3 hours',
    70,
    jsonb_build_array(
      jsonb_build_object('status', 'under_review', 'note', 'Forwarded to the ward noise control officer.', 'hours', 6),
      jsonb_build_object('status', 'in_progress', 'note', 'Venue owner contacted; sound limit conditions being enforced.', 'hours', 30),
      jsonb_build_object('status', 'resolved', 'note', 'Venue agreed to a revised sound limit and a 10:30 PM curfew.', 'hours', 70)
    ),
    jsonb_build_array(
      jsonb_build_object('message', 'We met the venue management with the ward officer. They have agreed to cap amplified music at 10:30 PM and install directional speakers. Follow-up checks will be done for the next two weekends.', 'hours', 70)
    )
  );

  perform pg_temp.seed_complaint(
    v_priya, v_admin,
    'Modified silencer bikes racing on 100 Feet Road', 'traffic',
    '100 Feet Road signal, Indiranagar, Bengaluru 560038', 12.9784, 77.6408,
    'Groups of modified motorcycles with straight-through exhausts race up and down 100 Feet Road late at night. The noise is loud enough to set off car alarms and it happens almost every night between 11 PM and 1 AM.',
    'high', 'under_review', now() - interval '1 day', now() - interval '1 day 1 hour',
    null,
    jsonb_build_array(
      jsonb_build_object('status', 'under_review', 'note', 'Shared with the traffic police noise enforcement cell.', 'hours', 5)
    ),
    '[]'::jsonb
  );

  perform pg_temp.seed_complaint(
    v_priya, v_admin,
    'Temple loudspeaker at full volume at 6 AM', 'loudspeakers',
    '5th Cross, Indiranagar, Bengaluru 560038', 12.9650, 77.6380,
    'A neighbourhood temple plays devotional songs through large loudspeakers at full volume from 5:30 AM. The sound exceeds the permitted limits for residential zones and wakes up the entire street.',
    'medium', 'submitted', now() - interval '4 hours', now() - interval '9 hours',
    null, '[]'::jsonb, '[]'::jsonb
  );

  perform pg_temp.seed_complaint(
    v_priya, v_admin,
    'Generator running all night behind apartment block', 'industrial',
    '80 Feet Road, Koramangala, Bengaluru 560034', 12.9735, 77.6455,
    'A commercial building behind our apartment runs a diesel generator from 11 PM to 6 AM daily. The low-frequency hum and exhaust noise make it impossible to keep windows open at night.',
    'medium', 'rejected', now() - interval '20 days', now() - interval '20 days 4 hours',
    null,
    jsonb_build_array(
      jsonb_build_object('status', 'under_review', 'note', 'Checking for earlier complaints at the same premises.', 'hours', 7),
      jsonb_build_object('status', 'rejected', 'note', 'Duplicate of an existing complaint already under enforcement at this premises.', 'hours', 31)
    ),
    jsonb_build_array(
      jsonb_build_object('message', 'Thank you for reporting. This premises already has an active enforcement case filed by another resident. Your report has been linked to that case as supporting evidence, so no separate complaint is needed.', 'hours', 31)
    )
  );

  perform pg_temp.seed_complaint(
    v_priya, v_admin,
    'Nightclub bass from basement bar shaking windows', 'events',
    'Church Street, Bengaluru 560001', 12.9752, 77.6050,
    'The basement bar below our building plays amplified music with heavy bass until 3 AM on weekends. The sound travels through the floor and makes it hard to sleep even with earplugs.',
    'high', 'resolved', now() - interval '70 days', now() - interval '70 days 3 hours',
    52,
    jsonb_build_array(
      jsonb_build_object('status', 'under_review', 'note', 'Complaint accepted for inspection.', 'hours', 5),
      jsonb_build_object('status', 'in_progress', 'note', 'Joint inspection with the pollution control board completed.', 'hours', 20),
      jsonb_build_object('status', 'resolved', 'note', 'Sound limiter installed and verified by the board.', 'hours', 52)
    ),
    jsonb_build_array(
      jsonb_build_object('message', 'The pollution control board inspected the venue and required a sound limiter set to the residential zone limit. The device was verified on site and the venue has been directed to close amplified music by 11:30 PM.', 'hours', 52)
    )
  );

  perform pg_temp.seed_complaint(
    v_priya, v_admin,
    'Overnight road resurfacing right outside our window', 'construction',
    'CMH Road, Indiranagar, Bengaluru 560038', 12.9781, 77.6402,
    'Road resurfacing work with a road roller and cutting machines runs from 11 PM to 5 AM directly below our bedrooms. Residents were not informed in advance about the night schedule.',
    'high', 'resolved', now() - interval '100 days', now() - interval '100 days 5 hours',
    38,
    jsonb_build_array(
      jsonb_build_object('status', 'under_review', 'note', 'Checking the municipal night-work permit.', 'hours', 4),
      jsonb_build_object('status', 'in_progress', 'note', 'Contractor asked to move noisy milling to daytime.', 'hours', 14),
      jsonb_build_object('status', 'resolved', 'note', 'Work rescheduled; advanced notice sent to residents.', 'hours', 38)
    ),
    jsonb_build_array(
      jsonb_build_object('message', 'The contractor was directed to perform only low-noise work at night. The milling machine was moved to daytime and the ward office sent an advance schedule to residents.', 'hours', 38)
    )
  );

  -- ===================== Rohan Verma =====================
  perform pg_temp.seed_complaint(
    v_rohan, v_admin,
    'Demolition work starting at 7 AM on weekdays', 'construction',
    '5th Block, Koramangala, Bengaluru 560095', 12.9352, 77.6245,
    'A demolition site on our street starts using a breaker and concrete cutter at 7 AM sharp every weekday. Morning classes and work-from-home calls are constantly interrupted by the noise.',
    'high', 'in_progress', now() - interval '6 days', now() - interval '6 days 2 hours',
    null,
    jsonb_build_array(
      jsonb_build_object('status', 'under_review', 'note', 'Validated against the permitted 8 AM start time for high-noise equipment.', 'hours', 8),
      jsonb_build_object('status', 'in_progress', 'note', 'Notice issued; site supervisor meeting scheduled.', 'hours', 20)
    ),
    jsonb_build_array(
      jsonb_build_object('message', 'High-noise demolition equipment is only permitted from 8 AM in this zone. We have issued a written direction to the contractor and will re-inspect next week.', 'hours', 24)
    )
  );

  perform pg_temp.seed_complaint(
    v_rohan, v_admin,
    'Late-night honking near the 80 Feet Road signal', 'traffic',
    '80 Feet Road signal, Koramangala, Bengaluru 560095', 12.9338, 77.6208,
    'Autos and cabs start honking loudly near the signal after 11 PM while waiting for fares. The horn use is excessive and carries into the surrounding apartments.',
    'low', 'resolved', now() - interval '25 days', now() - interval '25 days 4 hours',
    46,
    jsonb_build_array(
      jsonb_build_object('status', 'under_review', 'note', 'Routed to the traffic police station.', 'hours', 5),
      jsonb_build_object('status', 'in_progress', 'note', 'Patrol team assigned to the stretch.', 'hours', 18),
      jsonb_build_object('status', 'resolved', 'note', 'Night patrol and no-honking signage added.', 'hours', 46)
    ),
    jsonb_build_array(
      jsonb_build_object('message', 'Traffic police have added this stretch to their night patrol route and installed "No Honking" signage. They will monitor for two weeks.', 'hours', 46)
    )
  );

  perform pg_temp.seed_complaint(
    v_rohan, v_admin,
    'Factory compressor hum through the night', 'industrial',
    'Industrial Layout, Koramangala, Bengaluru 560034', 12.9300, 77.6180,
    'A small factory near the residential boundary runs an air compressor and exhaust fan through the night. The continuous low hum is affecting sleep for the whole lane.',
    'critical', 'under_review', now() - interval '2 days', now() - interval '2 days 1 hour',
    null,
    jsonb_build_array(
      jsonb_build_object('status', 'under_review', 'note', 'Noise levels to be measured by the pollution control board.', 'hours', 10)
    ),
    '[]'::jsonb
  );

  perform pg_temp.seed_complaint(
    v_rohan, v_admin,
    'Wedding procession with loudspeakers past midnight', 'loudspeakers',
    '6th Block, Koramangala, Bengaluru 560095', 12.9401, 77.6302,
    'A wedding procession passed through our lane with three loudspeaker trolleys well past midnight. The music continued for over an hour and shook the windows.',
    'high', 'resolved', now() - interval '40 days', now() - interval '40 days 5 hours',
    30,
    jsonb_build_array(
      jsonb_build_object('status', 'under_review', 'note', 'Event venue contacted for the permitted sound limit.', 'hours', 4),
      jsonb_build_object('status', 'in_progress', 'note', 'Warning issued to the event organiser.', 'hours', 12),
      jsonb_build_object('status', 'resolved', 'note', 'Organiser warned and venue advised on curfew timings.', 'hours', 30)
    ),
    jsonb_build_array(
      jsonb_build_object('message', 'The organiser was issued a warning for exceeding the night-time sound limit. The venue has been advised to plan processions to finish before 10 PM.', 'hours', 30)
    )
  );

  perform pg_temp.seed_complaint(
    v_rohan, v_admin,
    'Barking dogs and pet noise at odd hours', 'other',
    '7th Block, Koramangala, Bengaluru 560095', 12.9370, 77.6220,
    'Dogs in a commercial pet boarding facility on our street bark continuously between midnight and 3 AM. The facility keeps them in an open yard with no sound insulation.',
    'low', 'submitted', now() - interval '50 minutes', now() - interval '3 hours',
    null, '[]'::jsonb, '[]'::jsonb
  );

  perform pg_temp.seed_complaint(
    v_rohan, v_admin,
    'Loudspeaker announcements at the morning market', 'loudspeakers',
    '4th Block Market, Koramangala, Bengaluru 560034', 12.9322, 77.6249,
    'Vendors use loudspeakers from 6 AM to advertise their stalls. The announcements run continuously for three hours and dominate the entire street.',
    'medium', 'resolved', now() - interval '130 days', now() - interval '130 days 3 hours',
    60,
    jsonb_build_array(
      jsonb_build_object('status', 'under_review', 'note', 'Market association contacted.', 'hours', 8),
      jsonb_build_object('status', 'in_progress', 'note', 'Meeting held with vendors and the ward office.', 'hours', 30),
      jsonb_build_object('status', 'resolved', 'note', 'Vendors agreed to a shared announcement system at lower volume.', 'hours', 60)
    ),
    jsonb_build_array(
      jsonb_build_object('message', 'Vendors agreed to stop individual loudspeaker announcements and use a single shared system at a permitted volume between 7 AM and 9 AM.', 'hours', 60)
    )
  );

  perform pg_temp.seed_complaint(
    v_rohan, v_admin,
    'Truck idling and honking at the logistics depot', 'traffic',
    'Sarjapur Road, Bengaluru 560035', 12.9260, 77.6350,
    'Trucks queue outside a logistics depot from 5 AM, idling their engines and honking for the gate to open. The noise wakes up the apartment complex next door every morning.',
    'medium', 'rejected', now() - interval '155 days', now() - interval '155 days 4 hours',
    null,
    jsonb_build_array(
      jsonb_build_object('status', 'under_review', 'note', 'Verified whether the depot is in a commercial zone.', 'hours', 6),
      jsonb_build_object('status', 'rejected', 'note', 'Depot is in a notified commercial zone; noise limits differ and no violation was recorded.', 'hours', 40)
    ),
    jsonb_build_array(
      jsonb_build_object('message', 'The depot falls in a notified commercial zone where higher daytime limits apply. Our inspection recorded no violation, but we have advised the depot to keep the gate open during peak arrival hours.', 'hours', 40)
    )
  );

  raise notice 'NoiseWatch seed complete: 3 demo users and 14 complaints created.';
end $$;

-- The temporary helpers are no longer needed.
drop function if exists pg_temp.seed_complaint(uuid, uuid, text, text, text, double precision, double precision, text, text, text, timestamptz, timestamptz, numeric, jsonb, jsonb);
drop function if exists pg_temp.seed_user(text, text, text, text, text, timestamptz);
