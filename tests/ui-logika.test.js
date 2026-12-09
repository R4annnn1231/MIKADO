// Uji logika UI murni. Jalankan: node tests/ui-logika.test.js
const fs = require('fs'), path = require('path'), assert = require('assert');
const R = p => path.join(__dirname, '..', p), S = require(R('data/gizi_standar_permenkes_2_2020.json')).standar;
const { konfigKms: K, konfigImt: I } = require(R('js/grafik.js')), { TUGAS, JUMLAH } = require(R('js/tugas.js'));
let n = 0; const ok = (c, m) => { assert(c, m); n++; };
const inline = f => fs.readFileSync(R(f), 'utf8').match(/<script>([\s\S]*?)<\/script>/)[1];
const potong = (src, a, b) => src.slice(src.indexOf(a), src.indexOf(b));
ok(JUMLAH === 29 && TUGAS.length === 7, 'daftar tugas lama utuh');
for (const jk of ['L', 'P']) {
  const d = K(S, jk, [{ usia_bulan: 6, berat_badan: 7.2, tinggi_terkoreksi: 66 }]).data.datasets;
  ok(d.length === 8, 'grafik KMS ' + jk);
  for (let i = 0; i < 61; i++) { const y = [0, 1, 2, 3].map(j => d[j].data[i].y); ok(y[0] < y[1] && y[1] < y[2] && y[2] < y[3], 'pita KMS naik'); }
  ok(I(S, jk, [{ usia_bulan: 70, berat_badan: 20, tinggi_terkoreksi: 110 }]).data.datasets.length === 6, 'grafik IMT ' + jk);
}
const g = inline('gizi.html'); eval(potong(g, 'function rekomendasi', 'function standarEnergi') + ';globalThis.REK=rekomendasi;');
const T = (bb_u, bb_tb, tren) => ({ bb_u, bb_tb, tren });
ok(REK(T('Berat Normal', 'Normal', 'N (Naik)'), 3).jenis === 'asi' && REK(T('Gizi Buruk', 'Gizi Buruk', 'N (Naik)'), 20).jenis === 'rujuk', 'ASI & rujuk gizi buruk');
ok(REK(T('Gizi Kurang', 'Gizi Kurang', 'N (Naik)'), 20).hari === 56 && REK(T('Gizi Kurang', 'Normal', 'N (Naik)'), 20).hari === 28 && REK(T('Berat Normal', 'Normal', 'T (Tidak Naik)'), 20).hari === 14, 'PMT 56/28/14 hari');
ok(REK(T('Risiko Lebih', 'Normal', 'T (Tidak Naik)'), 20).jenis === 'rujuk' && REK(T('-', 'Tidak dihitung', 'N (Naik)'), 70).jenis === 'tidak', 'risiko lebih tanpa PMT; >59 bln tanpa menu');
const pf = inline('profil.html'); eval(potong(pf, 'function validasiProfil', 'function validasiPesan').replace('function validasiProfil', 'globalThis.VP=function'));
ok(VP({ lama: '', unameLama: 'a', unameBaru: 'a', passBaru: '' }).galat && VP({ lama: 'x', unameLama: 'a', unameBaru: 'b', passBaru: '' }).ubahU === true, 'validasi profil');
for (const f of fs.readdirSync(R('.')).filter(x => x.endsWith('.html'))) {
  const h = fs.readFileSync(R(f), 'utf8'); ok(!/sb_secret_[A-Za-z0-9_-]{10,}|eyJ[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{20,}|AIza[0-9A-Za-z_-]{20,}/.test(h), 'tidak ada nilai kunci rahasia di ' + f);
}
const cfg = fs.readFileSync(R('js/config.js'), 'utf8');
ok(/key: 'sb_publishable_/.test(cfg) && !/sb_secret_[A-Za-z0-9_-]{10,}|eyJ[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{20,}/.test(cfg), 'config.js hanya berisi Publishable Key (atau placeholder)');
for (const f of fs.readdirSync(R('.')).filter(x => x.endsWith('.html'))) {
  const h = fs.readFileSync(R(f), 'utf8'); ok(/npm\/@supabase\/supabase-js@2"/.test(h) && !/supabase-js@2\.45/.test(h), 'pustaka Supabase terkini di ' + f);
}
eval(fs.readFileSync(R('js/app.js'), 'utf8').match(/function galatId[\s\S]*?\n  return 'Terjadi kesalahan[^\n]*/)[0] + ';globalThis.GI=galatId;');
ok(/Kunci Supabase belum benar/.test(GI({ status: 401, message: 'Invalid API key' })) && /Email atau password salah/.test(GI({ status: 400, message: 'Invalid login credentials' })), 'pesan galat kunci vs password');
console.log('UJI LOGIKA UI LULUS:', n, 'pernyataan');
