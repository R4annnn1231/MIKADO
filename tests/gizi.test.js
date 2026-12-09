const assert=require('assert');const D=require('../data/gizi_standar_permenkes_2_2020.json');
const G=require('../js/gizi.js'),g=G.create(D);let n=0;const ok=(c,m)=>{assert(c,m);n++;};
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
// IMT/U 5-18 th laki-laki usia 61 bln (Tabel 15): 12.1 13.0 14.1 15.3 16.7 18.3 20.2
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
// TB/U 5-12 th laki-laki 61 bln (WHO 2007): 96.5 101.1 105.7 110.3 114.9 119.4 124.0 ; Permenkes tidak memuatnya
const tbu5=h=>H('L','2021-01-01','2026-02-01',16,h,'berdiri').indeks.tbu;
ok(tbu5(96.4).label==='Sangat Pendek'&&tbu5(96.5).label==='Stunting (Pendek)'&&tbu5(101.0).label==='Stunting (Pendek)');
ok(tbu5(101.1).label==='Tinggi Normal'&&tbu5(124.0).label==='Tinggi Normal'&&tbu5(124.1).label==='Tinggi'&&tbu5(110).sumber==='WHO 2007');
// perempuan 61 bln (WHO 2007): 95.3 100.1 104.8 109.6 114.4 119.1 123.9
const tbuP=h=>H('P','2021-01-01','2026-02-01',16,h,'berdiri').indeks.tbu.label;
ok(tbuP(95.2)==='Sangat Pendek'&&tbuP(95.3)==='Stunting (Pendek)'&&tbuP(100.0)==='Stunting (Pendek)'&&tbuP(100.1)==='Tinggi Normal'&&tbuP(123.9)==='Tinggi Normal'&&tbuP(124.0)==='Tinggi');
ok(Object.keys(D.standar.tbu_5_12_P.baris).length===95&&Object.keys(D.standar.tbu_5_12_L.baris).length===95,'95 baris L dan P');
ok(H('L','2013-01-31','2026-01-30',30,140,'berdiri').usia===155&&H('L','2013-01-31','2026-01-30',30,140,'berdiri').indeks.tbu.label!==null,'batas 155 bln masih dihitung');
ok(g.tren({usia:6,bb:7,bandBBU:2},{usia:7,bb:7.1,bandBBU:1},'L').kode==='T','turun ke bawah -2 SD = T');
ok(g.tren({usia:6,bb:9,bandBBU:3},{usia:7,bb:9.3,bandBBU:2},'L').kode==='N','risiko lebih -> normal bukan T');
console.log(`LULUS: ${n} pernyataan uji`);
