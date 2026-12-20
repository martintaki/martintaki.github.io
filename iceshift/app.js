const $=id=>document.getElementById(id),fmt=n=>Math.round(n).toLocaleString('en-US')
const defaults={cap:300,solar:95,night:20,day:15,peak:48,site:0,event:'clear',start:9,end:17}
const policies={off:'No storage',night:'Night ice',manual:'Manual',price:'Lowest cost',carbon:'Lowest CO₂',grid:'Grid smoothing',balanced:'Optimized'}
let o={...defaults},policy='balanced',hour=13.5,playing=false,speed=1,ref,run,tour=0,last=0,anim=0
const peak=r=>Math.max(...r.hours.map(t=>grid(t)))
const grid=t=>t.p+25-.4*t.solar
const view=t=>$('view').value==='grid'?grid(t):t.p
function narrate(){
 const h=Math.floor(hour),t=run.hours[h]
 const base=[
 'Follow one summer day. Without ice, the chiller draws power whenever cooling is needed.',
 'The city heats up. Solar power helps supply the chillers, but there is no stored cooling for later.',
 'Solar output fades while cooling continues. Look for the evening peak on the demand chart.'
 ]
 const basic=[
 'The chiller freezes water after midnight. Watch the tank fill as electricity demand rises.',
 'The tank is waiting for 17:00. A fixed timer cannot respond to a change in solar output.',
 'The tank supplies cooling until it runs out. Compare the bill and emissions with no storage.'
 ]
 const smart=t.d>0?'The optimizer is freezing water now. Electricity demand rises so the chillers can run less later.':t.d<0?'Ice is melting. The site draws '+(t.ref-t.p).toFixed(1)+' MW less than it would without storage, with the same cooling.':t.ice?'The controller is saving ice for later. It weighs electricity prices, emissions and grid demand.':'The optimizer compares all 24 hours to decide when making ice is worthwhile.'
 if(tour)$('story').textContent=tour===3?smart:(tour===1?base:basic)[h<7?0:h<17?1:2]
}
function render(){
 ref=simulate(o,'off');run=simulate(o,policy)
 $('site').value=o.site
 $('story').textContent=['Use midday electricity to make ice. Melt it after sunset to keep buildings cool as solar power fades.','Keep 100 MW of computing online around the clock. Shift the electricity used for cooling to a different hour.','Homes and servers share a cooling network. See how one ice tank changes their combined demand.'][o.site]
 if(policy==='off')$('story').textContent='Without storage, the chillers must run when cooling is needed. Try Night ice or Optimized to move that demand.'
 if(policy==='night')$('story').textContent='Make ice from midnight and use it from 17:00. Check whether cheaper cooling also means lower emissions.'
 document.querySelector('h1 em').textContent=['Cool the city.','Cool the GPUs.','Cool the district.'][o.site]
 document.querySelectorAll('[data-p]').forEach(b=>{b.classList.toggle('chosen',b.dataset.p===policy);b.setAttribute('aria-pressed',b.dataset.p===policy)})
 $('summary').textContent=policies[policy]+' · '+(policy==='off'?0:o.cap)+' MWhₜₕ'
 $('legend').parentElement.classList.toggle('single',policy==='off')
 $('legend').textContent=policy==='off'?'Baseline':policies[policy]
 const metric=(title,n,unit,base,dec=1)=>{
  let pct=(base-n)/base*100
  return '<div class="metric"><div>'+title+'</div><strong>'+(dec?n.toFixed(dec):fmt(n))+'</strong><small>'+unit+'</small><span class="'+(pct<-.05?'bad':'')+'">'+(Math.abs(pct)<.05?'Same as no storage':(pct>0?'↓ ':'↑ ')+Math.abs(pct).toFixed(1)+'% vs no storage')+'</span></div>'
 }
 $('metrics').innerHTML=metric('Daily electricity cost',run.bill,'AED',ref.bill,0)+metric('Grid peak after solar',peak(run),'MW',peak(ref))+metric('Daily emissions',run.co2,'t CO₂e',ref.co2)+'<div class="metric"><div>Cooling delivered</div><strong>100%</strong><span>'+fmt(run.cooling)+' MWhₜₕ served</span></div>'
 paint()
}
function chart(){
 const el=$('chart'),c=el.getContext('2d'),w=el.clientWidth,h=el.clientHeight,dpr=devicePixelRatio||1
 if(el.width!==Math.round(w*dpr)||el.height!==Math.round(h*dpr)){el.width=Math.round(w*dpr);el.height=Math.round(h*dpr)}
 c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,w,h)
 const top=30*Math.ceil(Math.max(...run.hours.map(view),...ref.hours.map(view),o.solar*.4)/30),X=i=>36+(w-52)*i/24,Y=n=>h-25-(h-41)*n/top
 c.font='11px system-ui';c.textAlign='right'
 for(let i=0;i<=3;i++){let n=top*i/3;c.fillStyle='#9eb4c8';c.fillText(n,28,Y(n)+4);c.fillStyle='#22394c';c.fillRect(36,Y(n),w-52,1)}
 c.textAlign='center'
 for(let i=0;i<=24;i+=w<560?6:3){c.fillStyle='#9eb4c8';c.fillText(String(i).padStart(2,'0')+':00',X(i),h-5)}
 function series(data,color,dash,fill){
  c.beginPath();data.forEach((v,i)=>{c.lineTo(X(i),Y(v));c.lineTo(X(i+1),Y(v))})
  c.setLineDash(dash);c.lineWidth=dash.length?1.7:2.4;c.lineJoin='round';c.strokeStyle=color;c.stroke();c.setLineDash([])
  if(fill){c.lineTo(X(24),Y(0));c.lineTo(X(0),Y(0));let g=c.createLinearGradient(0,10,0,h);g.addColorStop(0,color+'40');g.addColorStop(1,color+'03');c.fillStyle=g;c.fill()}
 }
 series(run.hours.map(t=>t.solar*.4),'#ffbf65',[],true)
 series(run.hours.map(view),'#65e8fa',[],true)
 if(policy!=='off')series(ref.hours.map(view),'#c3ccdb',[5,5],false)
 let x=X(hour);c.fillStyle='#dffaff';c.fillRect(x,4,1,h-28);c.beginPath();c.arc(x,Y(view(run.hours[Math.floor(hour)])),5,0,2*Math.PI);c.fill()
}
function paint(){
 const t=run.hours[Math.floor(hour)],ice=t.ice+t.d*(hour%1)
 narrate()
 $('weather').textContent=(o.event==='dust'&&t.h>=11&&t.h<16?'Dust storm':t.h>=6&&t.h<19?'☀':'☾')+'  '+Math.round(t.temp)+'°C'
 $('phase').textContent=(t.d>0?'Freezing':t.d<0?'Melting':policy==='off'?'Bypassed':'Standby')+'  ·  '+fmt(ice)+' MWhₜₕ'
 $('clock').textContent=String(t.h).padStart(2,'0')+':'+String(Math.floor(hour*60)%60).padStart(2,'0')
 $('scenePlay').textContent=(playing?'Ⅱ  ':'▶  ')+$('clock').textContent
 $('scenePlay').setAttribute('aria-label',playing?'Pause simulation':'Play simulation')
 $('scrub').value=hour
 $('live').textContent=view(t).toFixed(1)+' MW '+($('view').value==='site'?'at site':'after solar')+'  ·  '+Math.round(t.rate*100)+' fils/kWh  ·  '+Math.round(t.demand)+' MWₜₕ cooling'
 drawCity($('city'),t,ice/o.cap,o.site,anim,policy!=='off');chart()
}
function play(value){playing=value;$('play').textContent=value?'Ⅱ':'▶';$('play').setAttribute('aria-label',value?'Pause':'Play day')}
function stopTour(){const was=tour;tour=0;if(was)render();$('tour').textContent='▷  Auto compare'}
function tick(now){
 if(now-last>=50){
  let dt=Math.min(150,now-last);last=now
  if(playing){anim+=dt*speed;hour+=dt*speed/1250
   if(hour>=24){hour=0;if(tour){if(tour===3){hour=19.5;stopTour();play(false);compare()}else{tour++;policy=tour===2?'night':'balanced';$('tour').textContent='■  Stop tour · '+tour+'/3';render()}}}
   paint()
  }
 }
 requestAnimationFrame(tick)
}
$('scenePlay').onclick=$('play').onclick=()=>{play(!playing);paint()}
$('speed').onclick=()=>{$('speed').textContent=(speed=speed===4?1:speed*2)+'×'}
$('scrub').oninput=e=>{play(false);stopTour();hour=+e.target.value;paint()}
$('view').onchange=paint
$('site').onchange=e=>{stopTour();o.site=+e.target.value;render()}
$('tour').onclick=()=>{guide.stop();if(tour){stopTour();play(false);return}tour=1;hour=0;policy='off';speed=1;$('speed').textContent='1×';$('tour').textContent='■  Stop tour · 1/3';play(true);render()}
function choose(p){stopTour();policy=p;$('modal').close();render()}
document.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>choose(b.dataset.p))
function modal(title,html){
 guide.stop()
 play(false);stopTour();$('title').textContent=title;$('content').innerHTML=html
 if(!$('modal').open)$('modal').showModal()
}
$('close').onclick=()=>$('modal').close()
function compare(){
 let rows=Object.entries(policies).map(([k,name])=>{
  let r=simulate(o,k)
  return '<tr><td><button data-choice="'+k+'">'+name+'</button></td><td>'+fmt(r.bill)+'</td><td>'+r.co2.toFixed(1)+'</td><td>'+peak(r).toFixed(1)+'</td><td>'+r.peak.toFixed(1)+'</td></tr>'
 }).join('')
 modal('Compare schedules','<p>Same cooling, different timing. Select a schedule to see it in the city.</p><table><tr><th>Strategy</th><th>AED/day</th><th>t CO₂e</th><th>Grid MW</th><th>Site MW</th></tr>'+rows+'</table><p>Both MW columns show daily peaks. The grid includes other loads and solar generation. Site demand includes cooling and other facility electricity.</p><div class="tip">Current schedule · '+fmt(run.kwh/1000)+' MWh of electricity vs '+fmt(ref.kwh/1000)+' MWh without storage.</div><button id="csv" class="outline">Export hourly data ↓</button>')
 document.querySelectorAll('[data-choice]').forEach(b=>b.onclick=()=>choose(b.dataset.choice))
 $('csv').onclick=()=>{
  let csv='hour,site_MW,baseline_site_MW,grid_MW,baseline_grid_MW,solar_MW,ice_start_MWh_th,ice_end_MWh_th,cooling_MW_th,AED_per_kWh,kgCO2e_per_kWh\n'+run.hours.map(t=>[t.h,t.p,t.ref,grid(t),grid(ref.hours[t.h]),t.solar*.4,t.ice,t.ice+t.d,t.demand,t.rate,t.carbon].join(',')).join('\n')
  let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download='ice-shift-'+policy+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
 }
}
$('compare').onclick=compare
function settings(manual){
 let fields=manual?[['start','Start freezing',0,15,1,'h'],['end','Start melting',16,23,1,'h']]:[['cap','Ice capacity',50,600,25,' MWhₜₕ'],['solar','Peak grid solar',0,40,1,' MW'],['night','Night · 23–07',1,80,1,' fils/kWh'],['day','Day · 07–17',1,80,1,' fils/kWh'],['peak','Evening · 17–23',1,100,1,' fils/kWh']]
 let html=manual?'<p>Charge for up to six hours, then melt the ice as fast as the cooling load permits. The tank finishes empty at midnight.</p>':'<p>Illustrative inputs for a single day. Prices are hypothetical and exclude demand charges.</p><label>Weather &nbsp; <select id="event"><option value="clear">Clear skies</option><option value="dust">Dust storm · 11–16</option><option value="hot">Heatwave · +5°C</option></select></label>'
 for(let [k,name,min,max,step,unit] of fields){
  const val=k==='solar'?Math.round(o[k]*.4):o[k]
  html+='<label>'+name+'<output id="v'+k+'">'+val+unit+'</output><input id="f'+k+'" type="range" min="'+min+'" max="'+max+'" step="'+step+'" value="'+val+'"></label>'
 }
 modal(manual?'Your ice schedule':'Simulation settings',html+'<div class="tip" id="result"></div><button class="primary" id="done">View simulation</button> <button id="reset">Reset defaults</button>')
 if(manual)policy='manual'
 function update(){
  render();$('result').textContent=fmt(run.bill)+' AED/day · '+peak(run).toFixed(1)+' MW grid peak · '+Math.max(...run.path)+' MWhₜₕ stored at most'
 }
 if(!manual){$('event').value=o.event;$('event').onchange=e=>{o.event=e.target.value;update()}}
 for(let [k,,,,unit] of fields)$('f'+k).oninput=e=>{let n=+e.target.value;o[k]=k==='solar'?n/.4:n;$('v'+k).textContent=n+unit;update()}
 $('reset').onclick=()=>{if(manual){o.start=9;o.end=17}else{o={...defaults,site:o.site,start:o.start,end:o.end}}settings(manual)}
 $('done').onclick=()=>$('modal').close();update()
}
$('settings').onclick=()=>settings(false);$('manual').onclick=()=>settings(true)
$('research').onclick=()=>modal('How Ice Shift works',`
<p>Cooling is needed now, but a chiller can make ice hours in advance. The ice absorbs heat as it melts. It cannot power the servers.</p>
<h3>From the patent</h3>
<p>Martin Takáč, Mohannad Takrouri and Nicolas Avila describe forecast-driven control of chillers and thermal storage. In their separate example, Table 1 reports peak fossil generation of 13.9 MW without storage, 13.9 MW with basic ice and 6.0 MW with quadratic optimization.</p>
<p><a href="https://patents.google.com/patent/US12785393B2/en" target="_blank" rel="noopener">US 12,785,393 B2 ↗</a> &nbsp; <a href="https://mtakac.com/Publications" target="_blank" rel="noopener">Research profile ↗</a></p>
<h3>What the simulation computes</h3>
<p>This educational model uses synthetic hourly profiles and perfect foresight. It does not reproduce the patent’s data pipeline, trained models, control hardware or numerical example.</p>
<p>Direct cooling COP is 5.6 − 0.095(T − 31), with T in °C. Ice production COP is 3.6 with 95% useful yield. Storage starts and ends empty, with up to 60 MWₜₕ charging and 80 MWₜₕ discharging. No standing loss is assumed. Direct chillers cover all remaining demand. Night ice starts at midnight and discharges from 17:00.</p>
<p>Dynamic programming evaluates feasible inventories in 5 MWhₜₕ increments. Optimized minimizes the hourly sum of 0.34 P r/0.30 + 0.24 P e/0.40 + 0.42 G²/150. P is site MW, r is AED/kWh, e is kg CO₂e/kWh and G is grid MW after adding 25 MW of other demand and subtracting solar. Compare all lets you minimize each term separately.</p>
<p>Grid emissions intensity is 0.53 − 0.00925 × solar MW, plus 0.06 during evening hours. Cost and emissions apply to the site only. Making ice can increase electricity use. Savings depend on timing and exclude installation, maintenance and financing. The city and equipment sizes are schematic.</p>`)
window.addEventListener('resize',paint);render();requestAnimationFrame(tick)
