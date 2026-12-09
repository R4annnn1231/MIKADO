// API rekam medis untuk Dinkes/Puskesmas. Pemanggil membawa header X-API-KEY (secret DINKES_API_KEY).
// Contoh: GET https://<ref>.supabase.co/functions/v1/api-dinkes?nik=<16 digit>
import { createClient } from 'npm:@supabase/supabase-js@2';
import { bandingAman, bentukRespons, nikValid, ratakanPengukuran, kunciRahasia } from '../_shared/util.ts';

Deno.serve(async (req) => {
  const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { 'Content-Type': 'application/json' } });
  if (req.method !== 'GET') return json({ status: 'error', message: 'Metode tidak didukung' }, 405);

  const kunci = Deno.env.get('DINKES_API_KEY');
  if (!kunci || kunci.length < 16) return json({ status: 'error', message: 'API belum dikonfigurasi' }, 500);   // tidak pernah menerima kunci kosong/lemah
  if (!(await bandingAman(req.headers.get('X-API-KEY') ?? '', kunci))) return json({ status: 'error', message: 'Akses Ditolak: API Key tidak valid!' }, 401);

  const nik = new URL(req.url).searchParams.get('nik');
  if (!nikValid(nik)) return json({ status: 'error', message: 'Parameter nik harus 16 digit angka' }, 400);

  const db = createClient(Deno.env.get('SUPABASE_URL')!, kunciRahasia((k) => Deno.env.get(k)), { auth: { persistSession: false } });
  const a = await db.from('anak').select('nik_anak,nama_lengkap,tanggal_lahir,jenis_kelamin,posyandu_terdaftar').eq('nik_anak', nik!).maybeSingle();
  if (a.error) { console.error(a.error.message); return json({ status: 'error', message: 'Kesalahan server' }, 500); }
  if (!a.data) return json({ status: 'error', message: 'Data anak tidak ditemukan' }, 404);

  const [m, k] = await Promise.all([
    db.from('pengukuran').select('tanggal_pengukuran,usia_bulan,berat_badan,tinggi_badan,status_gizi(bb_u,tb_u,kategori_status)').eq('nik_anak', nik!).order('tanggal_pengukuran').order('id_pengukuran'),
    db.from('riwayat_kesehatan').select('riwayat_imunisasi,riwayat_penyakit_alergi,asi_eksklusif').eq('nik_anak', nik!).order('tanggal_catat', { ascending: false }).order('id_riwayat', { ascending: false }).limit(1),
  ]);
  if (m.error || k.error) { console.error((m.error ?? k.error)!.message); return json({ status: 'error', message: 'Kesalahan server' }, 500); }
  return json(bentukRespons(a.data, ratakanPengukuran(m.data ?? []), k.data?.[0]));
});
