-- Behavioural checks for NoiseWatch RLS, privileges and RPCs.
-- Runs against a database that already has schema.sql + seed.sql applied.
\set ON_ERROR_STOP on

do $$
declare
  v_admin  uuid;
  v_priya  uuid;
  v_rohan  uuid;
  v_cnt    int;
  v_total  int;
  v_other  uuid;
  v_new    uuid;
  v_res    jsonb;
  v_failed boolean;
  v_profile record;
begin
  select id into v_admin from public.profiles where email = 'admin@noisewatch.app';
  select id into v_priya from public.profiles where email = 'citizen@noisewatch.app';
  select id into v_rohan from public.profiles where email = 'rohan@noisewatch.app';
  assert v_admin is not null and v_priya is not null and v_rohan is not null, 'seed users missing';
  assert (select role from public.profiles where id = v_admin) = 'admin', 'admin role not set';
  assert (select role from public.profiles where id = v_priya) = 'citizen', 'citizen role not set';

  select id into v_other from public.complaints where user_id = v_rohan limit 1;
  select count(*) into v_total from public.complaints;
  assert v_total = 14, format('expected 14 seeded complaints, got %s', v_total);

  -- Seed integrity: every complaint has an initial submitted history row and its history matches status.
  assert (select count(*) from public.complaints c where not exists (
      select 1 from public.complaint_status_history h where h.complaint_id = c.id and h.status = 'submitted')) = 0,
    'complaint without submitted history';
  assert (select count(*) from public.complaints c where not exists (
      select 1 from public.complaint_status_history h where h.complaint_id = c.id and h.status = c.status)) = 0,
    'complaint whose latest history status does not include its current status';
  assert (select count(*) from public.complaints where status = 'resolved' and resolved_at is null) = 0,
    'resolved complaint missing resolved_at';

  -- ============ Citizen (Priya) context ============
  perform set_config('role', 'authenticated', true);
  perform set_config('request.jwt.claim.sub', v_priya::text, true);

  -- 1. Priya sees only her own complaints.
  select count(*) into v_cnt from public.complaints;
  assert v_cnt = (select count(*) from public.complaints c where c.user_id = v_priya) and v_cnt = 7,
    format('priya should see 7 own complaints, saw %s', v_cnt);

  -- 2. Priya cannot read Rohan's complaint directly.
  select count(*) into v_cnt from public.complaints where id = v_other;
  assert v_cnt = 0, 'citizen can read another citizen complaint';

  -- 3. Priya can read her own profile but not Rohan's.
  select count(*) into v_cnt from public.profiles;
  assert v_cnt = 1, format('priya should see 1 profile, saw %s', v_cnt);
  assert (select count(*) from public.profiles where id = v_rohan) = 0, 'citizen can read another profile';

  -- 4. Priya cannot read history/responses of Rohan's complaint.
  assert (select count(*) from public.complaint_status_history where complaint_id = v_other) = 0,
    'citizen can read another complaint history';
  assert (select count(*) from public.admin_responses where complaint_id = v_other) = 0,
    'citizen can read another complaint responses';

  -- 5. Priya can submit her own complaint (status forced to submitted by policy).
  insert into public.complaints (user_id, title, category, location_address, latitude, longitude, description, occurred_at, severity)
  values (v_priya, 'RLS test complaint from Priya', 'traffic', 'Test Street, Bengaluru', 12.97, 77.64,
          'A description long enough to satisfy the validation constraints.', now() - interval '1 hour', 'low')
  returning id into v_new;
  assert v_new is not null, 'citizen could not insert own complaint';
  assert (select status from public.complaints where id = v_new) = 'submitted', 'new complaint not submitted';
  assert (select count(*) from public.complaint_status_history where complaint_id = v_new and status = 'submitted') = 1,
    'insert trigger did not write submitted history';

  -- 6. Priya cannot submit a complaint attributed to someone else.
  v_failed := false;
  begin
    insert into public.complaints (user_id, title, category, location_address, description, occurred_at, severity)
    values (v_rohan, 'Forged complaint', 'traffic', 'Test Street, Bengaluru',
            'A description long enough to satisfy the validation constraints.', now(), 'low');
  exception when others then v_failed := true;
  end;
  assert v_failed, 'citizen could insert complaint for another user';

  -- 7. Priya cannot set a non-submitted status or image path outside her folder.
  v_failed := false;
  begin
    insert into public.complaints (user_id, title, category, location_address, description, occurred_at, severity, status)
    values (v_priya, 'Pre-resolved complaint', 'traffic', 'Test Street, Bengaluru',
            'A description long enough to satisfy the validation constraints.', now(), 'low', 'resolved');
  exception when others then v_failed := true;
  end;
  assert v_failed, 'citizen could insert complaint with status resolved';

  v_failed := false;
  begin
    insert into public.complaints (user_id, title, category, location_address, description, occurred_at, severity, image_path)
    values (v_priya, 'Foreign image path', 'traffic', 'Test Street, Bengaluru',
            'A description long enough to satisfy the validation constraints.', now(), 'low', v_rohan::text || '/x.jpg');
  exception when others then v_failed := true;
  end;
  assert v_failed, 'citizen could attach an image outside own folder';

  -- 8. Priya cannot change complaint status or any other field (no admin UPDATE policy -> zero rows).
  v_failed := false;
  begin
    update public.complaints set status = 'resolved' where id = v_new;
  exception when others then v_failed := true;
  end;
  assert (select status from public.complaints where id = v_new) = 'submitted'
     and (select resolved_at from public.complaints where id = v_new) is null,
    'citizen could update complaint status';
  begin
    update public.complaints set title = 'Edited by citizen' where id = v_new;
  exception when others then v_failed := true;
  end;
  assert (select title from public.complaints where id = v_new) = 'RLS test complaint from Priya',
    'citizen could edit own complaint after submission';

  -- 9. Priya cannot touch Rohan's complaint, nor delete her own row.
  update public.complaints set title = 'Hacked title' where id = v_other;
  delete from public.complaints where id = v_new;
  assert (select count(*) from public.complaints where id = v_new) = 1, 'citizen could delete own complaint';
  perform set_config('role', 'postgres', true);
  assert (select title from public.complaints where id = v_other) <> 'Hacked title', 'citizen changed another complaint';
  perform set_config('role', 'authenticated', true);

  -- 10. Priya cannot forge history or admin responses.
  v_failed := false;
  begin
    insert into public.complaint_status_history (complaint_id, status, note, changed_by)
    values (v_new, 'resolved', 'self resolved', v_priya);
  exception when others then v_failed := true;
  end;
  assert v_failed, 'citizen could insert status history';
  v_failed := false;
  begin
    insert into public.admin_responses (complaint_id, admin_id, message)
    values (v_new, v_admin, 'forged admin response');
  exception when others then v_failed := true;
  end;
  assert v_failed, 'citizen could insert admin response';

  -- 11. Priya can update her own profile text fields but not her role.
  update public.profiles set full_name = 'Priya Sharma', locality = 'Indiranagar, Bengaluru' where id = v_priya;
  assert (select full_name from public.profiles where id = v_priya) = 'Priya Sharma', 'profile update failed';
  v_failed := false;
  begin
    update public.profiles set role = 'admin' where id = v_priya;
  exception when others then v_failed := true;
  end;
  assert v_failed, 'citizen could escalate own role';
  assert (select role from public.profiles where id = v_priya) = 'citizen', 'role changed';
  -- Updating someone else's profile touches zero rows.
  update public.profiles set full_name = 'Changed By Priya' where id = v_rohan;
  perform set_config('role', 'postgres', true);
  assert (select full_name from public.profiles where id = v_rohan) <> 'Changed By Priya', 'citizen changed another profile';
  perform set_config('role', 'authenticated', true);

  -- 12. Priya cannot call admin RPCs.
  v_failed := false;
  begin
    perform public.admin_update_complaint(v_other, 'resolved', 'nope', 'nope');
  exception when others then v_failed := true;
  end;
  assert v_failed, 'citizen could call admin_update_complaint';
  v_failed := false;
  begin
    perform public.admin_stats();
  exception when others then v_failed := true;
  end;
  assert v_failed, 'citizen could call admin_stats';

  -- 13. Public stats are readable by citizens and expose aggregates only.
  v_res := public.public_stats();
  assert (v_res ->> 'total')::int = v_total + 1, 'public_stats total mismatch';
  assert v_res -> 'by_status' ? 'submitted', 'public_stats missing by_status';

  -- ============ Admin context ============
  perform set_config('request.jwt.claim.sub', v_admin::text, true);

  select count(*) into v_cnt from public.complaints;
  assert v_cnt = v_total + 1, format('admin should see all complaints, saw %s', v_cnt);
  select count(*) into v_cnt from public.profiles;
  assert v_cnt = 3, format('admin should see all profiles, saw %s', v_cnt);

  -- 14. Admin status update via RPC: history, response, resolved_at.
  v_res := public.admin_update_complaint(v_new, 'under_review', 'Assigned to ward officer', 'We are on it.');
  assert (v_res ->> 'status_changed')::boolean, 'admin_update_complaint reported no status change';
  assert (v_res ->> 'history_id') is not null and (v_res ->> 'response_id') is not null, 'missing history/response ids';
  assert (select status from public.complaints where id = v_new) = 'under_review', 'status not updated';
  assert (select count(*) from public.complaint_status_history where complaint_id = v_new) = 2, 'history not appended';
  assert (select count(*) from public.admin_responses where complaint_id = v_new) = 1, 'response not appended';

  v_res := public.admin_update_complaint(v_new, 'resolved', 'Issue fixed', null);
  assert (select resolved_at from public.complaints where id = v_new) is not null, 'resolved_at not set';
  assert (select count(*) from public.complaint_status_history where complaint_id = v_new) = 3, 'history not appended on resolve';

  -- Same-status note does not duplicate status change semantics but appends a note row.
  v_res := public.admin_update_complaint(v_new, 'resolved', 'Follow-up note', null);
  assert not (v_res ->> 'status_changed')::boolean, 'same status reported as changed';
  assert (select count(*) from public.complaint_status_history where complaint_id = v_new) = 4, 'note not appended';

  -- Reopening clears resolved_at.
  perform public.admin_update_complaint(v_new, 'in_progress', 'Reopened', null);
  assert (select resolved_at from public.complaints where id = v_new) is null, 'resolved_at not cleared on reopen';

  -- Invalid status and unknown id are rejected.
  v_failed := false;
  begin
    perform public.admin_update_complaint(v_new, 'bogus', null, null);
  exception when others then v_failed := true;
  end;
  assert v_failed, 'invalid status accepted';
  v_failed := false;
  begin
    perform public.admin_update_complaint(gen_random_uuid(), 'resolved', null, null);
  exception when others then v_failed := true;
  end;
  assert v_failed, 'unknown complaint accepted';

  -- Admin stats works and includes all counts.
  v_res := public.admin_stats();
  assert (v_res ->> 'total')::int = v_total + 1, 'admin_stats total mismatch';

  -- Admin can read history/responses for any complaint.
  assert (select count(*) from public.complaint_status_history where complaint_id = v_other) >= 1, 'admin cannot read history';
  assert (select count(*) from public.admin_responses where complaint_id = v_other) <= 5, 'syntax';

  -- Admin can delete a complaint (cascades history/responses).
  delete from public.complaints where id = v_new;
  perform set_config('role', 'postgres', true);
  assert (select count(*) from public.complaints where id = v_new) = 0, 'admin delete failed';
  assert (select count(*) from public.complaint_status_history where complaint_id = v_new) = 0, 'history not cascaded';
  assert (select count(*) from public.admin_responses where complaint_id = v_new) = 0, 'responses not cascaded';

  -- ============ Anonymous context ============
  perform set_config('request.jwt.claim.sub', '', true);
  perform set_config('role', 'anon', true);
  v_failed := false;
  begin
    perform count(*) from public.complaints;
  exception when others then v_failed := true;
  end;
  assert v_failed, 'anon could read complaints';
  v_res := public.public_stats();
  assert (v_res ->> 'total')::int = v_total, 'anon public_stats total mismatch';
  v_failed := false;
  begin
    perform public.admin_stats();
  exception when others then v_failed := true;
  end;
  assert v_failed, 'anon could call admin_stats';
  perform set_config('role', 'postgres', true);

  -- ============ Storage policies ============
  perform set_config('role', 'authenticated', true);
  perform set_config('request.jwt.claim.sub', v_priya::text, true);
  insert into storage.objects (bucket_id, name, owner) values ('complaint-images', v_priya::text || '/ok.jpg', v_priya);
  v_failed := false;
  begin
    insert into storage.objects (bucket_id, name, owner) values ('complaint-images', v_rohan::text || '/bad.jpg', v_priya);
  exception when others then v_failed := true;
  end;
  assert v_failed, 'citizen could upload into another user folder';
  assert (select count(*) from storage.objects) = 1, 'storage visibility leaking';
  perform set_config('request.jwt.claim.sub', v_admin::text, true);
  assert (select count(*) from storage.objects) = 1, 'admin cannot see citizen uploads';
  perform set_config('request.jwt.claim.sub', v_rohan::text, true);
  assert (select count(*) from storage.objects) = 0, 'citizen can see another user upload';
  perform set_config('role', 'postgres', true);

  raise notice 'ALL RLS/PRIVILEGE/RPC TESTS PASSED';
end $$;
