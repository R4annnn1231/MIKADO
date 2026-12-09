-- Pesan ke tim support (pengganti email Gmail SMTP yang tidak didukung Edge Functions Supabase).
create table if not exists pesan_dukungan(
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references profiles(id) on delete cascade,
  pesan text not null check (char_length(pesan) between 1 and 2000),
  status text not null default 'baru' check (status in ('baru','selesai')),
  dibuat timestamptz not null default now());
create index if not exists pesan_dukungan_dibuat on pesan_dukungan(dibuat desc);
alter table pesan_dukungan enable row level security;
revoke all on pesan_dukungan from anon;
grant select, insert, update, delete on pesan_dukungan to authenticated;
-- Pengguna login boleh mengirim atas nama dirinya sendiri, maksimal 10 pesan per jam (cegah spam)
create policy pd_ins on pesan_dukungan for insert to authenticated
  with check (user_id = auth.uid() and (select count(*) from pesan_dukungan p where p.user_id = auth.uid() and p.dibuat > now() - interval '1 hour') < 10);
create policy pd_sel on pesan_dukungan for select to authenticated using (is_admin() or user_id = auth.uid());
create policy pd_upd on pesan_dukungan for update to authenticated using (is_admin()) with check (is_admin());
create policy pd_del on pesan_dukungan for delete to authenticated using (is_admin());
