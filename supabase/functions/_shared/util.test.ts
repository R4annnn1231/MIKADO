import assert from 'node:assert';
import { kunciRahasia, SISTEM_AI, PESAN_GAGAL, bandingAman, nikValid, bersihkanPesan, batasPerJam, bangunBodyGemini, ambilTeksGemini, ratakanPengukuran, bentukRespons } from './util.ts';
let n = 0; const ok = (c: unknown, m?: string) => { assert(c, m); n++; };
ok(await bandingAman('rahasia-panjang-123456', 'rahasia-panjang-123456'), 'kunci sama');
ok(!(await bandingAman('rahasia-panjang-123456', 'rahasia-panjang-123457')), 'kunci beda 1 karakter');
ok(!(await bandingAman('', 'rahasia-panjang-123456')), 'kunci kosong ditolak');
ok(!(await bandingAman('pendek', 'rahasia-panjang-123456')), 'panjang beda ditolak');
ok(nikValid('1234567890123456') && !nikValid('123456789012345') && !nikValid('12345678901234561') && !nikValid('12345678901234ab') && !nikValid(null) && !nikValid("1' or '1'='1"), 'validasi NIK');
ok(bersihkanPesan('  halo  ') === 'halo' && bersihkanPesan('') === null && bersihkanPesan('   ') === null && bersihkanPesan(123) === null && bersihkanPesan('x'.repeat(1001)) === null && bersihkanPesan('x'.repeat(1000)) !== null, 'pesan');
ok(batasPerJam(undefined) === 20 && batasPerJam('5') === 5 && batasPerJam('0') === 20 && batasPerJam('abc') === 20 && batasPerJam('5000') === 20 && batasPerJam('-3') === 20, 'batas per jam');
const b = bangunBodyGemini('anak susah makan', 'SISTEM');
ok(b.systemInstruction.parts[0].text === 'SISTEM' && b.contents[0].parts[0].text === 'anak susah makan' && b.contents[0].role === 'user' && b.generationConfig.temperature === 0.7, 'body Gemini');
ok(ambilTeksGemini({ candidates: [{ content: { parts: [{ text: 'Halo ' }, { text: 'Bunda' }] } }] }) === 'Halo Bunda', 'ambil teks');
ok(ambilTeksGemini({}) === null && ambilTeksGemini(null) === null && ambilTeksGemini({ candidates: [{ content: { parts: [{}] } }] }) === null && ambilTeksGemini({ candidates: [] }) === null, 'respons kosong/aneh');
const rt = ratakanPengukuran([{ tanggal_pengukuran: '2026-01-02', usia_bulan: 0, berat_badan: 3.3, tinggi_badan: 50, status_gizi: { bb_u: 'Berat Normal', tb_u: 'Tinggi Normal', kategori_status: 'x' } },
  { tanggal_pengukuran: '2026-02-02', usia_bulan: 1, berat_badan: 4, tinggi_badan: 54, status_gizi: [{ bb_u: 'Gizi Kurang', tb_u: 'Tinggi Normal', kategori_status: 'y' }] },
  { tanggal_pengukuran: '2026-03-02', usia_bulan: 2, berat_badan: 5, tinggi_badan: 58, status_gizi: null }]);
ok(rt[0].bb_u === 'Berat Normal' && rt[1].bb_u === 'Gizi Kurang' && rt[2].bb_u === null && !('status_gizi' in rt[0]), 'ratakan: objek, larik, kosong');
const rs = bentukRespons({ nik_anak: '1' }, rt, undefined);
ok(rs.status === 'success' && rs.sumber_data === 'Aplikasi MIKAdO' && rs.data.kesehatan_terakhir === null && rs.data.grafik_pertumbuhan.length === 3 && Object.keys(rs.data).join() === 'identitas_pasien,kesehatan_terakhir,grafik_pertumbuhan', 'bentuk respons sama dgn versi lama');
ok(!/WhatsApp|Monitoring Kesehatan Anak Online/i.test(SISTEM_AI + PESAN_GAGAL) && /Manajemen Informasi Kesehatan Anak dan Orangtua/.test(SISTEM_AI) && /bukan pengganti tenaga kesehatan/.test(SISTEM_AI), 'prompt sudah dikoreksi');
ok(kunciRahasia((k) => ({ SUPABASE_SERVICE_ROLE_KEY: 'lama' } as Record<string, string>)[k]) === 'lama', 'kunci lama dipakai bila ada');
ok(kunciRahasia((k) => ({ SUPABASE_SECRET_KEYS: '{"default":"baru"}' } as Record<string, string>)[k]) === 'baru' && kunciRahasia(() => undefined) === '' && kunciRahasia((k) => ({ SUPABASE_SECRET_KEYS: 'bukan-json' } as Record<string, string>)[k]) === '', 'cadangan SUPABASE_SECRET_KEYS dan kegagalan aman');
console.log('UJI EDGE FUNCTIONS (fungsi murni) LULUS:', n, 'pernyataan');
