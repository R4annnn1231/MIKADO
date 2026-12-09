// Kerangka bersama. Halaman yang sudah dibuat ditandai ada=1; sisanya tampil nonaktif ("segera").
const MENU=[['dashboard','Dashboard','dashboard.html',1],['identitas','Identitas','identitas.html',1],['pengukuran','Pengukuran','pengukuran.html',1],
 ['gizi','Status Gizi','gizi.html',1],['riwayat','Riwayat','riwayat.html',1],['perkembangan','Perkembangan','perkembangan.html',1],['audit','Pusat Audit','audit.html',1],['pesan','Pesan Dukungan','pesan.html',1,'admin']];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
async function mulaiHalaman(kunci,judul,render){
  const p=await wajibLogin(); if(!p) return;
  document.title=judul+' | MIKAdO';
  const peran=p.role==='admin'?'Admin':'Orang Tua';
  document.body.innerHTML=`<a class="lewati" href="#isi">Lewati ke konten</a>
<header class="bar"><button class="btn btn-sekunder" id="btn-menu" aria-expanded="false" aria-controls="nav">Menu</button><span class="merek">MIK<i>AdO</i></span></header>
<nav class="nav" id="nav" aria-label="Menu utama"><div class="merek nav-merek">MIK<i>AdO</i></div>
<ul>${MENU.filter(m=>!m[4]||m[4]===p.role).map(([k,t,h,ada])=>`<li>${ada?`<a href="${h}"${k===kunci?' aria-current="page"':''}>${t}</a>`:`<span class="mati" aria-disabled="true">${t}<small>segera</small></span>`}</li>`).join('')}</ul>
<div class="nav-bawah"><div><strong>${esc(p.username)}</strong><br><small>${peran}</small></div>
<a href="profil.html"${kunci==='profil'?' aria-current="page"':''}>Profil</a><button class="btn btn-sekunder" id="btn-keluar">Keluar</button></div></nav>
<main class="isi" id="isi"><h1>${esc(judul)}</h1><div id="konten"></div></main>`;
  const nav=document.getElementById('nav'),bm=document.getElementById('btn-menu');
  const tutup=()=>{nav.classList.remove('buka');bm.setAttribute('aria-expanded','false');};
  bm.onclick=()=>{const b=nav.classList.toggle('buka');bm.setAttribute('aria-expanded',b);};
  document.addEventListener('keydown',e=>{if(e.key==='Escape')tutup();});
  nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',tutup));
  document.getElementById('btn-keluar').onclick=keluar;
  await render(document.getElementById('konten'),p);
}
