-- Pencatat pemakaian Asisten AI untuk membatasi biaya (bawaan 20 pertanyaan/jam/pengguna; ubah lewat secret AI_BATAS_PER_JAM).
create table if not exists ai_pemakaian(
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  dibuat timestamptz not null default now());
create index if not exists ai_pemakaian_user_waktu on ai_pemakaian(user_id, dibuat desc);
alter table ai_pemakaian enable row level security;       -- tanpa policy: hanya Edge Function (service_role) yang dapat mengakses
revoke all on ai_pemakaian from anon, authenticated;
-- Opsional, bersihkan data lama: delete from ai_pemakaian where dibuat < now() - interval '7 days';
