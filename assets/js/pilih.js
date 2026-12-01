/* Komponen pilih anak: admin mengetik NIK/No. KMS, orang tua memilih dari daftar anaknya. Mengembalikan data anak atau null. */
MIKADO.pilihAnak=async function(ctx,slot,opsi){
  const {esc,cariAnak,daftarAnak}=MIKADO, p=new URLSearchParams(location.search), q=(p.get('cari')||'').trim();
  const ekstra=(opsi&&opsi.ekstra)||'';
  const daftar=ctx.admin?[]:await daftarAnak();
  slot.innerHTML=ctx.admin
   ?`<form class="baris" id="fc"><div style="flex:1;min-width:240px"><label for="cari">Cari NIK atau No. KMS</label><input id="cari" value="${esc(q)}" inputmode="numeric" maxlength="16" pattern="[0-9]{1,16}" placeholder="NIK 16 digit atau No. KMS 6 digit" required></div>${ekstra}<button class="tombol utama-aksi" type="submit">Tampilkan</button>${q?'<a class="tombol sekunder" href="'+location.pathname.split('/').pop()+'">Reset</a>':''}</form>`
   :`<form class="baris" id="fc"><div style="flex:1;min-width:240px"><label for="cari">Pilih anak</label><select id="cari" required>${daftar.length>1?'<option value="">Pilih anak</option>':''}${daftar.map(a=>`<option value="${a.nik_anak}"${(q===a.nik_anak||q===a.no_register_kms)?' selected':''}>${esc(a.nama_lengkap)}</option>`).join('')}</select></div>${ekstra}<button class="tombol utama-aksi" type="submit">Tampilkan</button></form>`;
  slot.querySelector('#fc').onsubmit=(e)=>{e.preventDefault();const f=e.target; if(!f.reportValidity())return; const u=new URLSearchParams(location.search); u.set('cari',f.querySelector('#cari').value.trim()); location.search=u.toString();};
  if(ctx.admin){ if(!q) return {anak:null,diminta:false}; const a=await cariAnak(q); return {anak:a,diminta:true}; }
  if(!daftar.length) return {anak:null,diminta:false,kosong:true};
  let a=null; if(q) a=daftar.find(x=>x.nik_anak===q||x.no_register_kms===q)||null; else if(daftar.length===1) a=daftar[0];
  return {anak:a,diminta:!!q};
};
MIKADO.panelBelum=(r,ctx)=>r.anak?'':(r.kosong?'<div class="panel kosong"><strong>Belum ada data anak</strong>Data anak muncul setelah pendaftaran selesai.</div>':r.diminta?'<div class="panel kosong"><strong>Data anak tidak ditemukan</strong>Periksa NIK atau No. KMS, lalu coba lagi.</div>':`<div class="panel kosong"><strong>${ctx.admin?'Cari anak terlebih dahulu':'Pilih anak terlebih dahulu'}</strong>${ctx.admin?'Ketik NIK atau No. KMS untuk menampilkan data.':'Pilih salah satu anak untuk menampilkan data.'}</div>`);
