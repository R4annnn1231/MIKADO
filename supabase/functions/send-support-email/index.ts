// Kirim email dukungan lewat SMTP Gmail (sama seperti aplikasi lama). Secret: MAIL_USERNAME, MAIL_PASSWORD (App Password Gmail).
import { SMTPClient } from "https://deno.land/x/denomailer@1.6.0/mod.ts";
import { cors, json, pemanggil } from "../_shared/util.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const user = await pemanggil(req);
  if (!user) return json({ status: "error", message: "Belum login" }, 401);
  const { pesan } = await req.json().catch(() => ({ pesan: "" }));
  if (!pesan || !String(pesan).trim()) return json({ status: "error", message: "Pesan tidak boleh kosong" }, 400);
  if (String(pesan).length > 3000) return json({ status: "error", message: "Pesan terlalu panjang (maks 3000 karakter)" }, 400);

  const akun = Deno.env.get("MAIL_USERNAME")!;
  const client = new SMTPClient({
    connection: { hostname: "smtp.gmail.com", port: 465, tls: true, auth: { username: akun, password: Deno.env.get("MAIL_PASSWORD")! } },
  });
  try {
    await client.send({
      from: akun, to: akun,
      subject: `Bantuan Teknis MIKAdO - Dari: ${user.username}`,
      content: `Ada permintaan bantuan teknis baru.\n\nUsername: ${user.username}\nPeran: ${user.role}\n\nPesan:\n${pesan}\n`,
    });
    await client.close();
    return json({ status: "success", message: "Email dukungan berhasil dikirim." });
  } catch (e) {
    console.error("Email error:", (e as Error).message);
    return json({ status: "error", message: "Gagal mengirim email, silakan coba lagi." }, 500);
  }
});
