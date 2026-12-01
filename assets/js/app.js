/* MIKAdO — modul bersama: Supabase client, autentikasi, kerangka halaman, utilitas, penghitung status gizi. */
(function () {
  const C = window.MIKADO_CONFIG;
  const sb = supabase.createClient(C.SUPABASE_URL, C.SUPABASE_KEY);
  const NAV = [
    ["dashboard", "Dashboard"], ["identitas", "Identitas"], ["pengukuran", "Pengukuran"], ["gizi", "Status Gizi"],
    ["riwayat", "Riwayat"], ["perkembangan", "Perkembangan"], ["audit", "Audit"], ["profil", "Profil"],
  ];
  const LOGO = '<span class="logo" aria-label="MIKAdO">MIK<i>AdO</i></span>';
  const KEPANJANGAN = "Manajemen Informasi Kesehatan Anak dan Orangtua";

  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fmtTgl = (d) => (d ? new Date(d + "T00:00:00").toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" }) : "-");
  const hariIni = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };

  function toast(msg, tipe) {
    let w = document.getElementById("toast");
    if (!w) { w = document.createElement("div"); w.id = "toast"; w.setAttribute("role", "status"); w.setAttribute("aria-live", "polite"); document.body.appendChild(w); }
    const t = document.createElement("div"); t.className = "toast" + (tipe === "galat" ? " galat" : ""); t.textContent = msg; w.appendChild(t);
    setTimeout(() => t.remove(), tipe === "galat" ? 7000 : 3800);
  }

  function konfirmasi(judul, isi, labelYa) {
    return new Promise((res) => {
      const d = document.createElement("dialog");
      d.innerHTML = `<h3>${esc(judul)}</h3><p>${esc(isi)}</p><div class="baris" style="justify-content:flex-end"><button class="tombol sekunder" value="batal">Batal</button><button class="tombol bahaya" value="ya">${esc(labelYa || "Ya, lanjutkan")}</button></div>`;
      d.addEventListener("click", (e) => { if (e.target.value) { d.close(e.target.value); } });
      d.addEventListener("close", () => { res(d.returnValue === "ya"); d.remove(); });
      document.body.appendChild(d); d.showModal();
    });
  }

  // Menandai tombol sedang memproses: mencegah klik ganda
  async function sibuk(btn, fn) {
    const t = btn.textContent; btn.disabled = true; btn.setAttribute("aria-busy", "true"); btn.innerHTML = '<span class="memuat"></span> Memproses';
    try { return await fn(); } finally { btn.disabled = false; btn.removeAttribute("aria-busy"); btn.textContent = t; }
  }

  // Pesan galat Supabase -> bahasa pengguna
  function pesanGalat(e) {
    const m = (e && (e.message || e.error_description)) || String(e || "");
    if (/duplicate key|already exists/i.test(m)) return "Data dengan NIK atau nomor tersebut sudah terdaftar.";
    if (/row-level security|permission denied/i.test(m)) return "Anda tidak memiliki izin untuk tindakan ini.";
    if (/nik_anak_check|violates check constraint/i.test(m)) return "Isian tidak memenuhi aturan data. Periksa NIK (16 digit angka) dan nilai ukuran.";
    if (/Invalid login credentials/i.test(m)) return "Email atau kata sandi salah.";
    if (/Email not confirmed/i.test(m)) return "Email belum dikonfirmasi. Buka email konfirmasi dari MIKAdO lalu coba masuk lagi.";
    if (/Database error saving new user/i.test(m)) return "Pendaftaran gagal. Pastikan NIK anak 16 digit angka dan belum pernah terdaftar.";
    if (/Failed to fetch|NetworkError/i.test(m)) return "Tidak dapat terhubung ke server. Periksa koneksi internet lalu coba lagi.";
    return m || "Terjadi kesalahan. Coba lagi.";
  }

  // ---- Status gizi (Permenkes 2/2020) ----
  let _gizi;
  async function gizi() {
    if (!_gizi) { const r = await fetch(C.STANDAR_URL); if (!r.ok) throw new Error("Tabel standar gizi tidak dapat dimuat"); _gizi = { D: await r.json() }; _gizi.G = Object.assign({}, window.Gizi, window.Gizi.create(_gizi.D)); }
    return _gizi;
  }
  const TIDAK = "Tidak dapat dihitung";
  const kelasLabel = (l) => {
    if (!l || l === "-" || l === TIDAK) return "netral";
    if (/Buruk|Sangat Pendek|Obesitas/.test(l)) return "tindak";
    if (/Kurang|Stunting|Risiko|Lebih|^Tinggi$/.test(l)) return "waspada";
    return "ok";
  };
  const lencana = (l) => `<span class="lencana ${kelasLabel(l)}">${esc(l || "-")}</span>`;
  const trenTeks = (t) => (t || "").split(" — ")[0];

  async function hitungUlang(nik) {
    const { G } = await gizi();
    const { data: a, error: e1 } = await sb.from("anak").select("tanggal_lahir,jenis_kelamin").eq("nik_anak", nik).single();
    if (e1) throw e1;
    const { data: ms, error: e2 } = await sb.from("pengukuran").select("*").eq("nik_anak", nik).order("tanggal_pengukuran").order("id_pengukuran");
    if (e2) throw e2;
    let prev = null; const rows = [];
    for (const m of ms) {
      const bb = +m.berat_badan;
      const r = G.hitung({ tglLahir: a.tanggal_lahir, tglUkur: m.tanggal_pengukuran, jk: a.jenis_kelamin, bb, tb: +m.tinggi_badan, posisi: m.posisi_ukur });
      const lb = (k, kecil) => (r.diLuar ? TIDAK : r.indeks[k] ? (r.indeks[k].label || TIDAK) : (kecil ? "-" : TIDAK));
      const kecil = r.usia > 60;
      const bb_u = kecil ? "-" : lb("bbu"), tb_u = kecil ? "-" : lb("tbu"), bb_tb = kecil ? "-" : lb("bbtb"), imt_u = lb("imtu");
      const cur = { usia: r.usia, bb, bandBBU: r.indeks && r.indeks.bbu ? r.indeks.bbu.bandIdx : null };
      const t = G.tren(prev, cur, a.jenis_kelamin);
      const kode = t.kode === "N" ? "N (Naik)" : t.kode === "T" ? "T (Tidak Naik)" : t.kode;
      const ringkas = kecil ? `${imt_u} | Tren: ${kode}` : `${bb_u} | ${tb_u} | Tren: ${kode}`;
      rows.push({ id_pengukuran: m.id_pengukuran, bb_u, tb_u, bb_tb, imt_u, tren: `${kode} — ${t.alasan}`, kategori_status: ringkas,
        acuan_tinggi_cm: r.indeks && r.indeks.bbtb && r.indeks.bbtb.acuan ? r.indeks.bbtb.acuan : null, _tt: r.tinggiAcuan, _usia: r.usia });
      prev = cur;
    }
    // simpan usia & tinggi terkoreksi pada pengukuran, lalu status gizi
    for (const r of rows) {
      const { error } = await sb.from("pengukuran").update({ usia_bulan: Math.min(Math.max(r._usia, 0), 155), tinggi_terkoreksi: r._tt }).eq("id_pengukuran", r.id_pengukuran);
      if (error) throw error;
    }
    if (rows.length) {
      const { error } = await sb.from("status_gizi").upsert(rows.map(({ _tt, _usia, ...x }) => x), { onConflict: "id_pengukuran" });
      if (error) throw error;
    }
  }

  // ---- Pencarian anak ----
  async function cariAnak(term) {
    const t = String(term || "").trim();
    if (!/^[0-9]{1,16}$/.test(t)) return null;
    const { data, error } = await sb.from("anak").select("*").or(`nik_anak.eq.${t},no_register_kms.eq.${t}`).limit(1);
    if (error) throw error;
    return data && data[0] ? data[0] : null;
  }
  const daftarAnak = async () => { const { data, error } = await sb.from("anak").select("*").order("nama_lengkap"); if (error) throw error; return data || []; };
  const usiaTeks = (b) => (b < 24 ? `${b} bln` : `${Math.floor(b / 12)} th ${b % 12} bln`);

  // ---- Panggil Edge Function dengan token pengguna ----
  async function fungsi(nama, body) {
    const { data: s } = await sb.auth.getSession();
    const r = await fetch(`${C.SUPABASE_URL}/functions/v1/${nama}`, { method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${s.session.access_token}`, apikey: C.SUPABASE_KEY }, body: JSON.stringify(body) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.message || "Layanan tidak tersedia");
    return j;
  }

  async function keluar() { await sb.auth.signOut(); location.href = "index.html"; }

  // ---- Kerangka halaman ----
  async function mulai(kunci, judul, fn) {
    document.title = `${judul} — MIKAdO`;
    const { data: s } = await sb.auth.getSession();
    if (!s.session) { location.replace("index.html"); return; }
    const { data: prof, error } = await sb.from("profiles").select("username,role").eq("id", s.session.user.id).single();
    if (error || !prof) { document.body.innerHTML = '<p class="pesan galat-blok" style="margin:24px">Profil akun tidak ditemukan. Hubungi admin.</p>'; return; }
    const ctx = { sb, user: s.session.user, username: prof.username, role: prof.role, admin: prof.role === "admin" };
    const nav = NAV.map(([k, n]) => `<a href="${k}.html"${k === kunci ? ' aria-current="page"' : ""}>${n}</a>`).join("");
    document.body.innerHTML = `<div class="shell"><aside class="rel">${LOGO}<div class="kepanjangan">${KEPANJANGAN}</div><nav aria-label="Menu utama">${nav}</nav>
      <div class="akun"><div>${esc(prof.username)}<br><small>${ctx.admin ? "Admin" : "Orang tua"}</small></div><button id="btn-keluar" class="tombol teks kecil" style="padding-left:0">Keluar</button></div></aside>
      <main class="utama" id="isi"><div class="bar-ponsel">${LOGO}<button class="tombol teks kecil" id="btn-keluar2">Keluar</button></div><div id="konten"><p><span class="memuat"></span> Memuat…</p></div></main></div>`;
    document.getElementById("btn-keluar").onclick = keluar; document.getElementById("btn-keluar2").onclick = keluar;
    const konten = document.getElementById("konten");
    const nav2 = document.querySelector('.rel nav a[aria-current="page"]'); if (nav2) nav2.scrollIntoView({ inline: "center", block: "nearest" });
    try { await fn(ctx, konten); } catch (e) { console.error(e); konten.innerHTML = `<div class="pesan galat-blok" role="alert">${esc(pesanGalat(e))}</div>`; }
  }

  window.MIKADO = { sb, C, esc, fmtTgl, hariIni, toast, konfirmasi, sibuk, pesanGalat, gizi, lencana, kelasLabel, trenTeks, hitungUlang, cariAnak, daftarAnak, usiaTeks, fungsi, mulai, keluar, LOGO, KEPANJANGAN, TIDAK };
})();
