/* Innate Fury — microbes. Bake one tissue's poses on demand, never per tick.
   20 frames, origin at the point of contact with the tissue, facing right. */
(function(g){
'use strict';
const W=112,H=96,N=20;
function palette(str){
 return str.split(' ').map(s=>{
   const c=parseInt(s,16);
   return (0xff000000|(c&255)<<16|c&0xff00|c>>16)>>>0
 })
}
const [ink,mouth,lip,flesh,white,tooth]=palette('100921 510d31 bd1d50 ff4869 fffdee bee6ff');
const amber=palette('601536 a62f24 d94c1b fd8923 ffd045 fff78d fffff2');
const red=palette('460d34 951036 ce253e f74937 ff8346 ffcc79 fff7c6');
const aqua=palette('141848 253477 2152b4 148ed0 31d8f6 84f3ff f1ffff');
const violet=palette('30104b 571470 802994 b047d1 d57bff edbcff fff8ff');
const jade=palette('123249 13606a 0e9171 2bbe78 6af596 c9ff99 f8ffea');
const ivory=palette('32205d 695293 9b91bd c4c1dc f6e2d0 fffbd8 fffff9');
const lime=palette('363827 6d6516 b29411 ffd623 f4fd51 eeff94 fffff0');
const pink=palette('631048 a71365 e22088 fe3d97 ff80bd ffc3ec fffff9');
const cyan=palette('192451 294e85 2d8da5 69d8c7 94ffec dbfff7 fffffc');
const round=Math.round;
const tile=new Uint32Array(W*H);
function dot(x,y,c){
 x=round(x)+56;y=round(y)+85;
 if(x>=0&&x<W&&y>=0&&y<H)tile[x+y*W]=c
}
function rect(x,y,w,h,c){
 for(let i=0;i<h;i++)for(let j=0;j<w;j++)dot(x+j,y+i,c)
}
function oval(x,y,w,h,c){
 for(let v=-h;v<=h;v++){
   const end=round(w*Math.sqrt(1-(v/(h+.2))**2));
   for(let u=-end;u<=end;u++)dot(x+u,y+v,c)
 }
}
function line(x,y,X,Y,c,r=0){
 const n=Math.max(1,Math.abs(X-x),Math.abs(Y-y));
 for(let i=0;i<=n;i++){
   const u=x+(X-x)*i/n,v=y+(Y-y)*i/n;
   if(r)oval(u,v,r,r,c);else dot(u,v,c)
 }
}
// Banded cel shading, upper-left key light with a cool reflected lower edge.
function bead(x,y,w,h,p,polish=true){
 const big=w>8;
 for(let v=-h;v<=h;v++){
   const b=v/(h+.3),edge=round(w*Math.sqrt(1-b*b));
   for(let u=-edge;u<=edge;u++){
     const a=u/(w+.3),z=a*a+b*b;
     if(z>(big?.87:w>4?.73:.54)||Math.abs(u)===edge||Math.abs(v)===h){dot(x+u,y+v,ink);continue}
     const light=z*.93+a*.35+b*.65;
     let i=light<-.055?4:light<.21?3:light<.56?2:light<.9?1:0;
     if(z>(big?.62:.44)&&light>.68)i+=1;
     if(big&&z>.68&&z<.82&&b>.3&&(a>.2||a<-.36))i+=1;
     if(z>.62&&light<0)i=5;
     dot(x+u,y+v,p[i])
   }
 }
 if(w>3&&polish){
   const u=x-round(w*.32),v=y-round(h*.50);
   oval(u,v,Math.max(1,round(w*.20)),Math.max(0,round(h*.09)),p[5]);
   dot(u+1,v-1,white);dot(u,v,white);
   if(big){
     dot(u-3,v+2,p[6]);dot(x+round(w*.47),y+round(h*.48),p[3]);
     line(x-round(w*.64),y-round(h*.44),x-round(w*.49),y-round(h*.63),p[5]);
     dot(x-round(w*.65),y-round(h*.16),p[6]);
     dot(x-round(w*.58),y-round(h*.21),p[5]);
     dot(x-round(w*.60),y+round(h*.24),p[1]);
     dot(x-round(w*.60),y+round(h*.24)+1,p[4]);
   }
 }
}
function toothSpike(x,y,X,Y,r,p){
 const n=Math.max(1,Math.abs(y-Y),Math.abs(x-X));
 for(let pass=0;pass<2;pass++)for(let i=0;i<=n;i++){
   const k=i/n,b=round(r*(1-k)),u=round(x+(X-x)*k),v=round(y+(Y-y)*k);
   if(!pass){oval(u,v,b+1,b+1,ink);continue}
   oval(u,v,b,b,p[2]);
   if(Math.abs(x-X)>Math.abs(y-Y))line(u,v-b,u,v,p[4]);
   else line(u-b,v,u,v,p[4]);
   dot(u,v,p[5])
 }
 if(r>3){
   const ax=Math.abs(y-Y)>Math.abs(x-X)?-1:0;
   line(x+ax*(r-1),y+(!ax?1-r:0),X,Y,p[4]);
   dot(X,Y,white)
 }
}
function eyes(x,y,frame,glow=lime,size=1){
 const hurt=frame===14||frame===15||frame===16,open=[7,9,11,13,18].includes(frame);
 const angry=[6,8,10].includes(frame), w=size===2?9:6;
 for(const d of [-1,1]){
   const ex=x+d*(w-1);
   if(hurt){
     line(ex-2,y-2,ex+2,y+2,ink,1);line(ex-2,y+2,ex+2,y-2,ink,1);
     line(ex-2,y-2,ex+2,y+2,white);line(ex-2,y+2,ex+2,y-2,white);continue;
   }
   const e=w+(d<0?1:-1),brow=angry?1:0;
   for(let i=0;i<=e;i++){
     const edge=round(i*.55),h=round(Math.sqrt(i/e)*w*.64);
     const u=x+d*(i+1),v=y-edge+1+brow;
     line(u,v-2,u,v+h+1,ink);
     if(i>1&&i<e)line(u,v,u,v+h-1,glow[4]);
     if(i>3&&i<e-1)line(u,v,u,v+1,glow[6]);
     if(angry)dot(u,v-3,glow[3])
   }
   if(!angry)rect(ex+1,y-1,size,2*size,ink)
 }
 const my=y+(size===2?8:6),mw=size===2?9:5;
 if(hurt){
   line(x-3,my+1,x+1,my-1,ink,1);line(x+1,my-1,x+4,my+1,ink,1)
 }else if(open||size===2){
   const h=size===2?(open?7:5):3;
   oval(x,my,mw,h,ink);oval(x,my+1,mw-2,h-2,mouth);
   oval(x+1,my+h-2,round(mw*.46),1,lip);
   for(const d of [-1,1]){
     const u=x+d*(mw-3);
     rect(u-1,my-h+2,3,2,tooth);line(u,my-h+2,u,my-h+size+2,white);
     if(size===2){dot(x+d*2,my-h+1,white);dot(x+d*3,my-h+1,tooth);dot(x+d*5,my+h-2,tooth)}
   }
 }else{
   line(x-mw,my-1,x+1,my+1,ink,1);line(x+1,my+1,x+mw,my-2,ink,1);
   dot(x-3,my,white);dot(x-3,my+1,tooth);dot(x+3,my-1,white)
 }
}
// Septa in the filament remain visible even when the colony bends.
function filament(points,r,p=ivory){
 for(let pass=0;pass<4;pass++){
   const dy=[0,0,-1,-2][pass],c=[ink,p[1],p[3],p[5]][pass];
   for(let i=2;i<points.length;i+=2){
     const w=Math.max(0,r-Math.floor((i-2)/4)-[0,1,2,3][pass]);
     line(points[i-2],points[i-1]+dy,points[i],points[i+1]+dy,c,w)
   }
 }
 for(let i=2;i<points.length-2;i+=2){
   const u=points[i],v=points[i+1],dx=Math.abs(points[i+2]-u),dy=Math.abs(points[i+3]-v);
   if(dy>dx)line(u-r+1,v,u+r-1,v,p[2]);else line(u,v-r+1,u,v+r-1,p[2])
 }
}
function crown(x,y){
 // A cracked crown with a red central inclusion.
 for(let i=-14;i<=14;i++){
   const k=Math.abs(i),h=round(Math.max(14-1.6*k,11-Math.abs(k-13)*1.3));
   const u=x+i,v=y-h;
   line(u,v-2,u,y+2,ink);line(u,v,u,y,amber[k%8<3?3:4]);
   dot(u,v,amber[6]);dot(u,y-2,amber[2]);dot(u,y-1,amber[5])
 }
 for(const i of [-13,0,13])bead(x+i,y-(i?11:14),2,2,amber);
 bead(x,y-4,4,4,red);dot(x-1,y-5,white);dot(x+1,y-3,flesh)
}
// Swing the nearer claw across the body. Keep its arc clear of the eyes.
function bossClaw(stage,side,x,y,ready,strike){
 const d=side,reach=strike&&side>0;
 const u=reach?42:x+d*(ready?25:31),v=y+(reach?1:ready?7:17);
 const root=x+d*16,end=v+(reach?-2:ready?-8:5);
 if(stage===2){
   filament([root,y+18,u-6*d,v+6,u,v,u+5*d,end],6);
   filament([u-6*d,v+6,u,v+6,u+6*d,v+4],4);
   bead(u,v,4,5,pink)
 }else if(stage===1){
   toothSpike(root,y+15,u+5*d,end,6,aqua);
   toothSpike(root,y+12,u+3*d,end-4,4,cyan);
   bead(root,y+13,5,6,aqua)
 }else{
   const elbow=x+d*21;
   line(elbow,y+15,u,v,ink,6);
   line(elbow,y+15,u,v,amber[2],5);
   bead(elbow,y+15,7,7,red);
   bead(round((elbow+u)*.5),round((y+15+v)*.5),7,7,amber);
   bead(u,v,8,8,red);
   bead(u+d,v-4,6,5,amber);
   bead(u-5*d,v+1,5,5,amber);
   bead(u+2*d,v+4,5,5,amber)
 }
}
function make(stage,kind,f){
 const king=kind==='boss',heavy=kind==='e3',fast=kind==='e2',blade=kind==='blade',pulse=kind==='pulse',shooter=blade||pulse;
 const walk=f>=2&&f<=5?f-2:0,step=[0,2,0,-2][walk];
 const wind=f===6||f===8||f===10,hit=f===7||f===9||f===11||f===13;
 const alive=f<14||f>17,charged=f===18;
 const x=[0,0,0,1,0,-1,-4,4,-5,4,-4,4,0,5,-6,-3,0,0,0,1][f];
 const bob=[0,1,1,3,1,2,0,1,0,0,-1,3,5,5,1,0,0,0,0,1][f];
 const y=(king?-32:heavy?-24:fast?-17:-19)-bob;
 const tone=blade?lime:pulse?pink:heavy?red:fast?jade:amber;
 const coat=stage===0?tone:stage===1?(king?aqua:heavy?cyan:fast?jade:shooter?aqua:violet):ivory;
 const core=stage===0?tone:stage===1?(shooter?tone:heavy?violet:king?aqua:fast?cyan:aqua):king?pink:shooter?tone:fast?jade:heavy?red:violet;
 const wobble=f===1||walk===2?1:0;
 // A burst extends in the same frame the simulation applies damage.
 if(hit||charged||wind){
   const casting=shooter&&f===9;
   const reach=charged?45:wind?(king?25:13):king?46:casting?24:f===11?45:f===9?40:35;
   const tipY=y+(f===11||f===13?6:charged?14:casting?-9:wind?-6:-3);
   const r=king?6:heavy?5:4;
   for(const d of charged?[-1,1]:[1]){
     const u=d*reach;
     if(stage===2)filament([x,y+3,round(u*.65),tipY+4,u,tipY],r+1);
     else{
       line(x,y+3,u,tipY,ink,r+1);line(x,y+3,u,tipY,coat[1],r);
       line(x,y,u,tipY-2,coat[3],r-2);
       for(let j=1;j<4;j++){
         const b=round(x+(u-x)*j/4),v=round(y+3+(tipY-y-3)*j/4);
         bead(b,v,r+1,r+1,coat);
       }
     }
     bead(u,tipY,r+1,r+1,core);
     if(charged||hit)toothSpike(u,tipY,u+d*(king?6:5),tipY-3,2,stage===2?ivory:coat);
     if(charged&&king){
       for(let j=1;j<=3;j++){
         const a=u-d*j*3,b=tipY-j*10;
         toothSpike(a-d*7,b+5,a+d*5,b-3,5,coat);
         bead(a,b,4,4,core)
       }
     }
   }
 }
 if(!stage){
   if(king){
     // A staphylococcal colony spreading inside a honey-like matrix.
     for(let i=0;i<6;i++){
       const u=x-31+i*12,v=-6-(i%2?0:3);
       line(u,y+3,u+step,v,ink,7);line(u,y+4,u+step,v,amber[1],5);bead(u+step,v,7,5,amber)
     }
     bead(x,y+3,35,26,amber);
     const grapes=[[-31,5,8],[-26,-9,10],[-18,-14,10],[-20,3,13],[-25,17,9],[-5,16,12],[12,17,10],[29,15,8],[30,1,9],[25,-11,8],[4,-10,14]];
     for(const [a,b,r] of grapes)bead(x+a,y+b+(a<0?step:0),r,r,(b>8||a===-26)?red:amber);
     bead(x+6,y,22,21,amber);
     for(let i=0;i<4;i++)bead(x-15+i*8,y+15+(i%2)*3,5,5,amber);
     // Viscous bridges between lobes of the biofilm.
     for(const [a,b,len] of [[-29,8,5],[-17,-5,6],[29,3,7],[-10,19,6],[8,20,4]]){
       rect(x+a-1,y+b,3,len,amber[2]);rect(x+a,y+b,1,len,amber[4]);
       oval(x+a,y+b+len,1,2,amber[3]);dot(x+a,y+b+len,amber[5])
     }
     eyes(x+10,y-2,f,red,2);
     crown(x+3,y-20-wobble)
   }else{
     if(fast){
       // The chain trails its leading coccus in a traveling wave.
       for(let i=4;i>=1;i--){
         const r=9-i;
         bead(x-6-9*i,y+round(6*Math.sin(i+walk*1.55+wobble)),r,r,i%2?jade:cyan)
       }
       bead(x-5,y-12,7,7,jade)
     }else{
       for(let i=0;i<8;i++){
         const a=i*Math.PI/4+.38,r=heavy?20:16;
         const u=round(x+r*Math.cos(a)-2),v=y+round((heavy?16:14)*Math.sin(a))+step;
         bead(u,v,heavy?8:6,heavy?8:6,heavy&&i%2?amber:tone)
       }
     }
     const radius=heavy?20:fast?14:15;
     bead(x+2,y,radius,radius,tone);
     if(!fast)bead(x-10,y+10,7,7,tone);
     if(heavy)for(let i=-1;i<=1;i++)toothSpike(x+i*9,y-16,x+i*12,y-24+Math.abs(i)*3,3,amber);
     eyes(x+6,y-1,f,heavy?lime:pink)
   }
 }else if(stage===1){
   // Diplococci meet along a septum, within a faceted hydrated shell.
   const w=king?34:heavy?23:fast?21:20,h=king?27:heavy?19:fast?14:16;
   const off=king?14:heavy?10:9;
   for(let j=0;j<(king?11:7);j++){
     const a=.15+j*(king?.49:.78);
     const sc=king?6:heavy?3:2;
     const ax=Math.cos(a),ay=Math.sin(a);
     const sy=Math.min(-1,y+round(ay*(h+sc+wobble)));
     toothSpike(x+round(ax*(w-4)),y+round(ay*(h-3)),x+round(ax*(w+sc)),sy,king?5:3,coat)
   }
   bead(x,y,w,h,coat);
   for(let i=0;i<2;i++){
     const u=x+(i?off:-off),v=y+(i?-2:2)+(i?1:-1)*step;
     const r=king?17:heavy?12:10;
     const pal=king?(i?cyan:aqua):i?core:coat;
     bead(u,v,r,r+(king?3:1),pal,false);
     line(u-5,v-round(r*.64),u-2,v-round(r*.74),pal[5],1);
     if(king){
       const d=i?1:-1;
       if(!alive){
         for(const k of [-1,1]){
           line(u-4,v-6-k*4,u+4,v-6+k*4,ink,2);
           line(u-4,v-6-k*4,u+4,v-6+k*4,white)
         }
         continue;
       }
       for(let b=0;b<17;b++){
         const xx=x+d*(3+b),yy=y-2-round(b*.55);
         line(xx,yy-3,xx,yy+7,ink);if(b>1&&b<16)line(xx,yy,xx,yy+4,red[3]);
         if(b>3&&b<14)line(xx,yy,xx,yy+2,amber[5])
       }
       if(!wind)rect(x+11*d,y-7,2,6,ink)
     }
   }
   if(king){
     // Serrated jaw and a gem over the seam joining both capsule lobes.
     const roar=hit||charged;
     oval(x+3,y+8,14,roar?9:6,ink);oval(x+3,y+9,10,roar?6:3,mouth);
     if(roar)oval(x+4,y+13,6,2,lip);
     for(let i=0;i<6;i++){
       const u=x-7+i*4,v=y+(roar?3:5);
       line(u-1,v,u+1,v,tooth);rect(u,v+1,1,2+i%2,white);
       dot(u,y+(roar?15:12),tooth)
     }
     toothSpike(x,y-14,x,y-35,5,aqua);bead(x,y-14,5,5,red);
     for(const d of [-1,1]){
       if(!wind&&!hit)toothSpike(x+24*d,y+10,x+35*d,y+18+step,5,aqua);
       line(x+13*d,y-21,x+19*d,y-19,cyan[6],1)
     }
   }else eyes(x+off-2,y-3+step,f,heavy?lime:pink);
   line(x-w+2,y-3,x-w+4,y-round(h*.5),aqua[5]);
   dot(x-w+4,y-round(h*.5),white)
 }else{
   if(king){
     // Hyphazilla. Branches bend from their septa as the body surges.
     const X=x-2;
     for(const d of [-1,1]){
       const u=X+d*22,v=y-7+d*step;
       filament([X,y+14,u,v+10,u+5*d,v-7,u+13*d,v-14,u+14*d,v-24-wobble],5);
       filament([u+6*d,v-7,u+2*d,v-21,u+3*d,v-27-wobble],4);
       filament([u,v+10,u+11*d,v+7,u+14*d,v+10+step],5);
       filament([X,y-6,X+9*d,y-23,X+7*d,y-34-wobble],5);
       filament([X+9*d,y-23,X+16*d,y-29,X+17*d,y-34],4);
       filament([X,y+16,X+d*19,y+18,X+d*24,-7,X+d*(33+step),-4],6);
       filament([X,y+15,X+6*d,-6,X+15*d,-5],6);
       bead(u+11*d,v-14,5,6,pink);bead(u+2*d,v+12,6,7,violet);
       bead(X+15*d,y-25,3,4,violet)
     }
     bead(X,y-1,23,26,ivory);
     bead(X+4,y+1,18,21,violet,false);
     for(const d of [-1,1]){
       const u=X+4+d*15;
       toothSpike(u,y+3,u+2*d,y-17,4,ivory);
       toothSpike(u,y+5,u-2*d,y+18,4,ivory);
       bead(X+4+d*10,y-11,4,5,pink)
     }
     eyes(X+5,y,f,pink,2);
     bead(X+5,y-13,5,7,pink);
     for(const d of [-1,1])filament([X+4+d*12,y+13,X+4+d*9,y+20,X+4+d*4,y+24],4)
   }else{
     if(fast)filament([x,y+5,x-12,y+9,x-21,y-4+step,x-31,y+1,x-38,y-6+step],5);
     for(const d of [-1,1]){
       filament([x+4*d,y+9,x+12*d,y+13,x+(16+step)*d,-4],4);
       if(heavy||d<0){
         filament([x,y,x+d*15,y-9,x+d*(heavy?23:19),y-16-step],4);
         if(heavy)filament([x+d*15,y-9,x+d*17,y-21],3)
       }
     }
     const r=heavy?18:fast?12:14;
     bead(x,y,r,r+3,ivory);
     bead(x-8,y-12+step,heavy?10:7,heavy?11:8,ivory);
     bead(x-11,y+7,heavy?8:6,heavy?9:7,core);
     bead(x+4,y+1,r-3,r-1,core,false);
     eyes(x+6,y-1,f,blade?pink:lime)
   }
 }
 if(king&&(wind||hit||charged)){
   for(const d of [-1,1])bossClaw(stage,d,x,y,wind,hit)
 }
 // Distinct luminescent secretion sacs, always visible before a throw.
 if(shooter&&alive){
   const u=x-12,v=y-12+step;
   if(blade){
     for(let i=0;i<3;i++)toothSpike(u+i*6,v,u-8+i*7,v-8-wobble+(i-1)**2*3,3,lime)
   }else{
     bead(u,v,7,7,pink);bead(u-7,v+5,5,5,pink);bead(u+7,v-2,4,4,pink)
   }
   if(wind||f<6){
     const a=x+(wind?24:16),b=y+(wind?-8:6);
     bead(a,b,wind?8:5,wind?8:5,tone);if(wind)oval(a+1,b,3,3,white)
   }
 }
}
function sheet(stage,kind){
 const canvas=document.createElement('canvas');canvas.width=W*N;canvas.height=H;
 const ctx=canvas.getContext('2d'),buf=ctx.createImageData(W*N,H),pixels=new Uint32Array(buf.data.buffer);
 for(let f=0;f<N;f++){
   tile.fill(0);make(stage,kind,f);
   // Knockout compresses toward the floor. Push each row back on the recoil.
   const flatten=f===16?.4:f===15?.77:f===17?.7:1;
   for(let v=0;v<H;v++){
     const y=85+round((v-85)/flatten);
     if(y<0||y>=H)continue;
     const slide=f===15?Math.max(0,round((85-v)/10)):0;
     const off=v*W*N+f*W-slide;
     for(let u=slide;u<W;u++)if(tile[y*W+u])pixels[off+u]=tile[y*W+u]
   }
 }
 ctx.putImageData(buf,0,0);return canvas
}
g.FuryPathogens={build(stage){
 const sprites={};
 for(const k of ['e1','e2','e3','blade','pulse','boss'])sprites[k]=sheet(stage,k);
 return sprites
}};
})(window);
