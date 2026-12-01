MIKADO.mulai('pengukuran','Pengukuran',async(ctx,el)=>{
const {sb,esc,fmtTgl,toast,sibuk,pesanGalat,konfirmasi,lencana,trenTeks,usiaTeks,hitungUlang,gizi,hariIni}=MIKADO;
el.innerHTML=`<div class="judul-halaman"><div><h1>Pengukuran</h1><p>Grafik pertumbuhan dan catatan pengukuran (standar Permenkes No. 2 Tahun 2020).</p></div></div><div class="panel" id="pilih"></div><div id="hasil"></div>`;
const r=await MIKADO.pilihAnak(ctx,document.getElementById('pilih')); const H=document.getElementById('hasil');
if(!r.anak){H.innerHTML=MIKADO.panelBelum(r,ctx);return;}
const a=r.anak, {D,G}=await gizi();
let edit=null;
async function muat(){
 const {data,error}=await sb.from('pengukuran').select('*,status_gizi(*)').eq('nik_anak',a.nik_anak).order('tanggal_pengukuran').order('id_pengukuran'); if(error) throw error;
 const ms=(data||[]).map(m=>({...m,s:Array.isArray(m.status_gizi)?m.status_gizi[0]:m.status_gizi}));
 const desc=[...ms].reverse();
 const tren=(s)=>{ if(!s||!s.tren) return '<span class="lencana netral">-</span>'; const k=trenTeks(s.tren), al=(s.tren.split(' — ')[1]||''); const c=k.startsWith('N')?'ok':k.startsWith('T')?'waspada':'netral'; return `<span class="lencana ${c}" title="${esc(al)}">${esc(k)}</span>`; };
 H.innerHTML=`<div class="panel"><h2>${esc(a.nama_lengkap)} <small style="font-weight:400;color:var(--tinta-2)">· ${a.jenis_kelamin==='L'?'Laki-laki':'Perempuan'} · KMS ${esc(a.no_register_kms)}</small></h2>
 ${ms.length?`<div class="kotak-grafik"><canvas id="gr" role="img" aria-label="Grafik pertumbuhan ${esc(a.nama_lengkap)} terhadap kurva standar Permenkes"></canvas></div><p class="bantu">Pita warna berasal dari tabel standar Permenkes No. 2/2020 untuk ${a.jenis_kelamin==='L'?'laki-laki':'perempuan'}. Tinggi memakai nilai yang sudah dikoreksi posisi ukur.</p>`:
 '<div class="kosong"><strong>Belum ada pengukuran</strong>'+(ctx.admin?'Tambahkan pengukuran pertama di formulir di bawah.':'Pengukuran akan tampil setelah dicatat petugas.')+'</div>'}</div>
 ${ctx.admin?`<div class="panel"><h2 id="jf">Tambah pengukuran</h2><form id="f" novalidate><div class="grid-form">
 <div><label for="tgl">Tanggal pengukuran</label><input id="tgl" type="date" required min="${a.tanggal_lahir}" max="${hariIni()}" value="${hariIni()}"><div class="bantu" id="usia-info"></div></div>
 <div><label for="bb">Berat badan (kg)</label><input id="bb" type="number" step="0.01" min="0.5" max="100" required></div>
 <div><label for="tb">Panjang / tinggi badan (cm)</label><input id="tb" type="number" step="0.1" min="30" max="180" required></div>
 <div><label for="pos">Posisi ukur</label><select id="pos"><option value="telentang">Telentang (panjang badan)</option><option value="berdiri">Berdiri (tinggi badan)</option></select><div class="bantu" id="pos-info"></div></div>
 <div><label for="lk">Lingkar kepala (cm), opsional</label><input id="lk" type="number" step="0.1" min="20" max="70"></div>
 <div><label for="lila">LILA (cm), opsional</label><input id="lila" type="number" step="0.1" min="5" max="40"></div></div>
 <div class="baris" style="margin-top:16px"><button class="tombol utama-aksi" type="submit" id="simpan">Simpan pengukuran</button><button type="button" class="tombol sekunder" id="batal" hidden>Batal ubah</button></div></form></div>`:''}
 <div class="panel"><h2>Catatan pengukuran</h2>${ms.length?`<div class="tabel-bungkus"><table class="responsif"><thead><tr><th>No</th><th>Tanggal</th><th>Usia</th><th class="angka">BB (kg)</th><th class="angka">TB (cm)</th><th>LK / LILA</th><th>Status gizi &amp; tren</th>${ctx.admin?'<th>Aksi</th>':''}</tr></thead><tbody>${desc.map((m,i)=>{const s=m.s,k=m.usia_bulan>60;return `<tr><td data-label="No">${i+1}</td><td data-label="Tanggal">${fmtTgl(m.tanggal_pengukuran)}</td><td data-label="Usia">${usiaTeks(m.usia_bulan)}</td><td class="angka" data-label="BB (kg)">${m.berat_badan}</td><td class="angka" data-label="TB (cm)">${m.tinggi_badan}${m.tinggi_terkoreksi!=m.tinggi_badan?` <small title="Tinggi acuan setelah koreksi posisi ukur">(${m.tinggi_terkoreksi})</small>`:''}</td><td data-label="LK / LILA">${m.lingkar_kepala??'-'} / ${m.lila??'-'}</td><td data-label="Status">${s?(k?lencana(s.imt_u):lencana(s.bb_u)+' '+lencana(s.tb_u)+' '+lencana(s.bb_tb)):'-'} ${tren(s)}</td>${ctx.admin?`<td data-label="Aksi"><div class="aksi"><button class="tombol sekunder kecil" data-u="${m.id_pengukuran}">Ubah</button><button class="tombol bahaya kecil" data-h="${m.id_pengukuran}">Hapus</button></div></td>`:''}</tr>`}).join('')}</tbody></table></div><p class="bantu">Tiap lencana menyebut indeksnya pada halaman Status Gizi: BB menurut umur, TB menurut umur, dan BB menurut TB.</p>`:'<div class="kosong"><strong>Belum ada pengukuran</strong></div>'}</div>`;
 if(ms.length) gambar(ms);
 if(ctx.admin) pasangForm(ms);
}
function gambar(ms){
 const jk=a.jenis_kelamin, last=ms[ms.length-1], kecil=last.usia_bulan<=60, xmin=kecil?0:61, xmax=kecil?60:155;
 const tab=D.standar[(kecil?'bbu_':'imtu_5_18_')+jk];
 const pts=(t,i,lo,hi)=>{const o=[];for(let m=lo;m<=hi;m++){const w=t.baris[String(m)];if(w)o.push({x:m,y:w[i]});}return o;};
 const imt=(m)=>+(m.berat_badan/Math.pow(m.tinggi_terkoreksi/100,2)).toFixed(2);
 const dalam=ms.filter(m=>m.usia_bulan>=xmin&&m.usia_bulan<=xmax);
 const band=(l,d,warna,fill)=>({label:l,data:d,fill,backgroundColor:`rgba(${warna},.15)`,borderColor:`rgba(${warna},.85)`,borderWidth:1.5,pointRadius:0,order:10,tension:.2});
 const ds=[band(kecil?'Gizi kurang / buruk (di bawah −2 SD)':'Gizi kurang / buruk (di bawah −2 SD)',pts(tab,1,xmin,xmax),'179,56,44','origin'),
  band('Normal (−2 s.d. +1 SD)',pts(tab,4,xmin,xmax),'31,122,92','-1'),
  band(kecil?'Risiko lebih (di atas +1 SD)':'Gizi lebih / obesitas (di atas +1 SD)',pts(tab,6,xmin,xmax),'154,98,18','-1'),
  {label:kecil?'Berat badan anak (kg)':'IMT anak (kg/m²)',data:dalam.map(m=>({x:m.usia_bulan,y:kecil?+m.berat_badan:imt(m)})),borderColor:'#1B2A33',backgroundColor:'#1B2A33',borderWidth:2.5,pointRadius:4.5,order:0,yAxisID:'y'}];
 if(kecil){
  const ref=(i)=>{const o=[];for(let m=0;m<=60;m++){const t=D.standar[(m<24?'pbu_':'tbu_')+jk];const w=t.baris[String(m)];if(w)o.push({x:m,y:w[i]});}return o;};
  ds.push({label:'Tinggi anak (cm), sumbu kanan',data:dalam.map(m=>({x:m.usia_bulan,y:+m.tinggi_terkoreksi})),borderColor:'#2A5878',backgroundColor:'#2A5878',borderWidth:2.5,pointStyle:'rectRot',pointRadius:5.5,order:0,yAxisID:'y2'},
   {label:'Tinggi acuan — median',data:ref(3),borderColor:'rgba(42,88,120,.55)',borderDash:[5,4],borderWidth:1.5,pointRadius:0,order:1,yAxisID:'y2'},
   {label:'Batas stunting (−2 SD)',data:ref(1),borderColor:'rgba(42,88,120,.55)',borderDash:[2,3],borderWidth:1.5,pointRadius:0,order:1,yAxisID:'y2'});
 }
 const tanpaGerak=matchMedia('(prefers-reduced-motion: reduce)').matches;
 new Chart(document.getElementById('gr'),{type:'line',data:{datasets:ds},options:{responsive:true,maintainAspectRatio:false,animation:tanpaGerak?false:{duration:900},interaction:{mode:'nearest',intersect:true},
  scales:{x:{type:'linear',min:xmin,max:xmax,ticks:{stepSize:kecil?6:12},title:{display:true,text:'Usia (bulan)'}},
   y:{min:kecil?0:10,position:'left',title:{display:true,text:kecil?'Berat badan (kg)':'IMT (kg/m²)'}},
   y2:{display:kecil,min:40,position:'right',grid:{drawOnChartArea:false},title:{display:true,text:'Tinggi badan (cm)'}}},
  plugins:{legend:{position:'bottom'},tooltip:{filter:(i)=>i.dataset.order===0}}}});
}
function pasangForm(ms){
 const f=document.getElementById('f'), g=(i)=>document.getElementById(i);
 const info=()=>{ const u=G.usiaBulan(a.tanggal_lahir,g('tgl').value); if(isNaN(u))return; g('usia-info').textContent=u<0?'Tanggal sebelum tanggal lahir.':`Usia dihitung otomatis: ${usiaTeks(u)}.`;
  const std=u<24?'telentang':'berdiri'; g('pos-info').textContent=g('pos').value===std?`Sesuai ketentuan untuk usia ini.`:(u<24?'Diukur berdiri pada usia di bawah 24 bulan: tinggi ditambah 0,7 cm.':'Diukur telentang pada usia 24 bulan atau lebih: panjang dikurangi 0,7 cm.'); };
 g('tgl').onchange=()=>{ if(!edit) g('pos').value=G.usiaBulan(a.tanggal_lahir,g('tgl').value)<24?'telentang':'berdiri'; info(); };
 g('pos').onchange=info; g('tgl').onchange(); 
 const reset=()=>{edit=null;f.reset();g('tgl').value=hariIni();g('jf').textContent='Tambah pengukuran';g('batal').hidden=true;g('tgl').onchange();};
 g('batal').onclick=reset;
 H.onclick=async(e)=>{ const u=e.target.dataset.u,h=e.target.dataset.h;
  if(u){ const m=ms.find(x=>x.id_pengukuran==u); edit=m.id_pengukuran; g('tgl').value=m.tanggal_pengukuran;g('bb').value=m.berat_badan;g('tb').value=m.tinggi_badan;g('pos').value=m.posisi_ukur;g('lk').value=m.lingkar_kepala??'';g('lila').value=m.lila??'';g('jf').textContent='Ubah pengukuran';g('batal').hidden=false;info();f.scrollIntoView({behavior:'smooth',block:'center'}); }
  if(h){ const m=ms.find(x=>x.id_pengukuran==h); if(!await konfirmasi('Hapus pengukuran?',`Pengukuran ${a.nama_lengkap} tanggal ${fmtTgl(m.tanggal_pengukuran)} akan dihapus permanen beserta status gizinya.`,'Hapus pengukuran')) return;
   const {error}=await sb.from('pengukuran').delete().eq('id_pengukuran',m.id_pengukuran); if(error) return toast(pesanGalat(error),'galat');
   try{await hitungUlang(a.nik_anak);}catch(x){toast(pesanGalat(x),'galat');} toast('Pengukuran dihapus'); await muat(); } };
 f.onsubmit=async(e)=>{ e.preventDefault(); if(!f.reportValidity())return;
  const usia=G.usiaBulan(a.tanggal_lahir,g('tgl').value);
  if(usia<0) return toast('Tanggal pengukuran tidak boleh sebelum tanggal lahir.','galat');
  if(usia>155) return toast('Usia di luar cakupan: 0 bulan sampai 12 tahun 11 bulan.','galat');
  await sibuk(g('simpan'),async()=>{
   const tb=+g('tb').value, pos=g('pos').value;
   const row={nik_anak:a.nik_anak,tanggal_pengukuran:g('tgl').value,usia_bulan:usia,berat_badan:+g('bb').value,tinggi_badan:tb,posisi_ukur:pos,tinggi_terkoreksi:G.tinggiAcuan(tb,usia,pos),lingkar_kepala:g('lk').value||null,lila:g('lila').value||null};
   const q=edit?sb.from('pengukuran').update(row).eq('id_pengukuran',edit):sb.from('pengukuran').insert(row);
   const {error}=await q; if(error) return toast(pesanGalat(error),'galat');
   try{await hitungUlang(a.nik_anak);}catch(x){toast('Pengukuran tersimpan, tetapi status gizi belum terhitung: '+pesanGalat(x),'galat');}
   const ubah=!!edit; edit=null; toast(ubah?'Pengukuran diperbarui':'Pengukuran disimpan'); await muat(); }); };
}
await muat();
});
