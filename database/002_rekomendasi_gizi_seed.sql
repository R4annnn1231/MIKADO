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
