;(()=>{
 const root=$('opening'),canvas=$('globe'),back=$('back3')
 if(!root||!window.THREE||!canvas.getContext){return}
 const T=window.THREE,V=(...a)=>new T.Vector3(...a),clamp=(v,l=0,r=1)=>Math.max(l,Math.min(r,v)),smooth=t=>t*t*(3-2*t)
 const stops=[
  ['Overview','THE COOLING DISTRICT','Freeze sunshine.<br><em>Cool the city.</em>','Follow the cooling from solar panels to server racks. Select a landmark or drag to look around.',[0,4,0],.24,.52,91,[0,0,0],17.5],
  ['Solar farm','01   /   ELECTRICITY','Catch the<br><em>midday sun.</em>','The panels feed the grid. When solar output is high, the chiller can use some of that electricity to freeze water.',[-21,2.1,11],-.48,.48,23,[-23,3,15],12.5],
  ['Chillers','02   /   HEAT TRANSFER','Make cold<br><em>in advance.</em>','The chiller removes heat from water. It meets today’s cooling demand and can run harder to build up a reserve of ice.',[-21,3.7,-11],-1.12,.58,25,[-23,6.1,-10],13],
  ['Ice tank','03   /   STORAGE','A battery<br><em>made of ice.</em>','Look through the tank wall. The coils transfer heat to the ice as it melts. Drag the clock from noon to midnight to see the reserve rise and fall.',[0,6.7,10],.38,.31,23,[0,12,11],18.5],
  ['Buildings','04   /   DISTRICT COOLING','The sun sets.<br><em>Cooling stays.</em>','Chilled water carries heat away from the buildings. As ice melts, the chillers can draw less power during the evening rush.',[13,11,-10],.92,.31,43,[18,21,-12],19.5],
  ['AI campus','05   /   DATA CENTER','Keep the<br><em>GPUs running.</em>','In this separate AI scenario, computing draws a constant 100 MW. The roof slides back to reveal the racks. Only cooling shifts in time.',[21,4,11],.32,.38,23,[22,8,13],19.5]
 ]
 let renderer,scene,camera,update
 const fail=()=>{root.hidden=true;document.body.classList.remove('in3');back.hidden=true}
 try{
  renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'})
  if(renderer.shadowMap){renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap}
  scene=new T.Scene();camera=new T.PerspectiveCamera(42,1,.15,1800)
  update=district(T,scene)
 }catch(e){console.warn('Opening the 2D simulation instead.',e);fail();return}
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
 const districtDay=simulate(defaults,'balanced'),aiDay=simulate({...defaults,site:1},'balanced')
 let labState=null
 let h=17.5,index=0,turn=0,tilt=0,radius=0,target=V(),tween=null,autoplay=false,playing3=false,cut=0,width,height,portrait,fit=1,drag=null,moved=false,clock=0,prior=0,visible=false,frameID=0,lastRead='',startAuto=0
 const buttons=[],pins=[]
 function size(){
  width=innerWidth;height=innerHeight;portrait=matchMedia('(max-width:740px),(max-aspect-ratio:4/5)').matches&&height>500
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.65,Math.sqrt(2800000/(width*height))))
  renderer.setSize(width,height,false)
  camera.aspect=width/height
  const offset=portrait?0:.15
  camera.setViewOffset(width,height,-width*offset,portrait?height*.21:height*.024,width,height)
  camera.updateProjectionMatrix()
  fit=portrait?Math.max(1.45,1.16/camera.aspect):Math.max(1,1.55/camera.aspect)
 }
 function pose(){
  camera.position.set(target.x+radius*fit*Math.cos(tilt)*Math.sin(turn),target.y+radius*fit*Math.sin(tilt),target.z+radius*fit*Math.cos(tilt)*Math.cos(turn))
  camera.lookAt(target);camera.updateMatrixWorld()
 }
 function auto(on){
  autoplay=on;startAuto=clock;$('auto3').textContent=on?'Stop flight':'Fly through'
 }
 function pause(){playing3=false;$('play3').textContent='▶';$('play3').setAttribute('aria-label','Play through the day')}
 function focus(id,intro=false,keepTime=false){
  const s=stops[id];index=id;guide.city(id,!intro)
  if(!keepTime){pause();h=s[9]}
  if(intro){target.set(0,9,0);turn=-.69;tilt=.088;radius=69}
  const delta=Math.atan2(Math.sin(s[5]-turn),Math.cos(s[5]-turn))
  tween={from:target.clone(),to:V(...s[4]),turn,delta,tilt,radius,begin:clock,duration:reduce?0:intro?5.8:1.75,lift:intro?0:Math.min(24,target.distanceTo(V(...s[4]))*.48)}
  $('kicker3').textContent=id?s[1]:'ABU DHABI    /    SIMULATED DISTRICT';$('name3').innerHTML=s[2];$('desc3').textContent=s[3]
  $('next3').textContent=id===0?'Explore city →':id===5?'Run AI simulation →':'Next · '+stops[id+1][0]+' →'
  buttons.forEach((b,i)=>b.setAttribute('aria-pressed',i===id))
  const nav=$('stops3');nav.scrollLeft=buttons[id].offsetLeft-nav.offsetLeft-nav.clientWidth/2+buttons[id].offsetWidth/2
  if(!reduce&&root.animate)$('copy3').animate([{opacity:0,translate:'0 10px'},{opacity:1,translate:'0 0'}],{duration:500})
  lastRead=''
 }
 function pick(id){auto(false);focus(id)}
 stops.forEach((s,i)=>{
  const b=document.createElement('button');b.textContent=s[0];b.onclick=()=>pick(i);buttons.push(b);$('stops3').append(b)
  if(!i)return
  const pin=b.cloneNode(true);pin.onclick=()=>pick(i);pin.hidden=true;$('pins').append(pin);pins.push(pin)
 })
 function positionPins(){
  const used=[]
  pins.forEach((pin,n)=>{
   if(index||tween||drag){pin.hidden=true;return}
   const p=V(...stops[n+1][8]).project(camera)
   let x=(1+p.x)*width/2,y=(1-p.y)*height/2-26
   const edge=portrait?42:62
   if(p.z>1||x<(portrait?edge:width*.355)||x>width-edge||y<height*.1+27||y>height*(portrait?.53:.82)||used.some(q=>Math.abs(x-q.x)<edge*1.85&&Math.abs(y-q.y)<38)){pin.hidden=true;return}
   used.push({x,y});pin.hidden=false;pin.style.left=x+'px';pin.style.top=y+'px'
  })
 }
 function read(t,stored){
  const stamp=index+'-'+Math.floor(h*60)
  if(lastRead===stamp)return
  lastRead=stamp
  const pad=n=>String(n).padStart(2,'0')
  $('clock3').textContent=pad(t.h)+':'+pad(Math.floor(h*60)%60)
  $('hour3').value=h
  $('status3').textContent=(t.d>0?'Freezing':t.d<0?'Melting':'Holding')+' · '+Math.round(stored/3)+'%'
  const v=[null,[(t.solar*.4).toFixed(1)+' MW','Solar power on the grid'],[(t.p-t.base).toFixed(1)+' MW','Chiller electricity demand'],[Math.round(stored)+' / 300 MWh','Thermal energy available'],[t.demand.toFixed(1)+' MW','Cooling delivered to buildings'],[(t.p-t.base).toFixed(1)+' MW','Cooling electricity alongside 100 MW of IT']][index]
  $('reading3').innerHTML=v?'<strong>'+v[0]+'</strong>'+v[1]:''
 }
 function loop(now){
  if(!visible)return
  frameID=requestAnimationFrame(loop)
  if(document.hidden||$('cinema').open||$('modal').open){prior=now;return}
  if(now-prior<1000/50)return
  const dt=Math.min(.1,(now-prior)/1000);prior=now;clock+=dt
  if(autoplay&&!guide.talking&&clock-startAuto>7.5){
   if(index===5)auto(false)
   else{focus(index+1);startAuto=clock}
  }
  if(playing3)h=(h+dt*.72)%24
  if(tween){
   const a=tween,s=stops[index],f=a.duration?clamp((clock-a.begin)/a.duration):1,k=smooth(f)
   target.lerpVectors(a.from,a.to,k);turn=a.turn+a.delta*k;tilt=a.tilt+(s[6]-a.tilt)*k;radius=a.radius+(s[7]-a.radius)*k
   target.y+=a.lift*Math.sin(Math.PI*k)
   if(f>=1)tween=null
  }else if(autoplay&&!reduce)turn+=dt*.018
  cut=clamp(cut+dt*(index===5?.84:-1.4))
  const t=(index===5?aiDay:districtDay).hours[Math.floor(h)],stored=t.ice+t.d*(h%1)
  pose();positionPins();read(t,stored);update(reduce&&!playing3?0:clock,h,t,stored/300,cut)
  renderer.render(scene,camera)
 }
 function open(){
  if(visible)return
  guide.stop();stopTour();play(false);root.hidden=false;document.body.classList.add('in3');visible=true;back.hidden=false
  size();prior=performance.now();focus(0,true);frameID=requestAnimationFrame(loop)
 }
 function enter(explain=true){
  visible=false;cancelAnimationFrame(frameID);auto(false);pause();root.hidden=true;document.body.classList.remove('in3')
  if(labState&&index===0){o=labState.o;policy=labState.policy;hour=labState.hour}
  else{o={...defaults,site:index===5?1:0};policy='balanced';hour=h}
  labState=null;render();window.scrollTo(0,0);guide.stop();if(explain)guide.start('sim')
 }
 back.onclick=()=>{labState={o,policy,hour};open()}
 $('enter3').onclick=()=>enter()
 $('film3').onclick=()=>{auto(false);present()}
 $('cinema').addEventListener('close',()=>{if(visible&&($('lab').open||movie.ended&&document.activeElement===$('tryNow')))enter()})
 $('backLab').onclick=()=>{cinema.close();if(visible)enter()}
 $('tryNow').onclick=()=>{cinema.close();if(visible)enter(false);challenge()}
 $('next3').onclick=()=>index===5?enter():pick(index+1)
 $('auto3').onclick=()=>{if(autoplay){auto(false);guide.stop()}else{focus(0);auto(true)}}
 $('hour3').oninput=e=>{auto(false);pause();h=+e.target.value}
 $('play3').onclick=()=>{auto(false);if(playing3)pause();else{playing3=true;$('play3').textContent='Ⅱ';$('play3').setAttribute('aria-label','Pause day')}}
 function zoom(factor){auto(false);tween=null;radius=clamp(radius*factor,index?13:41,145)}
 $('plus3').onclick=()=>zoom(.82);$('minus3').onclick=()=>zoom(1.22)
 $('home3').onclick=()=>{auto(false);focus(0,false,true)}
 canvas.onwheel=e=>{e.preventDefault();zoom(Math.exp(clamp(e.deltaY,-100,100)*.002))}
 canvas.onpointerdown=e=>{if(drag)return;canvas.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,id:e.pointerId};moved=false;auto(false)}
 canvas.onpointermove=e=>{
  if(!drag||drag.id!==e.pointerId)return
  let dx=e.clientX-drag.x,dy=e.clientY-drag.y
  if(!moved&&Math.hypot(dx,dy)<4)return
  tween=null;moved=true;turn-=dx*.006;tilt=clamp(tilt+dy*.005,.09,1.42);drag.x=e.clientX;drag.y=e.clientY
 }
 canvas.onpointerup=e=>{
  if(!drag||drag.id!==e.pointerId)return
  drag=null;if(moved)return
  const ray=new T.Raycaster();ray.setFromCamera({x:e.clientX/width*2-1,y:1-e.clientY/height*2},camera)
  for(const hit of ray.intersectObjects(scene.children,true)){
   const {x,y,z}=hit.point
   if(y<1.4||Math.abs(x)>32||Math.abs(z)>22)continue
   pick(x<-10?(z>0?1:2):z<0?4:x<10?3:5);break
  }
 }
 canvas.onpointercancel=()=>drag=null
 window.addEventListener('resize',()=>{if(visible)size()})
 window.addEventListener('keydown',e=>{
  if(!visible||document.querySelector('dialog[open]')||e.target.tagName==='INPUT')return
  if(e.key==='Escape'){if(index)pick(0);else enter()}
  if(e.key==='ArrowRight')pick((index+1)%6)
  if(e.key==='ArrowLeft')pick((index+5)%6)
 })
 canvas.addEventListener('webglcontextlost',()=>{if(visible)enter(false);fail()})
 open()
})()
