// The presentation and challenge use the same fixed district day as the film.
const cinema=$('cinema'),movie=$('movie'),lab=$('lab')
function present(){
 guide.stop()
 play(false);stopTour();paint();cinema.showModal()
 movie.currentTime=0;movie.play().catch(()=>{})
}
$('watch').onclick=present
$('exitFilm').onclick=$('backLab').onclick=()=>cinema.close()
cinema.onclose=()=>movie.pause()
movie.onended=()=>$('tryNow').focus()
$('tryNow').onclick=()=>{cinema.close();challenge()}
const baseDay=simulate(defaults,'off'),smartDay=simulate(defaults,'balanced')
const playerOptions=()=>({...defaults,start:+$('freeze').value,end:+$('melt').value})
let revealed=false
function trial(){
 const params=playerOptions(),plan=simulate(params,'manual')
 const cost=baseDay.bill-plan.bill,carbon=baseDay.co2-plan.co2,mw=peak(plan)
 const goals=[['Grid peak',mw.toFixed(1)+' MW',mw<75],['Bill savings',fmt(cost)+' AED',cost>=15000],['Emissions avoided',carbon.toFixed(1)+' t',carbon>0]]
 $('score').innerHTML=goals.map(([name,value,good])=>'<div class="'+(good?'pass':'miss')+'">'+name+'<strong>'+(good?'✓ ':'')+value+'</strong></div>').join('')
 const x=n=>44+n*29.5,y=v=>188-(v-25)*2.4
 let svg=''
 for(const n of [30,45,60,75,90])svg+='<text x="5" y="'+(y(n)+5)+'">'+n+'</text><path stroke="'+(n===75?'#ffbd75':'#263c50')+'" d="M44 '+y(n)+'h708"/>'
 for(let h=0;h<=24;h+=4)svg+='<text x="'+x(h)+'" y="221" text-anchor="middle">'+String(h).padStart(2,'0')+':00</text>'
 for(const t of plan.hours){
  if(!t.d)continue
  svg+='<rect x="'+x(t.h)+'" y="'+Math.min(y(grid(t)),y(grid(baseDay.hours[t.h])))+'" width="29.5" height="'+Math.abs(y(grid(t))-y(grid(baseDay.hours[t.h])))+'" fill="'+(t.d>0?'#fbb55c55':'#61efc66b')+'"/>'
 }
 function curve(day,col,dash){
  return '<path d="M'+day.hours.map(t=>x(t.h)+' '+y(grid(t))+' H'+x(t.h+1)).join(' L')+'" fill="none" stroke="'+col+'" stroke-width="3" stroke-dasharray="'+dash+'"/>'
 }
 $('trial').innerHTML=svg+curve(baseDay,'#aabbd3','5 5')+curve(plan,'#65e8fa','none')+(revealed?curve(smartDay,'#cc9aff','3 3'):'')
 $('fwhen').textContent=String(params.start).padStart(2,'0')+':00'
 $('mwhen').textContent=params.end+':00'
 const peakHour=plan.hours.find(t=>grid(t)===mw).h
 $('coach').textContent=revealed?'Purple · Optimizer  /  '+peak(smartDay).toFixed(1)+' MW peak  ·  AED '+fmt(baseDay.bill-smartDay.bill)+' saved  ·  '+(baseDay.co2-smartDay.co2).toFixed(1)+' t avoided. It can vary the power every hour.':goals.every(g=>g[2])?'All three goals met. The district still receives 100% of its cooling.':carbon<=0?'Try freezing during the solar window, around 09:00 to 14:00. Night power can be cheap and carbon intensive.':mw>=75?'Your peak is at '+String(peakHour).padStart(2,'0')+':00. Aim to cover the 17:00–20:00 rush with stored ice.':'Check the price window. Evening electricity costs 48 fils per kWh from 17:00.'
 $('reveal').textContent=revealed?'Hide optimizer':'Compare optimizer'
}
function challenge(){
 play(false);stopTour();paint();revealed=false;trial();lab.showModal();lab.scrollTop=0;guide.start('task')
}
$('challenge').onclick=challenge
$('exitLab').onclick=()=>lab.close()
$('freeze').oninput=$('melt').oninput=trial
$('reveal').onclick=()=>{revealed=!revealed;trial()}
$('apply').onclick=()=>{
 guide.stop();lab.close();o=playerOptions();policy='manual';hour=o.start;speed=1;$('speed').textContent='1×';$('view').value='grid';render();play(true);window.scrollTo(0,0)
}
