-- MIKAdO: skema Supabase (PostgreSQL). Jalankan di SQL Editor. Data dimulai kosong.
create sequence if not exists no_kms_seq;

create table profiles(
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique not null,
  role text not null default 'ortu' check (role in ('admin','ortu')),
  created_at timestamptz not null default now());

create table anak(
  nik_anak text primary key check (nik_anak ~ '^[0-9]{16}$'),
  nama_lengkap text not null,
  tanggal_lahir date not null check (tanggal_lahir <= current_date),
  jenis_kelamin text not null check (jenis_kelamin in ('L','P')),
  nama_ortu text not null,
  orangtua_id uuid references profiles(id) on delete set null,  -- NULL = dibuat admin
  alamat_lengkap text not null,
  posyandu_terdaftar text not null,
  no_register_kms text not null unique default lpad(nextval('no_kms_seq')::text, 6, '0'),
  bb_lahir numeric(5,2) not null check (bb_lahir >= 0),
  pb_lahir numeric(5,1) not null check (pb_lahir >= 0));

create table pengukuran(
  id_pengukuran bigint generated always as identity primary key,
  nik_anak text not null references anak(nik_anak) on delete restrict,
  tanggal_pengukuran date not null,
  usia_bulan int not null check (usia_bulan between 0 and 155),
  berat_badan numeric(5,2) not null check (berat_badan > 0),
  tinggi_badan numeric(5,1) not null check (tinggi_badan > 0),
  posisi_ukur text not null check (posisi_ukur in ('telentang','berdiri')),
  tinggi_terkoreksi numeric(5,1) not null,
  lingkar_kepala numeric(4,1), lila numeric(4,1));

create table status_gizi(
  id_status bigint generated always as identity primary key,
  id_pengukuran bigint not null unique references pengukuran(id_pengukuran) on delete cascade,
  bb_u text not null, tb_u text not null, bb_tb text not null, imt_u text not null,
  tren text, kategori_status text not null,
  versi_standar text not null default 'Permenkes 2/2020',
  acuan_tinggi_cm numeric(4,1));

-- asi_eksklusif 'Proses' = opsi form lama (Masih Proses < 6 Bulan)
create table riwayat_kesehatan(
  id_riwayat bigint generated always as identity primary key,
  nik_anak text not null references anak(nik_anak) on delete restrict,
  riwayat_imunisasi text, asi_eksklusif text not null check (asi_eksklusif in ('Ya','Tidak','Proses')),
  vitamin_a text, riwayat_mpasi text, riwayat_penyakit_alergi text, riwayat_rawat_inap text,
  dicatat_pada timestamptz not null default now());

create table pencapaian_perkembangan(
  id_capaian bigint generated always as identity primary key,
  nik_anak text not null references anak(nik_anak) on delete restrict,
  kode_tugas text not null, unique (nik_anak, kode_tugas));

create table rekomendasi_gizi(
  id_resep bigint generated always as identity primary key,
  kategori_status text not null, usia_min_bulan int not null, usia_max_bulan int not null,
  nama_menu text not null, deskripsi text, kandungan_utama text,
  sumber text not null);

-- Fungsi bantu (membaca profiles, BUKAN data yang bisa diubah pengguna)
create function is_admin() returns boolean language sql security definer stable set search_path=public
  as $$ select exists(select 1 from profiles where id=auth.uid() and role='admin') $$;
create function my_role() returns text language sql security definer stable set search_path=public
  as $$ select role from profiles where id=auth.uid() $$;
create function owns_anak(n text) returns boolean language sql security definer stable set search_path=public
  as $$ select exists(select 1 from anak where nik_anak=n and orangtua_id=auth.uid()) $$;

-- Pendaftaran orang tua: profil + anak dibuat atomik; peran SELALU 'ortu' (metadata tidak dipercaya)
create function handle_new_user() returns trigger language plpgsql security definer set search_path=public as $$
declare m jsonb := coalesce(new.raw_user_meta_data,'{}'::jsonb);
begin
  insert into profiles(id,username) values(new.id, coalesce(nullif(m->>'username',''), split_part(new.email,'@',1)));
  if nullif(m->>'nik_anak','') is not null then
    insert into anak(nik_anak,nama_lengkap,tanggal_lahir,jenis_kelamin,nama_ortu,orangtua_id,alamat_lengkap,posyandu_terdaftar,bb_lahir,pb_lahir)
    values(m->>'nik_anak',m->>'nama_anak',(m->>'tanggal_lahir')::date,m->>'jenis_kelamin',m->>'nama_ortu',new.id,
           m->>'alamat_lengkap',m->>'posyandu_terdaftar',coalesce(nullif(m->>'bb_lahir','')::numeric,0),coalesce(nullif(m->>'pb_lahir','')::numeric,0));
  end if;
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function handle_new_user();

-- RLS
alter table profiles enable row level security;
alter table anak enable row level security;
alter table pengukuran enable row level security;
alter table status_gizi enable row level security;
alter table riwayat_kesehatan enable row level security;
alter table pencapaian_perkembangan enable row level security;
alter table rekomendasi_gizi enable row level security;

revoke all on all tables in schema public from anon;
grant select,insert,update,delete on all tables in schema public to authenticated;
grant usage on sequence no_kms_seq to authenticated;

create policy p_sel on profiles for select to authenticated using (id=auth.uid() or is_admin());
create policy p_upd on profiles for update to authenticated using (id=auth.uid()) with check (id=auth.uid() and role=my_role());

create policy a_sel on anak for select to authenticated using (is_admin() or orangtua_id=auth.uid());
create policy a_ins on anak for insert to authenticated with check (is_admin());
create policy a_upd on anak for update to authenticated using (is_admin()) with check (is_admin());

create policy m_sel on pengukuran for select to authenticated using (is_admin() or owns_anak(nik_anak));
create policy m_wr  on pengukuran for all to authenticated using (is_admin()) with check (is_admin());

create policy s_sel on status_gizi for select to authenticated using (is_admin() or exists(
  select 1 from pengukuran p where p.id_pengukuran=status_gizi.id_pengukuran and owns_anak(p.nik_anak)));
create policy s_wr  on status_gizi for all to authenticated using (is_admin()) with check (is_admin());

create policy r_sel on riwayat_kesehatan for select to authenticated using (is_admin() or owns_anak(nik_anak));
create policy r_wr  on riwayat_kesehatan for all to authenticated using (is_admin()) with check (is_admin());

create policy c_sel on pencapaian_perkembangan for select to authenticated using (is_admin() or owns_anak(nik_anak));
create policy c_wr  on pencapaian_perkembangan for all to authenticated using (is_admin()) with check (is_admin());

create policy g_sel on rekomendasi_gizi for select to authenticated using (true);
create policy g_wr  on rekomendasi_gizi for all to authenticated using (is_admin()) with check (is_admin());

-- Pembatas pemakaian Asisten AI (hanya diakses Edge Function dengan service role; tanpa kebijakan = tertutup untuk klien)
create table ai_usage(user_id uuid not null references auth.users(id) on delete cascade, hari date not null default current_date, jumlah int not null default 0, primary key(user_id,hari));
alter table ai_usage enable row level security;
revoke all on ai_usage from anon, authenticated;

-- Tabel baru di masa depan tidak otomatis terbuka untuk anon
alter default privileges in schema public revoke all on tables from anon;

-- Admin pertama: buat pengguna di Dashboard > Authentication, lalu jalankan (ganti emailnya):
-- update profiles set role='admin' where id=(select id from auth.users where email='EMAIL_ADMIN');
