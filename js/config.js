// Publishable Key AMAN di kode publik (tetap wajib RLS). JANGAN pernah menaruh Secret Key / service_role di sini.
window.MIKADO_CONFIG = {
  url: 'https://yxlncoczgqqdwfcuiwcs.supabase.co',
  key: 'sb_publishable_AqKZVHTgGai4NjzgoPqwGQ_dTnQEfN5',  // ganti dengan Publishable Key proyek Anda
  // Aktifkan (true) hanya setelah Edge Function terkait dideploy di Supabase:
  fitur: { ai: false }  // Edge Function 'ai-chat'. Pesan ke tim support memakai tabel pesan_dukungan (tanpa Edge Function).
};
