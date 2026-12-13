/* Innate Fury — NEO & MAC. Integer rasterizer, one sheet per actor.
   112 × 96 cells, facing right, origin at the cell's centre of support.
   Keyframes: centre, squash, lean, two feet and two pseudopod tips. */
(function(g){
'use strict';
const poses=[
 // x, y, width %, height %, lean,  rear foot, front foot, rear arm, front arm
 [ 0,-30,100,100, 1,  14,-5,-11,-5, 27,-31,-17,-20], // guard
 [ 0,-29,103, 97, 0,  14,-5,-11,-5, 26,-29,-16,-19],
 [ 2,-28,101, 96, 4,  17,-5,-16,-5, 22,-25,-25,-24], // stride
 [ 3,-30, 98,101, 5,   9,-6,-10,-9, 16,-20,-19,-18],
 [ 3,-28,101, 96, 5, -16,-6, 18,-5,-22,-24, 25,-18],
 [ 2,-30, 98,100, 4,  -9,-9,  9,-6,-15,-22, -2,-14],
 [-3,-28,104, 93, 4,  12,-5,-12,-5, 16,-23,-24,-27], // wind up
 [ 4,-30,100, 95, 4,  16,-5,-13,-5, 38,-31, -9,-18], // jab
 [-5,-30, 96,103,-2,  16,-5,-12,-5, 18,-32,-28,-23], // recoil
 [ 6,-28,103, 94, 5,  18,-5,-11,-5, 17,-32, 41,-29], // cross
 [-5,-25,108, 88,-4,  12,-5,-11,-5, 16,-16,-23,-16], // coil
 [ 2,-30,108, 94, 2,  12,-5,-14,-5, 47,-43, 46,-18], // engulf
 [-1,-36, 96,101, 3,  15,-11,-13,-15, 19,-26,-17,-16], // jump
 [ 2,-33,113, 91, 5, -17,-10,-24,-17, 44,-30,-22,-29], // dive
 [-4,-30, 97, 97,-5,  12,-5,-14,-5, 17,-20,-24,-28], // hurt
 [-6,-24,107, 85,-8,  20,-13,  8,-6, 12,-29,-27,-14], // knocked back
 [-2,-14,127, 49,-3,  25,-5, -4,-5, 25, -9,-24, -8], // flattened
 [-1,-21,111, 77, 4,  16,-5,-13,-5, 22, -7,-16, -7], // get up
 [ 0,-33,103,105,-1,  15,-5,-13,-5, 33,-52,-32,-50], // special
 [ 0,-27,104, 90, 2,  12,-5,-11,-5, 22,-57, -3,-57]  // lift
];
const ink=0x170f32,paper=0xfffef3;
const neo=[ink,0x233563,0x136599,0x22add1,0x4ce9f3,0xa9f4ff,0xdcfeff,0xffffff],
 frost=[ink,0x20345e,0x2264a6,0x469ad2,0x8bdeff,0xb0c8ff,0xe7eaff,0xffffff],
 mac=[ink,0x67183b,0xb62c31,0xed5524,0xff8a1d,0xffb52e,0xffe266,0xfffec2],
 violet=[0x311451,0x512476,0x7234ac,0xa545dd,0xe478fc,0xefadff],
 plum=[0x571437,0x85193e,0xaf1940,0xdb2453,0xff6074,0xffc18a];
function bake(big){
 const canvas=document.createElement('canvas');
 canvas.width=112*20;canvas.height=96;
 const ctx=canvas.getContext('2d'),sheet=ctx.createImageData(canvas.width,canvas.height),rgba=sheet.data;
 const pal=big?mac:neo,body=big?mac:frost,grain=big?0xffe353:0x9afaf7;
 let frame;
 function put(x,y,col){
   x=Math.round(x)+56;y=Math.round(y)+86;
   if(x<0||x>=112||y<0||y>=96)return;
   const i=(frame*112+x+2240*y)*4;
   rgba[i]=col>>16;rgba[i+1]=(col>>8)&255;rgba[i+2]=col&255;rgba[i+3]=255;
 }
 function dot(x,y,rx,ry,col){
   const l=Math.ceil(x-rx),r=Math.floor(x+rx),t=Math.ceil(y-ry),b=Math.floor(y+ry);
   for(let v=t;v<=b;v++)for(let u=l;u<=r;u++){
     if(((u-x)/rx)**2+((v-y)/ry)**2<=1)put(u,v,col)
   }
 }
 function line(x,y,a,b,col,r=0){
   const len=Math.max(1,Math.ceil(Math.hypot(x-a,y-b)));
   for(let i=0;i<=len;i++){
     let u=x+(a-x)*i/len,v=y+(b-y)*i/len;
     if(r)dot(u,v,r,r,col);else put(u,v,col)
   }
 }
 // A sub-pixel path of disks models a tapering lobe of membrane.
 function lobe(segments,dim=false){
   const p=pal;
   for(const [inset,shade,dx,dy] of [[0,0,0,0],[1.35,1,0,0],[2,3,0,-.3],[2.7,4,0,-1.1],[3.9,5,-.4,-1.7]]){
     for(let j=1;j<segments.length;j++){
       const [x,y,r]=segments[j-1],[a,b,q]=segments[j],steps=Math.max(1,Math.ceil(Math.hypot(a-x,b-y)));
       for(let i=0;i<=steps;i++){
         const f=i/steps,s=r+(q-r)*f-inset;
         if(s>0)dot(x+(a-x)*f+dx,y+(b-y)*f+dy,s,s,p[dim&&shade>2?shade-1:shade])
       }
     }
   }
 }
 function sphere(x,y,r,p,stretch=1){
   const h=r*stretch;
   dot(x,y,r+1,h+1,p[0]);
   dot(x,y,r,h,p[1]);
   dot(x,y-.4,r-.55,h-.7,p[2]);
   if(r>=2){dot(x-.35*r,y-.32*h,r*.62,h*.55,p[3]);put(x-r*.36,y-h*.4,p[5])}
   if(r>=4)line(x-1,y+h*.63,x+1,y+h*.63,p[4]);
 }
 for(frame=0;frame<poses.length;frame++){
   const [cx,base,w,h,tilt,bx,by,fx,fy,ax,ay,px,py]=poses[frame];
   const prone=frame===16,charging=frame===18,lifting=frame===19;
   const cy=base-(big&&!prone?2:0);
   const rx=(big?23:20)*w/100,ry=(big?24:21)*h/100;
   const X=(a,b)=>Math.round(cx+rx*a/20-tilt*b/20),Y=b=>Math.round(cy+ry*b/20);
   const leg=(x,y,back)=>{
     const d=Math.sign(x);
     lobe([[cx+d*6,cy+ry*.48,big?8:7],[x-3,y-4,big?7:6],[x-4,y,5.7],[x+3,y,5.4]],back);
     line(x-6,y+3,x+5,y+3,pal[2]);
     line(x+2,y-3,x+4,y-3,pal[7]);
   };
   const arm=(x,y,far)=>{
     const l=x<cx?-1:1,superReach=frame===11,thick=(big?9.9:8.3);
     const startX=cx+l*(far?9:8),startY=cy+(far?1:prone?5:11);
     const bend=superReach?far?-13:11:lifting?4:frame===13?0:(frame===9||frame===7)?3:4;
     const midX=(startX+x)/2+(lifting?l*14:0),midY=(startY+y)/2+bend;
     let points=[[startX,startY,thick*.77],[midX,midY,thick*.74],[x,y,thick]];
     if(!far&&frame===9)points=[[cx+17,cy+15,thick*.73],[cx+26,cy+9,thick*.76],[x,y,thick]];
     if(superReach)points=[[cx+17,cy+(far?-8:16),thick*.7],[cx+23,cy+(far?-18:20),thick*.88],
       [33,cy+(far?-21:21),thick*.78],[39,cy+(far?-19:19),thick*.79],[x-3,y,thick*.77],[x,y+(far?5:-5),4.8]];
     if(lifting)points=[[startX,startY,thick],[l*(big?25:22),cy-7,thick*.65],[l*(big?23:21),-48,thick*.67],[x,y,6.8]];
     lobe(points,far&&!superReach);
     if(superReach){
       const dy=far?-1:1;
       line(24,cy+dy*19-3,32,cy+dy*21-3,pal[6],1);
       line(33,cy+dy*21-3,38,cy+dy*19-3,pal[6]);
       line(27,cy+dy*20-3,30,cy+dy*21-3,pal[7]);
       line(x-5,y-1,x-3,y-dy*3,pal[6],1);put(x-2,y-dy*4,pal[7]);
     }
     if(!superReach&&!lifting){
       const s=big?1:0,dim=far?1:0;
       const shade=(u,v,a,b,i)=>dot(x+u,y+v,a,b,pal[Math.max(1,i-dim)]);
       shade(0,0,thick-1.6,thick-1.6,2);
       shade(0,-1,thick-2,thick-2.2,4);
       shade(-1,-2,thick-3,thick-3.4,5);
       // Each soft knuckle curls back into the same pseudopod.
       for(let n=2;n>=0;n--){
         const u=(n-1)*(4+s),v=2-Math.abs(n-1);
         shade(u,v,2.4+s*.3,3+s,3);
         shade(u-.5,v-1,1.85+s*.4,2.6+s*.8,4);
         shade(u-1,v-2,1.3+s*.4,1.7,5);
         put(x+u-1,y+v-3,pal[6]);
       }
       line(x-4-s,y-4-s,x-2,y-5-s,pal[7],1.1);
       line(x,y-5-s,x+2,y-5-s,pal[6]);put(x+4,y-4-s,pal[7]);
     }
   };
   if(!prone){leg(bx,by,true);leg(fx,fy,false)}
   if(frame===13||frame===18){
     for(let n=0;n<5;n++){
       const s=frame===13?-1:(n%2?-1:1);
       const tx=cx+s*(31+n*4),ty=cy-18+n*7;
       if(frame===13)line(tx-5,ty,tx+6,ty,pal[n%2?4:6]);
       else{line(tx-2,ty,tx+2,ty,pal[5]);line(tx,ty-2,tx,ty+2,pal[7])}
     }
   }
   arm(ax,ay,true);
   if(lifting||charging)arm(px,py,false);
   // Macrophage microvilli and the neutrophil's swept-back membrane folds.
   const buds=big?[[-18,7,-23,6,4],[-19,-1,-25,-5,4.6],[-15,-10,-21,-17,4.3],[-8,-16,-10,-22,4.5],
     [0,-18,2,-22,3.4],[11,-13,16,-17,3.9],[18,-5,22,-9,3.5],[18,6,22,9,3.6]]:
     [[-13,-10,-23,-11,3.9],[-7,-15,-14,-20,3.9],[-17,-4,-24,-2,3.3]];
   for(const [a,b,d,e,r] of buds){
     const sway=frame===1?1:0;
     const x=X(d-sway,e),y=Y(e+sway);
     if(big)lobe([[X(a,b),Y(b),r+1.4],[x,y,r]]);
     else lobe([[X(a,b),Y(b),r+1.4],[(X(a,b)+x)/2,y-2,r+.7],[x,y,r]]);
     line(x-1,y-1,x+1,y-2,pal[6]);put(x,y-2,pal[7]);
   }
   // Curved cell membrane. All bands are quantized in sprite space.
   const wobble=frame===1?.4:0;
   for(let iy=Math.floor(-ry-4);iy<=ry+4;iy++)for(let ix=Math.floor(-rx-14);ix<=rx+14;ix++){
     const v=iy/ry,u=(ix+tilt*v)/rx;
     const a=Math.atan2(v,u),r=Math.hypot(u,v);
     const d=(r-1-Math.sin(a*5+1+wobble)*(big?.046:.023)-Math.cos(a*8+.6)*(big?.021:.014))*Math.min(rx,ry);
     if(d>1.5)continue;
     let shade=d>0?0:d>-.9?1:d>-1.9?4:0;
     if(d<=-1.9){
       const f=(u+.22)**2+(v+.34)**2;
       shade=f<.65?6:f<1?5:f<1.38?4:f<1.58?3:2;
       if(v<-.35&&d>-3.4)shade=7;
       if(d>-3.4&&u>.52&&v<.4)shade=6;
       if(d>-2.8&&v>.3)shade=3;
       if(big&&shade===6&&f>.32)shade=5;
     }
     put(cx+ix,cy+iy,body[shade])
   }
   const particle=(a,b,r)=>{
     const x=X(a,b),y=Y(b);
     if(r===1){put(x,y,pal[3]);put(x,y-1,pal[7]);return}
     dot(x,y,r,r,pal[big?2:3]);dot(x,y-1,r-.6,r-.6,pal[big?4:5]);
     put(x-1,y-1,pal[7]);put(x+1,y,grain)
   };
   for(const [a,b,r] of [[-14,-8,1],[-16,-3,1],[-16,3,2],[-11,9,1],[-6,13,2],[3,15,1],
     [9,11,1],[14,8,1],[15,-7,1],[9,-13,1],[3,-16,1],[-5,-15,1],[-9,-13,1],[-2,9,1],[-5,4,1]])
     particle(a,b,r);
   if(big){
     particle(-10,8,3.7);particle(3,13,2.7);particle(10,-11,3);particle(-13,-9,2.4);
     // Reniform nucleus, indentation facing the leading edge.
     const renal=[[-10,0,4.4],[-11,-5,5],[-9,-9,4.4],[-4,-11,4.3],[2,-11,4]];
     for(let pass=0;pass<4;pass++)for(const [a,b,r] of renal){
       const sz=r*rx/21+[.8,0,-.8,-1.7][pass];
       dot(X(a,b),Y(b)-pass*.4,sz,sz*h/100,plum[pass])
     }
     line(X(-12,-4),Y(-4),X(-10,-8),Y(-8),plum[4]);put(X(-10,-8),Y(-8),plum[5]);
     line(X(-5,-13),Y(-13),X(-2,-13),Y(-13),plum[4]);
     dot(X(-10,1),Y(1),1.5,1.4,plum[1]);dot(X(-2,-10),Y(-10),1.4,1.4,plum[1])
   }else{
     // Three connected lobes. Keep the narrow chromatin bridges visible.
     for(const [a,b,d,e] of [[-12,-5,-3,-12],[-3,-12,8,-9]]){
       line(X(a,b),Y(b),X(d,e),Y(e),violet[0],1.9);
       line(X(a,b),Y(b),X(d,e),Y(e),violet[2],1);
     }
     sphere(X(-12,-5),Y(-5),4.2,violet,h/100);
     sphere(X(-3,-12),Y(-12),4.7,violet,h*.0086);
     sphere(X(8,-9),Y(-9),4.3,violet,h/100);
     for(const [a,b] of [[-15,1],[-7,-2],[-6,6],[-8,-15],[3,-5],[14,6],[10,13],[1,11],[-1,16],[1,-6]]){
       const x=X(a,b),y=Y(b);put(x,y,0x4766a9);put(x+1,y,0x8297dc);put(x,y-1,pal[7])
     }
   }
   // Heavy brows, two glints and asymmetric eyes readable at combat scale.
   const mx=X(5,2),my=Y(2),focus=[7,9,11,13,18].includes(frame);
   if(prone||frame===14||frame===15){
     for(const i of [-5,5]){
       line(mx+i-2,my-2,mx+i+2,my+1,ink,1);
       line(mx+i+2,my-2,mx+i-2,my+1,ink,1)
     }
     dot(mx+1,my+4,2.8,1.7,ink)
   }else{
     for(let eye=0;eye<2;eye++){
       const side=eye?1:-1;
       const x=mx+(eye?6:-5),y=my-(focus?1:0),w=eye?4:5;
       for(let u=-w;u<=w;u++){
         const brow=Math.round(-2-u*side*.56),bottom=Math.round(4-(u/w)**2*2-u*side*.23);
         for(let v=brow;v<=bottom;v++){
           let color=(v===bottom||Math.abs(u)===w)?ink:v<brow+2?0xcabde9:paper;
           if((u-(eye?1:2))**2+(v-1)**2*.33<4.2){
             color=v>1&&v<bottom?(big?0xff6326:0x1594ea):ink
           }
           put(x+u,y+v,color)
         }
       }
       put(x+(eye?1:2),y,paper);
       line(x+side*(w+1),y-6,x-side*(w-1),y,ink,1.05)
     }
     if(focus){
       dot(mx+1,my+8,4.3,3.6,ink);
       dot(mx,my+9,2.4,1.4,0xfe5276);line(mx-1,my+6,mx+3,my+6,paper)
     }else{
       line(mx-3,my+7,mx+2,my+7,ink,1);line(mx+2,my+7,mx+5,my+5,ink,1);
       put(mx+3,my+6,paper);put(mx+2,my+6,paper)
     }
   }
   if(!lifting&&!charging)arm(px,py,false);
   if(frame===7||frame===9||frame===13){
     const side=frame===7?1:-1;
     for(let j=0;j<3;j++)line(23+j*3,cy+side*(9+2*j),37,cy+side*(8+2*j),j===1?pal[4]:pal[7])
   }
   if(charging)for(let i=0;i<6;i++){
     const a=Math.PI*i/3,t=Math.round(41*Math.cos(a)),b=Math.round(31*Math.sin(a));
     dot(t,cy+b,2,2,pal[5]);put(t,cy+b,paper)
   }
 }
 ctx.putImageData(sheet,0,0);return canvas
}
g.FuryHeroes={build:()=>({p1:bake(false),p2:bake(true)})};
})(window);
