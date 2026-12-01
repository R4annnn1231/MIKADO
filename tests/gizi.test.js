const assert=require('assert');const D=require('../assets/data/gizi_standar_permenkes_2_2020.json');
const G=require('../assets/js/gizi.js'),g=G.create(D);let n=0;const ok=(c,m)=>{assert(c,m);n++;};
const H=(jk,lahir,ukur,bb,tb,posisi)=>g.hitung({tglLahir:lahir,tglUkur:ukur,jk,bb,tb,posisi});
// usia bulan penuh
ok(G.usiaBulan('2026-01-31','2026-02-28')===0,'31 Jan->28 Feb = 0');ok(G.usiaBulan('2026-01-31','2026-03-31')===2,'2 bln');
// BB/U laki-laki 6 bln: -3SD 5.7, -2SD 6.4, +1SD 8.8  (Tabel 1)
const bbu=b=>H('L','2026-01-01','2026-07-01',b,67.6,'telentang').indeks.bbu.label;
ok(bbu(5.69)==='Gizi Buruk','<-3');ok(bbu(5.7)==='Gizi Kurang','=-3 masuk -3..<-2');ok(bbu(6.39)==='Gizi Kurang');
ok(bbu(6.4)==='Berat Normal','=-2 normal');ok(bbu(8.8)==='Berat Normal','=+1 normal');ok(bbu(8.81)==='Risiko Lebih','>+1');
// BB/TB laki-laki 24-60 bln, tinggi 80.0 (Tabel 5): 8.3 9.0 9.7 10.6 11.5 12.6 13.7
const bbtb=b=>H('L','2024-01-01','2026-01-01',b,80.0,'berdiri').indeks.bbtb.label;
ok(bbtb(8.2)==='Gizi Buruk');ok(bbtb(8.9)==='Gizi Kurang');ok(bbtb(9.0)==='Normal');ok(bbtb(11.5)==='Normal');
ok(bbtb(11.6)==='Risiko Lebih');ok(bbtb(12.7)==='Gizi Lebih');ok(bbtb(13.8)==='Obesitas');
// koreksi 0,7 cm & pembulatan 0,5
ok(G.tinggiAcuan(70,10,'berdiri')===70.7&&G.tinggiAcuan(80,30,'telentang')===79.3&&G.tinggiAcuan(80,30,'berdiri')===80);
ok(G.bulat05(80.24)==='80.0'&&G.bulat05(80.25)==='80.5'&&G.bulat05(80.74)==='80.5');
// baris yang dikoreksi (Tabel 12, 69.5 cm, -3SD=6.3)
ok(D.standar.bbtb_P.baris['69.5'][0]===6.3,'koreksi 6.3 terpasang');
// IMT/U 5-18 th laki-laki usia 61 bln (Tabel 15, baris 5 th 1 bln): 12.1 13.0 14.1 15.3 16.6 18.3 20.2
const imt=bb=>H('L','2021-01-01','2026-02-01',bb,100,'berdiri').indeks.imtu; // IMT = bb/1.0^2... tinggi 100 cm
ok(imt(12.0).label==='Gizi Buruk'&&imt(12.9).label==='Gizi Kurang'&&imt(15.3).label==='Normal');
ok(imt(18.3).label==='Gizi Lebih'&&imt(18.4).label==='Obesitas'&&imt(16.6).label==='Normal'&&imt(16.7).label==='Gizi Lebih');
// di luar rentang: tinggi 125 cm pada 59 bln -> tidak dihitung
ok(H('L','2021-02-01','2026-01-15',20,125,'berdiri').indeks.bbtb.label===null,'di luar rentang tidak ditebak');
// batas usia
ok(H('L','2013-01-01','2026-01-01',30,140,'berdiri').diLuar===true,'>12th11bln di luar cakupan');
// tren
ok(g.tren(null,{usia:1,bb:4},'L').kode==='Data Awal');
ok(g.tren({usia:3,bb:6},{usia:4,bb:6},'L').kode==='T');
ok(g.tren({usia:0,bb:3.3,bandBBU:2},{usia:3,bb:5.0,bandBBU:2},'L').kode==='T','kenaikan 1700g < 2083g (Tabel 17)');
ok(g.tren({usia:0,bb:3.3,bandBBU:2},{usia:3,bb:5.6,bandBBU:2},'L').kode==='N','2300g >= 2083g');
console.log(`LULUS: ${n} pernyataan uji`);
