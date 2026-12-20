// A schematic coastal district. World units describe the illustration, not engineering dimensions.
function district(T,scene){
 const V=(...a)=>new T.Vector3(...a),tau=Math.PI*2
 let seed=728
 const random=()=>((seed=seed*16807%2147483647)/2147483647)
 const uniforms={now:{value:0},daylight:{value:.5},sun:{value:V(0,.1,-1)},horizon:{value:new T.Color()},zenith:{value:new T.Color()}}
 const atmos=`
 uniform vec3 horizon,zenith,sun;
 uniform float now,daylight;
 varying vec3 wp;
 vec3 air(vec3 d){
 float s=max(0.,dot(d,sun));
 vec3 sky=mix(horizon,zenith,1.-exp(-max(0.,d.y)*3.6));
 sky+=vec3(1.,.43,.12)*(.26*pow(s,13.)+.62*pow(s,180.));
 sky+=vec3(1.,.87,.58)*smoothstep(.9991,.9994,s);
 return sky;
 }`
 function surface(geo,fragment){
  const m=new T.ShaderMaterial({side:T.DoubleSide,uniforms,vertexShader:'varying vec3 wp;void main(){vec4 p=modelMatrix*vec4(position,1.);wp=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',fragmentShader:atmos+'\nvoid main(){vec3 d=normalize(wp-cameraPosition);'+fragment+'\n#include <colorspace_fragment>\n}'})
  const mesh=new T.Mesh(geo,m);scene.add(mesh);return mesh
 }
 surface(new T.SphereGeometry(1300,48,28),'gl_FragColor=vec4(air(d),1.);')
 const water=surface(new T.PlaneGeometry(1600,1600),`
 vec2 p=wp.xz;float t=now;
 float n=(1.-smoothstep(70.,195.,length(p)))*(sin(p.y*3.6+sin(p.x*.91+t)+t*1.35)+sin(p.y*7.1+p.x*.5-t*2.)+sin(p.x*2.2+p.y*12.+t))*0.017;
 vec3 N=normalize(vec3(.02*sin(p.y*4.+p.x+t),1.,n));
 vec3 r=reflect(d,N);
 vec3 col=mix(vec3(.003,.026,.053),vec3(.011,.18,.23),daylight*.6);
 col=mix(col,air(r),.09+.78*pow(1.-abs(d.y),4.));
 col+=vec3(1.,.57,.26)*pow(max(0.,dot(r,sun)),380.)*.68;
 float shore=length(max(abs(p)-vec2(33.,23.),0.));
 col+=vec3(.01,.17,.2)*exp(-shore*.28)*(.74+5.*n);
 col+=vec3(.13,.27,.32)*max(0.,n)*.63;
 gl_FragColor=vec4(col,1.);`)
 water.rotation.x=-Math.PI/2
 const key=new T.DirectionalLight(0xffe0b1,2),ambient=new T.HemisphereLight(0xe1f4ff,0x7298bc,1.55)
 key.castShadow=true;key.shadow.mapSize.set(2048,2048)
 Object.assign(key.shadow.camera,{left:-48,right:48,bottom:-48,top:48,near:.1,far:145});key.shadow.camera.updateProjectionMatrix()
 key.shadow.bias=-.00035;key.shadow.normalBias=.026
 scene.add(key,ambient);scene.fog=new T.FogExp2(0x678899,.0048)
 const cube=new T.BoxGeometry(),round=new T.CylinderGeometry(1,1,1,40),ball=new T.SphereGeometry(1,8,6)
 const mats={},batches=new Map(),tmp=new T.Object3D()
 function mat(c){
  if(typeof c==='object')return c
  return mats[c]||=c[0]==='!'?new T.MeshBasicMaterial({color:c.slice(1)}):new T.MeshStandardMaterial({color:c,roughness:.56,metalness:.12})
 }
 const warm=mat('!#ffde99'),blue=mat('!#56e8ff'),steel='#7195a9',navy='#102637',white='#c6d6dc'
 function shape(g,c,x,y,z,w,h,l,ry=0,rx=0,rz=0){
  const m=mat(c);if(!batches.has(g))batches.set(g,new Map())
  const batch=batches.get(g);if(!batch.has(m))batch.set(m,[])
  tmp.position.set(x,y,z);tmp.scale.set(w,h,l);tmp.rotation.set(rx,ry,rz,'YXZ');tmp.updateMatrix()
  batch.get(m).push(tmp.matrix.clone())
 }
 const box=(x,y,z,w,h,l,c,...angles)=>shape(cube,c,x,y,z,w,h,l,...angles)
 const cyl=(x,y,z,r,h,c)=>shape(round,c,x,y,z,r,h,r)
 const dyn=(geo,c,x,y,z)=>{const mesh=new T.Mesh(geo,mat(c));mesh.position.set(x,y,z);scene.add(mesh);return mesh}
 // Harbour and the skyline across the channel.
 const coast=new T.RingGeometry(114,250,110)
 shape(coast,'#455569',0,.74,0,1,1,1,0,-Math.PI/2)
 const quay=new T.CylinderGeometry(114,114,1.5,110,1,true)
 shape(quay,new T.MeshBasicMaterial({color:0x405764,side:T.DoubleSide}),0,0,0,1,1,1)
 for(let i=0;i<320;i++){
  const a=i*tau/320
  box(114*Math.cos(a),.86,114*Math.sin(a),.34,.21,.34,warm)
 }
 for(let i=0;i<245;i++){
  const a=random()*tau,r=126+random()*100,x=r*Math.cos(a),z=r*Math.sin(a),h=3+random()**3*33
  box(x,h/2-1,z,4+random()*6,h,6,'#334f6a')
  if(i%4===0)box(x,h-1,z,3,.22,3,warm)
  if(i%2===0&&h>10)for(let y=4;y<h-2;y+=3.8)box(x,y,z,5,.14,6.15,'#91a9b9')
 }
 box(0,.15,0,67,1.6,47,'#304759');box(0,1,0,66.8,.2,46.8,'#87aabc')
 box(0,1.13,0,64,.12,44,'#22313e')
 for(const z of [-23.5,23.5]){box(0,.82,z,66,.09,.09,blue);for(let x=-32;x<33;x+=2)box(x,.42,z,.28,.93,.25,navy)}
 for(const x of [-33.5,33.5])box(x,.83,0,.1,.09,46,blue)
 for(const x of [-21,0,21])for(const z of [-11,11]){
  box(x,1.25,z,18.4,.28,18.4,'#738d98');box(x,1.42,z,17.8,.1,17.8,'#466770')
 }
 for(let x=-31;x<32;x+=1.8)box(x,1.2,0,.9,.02,.09,white)
 for(const x of [-10.5,10.5])for(let z=-21;z<22;z+=1.8)box(x,1.2,z,.08,.02,.75,white)
 function palm(x,z){
  const h=1.5+random()*.9
  cyl(x,1.3+h/2,z,.085,h,'#735447')
  for(let i=0;i<7;i++){
   const a=tau*i/7
   shape(ball,i%2?'#268678':'#3ca180',x+.51*Math.sin(a),1.22+h,z+.51*Math.cos(a),.21,.1,.78,a,.24+random()*.4)
  }
 }
 for(let i=-30;i<=30;i+=3){
  palm(i,21.25);palm(i,-21.25)
  for(const z of [-1.65,1.65]){cyl(i,2.05,z,.037,1.62,navy);cyl(i,2.9,z,.13,.14,warm)}
 }
 for(let i=-18;i<19;i+=3){palm(31.4,i);palm(-31.4,i)}
 // Procedural glazed façades with individually lit rooms and roof machinery.
 function tower(x,z,w,h,l){
  box(x,1.5+h/2,z,w,h,l,'#20485f')
  for(let y=2.2;y<h+1.4;y+=1.12){
   box(x,y,z,w+.13,.09,l+.13,steel)
   for(let side of [-1,1]){
    for(let a=-w/2+.41;a<w/2-.24;a+=.82)box(x+a,y-.4,z+side*(l/2+.025),.61,.48,.045,random()<.22?warm:'#437895')
    for(let a=-l/2+.43;a<l/2-.24;a+=.85)box(x+side*(w/2+.025),y-.42,z+a,.045,.5,.64,random()<.18?warm:'#376682')
   }
  }
  for(const a of [-1,1])for(const b of [-1,1])box(x+a*w/2,1.5+h/2,z+b*l/2,.15,h,.15,white)
  box(x,h+1.54,z,w+.15,.16,l+.15,blue);box(x,h+1.92,z,w*.75,.65,l*.7,steel)
  if(h>17){cyl(x,h+3,z,.055,3,white);cyl(x,h+4.51,z,.12,.17,'!#ff704d')}
 }
 for(const a of [[-5,-14,5,13,5],[2,-15,5,22,6],[7,-7,4,10,5],[-3,-6,6,7,4],[15,-14,5,18,6],[22,-15,5,24,5],[27,-8,4,13,5],[16,-6,6,8,4]])tower(...a)
 // A PV cell grid, tilted panel rows and support rails.
 for(let j=0;j<6;j++)for(let i=0;i<5;i++){
  const x=-27.6+i*3.3,z=4.65+j*2.55
  box(x,1.99,z,.15,1.15,1,steel)
  box(x,2.57,z,3.2,.14,2.3,white,0,.27)
  box(x,2.66,z,3.1,.05,2.19,'#103776',0,.27)
  for(let k=-3;k<=3;k++)box(x+k*.45,2.7,z,.018,.015,2.18,steel,0,.27)
  for(let k=-2;k<=2;k++)box(x,2.71-.27*k*.43,z+k*.43,3.09,.012,.021,steel)
 }
 // Chillers with moving fan rotors and paired headers.
 const fans=[]
 for(let j=0;j<2;j++)for(let i=0;i<3;i++){
  let x=-26+i*5,z=-14+j*7
  box(x,3.4,z,4.45,4,6,white);box(x,3.42,z,4.51,3.48,6.04,navy)
  for(let k=0;k<12;k++)box(x,1.9+k*.27,z,4.55,.07,6.09,steel)
  cyl(x,5.5,z,2.05,.32,steel);cyl(x,5.69,z,1.85,.11,navy)
  const fan=new T.Group();fan.position.set(x,5.8,z);scene.add(fan);fans.push(fan)
  for(let n=0;n<3;n++){let b=new T.Mesh(cube,mat(steel));b.scale.set(3.36,.08,.31);b.rotation.y=n*Math.PI/3;fan.add(b)}
  cyl(x,5.89,z,.4,.22,white)
 }
 // Transparent storage cutaway, vertical coil bundle, insulating shell and ice core.
 const cx=0,cz=10
 cyl(cx,1.8,cz,7,.68,steel);cyl(cx,2.25,cz,6.5,.35,navy)
 const glass=new T.MeshPhongMaterial({color:0x79e5ff,transparent:true,opacity:.17,depthWrite:false,side:T.DoubleSide,shininess:75})
 dyn(new T.CylinderGeometry(6.18,6.18,9.4,80,1,true),glass,0,7.1,cz)
 const core=dyn(new T.CylinderGeometry(5.86,5.86,1,80),new T.MeshPhongMaterial({color:0x86eeff,emissive:0x127e9c,shininess:55,transparent:true,opacity:.89}),0,3,cz)
 const rings=new T.TorusGeometry(6.21,.115,8,80)
 for(let i=0;i<5;i++)shape(rings,i===0||i===4?blue:white,0,2.44+i*2.34,cz,1,1,1,0,Math.PI/2)
 for(let n=0;n<24;n++){const a=tau*n/24
  cyl(6.17*Math.sin(a),7.15,cz+6.17*Math.cos(a),.067,9.46,steel)
  cyl(5.36*Math.sin(a),6.83,cz+5.36*Math.cos(a),.12,8.9,blue)
 }
 const coil=[]
 for(let i=0;i<=360;i++){let a=i*tau/45;coil.push(V(4.8*Math.cos(a),2.6+i/41,cz+4.8*Math.sin(a)))}
 dyn(new T.TubeGeometry(new T.CatmullRomCurve3(coil),360,.14,6,false),white,0,0,0)
 // Open server hall, LED strips, raised floor, rear heat exchangers.
 box(21,1.75,11,16,.6,15,navy);box(21,4.43,4,16,5,.42,steel)
 for(let i=0;i<7;i++)for(let j=0;j<3;j++){
  let x=14.7+i*2.1,z=6.4+j*4.8
  box(x,4.12,z,1.82,4.2,2.2,'#081726');box(x,6.28,z,1.86,.1,2.25,steel)
  for(let k=0;k<13;k++){
   box(x,2.31+k*.29,z+1.11,1.6,.18,.04,'#305069')
   box(x+.5,2.31+k*.29,z+1.16,.21,.075,.04,random()<.78?blue:warm)
  }
 }
 for(const x of [13,29])for(const z of [4,18.5])box(x,4.63,z,.19,5.23,.19,white)
 for(const x of [13,29])box(x,7.27,11.25,.23,.21,14.8,blue)
 const lid=dyn(cube,steel,21,7.43,11.25);lid.scale.set(16.4,.32,14.9)
 // Glowing arrows distinguish electricity and thermal flows.
 const flows=[]
 function route(coords,color,kind){
  const curve=new T.CurvePath()
  for(let j=1;j<coords.length;j++)curve.add(new T.LineCurve3(V(...coords[j-1]),V(...coords[j])))
  
  for(let j=1;j<coords.length;j++){
   let a=V(...coords[j-1]),b=V(...coords[j]),mid=a.clone().lerp(b,.5)
   const pipe=dyn(new T.CylinderGeometry(.22,.22,a.distanceTo(b),8),color,...mid.toArray())
   pipe.quaternion.setFromUnitVectors(V(0,1,0),b.sub(a).normalize())
  }
  let sparks=new T.InstancedMesh(ball,mat('!#ffffff'),Math.ceil(curve.getLength()/3));scene.add(sparks)
  flows.push({curve,sparks,kind})
 }
 route([[-21,2.15,4],[-21,2.15,-5]],warm,'solar')
 route([[-13,2.4,-6],[-8,2.4,-6],[-8,2.4,10],[-5,2.4,10]],blue,'ice')
 route([[-14,2,-3.25],[10.5,2,-3.25],[10.5,2,13],[14,2,13]],blue,'district')
 route([[5,2.4,10],[10.5,2.4,10],[10.5,2.4,-5],[15,2.4,-5]],blue,'melt')
 // Small vessels and moving traffic provide scale during the approach.
 const boats=[]
 for(let i=0;i<4;i++){
  const g=new T.Group();scene.add(g);boats.push(g)
  for(const [y,w,h,l,c] of [[.35,4.9,.66,1.5,white],[.92,2.7,.53,1.32,navy],[1.25,2.96,.13,1.48,white],[1.68,.07,.8,.07,steel]]){
   const m=new T.Mesh(cube,mat(c));m.scale.set(w,h,l);m.position.y=y;g.add(m)
  }
 }
 const cars=Array.from({length:8},(_,i)=>{let m=dyn(cube,i%3?white:warm,0,1.48,0);m.scale.set(1.13,.44,.54);return m})
 for(const [geometry,groups] of batches)for(const [material,matrices] of groups){
  const mesh=new T.InstancedMesh(geometry,material,matrices.length)
  matrices.forEach((a,i)=>mesh.setMatrixAt(i,a))
  mesh.receiveShadow=!material.isMeshBasicMaterial
  mesh.castShadow=mesh.receiveShadow&&matrices.length<850
  scene.add(mesh)
 }
 const palette={};const color=c=>palette[c]||=new T.Color(c)
 return function update(time,h,t,fill,cut){
  const day=Math.max(0,Math.sin((h-6)*Math.PI/13)),a=Math.max(0,Math.min(1,day*1.7))
  const sunset=Math.max(0,1-Math.min(Math.abs(h-18.45),Math.abs(h-6.5))/2.5)
  uniforms.daylight.value=a;uniforms.now.value=time
  uniforms.sun.value.set(.39,Math.sin((h-6)*Math.PI/13)*.75,-1).normalize()
  uniforms.horizon.value.copy(color('#254365')).lerp(color('#bce9ff'),a).lerp(color('#ffb67e'),sunset)
  uniforms.zenith.value.copy(color('#030a21')).lerp(color('#23699b'),a)
  scene.fog.color.copy(uniforms.horizon.value);scene.fog.density=.0057
  key.position.set(26,31+a*40,-52);key.intensity=.38+2*a;ambient.intensity=.77+a*1.26
  warm.color.copy(color('#ffc77e')).lerp(color('#e1cfaf'),a)
  core.scale.y=Math.max(.001,fill*9.2);core.position.y=2.42+core.scale.y/2;core.visible=fill>.001
  fans.forEach(f=>f.rotation.y=time*(2+Math.max(0,t.demand+t.d)*.036))
  lid.scale.z=Math.max(.01,14.9*(1-cut));lid.position.z=3.8+lid.scale.z/2
  for(const {curve,sparks,kind} of flows){
   const rate=kind==='solar'?t.solar/90:kind==='ice'?t.d/60:kind==='melt'?Math.max(0,-t.d/80):Math.max(0,t.demand+Math.min(0,t.d))/100
   sparks.visible=!!rate;if(!rate)continue
   for(let j=0;j<sparks.count;j++){
    const point=curve.getPoint((1+(time*rate*5/curve.getLength())%1+j/sparks.count)%1)
    tmp.position.copy(point);tmp.scale.setScalar(.315);tmp.rotation.set(0,0,0);tmp.updateMatrix();sparks.setMatrixAt(j,tmp.matrix)
   }
   sparks.frustumCulled=false;sparks.instanceMatrix.needsUpdate=true
  }
  cars.forEach((m,i)=>{let dir=i%2?1:-1;m.position.set(dir*((i*9+time*2.6)%64-32),1.49,dir*.66)})
  boats.forEach((b,i)=>{b.position.set(((time*1.25+i*33)%135)-67,.06*Math.sin(time+i),29+i*7);b.rotation.z=Math.sin(time+i)*.025})
 }
}
