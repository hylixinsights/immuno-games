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
const chartreuse=palette('13203c 10524a 2d8e39 75c32c b4ee34 ecff99 fffff6');
const lagoon=palette('2b134d 482585 225cab 07abb1 29eacc 91ffde f3fffd');
const royal=palette('180b35 341356 4b2aa7 7d54da ab90ff dfcaff fff8ff');
const ruby=palette('2c0b48 680e5d b81158 f52c4e ff6d63 ffb484 fff8ce');
const gold=palette('481143 931e47 d65b16 fca62d ffe068 fff8b3 fffffa');

// Draw a continuous membrane over a field of joined lobes. Negative distance
// is inward, in pixels. The brighter opposing edge reads through the gel.
function membrane(x,y,w,h,p,field,wide=false){
 const rim=wide?1.7:1,depth=wide?9:6;
 for(let v=-h;v<=h;v++)for(let u=-w;u<=w;u++){
   const t=-field(u,v);
   if(t<0)continue;
   if(t<rim){dot(x+u,y+v,ink);continue}
   const light=(u/w*.6+v/h)*.75;
   const i=t<rim+1?(light<0?5:1):t<rim+2?(light<-.35?6:light>.35?3:4):
     t<depth*.8?(light<-.1?4:light>.3?1:3):
     light<-.32?3:light<.05?2:light<.58?1:0;
   dot(x+u,y+v,p[i])
 }
}
// Curves are sampled into the same integer grid as the cellular bodies.
function coil(points,r,p){
 const [x,y,a,b,c,d,X,Y]=points;
 const n=round(Math.hypot(x-a,y-b)+Math.hypot(a-c,b-d)+Math.hypot(c-X,d-Y));
 const pts=[];
 for(let k=0;k<=n;k++){
   const t=k/n,s=1-t;
   pts.push([round(x*s*s*s+3*a*s*s*t+3*c*s*t*t+X*t*t*t),
             round(y*s*s*s+3*b*s*s*t+3*d*s*t*t+Y*t*t*t)])
 }
 for(let j=0;j<3;j++)for(const [u,v] of pts){
   if(j===0)oval(u,v,r,r,ink);
   else if(j===1)oval(u,v,r-1,r-1,p[3]);
   else dot(u,v-r+1,p[5])
 }
}
function flagelar({x,y,f,king,heavy,fast,shooter,tone,step,wobble,wind,hit,charged,alive}){
 const body=king?chartreuse:heavy?jade:fast?lagoon:shooter?tone:chartreuse;
 const trim=king?gold:heavy?amber:fast?cyan:shooter?body:jade;
 const h=king?19:heavy?15:fast?10:12,len=king?14:heavy?12:fast?13:10;
 const slope=wind?.15:hit?-.08:fast?-.09:-.18;
 const wiggle=step+2*wobble;
 const reach=f===9&&shooter?24:king||fast?46:heavy?41:35;
 // Flagella distributed around the rod. Each travels with its own phase.
 for(const d of [-1,1]){
   const side=d<0;
   const u=x+d*len;
   const v=y+round(slope*d*len);
   const w=king?34:side?(fast?40:35):heavy?31:26;
   const spread=king?30:heavy?18:fast?14:16;
   for(let j=-1;j<=1;j++){
     if(!side&&j===0&&!king)continue;
     const dx=w-Math.abs(j)*(side?6:2);
     const dy=round((j||.22)*spread);
     const tipY=j===1?Math.min(-4,y+dy):y+dy+wiggle;
     const tipX=x+d*dx+step;
     if(king){
       const hook=j===1?-7:6;
       coil([u,v,x+d*45,v+12*j,x+d*15,tipY-11*j,tipX,tipY],3,trim);
       coil([tipX,tipY,tipX+d*8,tipY,tipX+d*7,tipY+hook,tipX-d,tipY+hook],2,trim);
       bead(tipX-d,tipY+hook,3,3,ruby)
     }else if(side){
       const arc=j===0?11:9*j;
       coil([u,v+j*4,u-9,v-arc,u-16,tipY+arc*1.8,tipX,tipY],2,trim);
       if(j)coil([tipX,tipY,tipX-4,tipY-4*j,tipX-7,tipY-4*j,tipX-8,tipY],1,trim)
     }else{
       const a=x+16,b=j<0?y-spread:y+spread-4;
       coil([u,v,x+31,v+j*3,x+25,b,a,b],2,trim);
       coil([a,b,a-5,b,a-6,b+j*5,a-3,b+j*5],1,trim)
     }
   }
   if(king){
     const high=y-31-wiggle;
     coil([u,v,u-d*12,y-32,x+d*29,high-7,x+d*18,high],3,jade);
     bead(x+d*18,high,4,4,amber)
   }
   if((charged||hit&&!side)&&alive){
     const z=d*reach,t=y+(fast?7:-2);
     for(const sign of [-1,1])coil([u,v,u+10*d,t+sign*15,z-d*12,t-sign*10,z,t],king?4:2,trim);
     bead(z,t,king?5:4,king?5:4,body);
     toothSpike(z,t,z+d*6,t-3,3,trim)
   }
 }
 const radius=h+(wind?1:0);
 membrane(x,y,len+radius+2,radius+5,body,(u,v)=>{
   const edge=Math.max(0,Math.abs(u)-len),q=v-u*slope;
   return Math.sqrt(edge*edge+q*q)-radius
 },king);
 // Short membrane folds wrap the cylindrical flank.
 for(let j=0;j<(king?3:2);j++){
   const u=x-len-6+j*(king?7:5);
   const b=round((u-x)*slope);
   coil([u,y+b-h+3,u-4,y+b-3,u+2,y+b+4,u+2,y+b+h-3],king?2:1,body)
 }
 for(let i=0;i<5;i++){
   const u=x-len-4+(i*7)%(len+4),v=y+(i%2?5:-4)+(i%3);
   oval(u,v,1,1,body[1]);dot(u,v-1,body[5])
 }
 if(king||heavy){
   for(let i=-1;i<=1;i++){
     const u=x+i*(king?11:8);
     toothSpike(u,y-h+4,u-7,y-h-(king?8:5)+Math.abs(i)*2,king?5:3,trim);
     bead(u,y-h+3,king?5:3,king?4:3,body)
   }
 }
 const face=x+(king?12:fast?11:8);
 if(!king){
   line(face-6,y+3,face-3,y+6,body[3]);
   line(face-3,y+6,face+3,y+6,body[3])
 }
 if(king){
   for(const d of [-1,1]){
     toothSpike(face+8*d,y-6,face+16*d,y-15,4,amber);
     toothSpike(face+d*10,y+9,face+d*12,y+3,3,ivory)
   }
   bead(face,y-13,5,5,ruby)
 }
 eyes(face,y-(king?4:2),f,king?red:heavy?lime:pink,king?2:1);
 if(king){
   for(const d of [-1,1]){
     const tipX=charged?42*d:x+(hit&&d>0?35:wind?23:31)*d;
     const tipY=y+(charged?-18:hit&&d>0?5:wind?-3:15+d*step);
     coil([x+d*11,y+13,x+d*16,y+29,tipX+d*7,tipY+14,tipX,tipY],4,chartreuse);
     bead(tipX,tipY,5,5,amber)
   }
   if(f===9){
     for(let i=0;i<3;i++){
       const v=y-8+i*7;
       line(-46+i*4,v,-29+i*2,v,chartreuse[4]);
       line(-36+i*4,v,-28+i*2,v,chartreuse[6])
     }
   }
 }
}
function nucleus(x,y,f,r,p){
 const hurt=f>=14&&f<=16,casting=[6,8,10,18].includes(f);
 const eye=casting?pink:amber;
 bead(x,y,r+3,r+3,p,false);
 if(hurt){
   for(const d of [-1,1]){
     const w=round(r*.65);
     line(x-w,y+w*d,x+w,y-w*d,ink,2);
     line(x-w,y+w*d,x+w,y-w*d,white)
   }
   return
 }
 bead(x,y,r+1,r+1,eye,false);
 oval(x,y,r-2,r-2,eye[4]);
 oval(x+2,y,casting?1:round(r*.38),r-2,ink);
 rect(x-3,y-round(r*.18),r>8?4:3,r>8?3:2,white);
 if(r>8)dot(x+4,y+4,white);
 for(const d of [-1,1]){
   const u=x+d*r,v=y-r-1;
   line(u,v,x,v+round(r*.51),ink,2);
   line(u,v-1,x,v+round(r*.51)-1,p[5])
 }
}
// Evaluate each lobe inside its own bounds. Reuse a local distance map for
// the frame instead of checking every lobe against every pixel on mobile.
const gel=new Float32Array(W*H),center=48*W+56;
function amoeba({x,y,f,king,heavy,fast,shooter,tone,step,wobble,wind,hit,charged,alive}){
 const p=king?lagoon:heavy?royal:fast?jade:shooter?cyan:lagoon;
 const r=king?26:heavy?19:fast?13:16,shift=king?4:2;
 const k=king?4:3;
 gel.fill(99);
 function lobe(a,b,w,h=w){
   const radius=Math.min(w,h),pad=1+k/radius;
   const left=Math.max(-53,Math.ceil(a-w*pad)),right=Math.min(53,Math.floor(a+w*pad));
   const top=Math.max(-47,Math.ceil(b-h*pad)),bottom=Math.min(47,Math.floor(b+h*pad));
   for(let v=top;v<=bottom;v++){
     const q=(v-b)/h;
     for(let u=left;u<=right;u++){
       const z=(u-a)/w,t=(Math.sqrt(z*z+q*q)-1)*radius;
       const i=center+v*W+u,edge=gel[i],mix=Math.max(0,k-Math.abs(edge-t));
       gel[i]=Math.min(edge,t)-mix*mix/(4*k)
     }
   }
 }
 lobe(0,-shift,r+2,r);
 lobe(-6,7,r-2,r-4);
 lobe(0,r-2,r-4,king?8:6);
 lobe(-r*.55,-r+2,r*.45,king?12:6);
 for(const d of [-1,1]){
   const m=d*step,q=heavy?2:0;
   lobe(d*(r-5),r-6,king?14:9,king?10:7);
   lobe(d*(r+m+2),r-1,king?12:8,king?6:4);
   const back=fast&&d<0?10:0;
   lobe(d*r-back,d*r*.21+m,king?9:6,king?10:7);
   lobe(d*(r+5)-back,d*r*.46+m,king?7:5+q);
   if(king){
     lobe(d*34,-7,5,13);
     lobe(d*(36+m),-17-wobble,6,9);
     lobe(d*13,-17+m,9,11);
     if(d>0)lobe(14,-26+m-wobble,6,9);
     else lobe(-18,-33+m-wobble,6,6)
   }else{
     lobe(d*(r+2),-r*.4+m,4,6);
     if(d>0)lobe(r+3,-r*.8+m,4,5)
   }
   if(heavy)lobe(15*d,-16+m,7,8);
   if(charged||hit&&d>0||wind){
     const reach=wind?r+1:king||fast?45:shooter&&f===9?25:heavy?40:35;
     const tip=(wind?-r*.6:charged?-15:fast?5:-3);
     lobe(d*(reach+r)/2,tip*.55,(reach-r)/2+4,king?9:5);
     lobe(reach*d-x,tip,king?7:6,king?10:6)
   }
 }
 if(fast)lobe(-27,4,10,5);
 // A soft union keeps the flowing pseudopodia joined to the cell.
 membrane(x,y,53,king?43:29,p,(u,v)=>gel[center+v*W+u],king);
 // Red discs suspended in vacuoles, plus smaller cytoplasmic inclusions.
 for(const d of [-1,1]){
   const u=x+d*(r-2),v=y+step*d;
   const size=king?7:4;
   bead(u,v,size,size,p,false);
   oval(u,v,size-2,size-2,ruby[3]);
   oval(u,v,size-3,king?2:1,ruby[1]);
   dot(u-1,v-size+2,ruby[5]);
   for(let i=0;i<3;i++){
     const sx=u+d*(i*2-3),sy=v+(king?11:7)+i*3;
     oval(sx,sy,1,1,p[1]);dot(sx,sy-1,p[5])
   }
   if(king){
     bead(x+d*(36+step*d),y-18-wobble,3,4,p);
     bead(x+15*d,y-23+step*d,5,5,ruby);
     bead(x+12*d,y+19,4,4,p);
     dot(x+15*d,y+14,white)
   }
 }
 const x0=x+3,y0=y-(king?8:4);
 nucleus(x0,y0,f,king?12:heavy?8:6,shooter?tone:p);
 const mw=king?13:heavy?9:6,mh=king?(hit||charged?9:6):hit?5:3;
 const my=y+(king?13:heavy?10:8);
 if(alive){
   oval(x0,my,mw,mh,ink);oval(x0,my+1,mw-2,mh-2,mouth);
   oval(x0+1,my+mh-2,round(mw*.4),1,pink[3]);
   for(const d of [-1,1]){
     const u=x0+d*(mw-3);
     rect(u-1,my-mh+2,3,2,white);rect(u,my-mh+3,1,king?4:2,tooth);
     if(king){
       rect(x0+d*4,my+mh-3,2,2,white);
       rect(x0+d*4,my-mh+1,3,2,white);
       rect(x0+d*7,my-mh+2,2,3,tooth)
     }
   }
 }else line(x0-4,my,x0+4,my,ink,1);
 if(king||heavy)for(const d of [-1,1]){
   const u=x+d*(king?32:21),v=y+(king?14:12)+step*d;
   bead(u,v,king?5:4,king?5:4,p)
 }
}
// Four articulated, faceted crests surround Meningo X's capsule.
function crest(x,y,u,v,r,p){
 const n=Math.ceil(Math.hypot(u-x,v-y)),dx=(u-x)/n,dy=(v-y)/n;
 for(let pass=0;pass<2;pass++)for(let i=0;i<=n;i++){
   const t=i/n;
   const w=round(r*Math.min(.6+t*2,1.4*(1-t)));
   const a=x+i*dx,b=y+i*dy;
   if(!pass){oval(a,b,w+1,w+1,ink);continue}
   for(let j=-w;j<=w;j++){
     const c=Math.abs(j)===w?gold[4]:j===0?p[5]:j>0?p[3]:p[1];
     rect(round(a-j*dy),round(b+j*dx),2,2,c)
   }
 }
 line(x,y,u,v,p[6])
}
function meningo({x,y,f,king,heavy,fast,shooter,tone,step,wobble,wind,hit,charged,alive}){
 const shell=king?royal:heavy?gold:fast?cyan:shooter?royal:violet;
 const p=king?royal:heavy?ruby:fast?lagoon:shooter?tone:ruby;
 const w=king?33:heavy?25:fast?21:22,h=king?26:heavy?21:fast?17:18;
 const offset=king?15:heavy?11:9;
 for(const d of [-1,1]){
   const strike=charged||hit&&d>0;
   const tip=strike?d*(king||fast?47:shooter&&f===9?27:heavy?43:38):x+d*(w+3);
   if(strike||wind){
     crest(x+offset*d,y+6,tip,y-(wind?9:0),king?8:5,king?gold:p);
     if(king)bead(tip,y-(wind?9:0),5,5,ruby)
   }
   for(const j of [-1,1]){
     if(king||heavy){
       const u=x+d*(king?(wind?27:charged?44:36+step):26);
       const v=y+(j<0?-(king?(wind?41:charged?27:37):23):king?29:20)+d*step;
       crest(x+d*(w-12),y+j*10,u,v,king?7:5,king?(wind||charged?ruby:lagoon):gold)
     }
     // Short pili sweep back from the capsule.
     const sx=x+d*(w-7),sy=y+j*(h-7);
     const tx=x+d*(w+(fast&&d<0?13:king?7:4)),ty=y+j*(h-8+d*step);
     coil([sx,sy,sx+5*d,sy+j*12,tx-4*d,ty-j*4,tx,ty],2,shell);
     bead(tx,ty,king?3:2,king?3:2,king?gold:p)
   }
 }
 bead(x,y,w,h,shell);
 for(const d of [-1,1]){
   const u=x+d*offset,v=y+(fast?d*-3:0)+d*step;
   const a=king?15:heavy?11:9,b=h-4;
   // Kidney-shaped cells, with the two flattened edges facing one another.
   membrane(u,v,a+3,b+1,p,(i,j)=>{
     const curve=d*(a*.23-j*j*a*.42/(b*b));
     const dx=(i-curve)/a,dv=j/b;
     return (Math.sqrt(dx*dx+dv*dv)-1)*a
   },king);
   line(u-3,v-round(b*.68),u,v-round(b*.74),p[5],1);
   dot(u-4,v-round(b*.53),white);
   if(king){
     for(let j=0;j<3;j++){
       const a1=u+d*(6-j*2),a2=v+9+j*3;
       line(a1,a2,a1+d*4,a2-3,ink,1);line(a1,a2,a1+d*4,a2-3,lagoon[4])
     }
   }
 }
 if(!king){
   eyes(x+2,y-2,f,fast?pink:lime);
   if(heavy)for(const d of [-1,1]){
     crest(x+d*13,y+8,x+d*20,y+18,4,amber)
   }
   return
 }
 // Each lobe has its own glowing eye. Crossed ridges frame the pair.
 for(const d of [-1,1]){
   const u=x+1+d*12,v=y-3;
   if(!alive){
     for(const k of [-1,1]){
       line(u-4,v-4*k,u+4,v+4*k,ink,2);line(u-4,v-4*k,u+4,v+4*k,white)
     }
   }else{
     for(let j=0;j<=17;j++){
       const a=x+1+d*(4+j),b=y-4-round(j*.46);
       const depth=round(9*Math.sin(j*Math.PI/17)**.6);
       line(a,b-2,a,b+depth+1,ink);
       if(j>0&&j<17){
         line(a,b,a,b+depth-1,ruby[3]);
         line(a,b+1,a,b+round(depth*.6),gold[4])
       }
     }
     if(!wind)rect(u,v-3,2,6,ink);
     dot(u-1,v-3,white)
   }
   const a=x+d*24;
   crest(x+d*3,y-7,a,y-24-wobble,4,gold);
   crest(x+d*4,y+3,a,y+19,3,gold)
 }
 const jaw=hit||charged?9:6;
 oval(x+1,y+12,13,jaw,ink);
 oval(x+1,y+13,10,jaw-2,mouth);
 oval(x+1,y+10+jaw,5,1,ruby[3]);
 for(let j=-2;j<=2;j++){
   const u=x+1+4*j;
   rect(u-1,y+14-jaw,3,2,tooth);
   rect(u,y+15-jaw,1,Math.abs(j)+1,white);
   dot(u,y+10+jaw,tooth)
 }
 // The central gem flares when the two halves charge an attack.
 crest(x,y-14,x,y-35-wobble,6,lagoon);
 bead(x,y-16,6,7,wind||charged?amber:ruby);
 for(const d of [-1,1]){
   line(x+4*d,y-8,x-4*d,y+4,ink,2);
   line(x+4*d,y-8,x-4*d,y+4,gold[4],1);
   line(x+4*d,y-8,x-4*d,y+4,white)
 }
 if(f===6){
   // The triple pulse is telegraphed on the side facing the players.
   for(let j=-1;j<=1;j++){
     const u=x+35-3*Math.abs(j),v=y+j*11;
     bead(u,v,5,5,pink);oval(u,v,2,2,white)
   }
 }else if(wind||charged)for(const d of [-1,1]){
   bead(x+d*31,y+1,5,5,amber);oval(x+d*31,y+1,2,2,white)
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
 if(stage<3&&(hit||charged||wind)){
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
 if(stage>=3){
   const draw=stage===3?flagelar:stage===4?amoeba:meningo;
   draw({x,y,f,king,heavy,fast,shooter,tone,step,wobble,wind,hit,charged,alive})
 }else if(!stage){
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
 if(stage<3&&king&&(wind||hit||charged)){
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
