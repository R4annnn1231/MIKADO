# Deploy ke GitHub Pages
Hosting tetap GitHub Pages; file di folder ini adalah situs statis yang siap diunggah apa adanya.
1. Gantikan isi repository dengan isi folder ini (file `.nojekyll` sudah ada). **Pastikan tidak ada `.env` atau kunci rahasia.**
2. Jangan mengubah pengaturan Settings → Pages yang sudah berjalan, selain memilih branch/folder yang berisi file ini.
3. Buka `https://<pengguna>.github.io/<repo>/`. Semua tautan memakai jalur relatif sehingga aman untuk subfolder repo.
4. Pastikan Site URL di Supabase sama dengan alamat situs (lihat `SUPABASE.md`).
Catatan: folder `supabase/`, `tests/`, `docs/` ikut terunggah dan bersifat publik; tidak berisi rahasia.
