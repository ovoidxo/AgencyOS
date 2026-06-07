insert into public.profiles (id, full_name, role, company_name)
values ('00000000-0000-0000-0000-000000000001', 'Alex Morgan', 'agency_admin', 'Northstar Studio')
on conflict (id) do nothing;

insert into public.clients (id, agency_id, name, contact_name, email, portal_token)
values
  ('10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'Aster Coffee Co.', 'Mia Chen', 'mia@example.com', 'demo-aster-portal'),
  ('10000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000001', 'Orbit Fitness', 'Sam Lee', 'sam@example.com', 'demo-orbit-portal')
on conflict (id) do nothing;

insert into public.projects (id, agency_id, client_id, share_token, name, brief, notes, status, due_date)
values
  ('20000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', 'share-carousel', 'June launch carousel', 'Five slide Instagram carousel for seasonal launch.', 'Client prefers editorial layouts and warm product photography.', 'Waiting for Approval', current_date + 4),
  ('20000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000002', 'share-membership', 'Summer membership ads', 'Paid social creative for Meta and TikTok.', 'Add mobile-first crops before final approval.', 'Revision Requested', current_date + 7)
on conflict (id) do nothing;
