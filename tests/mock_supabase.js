/* Supabase TIRUAN untuk uji antarmuka offline. Hanya menguji logika UI/hitungan, BUKAN RLS atau server nyata. */
(function(){
const P=new URLSearchParams(location.search); const ROLE=localStorage.getItem('mock_role')||'admin';
const db=JSON.parse(localStorage.getItem('mock_db')||'null')||{
 profiles:[{id:'u-admin',username:'admin1',role:'admin'},{id:'u-ortu',username:'ortu1',role:'ortu'}],
 anak:[{nik_anak:'9999999999999999',nama_lengkap:'Anak Contoh (DATA DUMMY)',tanggal_lahir:'2025-09-15',jenis_kelamin:'L',nama_ortu:'Ortu',orangtua_id:'u-ortu',alamat_lengkap:'x',posyandu_terdaftar:'P',no_register_kms:'000001',bb_lahir:3.1,pb_lahir:49}],
 pengukuran:[],status_gizi:[],riwayat_kesehatan:[],pencapaian_perkembangan:[],rekomendasi_gizi:[]};
const save=()=>localStorage.setItem('mock_db',JSON.stringify(db)); let seq={};
const idcol={pengukuran:'id_pengukuran',status_gizi:'id_status',riwayat_kesehatan:'id_riwayat',pencapaian_perkembangan:'id_capaian',rekomendasi_gizi:'id_resep'};
const nextId=(t)=>{const c=idcol[t];return Math.max(0,...db[t].map(r=>r[c]||0))+1;};
class Q{constructor(t){this.t=t;this.op='select';this.F=[];this.O=[];this.cols='*';}
 select(c){this.cols=c||'*';return this;} insert(p){this.op='insert';this.p=p;return this;} update(p){this.op='update';this.p=p;return this;} delete(){this.op='delete';return this;} upsert(p,o){this.op='upsert';this.p=p;this.o=o;return this;}
 eq(c,v){this.F.push(r=>String(r[c])===String(v));return this;} gte(c,v){this.F.push(r=>r[c]>=v);return this;} lte(c,v){this.F.push(r=>r[c]<=v);return this;} in(c,a){this.F.push(r=>a.includes(r[c]));return this;}
 or(s){const ps=s.split(',').map(x=>x.split('.'));this.F.push(r=>ps.some(([c,,v])=>String(r[c])===v));return this;}
 order(c,o){this.O.push([c,o&&o.ascending===false?-1:1]);return this;} limit(n){this.lim=n;return this;} single(){this.one='single';return this;} maybeSingle(){this.one='maybe';return this;}
 then(res,rej){try{res(this.run());}catch(e){rej&&rej(e);}}
 run(){const T=db[this.t],M=(r)=>this.F.every(f=>f(r));let data=null,error=null;
  if(this.op==='insert'){const rows=[].concat(this.p).map(r=>{const o={...r};if(idcol[this.t]&&o[idcol[this.t]]==null)o[idcol[this.t]]=nextId(this.t);
    if(this.t==='anak'){if(T.some(x=>x.nik_anak===o.nik_anak))return null;o.no_register_kms=String(T.length+1).padStart(6,'0');}
    if(this.t==='pencapaian_perkembangan'&&T.some(x=>x.nik_anak===o.nik_anak&&x.kode_tugas===o.kode_tugas))return null;
    if(this.t==='riwayat_kesehatan'&&!o.dicatat_pada)o.dicatat_pada=new Date().toISOString();T.push(o);return o;});
    if(rows.includes(null)) error={message:'duplicate key value violates unique constraint'};save();return {data:rows,error};}
  if(this.op==='update'){T.filter(M).forEach(r=>Object.assign(r,this.p));save();return {data:null,error:null};}
  if(this.op==='delete'){db[this.t]=T.filter(r=>!M(r));if(this.t==='pengukuran'){const ids=new Set(db.pengukuran.map(x=>x.id_pengukuran));db.status_gizi=db.status_gizi.filter(s=>ids.has(s.id_pengukuran));}save();return {data:null,error:null};}
  if(this.op==='upsert'){[].concat(this.p).forEach(r=>{const k=this.o.onConflict,e=T.find(x=>x[k]===r[k]);if(e)Object.assign(e,r);else T.push({...r,[idcol[this.t]]:nextId(this.t)});});save();return {data:null,error:null};}
  let rows=T.filter(M).map(r=>({...r}));
  if(this.t==='pengukuran'&&/status_gizi/.test(this.cols))rows.forEach(r=>r.status_gizi=db.status_gizi.filter(s=>s.id_pengukuran===r.id_pengukuran));
  this.O.reverse().forEach(([c,d])=>rows.sort((a,b)=>(a[c]>b[c]?1:a[c]<b[c]?-1:0)*d)); if(this.lim)rows=rows.slice(0,this.lim);
  if(this.one){if(!rows.length)return {data:null,error:this.one==='single'?{message:'no rows'}:null};return {data:rows[0],error:null};}
  return {data:rows,error:null};}}
window.supabase={createClient:()=>({from:(t)=>new Q(t),
 auth:{getSession:async()=>({data:{session:ROLE==='none'?null:{access_token:'tok',user:{id:ROLE==='admin'?'u-admin':'u-ortu',email:ROLE+'@contoh.id'}}}}),signOut:async()=>{localStorage.setItem('mock_role','none');},signInWithPassword:async()=>({error:null}),signUp:async()=>({data:{session:null},error:null}),updateUser:async()=>({error:null}),resetPasswordForEmail:async()=>({error:null})}})};
window.Chart=function(c,cfg){window.__chart=cfg;};
})();
