# Daftar Periksa Uji

Uji ini **wajib dilakukan langsung** (saya tidak dapat menjangkau Supabase atau GitHub Pages dari lingkungan pengembangan). Uji otomatis di `tests/` hanya mencakup logika.
Siapkan: 1 akun admin, 2 akun orang tua (Ortu A, Ortu B) dengan masing-masing 1 anak. Centang ✔ jika hasil sesuai. Catat galat apa adanya.

## A. Akun dan keamanan
| # | Langkah | Hasil yang diharapkan | ✔ |
|---|---|---|---|
| A1 | Daftar orang tua dengan NIK 16 digit | Akun dibuat; (jika konfirmasi aktif) pesan cek email | |
| A2 | Daftar dengan NIK 15 digit | Ditolak, pesan NIK harus 16 digit | |
| A3 | Daftar dengan NIK yang sudah ada | Ditolak, pesan pendaftaran gagal (NIK terdaftar) | |
| A4 | Masuk dengan password salah | Pesan "Email atau password salah" | |
| A5 | Masuk benar, lalu Keluar | Masuk ke Dashboard; Keluar kembali ke halaman masuk | |
| A6 | Buka `dashboard.html` tanpa login | Diarahkan ke halaman masuk | |
| A7 | Ortu A: lihat Dashboard dan semua menu | Hanya anak Ortu A yang tampil | |
| A8 | Ortu B: cari data Ortu A lewat menu mana pun | Tidak ada data Ortu A | |
| A9 | Ortu A: buka Console browser, jalankan `await sb.from('pengukuran').insert({nik_anak:'<NIK anaknya>',tanggal_pengukuran:'2026-01-01',usia_bulan:1,berat_badan:4,tinggi_badan:55,posisi_ukur:'telentang',tinggi_terkoreksi:55})` | Ditolak (galat izin / RLS) | |
| A10 | Ortu A: Console `await sb.from('profiles').update({role:'admin'}).eq('id','<id sendiri>').select()` | Tidak ada baris berubah; peran tetap orang tua | |
| A11 | Lihat sumber halaman dan tab Network | Tidak ada Secret Key / `service_role` / password | |

## B. Identitas (admin)
| # | Langkah | Hasil | ✔ |
|---|---|---|---|
| B1 | Tambah anak lengkap | Berhasil, No. KMS 6 digit otomatis | |
| B2 | Tambah anak NIK sama | Pesan NIK sudah terdaftar | |
| B3 | Cari dengan NIK, lalu No. KMS | Keduanya menampilkan anak yang sama | |
| B4 | Ubah nama anak dan nama orang tua | Tersimpan dan tampil | |
| B5 | Berat lahir 11 kg atau panjang 25 cm | Ditolak oleh formulir | |

## C. Pengukuran dan status gizi (admin)
Gunakan anak laki-laki lahir **2026-01-01** untuk C1–C4 dan seterusnya.
| # | Langkah | Hasil | ✔ |
|---|---|---|---|
| C1 | Ukur 2026-07-01 (6 bln), tinggi 67,6, telentang, BB **6,39** | BB/U "Gizi Kurang" | |
| C2 | Ubah BB menjadi **6,4** | BB/U "Berat Normal" | |
| C3 | Ubah BB menjadi **5,69** | BB/U "Gizi Buruk" | |
| C4 | Ubah BB menjadi **8,81** | BB/U "Risiko Lebih" (kuning, bukan hijau) | |
| C5 | Tanggal ukur sebelum tanggal lahir | Ditolak, pesan jelas | |
| C6 | Form: pilih tanggal | Usia terhitung otomatis; posisi telentang untuk <24 bln | |
| C7 | Anak lahir 2024-01-01, ukur 2026-01-01 (24 bln), tinggi 80, **berdiri**, BB **8,9** | BB/TB "Gizi Kurang" | |
| C8 | Sama dengan C7, BB **9,0** | BB/TB "Normal" | |
| C9 | Anak lahir 2021-01-01, ukur 2026-02-01 (61 bln), tinggi 96,4 | TB/U "Sangat Pendek" (sumber WHO 2007); 96,5 → "Stunting (Pendek)" | |
| C10 | Tren: lahir 2026-01-01; ukur 2026-01-02 (BB 3,3; TB 50), 2026-04-02 (BB 5,0; TB 59), 2026-07-02 (BB 7,4; TB 66), semua telentang | Pertama "Data Awal"; kedua **T** (kenaikan di bawah standar minimum 2.083 g); ketiga **N** | |
| C11 | Hapus pengukuran tengah (C10) | Tren pengukuran sesudahnya dihitung ulang | |
| C12 | Tinggi 125 cm pada anak 59 bulan | BB/TB "Tidak dihitung" (di luar rentang), tanpa galat | |
| C13 | Klik **Lihat grafik** | Satu grafik: berat (kiri) dan tinggi (kanan), pita merah/kuning/hijau; titik anak tampil | |
| C14 | Anak >61 bln punya pengukuran | Muncul grafik IMT menurut umur | |
| C15 | Login sebagai orang tua pemilik | Tabel dan grafik tampil; tidak ada tombol Tambah/Ubah/Hapus | |

## D. Status Gizi dan rekomendasi
| # | Langkah | Hasil | ✔ |
|---|---|---|---|
| D1 | Pengukuran C7 (BB/TB Gizi Kurang) → Lihat rekomendasi | PMT **56 hari**, tabel porsi, kebutuhan energi, contoh menu bersumber | |
| D2 | Anak <6 bulan | "ASI eksklusif" | |
| D3 | Anak >59 bulan | "Rekomendasi menu belum tersedia", tanpa menu | |
| D4 | BB/TB Gizi Buruk | Rujuk ke fasilitas kesehatan, tanpa PMT | |
| D5 | Risiko Lebih | Rujuk ke Puskesmas, tanpa PMT | |

## E. Riwayat, Perkembangan, Audit, Profil, Pesan
| # | Langkah | Hasil | ✔ |
|---|---|---|---|
| E1 | Riwayat: tambah dengan ASI "Masih proses" dan tanggal kemarin | Tersimpan; tanggal yang diisi tampil (bukan hari ini) | |
| E2 | Riwayat: Hapus | Konfirmasi, lalu terhapus | |
| E3 | Riwayat: Cetak laporan | Pratinjau cetak hanya kop dan tabel (tanpa menu/tombol), tabel tidak berubah jadi kartu | |
| E4 | Perkembangan: centang 3 tugas, simpan, muat ulang | Centang bertahan; hitungan "Tercapai X dari 29" benar | |
| E5 | Perkembangan: anak >6 tahun | Muncul penjelasan CKG Sekolah | |
| E6 | Audit: filter rentang tanggal | Tabel pengukuran tersaring; rentang terbalik ditolak | |
| E7 | Audit: Cetak dengan sebagian bagian tidak dicentang | Bagian tersebut tidak ikut tercetak | |
| E8 | Profil: ubah username (password lama benar) | Berhasil; username baru tampil | |
| E9 | Profil: password lama salah | Ditolak | |
| E10 | Profil: ubah password, keluar, masuk dengan password baru | Berhasil | |
| E11 | Profil: kirim pesan ke tim support (orang tua) | Berhasil; muncul di halaman Pesan Dukungan admin | |
| E12 | Kirim 11 pesan dalam 1 jam | Pesan ke-11 ditolak (batas 10/jam) | |

## F. Edge Functions (jika diaktifkan)
| # | Langkah | Hasil | ✔ |
|---|---|---|---|
| F1 | `api-dinkes` tanpa header X-API-KEY | 401 Akses Ditolak | |
| F2 | `api-dinkes?nik=<NIK valid>` dengan kunci benar | JSON identitas, kesehatan terakhir, grafik pertumbuhan | |
| F3 | `api-dinkes?nik=abc` | 400 | |
| F4 | Chat Asisten AI (setelah `fitur.ai: true`) | Balasan muncul; tanpa HTML aneh | |
| F5 | Chat tanpa login | Tidak bisa (fungsi menolak) | |

## G. Tampilan dan hosting
| # | Langkah | Hasil | ✔ |
|---|---|---|---|
| G1 | Lebar 360, 768, 1280 px | Tidak ada elemen bertumpuk/terpotong; tabel jadi kartu di ponsel; menu geser berfungsi | |
| G2 | Buka dari alamat GitHub Pages; muat ulang di tiap halaman | Semua halaman terbuka tanpa 404 | |
| G3 | Console browser | Tidak ada galat merah saat memuat | |
| G4 | Tombol sentuh | Mudah ditekan (≥ 44 px) | |
| G5 | Fokus keyboard (Tab) | Fokus terlihat; menu dan dialog dapat dioperasikan | |
