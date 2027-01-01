'use strict';
const W=420,TAU=Math.PI*2;
let H,stage,art,road,pad,ui,bg,ctx,surface;
const rad={U:0,R:Math.PI/2,L:-Math.PI/2,D:Math.PI};
function clamp(n,a=0,b=1){return Math.max(a,Math.min(n,b))}
function lerp(a,b,t){return a+(b-a)*t}
const ease=t=>1-(1-t)**3;
function buffer(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
function G(x,y,X,Y,...colors){
 const g=ctx.createLinearGradient(x,y,X,Y);colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));return g
}
const V=(y,h,...a)=>G(0,y,0,y+h,...a);
const J=(x,w,...a)=>G(x,0,x+w,0,...a);
function shine(x,y,r,inner,outer){const g=ctx.createRadialGradient(x,y,.2,x,y,r);g.addColorStop(0,inner);g.addColorStop(1,outer);return g}
function fill(c){ctx.fillStyle=c;ctx.fill()}
function stroke(c,w=1){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke()}
function R(x,y,w,h,r,c,st,l){
 ctx.beginPath();
 if(ctx.roundRect)ctx.roundRect(x,y,w,h,r);
 else{
  r=Math.min(r,w/2,h/2);
  ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);
  ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath()
 }
 if(c)fill(c);if(st)stroke(st,l)
}
function O(x,y,r,c,st,l,h=r){ctx.beginPath();ctx.ellipse(x,y,r,h,0,0,TAU);if(c)fill(c);if(st)stroke(st,l)}
function P(points,c,st,l,close=true){
 ctx.beginPath();ctx.moveTo(points[0],points[1]);for(let i=2;i<points.length;i+=2)ctx.lineTo(points[i],points[i+1]);if(close)ctx.closePath();
 if(c)fill(c);if(st)stroke(st,l)
}
function path(d,c,st,w=1){
 const p=new Path2D(d);if(c){ctx.fillStyle=c;ctx.fill(p)}if(st){ctx.strokeStyle=st;ctx.lineWidth=w;ctx.stroke(p)}
}
function line(x,y,a,b,c,l){P([x,y,a,b],null,c,l,false)}
function shadow(c,blur=0,y=0,x=0){let m=ctx.getTransform(),s=Math.hypot(m.a,m.b);ctx.shadowColor=c||'transparent';ctx.shadowOffsetX=s*x;ctx.shadowOffsetY=s*y;ctx.shadowBlur=s*blur}
function label(t,x,y,sz,c='#fff',st='#203350',sw=3,align='center'){
 ctx.font=sz+'px Round,Arial,sans-serif';ctx.textAlign=align;ctx.textBaseline='middle';ctx.lineJoin='round';
 if(st){ctx.strokeStyle=st;ctx.lineWidth=sw;ctx.strokeText(t,x,y)}
 ctx.fillStyle=c;ctx.fillText(t,x,y)
}
function star(x,y,r,c,n=5,a=.53){
 const p=[];for(let i=0;i<n*2;i++){let t=i*Math.PI/n-Math.PI*.5,k=r*(i%2?a:1);p.push(x+Math.cos(t)*k,y+Math.sin(t)*k)}P(p,c)
}
function spark(x,y,r,c){star(x,y,r,c,4,.29)}
function clipR(...args){R(...args);ctx.clip()}
function withXY(x,y,rot,fn){ctx.save();ctx.translate(x,y);if(rot)ctx.rotate(rot);fn();ctx.restore()}
const bodyColors=[
 [],
 ['#7b1031','#c91034','#f31c35','#ff414a','#ff8f79','#9a1831'],
 ['#ad430e','#e26c09','#ff9f06','#ffbf14','#ffe05a','#b55b13'],
 ['#101476','#1e30a5','#254dea','#4073ff','#80c4ff','#192583'],
 ['#006b80','#029ba9','#00caca','#1ee8e7','#98fcff','#026a84'],
 ['#a51e66','#cd3189','#f448a0','#ff79bd','#ffb9d7','#9b2568'],
 ['#946949','#c99b67','#ffdb9f','#fff3d9','#fffffc','#ad7755']
];
const sprites=new Map();
function carSprite(c,long,arrow){
 let key=c+'-'+long+'-'+arrow;if(sprites.has(key))return sprites.get(key);
 const old=ctx,sp=buffer(52*4,(long?116:84)*4);
 ctx=sp.getContext('2d');ctx.scale(4,4);ctx.translate(26,sp.height/8);ctx.lineJoin='round';ctx.lineCap='round';
 const [deep,dark,mid,paint,high,edge]=bodyColors[c],h=long?102:70,y=-h/2;
 // Wheels, flared fenders and a layered enamel shell.
 for(let s of [-1,1]){
  for(let q of [y+13,-y-13]){R(s*18-2.4,q-5.6,4.8,11.2,2,'#22283b');R(s*19.5-.65,q-3,1.3,6,1,'#515368')}
  R(s*20-2.35,y+17,4.7,5.4,1.7,dark,deep,.5);
  R(s*20-2.1,y+17.4,4.2,3.3,1.45,high)
 }
 R(-19,y+1,38,h,9,deep,deep,1.4);
 R(-18.9,y-.25,37.8,h-.9,8.5,J(-19,38,dark,paint,mid,mid,dark),edge,.7);
 R(-17.6,y+.2,35.2,h-3.1,8,V(y,h,high,paint,mid,mid),paint,.8);
 R(-14,y+1.2,28,h-6.3,6,V(y,h,paint,mid,paint,high));
 R(-12,y+1.5,24,1.5,1,'#ffffff85');
 R(-8,y+1.65,16,1.35,.7,deep);
 for(let s of [-1,1]){
  withXY(s*12,y+3.25,s*.24,()=>{R(-3.5,-1.55,7,3.1,1.3,'#fff8cf','#fff',.5);R(-2.8,-1.5,5.5,.85,1,'#fff')});
  R(s*12-3,-y-5.4,6,3.25,1.35,'#98102d');
  R(s*12-2.5,-y-5.4,5,1.85,.8,'#ff6047');
  R(s*12-1.5,-y-5.25,2,1.5,.45,'#fff9bc');
 }
 R(-5.4,-y-4.2,10.8,2.5,1.1,deep);R(-4,-y-4.1,8,1.45,.55,'#fffcda');
 const y1=y+8.5, y2=-y-8;
 const glass=V(y1,11,'#182644','#263a5e','#4585a3');
 path('M-15 '+(y1+4)+' q0 -4 5 -4.2 q11 -1.7 20 0 q5 .1 5 4.2 l-2.6 9 h-24.8Z',glass,deep,1);
 path('M-13.5 '+(y1+5)+' q-.5 -3.6 4 -3.7 l15 -.75 l-12 2.7 q-5 .4 -6 5Z','#83d6f889');
 path('M-13.3 '+(y2-10)+' H13.3 L15 '+(y2-3)+' Q14 '+(y2+.3)+' 9 '+y2+' H-9 Q-14 '+(y2+.3)+' -15 '+(y2-3)+'Z',V(y2-9,9,'#183147','#295075','#162340'),deep,1);
 R(-10.5,y2-2.6,17,1.25,.6,'#6195b5');
 for(let k of [1,-1]){
  let x=k>0?13:-17, m=long?5:3, step=(h-29)/m;
  for(let i=0;i<m;i++){
   R(x,y+15+i*step,4,step-1.45,1.5,'#1d2842',edge,.45);
   R(x+1.35,y+16+i*step,1.4,step-4,1,'#537fa4')
  }
  R(k*18-.5,y+9,1,h-20,.5,'#ffffff60')
 }
 const a=y+17,b=-y-15.5;
 shadow(deep+'aa',1.1,1.3);R(-14.3,a,28.6,b-a,5.2,paint,dark,.75);shadow();
 R(-13.65,a+.1,27.3,b-a-1.25,5,J(-14,28,high,paint,paint,paint,mid));
 R(-11.9,a+1,22.5,2.1,1.05,'#ffffff60');R(-13.35,a+4,1.15,b-a-10,.6,'#ffffff40');
 R(-11.7,b-3,23.4,1.2,.6,mid);
 if(long)for(let s of [-1,1])for(let v=0;v<3;v++)R(-7.5,s*22+v*1.8,15,1.1,.6,edge+'44');
 if(arrow){
  const d='M-4 13 V1 H-9.2 Q-12 1 -10.4 -1.3 L-1.75 -12.1 Q0 -14 1.75 -12.1 L10.4 -1.3 Q12 1 9.2 1 H4 V13 Q4 14.3 2.3 14.3 H-2.3 Q-4 14.3 -4 13 Z';
  ctx.translate(0,.6);shadow(deep+'a0',1,1);path(d,'white',edge,2.5);shadow();path(d,'#fffefd')
 }
 ctx=old;sprites.set(key,sp);return sp
}
function drawCar(x,y,w,h,c,dir,long,arrow=true,alpha=1){
 let rot=typeof dir==='number'?dir:rad[dir],sp=carSprite(c,long,arrow);
 ctx.save();ctx.globalAlpha=alpha;ctx.translate(x,y);ctx.rotate(rot);
 const dw=w*52/38,dh=h*(long?116/102:84/70);
 shadow('#4b222c75',2.7,3.1,1.1);
 ctx.drawImage(sp,-dw/2,-dh/2,dw,dh);ctx.restore()
}
function bolt(x,y,r=2.4){
 O(x,y+.6,r+.65,'#fff6cf');O(x,y,r+.38,'#b97744');
 O(x,y,r,V(y-r,r*2,'#fffde4','#e69656'));line(x-r*.55,y+r*.55,x+r*.55,y-r*.55,'#af7049',.97)
}
function band(x,y,w,h){
 shadow('#80390a5e',1.5,1);
 R(x,y,w,h,3,J(x,w,'#cc620d','#ffb116','#ffcf36','#ffae11','#c96309'),'#c27218',.67);shadow();
 R(x+1.4,y+1.5,w-2.8,2.8,1.4,'#fffdb6c0')
}
function roundedDeck(y,height){
 const r=rng(787);
 shadow('#68371b68',8,6);
 R(7,y+6,W-14,height,38,'#ae582d','#873d27',1);shadow();
 R(6,y,W-12,height,35,V(y,height,'#ffeea1','#ffaf3a','#ffb13e','#ee8229'),'#ae5a22',1.6);
 R(9,y+1.5,W-18,height-5,31,V(y,height,'#fffad9','#ffdda3','#fabe75'),'#fff4b5',1.7);
 R(16,y+5,W-32,height-14,26,'#be653b');
 R(16,y+5,W-32,height-17,26,V(y,height,'#e3ad81','#ffe4b9','#ffdfb8','#f9c88e'));
 ctx.save();clipR(16,y+5,W-32,height-17,26);
 for(let i=0;i<4500;i++){
  const x=r()*W,a=y+r()*height;
  O(x,a,.24+r()*.82,r()<.45?'#db885632':'#fffff678',null,0,.2+r()*.48);
 }
 const Y=pad.y-6;
 ctx.lineWidth=1.2;ctx.setLineDash([4,4]);
 for(let i=1;i<COLS;i++)line(pad.x+pad.cw*i,Y,pad.x+pad.cw*i,Y+pad.ch*ROWS+9,'#bd75311f',.85);
 for(let i=1;i<ROWS;i++)line(pad.x-4,pad.y+pad.ch*i,W-pad.x+4,pad.y+pad.ch*i,'#bd75311c',.85);
 ctx.setLineDash([]);
 for(let i=0;i<29;i++){
  let a=r()*Math.PI*2, x=(r()<.5?25:395)+r()*6-3,y1=pad.y+r()*pad.h;
  withXY(x,y1,a,()=>{O(0,1,1.6,'#d29264',null,0,1.2);O(0,0,1.6,'#fae3b3',null,0,1.1)})
 }
 for(let j of [0,1]){
  ctx.save();if(j){ctx.translate(W,0);ctx.scale(-1,1)}
  for(let i=0;i<4;i++)R(10,pad.y+pad.h*i/4+7,5.5,pad.h/8,2.75,V(pad.y,100,'#fff6be','#fff5ce'));
  for(let i=-3;i<=3;i++){
   let x=210+50*i;
   withXY(x,y+33,0,()=>path('M-7 6L0 0L7 6',null,'#fffae774',2.8))
  }
  ctx.restore()
 }
 ctx.restore();
}
function street(){
 const y=road.y,h=road.h;
 // Individual ceramic curb tiles
 shadow('#82452859',4,5);R(0,y-5,W,h+13,12,'#b67353');shadow();
 R(0,y-7,W,h+13,11,V(y-8,h+16,'#fff7d8','#ffca78','#fff3ca'));
 for(let x=12;x<412;x+=24){
  line(x,y-6,x,y+2,'#cfa877',1.3);line(x,y+h-1,x,y+h+5,'#cfa877',1.3)
 }
 R(0,y,W,h,6,V(y,h,'#373c57','#5a637e','#69718a','#566079','#404460'));
 let r=rng(433);
 for(let i=0;i<1100;i++)O(2+416*r(),y+2+(h-4)*r(),.25+.55*r(),'#fffcf224');
 line(2,y+3,W-2,y+3,'#ffd668',2);line(2,y+h-3,W-2,y+h-3,'#ffd668',2);
 for(let i=0;i<19;i++)R(i*24-1,y+h/2-1.1,12,2.2,1,'#f6f6ffac');
}
function tray(){
 const {x,y,w,h}=art;
 shadow('#55302560',7,7);
 R(x-13,y-13,w+26,h+31,26,'#ae4724','#9f461c',2);shadow();
 R(x-14,y-14,w+28,h+30,26,V(y-15,h+32,'#fff4a6','#ffc555','#ed8b1f','#cf6516'),'#bc5723',1.5);
 R(x-12,y-13,w+24,h+25,24,V(y-14,h+26,'#fffce7','#fff3bd','#ffdf8a','#ffce6d'),'#fff7bd',1.5);
 R(x-6,y-6,w+12,h+13,19,'#fff7bf');
 R(x-6,y-7,w+12,h+12,18,'#ce772b');
 R(x-3,y-4,w+6,h+7,16,'#965028');
 R(x,y,w,h,14,V(y,h,'#f0a964','#ffda90','#ffe3a3'));
 for(let p of [-1,1]){
  band(210+p*w*.32-7,y-16,14,16);
  band(210+p*w*.32-7,y+h,14,18);
  for(let k of [0,1])bolt(p<0?x-6.4:x+w+6.4,y+(k?h-3:3),2.4)
 }
}
function baseLayer(){
 const old=ctx;bg=buffer(surface.width,surface.height);ctx=bg.getContext('2d');ctx.scale(stage.dpi,stage.dpi);ctx.lineCap=ctx.lineJoin='round';
 roundedDeck(road.y+road.h-46,H-road.y-road.h+32);
 street();tray();ctx=old
}
function slots(limit){
 const width=390/limit,y=road.y,h=road.h;
 for(let i=0;i<limit;i++){
  let x=15+i*width+3;
  R(x,y+9,width-6,h-18,9,'#33395770');ctx.setLineDash([5,4]);
  R(x,y+9,width-6,h-18,9,null,'#ffffff8c',1.5);ctx.setLineDash([])
 }
}
function coin(x,y,r){
 withXY(x,y,0,()=>{
  O(0,2,r,'#af5513','#864211',1);
  O(0,0,r,V(-r,r*2,'#fff69c','#ffcd08','#f68b06'),'#fff2a3',1.4);
  O(0,.2,r*.76,V(-r,r*2,'#9f4406','#e67e00','#fffbb3'));
  O(0,1.5,r*.685,V(-r,r*2,'#ffb900','#ffda26'));
  star(.5,1.8,r*.57,'#cf6908');star(0,0,r*.57,'#fffec3');
  spark(-r*.66,-r*.65,r*.23,'#fff')
 })
}
function button(x,y,r,p){
 shadow('#76372e50',3.4,4);
 O(x,y+2.7,r+.4,p[0],p[0],1.8);shadow();
 O(x,y,r,V(y-r,2*r,'#fffde4','#ffe5a1','#ffbc5c'),p[0],1.15);
 O(x,y-1,r-3,V(y-r,1.9*r,p[3],p[2],p[1]),p[1],1.4);
 ctx.beginPath();ctx.arc(x,y-1,r-5,Math.PI*1.14,Math.PI*1.87);stroke('#ffffff8a',2.3);
 ctx.beginPath();ctx.arc(x,y-1,r-5,Math.PI*.23,Math.PI*.77);stroke('#ffffff45',2.2)
}
const blues=['#155395','#0867ba','#12a4fd','#60efff'];
const orange=['#b75c15','#e2770e','#ffb411','#ffec71'];
const violet=['#68309b','#702ec5','#b34dfb','#f9abff'];
const green=['#2d7e30','#3ca616','#78db0f','#bbfc37'];
function gear(x,y){
 button(x,y,21,blues);
 withXY(x,y-1,0,()=>{
  shadow('#165091',1,1.7);
  const a=[];for(let i=0;i<32;i++){const t=(i+.5)*TAU/32,r=i%4<2?12.3:9.5;a.push(Math.sin(t)*r,Math.cos(t)*r)}P(a,'white','#fff',1);shadow();
  O(0,1,5.4,'#d9f6ff');O(0,-.1,5.4,'#157aca');O(0,1.2,4.4,'#25acff')
 })
}
function toolArt(x,y,i,pressed){
 const palette=[blues,orange,violet][i];
 withXY(x,y+(pressed?2:0),0,()=>{
  if(pressed)ctx.scale(.94,.94);
  button(0,0,28.5,palette);
  ctx.translate(0,-1);
  if(i===0){
   shadow('#093f9b',1,2);
   path('M-16 -6 L-4 -16 L-4 -10 Q13 -11 14 3 Q14 14 1 14 Q-6 14 -10 9 Q-3 12 3 9 Q10 6 6 0 Q4 -3 -4 -3 V4Z','#fff','#fff',1.6);shadow()
  }else if(i===1){
   shadow('#b55c17',1.2,1.8);
   for(let j=0;j<7;j++)withXY(0,-4,(j-3)*.64,()=>R(-1.2,-18,2.4,4,1,'#fffce1'));
   path('M-5 9 C-5 4 -11 3 -11 -4 A11 11 0 0 1 11 -4 C11 3 5 4 5 9 Z','#ffffb1','#a8580c',1.5);shadow();
   path('M-5 -3 Q-6 -8 1 -10',null,'white',3);
   path('M-2 8 L-4 -1 L0 2 L4 -1 L2 8',null,'#ffac12',1.65);
   R(-5.5,8,11,8,3,'#455691','#2f3767',1.1);
   R(-6,8,12,3,1.5,'#e6f6ff');R(-5,12,10,2.2,1,'#b8d7ed')
  }else{
   ctx.rotate(.55);shadow('#522391',1,2);
   path('M-10 -13 L-10 2 A10 10 0 0 0 10 2 L10 -13',null,'#702346',12);
   shadow();path('M-10 -13 L-10 2 A10 10 0 0 0 10 2 L10 -13',null,'#ff353d',9.5);
   path('M-12 -6 V1 Q-12 12 0 14',null,'#ff9882',2.3);
   for(let s of [-1,1])R(s*10-5,-16,10,10,1.6,V(-16,10,'#fff','#c7eeff','#73c5ff'),'#4b367b',1.4)
  }
 })
}
