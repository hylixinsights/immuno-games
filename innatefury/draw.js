/* Shared renderer for host and peer. The host sends game state, never bitmaps. */
(function(g){
'use strict';
const tr=window.FuryI18n.t;
const $=s=>document.querySelector(s);
const c=$('#scene').getContext('2d',{alpha:false}),u=$('#hud').getContext('2d');
c.imageSmoothingEnabled=false;
const assets={},mugs={};
const bossColors=['#ffc15b','#61e8ff','#ff9bef','#9af55c','#ffa369','#ff5d84'];
const {signals,waves,invaders}=MareGame;
const ready=Promise.resolve().then(()=>{
 Object.assign(assets,g.FuryHeroes.build());
 for(const key of ['p1','p2']){
   const thumb=document.createElement('canvas');thumb.width=39;thumb.height=46;
   thumb.getContext('2d').drawImage(assets[key],37,key==='p1'?27:22,39,46,0,0,39,46);
   mugs[key]='url('+thumb.toDataURL()+')';
 }
});
const color=k=>k==='p1'?'#65ffe6':'#ffcb54',name=k=>k==='p1'?'NEO':'MAC';
const dark='#080c25',red='#ff5361',ice='#80f9ff',gold='#ffce56',tau=Math.PI*2;
const props=g.MareProps,jab=$('.jab'),caption=jab.querySelector('span'),keyboard=matchMedia('(pointer:fine)');
const propNames=[tr('GRANULE','GRÂNULO'),tr('DEFENSINS','DEFENSINAS'),tr('FIBRIN','FIBRINA'),'C3b'];
const clearTitles=[
 tr('SKIN PROTECTED!','PELE PROTEGIDA!'),tr('ALVEOLI PROTECTED!','ALVÉOLOS PROTEGIDOS!'),
 tr('ORAL MUCOSA PROTECTED!','MUCOSA PROTEGIDA!'),tr('INTESTINE PROTECTED!','INTESTINO PROTEGIDO!'),
 tr('LIVER PROTECTED!','FÍGADO PROTEGIDO!'),tr('BLOODSTREAM PROTECTED!','SANGUE PROTEGIDO!')
];
function punchMode(mode){
 if((jab.dataset.mode||'')===mode&&caption.textContent)return;
 if(mode)jab.dataset.mode=mode;else delete jab.dataset.mode;
 const label=mode==='grab'?tr('Grab','Pegar'):mode==='toss'?tr('Throw','Lançar'):tr('Pseudopod','Pseudópode');
 jab.setAttribute('aria-label',label);caption.textContent=label;
}
const text=(s,x,y,size,col='#fff',align='center',font='Barlow',edge=0)=>{
 u.save();u.font='800 '+size+'px '+font+',sans-serif';u.textAlign=align;u.textBaseline='alphabetic';
 if(edge){u.strokeStyle=dark;u.lineWidth=edge;u.lineJoin='round';u.strokeText(s,x,y)}
 u.fillStyle=col;u.fillText(s,x,y);u.restore();
};
function rect(ctx,x,y,w,h,col){ctx.fillStyle=col;ctx.fillRect(x,y,w,h)}
function poly(ctx,col,...pts){
 ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(pts[0],pts[1]);
 for(let i=2;i<pts.length;i+=2)ctx.lineTo(pts[i],pts[i+1]);ctx.closePath();ctx.fill()
}
function ellipse(x,y,w,h,col){c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,0,0,tau);c.fill()}
function meter(x,y,w,h,n,col){
 rect(u,x,y,w,h,'#353454');rect(u,x,y,Math.max(0,w*n),h,col);
 if(n>0)rect(u,x,y,w*n,.8,'#ffffff72');
}
function portrait(ctx,kind,frame,x,y,w,h){
 let im=assets[kind];if(im&&im.width)ctx.drawImage(im,112*frame+19,19,74,73,x,y,w,h);
}
// Keep player stats in CSS pixels, independent of the canvas backing store.
// Only write when a displayed value changes, including on the second phone.
const readout=$('#readout'),scoreEl=$('#points'),stageEl=$('#stageName');
function put(el,value){if(el.textContent!==value)el.textContent=value}
function fill(el,fraction){
 const width=Math.max(0,Math.min(100,100*fraction)).toFixed(2)+'%';
 if(el.dataset.fill!==width){el.dataset.fill=width;el.style.width=width}
}
function makePlayer(n){
 const box=document.createElement('div');
 box.className='stats';
 box.innerHTML='<div class="strip"><div class="mug"></div><div class="info">'+
   '<div class="identity"><span></span><b>'+tr('You','Você')+'</b></div>'+
   '<div class="line life"><span><svg aria-hidden="true" viewBox="0 0 16 16"><path fill="currentColor" d="M1 3h2V1h4v2h2V1h4v2h2v6h-2v2h-2v2H9v2H7v-2H5v-2H3V9H1z"/></svg>'+tr('Health','Vida')+'</span><div><i></i></div><b></b></div>'+
   '<div class="line charge"><span><svg aria-hidden="true"><use href="#bolt"/></svg>'+tr('Special','Especial')+'</span><div><i></i></div><b></b></div>'+
   '</div></div><span class="streak"></span>';
 readout.insertBefore(box,n===0?$('#pointsBox'):null);
 const [label,self,hFill,hValue,cFill,cValue,hits]=box.querySelectorAll('.identity span,.identity b,.line i,.line b,.streak');
 const gauges=document.createElement('div');
 gauges.className='boosts';
 const chips=signals.map((s,i)=>{
   const chip=document.createElement('span');
   chip.style.setProperty('--signal',s.color);
   const icon=document.createElement('canvas');icon.width=icon.height=25;
   icon.setAttribute('aria-label',s.name+' · '+s.label);
   props.paint(icon.getContext('2d'),5+i,12,25);
   const time=document.createElement('b');
   chip.append(icon,time);gauges.appendChild(chip);
   return {chip,time};
 });
 box.insertBefore(gauges,hits);
 return (p,mine,timers=[])=>{
   if(box.hidden===Boolean(p))box.hidden=!p;
   if(!p)return;
   const [,kind,,,,,,hp,max,meter,chain]=p;
   if(box.dataset.kind!==kind){
     box.dataset.kind=kind;
     box.querySelector('.mug').style.backgroundImage=mugs[kind];
     box.querySelector('.charge span').lastChild.textContent=kind==='p1'?'NETs':'CXCL8';
     put(label,(n+1)+'P  '+name(kind));
   }
   if(self.hidden===mine)self.hidden=!mine;
   box.classList.toggle('danger',hp/max<.25);
   box.classList.toggle('charged',meter>=100);
   put(hValue,hp+'/'+max);fill(hFill,hp/max);
   put(cValue,meter+'%');fill(cFill,meter/100);
   put(hits,chain>=3?chain+tr(' HITS',' ACERTOS'):'');
   chips.forEach(({chip,time},i)=>{
     const sec=Math.ceil((timers[i]||0)/60);
     if(chip.hidden===!!sec)chip.hidden=!sec;
     if(sec)put(time,sec+'s')
   })
 }
}
const players=[makePlayer(0),makePlayer(1)];
function scoreboard(heroes,me,score,level,wave,boosts){
 players[0](heroes[0],heroes.length>1&&me===0,boosts[0]);
 players[1](heroes[1],me===1,boosts[1]);
 put(scoreEl,String(score).padStart(6,'0'));
 put(stageEl,level+'  ·  '+Math.min(waves,wave+1)+'/'+waves);
}
let effects=[];
function effect(ev){
 for(const [k,x,y,dir] of ev){
  if(k==='start')effects=[];
  // Fast consecutive pickups still get two bursts, but share one caption line.
  if(k==='cytokine')for(const e of effects)if(e.k===k)e.silent=true;
  SFX.play(k);
  if(['start','win','lose','wave','toss','danger','knife','shot'].includes(k))continue;
  effects.push({k,x,y,dir,t:0,life:k==='cytokine'?78:k==='frenzy'?66:k==='friendly'?46:k==='break'?26:k==='special'?(dir<0?19:36):k==='phago'?31:k==='opsonin'?39:k==='ko'||k==='pickup'||k==='revive'?34:10});
 }
 if(effects.length>40)effects=effects.slice(-40)
}
// The same radial DNA mesh is used on impact and while a pathogen is held.
function mesh(r,col,opacity){
 c.save();c.globalAlpha*=opacity;
 c.lineWidth=1.25;c.strokeStyle=col;c.beginPath();
 for(let i=0;i<9;i++){
   const a=i*tau/9,b=(i+1)*tau/9,x=Math.cos(a)*r,y=Math.sin(a)*r*.58;
   c.moveTo(0,0);c.lineTo(x,y);
   for(let j=1;j<=3;j++){
     const k=j*.32;
     c.moveTo(k*x,k*y);
     c.quadraticCurveTo(r*k*.6*Math.cos(a+.35),r*k*.35*Math.sin(a+.35),r*k*Math.cos(b),r*k*.58*Math.sin(b));
   }
 }
 c.stroke();c.restore()
}
function immunity(state,x,y,boss,high){
 const [,net,mark,fibrin]=state;
 c.save();c.translate(x,y-high*.43);
 if(net||fibrin)mesh(boss?55:32,net?'#c4ffff':'#69ffcb',.82);
 if(mark){
   for(let i=0;i<6;i++){
     const a=tau*i/6;
     ellipse(Math.round(Math.cos(a)*high*.46),Math.round(Math.sin(a)*high*.39),3,3,'#56bfff');
     ellipse(Math.round(Math.cos(a)*high*.46),Math.round(Math.sin(a)*high*.39),1.5,1.5,'#fff');
   }
   text('C3b',x+high*.44,y-high*.7,10,'#92e7ff','center','Barlow',2.6)
 }
 c.restore()
}
function fx(delta,cam,heroes,enemies){
 for(let a of effects){
   const k=a.k,x=Math.round(a.x-cam),y=a.y,d=a.dir,f=a.t/a.life;
   a.t+=delta;
   c.save();c.translate(x,y);c.globalAlpha=Math.min(1,1.5-f*1.5);
   if(k==='cytokine'||k==='frenzy'){
     const power=k==='cytokine'?signals[d-5]:null;
     const col=power?power.color:'#ff8888';
     const message=power?power.name+'  ·  '+power.label:d===4?tr('FURY  ·  REINFORCEMENTS!','FÚRIA  ·  REFORÇOS!'):tr('BOSS ENRAGED!','CHEFE EM FÚRIA!');
     const dy=power?13:0;
     if(f<.55){
       for(let i=0;i<12;i++){
         const rad=13+f*92,angle=i*tau/12+f;
         ellipse(Math.round(rad*Math.cos(angle)),Math.round(rad*Math.sin(angle)),2,2,i%3?col:'#fff')
       }
     }
     u.save();u.globalAlpha=Math.min(1,4*(1-f));
     if(!a.silent)text(message,240,64+dy-4*f,12,col,'center','Barlow',3);
     u.restore()
   }else if(k==='phago'){
     const p=heroes[d-1],q=Math.min(1,f*1.55);
     if(!a.prey){
       const prey=enemies.find(e=>!e[7]&&Math.abs(e[2]-a.x)<8&&e[15]>=40);
       a.prey=prey?prey[1]:'e1'
     }
     if(p&&q<1){
       c.translate(Math.round((p[2]-a.x)*q),Math.round((p[3]-p[4]-25-y)*q-12*Math.sin(Math.PI*q)));
       const r=18-16*q;c.scale(r/20,r/20);
       ellipse(0,0,23,22,'#76ffe57c');
       c.drawImage(assets[a.prey],14*112,0,112,96,-56,-63,112,96);
       c.strokeStyle=color(p[1]);c.lineWidth=3;
       c.beginPath();c.arc(0,0,23,-Math.PI*q,Math.PI*q);c.stroke();
     }
     text(tr('PHAGOCYTOSIS!','FAGOCITOSE!'),Math.max(34,Math.min(446,x)),y-43-12*f,10,ice,'center','Barlow',2.75)
   }else if(k==='opsonin'){
     text(tr('OPSONIZATION!','OPSONIZAÇÃO!'),Math.max(36,Math.min(444,x)),y-24-9*f,10,'#9de9ff','center','Barlow',3);
   }else if(k==='friendly'){
     text(tr('FRIENDLY FIRE','FOGO AMIGO')+'  −'+d,Math.max(54,Math.min(426,x)),y-17*f,11,'#ff9a80','center','Barlow',3);
   }else if(k==='break'){
     // Chips fan out from the impact. Keep the burst deterministic on both phones.
     const tint=['#e1a9ff','#ffdb53','#60ffde','#61afff'][d]||gold;
     for(let i=0;i<14;i++){
       const angle=i*2.4,side=Math.cos(angle),power=23+(i%5)*10;
       const dx=side*power*f,dy=(Math.sin(angle)*power*.6-33)*f+54*f*f;
       c.save();c.translate(Math.round(dx),Math.round(dy));c.rotate(angle+side*8*f);
       ellipse(0,0,4,3,'#311532');
       rect(c,-4,-2,i%3?7:4,2,i%4?tint:'#ffeabd');
       c.restore();
     }
     if(f<.27){
       c.globalAlpha=1-f/.27;
       for(let i=0;i<8;i++){c.rotate(tau/8);poly(c,'#fff5a1',0,-5,22+63*f,0,0,5)}
     }
   }else if(k==='lift'){
     for(let i=-1;i<=1;i+=2){
       const dx=i*16,dy=-35*f;
       rect(c,dx,dy,2,10,ice);rect(c,dx-2,dy+1,6,2,'#fff')
     }
   }else if(k==='special'&&d===1){
     const r=18+69*Math.sqrt(Math.min(1,f*3));
     ellipse(0,0,r,r*.55,'#55ffde20');
     mesh(r,'#93ffff',.85);
     for(let i=0;i<12;i++)ellipse(Math.cos(i*2.4)*r,Math.sin(i*2.4)*r*.55,2,2,'#ebffff');
     text('NETs',x,y-60-10*f,14,ice,'center','Barlow',3);
   }else if(k==='special'&&d===2){
     // CXCL8 is a signal. Neutrophils converge on the macrophage from both sides.
     for(let i=0;i<12;i++){
       const a=tau*i/12,r=15+((f*2+i%2*.28)%1)*90;
       ellipse(Math.cos(a)*r,Math.sin(a)*r*.42,3,2,i%2?'#ffd263':'#ff9977')
     }
     for(let i=0;i<4;i++){
       const dir=i%2?1:-1,dx=143-145*Math.min(1,f*1.7)+i*6;
       c.save();c.scale(-dir,1);c.translate(-Math.round(dx),i<2?0:33);
       c.drawImage(assets.p1,(f<.29?3:7)*112,0,112,96,-32,-49,64,55);
       c.restore()
     }
     text(tr('CXCL8  +  NEUTROPHILS','CXCL8  +  NEUTRÓFILOS'),Math.max(63,Math.min(417,x)),y-60-10*f,11,gold,'center','Barlow',3);
   }else if(k==='special'){
     const r=12+70*Math.sqrt(f),col=d<0?red:d===1?'#40fddd':gold;
     ellipse(0,0,r,r*.58,col+'38');
     c.lineWidth=4-f*3;c.strokeStyle=col;
     c.beginPath();c.ellipse(0,2,r,r*.42,0,0,tau);c.stroke();
     for(let i=0;i<12;i++){let t=i*tau/12+f*.55,b=Math.round(Math.cos(t)*r);
       let v=Math.sin(t)*r*.35;poly(c,i%3?'#fffdd2':col,b,v,b-4,v-5,b+2,v-14-26*f)}
   }else if(k==='pickup'||k==='revive'||k==='ko'){
     text(k==='pickup'?'+'+d:k==='ko'?tr('DEFEATED!','ELIMINADO!'):tr('REVIVED!','DE VOLTA!'),x,y-15*f,12,k==='ko'?gold:'#62ffe4','center','Barlow',2.5);
   }else if(k==='jump'){
     for(let i=0;i<6;i++)ellipse((i-2.5)*(3+7*f),-f*(i%2?4:9),4,2,'#fff1bf90');
   }else if(k==='swing'){
     c.scale(d||1,1);poly(c,'#fff4d4a0',-17+18*f,-2,12+12*f,-3,14+13*f,0);
   }else{
    const r=(k==='jab'?16:24)*(1-f*.4);
    c.rotate(.1+f*.2);
    for(let i=0;i<9;i++){c.rotate(tau/9);let l=r*(i%2?.7:1);
     poly(c,k==='hurt'?'#ff4343':'#ffb72a',4*f,3,l*(1+f),0,4*f,-3);
     poly(c,'#fffbea',0,2,l,0,0,-2);
     rect(c,Math.round(l*(1+f*1.8)),0,2,2,i%2?'#ffe465':'#fff');
    }
   }
   c.restore();
 }
 effects=effects.filter(a=>a.t<a.life)
}
function drawShot([,type,X,Y,dir,age],cam){
 const col=type?'#ff4387':'#ffbf34';
 c.save();c.translate(X-cam,Y-28);c.scale(dir,1);
 ellipse(0,28,9,2,'#09052178');
 for(let j=1;j<5;j++)ellipse(-j*6,(age+j)%4-2,6-j,5-j,col+'be');
 c.rotate(age*.22);
 for(let i=0;i<7;i++){c.rotate(tau/7);poly(c,col,3,-3,11,0,3,3)}
 ellipse(0,0,7,7,dark);ellipse(0,0,5.5,5.5,col);ellipse(-1,-1,3,3,'#fffee0');c.restore()
}
function warning(p,cam,t,dy=0){
 const x=p[2]-cam,y=p[3]+dy,dir=p[5],span=Math.max(0,dir===1?480-x:x);
 const col=p[16]===3?'#ffcf4e':'#ff5980',urgent=p[13]<15;
 c.save();c.translate(x,y);c.scale(dir,1);
 rect(c,0,-11,span,22,col+(urgent?'57':'2a'));
 for(const v of [-11,10])rect(c,0,v,span,1,col+'ca');
 for(let i=12+t%30;i<span-9;i+=30){
   poly(c,urgent?'#fffbc3':col,i,-4,i+4,-4,i+8,0,i+4,4,i,4,i+4,0);
 }
 c.restore()
}
function drawFighter(p,cam,t,held,stage,status,kids){
 let [id,kind,X,Y,h,dir,frame,hp,max,charge,chain,flash,inv,tell,revive,down,slam]=p;
 let x=Math.round(X-cam),y=Math.round(Y),hero=kind==='p1'||kind==='p2';
 if(!assets[kind]||x< -45||x>525)return;
 if(!hero&&down>=41)return;
 if(!hero&&down>19&&Math.floor(down/4)%2)return;
 const boss=kind==='boss',scale=boss?MareGame.champions[stage].scale:1;
 let high=boss?[70,69,73,70,72,71][stage]*scale:hero?(kind==='p1'?59:65):kind==='e3'?53:44,ty=y-h-high;
 const lift=held?Math.min(1,held[7]/8):0;
 if(held)ty=Math.min(ty,y-h-Math.round(62*lift)-props.sizes[held[1]][1]-3);
 c.save();c.translate(x,y-h);c.scale(dir*scale,scale);
 if(inv&&t%7<3&&flash===0)c.globalAlpha=.55;
 if(frame===18&&hero){
   for(let n=3;n>0;n--){c.globalAlpha=.15;c.drawImage(assets[kind],frame*112,0,112,96,-56-n*5,-86,112,96)}
   c.globalAlpha=1
 }
 if(flash>3)c.globalCompositeOperation='lighter';
 const pose=held?(lift>=.5?19:17):frame;
 c.drawImage(assets[kind],pose*112,0,112,96,-56,-86,112,96);
 c.restore();
 if(hp&&status)immunity(status,x,y-h,boss,high);
 if(held)props.paint(c,held[1],x+dir*10,y-h-Math.round(62*lift));
 if(hero){
   if(hp>0){
     const co=color(kind);
     poly(u,dark,x-5,ty-2,x,ty+3,x+5,ty-2);
     poly(u,co,x-4,ty-2,x,ty+1.7,x+4,ty-2);
     text(id+'P',x,ty-3,9,co,'center','Barlow',2.1);
   }else{
     rect(u,x-18,y-30,36,5,dark);meter(x-17,y-29,34,3,revive/60,'#62ffd6');
     text(kids?tr('HEALING!','JÁ VOLTO!'):tr('HELP!','AJUDE!'),x,y-33,10,'#fff','center','Barlow',2.5)
   }
 }else if(hp>0){
   if(kind!=='boss'&&(hp<max||tell)){
     rect(c,x-12,ty,24,4,dark);rect(c,x-11,ty+1,Math.max(1,Math.round(22*hp/max)),2,red)
   }
   if(tell){
     const ty2=Math.max(65,ty-(boss?0:5));
     if(slam>=3){
       const col=slam===3?'#ffe46d':'#ff6680',px=Math.max(19,Math.min(461,x));
       rect(u,px-19,ty2-14,38,14,dark);rect(u,px-19,ty2-1,38,1,col);
       text(slam===3?tr('TOXIN!','TOXINA!'):boss&&stage===5?tr('TRIPLE!','TRIPLO!'):tr('PULSE!','PULSO!'),px,ty2-3.7,10,col);
     }else{
       poly(u,'#ff3949',x,ty2-15,x+6,ty2-8,x,ty2-1,x-6,ty2-8);
       text('!',x,ty2-4.8,9,'white');
     }
   }
 }
}
function drawProp(o,cam,t,highlight,behind){
 const [,type,X,y,h,state,,age,dir]=o,x=Math.round(X-cam),[w,height]=props.sizes[type];
 if(state===2){
   const center=Math.round(y-h-height/2);
   c.save();c.translate(x,center);c.scale(dir,1);
   for(let i=-1;i<=1;i++)rect(c,-w/2-19+Math.abs(i)*8,i*7,21,2,i?'#ffdb9988':'#fff2bede');
   c.rotate(age*.19);
   props.paint(c,type,0,Math.round(height/2));c.restore();
   return
 }
 if(behind)c.globalAlpha=.56;
 props.paint(c,type,x,y);
 c.globalAlpha=1;
 if(highlight){
   const z=y-height-7+Math.round(2*Math.sin(t*.15));
   for(const d of [-1,1]){
     const edge=x+d*(w/2+3);
     rect(c,edge,y-12,2,12,'#6dffe6');
     rect(c,d===1?edge-5:edge,y,7,2,'#6dffe6');
   }
   if(!behind){
     poly(c,dark,x-8,z-4,x+8,z-4,x,z+5);
     poly(c,'#78ffe3',x-5,z-3,x+5,z-3,x,z+2)
   }
 }else if((t+o[0]*25)%145<17){
   const sx=x-Math.round(w*.27),sy=y-height+4;
   rect(c,sx,sy-4,1,9,'#fff3ac');rect(c,sx-3,sy,7,1,'#fff');
 }
}
function cytokine([type,X,y,left],cam,t,heroes){
 const x=X-cam;
 if(x< -30||x>510||left<90&&left%12<4)return;
 const s=signals[type-5],bob=Math.round(Math.sin(.1*t)*2);
 const overlap=heroes.some(p=>Math.abs(p[2]-X)<32&&Math.abs(p[3]-y)<30);
 c.save();
 if(overlap)c.globalAlpha=.56;
 ellipse(x,y,17,4,s.color+'77');
 ellipse(x,y-18+bob,16,16,s.color+'38');
 props.paint(c,type,x,y-5+bob);
 c.restore();
 if(!overlap)text(s.name,x,y-35+bob,10,s.color,'center','Barlow',2.8)
}
function item([a,b,r],cam,t){
 if(r<85&&r%10<4)return;
 let x=Math.round(a-cam),y=b-10+Math.round(2*Math.cos(t*.08));
 ellipse(x,b,10,3,'#13143275');props.paint(c,4,x,y+9);
}
function banner(title,small,co){
 poly(u,'#080b28ec',98,80,390,80,377,129,85,129);
 poly(u,co,90,80,98,80,85,129,77,129);
 poly(u,co,390,80,398,80,385,129,377,129);
 text(small,240,94,8,co,'center','Ox');
 u.save();u.translate(240,120);u.transform(1,0,-.12,1,0,0);
 text(title,0,0,27);u.restore();
}
// Extend only the scenery. World coordinates and the HUD always use the middle 480 px.
// Keep a single stage cached, with four spare pixels all around for impact shake.
const bleed=204,vertical=4;
let backdrop;
function wideLayer(image){
 const tile=document.createElement('canvas'),w=image.width;
 tile.width=w+bleed*2;tile.height=270+vertical*2;
 const ctx=tile.getContext('2d');
 ctx.imageSmoothingEnabled=false;ctx.translate(bleed,vertical);
 ctx.drawImage(image,0,0);
 ctx.save();ctx.scale(-1,1);
 ctx.drawImage(image,0,0,bleed,270,0,0,bleed,270);
 ctx.drawImage(image,w-bleed,0,bleed,270,-w-bleed,0,bleed,270);
 ctx.restore();
 ctx.setTransform(1,0,0,1,0,0);
 const span=tile.width;
 ctx.drawImage(tile,0,vertical,span,1,0,0,span,vertical);
 ctx.drawImage(tile,0,vertical+269,span,1,0,vertical+270,span,vertical);
 return tile;
}
function bossBar(p,stage){
 const hp=p[7]/p[8],co=hp<=.5?red:bossColors[stage];
 poly(u,'#08081eee',129,223,353,223,347,242,123,242);
 poly(u,co,129,223,133,223,127,242,123,242);
 poly(u,co,136,230,140,232,142,227,145,232,149,230,147,237,138,237);
 text(MareGame.champions[stage].name,153,236,9.6,co,'left');
 meter(205,229,113,7,hp,hp<.24?red:co);
 if(hp<=.5)text(tr('FURY','FÚRIA'),263,235,8,'white','center','Barlow',1.8);
 for(let n=1;n<8;n++)rect(u,205+113*n/8,229,.85,7,'#090a28a0');
 text(Math.ceil(hp*100)+'%',332,236,9.5,'#fff')
}
function draw(s,me,delta,kids=false){
 if(!s)return;
 const [tick,stage,wave,phase,timer,cam,score,total,shake,heroes,enemies,items,objects,shots,status=[],drops=[],boosts=[]]=s;
 const n=stage+1,level=MareGame.levels[stage];
 const x=Math.round(cam),t=tick,extra=(c.canvas.width-480)/2;
 // Android can reset the context when changing orientation or entering fullscreen.
 // Re-establish the logical 480 × 270 grid for all floating text and markers.
 u.setTransform(u.canvas.width/480,0,0,u.canvas.height/270,0,0);
 u.imageSmoothingEnabled=false;
 u.clearRect(0,0,480,270);
 c.imageSmoothingEnabled=false; // Resizing the canvas resets this flag.
 c.save();
 c.translate(extra,0);
 let jitter=Math.round(shake*.63);
 if(jitter)c.translate(t%2?-jitter:jitter,t%3?Math.ceil(jitter/2):-jitter);
 if(!backdrop||backdrop.stage!==n){
   const scenery=g.FuryTissues.build(stage);
   Object.assign(assets,g.FuryPathogens.build(stage));
   backdrop={stage:n,far:wideLayer(scenery.far),near:wideLayer(scenery.near)}
 }
 // Shorten distant travel on wide screens so landmarks don't repeat at the edges.
 const inset=Math.min(100,Math.round(extra/2));
 const farX=inset+Math.round(x*(320-2*inset)/(480*(waves-1)));
 const breath=stage===1?3+Math.sin(t*.042)*3:0;
 c.drawImage(backdrop.far,-bleed-farX,-vertical-breath,backdrop.far.width,backdrop.far.height+breath*1.8);
 c.drawImage(backdrop.near,-bleed-x,-vertical);
 for(let i=0;i<26;i++){
   let sx=Math.floor((i*157+t*.29+4900-x*.2)%492),sy=Math.floor(172-(i*57+t*.17)%128);
   for(let dx=sx-492;dx<480+extra+vertical;dx+=492){
     if(dx>=-extra-vertical)rect(c,dx,sy,i%3===0?2:1,1,i%2?'#fff7c18c':'#ffc98280');
   }
 }
 // Keep waiting reinforcements and their shadows off the extended scenery.
 const active=enemies.filter(p=>{
   const px=p[2]-x;
   return px>=-45&&px<=525&&(p[6]>=2||(px>=0&&px<=480));
 });
 const mine=heroes[me]||heroes[0],usable=mine[7]>0&&(phase==='fight'||phase==='go');
 // On wide phones the wings extend the scenery beyond the playable area.
 // Reveal the next set of objects only as players advance toward that section.
 const visible=objects.filter(o=>o[5]!==0||Math.abs(o[2]-x-240)<270);
 const carrying=p=>visible.find(o=>o[5]===1&&o[6]===p[0]);
 const held=carrying(mine);
 let target=null,best=Infinity;
 for(const o of visible){
   if(o[5]===1)continue;
   const px=o[2]-x;
   ellipse(px,o[3],props.sizes[o[1]][0]*.54,4,o[5]?'#0d0a285c':'#10091e9e');
   if(usable&&!held&&!mine[4]&&!o[5]&&px>=0&&px<=480){
     const dist=MareGame.reach(mine[2],mine[3],o[2],o[3]);
     if(dist<best){best=dist;target=o}
   }
 }
 punchMode(!usable?'':held?'toss':target?'grab':'');
 let units=heroes.concat(active).sort((a,b)=>a[3]-b[3]);
 for(let p of units){
    const px=p[2]-x;
    if(p[13]&&p[16]>=3){
      warning(p,x,t);
      if(p[1]==='boss'&&stage===5){warning(p,x,t,-19);warning(p,x,t,19)}
    }
    if(p[13]&&(p[16]===1||p[16]===2)){
      const slam=p[16]===1,[reach,depth]=MareGame.dangerZone(p[1],stage,slam);
      c.save();c.translate(Math.round(px),p[3]);c.scale(p[5],1);
      const start=slam?-reach:-3;
      rect(c,start,-depth,reach-start+1,depth*2+1,t%8>3?'#ff003881':'#fa173353');
      c.lineWidth=1;c.strokeStyle='#ff7e78';
      c.strokeRect(start-.5,-depth-.5,reach-start+1,depth*2+1);
      if(slam){
        ellipse(0,0,reach,depth,'#ff153143');
      }else for(let dx=5+Math.floor(t%23);dx<reach-10;dx+=23){
        poly(c,'#ffdfb3b0',dx,-6,dx+7,0,dx,6,dx+4,6,dx+11,0,dx+4,-6);
      }
      c.restore();
    }
    const boss=p[1]==='boss';
    ellipse(px,p[3],boss?39:19,boss?7:4,'#07052280');
 }
 const layers=units.concat(visible.filter(o=>!o[5])).sort((a,b)=>a[3]-b[3]);
 for(let p of layers){
   if(p.length===9){
     const behind=heroes.some(q=>q[3]<=p[3]&&Math.abs(q[2]-p[2])<26&&Math.abs(q[3]-p[3])<33);
     drawProp(p,x,t,p===target,behind)
   }else drawFighter(p,x,t,carrying(p),stage,status.find(v=>v[0]===p[0]),kids)
 }
 for(let a of items)item(a,x,t);
 for(const drop of drops)cytokine(drop,x,t,heroes);
 for(let o of visible)if(o[5]===2)drawProp(o,x,t);
 for(let s of shots)drawShot(s,x);
 fx(delta,x,heroes,enemies);c.restore();
 let grad=c.createLinearGradient(0,0,0,48);grad.addColorStop(0,'#07072280');grad.addColorStop(1,'#08082400');rect(c,0,0,c.canvas.width,48,grad);
 scoreboard(heroes,me,score,level,wave,boosts);
 let boss=enemies.find(p=>p[1]==='boss');
 if(boss&&boss[7])bossBar(boss,stage);
 if(phase==='intro')banner(level,'0'+n+'   /   06     •     '+invaders[stage],gold);
 if(phase==='clear')banner(clearTitles[stage],tr('+ 1,000  POINTS','+ 1.000  PONTOS'),'#60ffeb');
 if(phase==='go'){
    let j=3*Math.sin(timer*.13);
    poly(u,gold,369+j,88,436+j,88,436+j,81,457+j,100,436+j,119,436+j,112,363+j,112);
    text(tr('GO!','AVANCE'),403+j,105,15,dark);
 }
 if(phase==='fight'&&heroes.some(p=>p[7]===0)){
   const hint=kids?tr('Unlimited lives  ·  Automatic revival','Vidas infinitas  ·  Retorno automático'):tr('Stay close to revive your teammate','Fique perto do parceiro para reanimá-lo');
   text(hint,240,253,8,'#fff','center','Ox',2.8);
 }
 else if(phase==='fight'&&stage===5&&boss&&boss[13]&&boss[16]===4)text(tr('Triple pulse! Jump as it hits.','Pulso triplo! Pule quando ele chegar.'),240,254,9,'#ffef9b','center','Ox',2.7);
 else if(phase==='fight'&&(shots.length||enemies.some(e=>e[13]&&e[16]>=3)))text(tr('Jump or change lanes!','Pule ou saia da faixa!'),240,254,9.5,'#ffef9b','center','Ox',2.7);
 else if(phase==='fight'&&enemies.some(e=>e[13]&&e[16]))text(tr('Jump or leave the red zone!','Pule ou saia da área vermelha!'),240,253,8,'#fff','center','Ox',2.6);
 else if(usable&&(held||target)){
   const hint=held&&heroes.length===2?tr('Watch out for your teammate!','Cuidado com o parceiro ao lançar!'):
     held?(keyboard.matches?tr('Aim and press J to throw','Mire e aperte J para lançar'):tr('Aim and tap THROW','Mire e toque em LANÇAR')):
     propNames[target[1]]+'  •  '+(keyboard.matches?tr('J to grab','J para pegar'):tr('Tap GRAB','Toque em PEGAR'));
   text(hint,240,254,held&&heroes.length===2?8.7:10,held?'#ffdf79':'#87ffed','center','Ox',3)
 }
 else if(phase==='fight'&&drops.length&&drops[0][3]>670){
   const s=signals[drops[0][0]-5];
   text(tr('Step on ','Pise em ')+s.name+'  ·  '+s.label,240,254,10.5,s.color,'center','Barlow',3);
 }
 else if(phase==='fight'&&stage===0&&wave===0&&tick<510)
   text(objects.length===waves*3&&!objects.some(o=>o[5])?tr('Move close to grab an item','Chegue perto dos objetos para pegá-los'):tr('Hold attack for a combo','Segure o ataque para fazer um combo'),240,253,8.6,'#fff','center','Ox',2.8);
 $('.power').classList.toggle('full',mine[9]===100);
 if(phase==='fight'&&mine[9]===100&&mine[7]&&stage===0&&tick%130<82&&!effects.some(e=>e.k==='frenzy'||e.k==='cytokine'))
   text(mine[1]==='p1'?tr('NETs READY','NETs PRONTAS'):tr('CXCL8 READY','CXCL8 PRONTA'),240,64,12,gold,'center','Barlow',2.6)
}
function reset(){
 effects=[];punchMode('');
 for(const ctx of [c,u]){
   ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,ctx.canvas.width,ctx.canvas.height);
 }
 players[0](null,false);players[1](null,false);
 put(scoreEl,'000000');put(stageEl,'');$('.power').classList.remove('full')
}
g.MareDraw={ready,draw,effect,reset,portrait};
})(window);
