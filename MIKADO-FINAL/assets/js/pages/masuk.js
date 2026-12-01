(function(){
const {sb,esc,pesanGalat,sibuk,toast,LOGO,KEPANJANGAN}=MIKADO;
const root=document.getElementById('masuk-root');
root.innerHTML=`<div class="masuk"><div class="panel"><div style="text-align:center">${LOGO.replace('class="logo"','class="logo" style="font-size:2.4rem"')}<div class="kepanjangan" style="margin-top:4px">${KEPANJANGAN}</div></div>
<div class="tab-auth" role="tablist"><button role="tab" id="t-masuk" aria-selected="true">Masuk</button><button role="tab" id="t-daftar" aria-selected="false">Daftar orang tua</button></div>
<div id="pesan" role="alert"></div>
<form id="f-masuk" novalidate><div class="grid-form" style="grid-template-columns:1fr">
<div><label for="m-email">Email</label><input id="m-email" type="email" autocomplete="email" required></div>
<div><label for="m-pass">Kata sandi</label><input id="m-pass" type="password" autocomplete="current-password" required></div>
<button class="tombol utama-aksi" type="submit">Masuk</button></div>
<p class="bantu" style="margin-top:12px">Lupa kata sandi? <a href="#" id="lupa">Kirim tautan atur ulang ke email</a>.</p></form>
<form id="f-daftar" novalidate hidden><div class="grid-form" style="grid-template-columns:1fr">
<h3 style="margin:0">Akun</h3>
<div><label for="d-email">Email</label><input id="d-email" type="email" autocomplete="email" required></div>
<div><label for="d-user">Nama pengguna</label><input id="d-user" required minlength="3" maxlength="50" autocomplete="username"></div>
<div><label for="d-pass">Kata sandi</label><input id="d-pass" type="password" minlength="8" autocomplete="new-password" required><div class="bantu">Minimal 8 karakter.</div></div>
<h3 style="margin:8px 0 0">Data anak</h3>
<div><label for="d-ortu">Nama orang tua</label><input id="d-ortu" required></div>
<div><label for="d-nama">Nama lengkap anak</label><input id="d-nama" required></div>
<div><label for="d-nik">NIK anak</label><input id="d-nik" inputmode="numeric" pattern="[0-9]{16}" maxlength="16" required placeholder="16 digit angka"><div class="bantu">Tepat 16 digit angka.</div></div>
<div><label for="d-lahir">Tanggal lahir</label><input id="d-lahir" type="date" required max="${new Date().toISOString().slice(0,10)}"></div>
<div><label for="d-jk">Jenis kelamin</label><select id="d-jk" required><option value="">Pilih</option><option value="L">Laki-laki</option><option value="P">Perempuan</option></select></div>
<div><label for="d-pos">Posyandu / puskesmas terdaftar</label><input id="d-pos" required></div>
<div><label for="d-bb">Berat lahir (kg)</label><input id="d-bb" type="number" step="0.01" min="0.5" max="10"></div>
<div><label for="d-pb">Panjang lahir (cm)</label><input id="d-pb" type="number" step="0.1" min="30" max="65"></div>
<div><label for="d-alamat">Alamat lengkap</label><textarea id="d-alamat" required></textarea></div>
<button class="tombol utama-aksi" type="submit">Buat akun</button></div></form></div></div>`;
const $=(i)=>document.getElementById(i), pesan=(t,k)=>{$('pesan').innerHTML=t?`<div class="pesan ${k||'galat-blok'}">${esc(t)}</div>`:''};
function tab(daftar){ $('f-masuk').hidden=daftar; $('f-daftar').hidden=!daftar; $('t-masuk').setAttribute('aria-selected',!daftar); $('t-daftar').setAttribute('aria-selected',daftar); pesan(''); }
$('t-masuk').onclick=()=>tab(false); $('t-daftar').onclick=()=>tab(true);
$('f-masuk').onsubmit=async(e)=>{e.preventDefault(); const f=e.target; if(!f.reportValidity())return;
  await sibuk(f.querySelector('button[type=submit]'),async()=>{ const {error}=await sb.auth.signInWithPassword({email:$('m-email').value.trim(),password:$('m-pass').value});
    if(error) return pesan(pesanGalat(error)); location.href='dashboard.html'; });};
$('lupa').onclick=async(e)=>{e.preventDefault(); const em=$('m-email').value.trim(); if(!em) return pesan('Isi email Anda terlebih dahulu.','waspada');
  const {error}=await sb.auth.resetPasswordForEmail(em,{redirectTo:location.origin+location.pathname.replace(/[^/]*$/,'profil.html')});
  pesan(error?pesanGalat(error):'Jika email terdaftar, tautan atur ulang kata sandi sudah dikirim.',error?'galat-blok':'info');};
$('f-daftar').onsubmit=async(e)=>{e.preventDefault(); const f=e.target; if(!f.reportValidity())return;
  if(!/^[0-9]{16}$/.test($('d-nik').value)) return pesan('NIK harus tepat 16 digit angka.');
  await sibuk(f.querySelector('button[type=submit]'),async()=>{
    const {data,error}=await sb.auth.signUp({email:$('d-email').value.trim(),password:$('d-pass').value,options:{emailRedirectTo:location.origin+location.pathname.replace(/[^/]*$/,'index.html'),data:{
      username:$('d-user').value.trim(),nama_ortu:$('d-ortu').value.trim(),nik_anak:$('d-nik').value,nama_anak:$('d-nama').value.trim(),tanggal_lahir:$('d-lahir').value,jenis_kelamin:$('d-jk').value,
      posyandu_terdaftar:$('d-pos').value.trim(),bb_lahir:$('d-bb').value,pb_lahir:$('d-pb').value,alamat_lengkap:$('d-alamat').value.trim()}}});
    if(error) return pesan(pesanGalat(error));
    if(data.session){ location.href='dashboard.html'; } else { tab(false); pesan('Akun dibuat. Buka email konfirmasi dari MIKAdO, lalu masuk.','info'); }});};
sb.auth.getSession().then(({data})=>{ if(data.session) location.replace('dashboard.html'); });
})();
