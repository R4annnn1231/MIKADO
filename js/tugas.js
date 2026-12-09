// Daftar tugas dari aplikasi lama (tidak diubah). Format: [label, usia min (bulan), usia maks (bulan, tidak termasuk), [[kode, teks], ...]]
const TUGAS=[
['Usia 0 - 6 Bulan',0,6,[['KP1','Mata melirik ke kanan dan ke kiri'],['TS2','Membalas senyum pada orang lain'],['GK3','Menegakkan kepala saat ditengkurapkan'],['GK4','Miring sendiri / Tengkurap mandiri'],['KA5','Mengeluarkan 3 suara berbeda (mengoceh)']]],
['Usia 6 - 12 Bulan',6,12,[['GH6','Meraih dan memegang benda di hadapannya'],['GK7','Duduk sendiri tanpa dibantu'],['GH8','Membuka tutup mainan/kotak'],['TS9','Aktif bermain "Ciluk-ba"'],['GH10','Mengambil benda dengan ibu jari dan telunjuk']]],
['Usia 1 - 2 Tahun',12,24,[['GK12','Berjalan sendiri tanpa berpegangan'],['MD14','Minum dari gelas sendiri tanpa tumpah'],['KA16','Menyebut 2 kata berbeda dengan benar']]],
['Usia 2 - 3 Tahun',24,36,[['GK24','Berlari tanpa sering jatuh'],['GH26','Mencoret-coret dengan alat tulis'],['KA28','Merangkai kalimat tanya atau sangkal'],['MD31','Membuka baju dan melepas celana sendiri']]],
['Usia 3 - 4 Tahun',36,48,[['GK34','Berdiri dengan satu kaki tanpa berpegangan'],['GH36','Menggambar garis lurus atau lingkaran'],['KC38','Mengenal dan menyebutkan minimal 1 warna'],['TS40','Mulai bermain bersama teman sebaya']]],
['Usia 4 - 5 Tahun',48,60,[['GK42','Melompat dengan satu kaki'],['GH45','Menggambar orang dengan minimal 3 bagian tubuh'],['KA47','Menceritakan kejadian sehari-hari dengan lancar'],['MD50','Mencuci dan mengeringkan tangan sendiri']]],
['Usia 5 - 6 Tahun',60,72,[['GK51','Berjalan lurus berganti kaki tanpa jatuh'],['GH53','Menggunting kertas mengikuti pola garis'],['KA56','Menghafal sajak atau bernyanyi lagu anak'],['TS58','Mentaati aturan permainan kelompok/berbagi']]]];
const JUMLAH=TUGAS.reduce((n,g)=>n+g[3].length,0);
if(typeof module==='object')module.exports={TUGAS,JUMLAH};
