MIKADO.mulai('riwayat','Riwayat Kesehatan',async(ctx,el)=>{
const {sb,esc,fmtTgl,toast,sibuk,pesanGalat,konfirmasi,hariIni}=MIKADO;
el.innerHTML=`<div class="judul-halaman"><div><h1>Riwayat Kesehatan</h1><p>Imunisasi, vitamin A, ASI eksklusif, dan catatan kesehatan.</p></div></div><div class="panel" id="pilih"></div><div id="hasil"></div>`;
const r=await MIKADO.pilihAnak(ctx,document.getElementById('pilih')); const H=document.getElementById('hasil');
if(!r.anak){H.innerHTML=MIKADO.panelBelum(r,ctx);return;}
const a=r.anak, IM=['HB-0','BCG','Polio 1','DPT-HB-Hib 1','DPT-HB-Hib 2','Polio 2/3/4','Campak/Rubella','DPT Lanjutan'];
async function muat(){
 const {data,error}=await sb.from('riwayat_kesehatan').select('*').eq('nik_anak',a.nik_anak).order('dicatat_pada',{ascending:false}); if(error) throw error;
 const asi={Ya:'Ya, lulus ASI eksklusif',Tidak:'Tidak lulus / susu formula',Proses:'Masih proses (< 6 bulan)'};
 H.innerHTML=`<div class="panel"><h2>${esc(a.nama_lengkap)}</h2>${(data||[]).length?`<div class="tabel-bungkus"><table class="responsif"><thead><tr><th>Dicatat</th><th>Imunisasi</th><th>ASI eksklusif</th><th>Vitamin A</th><th>Penyakit / alergi</th><th>Rawat inap</th>${ctx.admin?'<th>Aksi</th>':''}</tr></thead><tbody>${data.map(x=>`<tr><td data-label="Dicatat">${fmtTgl((x.dicatat_pada||'').slice(0,10))}</td><td data-label="Imunisasi">${esc(x.riwayat_imunisasi||'-')}</td><td data-label="ASI">${esc(asi[x.asi_eksklusif]||x.asi_eksklusif)}</td><td data-label="Vitamin A">${esc(x.vitamin_a||'-')}</td><td data-label="Penyakit / alergi">${esc(x.riwayat_penyakit_alergi||'-')}</td><td data-label="Rawat inap">${esc(x.riwayat_rawat_inap||'-')}</td>${ctx.admin?`<td data-label="Aksi"><button class="tombol bahaya kecil" data-h="${x.id_riwayat}">Hapus</button></td>`:''}</tr>`).join('')}</tbody></table></div>`:'<div class="kosong"><strong>Belum ada riwayat kesehatan</strong>'+(ctx.admin?'Tambahkan catatan pertama di formulir di bawah.':'Catatan akan tampil setelah dicatat petugas.')+'</div>'}</div>
 ${ctx.admin?`<div class="panel"><h2>Tambah catatan riwayat</h2><form id="f" novalidate><div class="grid-form"><div><label for="tgl">Tanggal pencatatan</label><input id="tgl" type="date" required max="${hariIni()}" value="${hariIni()}"></div>
 <div><label for="vit">Pemberian vitamin A</label><select id="vit"><option>Belum Diberikan</option><option>Kapsul Biru (6-11 Bulan)</option><option>Kapsul Merah (1-5 Tahun)</option></select></div>
 <div><label for="asi">Lulus ASI eksklusif (0–6 bulan)?</label><select id="asi"><option value="Proses">Masih proses (&lt; 6 bulan)</option><option value="Ya">Ya, lulus ASI eksklusif</option><option value="Tidak">Tidak lulus / susu formula</option></select></div>
 <fieldset class="penuh" style="border:1px solid var(--garis);border-radius:6px"><legend style="font-weight:600;padding:0 6px">Imunisasi yang telah diberikan</legend><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr))">${IM.map((x,i)=>`<label class="cek"><input type="checkbox" name="im" value="${x}"> ${x}</label>`).join('')}</div></fieldset>
 <div class="penuh"><label for="pen">Penyakit / alergi</label><textarea id="pen"></textarea></div><div class="penuh"><label for="rw">Riwayat rawat inap</label><textarea id="rw"></textarea></div></div>
 <div class="baris" style="margin-top:16px"><button class="tombol utama-aksi" type="submit">Simpan riwayat</button></div></form></div>`:''}`;
 if(!ctx.admin) return;
 H.onclick=async(e)=>{const id=e.target.dataset.h; if(!id)return; if(!await konfirmasi('Hapus catatan riwayat?','Catatan ini akan dihapus permanen.','Hapus catatan')) return;
  const {error}=await sb.from('riwayat_kesehatan').delete().eq('id_riwayat',id); if(error) return toast(pesanGalat(error),'galat'); toast('Catatan dihapus'); muat();};
 const f=document.getElementById('f'); f.onsubmit=async(e)=>{e.preventDefault(); if(!f.reportValidity())return; await sibuk(f.querySelector('[type=submit]'),async()=>{
  const im=[...f.querySelectorAll('input[name=im]:checked')].map(c=>c.value);
  const {error}=await sb.from('riwayat_kesehatan').insert({nik_anak:a.nik_anak,riwayat_imunisasi:im.length?im.join(', '):'Belum ada',asi_eksklusif:document.getElementById('asi').value,vitamin_a:document.getElementById('vit').value,riwayat_penyakit_alergi:document.getElementById('pen').value.trim()||'-',riwayat_rawat_inap:document.getElementById('rw').value.trim()||'-',dicatat_pada:document.getElementById('tgl').value+'T12:00:00'});
  if(error) return toast(pesanGalat(error),'galat'); toast('Riwayat disimpan'); muat(); });};
}
await muat();
});
