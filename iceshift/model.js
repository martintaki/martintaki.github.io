// One-hour intervals, MW electrical, MW thermal, AED/kWh and kgCO2e/kWh.
function simulate(o,policy){
 const hours=Array.from({length:24},(_,h)=>{
  const sun=Math.max(0,Math.sin(Math.PI*(h+.5-6)/13)),heat=(1+Math.cos((h+.5-16)*Math.PI/12))/2
  const solar=sun*o.solar*(o.event==='dust'&&h>=11&&h<16?.24:1)
  const temp=31+12*heat+(o.event==='hot'?5:0)
  const load=o.site===1?100: o.site===2?80+30*heat:35+65*heat
  const demand=load*(o.event==='hot'?1.15:1)
  const base=o.site===1?100:o.site===2?85+24*heat:24+18*heat
  const cop=5.6-.095*(temp-31)
  const rate=(h>=17&&h<23?o.peak:h>=7&&h<17?o.day:o.night)/100
  const carbon=.53-.37*solar/100+.06*(h>=17&&h<23)
  return {h,solar,temp,demand,base,cop,rate,carbon,ref:base+demand/cop}
 })
 const cap=o.cap,step=5,N=cap/step
 function power(t,delta){
  return t.base+(t.demand+Math.min(0,delta))/t.cop+Math.max(0,delta)/3.6/.95
 }
 function score(t,p){
  const bill=p*t.rate/.3, emissions=p*t.carbon/.4, grid=(p-1.0*t.solar*.4+25)**2/150
  if(policy==='price')return bill
  if(policy==='carbon')return emissions
  if(policy==='grid')return grid
  return .34*bill+.24*emissions+.42*grid
 }
 let path=[0]
 if(['off','night','manual'].includes(policy)){
  const start=policy==='night'?0:o.start,end=policy==='night'?17:o.end
  let remaining=Math.min(cap,6*60,(end-start)*60,hours.slice(end,end+6).reduce((v,t)=>v+Math.min(80,Math.floor(t.demand/step)*step),0))
  for(const t of hours){
   let d=0
   if(policy!=='off'){
    if(t.h>=start&&t.h<Math.min(start+6,end)){d=Math.min(60,remaining);remaining-=d}
    if(t.h>=end)d=-Math.min(path[t.h],80,Math.floor(t.demand/step)*step)
   }
   path.push(path[t.h]+d)
  }
 }else{
  // Backward dynamic programming with zero terminal inventory.
  let v=Array(N+1).fill(Infinity),next=[];v[0]=0
  for(let h=23;h>=0;h--){
   const t=hours[h],u=Array(N+1).fill(Infinity);next[h]=[]
   for(let i=0;i<=N;i++){
    for(let j=Math.max(0,i-Math.floor(Math.min(80,t.demand)/step));j<=Math.min(N,i+60/step);j++){
     const cost=v[j]+score(t,power(t,(j-i)*step))
     if(cost<u[i]){u[i]=cost;next[h][i]=j}
    }
   }v=u
  }
  for(let h=0;h<24;h++)path.push(next[h][path[h]/step]*step)
 }
 let bill=0,co2=0,peak=0,kwh=0,cooling=0
 for(const t of hours){
  t.ice=path[t.h];t.d=path[t.h+1]-t.ice;t.p=power(t,t.d)
  bill+=1000*t.p*t.rate;co2+=t.p*t.carbon;peak=Math.max(peak,t.p);kwh+=t.p*1000;cooling+=t.demand
 }
 return {hours,bill,co2,peak,kwh,cooling,path}
}
if(typeof module!=='undefined')module.exports=simulate
