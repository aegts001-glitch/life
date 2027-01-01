'use strict';
const $=id=>document.getElementById(id);
const area=$('area'),field=$('field'),hits=$('hits'),toast=$('toast'),overlay=$('overlay'),modal=$('modal');
surface=$('game');ctx=surface.getContext('2d');
const bitmap=buffer(GW,GH),ink=bitmap.getContext('2d'),frame=ink.createImageData(GW,GH),pixels=new Uint32Array(frame.data.buffer);
const posKey='sand.ride.board.1',profileKey='sand.ride.player.1';
function read(k){try{return JSON.parse(localStorage.getItem(k))}catch{return null}}
function write(k,v){try{if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,JSON.stringify(v))}catch{}}
const player={level:1,coins:100,sound:true,buzz:true,extra:false,...read(profileKey)};
const savePlayer=()=>write(profileKey,player);
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const toolNames=['Отмена','Подсказка','Магнит'],dirText={R:'вправо',L:'влево',U:'вверх',D:'вниз'};
const artwork=['Алый парус','Рыбка-клоун','На орбите','Маяк','Воздушный шар','Гонка'];
let cars=[],queue=[],sand,level,historyList=[],magnets,limit,mode='',active=false,blink=null,hint=null;
let t=0,idle=0,jam=0,grains=[],stars=[],dirty=false,paintDirty=true,pressed=-1,pressTime=0,raf=0;
let last=0,lag=0,savedTimer=0,toastTimer=0,lastDraw=-1,force=true,lastHint=-1;
function notify(text,ms=1400){
 clearTimeout(toastTimer);toast.textContent=text;toast.classList.toggle('show',!!text);
 if(text)toastTimer=setTimeout(()=>toast.classList.remove('show'),ms)
}
function buzz(pattern){if(player.buzz&&navigator.vibrate)navigator.vibrate(pattern)}
function copyCars(a){return a.map(c=>({...c}))}
function snapshot(){
 return {level:player.level,cars:copyCars(cars),queue:copyCars(queue),sand:sand.cells.slice(),
  still:sand.still,clock:sand.clock,credits:player.coins,magnets,extra:player.extra}
}
function pack(data){
 const raw=new Uint8Array(data.sand.buffer);
 let s='';
 for(let i=0;i<raw.length;i+=4096)s+=String.fromCharCode(...raw.subarray(i,i+4096));
 return {...data,sand:btoa(s)}
}
function unpack(data){
 return {...data,sand:new Uint32Array(Uint8Array.from(atob(data.sand),c=>c.charCodeAt(0)).buffer)}
}
function save(){
 clearTimeout(savedTimer);if(!dirty||!sand)return;
 dirty=false;
 if(mode==='win'||cars.length===level.cars.length){write(posKey,null);return}
 const data=pack(snapshot());
 data.previous=historyList.slice(-2).map(pack);
 write(posKey,data)
}
function changed(){dirty=true;force=true;clearTimeout(savedTimer);savedTimer=setTimeout(save,650)}
function loadState(data,undo=false){
 if(!data||data.level!==player.level)return false;
 try{
  const a=undo?data.sand:unpack(data).sand;
  if(a.length!==N)return false;
  const balance=[0,0,0,0,0,0,0];
  for(let v of a)if(v)balance[v>>>24]++;
  for(const v of [...data.cars,...data.queue])balance[v.c]-=v.left;
  if(balance.some(x=>x!==0))return false;
  if(!undo)historyList=(data.previous||[]).map(unpack);
  sand=new Sand(a,level.depth);sand.clock=data.clock;sand.still=data.still??false;
  cars=data.cars;queue=data.queue;magnets=data.magnets;
  // Undo refunds only the magnet used by that move. The extra bay is kept.
  if(undo)player.coins=data.credits-(player.extra&&!data.extra?30:0);
  active=true;paintDirty=true;return true
 }catch{return false}
}
function resetFX(){
 blink=hint=null;grains=[];stars=[];idle=jam=0;lastHint=-1;fx.flow(0);notify('');force=true
}
function start(restore=false){
 closeMenu();resetFX();historyList=[];
 level=makeLevel(player.level);limit=player.extra?6:5;
 if(!restore||!loadState(read(posKey))){
  sand=new Sand(level.src,level.depth);cars=copyCars(level.cars);queue=[];magnets=1;active=false;
  write(posKey,null)
 }
 dirty=false;paintDirty=true;savePlayer();resize();last=performance.now()
}
function remember(){historyList.push(snapshot());if(historyList.length>26)historyList.shift()}
function undo(){
 if(!historyList.length){notify('Пока нечего отменять');return}
 closeMenu();resetFX();loadState(historyList.pop(),true);fx.play('tool');savePlayer();changed();targets()
}
function resize(){
 const scale=Math.min(area.clientWidth/W,area.clientHeight/746);
 if(!(scale>0))return;
 H=Math.min(938,area.clientHeight/scale);
 const dpi=Math.max(1.5,Math.min(3,scale*Math.max(1.8,devicePixelRatio)));
 stage={dpi,scale};field.style.width=W*scale+'px';field.style.height=H*scale+'px';
 surface.width=Math.round(W*dpi);surface.height=Math.round(H*dpi);
 ctx.setTransform(dpi,0,0,dpi,0,0);ctx.lineCap=ctx.lineJoin='round';
 const extra=H-746;
 art={x:30,y:84+extra*.06,w:360,h:203+extra*.28};
 road={y:art.y+art.h+21,h:60+extra*.045};
 const top=road.y+road.h+40;
 pad={x:33,y:top,w:354,h:H-112-top,cw:354/COLS,ch:(H-112-top)/ROWS};
 ui={bar:road.y+road.h+13,top:art.y*.4,tools:H-72};
 toast.style.top=(road.y-55)/H*100+'%';grains=[];stars=[];
 baseLayer();targets();render()
}
function box(a){
 const x=pad.x+(a.x+a.w/2)*pad.cw,y=pad.y+(a.y+a.h/2)*pad.ch;
 const w=pad.cw*a.w,h=pad.ch*a.h,hor=a.w>1;
 return {x,y,w,h,breadth:Math.min((hor?pad.ch:pad.cw)-5.4,35.5,(hor?w:h)*.49),length:Math.min((hor?w:h)-6.5,Math.max(a.w,a.h)*40.8),long:Math.max(a.w,a.h)>2}
}
const bay=i=>15+(i+.5)*390/limit;
const mid=()=>road.y+road.h*.48;
function targets(){
 const list=document.createDocumentFragment();
 function hit(x,y,w,h,title,action){
  const b=document.createElement('button');b.setAttribute('aria-label',title);b.dataset.action=action;
  Object.assign(b.style,{left:(x-w/2)*100/W+'%',top:(y-h/2)*100/H+'%',width:w*100/W+'%',height:h*100/H+'%'});
  list.appendChild(b)
 }
 hit(381,ui.top,55,55,'Настройки','settings');
 hit(60,ui.top,93,51,'Монеты, '+player.coins,'coins');
 hit(210,ui.top,173,56,'Как играть','help');
 if(limit<6)hit(239,ui.bar,52,44,'Добавить место','plus');
 for(const a of cars){
  const {x,y,w,h}=box(a);
  hit(x,y,w,h,names[a.c]+' '+(Math.max(a.w,a.h)>2?'автобус':'автомобиль')+', '+dirText[a.dir],'a'+a.id)
 }
 toolNames.forEach((name,i)=>hit(108+i*102,ui.tools+5,80,79,name,'t'+i));
 hits.replaceChildren(list);
 hits.setAttribute('aria-label','Уровень '+player.level+'. Мест занято '+queue.length+' из '+limit)
}
function launch(a){
 if(!a)return;
 const dist=obstacle(a,cars);
 if(dist<100){
  blink={id:a.id,t,dist};fx.play('block');buzz(23);notify('Путь перекрыт',920);return
 }
 if(queue.length>=limit){notify('Все места заняты');return}
 remember();notify('');hint=blink=null;fx.play('go');buzz(9);
 cars.splice(cars.indexOf(a),1);
 let slot=0;while(queue.some(v=>v.slot===slot))slot++;
 queue.push({...a,slot,age:0,done:0});
 changed();targets()
}
function suggest(){
 const seen=sand.front();
 let free=cars.filter(a=>obstacle(a,cars)===100);
 if(!free.length||queue.length===limit)return null;
 const best=free.filter(a=>seen[a.c]&&!queue.some(v=>v.c===a.c&&v.left>0));
 return best[0]||free.find(a=>seen[a.c])||free[0]
}
function useHint(){
 const a=suggest();
 if(!a){notify('Дождись свободного места');return}
 hint={id:a.id,until:t+4.5};fx.play('tool');
 notify(sand.front()[a.c]?'Попробуй эту машину':'Освободи выезд',1200)
}
function magnet(){
 const a=queue.filter(v=>v.left>0&&v.age>=ARRIVE).sort((a,b)=>a.left-b.left)[0];
 if(!a){notify(queue.length?'Дождись остановки машины':'Сначала отправь машину на дорогу');return}
 const cost=magnets?0:20;
 if(player.coins<cost){notify('Для магнита нужно 20 монет');return}
 remember();if(cost)player.coins-=cost;else magnets--;
 closeMenu();savePlayer();fx.play('tool');buzz(20);hint=null;
 for(let p=N-1;p>=0&&a.left;p--){
  const v=sand.cells[p];if((v>>>24)!==a.c)continue;
  if(a.left%6===0)emit(a,p%GW,p/GW|0,v,true);
  sand.cells[p]=0;a.left--;sand.remaining--
 }
 sand.still=false;active=true;paintDirty=true;changed();targets()
}
function extraBay(){
 if(limit===6||player.coins<30)return;
 player.coins-=30;player.extra=true;limit=6;jam=0;closeMenu();savePlayer();changed();targets();fx.play('tool')
}
function action(k){
 fx.unlock();idle=0;force=true;
 if(/^a[0-9]+$/.test(k)){launch(cars.find(v=>v.id===+k.slice(1)));return}
 if(/^t[012]$/.test(k)){
  pressed=+k[1];pressTime=t+.13;
  if(k==='t0')undo();
  if(k==='t1')useHint();
  if(k==='t2')magnet();
  return
 }
 fx.play('tap');
 if(k==='resume')closeMenu();
 else if(k==='again')start();
 else if(k==='next'){player.level++;player.extra=false;start()}
 else if(k==='back')undo();
 else if(k==='buy')extraBay();
 else if(k==='pull')magnet();
 else if(k==='sound'||k==='buzz'){
  player[k]=!player[k];savePlayer();fx.mute(!player.sound);
  if(k==='sound'&&player.sound){fx.unlock();fx.play('park')}
  if(k==='buzz')buzz(24);
  menu('settings')
 }else menu(k)
}
function tap(e){
 const b=e.target.closest('button');if(!b||b.disabled)return;
 if(mode&&!modal.contains(b))return;
 action(b.dataset.action)
}
hits.addEventListener('click',tap);modal.addEventListener('click',tap);
document.addEventListener('pointerdown',()=>fx.unlock(),{passive:true});
window.addEventListener('keydown',e=>{
 if(e.key==='Escape'){
  if(!mode)menu('settings');else if(!['win','jam'].includes(mode))closeMenu()
 }
 if(!mode&&(e.ctrlKey||e.metaKey)&&e.key==='z'){e.preventDefault();undo()}
});
function closeMenu(){
 overlay.hidden=true;hits.inert=false;mode='';last=performance.now();lag=0;force=true;notify('')
}
function menu(kind){
 mode=kind;notify('');fx.flow(0);hits.inert=true;
 let title='',inner='',actions=[];
 switch(kind){
 case 'settings':
  title='Песочный рейс';
  inner='<small>Уровень '+player.level+' · '+artwork[(player.level-1)%6]+'</small>';
  actions=[['resume','Продолжить'],['help','Как играть'],['again','Начать уровень заново'],['sound','Звук '+(player.sound?'включён':'выключен'),1]];
  if(navigator.vibrate)actions.push(['buzz','Вибрация '+(player.buzz?'включена':'выключена'),1]);
  break;
 case 'coins':
  title=player.coins+' монет';
  inner='<p>За каждую собранную картину ты получаешь 50 монет. Их можно потратить на шестое место и дополнительные магниты.</p>';
  actions=[['resume','Понятно']];break;
 case 'help':
  title='Как играть';
  inner='<ol><li>Нажми на машинку со свободным путём по стрелке.</li><li>На дороге она соберёт песок своего цвета снизу картины. При заполнении на 100% машинка уедет.</li><li>Собери весь песок. Если все места заняты и песок не сыплется, возникнет пробка.</li></ol><p>Лампочка подсказывает ход. Магнит заполняет одну машину даже из верхних слоёв. Первый магнит на уровне бесплатный.</p>';
  actions=[['resume','Играть'],['settings','Настройки',1]];break;
 case 'plus':
  title='Ещё одно место';
  inner='<p>Шестое место останется на дороге до конца уровня.</p><small>У тебя '+player.coins+' монет</small>';
  actions=[['buy','Открыть за 30 монет',0,player.coins<30],['resume','Назад',1]];break;
 case 'jam':
  title='Пробка!';
  inner='<p>Все места заняты. Машины не могут достать песок своего цвета.</p>';
  if(historyList.length)actions.push(['back','Отменить ход']);
  if(magnets||player.coins>=20)actions.push(['pull',magnets?'Применить магнит':'Магнит за 20 монет']);
  if(limit===5&&player.coins>=30)actions.push(['buy','Место за 30 монет']);
  actions.push(['again','Начать заново',actions.length?1:0]);break;
 case 'win':
  title='Отличный рейс!';
  updatePixels(level.src);
  inner='<img class="award" alt="'+artwork[(player.level-1)%6]+'" src="'+bitmap.toDataURL()+'"><p>Уровень '+player.level+' пройден!<br>+50 монет</p>';
  paintDirty=true;actions=[['next','Уровень '+(player.level+1)]];break;
 default:closeMenu();return
 }
 overlay.hidden=false;
 modal.innerHTML='<h1 id="headline">'+title+'</h1>'+inner+actions.map(([k,s,sub,off])=>'<button data-action="'+k+'"'+(sub?' class="sub"':'')+(off?' disabled':'')+'>'+s+'</button>').join('');
 modal.scrollTop=0;
}
// Fixed simulation time. A departing car holds its bay until it clears the lane.
const ARRIVE=calm?.16:.6, DEPART=calm?.37:.68;
function emit(a,x,y,v,boost=false){
 if(grains.length>460||(!boost&&Math.random()>.34))return;
 const rgb= v&0xffffff, shade='rgb('+(rgb&255)+','+((rgb>>8)&255)+','+(rgb>>16)+')';
 grains.push({x:art.x+(x+.5)*art.w/GW,y:art.y+(y+.5)*art.h/GH,
  tx:bay(a.slot)+(Math.random()-.5)*19,ty:mid()-5+Math.random()*7,shade,life:0,
  duration:boost?.29+Math.random()*.085:.22+Math.random()*.09,r:1+Math.random()*.88,wobble:Math.random()*14-7})
}
function burst(x,y,c){
 for(let i=0;i<14;i++){
  const angle=Math.random()*TAU,speed=30+Math.random()*83;
  stars.push({x,y,u:Math.cos(angle)*speed,v:Math.sin(angle)*speed-60,col:pick(['#fff9b8','#ffda04','#ffffff',colors[c]],Math.random),age:0,r:2+Math.random()*4})
 }
}
function tick(dt){
 t+=dt;idle+=dt;
 if(blink&&t-blink.t>.34)blink=null;
 if(hint&&hint.until<t)hint=null;
 if(player.level===1&&cars.length===level.cars.length&&idle>3.8&&!hint&&lastHint<0){
  lastHint=t;hint={id:0,until:t+4}
 }
 for(const a of queue){
  const was=a.age;a.age+=dt;
  if(was<ARRIVE&&a.age>=ARRIVE){active=true;fx.play('park')}
 }
 let flow=0;
 if(active){
  flow=sand.step(queue.filter(v=>v.age>=ARRIVE),emit);
  if(!flow&&sand.still){active=false;changed()}
  paintDirty=true;
 }
 for(const a of queue){
  if(a.left)continue;
  const prev=a.done;a.done+=dt;
  if(prev<.265&&a.done>=.265){burst(bay(a.slot),mid(),a.c);fx.play('full');buzz(10)}
 }
 if(queue.some(a=>a.done>=DEPART)){
  queue=queue.filter(a=>a.done<DEPART);changed();targets()
 }
 for(const p of grains)p.life+=dt;
 for(const p of stars){p.age+=dt;p.x+=p.u*dt;p.y+=p.v*dt;p.v+=210*dt}
 if(grains.length)grains=grains.filter(p=>p.life<p.duration);
 if(stars.length)stars=stars.filter(p=>p.age<.54);
 if(!sand.remaining&&!queue.length){
  fx.play('win');buzz([12,40,16]);dirty=false;write(posKey,null);
  player.coins+=50;
  write(profileKey,{...player,level:player.level+1,extra:false});menu('win')
 }else if(queue.length===limit&&!active&&queue.every(v=>v.left&&v.age>=ARRIVE)){
  jam+=dt;
  if(jam>.65){jam=0;fx.play('lose');menu('jam')}
 }else jam=0;
 return flow
}
function updatePixels(data){
 for(let i=0;i<N;i++)pixels[i]=data[i]?data[i]|0xff000000:0;
 ink.putImageData(frame,0,0)
}
function paintSand(){
 const {x,y,w,h}=art;
 if(paintDirty){updatePixels(sand.cells);paintDirty=false}
 ctx.save();clipR(x,y,w,h,14);ctx.imageSmoothingEnabled=false;
 ctx.drawImage(bitmap,x,y,w,h);
 ctx.imageSmoothingEnabled=true;
 R(x,y,w,16,0,V(y,16,'#4d1d4a40','#501e3100'));
 R(x,y,17,h,0,J(x,17,'#4d1d4a22','#501e3100'));
 R(x,y+h-14,w,14,0,V(y+h-14,14,'#bc511400','#74221231'));
 R(x,y,w,h,14,null,'#48193438',3);
 if(!calm)for(let i=0;i<15;i++){
  const k=(t*.46+i*.703)%1;
  if(k<.62)continue;
  let p=(i*7897+1249+Math.floor(t*.46+i*.703)*3907)%N;
  if(!sand.cells[p])continue;
  const a=x+(p%GW+.5)*w/GW,b=y+((p/GW|0)+.5)*h/GH;
  let strength=Math.sin(Math.PI*(k-.62)/.38);
  O(a,b,10*strength,shine(a,b,10*strength+.1,'#fffedfb5','#fffbea00'));
  spark(a,b,6.2*strength,'#fffef6')
 }
 ctx.restore()
}
function hud(){
 let y=ui.top;
 shadow('#14457266',3,2);
 R(29,y-15,68,30,15,'#18385b','#85e9ff',1.6);shadow();
 R(44,y-13,46,3,2,'#67aae24f');
 coin(33,y-1,16.7);label(player.coins,69,y+.7,player.coins>999?15:18,'#fff',null);
 gear(381,y);
 const str='УРОВЕНЬ '+player.level;
 shadow('#12366858',3,3);label(str,210,y-3.8,25.8,'#fff7e6','#15376b',5.6);shadow();
 label(str,210,y-6,25.8,V(y-19,20,'#fff','#fffde6','#fff4bd'),'#183f75',4.2);
 const fraction=1-sand.remaining/N;
 R(141,y+12,138,10.5,6,'#183864','#d1f7ff',1.2);
 if(fraction>0)R(143,y+13.7,134*fraction,7,4,V(y+14,6,'#e4ff65','#64de22'));
 for(let i=1;i<4;i++)line(141+34.5*i,y+13.5,141+34.5*i,y+21,'#12275699',1.4);
 const b=ui.bar;
 shadow('#81482f68',2.5,2.5);
 let w=limit===6?77:103;
 R(210-w/2,b-16,w,32,16,'#293a62','#fff0bb',3);shadow();
 R(212-w/2,b-14,w-4,25,15,V(b-14,26,'#56688c','#3b4b72','#2e395c'));
 label(queue.length+' / '+limit,limit===6?210:195,b+.5,19.5,queue.length===limit?'#ffda42':'#fff','#192b50',2.4);
 if(limit<6){
  button(242,b-1,17,green);
  for(let i=0;i<2;i++)withXY(242,b-2,i*Math.PI*.5,()=>R(-2.3,-8.5,4.6,17,1.6,'#fff'))
 }
 for(let i=0;i<3;i++){
  const x=108+102*i,y=ui.tools;
  toolArt(x,y,i,pressed===i&&pressTime>t);
  label(toolNames[i],x,y+40,13.2,'#74381f','#fff2cc',3);
  if(i===2){
   const ww=magnets?21:36;
   R(x+21-ww*.5,y+10,ww,20,10,V(y+10,20,'#ff6650','#e8273d'),'#fffee3',2);
   if(magnets)label('1',x+21,y+20.6,14,'#fff',null);
   else{coin(x+12,y+19.5,6.3);label('20',x+28,y+20.5,12,'#fff',null)}
  }
 }
}
function parked(a){
 const {x,y,w,h,breadth,length,long}=box(a);
 const [dx,dy]=directions[a.dir];
 let n=0;
 if(blink&&a.id===blink.id){
  const p=(t-blink.t)/.34;
  n=(4+blink.dist*(dx?pad.cw:pad.ch))*Math.sin(p*Math.PI)**2;
 }
 if(hint&&a.id===hint.id){
  const v=calm?1:(1+Math.sin(t*7))/2;
  shadow('#fff824',5+6*v,0);R(x-w/2+.6,y-h/2+.6,w-1.2,h-1.2,10,'#ffdd14','#fff',2.8);shadow();
  spark(x+w*.47,y-h*.4,5+v*4,'#fff');
  n+=v*2.6
 }
 drawCar(x+dx*n,y+dy*n,breadth,length,a.c,a.dir,long)
}
function vehicle(a){
 const tx=bay(a.slot),ty=mid()-3,m=a.age/ARRIVE,mw=limit>5?24.5:27,mh=(limit>5?47:53)+(Math.max(a.w,a.h)>2?6:0);
 if(m<1){
  const {x,y,breadth,length,long}=box(a),[dx,dy]=directions[a.dir];
  if(m<.52){
   let k=m/.52;
   const reach=dx?(dx<0?x+length*.5:W-x+length*.5):(dy<0?y-road.y-road.h+length*.25:H-y+length*.5);
   const d=reach*(k**1.55);
   drawCar(x+dx*d,y+dy*d,breadth,length,a.c,a.dir,long,true,clamp((1-k)*5));return
  }
  const p=(m-.52)/.48;
  drawCar(lerp(-36,tx,1-(1-p)**2.2),ty,mw,mh,a.c,'R',long,false);return
 }
 const p=clamp((a.done-.34)/(DEPART-.34));
 const x=lerp(tx,W+45,p*p);
 const load=1-a.left/a.total;
 const k=1+.09*Math.sin(clamp((a.done-.23)*8)*Math.PI);
 drawCar(x,ty,mw*k,mh*k,a.c,'R',Math.max(a.w,a.h)>2,false);
 label(Math.floor(load*100)+'%',x,ty+18,14.5,load===1?'#c2ff56':'#fff','#1b2140',3.3)
}
function render(){
 ctx.clearRect(0,0,W,H);ctx.drawImage(bg,0,0,W,H);
 paintSand();slots(limit);
 for(const a of cars)parked(a);
 for(const a of queue)vehicle(a);
 for(const p of grains){
  let k=p.life/p.duration;
  let x=lerp(p.x,p.tx,k*k*(3-2*k))+p.wobble*Math.sin(k*Math.PI);
  let y=lerp(p.y,p.ty,k);
  if(p.r>1.64){ctx.globalAlpha=.24;O(x,y,p.r*2.8,p.shade);ctx.globalAlpha=1}
  ctx.fillStyle=p.shade;ctx.fillRect(x-p.r,y-p.r,p.r*2,p.r*2);
  if(p.r>1.7){ctx.fillStyle='#fffff9';ctx.fillRect(x-1,y-1,1.8,1.8)}
 }
 for(const p of stars)spark(p.x,p.y,p.r*(1-p.age/.54),p.col);
 hud();lastDraw=t;force=false
}
function animate(now){
 raf=requestAnimationFrame(animate);
 if(mode||document.hidden){last=now;return}
 const elapsed=clamp((now-last)/1000,0,.12);last=now;
 lag+=elapsed;
 let n=0,steps=0;
 while(lag>=1/60&&!mode){n+=tick(1/60);lag-=1/60;steps++}
 if(steps)fx.flow(mode?0:n/steps/47);
 let moving=active||blink||hint||grains.length||stars.length||queue.some(v=>v.done||v.age<ARRIVE+.05);
 if(force||moving||t-lastDraw>.065)render()
}
fx.mute(!player.sound);
start(true);
requestAnimationFrame(animate);
document.fonts.ready.then(()=>{force=true});
new ResizeObserver(resize).observe(area);
document.addEventListener('visibilitychange',()=>{if(document.hidden){fx.flow(0);save()}else last=performance.now()});
addEventListener('pagehide',save);
if('serviceWorker' in navigator&&location.protocol!=='file:'){
 navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).catch(()=>{});
}
