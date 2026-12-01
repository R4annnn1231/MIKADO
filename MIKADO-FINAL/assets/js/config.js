/* Konfigurasi publik MIKAdO.
   Publishable Key AMAN berada di frontend karena akses data dibatasi RLS.
   JANGAN PERNAH menaruh Secret Key / service_role di file ini. */
window.MIKADO_CONFIG = {
  SUPABASE_URL: "https://yxlncoczgqqdwfcuiwcs.supabase.co",
  SUPABASE_KEY: "sb_publishable_AqKZVHTgGai4NjzgoPqwGQ_dTnQEfN5", // Publishable Key (aman di frontend karena dibatasi RLS)
  STANDAR_URL: "assets/data/gizi_standar_permenkes_2_2020.json",
  KONTAK_IG: [
    { label: "@hmpsmikes", url: "https://instagram.com/hmpsmikes" },
    { label: "@d4_rekam_medis", url: "https://instagram.com/d4_rekam_medis" }
  ]
};
