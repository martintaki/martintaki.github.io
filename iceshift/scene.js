// Orthographic projection of a miniature district. Dimensions are illustrative.
function drawCity(canvas,t,fill,site,time,active){
 const ctx=canvas.getContext('2d'),c=ctx,pi=Math.PI
 const w=Math.min(2200,Math.round(canvas.clientWidth*(devicePixelRatio||1)))
 if(canvas.width!==w){canvas.width=w;canvas.height=Math.round(w*510/900)}
 c.setTransform(w/900,0,0,w/900,0,0);c.clearRect(0,0,900,510)
 const P=(x,y,z=0)=>[450+2*(x-y),106+.88*(x+y)-z]
 const day=t.solar/100
 let seed=39
 function rand(){seed=seed*16807%2147483647;return seed/2147483647}
 function line(points,stroke,width=1,fill){
  c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y))
  if(fill){c.closePath();c.fillStyle=fill;c.fill()}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
 }
 const poly=(pts,color,stroke,width)=>line(pts.map(q=>P(...q)),stroke,width,color)
 function dot(x,y,r,color,ratio=1){
  c.beginPath();c.ellipse(x,y,r,r*ratio,0,0,2*pi);c.fillStyle=color;c.fill()
 }
 function glow(x,y,r,col){
  const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'transparent');dot(x,y,r,g)
 }
 function grad(x,y,u,v,a,b){let g=c.createLinearGradient(x,y,u,v);g.addColorStop(0,a);g.addColorStop(1,b);return g}
 function box(x,y,a,b,h,z=0,roof='#6293ad',left='#234769',right='#142b49',edge='#81cbed66'){
  const X=x+a,Y=y+b,H=z+h
  poly([[x,Y,z],[X,Y,z],[X,Y,H],[x,Y,H]],left,edge,.7)
  poly([[X,y,z],[X,Y,z],[X,Y,H],[X,y,H]],right,edge,.7)
  poly([[x,y,H],[X,y,H],[X,Y,H],[x,Y,H]],roof,edge,.8)
 }
 glow(455,210,370,'rgba(26,137,211,'+(.22+.26*day)+')')
 for(let i=-280;i<490;i+=16)for(let j=0;j<2;j++)line((j?[[i,-300],[i,500]]:[[-300,i],[500,i]]).map(p=>P(...p,-30)),'#4286ad1a',.8)
 for(let i=0;i<450;i++){let x=rand()*900,y=rand()*480;line([[x,y],[x+rand()*9,y]],'#66c5fa24',.8)}
 box(0,0,200,200,24,-26,'#163651','#0d253c','#081b33')
 box(0,0,200,200,2,-3,'#113355','#1c779c','#18547d')
 box(0,0,200,200,5,-1,day>.35?'#294a62':'#19324b','#315773','#18364d')
 for(const [x,y,a,b] of [[4,4,79,78],[91,4,105,78],[4,91,79,105],[91,91,105,105]])box(x,y,a,b,2,4,'#395b6e','#254760','#294657')
 for(let i=2;i<199;i+=7)for(let j=0;j<2;j++)line((j?[[87,i],[87,i+3]]:[[i,86],[i+3,86]]).map(p=>P(...p,4.2)),'#bcdcef99',1)
 function tower(x,y,a,b,h){
  let [u,v]=P(x,y,h)
  box(x,y,a,b,h,6,day>.4?'#a6c6da':'#6394ae',grad(u,v,u,v+h,'#5481a6','#173452'),grad(u,v,u,v+h,'#265276','#0b213c'))
  for(let j=0;j<2;j++){
   let len=j?b:a,face=(i,z)=>j?P(x+a,y+i,z):P(x+i,y+b,z)
   for(let z=11;z<h+4;z+=6){
    line([face(.4,z),face(len-.4,z)],'#09223ccc',3.9)
    for(let i=1;i<len-1;i+=2.8){
     const lit=rand()<.52-day*.29
     line([face(i,z),face(i+1.6,z)],lit?(rand()<.45?'#ffe3a4':'#b1ebff'):'#467492',2.6)
    }
   }
   for(let i=0;i<=len;i+=len/4)line([face(i,6),face(i,h+6)],'#bdecff80',1.1)
   line([face(0,h+4),face(len,h+4)],'#b5edff',1.6)
  }
  box(x+a*.2,y+b*.2,a*.6,b*.6,5,6+h)
  if(h>110){line([P(x+a/2,y+b/2,h+10),P(x+a/2,y+b/2,h+32)],'#b8d9ed',1.6);dot(...P(x+a/2,y+b/2,h+32),1.7,'#ff9b7a')}
 }
 function plant(x,y,a,b,h){
  box(x,y,a,b,h,6,'#96b5c6','#537891','#244461')
  for(let i=2;i<a-1;i+=4)line([P(x+i,y+b,8),P(x+i,y+b,h+4)],'#193855',3)
  for(let i=2;i<b-1;i+=3)line([P(x+a,y+i,9),P(x+a,y+i,h+3)],'#71bcd2',1.5)
  for(let i=0;i<3;i++)for(let j=0;j<2;j++){
   const [u,v]=P(x+a*(i+.5)/3,y+b*(j+.5)/2,h+7)
   dot(u,v,14,'#d1e6ec',.44);dot(u,v,12,'#183750',.44)
   for(let k=0;k<6;k++){let r=k*pi/3+time*.002;line([[u,v],[u+10*Math.cos(r),v+4*Math.sin(r)]],'#7a9cb1',2)}
  }
 }
 function palm(x,y){
  let [u,v]=P(x,y,6);line([[u,v],[u+1,v-13]],'#9f927a',2)
  for(let j=-3;j<=3;j++)line([[u+1,v-12],[u+j*2,v-18+Math.abs(j)],[u+j*3.4,v-16+Math.abs(j)*1.6]],j%2?'#47ba9c':'#2c8a7b',2.3)
 }
 function flow(points,col,speed){
  const pts=points.map(q=>P(...q,7))
  line(pts,'#092437',7);line(pts,col,2.5)
  if(!speed)return
  for(let i=1;i<pts.length;i++){
   let [x,y]=pts[i-1],[u,v]=pts[i],n=Math.ceil(Math.hypot(x-u,y-v)/27)
   for(let j=0;j<n;j++){
    let f=(j+(time*.00065*speed%1+1)%1)/n,X=x+(u-x)*f,Y=y+(v-y)*f
    glow(X,Y,9,col);dot(X,Y,2.3,'#fff')
   }
  }
 }
 flow([[43,112],[43,60]],'#ffc36e',day*2)
 flow([[75,52],[144,52],[144,74]],'#56e6f9',t.demand/70)
 flow([[67,68],[67,103],[119,103],[119,141]],active?'#4cecff':'#46667e',t.d/40)
 for(let i=0;i<7;i++)palm(9+i*10,10)
 plant(16,26,58,43,30)
 if(site!==1){
  for(let q of [[99,13,19,17,76],[124,8,22,20,155],[152,10,17,20,113],[176,10,14,20,69],[98,40,17,23,52],[122,38,19,20,97],[149,39,21,24,79],[177,42,15,20,45]])tower(...q)
 }else{plant(98,11,90,30,39);plant(98,47,90,30,40)}
 for(let i=0;i<9;i++)palm(99+i*11,77)
 for(let row=0;row<5;row++)for(let col=0;col<4;col++){
  let x=9+col*18,y=97+row*19
  const cell=(i,j)=>[x+i*16,y+j*14,17-j*9]
  poly([cell(0,0),cell(1,0),cell(1,1),cell(0,1)],day>.3?'#114a97':'#163563','#89c6fc',1.3)
  for(let i=1;i<5;i++)polyLine([cell(i/5,0),cell(i/5,1)])
  for(let j=1;j<4;j++)polyLine([cell(0,j/4),cell(1,j/4)])
  function polyLine(q){line(q.map(p=>P(...p)),'#8fbde788',.7)}
 }
 if(day)glow(251,264,100,'rgba(255,190,85,'+day*.23+')')
 for(let i=0;i<6;i++)palm(188,100+i*16)
 plant(158,109,25,48,19)
 const [x,y]=P(130,148,9),r=80,H=94
 function cylinder(base,h,body,top){
  c.beginPath();c.ellipse(x,base,r,32,0,0,pi);c.lineTo(x-r,base-h);c.ellipse(x,base-h,r,32,0,pi,0,true);c.closePath();c.fillStyle=body;c.fill();c.strokeStyle='#92ebff';c.lineWidth=1.2;c.stroke()
  dot(x,base-h,r,top,.4);c.stroke()
 }
 cylinder(y+5,7,'#294866','#6e9db6')
 cylinder(y,H,'#12629866','#65e6ff22')
 if(fill>0){
  glow(x,y-H*.45,145,'#00cfff88')
  cylinder(y,H*fill,grad(x-r,y,x+r,y,'#138ec8','#93f4ff'),'#c2faff')
  for(let i=0;i<90;i++){let u=rand()*2-1,v=rand();dot(x+u*76,y+31*Math.sqrt(1-u*u)-v*H*fill,rand()*2,'#e3ffff99')}
 }
 for(let i=-3;i<=3;i++){let u=i/3,v=y+32*Math.sqrt(1-u*u);line([[x+r*u,v],[x+r*u,v-H]],'#ddffff77',2)}
 dot(x,y-H,r,'#b2f7ff33',.4);c.strokeStyle='#e5ffff';c.lineWidth=3;c.stroke()
 for(let i=0;i<3;i++){c.beginPath();c.ellipse(x,y-6-i*40,r,32,0,0,pi);c.strokeStyle='#ddffff88';c.lineWidth=1.5;c.stroke()}
 function label(u,v,name,col,dx,dy){
  const X=u+dx,Y=v+dy;c.font='600 14px system-ui';const a=c.measureText(name).width+30
  line([[u,v],[X,Y],[X+(dx>0?12:-12),Y]],col,1);dot(u,v,3,col)
  c.fillStyle='#071826ef';c.beginPath();c.roundRect(dx>0?X:X-a,Y-15,a,30,8);c.fill();c.strokeStyle=col+'77';c.stroke()
  c.fillStyle=col;c.textAlign='center';c.fillText(name,X+(dx>0?1:-1)*a/2,Y+5)
 }
 label(390,149,'Chiller plant','#c9dfea',-52,-66)
 label(214,258,'Solar farm','#ffd28b',-45,-56)
 label(727,187,site===1?'AI cluster':site===2?'Mixed district':'City district','#c9dfea',30,-85)
 label(x+47,y-32,'Ice battery  ·  '+Math.round(fill*100)+'%','#71f2ff',93,62)
}
