-- Patch untuk database yang SUDAH menjalankan 001_mikado_schema.sql versi sebelumnya. Aman dijalankan ulang.
alter table status_gizi add column if not exists tren_alasan text;
alter table riwayat_kesehatan drop constraint if exists riwayat_kesehatan_asi_eksklusif_check;
alter table riwayat_kesehatan add constraint riwayat_kesehatan_asi_eksklusif_check check (asi_eksklusif in ('Ya','Tidak','Proses'));
do $$ begin
  if exists(select 1 from information_schema.columns where table_schema='public' and table_name='riwayat_kesehatan' and column_name='dicatat_pada') then
    alter table riwayat_kesehatan rename column dicatat_pada to tanggal_catat;
    alter table riwayat_kesehatan alter column tanggal_catat type date using tanggal_catat::date;
    alter table riwayat_kesehatan alter column tanggal_catat set default current_date;
  end if;
end $$;
