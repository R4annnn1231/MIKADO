MIKADO.mulai('perkembangan','Perkembangan',async(ctx,el)=>{
const {sb,esc,toast,sibuk,pesanGalat}=MIKADO;
const TUGAS=MIKADO.TUGAS;
el.innerHTML=`<div class="judul-halaman"><div><h1>Perkembangan</h1><p>Capaian tugas perkembangan anak.</p></div></div><div class="panel" id="pilih"></div><div id="hasil"></div>`;
const r=await MIKADO.pilihAnak(ctx,document.getElementById('pilih')); const H=document.getElementById('hasil');
if(!r.anak){H.innerHTML=MIKADO.panelBelum(r,ctx);return;}
const a=r.anak, {G}=await MIKADO.gizi(); const usia=G.usiaBulan(a.tanggal_lahir,MIKADO.hariIni());
const {data,error}=await sb.from('pencapaian_perkembangan').select('kode_tugas').eq('nik_anak',a.nik_anak); if(error) throw error;
const cek=new Set((data||[]).map(x=>x.kode_tugas)), awal=new Set(cek);
const total=Object.values(TUGAS).flat().length;
H.innerHTML=`${usia>72?'<div class="pesan info">Daftar tugas perkembangan saat ini mencakup usia 0–6 tahun. Untuk anak di atas 6 tahun belum tersedia daftar tugas yang bersumber resmi.</div>':''}
<div class="panel"><h2>${esc(a.nama_lengkap)} <small id="ringkas" style="font-weight:400;color:var(--tinta-2)"></small></h2>
<form id="f">${Object.entries(TUGAS).map(([g,l])=>`<fieldset style="border:1px solid var(--garis);border-radius:6px;margin:0 0 16px"><legend style="font-weight:600;padding:0 6px">${g}</legend>${l.map(([k,t])=>`<label class="cek"><input type="checkbox" value="${k}"${cek.has(k)?' checked':''}${ctx.admin?'':' disabled'}> ${esc(t)}</label>`).join('')}</fieldset>`).join('')}
${ctx.admin?'<button class="tombol utama-aksi" type="submit">Simpan capaian</button>':'<p class="bantu">Capaian dicatat oleh petugas.</p>'}</form></div>`;
const f=document.getElementById('f'), upd=()=>{document.getElementById('ringkas').textContent=`· ${f.querySelectorAll('input:checked').length} dari ${total} tugas tercapai`;}; upd(); f.onchange=upd;
if(ctx.admin) f.onsubmit=async(e)=>{e.preventDefault(); await sibuk(f.querySelector('[type=submit]'),async()=>{
 const now=new Set([...f.querySelectorAll('input:checked')].map(c=>c.value)); const tambah=[...now].filter(x=>!awal.has(x)), hapus=[...awal].filter(x=>!now.has(x));
 if(tambah.length){const {error}=await sb.from('pencapaian_perkembangan').insert(tambah.map(k=>({nik_anak:a.nik_anak,kode_tugas:k}))); if(error) return toast(pesanGalat(error),'galat');}
 if(hapus.length){const {error}=await sb.from('pencapaian_perkembangan').delete().eq('nik_anak',a.nik_anak).in('kode_tugas',hapus); if(error) return toast(pesanGalat(error),'galat');}
 tambah.forEach(k=>awal.add(k)); hapus.forEach(k=>awal.delete(k)); toast('Capaian perkembangan disimpan'); });};
});
