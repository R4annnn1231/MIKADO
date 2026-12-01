MIKADO.mulai('identitas','Identitas',async(ctx,el)=>{
const {sb,esc,fmtTgl,toast,sibuk,pesanGalat,konfirmasi,daftarAnak,hitungUlang}=MIKADO;
let semua=await daftarAnak(), q='';
const isi=()=>{const f=semua.filter(a=>!q||`${a.nama_lengkap} ${a.nik_anak} ${a.no_register_kms}`.toLowerCase().includes(q));
 return f.length?`<div class="tabel-bungkus"><table class="responsif"><thead><tr><th>No. KMS</th><th>NIK</th><th>Nama</th><th>Tgl lahir</th><th>JK</th><th>Orang tua</th><th>Posyandu</th><th>BB/PB lahir</th>${ctx.admin?'<th>Aksi</th>':''}</tr></thead><tbody>${f.map(a=>`<tr><td data-label="No. KMS">${esc(a.no_register_kms)}</td><td data-label="NIK">${esc(a.nik_anak)}</td><td data-label="Nama"><b>${esc(a.nama_lengkap)}</b></td><td data-label="Tgl lahir">${fmtTgl(a.tanggal_lahir)}</td><td data-label="JK">${a.jenis_kelamin==='L'?'Laki-laki':'Perempuan'}</td><td data-label="Orang tua">${esc(a.nama_ortu)}</td><td data-label="Posyandu">${esc(a.posyandu_terdaftar)}</td><td data-label="BB/PB lahir">${a.bb_lahir} kg / ${a.pb_lahir} cm</td>${ctx.admin?`<td data-label="Aksi"><button class="tombol sekunder kecil" data-edit="${a.nik_anak}">Ubah</button></td>`:''}</tr>`).join('')}</tbody></table></div>`:
 `<div class="kosong"><strong>${semua.length?'Tidak ada hasil':'Belum ada data anak'}</strong>${semua.length?'Coba kata kunci lain.':(ctx.admin?'Isi formulir di bawah untuk menambah anak pertama.':'')}</div>`};
el.innerHTML=`<div class="judul-halaman"><div><h1>Identitas</h1><p>Data identitas anak terdaftar.</p></div></div>
<div class="panel"><label for="cari">Cari nama, NIK, atau No. KMS</label><input id="cari" type="search" style="max-width:420px"><div id="tabel" style="margin-top:16px"></div></div>
${ctx.admin?`<div class="panel"><h2>Tambah data anak</h2><form id="f" novalidate><div class="grid-form">
<div><label for="nik">NIK anak</label><input id="nik" inputmode="numeric" pattern="[0-9]{16}" maxlength="16" required><div class="bantu">Tepat 16 digit angka.</div></div>
<div><label for="nama">Nama lengkap</label><input id="nama" required></div>
<div><label for="lahir">Tanggal lahir</label><input id="lahir" type="date" required max="${MIKADO.hariIni()}"></div>
<div><label for="jk">Jenis kelamin</label><select id="jk" required><option value="">Pilih</option><option value="L">Laki-laki</option><option value="P">Perempuan</option></select></div>
<div><label for="ortu">Nama orang tua</label><input id="ortu" required></div>
<div><label for="pos">Posyandu / puskesmas</label><input id="pos" required></div>
<div><label for="bb">Berat lahir (kg)</label><input id="bb" type="number" step="0.01" min="0.5" max="10"></div>
<div><label for="pb">Panjang lahir (cm)</label><input id="pb" type="number" step="0.1" min="30" max="65"></div>
<div class="penuh"><label for="alamat">Alamat lengkap</label><textarea id="alamat" required></textarea></div></div>
<div class="baris" style="margin-top:16px"><button class="tombol utama-aksi" type="submit">Simpan data anak</button></div></form></div>
<dialog id="dlg"><h3>Ubah data anak</h3><form id="fe" novalidate><div class="grid-form" style="grid-template-columns:1fr"><div><label for="e-nama">Nama lengkap</label><input id="e-nama" required></div><div><label for="e-ortu">Nama orang tua</label><input id="e-ortu" required></div><div><label for="e-pos">Posyandu / puskesmas</label><input id="e-pos" required></div><div><label for="e-alamat">Alamat</label><textarea id="e-alamat" required></textarea></div></div>
<p class="bantu">NIK, tanggal lahir, dan jenis kelamin tidak dapat diubah karena memengaruhi perhitungan status gizi.</p><div class="baris" style="justify-content:flex-end"><button type="button" class="tombol sekunder" id="e-batal">Batal</button><button class="tombol utama-aksi" type="submit">Simpan perubahan</button></div></form></dialog>`:''}`;
const T=document.getElementById('tabel'), render=()=>{T.innerHTML=isi();};
render(); document.getElementById('cari').oninput=(e)=>{q=e.target.value.trim().toLowerCase();render();};
if(!ctx.admin) return;
let editNik=null; const dlg=document.getElementById('dlg');
T.onclick=(e)=>{const n=e.target.dataset.edit; if(!n)return; const a=semua.find(x=>x.nik_anak===n); editNik=n; document.getElementById('e-nama').value=a.nama_lengkap;document.getElementById('e-ortu').value=a.nama_ortu;document.getElementById('e-pos').value=a.posyandu_terdaftar;document.getElementById('e-alamat').value=a.alamat_lengkap;dlg.showModal();};
document.getElementById('e-batal').onclick=()=>dlg.close();
document.getElementById('fe').onsubmit=async(e)=>{e.preventDefault(); if(!e.target.reportValidity())return; await sibuk(e.target.querySelector('[type=submit]'),async()=>{
 const {error}=await sb.from('anak').update({nama_lengkap:document.getElementById('e-nama').value.trim(),nama_ortu:document.getElementById('e-ortu').value.trim(),posyandu_terdaftar:document.getElementById('e-pos').value.trim(),alamat_lengkap:document.getElementById('e-alamat').value.trim()}).eq('nik_anak',editNik);
 if(error) return toast(pesanGalat(error),'galat'); semua=await daftarAnak(); render(); dlg.close(); toast('Data anak diperbarui');});};
document.getElementById('f').onsubmit=async(e)=>{e.preventDefault(); const f=e.target; if(!f.reportValidity())return; const v=(i)=>document.getElementById(i).value.trim();
 if(!/^[0-9]{16}$/.test(v('nik'))) return toast('NIK harus tepat 16 digit angka.','galat');
 await sibuk(f.querySelector('[type=submit]'),async()=>{
  const {error}=await sb.from('anak').insert({nik_anak:v('nik'),nama_lengkap:v('nama'),tanggal_lahir:v('lahir'),jenis_kelamin:v('jk'),nama_ortu:v('ortu'),posyandu_terdaftar:v('pos'),alamat_lengkap:v('alamat'),bb_lahir:v('bb')||0,pb_lahir:v('pb')||0});
  if(error) return toast(pesanGalat(error),'galat'); f.reset(); semua=await daftarAnak(); render(); toast('Data anak disimpan');});};
});
