/* Innate Fury. The first phone owns the world. Steps are 1/60 second.
   Inputs may be short taps, so button edges are buffered independently. */
(function(g){
'use strict';
const tr=g.FuryI18n?.t||((en,pt)=>en);
const clamp=(n,l,h)=>Math.max(l,Math.min(h,n)), near=(x,y,d)=>Math.abs(x-y)<=d;
const left=1,right=2,up=4,down=8,punch=16,kick=32,jump=64,power=128;
// First group / reserve, in order of arrival.
const kinds={1:'e1',2:'e2',3:'e3',b:'blade',p:'pulse',X:'boss'};
const tables=[
 ['b12/1','12p/21','31b/12','2p12/31','X1/2b'],
 ['2p2/11','3b1/21','2b12/3p','31p2/12b','X21/b2'],
 ['31b/p2','23p1/12','b2p1/31','3b12/23p','X1b/23'],
 ['b21/32p','13p2/2b','2b32/13p','3p12/b23','X2p/31b'],
 ['3p12/2b','2b31/p23','3p2b/121','23b3/2p31','X13/2p2'],
 ['b32p/123','32p3/b21','2p3b/213p','33b2/p321','X2b/31p2']
].map(row=>row.map(cell=>cell.split('/').map(line=>Array.from(line,n=>kinds[n]))));
const waves=tables[0].length;
// Display strings stay local. Both peers play the same numbered stages.
const levels=[
 tr('SKIN','PELE'),tr('ALVEOLI','ALVÉOLOS'),tr('ORAL MUCOSA','MUCOSA ORAL'),
 tr('INTESTINE','INTESTINO'),tr('LIVER','FÍGADO'),tr('BLOODSTREAM','SANGUE')
];
const invaders=[
 tr('STAPHYLOCOCCI AND STREPTOCOCCI','ESTAFILOCOCOS E ESTREPTOCOCOS'),
 tr('PNEUMOCOCCI','PNEUMOCOCOS'),'CANDIDA',tr('SALMONELLA','SALMONELAS'),
 tr('AMOEBAE','AMEBAS'),tr('MENINGOCOCCI','MENINGOCOCOS')
];
const signals=[
 {name:'IFN-γ',color:'#ffad58',label:tr('ATTACK +40%','ATAQUE +40%')},
 {name:'GM-CSF',color:'#69e5ff',label:tr('DAMAGE TAKEN −40%','DANO RECEBIDO −40%')},
 {name:'TNF',color:'#ff80df',label:tr('SPECIAL CHARGE ×2','CARGA ESPECIAL ×2')}
];
const duration=720;
const champions=[
 {name:'KING STAPH',hp:220,scale:1.60,pace:1.03},
 {name:tr('CAPSULE','CÁPSULA'),hp:275,scale:1.68,pace:1.15},
 {name:'HIFAZILLA',hp:350,scale:1.76,pace:1.15},
 {name:'FLAGELAR',hp:385,scale:1.69,pace:1.27},
 {name:'AMEBOSS',hp:420,scale:1.74,pace:1.18},
 {name:'MENINGO X',hp:515,scale:1.76,pace:1.24}
];
// Granule, defensins, fibrin and C3b. Coordinates are the base of each
// sprite, on the same walking plane as the fighters.
const layouts=[
 [[1,62,179],[0,188,198],[2,331,178]],
 [[0,73,212],[2,279,180],[1,358,208]],
 [[1,136,174],[0,279,204],[2,404,176]],
 [[3,72,211],[1,193,176],[0,359,210]],
 [[3,104,173],[1,295,211],[2,422,179]],
 [[0,84,204],[3,266,177],[1,386,208]],
 [[0,78,178],[3,197,209],[1,383,181]],
 [[2,114,180],[0,279,211],[3,430,178]],
 [[3,80,214],[0,266,185],[0,396,211]]
];
const placements=[[0,1,2,4,8],[3,4,5,7,2],[6,7,8,3,0],[1,4,6,2,5],[7,3,1,0,4],[5,2,7,4,8]];
function propsFor(stage){
 return placements[stage].flatMap((layout,wave)=>layouts[layout].map(([type,x,y],j)=>
   ({id:wave*3+j,type,x:x+480*wave,y,h:0,state:0,owner:0,age:0,dir:1})))
}
// Horizontal speed, damage, width and depth of the burst on impact.
const throws=[[8.5,49,42,23],[10,34,27,17],[7.8,43,57,28],[9,40,37,21]];
const friendlyDamage=[15,10,14,12];
const distanceMoves={
 knife:{type:0,wind:41,duration:69,speed:3.7,damage:8,frame:8},
 shot:{type:1,wind:49,duration:75,speed:5.4,damage:10,frame:6}
};
function reach(x,y,px,py){
 const dx=Math.abs(Math.round(x)-px),dy=Math.abs(Math.round(y)-py);
 return dx<=32&&dy<=17?dx+dy*1.5:Infinity;
}
// Keep the original difficulty IDs for room messages and saved records.
const KIDS=3;
const tuning=[
 {pace:1.11,damage:1.11,rest:.82,hp:1.06,extraAttackers:0,heal:32,shotSpeed:1},
 {pace:1.23,damage:1.24,rest:.66,hp:1.13,extraAttackers:1,heal:28,shotSpeed:1.04},
 {pace:1.36,damage:1.42,rest:.46,hp:1.21,extraAttackers:1,heal:24,shotSpeed:1.08},
 {pace:.82,damage:.5,rest:1.35,hp:.72,extraAttackers:-1,heal:48,shotSpeed:.75}
];
const stats={p1:[120,1.99],p2:[134,1.84],e1:[40,.83],e2:[44,1.19],e3:[96,.78],blade:[36,.97],pulse:[40,.87],boss:[340,1.12]};
const moves={ // preparation, total, reach, damage, recoil, frames
 jab:[4,15,39,10,4,6,7], cross:[5,17,43,13,6,8,9], fin:[7,26,49,23,26,10,11],
 kick:[9,27,49,18,15,10,11], fly:[2,23,50,24,22,12,13], special:[6,36,80,42,35,10,18],
 poke:[25,53,38,8,8,6,7], heel:[20,50,49,8,13,10,11], heavy:[34,70,46,15,18,8,9],
 rush:[28,68,36,13,20,8,9],crush:[42,81,68,23,28,10,18], hook:[24,58,46,13,12,8,9]
};
// Use the same distances for collision and for the advance warning on both phones.
const chargeTime=14,chargeStep=(kind,stage)=>stage===3&&kind==='boss'?10.5:6.3;
const dangerZone=(kind,stage,slam)=>slam?[moves.crush[2],35]:
  [Math.ceil(chargeTime*chargeStep(kind,stage)+moves.rush[2]+(kind==='boss'?12:0)),16];
function unit(kind,x,y,id,slot){
 const s=stats[kind];
 return {id,kind,x,y,slot,hp:s[0],max:s[0],speed:s[1],dir:slot>=0?1:-1,h:0,v:0,walk:0,frame:0,
    move:'',age:0,inv:0,stun:0,recoil:0,delay:0,combo:0,chain:0,window:0,meter:slot>=0?50:0,down:0,
    revive:0,hit:0,flash:0,tell:0,buttons:0,buffer:0,bufTime:0,applied:false,entered:slot>=0,net:0,mark:0,fibrin:0,buffs:[0,0,0],fury:false,turn:0,carry:null};
}
class Game{
 constructor(two=false,choice=0,stage=0,base=0,difficulty=0){
   this.difficulty=Number.isInteger(difficulty)&&tuning[difficulty]?difficulty:0;
   this.kids=this.difficulty===KIDS;
   this.rules=tuning[this.difficulty];
   this.attackLimit=(two?3:2)+this.rules.extraAttackers;
   this.two=two;this.choice=choice;this.score=this.base=base;this.total=0;this.baseTotal=0;this.id=0;this.events=[];this.shake=0;
   this.begin(stage);
 }
 begin(stage){
   this.base=this.score;this.baseTotal=this.total;this.stage=stage;this.wave=0;this.cam=0;this.enemies=[];this.items=[];this.backup=[];
   this.heroes=[unit(this.choice?'p2':'p1',146,197,1,0)];
   this.shots=[];this.shotID=0;this.cytokines=[];this.shake=0;
   if(this.two)this.heroes.push(unit('p2',95,179,2,1));
   this.props=propsFor(stage);
   this.tick=0;this.phase='intro';this.timer=112;this.id=10;this.count=0;this.events=[];this.freeze=0;
   this.fx('start',240,110,0);
 }
 press(i,m){
   const p=this.heroes[i]; if(!p)return;
   let edges=m&~p.buttons&240; p.buttons=m;
   if(edges){p.buffer|=edges; p.bufTime=11}
 }
 fx(t,x,y,d){this.events.push([t,Math.round(x),Math.round(y),d||0]); if(this.events.length>30)this.events.shift()}
 foe(kind,fromLeft,index=0){
   const x=this.cam+(fromLeft?-16-index*22:496+index*23);
   const e=unit(kind,x,[190,212,172,196,205][index%5],++this.id,-1);
   const boss=kind==='boss';
   if(boss){
     const profile=champions[this.stage];e.max=profile.hp;e.speed=profile.pace;
     this.fx('danger',this.cam+240,84,this.stage)
   }
   e.dir=fromLeft?1:-1;
   e.delay=Math.round((25+index*10)*this.rules.rest);
   e.speed=(e.speed+.04*this.stage)*this.rules.pace;
   const team=this.two?(boss?1.65:1.18):1;
   e.max=e.hp=Math.round(e.max*team*this.rules.hp*(1+this.stage*.038));
   return e
 }
 spawn(){
   this.shots=[];
   let [roster,reserve]=tables[this.stage][this.wave].map(a=>a.slice());
   if(this.two){
     roster.splice(1,0,this.stage===0?'e1':'e2');
     reserve.push(this.wave===waves-1||this.stage>=3?'e3':'e2');
   }
   if(this.difficulty===2)reserve.push((this.stage+this.wave)%2?'e2':'pulse');
   this.backup=reserve;
   this.enemies=roster.map((kind,i)=>this.foe(kind,i%2===1,i));
   this.phase='fight';this.timer=0;this.count=0;
   this.cytokines=[];
   this.signal(0);
   this.fx('wave',this.cam+240,95,this.wave);
 }
 signal(second){
   const type=5+(this.stage+this.wave+second)%signals.length;
   const points=[263,181,201,279,219,177,267,190,183];
   const x=points[placements[this.stage][this.wave]];
   this.cytokines.push({type,x:this.cam+(second?(x<225?342:135):x),y:second?211:190,t:900})
 }
 collect(){
   for(const item of this.cytokines){
     item.t--;
     if(!this.heroes.some(p=>p.hp&&p.h<9&&near(item.x,p.x,22)&&near(item.y,p.y,16)))continue;
     // Both players can respond to the same signal if they stay together.
     for(const p of this.heroes)if(p.hp&&near(item.x,p.x,82)&&near(item.y,p.y,39))
       p.buffs[item.type-5]=duration;
     this.fx('cytokine',item.x,item.y-40,item.type);
     item.t=0
   }
   this.cytokines=this.cytokines.filter(o=>o.t>0)
 }
 act(p,name){p.move=name;p.age=0;p.applied=false;p.walk=0;p.tell=0;p.turn++}
 hit(a,b,m,projectile=null){
   if(b.hp<=0||b.inv>0)return;
   const hero=b.slot>=0, special=!projectile&&(a.move==='special'||a.move==='crush');
   const friendly=hero&&a.slot>=0;
   const sign=projectile?projectile.dir:b.x===a.x?a.dir:Math.sign(b.x-a.x);
   if(b.carry)this.drop(b);
   const solid=b.kind==='boss'||b.kind==='e3';
   let dmg=m[3]; if(!hero&&a.kind==='p2')dmg=Math.ceil(dmg*1.09);
   // NETs trap survivors. Opsonization boosts the next close contact.
   if(!hero&&special&&a.kind==='p1')b.net=b.kind==='boss'?44:96;
   if(!hero&&projectile){
     if(projectile.type===2)b.fibrin=b.kind==='boss'?36:75;
     if(projectile.type===3)b.mark=360;
     // Let players see a healthy small target get trapped or tagged before a finisher.
     if((projectile.type===2||projectile.type===3)&&b.hp===b.max)
       dmg=Math.min(dmg,Math.ceil(b.max*.75));
   }
   const contact=!hero&&!special&&!projectile;
   if(contact&&b.mark){dmg+=Math.ceil(dmg*.65);b.mark=0;this.fx('opsonin',b.x,b.y-55,0)}
   if(!hero&&a.buffs[0])dmg=Math.round(dmg*1.4);
   if(hero&&(!friendly||this.kids))dmg=Math.round(dmg*this.rules.damage*(a.fury?1.15:1));
   if(hero&&b.buffs[1])dmg=Math.max(1,Math.round(dmg*.60));
   b.hp=Math.max(0,b.hp-dmg);b.flash=6;
   if(b.kind==='boss'&&!b.fury&&b.hp>0&&b.hp<=b.max*.5){
     b.fury=true;b.speed*=1.21;
     this.fx('frenzy',b.x,b.y-74,this.stage);
     if(this.stage===4)this.backup.unshift('e2','e1');
   }
   // Armored rushes can be stopped with a special or a well-timed flying kick.
   let armor=solid&&b.hp>0&&!special&&!projectile&&a.move!=='fly'&&(
     (b.move==='crush'||b.move==='rush') ||
     (b.move==='heavy'&&b.age>8&&a.move!=='kick') ||
     (b.kind==='boss'&&b.move==='hook'&&b.age>4)
   );
   if(!armor){
     b.recoil=sign*m[4]*.18*(b.kind==='boss'?.38:1);b.move='';b.tell=0;
     b.stun=hero?16:(b.kind==='boss'?6:m[4]>=20?23:12);
     b.delay=hero?0:(b.kind==='boss'?5:9);b.combo=0;
   }
   if(hero){
     b.inv=49;b.chain=0;b.window=0;
     if(friendly)this.fx('friendly',b.x,b.y-68,dmg);
     else b.meter=clamp(b.meter+(b.buffs[2]?28:14),0,100)
   }
   else{
     if(projectile||a.move!=='special')a.meter=Math.min(100,a.meter+(a.buffs[2]?20:10));
     a.chain++;a.window=85;this.score+=dmg*5+Math.min(9,a.chain)*5;
   }
   this.fx(hero?'hurt':special?'smash':m[4]>=15?'kick':'jab',b.x,b.y-31-b.h,sign);
   this.shake=Math.max(this.shake,special?6:hero?3:m[4]>=15?3:1);this.freeze=Math.max(this.freeze,special?4:2);
   if(!b.hp){
     b.down=1;b.stun=0;b.move='';b.tell=0;b.frame=15;b.v=2.4;b.recoil=hero&&this.kids?0:sign*2.8;
     if(!hero){
       this.score+=b.kind==='boss'?1500:b.kind==='e3'?350:200;
       this.count++;this.total++;
       if(contact&&!solid){
         // Small targets are engulfed. Larger ones keep the knockdown animation.
         b.down=41;this.fx('phago',b.x,b.y-22,a.id)
       }else this.fx('ko',b.x,b.y-45,0);
       if(this.count===2&&(this.two||this.wave===2||this.wave===waves-1))this.signal(1);
       if(this.count===2||(this.count===5&&this.two))
         this.items.push({x:clamp(b.x,this.cam+60,this.cam+420),y:b.y,t:540});
     }
   }
 }
 ranged(p,move){
   p.age++;p.tell=Math.max(0,move.wind-p.age);
   // Direction and lane stay locked during the warning. A hit can interrupt it.
   p.frame=p.tell?move.frame:p.age<move.wind+13?9:0;
   if(p.age===move.wind){
     const offset=p.kind==='boss'?40:26;
     const lanes=p.kind==='boss'&&this.stage===5?[-19,0,19]:[0];
     for(const dy of lanes)this.shots.push({id:++this.shotID,x:p.x+offset*p.dir,y:p.y+dy,dir:p.dir,age:0,move,source:p});
     this.fx(p.move,p.x+offset*p.dir,p.y-29,p.dir);
   }
   if(p.age>=move.duration){
     p.move='';p.delay=Math.round((p.kind==='boss'?15:58)*this.rules.rest);
   }
 }
 stepShots(){
   this.shots=this.shots.filter(s=>{
     s.x+=s.dir*s.move.speed*(this.rules.shotSpeed+.018*this.stage);s.age++;
     const target=this.heroes.find(p=>p.hp&&!p.inv&&p.h<22&&near(p.x,s.x,14)&&near(p.y,s.y,11));
     if(target){
       this.hit(s.source,target,[0,0,0,s.move.damage,12],s);
       return false;
     }
     return s.x>=this.cam-10&&s.x<=this.cam+490
   })
 }
 attack(p,targets){
   if(distanceMoves[p.move]){this.ranged(p,distanceMoves[p.move]);return}
   const m=moves[p.move];if(!m)return;
   p.age++;
   const area=p.move==='special'||p.move==='crush',air=p.move==='fly',rush=p.move==='rush';
   if(rush&&p.age>=m[0]&&p.age<m[0]+chargeTime&&!p.applied)p.x+=p.dir*chargeStep(p.kind,this.stage);
   p.frame=p.age<m[0]||p.age>m[1]-5?m[5]:m[6];
   if(p.slot<0&&p.age<m[0])p.tell=m[0]-p.age;else p.tell=0;
   // MAC signals with CXCL8. Recruited cells hit once, as they close in.
   const recruit=p.move==='special'&&p.kind==='p2';
   if(p.age===m[0]) {
     if(area)this.fx('special',p.x,p.y-19,p.slot===0&&p.kind==='p1'?1:p.slot<0?-1:2);
     else if(p.slot>=0)this.fx('swing',p.x+p.dir*24,p.y-p.h-31,p.dir);
   }
   if(p.age>=(recruit?14:m[0])&&!p.applied&&(!rush||p.age<m[0]+chargeTime)){
     for(let t of targets){
       const dx=(t.x-p.x)*p.dir;
       const extra=(t.kind==='boss'?18:p.kind==='boss'&&!area?12:0)+(recruit?28:0);
       if(t.hp<=0||t.inv>0||(!area&&dx< -9)||Math.abs(dx)>m[2]+extra)continue;
       if(!near(t.y,p.y,area?35:air||t.kind==='boss'?21:16))continue;
       if(t.h>(area?30:17)||p.h>(air?46:29))continue;
       this.hit(p,t,m);p.applied=true;
     }
     if(!air&&!rush)p.applied=true;
   }
   if(p.age>=m[1]){
     p.move='';p.tell=0;
     if(p.slot<0)p.delay=Math.round((p.kind==='boss'?11:28+(p.id%3)*9)*this.rules.rest);
   }
 }
 physics(p){
   if(p.h||p.v){p.h+=p.v;p.v-=.256;if(p.h<=0){p.h=p.v=0;if(p.move==='fly')p.move=''}}
   if(p.recoil){p.x+=p.recoil;p.recoil*=.82;if(Math.abs(p.recoil)<.07)p.recoil=0}
   for(let key of ['delay','inv','flash','window','bufTime','stun','net','mark','fibrin'])if(p[key]>0)p[key]--;
   if(p.fury&&p.delay>0)p.delay--;
   if(p.slot>=0)for(let k=0;k<3;k++)if(p.buffs[k])p.buffs[k]--;
   if(!p.window)p.combo=p.chain=0;if(!p.bufTime)p.buffer=0;
   if(!p.hp){p.down++;p.frame=p.down<18?15:16;p.tell=0;return false}
   if(p.stun){p.frame=14;return false}
   return true;
 }
 lift(p){
   let obj=null,best=Infinity;
   for(const o of this.props){
     if(o.state||o.x<this.cam||o.x>this.cam+480)continue;
     const d=reach(p.x,p.y,o.x,o.y);
     if(d<best){best=d;obj=o}
   }
   if(!obj)return false;
   p.carry=obj;p.combo=0;p.buffer&=~punch;
   obj.state=1;obj.owner=p.id;obj.age=0;
   this.fx('lift',obj.x,obj.y-12,obj.type);
   return true;
 }
 drop(p){
   Object.assign(p.carry,{state:0,owner:0,x:Math.round(clamp(p.x-p.dir*16,this.cam+16,this.cam+464)),
     y:Math.round(p.y),h:0,age:0,dir:1});
   p.carry=null;
 }
 toss(p){
   const o=p.carry,speed=throws[o.type][0];
   p.carry=null;p.buffer&=~punch;
   this.act(p,'toss');
   // Slight depth assist in the direction the player chose. Once released,
   // the trajectory is fixed, even if the thrower turns around or takes a hit.
   let aim=0,closest=Infinity;
   for(const e of this.enemies){
     const dx=(e.x-p.x)*p.dir,dy=e.y-p.y;
     if(!e.hp||dx<0||dx>speed*39||Math.abs(dy)>34)continue;
     const d=dx+Math.abs(dy)*2;
     if(d<closest){closest=d;aim=clamp(dy/Math.max(1,dx/speed),-1.65,1.65)}
   }
   Object.assign(o,{state:2,age:0,x:p.x+p.dir*13,y:p.y,h:p.h+35,dir:p.dir,vy:aim,v:1.6});
   this.fx('toss',o.x,o.y-o.h-14,p.dir);
 }
 stepProps(){
   for(const o of this.props){
     if(!o.state)continue;
     const p=this.heroes[o.owner-1];
     o.age++;
     if(o.state===1)continue; // Follow the carrier after scrolling and bounds checks.
     const [speed,dmg,wide,deep]=throws[o.type];
     o.x+=o.dir*speed;o.y=clamp(o.y+o.vy,167,219);o.h+=o.v;o.v-=.15;
     // A teammate can intercept a throw, but never auto-aim toward them.
     const ally=this.heroes[1-p.slot];
     const exposed=ally&&ally.hp&&!ally.inv&&ally.h<22&&(ally.x-o.x)*o.dir>=-14;
     const touches=e=>near(e.x,o.x,o.type===2?30:24)&&near(e.y,o.y,o.type===2?22:17)&&o.h<57+e.h;
     const collided=(exposed&&touches(ally))||this.enemies.some(e=>e.hp&&touches(e));
     if(!collided&&o.h>0&&o.x>this.cam-20&&o.x<this.cam+500)continue;
     o.state=-1;
     if(o.h<60)for(const e of this.enemies){
       if(e.hp&&near(e.x,o.x,wide)&&near(e.y,o.y,deep))
         this.hit(p,e,[0,0,0,dmg,27],o);
     }
     if(exposed&&o.h<60&&near(ally.x,o.x,wide)&&near(ally.y,o.y,deep))
       this.hit(p,ally,[0,0,0,friendlyDamage[o.type],20],o);
     this.fx('break',o.x,o.y-Math.max(0,o.h)-11,o.type);
     this.shake=Math.max(this.shake,collided?4:2);
   }
   this.props=this.props.filter(o=>o.state>=0);
 }
 player(p){
   if(!this.physics(p))return;
   const b=p.buttons,action=b|p.buffer,dx=Number(!!(b&right))-Number(!!(b&left)),dy=Number(!!(b&down))-Number(!!(b&up));
   if(!p.move){
     if(dx)p.dir=dx;
     if((p.buffer&jump)&&!p.h&&!p.v){p.v=4.6;p.buffer&=~jump;this.fx('jump',p.x,p.y,0)}
     if((action&power)&&p.meter>=100&&!p.h&&!p.v){
        if(p.carry)this.drop(p);
        this.act(p,'special');p.meter=0;p.inv=this.kids?Math.max(42,p.inv):42;p.combo=0;p.buffer=0;
     }else if((p.buffer&punch)&&p.carry){
       this.toss(p);
     }else if((action&kick)||(!p.carry&&(action&punch))){
       // Only a fresh press can pick up or throw. Holding punch still combos.
       if(!(action&kick)&&(p.buffer&punch)&&!p.h&&!p.v&&this.lift(p))return;
       if(p.carry)this.drop(p);
       let best=null,dist=90;
       for(let e of this.enemies){
         let d=Math.abs(e.x-p.x)+Math.abs(e.y-p.y)*1.6;
         if(e.hp&&d<dist&&(!dx||(e.x-p.x)*dx>-5)){dist=d;best=e}
       }
       if(best){p.dir=Math.sign(best.x-p.x)||p.dir;if(near(best.y,p.y,23))p.y+=clamp(best.y-p.y,-7,7)}
       if(p.h||p.v)this.act(p,'fly');
       else if(action&kick){this.act(p,'kick');p.combo=0}
       else{this.act(p,['jab','cross','fin'][p.combo]);p.combo=(p.combo+1)%3;p.window=54}
       p.buffer&=~(punch|kick);
     }
   }
   if(p.move==='toss'){
     p.frame=p.age<8?9:8;
     if(++p.age>=13)p.move='';
     return;
   }
   if(!p.move||p.h||p.v){
     let v=p.speed*(dx&&dy?.79:1)*(p.carry ? .87 : 1);
     p.x+=dx*v;p.y=clamp(p.y+dy*v*.75,167,219);
     if(dx||dy){p.walk+=v;p.frame=2+Math.floor(p.walk/9)%4}
     else p.frame=(this.tick>>4)&1;
     if(p.h||p.v)p.frame=12;
   }else if(p.move!=='special'){
     p.x+=dx*.49+(p.age<4?p.dir*1.1:0);
     p.y=clamp(p.y+dy*.55,167,219);
   }
   if(p.move)this.attack(p,this.enemies);
 }
 enemy(e){
   if(!this.physics(e))return;
   if(e.net||e.fibrin){e.frame=14;return}
   if(e.move){this.attack(e,this.heroes);return}
   let target=null,dist=9999;
   for(let p of this.heroes)if(p.hp){
     let d=Math.abs(p.x-e.x)+Math.abs(p.y-e.y)*1.4;
     if(p.slot!==(e.id%2))d+=48;
     if(d<dist){target=p;dist=d}
   }
   if(!target)return;
   const dx=target.x-e.x,dy=target.y-e.y,boss=e.kind==='boss',big=e.kind==='e3';
   e.dir=Math.sign(dx)||e.dir;
   const reach=boss?52:e.kind==='e2'?41:big?36:31;
   let ready=near(dx,0,reach)&&near(dy,0,12);
   let doing=this.enemies.filter(n=>n.hp&&n.move&&n!==e).length;
   const ranged=e.kind==='blade'||e.kind==='pulse';
   const charge=boss&&this.stage>0&&(this.stage===5||this.stage===1&&e.turn%2===0||
       this.stage!==1&&this.stage!==3&&e.turn%3===1);
   const far=Math.abs(dx);
   if((ranged||charge)&&!e.delay&&e.entered&&far>=83&&far<=285&&Math.abs(dy)<=10&&
      doing<this.attackLimit&&!this.enemies.some(q=>q!==e&&q.tell&&distanceMoves[q.move])){
     this.act(e,e.kind==='blade'?'knife':'shot');this.attack(e,this.heroes);return;
   }
   if((boss||big)&&!e.delay&&e.entered&&far>=68&&far<(boss&&this.stage===3?182:boss?136:115)&&Math.abs(dy)<15&&doing<this.attackLimit){
     this.act(e,'rush');this.attack(e,this.heroes);return;
   }
   if(ready&&!e.delay&&doing<this.attackLimit){
     let name=boss?(e.turn%2===1||this.stage===2&&e.hp<e.max*.35?'crush':'hook'):big?'heavy':e.kind==='e2'?'heel':'poke';
     this.act(e,name);this.attack(e,this.heroes);return;
   }
   let mx=0,my=0;
   if(ranged&&e.entered&&!e.delay&&far>=110&&far<250)mx=0;
   else if(Math.abs(dx)>reach-6){mx=e.dir*e.speed}
   else if(Math.abs(dx)<15)mx=-e.dir*e.speed*.45;
   if(Math.abs(dy)>5)my=Math.sign(dy)*e.speed*.68;
   for(let q of this.enemies)if(q!==e&&q.hp&&near(e.x,q.x,25)&&near(e.y,q.y,10)){
     my+=(e.y===q.y?Math.sign(e.id-q.id):Math.sign(e.y-q.y))*.52;
     mx+=Math.sign(e.x-q.x)*.28;
   }
   e.x+=mx;e.y=clamp(e.y+my,167,219);
   if(Math.abs(mx)+Math.abs(my)>.35){e.walk+=e.speed;e.frame=2+Math.floor(e.walk/6)%4}
   else e.frame=(this.tick>>4)&1;
 }
 recover(p){
   const q=this.heroes[1-p.slot];
   if(this.kids)p.revive++;
   else if(q&&q.hp&&(this.phase==='go'||(near(q.x,p.x,36)&&near(q.y,p.y,20))))p.revive+=this.phase==='go'?4:1;
   else p.revive=Math.max(0,p.revive-2);
   if(p.revive<60)return;
   p.hp=this.kids?p.max:Math.ceil(p.max*.48);
   p.inv=this.kids?180:110;
   p.down=p.revive=0;p.frame=17;
   this.fx('revive',p.x,p.y-22,0)
 }
 step(){
   if(this.phase==='lost'||this.phase==='won')return;
   if(this.freeze){this.freeze--;return}
   this.tick++;this.shake=Math.max(0,this.shake-.65);
   if(this.phase==='intro'){if(--this.timer<=0)this.spawn();else{for(let p of this.heroes)p.frame=(this.tick>>4)&1;return}}
   if(this.phase==='clear'){if(--this.timer<=0){if(this.stage===levels.length-1)this.phase='won';else this.begin(this.stage+1)}return}
   if(this.phase==='fall'){for(let p of this.heroes)this.physics(p);if(--this.timer<=0)this.phase='lost';return}
   for(let p of this.heroes)this.player(p);
   // If nobody is standing, let only the recovery animation advance.
   // Keep the same wave, enemies, projectiles and pickups in place.
   if(this.kids&&this.heroes.every(p=>!p.hp)){
     for(const p of this.heroes)this.recover(p);
     return
   }
   for(let e of this.enemies){
     this.enemy(e);
     if(!e.entered&&e.x>=this.cam+16&&e.x<=this.cam+464)e.entered=true;
     if(e.entered){
       const margin=e.kind==='boss'?36:14;
       e.x=clamp(e.x,this.cam+margin,this.cam+480-margin);
     }
   }
   this.stepProps();
   this.stepShots();
   this.enemies=this.enemies.filter(e=>e.down<47);
   if(this.heroes.every(p=>!p.hp)){
     if(!this.kids){this.shots=[];this.phase='fall';this.timer=56}
     return
   }
   for(let p of this.heroes){
     p.x=clamp(p.x,this.cam+24,this.cam+456);
     if(!p.hp)this.recover(p);
   }
   for(let item of this.items){
     item.t--;
     for(let p of this.heroes)if(p.hp>0&&p.hp<p.max&&near(item.x,p.x,21)&&near(item.y,p.y,15)&&p.h<8){
       p.hp=Math.min(p.max,p.hp+this.rules.heal);item.t=0;this.fx('pickup',p.x,p.y-36,this.rules.heal);break;
     }
   }
   this.items=this.items.filter(i=>i.t>0);
   this.collect();
   // Earlier reinforcements in the second half of the campaign and on Hard.
   const reinforceAt=(this.two?2:1)+(this.difficulty===2||this.stage>=3?1:0);
   if(this.phase==='fight'&&this.backup.length&&this.enemies.filter(p=>p.hp).length<=reinforceAt){
     let kind=this.backup.shift(),side=(this.id%2?1:-1);
     const e=this.foe(kind,side===1);e.y=side>0?177:209;
     this.enemies.push(e);
   }
   if(this.phase==='fight'&&!this.enemies.length&&(!this.kids||this.heroes.every(p=>p.hp))){
     this.shots=[];
     if(this.wave===waves-1){this.phase='clear';this.timer=123;this.score+=1000;this.fx('win',this.cam+240,108,0)}
     else{this.phase='go';this.wave++;this.timer=0}
   }
   if(this.phase==='go'){
     this.timer++;
     const front=Math.max(...this.heroes.filter(p=>p.hp).map(p=>p.x));
     // The camera was locked for the fight. Ease into the scroll instead of
     // recentering both players in one tick when the leader is near the edge.
     const goal=Math.min(480*this.wave,front-235);
     const gap=goal-this.cam;
     if(gap>0){
       const speed=Math.min(4,this.timer*.5,Math.max(2,gap*.14));
       this.cam=Math.min(goal,this.cam+speed);
     }
     for(let p of this.heroes)p.x=Math.max(p.x,this.cam+24);
     if(this.cam>=480*this.wave){this.items=[];this.spawn()}
   }
   for(const p of this.heroes)if(p.carry){
     const o=p.carry;
     o.dir=p.dir;o.x=p.x+p.dir*10;o.y=p.y;o.h=p.h+62;
   }
 }
 /* Compact snapshots keep the second phone independent of refresh rate. */
 snapshot(){
   const f=p=>[p.id,p.kind,Math.round(p.x),Math.round(p.y),Math.round(p.h),p.dir,p.frame,p.hp,p.max,p.meter,p.chain,p.flash,p.inv,p.tell,p.revive,p.down,p.move==='crush'?1:p.move==='rush'?2:p.move==='knife'?3:p.move==='shot'?4:0];
   return [this.tick,this.stage,this.wave,this.phase,this.timer,Math.round(this.cam),this.score,this.total,Math.ceil(this.shake),
       this.heroes.map(f),this.enemies.map(f),this.items.map(i=>[Math.round(i.x),Math.round(i.y),i.t]),
       this.props.map(o=>[o.id,o.type,Math.round(o.x),Math.round(o.y),Math.round(o.h),o.state,o.owner,o.age,o.dir]),
       this.shots.map(s=>[s.id,s.move.type,Math.round(s.x),Math.round(s.y),s.dir,s.age]),
       this.enemies.filter(e=>e.hp&&(e.net||e.mark||e.fibrin)).map(e=>[e.id,e.net,e.mark,e.fibrin]),
       this.cytokines.map(o=>[o.type,Math.round(o.x),Math.round(o.y),o.t]),
       this.heroes.map(p=>p.buffs.slice())];
 }
}
g.MareGame={Game,KIDS,levels,reach,champions,waves,invaders,signals,duration,dangerZone};
})(typeof window==='object'?window:globalThis);
