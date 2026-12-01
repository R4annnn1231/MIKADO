// Asisten AI MIKAdO. Kunci Gemini disimpan sebagai secret Supabase (GEMINI_API_KEY), bukan di repository.
import { cors, json, admin, pemanggil } from "../_shared/util.ts";

const BATAS_HARIAN = Number(Deno.env.get("AI_BATAS_HARIAN") ?? "30");
const MODEL = Deno.env.get("GEMINI_MODEL") ?? "gemini-3.1-flash-lite"; // nilai dari aplikasi lama; ganti lewat secret jika model berubah
const SISTEM =
  "Anda adalah 'Asisten AI MIKAdO', asisten yang ramah, empatik, dan profesional untuk platform MIKAdO " +
  "(Manajemen Informasi Kesehatan Anak dan Orangtua). Tugas Anda: " +
  "1. Menjawab secara jelas dan solutif seputar pertumbuhan dan perkembangan anak, gizi, pencegahan stunting, imunisasi, dan milestone motorik/bahasa. " +
  "2. Memberi panduan penggunaan fitur MIKAdO (Pengukuran/KMS, Status Gizi, Riwayat Kesehatan, Perkembangan, Profil). " +
  "3. Gunakan sapaan hangat seperti 'Ayah/Bunda'. " +
  "4. Anda bukan pengganti tenaga kesehatan; untuk kondisi mendesak sarankan menghubungi tenaga kesehatan. " +
  "5. Jika ada kendala teknis berat, arahkan ke Tim Support lewat Instagram @hmpsmikes atau @d4_rekam_medis atau tombol email di halaman Profil.";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const user = await pemanggil(req);
  if (!user) return json({ status: "error", message: "Belum login" }, 401);

  const { message } = await req.json().catch(() => ({ message: "" }));
  if (!message || !String(message).trim()) return json({ status: "error", message: "Pesan kosong" }, 400);
  if (String(message).length > 2000) return json({ status: "error", message: "Pesan terlalu panjang (maks 2000 karakter)" }, 400);

  // Pembatasan per pengguna per hari
  const db = admin();
  const hari = new Date().toISOString().slice(0, 10);
  const { data: pakai } = await db.from("ai_usage").select("jumlah").eq("user_id", user.id).eq("hari", hari).maybeSingle();
  const jumlah = pakai?.jumlah ?? 0;
  if (jumlah >= BATAS_HARIAN) return json({ status: "error", message: `Batas ${BATAS_HARIAN} pesan per hari tercapai. Coba lagi besok.` }, 429);
  await db.from("ai_usage").upsert({ user_id: user.id, hari, jumlah: jumlah + 1 });

  try {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": Deno.env.get("GEMINI_API_KEY") ?? "" },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: SISTEM }] },
        contents: [{ role: "user", parts: [{ text: String(message) }] }],
        generationConfig: { temperature: 0.7 },
      }),
    });
    if (!r.ok) throw new Error(`Gemini ${r.status}`);
    const d = await r.json();
    const reply = d?.candidates?.[0]?.content?.parts?.map((p: { text?: string }) => p.text ?? "").join("") ?? "";
    if (!reply) throw new Error("Respons kosong");
    return json({ status: "success", reply });
  } catch (e) {
    console.error("AI error:", (e as Error).message);
    return json({ status: "success", reply: "Halo Ayah/Bunda! Asisten AI sedang mengalami kendala koneksi. Untuk hal mendesak, hubungi tenaga kesehatan atau Tim Support MIKAdO lewat Instagram @hmpsmikes / @d4_rekam_medis." });
  }
});
