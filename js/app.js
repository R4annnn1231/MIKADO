const sb = supabase.createClient(MIKADO_CONFIG.url, MIKADO_CONFIG.key);
function toast(teks){const t=document.createElement('div');t.className='toast';t.setAttribute('role','status');t.textContent=teks;document.body.append(t);setTimeout(()=>t.remove(),3500);}
async function profil(){
  const {data:{session}}=await sb.auth.getSession(); if(!session) return null;
  const {data,error}=await sb.from('profiles').select('username,role').eq('id',session.user.id).single();
  return error?null:{session,username:data.username,role:data.role};}
async function wajibLogin(){const p=await profil(); if(!p) location.replace('index.html'); return p;}
async function keluar(){await sb.auth.signOut(); location.replace('index.html');}
function galatId(e){const m=(e&&e.message||'').toLowerCase();
  if((e&&e.status===401)||m.includes('api key')||m.includes('apikey'))return 'Kunci Supabase belum benar. Periksa js/config.js: isi Publishable Key proyek Anda lalu muat ulang halaman dengan Ctrl+F5.';
  if(m.includes('invalid login'))return 'Email atau password salah.';
  if(m.includes('email not confirmed'))return 'Email belum dikonfirmasi. Buka email Anda dan klik tautan konfirmasi.';
  if(m.includes('already registered'))return 'Email ini sudah terdaftar. Silakan masuk.';
  if(m.includes('database error'))return 'Pendaftaran gagal. Periksa data anak: NIK harus 16 digit angka dan belum pernah terdaftar.';
  if(m.includes('rate limit'))return 'Terlalu banyak percobaan. Tunggu beberapa menit lalu coba lagi.';
  return 'Terjadi kesalahan. Periksa koneksi internet lalu coba lagi.';}
