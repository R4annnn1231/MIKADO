// Pembangun konfigurasi grafik KMS (murni, tanpa DOM). Dipakai halaman Pengukuran dan Pusat Audit.
const WARNA={merah:'rgba(179,56,44,.22)',kuning:'rgba(154,98,18,.20)',hijau:'rgba(31,122,92,.22)'},GARIS={merah:'#B3382C',kuning:'#9A6212',hijau:'#1F7A5C'};
function pita(S,tab,lo,hi,spec,axis){const o=S[tab].baris;
  return spec.map(([label,idx,w],i)=>{const data=[];for(let k=lo;k<=hi;k++)data.push({x:k,y:o[k][idx]});
    return {label,data,borderColor:GARIS[w],backgroundColor:WARNA[w],borderWidth:1,pointRadius:0,fill:i===0?'origin':'-1',yAxisID:axis,kind:'pita',order:5};});}
const animasi=()=>(typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches)?false:{duration:700};
function opsiDasar(skalaX,skalaY,judulTip){return {responsive:true,maintainAspectRatio:false,animation:animasi(),interaction:{mode:'nearest',intersect:true},
  plugins:{legend:{position:'top',labels:{boxWidth:14}},tooltip:{filter:i=>i.dataset.kind==='anak',callbacks:{title:it=>judulTip(it[0].parsed.x),label:c=>`${c.dataset.label}: ${c.parsed.y.toLocaleString('id-ID')}`}}},scales:{x:skalaX,...skalaY}};}
function konfigKms(S,jk,kms){
  const ref=(label,idx,dash)=>{const d=[];for(let k=0;k<=60;k++)d.push({x:k,y:S[(k<24?'pbu_':'tbu_')+jk].baris[k][idx]});
    return {label,data:d,borderColor:'#6B7C85',borderDash:dash,borderWidth:1,pointRadius:0,yAxisID:'y2',kind:'acuan',order:3};};
  const anak=[{label:'Berat badan anak (kg)',data:kms.map(r=>({x:r.usia_bulan,y:+r.berat_badan})),borderColor:'#1B2A33',backgroundColor:'#1B2A33',borderWidth:2,pointRadius:4,yAxisID:'y',kind:'anak',order:0},
    {label:'Tinggi/panjang badan anak (cm)',data:kms.map(r=>({x:r.usia_bulan,y:+r.tinggi_terkoreksi})),borderColor:'#2B5E9E',backgroundColor:'#2B5E9E',borderWidth:2,pointStyle:'rectRot',pointRadius:5,yAxisID:'y2',kind:'anak',order:0}];
  const ds=[...pita(S,'bbu_'+jk,0,60,[['Gizi Buruk (< −3 SD)',0,'merah'],['Gizi Kurang (−3 s.d. <−2 SD)',1,'kuning'],['Berat Normal (−2 s.d. +1 SD)',4,'hijau'],['Risiko Lebih (> +1 SD)',6,'kuning']],'y'),
    ref('Acuan tinggi: median',3,[6,4]),ref('Acuan tinggi: −2 SD',1,[2,3]),...anak];
  return {type:'line',data:{datasets:ds},options:opsiDasar({type:'linear',min:0,max:60,ticks:{stepSize:6},title:{display:true,text:'Usia (bulan)'}},
    {y:{position:'left',min:0,suggestedMax:25,title:{display:true,text:'Berat badan (kg)'}},y2:{position:'right',min:40,max:125,grid:{drawOnChartArea:false},title:{display:true,text:'Tinggi/panjang badan (cm)'}}},
    u=>`Usia ${u} bulan`)};}
function konfigImt(S,jk,imt){
  const ds=[...pita(S,'imtu_5_18_'+jk,61,155,[['Gizi Buruk (< −3 SD)',0,'merah'],['Gizi Kurang (−3 s.d. <−2 SD)',1,'kuning'],['Normal (−2 s.d. +1 SD)',4,'hijau'],['Gizi Lebih (> +1 s.d. +2 SD)',5,'kuning'],['Obesitas (> +2 SD)',6,'merah']],'y'),
    {label:'IMT anak (kg/m²)',data:imt.map(r=>({x:r.usia_bulan,y:+(r.berat_badan/Math.pow(r.tinggi_terkoreksi/100,2)).toFixed(2)})),borderColor:'#1B2A33',backgroundColor:'#1B2A33',borderWidth:2,pointRadius:4,yAxisID:'y',kind:'anak',order:0}];
  return {type:'line',data:{datasets:ds},options:opsiDasar({type:'linear',min:60,max:156,ticks:{stepSize:12,callback:v=>`${v/12} th`},title:{display:true,text:'Usia (tahun)'}},
    {y:{position:'left',suggestedMin:8,suggestedMax:30,title:{display:true,text:'IMT (kg/m²)'}}},u=>`Usia ${Math.floor(u/12)} tahun ${u%12} bulan`)};}
if(typeof module==='object')module.exports={konfigKms,konfigImt};
