/* MIKAdO - mesin status gizi, mengacu Permenkes 2/2020. Murni (tanpa DOM), jalan di browser & Node. */
(function(root,f){typeof module==='object'?module.exports=f():root.Gizi=f();})(this,function(){
const BB=['Gizi Buruk','Gizi Kurang','Normal','Risiko Lebih','Gizi Lebih','Obesitas'];
const L={bbu:['Gizi Buruk','Gizi Kurang','Berat Normal','Risiko Lebih','Risiko Lebih','Risiko Lebih'],
  tbu:['Sangat Pendek','Stunting (Pendek)','Tinggi Normal','Tinggi'], bbtb:BB, imtu:BB,
  imtu5:['Gizi Buruk','Gizi Kurang','Normal','Gizi Lebih','Obesitas']};
// r = [-3SD,-2SD,-1SD,median,+1SD,+2SD,+3SD]; batas: "-3 s.d. <-2", "-2 s.d. +1" termasuk ujung
const band=(v,r)=>v<r[0]?0:v<r[1]?1:v<=r[4]?2:v<=r[5]?3:v<=r[6]?4:5;
const bandTb=(v,r)=>v<r[0]?0:v<r[1]?1:v<=r[6]?2:3;
const band5=(v,r)=>v<r[0]?0:v<r[1]?1:v<=r[4]?2:v<=r[5]?3:4;
const usiaBulan=(lahir,ukur)=>{const a=new Date(lahir),b=new Date(ukur);
  return (b.getFullYear()-a.getFullYear())*12+b.getMonth()-a.getMonth()-(b.getDate()<a.getDate()?1:0);};
const bulat05=h=>(Math.floor(h*2+0.5)/2).toFixed(1);
function tinggiAcuan(tb,usia,posisi){ // <24 bln: panjang (telentang); >=24: tinggi (berdiri). Koreksi 0,7 cm
  if(usia<24&&posisi==='berdiri')return +(tb+0.7).toFixed(1);
  if(usia>=24&&posisi==='telentang')return +(tb-0.7).toFixed(1);
  return tb;}
function create(D){
  const row=(k,key)=>{const t=D.standar[k];return t?t.baris[String(key)]:undefined;};
  function hitung({tglLahir,tglUkur,jk,bb,tb,posisi}){
    const usia=usiaBulan(tglLahir,tglUkur);
    if(usia<0||usia>155)return {usia,diLuar:true,alasan:'Usia di luar cakupan 0 bulan - 12 tahun 11 bulan'};
    const h=tinggiAcuan(tb,usia,posisi), imt=bb/Math.pow(h/100,2), out={usia,tinggiAcuan:h,imt:+imt.toFixed(2),indeks:{}};
    const put=(n,v,lbl,r,acuan)=>out.indeks[n]=r?{nilai:v,label:lbl(v,r),rentang:r,acuan}:{nilai:v,label:null,alasan:'Di luar rentang tabel standar'};
    if(usia<=60){
      const rb=row('bbu_'+jk,usia); out.indeks.bbu=rb?{nilai:bb,label:L.bbu[band(bb,rb)],bandIdx:band(bb,rb),rentang:rb}:{nilai:bb,label:null};
      const rt=row((usia<24?'pbu_':'tbu_')+jk,usia); put('tbu',h,(v,r)=>L.tbu[bandTb(v,r)],rt);
      const key=bulat05(h), rw=row((usia<24?'bbpb_':'bbtb_')+jk,key); put('bbtb',bb,(v,r)=>L.bbtb[band(v,r)],rw,+key);
      const ri=row((usia<24?'imtu_0_24_':'imtu_24_60_')+jk,usia); put('imtu',imt,(v,r)=>L.imtu[band(v,r)],ri);
    } else { const ri=row('imtu_5_18_'+jk,usia); put('imtu',imt,(v,r)=>L.imtu5[band5(v,r)],ri);
      const tk='tbu_5_12_'+jk; // TB/U >5 th: WHO Reference 2007 (bukan Permenkes)
      if(!D.standar[tk]) out.indeks.tbu={nilai:h,label:null,alasan:'Tabel WHO 2007 untuk jenis kelamin ini belum dimuat'};
      else {put('tbu',h,(v,r)=>L.tbu[bandTb(v,r)],row(tk,usia)); out.indeks.tbu.sumber='WHO 2007';} }
    return out;}
  function tren(prev,cur,jk){ // prev/cur: {usia,bb,bandBBU}
    if(!prev)return {kode:'Data Awal',alasan:'Pengukuran pertama.'};
    if(cur.bb<=prev.bb)return {kode:'T',alasan:'Berat badan tidak naik dibanding pengukuran sebelumnya.'};
    if(cur.bandBBU!=null&&prev.bandBBU!=null&&cur.bandBBU<prev.bandBBU&&cur.bandBBU<=1)return {kode:'T',alasan:'Berat badan turun ke bawah garis -2 SD.'};
    const sel=(cur.usia-prev.usia),tab={3:'tabel_17',4:'tabel_18',6:'tabel_19'}[sel];
    if(tab&&cur.usia<=24){const r=D.kenaikan[tab].nilai_minimum_per_interval.find(x=>x.dari_bulan===prev.usia);
      if(r&&(cur.bb-prev.bb)*1000<r[jk])return {kode:'T',alasan:`Kenaikan berat di bawah standar minimum ${r[jk]} g untuk ${sel} bulan.`};}
    return {kode:'N',alasan:'Berat badan naik sesuai standar.'};}
  return {hitung,tren};}
return {create,usiaBulan,tinggiAcuan,bulat05};});
