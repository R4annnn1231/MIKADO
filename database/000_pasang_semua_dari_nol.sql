-- PEMASANGAN LENGKAP UNTUK DATABASE KOSONG: gabungan 001 + 002 + 004 + 005, urut dan siap dijalankan sekali.
-- Pakai HANYA jika tabel aplikasi BELUM ada (cek dulu dengan 000_cek_status.sql; hasilnya tidak boleh memuat 'tabel').
-- Jika tabel sudah ada, JANGAN jalankan ini: pakai 000_reset_bersih.sql lebih dulu, atau jalankan berkas satu per satu.
-- Setelah ini: 006_data_dummy.sql (opsional), lalu buat akun admin (lihat dokumentasi/konfigurasi-supabase.md).

-- ===================== 001_mikado_schema.sql =====================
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
  tren text, tren_alasan text, kategori_status text not null,
  versi_standar text not null default 'Permenkes 2/2020',
  acuan_tinggi_cm numeric(4,1));

create table riwayat_kesehatan(
  id_riwayat bigint generated always as identity primary key,
  nik_anak text not null references anak(nik_anak) on delete restrict,
  riwayat_imunisasi text, asi_eksklusif text not null check (asi_eksklusif in ('Ya','Tidak','Proses')),
  vitamin_a text, riwayat_mpasi text, riwayat_penyakit_alergi text, riwayat_rawat_inap text,
  tanggal_catat date not null default current_date);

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
  if m ? 'nik_anak' then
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

-- Admin pertama: buat pengguna di Dashboard > Authentication, lalu jalankan (ganti emailnya):
-- update profiles set role='admin' where id=(select id from auth.users where email='EMAIL_ADMIN');

-- ===================== 002_rekomendasi_gizi_seed.sql =====================
-- Rekomendasi menu MIKAdO. SEMUA baris bersumber dari dokumen resmi berikut (tidak ada menu karangan):
-- Keputusan Dirjen Kesehatan Primer dan Komunitas No. HK.02.02/B/576/2025, Juknis PMT Berbahan Pangan Lokal
-- bagi Ibu Hamil dan Balita Bermasalah Gizi, Lampiran 3 (Contoh Siklus Menu PMT Lokal Balita), hlm. 98.
-- Dokumen menyebut contoh ini untuk balita > 12 bulan; usia < 12 bulan disesuaikan prinsip PMBA.
-- Nama menu disalin dari dokumen; periksa hlm. 98 untuk gambar dan rinciannya. 'kandungan_utama' hanya memuat bahan yang tertulis pada nama menu.
-- Menu lama (5 baris di database TiDB) TIDAK dimigrasikan karena tidak memiliki sumber.
insert into rekomendasi_gizi(kategori_status,usia_min_bulan,usia_max_bulan,nama_menu,deskripsi,kandungan_utama,sumber)
select 'PMT Balita',12,59,m.nama,'Contoh menu siklus PMT lokal balita. Porsi disesuaikan standar porsi pada halaman Status Gizi.',m.isi,
 'Kepdirjen Kesprimkom HK.02.02/B/576/2025, Lampiran 3, hlm. 98'
from (values
 ('Sup kentang, bola daging','Kentang, daging'),('Kroket telur isi ayam dan wortel','Telur, ayam, wortel'),
 ('Lontong mie isi ayam dan telur puyuh','Mie, ayam, telur puyuh'),('Talam ubi abon ikan','Ubi, ikan'),
 ('Semar mendem isi ayam','Ayam'),('Mento ayam','Ayam'),('Nasi ikan kuah kuning','Nasi, ikan'),
 ('Puding roti (dengan telur)','Roti, telur'),('Barongko (dengan telur dan santan)','Telur, santan'),
 ('Tekwan ikan','Ikan'),('Macaroni kukus cincang daging','Makaroni, daging'),('Siomay ikan','Ikan'),
 ('Martabak tahu telur','Tahu, telur'),('Panekuk buah naga (dengan telur)','Buah naga, telur')) as m(nama,isi)
where not exists (select 1 from rekomendasi_gizi where kategori_status='PMT Balita');   -- aman dijalankan ulang (tidak menggandakan menu)

-- ===================== 004_ai_pemakaian.sql =====================
-- Pencatat pemakaian Asisten AI untuk membatasi biaya (bawaan 20 pertanyaan/jam/pengguna; ubah lewat secret AI_BATAS_PER_JAM).
create table if not exists ai_pemakaian(
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  dibuat timestamptz not null default now());
create index if not exists ai_pemakaian_user_waktu on ai_pemakaian(user_id, dibuat desc);
alter table ai_pemakaian enable row level security;       -- tanpa policy: hanya Edge Function (service_role) yang dapat mengakses
revoke all on ai_pemakaian from anon, authenticated;
-- Opsional, bersihkan data lama: delete from ai_pemakaian where dibuat < now() - interval '7 days';

-- ===================== 005_pesan_dukungan.sql =====================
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
