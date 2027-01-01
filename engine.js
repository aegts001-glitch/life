'use strict';
// This simulation uses a fixed 60 Hz clock on every device. RGB and colour family
// travel together in each cell. No matter is created or discarded at a transfer.
const GW=192, GH=108, N=GW*GH, COLS=9, ROWS=7;
const families=[[],['#ff4047','#ce2042','#ff7256'],['#ffad20','#ffdb36','#fe7617'],['#2738ad','#182868','#395be9'],['#00cdd9','#65eeed','#0098ce'],['#ff66af','#ed3491','#ffa3cc'],['#fff4d7','#fffdfa']];
const colors=['','#ff3945','#ffae14','#3756ee','#09d7de','#ff5ba9','#fff2ce'];
const names=['','красный','жёлтый','синий','бирюзовый','розовый','белый'];
function rng(v){return ()=>{v|=0;v=(v+0x6D2B79F5)|0;let z=Math.imul(v^(v>>>15),1|v);z^=z+Math.imul(z^(z>>>7),61|z);return ((z^(z>>>14))>>>0)/4294967296}}
function pick(list,r){return list[Math.floor(r()*list.length)]}
function mix(list,r){for(let i=list.length-1;i>0;i--){let j=Math.floor(r()*(i+1));[list[i],list[j]]=[list[j],list[i]]}return list}
function lagoon(g){
 // Pixel picture designed for this board. The palette also determines the trucks.
 const [_,[red,ruby,flame],[gold,sun,amber],[blue,ink,sky],[aqua,mint,sea],[pink,rose,petal],[milk,white]]=families;
 const b=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 function poly(c,pts){
  for(let y=0;y<GH;y++){
   const cross=[];
   for(let i=0,j=pts.length-2;i<pts.length;j=i,i+=2){
    const a=pts[i+1],z=pts[j+1];
    if((a<=y&&z>y)||(a>y&&z<=y))cross.push(Math.round(pts[i]+(y-a)*(pts[j]-pts[i])/(z-a)))
   }
   cross.sort((a,b)=>a-b);for(let i=0;i<cross.length-1;i+=2)b(c,cross[i],y,cross[i+1]-cross[i],1)
  }
 }
 function disc(c,x,y,r){for(let j=-r;j<=r;j++){let w=Math.round(Math.sqrt(r*r-j*j));b(c,x-w,y+j,w*2,1)}}
 b(pink,0,0,192,108);b(petal,0,13,192,15);b(flame,0,28,192,11);b(amber,0,39,192,12);b(gold,0,51,192,12);
 function cloud(x,y){b(milk,x,y,24,2);b(milk,x+5,y-2,13,2);b(milk,x+7,y-4,7,3);b(milk,x+26,y,4,2)}
 cloud(12,11);cloud(145,16);cloud(45,31);cloud(3,37);
 disc(sun,123,47,33);disc(milk,123,47,28);
 b(gold,80,40,40,2);b(gold,144,35,36,2);b(gold,136,47,39,3);b(amber,106,54,56,2);
 function bird(x,y){poly(ink,[x,y,x+4,y+1,x+6,y+3,x+9,y,x+14,y-1,x+10,y+1,x+6,y+6,x+3,y+3,x,y+2])}
 bird(43,17);bird(60,11);bird(151,25);
 poly(rose,[0,44,15,36,24,42,37,39,64,55,90,59,95,63,0,65]);
 poly(rose,[116,63,144,52,151,53,166,40,176,45,195,31,195,65]);
 poly(blue,[0,45,18,43,23,46,29,46,44,54,65,61,70,64,0,64]);
 poly(blue,[135,64,151,59,163,52,173,53,189,42,192,42,192,65]);
 poly(ink,[0,49,14,49,26,54,43,61,50,64,0,65]);poly(ink,[156,64,180,57,192,50,192,65]);
 b(sea,0,63,192,45);b(aqua,0,66,192,19);b(mint,0,63,192,2);
 let r=rng(274);
 for(let i=0;i<66;i++)b(pick([mint,sea,aqua,white],r),r()*192|0,65+r()*20|0,3+r()*15|0,1);
 for(let y=63;y<104;y+=3)b(y%2?sun:gold,123-(r()*20|0),y,12+(r()*15|0),2);
 poly(sky,[0,83,12,81,48,86,85,90,157,83,192,74,192,108,0,108]);
 function wave(c,y,phase,a=4){
  for(let x=0;x<192;x++){const h=Math.round(y+a*Math.sin(x*.071+phase)+1.9*Math.sin(x*.119-phase));b(c,x,h,1,110-h)}
 }
 wave(mint,86,0);wave(aqua,88,0);wave(sea,95,1);wave(blue,97,1);wave(sky,101,1);wave(aqua,105,2);
 for(let i=0;i<29;i++)b(pick([mint,white,aqua,sea],r),Math.floor(r()*190),Math.floor(87+r()*19),Math.floor(2+r()*12),1);
 // Twin sails, stepped sunlit hull and a stern pennant.
 b(ink,88,14,3,61);
 poly(ruby,[89,13,69,16,89,22]);poly(red,[89,13,71,16,89,18]);
 poly(ink,[87,19,87,70,47,70]);poly(milk,[85,24,85,67,52,67]);poly(white,[82,31,73,66,55,66]);poly(gold,[84,51,84,67,79,67]);
 poly(ink,[93,19,98,23,137,69,93,69]);poly(ruby,[95,24,132,67,95,67]);poly(red,[96,25,129,64,99,64]);poly(flame,[97,29,103,36,116,62,100,62]);poly(red,[96,37,100,47,103,62,98,62]);
 poly(ink,[42,71,99,72,145,69,138,78,125,86,66,86,52,81]);poly(ruby,[47,73,139,72,126,83,65,83,52,79]);poly(red,[47,73,139,71,131,78,60,79]);poly(milk,[47,73,140,71,138,74,51,75]);b(gold,70,78,31,2);
 for(let x=90;x<127;x+=9)b(ink,x,76,4,2);
 b(mint,56,85,79,2);b(white,60,85,37,1);b(aqua,78,87,48,2);
 // Close palm on the left headland.
 poly(ink,[4,62,8,40,15,27,18,23,21,22,15,37,13,49,12,62]);
 const leaves=[[18,25,10,23,4,25,0,29,0,22,5,19,13,19,19,22],[18,25,12,15,5,12,0,12,2,9,11,10,16,14,21,22],[18,24,21,15,29,10,39,10,32,13,27,17,25,17,22,23],[18,24,27,18,38,18,45,23,39,22,36,23,32,21,26,23],[18,24,26,23,33,27,37,35,32,32,30,32,27,28,19,26],[18,24,22,25,24,32,23,39,21,34,18,29]];
 leaves.forEach(v=>poly(ink,v));
}
function picture(level){
 const cv=document.createElement('canvas');cv.width=GW;cv.height=GH;
 const ctx=cv.getContext('2d',{willReadFrequently:true});
 const paintings=[lagoon,...(window.postcards||[])];
 const j=(level-1)%paintings.length,k=Math.floor((level-1)/paintings.length);
 if(k%2){ctx.translate(GW,0);ctx.scale(-1,1)}
 paintings[j](ctx);
 const raw=ctx.getImageData(0,0,GW,GH).data,arr=new Uint32Array(N),rand=rng(330+level);
 const choices=[];
 for(let c=1;c<families.length;c++)for(let i=0;i<families[c].length;i++){
  const hex=parseInt(families[c][i].slice(1),16);choices.push([hex>>16,hex>>8&255,hex&255,c,i])
 }
 const lut=new Map();
 for(let n=0;n<N;n++){
  const red=raw[n*4],green=raw[n*4+1],blue=raw[n*4+2];
  const key=(red<<16)+(green<<8)+blue;
  let hit=lut.get(key);
  if(!hit){
   let m=Infinity;
   for(let h of choices){
    const d=(h[0]-red)**2+(h[1]-green)**2+(h[2]-blue)**2;
    if(d<m){m=d;hit=h}
   }lut.set(key,hit)
  }
  let [r,g,b,c,t]=hit;
  if(k>0 && c!==6){
   // Rotate a subset of the inks on return trips.
   const v=[0,5,1,3,4,2,6];for(let i=0;i<k%3;i++)c=v[c];
   const p=parseInt(families[c][t].slice(1),16);r=p>>16;g=p>>8&255;b=p&255;
  }
  const shine=rand(),f=.86+rand()*.20,add=shine<.075?42:shine<.18?18:0;
  const adj=a=>Math.min(255,Math.round(a*f)+add);
  arr[n]=(c<<24)|(adj(b)<<16)|(adj(g)<<8)|adj(r);
 }
 return arr
}
class Sand {
 constructor(source,depth=8){
  this.cells=new Uint32Array(source);
  this.depth=depth;this.still=true;this.clock=0;this.remaining=0;
  for(const a of source)if(a)this.remaining++;
 }
 front(){
  const r=new Array(7).fill(0);
  for(let j=N-1;j>=N-this.depth*GW;j--)if(this.cells[j])r[this.cells[j]>>>24]++;
  return r;
 }
 step(orders,emit){
  const cells=this.cells,live=new Array(7),budget=new Int16Array(7);
  let wanted=false,taken=0;
  for(let a of orders)if(a.left>0&&!live[a.c]){
   live[a.c]=a;budget[a.c]=Math.min(a.left,Math.max(17,Math.min(47,Math.ceil(a.total/40))));wanted=true
  }
  const phase=this.clock;
  if(wanted){
   const offset=(phase*2)%GW;
   for(let row=0;row<this.depth;row++){
    const base=N-(1+row)*GW;
    for(let i=0;i<GW;i++){
     let x=(offset+i)%GW,p=base+x,val=cells[p],col=val>>>24;
     if(!budget[col])continue;
     const a=live[col];budget[col]--;a.left--;cells[p]=0;taken++;
     if(emit)emit(a,x,GH-1-row,val)
    }
   }
  }
  if(!taken&&this.still)return 0;
  this.remaining-=taken;
  let moved=false;
  for(let y=GH-2;y>=0;y--){
   const dir=(y+phase)&1?1:-1;
   let x=dir>0?0:GW-1;
   for(let i=0;i<GW;i++,x+=dir){
    const p=y*GW+x,v=cells[p];if(!v)continue;
    const down=p+GW;
    let q=down;
    if(cells[q]){
     // Only exposed grains can roll sideways. Interior layers stay together.
     const left=x>0&&!cells[p-1]&&!cells[down-1],right=x<GW-1&&!cells[p+1]&&!cells[down+1];
     if(!left&&!right)continue;
     q+=(left&&(!right||((x*13+y*7+phase)&2)))?-1:1;
    }
    cells[q]=v;cells[p]=0;moved=true
   }
  }
  this.still=!moved;this.clock++;return taken
 }
}
// Construct an actual winning route, by running the very same cellular simulation
// before distributing load sizes and directions among the parked vehicles.
function loads(src,n,depth){
 const sand=new Sand(src,depth),ct=new Array(7).fill(0),qty=new Array(7).fill(0);
 for(const v of src)ct[v>>>24]++;
 for(let c=1;c<=6;c++)if(ct[c])qty[c]=1;
 while(qty.reduce((a,b)=>a+b)<n){
  let top=0,best=0;for(let c=1;c<=6;c++){let a=ct[c]/(qty[c]+.48);if(a>top){top=a;best=c}}qty[best]++
 }
 const plan=[],pending=[];let peak=0;
 for(let i=0;i<n;i++){
  const seen=sand.front();
  let best=-1,key=0;
  for(let c=1;c<=6;c++)if(qty[c]&&seen[c]&&seen[c]>best){best=seen[c];key=c}
  if(!key)throw Error('Unreachable bin');
  const total=Math.ceil(ct[key]/qty[key]);qty[key]--;ct[key]-=total;
  const order={c:key,total,left:total,id:i};
  plan.push({...order});pending.push(order);peak=Math.max(peak,pending.length);
  for(let f=0;f<950;f++){let t=sand.step(pending);if(!t&&sand.still)break}
  for(let k=pending.length-1;k>=0;k--)if(!pending[k].left)pending.splice(k,1)
 }
 if(sand.remaining)throw Error('Grain conservation');
 return {plan,peak}
}
const directions={U:[0,-1],R:[1,0],D:[0,1],L:[-1,0]};
function overlap(a,b){return a.x<b.x+b.w&&b.x<a.x+a.w&&a.y<b.y+b.h&&b.y<a.y+a.h}
function obstacle(a,cars){
 let dist=100;const [dx,dy]=directions[a.dir];
 for(let b of cars){
  if(a===b||a.id===b.id)continue;
  let d=100;
  if(dx&&a.y<b.y+b.h&&b.y<a.y+a.h)d=dx>0?b.x-a.x-a.w:a.x-b.x-b.w;
  if(dy&&a.x<b.x+b.w&&b.x<a.x+a.w)d=dy>0?b.y-a.y-a.h:a.y-b.y-b.h;
  if(d>=0)dist=Math.min(dist,d)
 }
 return dist
}
function parking(plan,seed){
 // Build in reverse. A new vehicle may block older ones, but no vehicle on
 // the lot may block the path of the car currently being inserted.
 const r=rng(seed);
 const all=[];
 for(let y=0;y<ROWS;y++)for(let x=0;x<COLS;x++)for(let dir in directions){
  for(let len of [2,3]){
   let w=directions[dir][0]?len:1,h=w===1?len:1;
   if(x+w<=COLS&&y+h<=ROWS)all.push({x,y,w,h,dir})
  }
 }
 for(let attempt=0;attempt<40;attempt++){
  const placed=[];
  for(let i=plan.length-1;i>=0;i--){
   let choice,max=-1000;
   let candidates=all.filter(a=>!placed.some(b=>overlap(a,b))&&obstacle(a,placed)===100);
   if(!candidates.length)break;
   const wantLong=i%5===3&&attempt<16;
   for(let a of candidates){
    let score=r()*3;
    if((Math.max(a.w,a.h)==3)!==wantLong)score-=7;
    const x=a.x+a.w/2,y=a.y+a.h/2;
    if(placed.length<plan.length*.7)score-=.18*(Math.abs(x-4.5)+Math.abs(y-3.5));
    let blocked=0;
    for(let b of placed)if(obstacle(b,[a])<100)blocked++;
    score+=Math.min(2,blocked)*.35;
    if(i===0&&a.dir==='U')score+=4;
    if(i===0&&a.y<=1)score+=3;
    if(max<score){max=score;choice=a}
   }
   placed.push({...choice,...plan[i]})
  }
  if(placed.length===plan.length)return placed.reverse();
 }
 // A fallback for unusual random seeds: four single-sided packs.
 return plan.map((o,i)=>{const a=i%9;return {...o,x:a,y:i<9?0:i<18?5:2,w:1,h:2,dir:i<9||i>=18?'U':'D'}})
}
function makeLevel(level){
 const src=picture(level),n=Math.min(24,21+Math.floor(level/2)),startDepth=Math.max(4,11-Math.floor(level/2));
 let depth=startDepth,solution=loads(src,n,depth);
 while(solution.peak>5&&depth<GH){depth=Math.min(GH,depth+5);solution=loads(src,n,depth)}
 return {src,depth,peak:solution.peak,cars:parking(solution.plan,level===1?759:47371+level*89)};
}
