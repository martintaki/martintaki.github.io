// One player shared by every stop. Generation checks discard late events after a skip.
const guide=(()=>{
 const audio=$('voicePlayer'),copy=JSON.parse($('guideText').textContent)
 const targets=['#metrics','#seg','.chartPanel','#score','#lab .sliders','#reveal']
 let muted=false,gen=0,active='',step=0,cityId=0,highlight=null,timer=0
 function label(){
  $('mute3').textContent=muted?'Voice off':'Voice on'
  $('mute3').setAttribute('aria-pressed',String(!muted))
  $('replay3').textContent=active==='city'?'◼ Stop voice':cityId?'↻ Replay':'▷ Listen'
  for(const name of ['sim','task']){
   $(name+'Mute').textContent=muted?'Voice off':'Voice on'
   $(name+'Mute').setAttribute('aria-pressed',String(!muted))
  }
 }
 function clear(){
  gen++;clearTimeout(timer);audio.onended=audio.onerror=null;audio.pause()
  highlight?.classList?.remove('guided');highlight=null
 }
 function stop(){
  clear()
  if(active==='sim'||active==='task'){
   $(active+'Guide').hidden=true;$(active+'Replay').hidden=false
  }
  active='';label()
 }
 function say(id,done){
  const current=gen
  let settled=false
  const finish=()=>{if(current!==gen||settled)return;settled=true;clearTimeout(timer);audio.pause();done()}
  const fallback=()=>{
   if(current!==gen||settled)return
   clearTimeout(timer)
   if(active==='city'){finish();$('replay3').textContent='▷ Retry audio'}
   else timer=setTimeout(finish,8500)
  }
  if(muted){timer=setTimeout(finish,8500);return}
  audio.src=$('audio'+id).dataset.clip
  audio.onended=finish;audio.onerror=fallback
  timer=setTimeout(finish,30000)
  audio.play().catch(fallback)
 }
 function city(id,read=true){
  stop();cityId=id;label()
  if(!read||muted)return
  active='city';label();say(id,stop)
 }
 function show(){
  clear()
  const name=active,id=(name==='sim'?6:9)+step
  $(name+'Guide').hidden=false;$(name+'Replay').hidden=true
  $(name+'Step').textContent='AI voice guide  ·  '+(step+1)+' / 3'
  $(name+'Words').textContent=copy[id]
  $(name+'Next').textContent=step===2?'Finish':'Next →'
  highlight=document.querySelector(targets[id-6])
  highlight?.classList?.add('guided')
  label();say(id,advance)
 }
 function advance(){if(step===2)stop();else{step++;show()}}
 function start(name){
  stop();active=name;step=0;show()
 }
 function toggle(){
  muted=!muted
  if(active==='sim'||active==='task')show()
  else city(cityId,!muted)
 }
 $('mute3').onclick=toggle
 $('replay3').onclick=()=>{
  if(active==='city'){stop();return}
  muted=false;city(cityId)
 }
 for(const name of ['sim','task']){
  $(name+'Mute').onclick=toggle
  $(name+'Skip').onclick=stop
  $(name+'Next').onclick=advance
  $(name+'Replay').onclick=()=>{muted=false;start(name)}
 }
 $('lab').onclose=()=>{if(active==='task')stop()}
 window.addEventListener('pagehide',stop)
 label()
 return {city,start,stop,get talking(){return active==='city'},get muted(){return muted}}
})()
