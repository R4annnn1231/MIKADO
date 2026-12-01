// API Dinkes/Puskesmas: GET ?nik=<16 digit>, header X-API-KEY. Secret: DINKES_API_KEY.
// Deploy dengan: supabase functions deploy dinkes-rekam-medis --no-verify-jwt   (autentikasi memakai X-API-KEY, bukan JWT pengguna)
import { cors, json, admin } from "../_shared/util.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const kunci = Deno.env.get("DINKES_API_KEY");
  if (!kunci || req.headers.get("x-api-key") !== kunci) return json({ status: "error", message: "Akses ditolak: API key tidak valid" }, 401);

  const nik = new URL(req.url).searchParams.get("nik") ?? "";
  if (!/^[0-9]{16}$/.test(nik)) return json({ status: "error", message: "NIK harus 16 digit angka" }, 400);

  const db = admin();
  const { data: anak } = await db.from("anak").select("nik_anak,nama_lengkap,tanggal_lahir,jenis_kelamin,posyandu_terdaftar").eq("nik_anak", nik).maybeSingle();
  if (!anak) return json({ status: "error", message: "Data anak tidak ditemukan" }, 404);

  const { data: ukur } = await db.from("pengukuran")
    .select("tanggal_pengukuran,usia_bulan,berat_badan,tinggi_badan,status_gizi(bb_u,tb_u,bb_tb,imt_u,kategori_status)")
    .eq("nik_anak", nik).order("tanggal_pengukuran");
  const { data: rk } = await db.from("riwayat_kesehatan")
    .select("riwayat_imunisasi,riwayat_penyakit_alergi,asi_eksklusif").eq("nik_anak", nik)
    .order("id_riwayat", { ascending: false }).limit(1).maybeSingle();

  return json({ status: "success", sumber_data: "Aplikasi MIKAdO", data: { identitas_pasien: anak, kesehatan_terakhir: rk, grafik_pertumbuhan: ukur } });
});
