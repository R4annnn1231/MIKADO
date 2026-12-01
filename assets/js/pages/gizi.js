MIKADO.mulai('gizi','Status Gizi',async(ctx,el)=>{
const {sb,esc,fmtTgl,toast,sibuk,pesanGalat,lencana,trenTeks,usiaTeks,gizi,TIDAK}=MIKADO;
el.innerHTML=`<div class="judul-halaman"><div><h1>Status Gizi</h1><p>Hasil penilaian status gizi menurut Permenkes No. 2 Tahun 2020.</p></div></div><div class="panel" id="pilih"></div><div id="hasil"></div>`;
const r=await MIKADO.pilihAnak(ctx,document.getElementById('pilih')); const H=document.getElementById('hasil');
const {D,G}=await gizi();
const {data:menu0}=await sb.from('rekomendasi_gizi').select('*').order('usia_min_bulan');
let menu=menu0||[];
const kelompok=(t)=>/Kurang|Buruk/.test(t)?['Gizi Kurang','Gizi Buruk','Kurang']:/Lebih|Obesitas|Risiko/.test(t)?['Risiko Gizi Lebih','Risiko Lebih','Lebih','Obesitas']:['Normal','Berat Normal','Gizi Baik'];
function formMenu(){ return ctx.admin?`<details class="panel"><summary style="cursor:pointer;font-weight:600">Tambah menu rekomendasi (admin)</summary><form id="fm" novalidate style="margin-top:16px"><div class="grid-form">
<div><label for="m-kat">Kategori status</label><select id="m-kat" required><option>Gizi Kurang</option><option>Normal</option><option>Risiko Gizi Lebih</option></select></div>
<div><label for="m-min">Usia minimum (bulan)</label><input id="m-min" type="number" min="0" max="155" required></div>
<div><label for="m-max">Usia maksimum (bulan)</label><input id="m-max" type="number" min="0" max="155" required></div>
<div><label for="m-nama">Nama menu</label><input id="m-nama" required></div>
<div><label for="m-kand">Kandungan utama</label><input id="m-kand"></div>
<div><label for="m-sumber">Sumber rujukan (wajib)</label><input id="m-sumber" required placeholder="Contoh: Pedoman PMBA Kemenkes 2020, hlm. …"><div class="bantu">Isi hanya menu yang bersumber dari pedoman resmi.</div></div>
<div class="penuh"><label for="m-desk">Deskripsi / cara penyajian</label><textarea id="m-desk"></textarea></div></div><div class="baris" style="margin-top:16px"><button class="tombol utama-aksi" type="submit">Simpan menu</button></div></form></details>`:''; }
if(!r.anak){H.innerHTML=MIKADO.panelBelum(r,ctx);return;}
const a=r.anak;
const {data,error}=await sb.from('pengukuran').select('*,status_gizi(*)').eq('nik_anak',a.nik_anak).order('tanggal_pengukuran',{ascending:false}).order('id_pengukuran',{ascending:false}); if(error) throw error;
const ms=(data||[]).map(m=>({...m,s:Array.isArray(m.status_gizi)?m.status_gizi[0]:m.status_gizi}));
if(!ms.length){H.innerHTML=`<div class="panel kosong"><strong>Belum ada pengukuran</strong>Status gizi dihitung setelah pengukuran pertama dicatat.${ctx.admin?'<br><br><a class="tombol utama-aksi" href="pengukuran.html?cari='+a.no_register_kms+'">Tambah pengukuran</a>':''}</div>`;return;}
const m=ms[0], s=m.s;
const h=G.hitung({tglLahir:a.tanggal_lahir,tglUkur:m.tanggal_pengukuran,jk:a.jenis_kelamin,bb:+m.berat_badan,tb:+m.tinggi_badan,posisi:m.posisi_ukur});
const nm={bbu:['BB menurut Umur (BB/U)','kg',[1,4]],tbu:[h.usia<24?'PB menurut Umur (PB/U)':'TB menurut Umur (TB/U)','cm',[1,6]],bbtb:[h.usia<24?'BB menurut PB (BB/PB)':'BB menurut TB (BB/TB)','kg',[1,4]],imtu:['IMT menurut Umur (IMT/U)','kg/m²',[1,4]]};
const kartu=Object.keys(h.indeks).map(k=>{const x=h.indeks[k],[judul,sat,[lo,hi]]=nm[k]; const ok=x.label&&x.rentang;
 return `<div class="panel"><small>${judul}</small><div style="font-size:1.5rem;font-family:var(--f-judul);margin:4px 0">${x.nilai} <span style="font-size:.9rem;font-family:var(--f-isi)">${sat}</span></div>${ok?lencana(x.label):'<span class="lencana netral">'+TIDAK+'</span>'}
 <small style="margin-top:8px">${ok?`Rentang normal: ${x.rentang[lo]} – ${x.rentang[hi]} ${sat}`:'Ukuran di luar rentang tabel standar; tidak diperkirakan.'}</small>${k==='bbtb'&&x.acuan?`<small>Dibandingkan dengan tinggi acuan ${x.acuan} cm</small>`:''}</div>`}).join('');
const teks=s?`${s.bb_u} ${s.bb_tb} ${s.imt_u}`:''; const kw=kelompok(teks);
const cocok=menu.filter(x=>kw.some(k=>String(x.kategori_status).toLowerCase().includes(k.toLowerCase()))&&x.usia_min_bulan<=m.usia_bulan&&m.usia_bulan<=x.usia_max_bulan);
H.innerHTML=`<div class="panel"><h2>${esc(a.nama_lengkap)}</h2><p>Pengukuran terakhir: ${fmtTgl(m.tanggal_pengukuran)} · usia ${usiaTeks(m.usia_bulan)} · BB ${m.berat_badan} kg · TB ${m.tinggi_badan} cm</p>
<div class="indeks-kartu">${kartu}</div><div class="pesan info" style="margin:16px 0 0">Status akhir dinilai dari seluruh indeks di atas, bukan satu indeks saja. Hasil ini membantu pemantauan dan bukan diagnosis; konsultasikan dengan tenaga kesehatan.</div></div>
${s&&s.tren?`<div class="panel"><h3>Tren berat badan</h3><p><span class="lencana ${trenTeks(s.tren).startsWith('N')?'ok':trenTeks(s.tren).startsWith('T')?'waspada':'netral'}">${esc(trenTeks(s.tren))}</span></p><p>${esc((s.tren.split(' — ')[1])||'')}</p></div>`:''}
<div class="panel"><h2>Rekomendasi menu</h2>${cocok.length?`<div class="tabel-bungkus"><table class="responsif"><thead><tr><th>Menu</th><th>Usia</th><th>Kandungan utama</th><th>Keterangan</th><th>Sumber</th></tr></thead><tbody>${cocok.map(x=>`<tr><td data-label="Menu"><b>${esc(x.nama_menu)}</b></td><td data-label="Usia">${x.usia_min_bulan}–${x.usia_max_bulan} bln</td><td data-label="Kandungan">${esc(x.kandungan_utama||'-')}</td><td data-label="Keterangan">${esc(x.deskripsi||'-')}</td><td data-label="Sumber">${esc(x.sumber)}</td></tr>`).join('')}</tbody></table></div>`:
`<div class="kosong"><strong>Belum ada menu untuk usia dan status ini</strong>Menu rekomendasi hanya ditampilkan jika bersumber dari pedoman resmi.${ctx.admin?' Tambahkan menu bersumber lewat formulir di bawah.':''}</div>`}</div>${formMenu()}
<div class="panel"><h2>Riwayat status gizi</h2><div class="tabel-bungkus"><table class="responsif"><thead><tr><th>Tanggal</th><th>Usia</th><th>BB/U</th><th>TB/U</th><th>BB/TB</th><th>IMT/U</th><th>Tren</th></tr></thead><tbody>${ms.map(x=>{const t=x.s;return `<tr><td data-label="Tanggal">${fmtTgl(x.tanggal_pengukuran)}</td><td data-label="Usia">${usiaTeks(x.usia_bulan)}</td><td data-label="BB/U">${t?lencana(t.bb_u):'-'}</td><td data-label="TB/U">${t?lencana(t.tb_u):'-'}</td><td data-label="BB/TB">${t?lencana(t.bb_tb):'-'}</td><td data-label="IMT/U">${t?lencana(t.imt_u):'-'}</td><td data-label="Tren">${t&&t.tren?esc(trenTeks(t.tren)):'-'}</td></tr>`}).join('')}</tbody></table></div></div>`;
const fm=document.getElementById('fm'); if(fm) fm.onsubmit=async(e)=>{e.preventDefault(); if(!fm.reportValidity())return; const v=(i)=>document.getElementById(i).value.trim();
 await sibuk(fm.querySelector('[type=submit]'),async()=>{ const {error}=await sb.from('rekomendasi_gizi').insert({kategori_status:v('m-kat'),usia_min_bulan:+v('m-min'),usia_max_bulan:+v('m-max'),nama_menu:v('m-nama'),kandungan_utama:v('m-kand')||null,deskripsi:v('m-desk')||null,sumber:v('m-sumber')});
  if(error) return toast(pesanGalat(error),'galat'); toast('Menu disimpan'); setTimeout(()=>location.reload(),600); }); };
});
