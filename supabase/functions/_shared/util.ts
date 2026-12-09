// Fungsi murni (tanpa Deno/jaringan) supaya bisa diuji. Dipakai ai-chat dan api-dinkes.
export const SISTEM_AI =
  "Anda adalah 'Asisten AI MIKAdO', asisten yang ramah, empatik, dan profesional untuk platform MIKAdO " +
  '(Manajemen Informasi Kesehatan Anak dan Orangtua). Tugas Anda: ' +
  '1. Menjawab dengan jelas dan solutif mengenai pertumbuhan dan perkembangan anak, gizi, pencegahan stunting, imunisasi, ' +
  'dan kesehatan anak usia 0 bulan sampai 12 tahun. ' +
  '2. Memberi panduan penggunaan fitur MIKAdO (menu Pengukuran/KMS, Status Gizi, Riwayat, Perkembangan, Pusat Audit, dan Profil). ' +
  "3. Gunakan sapaan hangat seperti 'Ayah/Bunda'. " +
  '4. Anda bukan pengganti tenaga kesehatan: jangan mendiagnosis atau meresepkan obat dan dosis. Untuk tanda bahaya ' +
  '(sesak napas, kejang, demam tinggi pada bayi, tidak mau makan atau minum, lemas berat, dehidrasi) anjurkan segera ke fasilitas kesehatan. ' +
  '5. Jika pengguna mengalami kendala teknis, arahkan menghubungi tim MIKAdO lewat Instagram @hmpsmikes atau @d4_rekam_medis.';

export const PESAN_GAGAL =
  'Halo Ayah/Bunda! Saat ini Asisten AI sedang mengalami kendala koneksi. Jika ada hal mendesak seputar tumbuh kembang si kecil, ' +
  'silakan hubungi tim MIKAdO lewat Instagram @hmpsmikes atau @d4_rekam_medis, atau datang ke Puskesmas terdekat.';

export const PESAN_BATAS =
  'Batas pertanyaan per jam sudah tercapai. Silakan coba lagi nanti. Untuk hal mendesak, hubungi tenaga kesehatan atau Puskesmas terdekat.';

export async function bandingAman(a: string, b: string): Promise<boolean> {
  const enc = new TextEncoder();
  const [x, y] = await Promise.all([
    crypto.subtle.digest('SHA-256', enc.encode(a)),
    crypto.subtle.digest('SHA-256', enc.encode(b)),
  ]);
  const p = new Uint8Array(x), q = new Uint8Array(y);
  let r = 0;
  for (let i = 0; i < p.length; i++) r |= p[i] ^ q[i];
  return r === 0;
}

export const nikValid = (n: string | null | undefined): boolean => !!n && /^[0-9]{16}$/.test(n);

export function bersihkanPesan(m: unknown, maks = 1000): string | null {
  if (typeof m !== 'string') return null;
  const t = m.trim();
  return t && t.length <= maks ? t : null;
}

export const batasPerJam = (v: string | undefined, bawaan = 20): number => {
  const n = Number(v);
  return Number.isInteger(n) && n > 0 && n <= 1000 ? n : bawaan;
};

export const bangunBodyGemini = (pesan: string, sistem: string) => ({
  systemInstruction: { parts: [{ text: sistem }] },
  contents: [{ role: 'user', parts: [{ text: pesan }] }],
  generationConfig: { temperature: 0.7 },
});

// deno-lint-ignore no-explicit-any
export function ambilTeksGemini(j: any): string | null {
  const p = j?.candidates?.[0]?.content?.parts;
  if (!Array.isArray(p)) return null;
  const t = p.map((x: { text?: string }) => x?.text ?? '').join('').trim();
  return t || null;
}

// deno-lint-ignore no-explicit-any
export function ratakanPengukuran(rows: any[]) {
  return rows.map((r) => {
    const s = Array.isArray(r.status_gizi) ? r.status_gizi[0] : r.status_gizi;
    return {
      tanggal_pengukuran: r.tanggal_pengukuran, usia_bulan: r.usia_bulan, berat_badan: r.berat_badan, tinggi_badan: r.tinggi_badan,
      bb_u: s?.bb_u ?? null, tb_u: s?.tb_u ?? null, kategori_status: s?.kategori_status ?? null,
    };
  });
}

export const bentukRespons = (identitas: unknown, grafik: unknown[], kesehatan: unknown) => ({
  status: 'success', sumber_data: 'Aplikasi MIKAdO',
  data: { identitas_pasien: identitas, kesehatan_terakhir: kesehatan ?? null, grafik_pertumbuhan: grafik },
});

// Kunci rahasia server: pakai SUPABASE_SERVICE_ROLE_KEY (lama) bila ada; jika platform sudah menghapusnya, ambil dari SUPABASE_SECRET_KEYS (JSON, kunci "default").
export function kunciRahasia(baca: (k: string) => string | undefined): string {
  const lama = baca('SUPABASE_SERVICE_ROLE_KEY');
  if (lama) return lama;
  try { return (JSON.parse(baca('SUPABASE_SECRET_KEYS') ?? '{}') as Record<string, string>)['default'] ?? ''; } catch { return ''; }
}
