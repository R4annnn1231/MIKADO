// Asisten AI MIKAdO. Kunci Gemini hanya ada di server (secret Supabase), tidak pernah di frontend.
import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders } from '../_shared/cors.ts';
import { ambilTeksGemini, bangunBodyGemini, batasPerJam, bersihkanPesan, PESAN_BATAS, PESAN_GAGAL, SISTEM_AI, kunciRahasia } from '../_shared/util.ts';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  if (req.method !== 'POST') return json({ error: 'Metode tidak didukung' }, 405);

  const admin = createClient(Deno.env.get('SUPABASE_URL')!, kunciRahasia((k) => Deno.env.get(k)), { auth: { persistSession: false } });
  const token = (req.headers.get('Authorization') ?? '').replace(/^Bearer\s+/i, '');
  const { data: u, error: eu } = await admin.auth.getUser(token);   // wajib pengguna yang benar-benar login
  if (eu || !u?.user) return json({ error: 'Unauthorized' }, 401);

  let body: { message?: unknown };
  try { body = await req.json(); } catch { return json({ error: 'Permintaan tidak valid' }, 400); }
  const pesan = bersihkanPesan(body?.message);
  if (!pesan) return json({ error: 'Pesan kosong atau lebih dari 1000 karakter' }, 400);

  const batas = batasPerJam(Deno.env.get('AI_BATAS_PER_JAM'));
  const sejak = new Date(Date.now() - 3600_000).toISOString();
  const { count, error: ec } = await admin.from('ai_pemakaian').select('id', { count: 'exact', head: true }).eq('user_id', u.user.id).gte('dibuat', sejak);
  if (ec) { console.error('ai_pemakaian:', ec.message); return json({ reply: PESAN_GAGAL }); }   // tabel belum dibuat (004_ai_pemakaian.sql)
  if ((count ?? 0) >= batas) return json({ reply: PESAN_BATAS });
  await admin.from('ai_pemakaian').insert({ user_id: u.user.id });

  let reply = PESAN_GAGAL;
  try {
    const kunci = Deno.env.get('GEMINI_API_KEY');
    if (!kunci) throw new Error('GEMINI_API_KEY belum diatur');
    const model = Deno.env.get('GEMINI_MODEL') ?? 'gemini-3.1-flash-lite';   // nama model dari aplikasi lama; verifikasi di Google AI Studio
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': kunci },
      body: JSON.stringify(bangunBodyGemini(pesan, SISTEM_AI)), signal: AbortSignal.timeout(20000),
    });
    if (!r.ok) throw new Error(`Gemini HTTP ${r.status}`);
    reply = ambilTeksGemini(await r.json()) ?? PESAN_GAGAL;
  } catch (e) { console.error('ERROR GEMINI:', (e as Error).message); }
  return json({ reply });
});
