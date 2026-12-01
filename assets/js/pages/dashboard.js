MIKADO.mulai('dashboard','Dashboard',async(ctx,el)=>{
const {sb,esc,lencana,fmtTgl,usiaTeks,daftarAnak}=MIKADO;
const anak=await daftarAnak();
const {data:uk,error}=await sb.from('pengukuran').select('nik_anak,tanggal_pengukuran,id_pengukuran,usia_bulan,berat_badan,tinggi_badan,status_gizi(bb_u,tb_u,bb_tb,imt_u,tren)').order('tanggal_pengukuran',{ascending:false}).order('id_pengukuran',{ascending:false});
if(error) throw error;
const terakhir={}; (uk||[]).forEach(m=>{ if(!terakhir[m.nik_anak]) terakhir[m.nik_anak]=m; });
const st=(m)=>Array.isArray(m?.status_gizi)?m.status_gizi[0]:m?.status_gizi;
const stunting=anak.filter(a=>/Stunting|Sangat Pendek/.test(st(terakhir[a.nik_anak])?.tb_u||'')).length;
const kurang=anak.filter(a=>{const s=st(terakhir[a.nik_anak]); return s&&/Gizi Kurang|Gizi Buruk/.test(`${s.bb_u} ${s.bb_tb} ${s.imt_u}`);}).length;
const baris=anak.map((a,i)=>{const m=terakhir[a.nik_anak],s=st(m); return `<tr><td data-label="No">${i+1}</td><td data-label="Nama"><b>${esc(a.nama_lengkap)}</b></td><td data-label="No. KMS">${esc(a.no_register_kms)}</td><td data-label="Pengukuran terakhir">${m?fmtTgl(m.tanggal_pengukuran)+' · '+usiaTeks(m.usia_bulan):'-'}</td>
<td data-label="Status">${s?lencana(a.tanggal_lahir&&m.usia_bulan>60?s.imt_u:s.bb_u)+' '+(m.usia_bulan>60?'':lencana(s.tb_u)):'<span class="lencana netral">Belum diukur</span>'}</td><td data-label="Aksi"><a class="tombol sekunder kecil" href="pengukuran.html?cari=${a.no_register_kms}">Lihat grafik</a></td></tr>`}).join('');
el.innerHTML=`<div class="judul-halaman"><div><h1>Dashboard</h1><p>${ctx.admin?'Ringkasan seluruh anak terdaftar.':'Ringkasan anak Anda.'}</p></div>${ctx.admin?'<a class="tombol utama-aksi" href="pengukuran.html">Tambah pengukuran</a>':''}</div>
${ctx.admin?`<div class="statistik"><div class="panel"><small>Total anak</small><b>${anak.length}</b></div><div class="panel"><small>Stunting / sangat pendek</small><b>${stunting}</b><small>menurut pengukuran terakhir tiap anak</small></div><div class="panel"><small>Gizi kurang / buruk</small><b>${kurang}</b><small>menurut pengukuran terakhir tiap anak</small></div></div>`:''}
<div class="panel"><h2>${ctx.admin?'Daftar anak':'Anak Anda'}</h2>${anak.length?`<div class="tabel-bungkus"><table class="responsif"><thead><tr><th>No</th><th>Nama</th><th>No. KMS</th><th>Pengukuran terakhir</th><th>Status</th><th>Aksi</th></tr></thead><tbody>${baris}</tbody></table></div>`:
`<div class="kosong"><strong>Belum ada data anak</strong>${ctx.admin?'Tambahkan anak pertama di menu Identitas.':'Data anak muncul setelah pendaftaran.'}${ctx.admin?'<br><br><a class="tombol utama-aksi" href="identitas.html">Tambah data anak</a>':''}</div>`}</div>`;
});
