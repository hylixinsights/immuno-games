/* Innate Fury. Arcade symbols for throwable resources, recovery and cytokines.
   Bake pixel masks once, with highlights and a dark contour on every silhouette. */
(function(g){
'use strict';
const sizes=[[29,29],[25,26],[40,25],[31,30],[17,15],[25,25],[25,25],[25,25]];
const ink=0x180f34,white=0xfffff4;
function bake([w,h],type){
 const tile=document.createElement('canvas');tile.width=w;tile.height=h;
 const c=tile.getContext('2d'),pixels=new Uint32Array(w*h);
 function put(x,y,v){
   x=Math.round(x);y=Math.round(y);
   if(x>0&&x<w-1&&y>0&&y<h-1)pixels[x+y*w]=v;
 }
 function disk(x,y,rx,ry,k){
   for(let j=Math.ceil(y-ry);j<=y+ry;j++)
     for(let i=Math.ceil(x-rx);i<=x+rx;i++)
       if(((i-x)/rx)**2+((j-y)/ry)**2<=1)put(i,j,k);
 }
 function path(points,k,r=0,shift=0){
   for(let n=2;n<points.length;n+=2){
     const x=points[n-2],y=points[n-1]+shift,u=points[n]-x,v=points[n+1]+shift-y;
     const len=Math.ceil(Math.hypot(u,v))||1;
     for(let i=0;i<=len;i++){
       const a=x+u*i/len,b=y+v*i/len;
       if(r>0)disk(a,b,r,r,k);else put(a,b,k);
     }
   }
 }
 function star(x,y,v){
   path([x-2,y,x+2,y],v);path([x,y-2,x,y+2],v);
   put(x,y,white)
 }
 function bead(x,y,r,p){
   disk(x,y,r,r,p[0]);disk(x,y-.35,r-.62,r-.62,p[1]);
   disk(x-.3,y-.75,r-1.2,r-1.25,p[2]);
   if(r>=3)path([x-1,y-1,x,y-2],p[3]);
   put(x-1,y-1,white);
 }
 if(type===0){
   // Violet vesicle with clusters of luminous enzymes under its membrane.
   for(const [x,y,r,k] of [[14,14,13.45,0x49217b],[14,13.6,12.8,0xf378fa],
         [14,13,11.6,0x6b2bc3],[14,13.7,10.7,0x361364],[13,11.6,9.2,0x662597]])
     disk(x,y,r,r,k);
   const rose=[0x390d66,0xd22fae,0xff76ce,0xffd5ed],lilac=[0x260f57,0x8743dc,0xda9dff,0xffffe2];
   for(const [x,y,r,q] of [[16,7,3.3,rose],[10,10,3.5,lilac],[21,12,3.1,lilac],[8,17,2.9,rose],
                [14,15,4.2,rose],[19,19,3.5,lilac],[12,21,2.4,lilac]])bead(x,y,r,q);
   for(const [x,y] of [[5,13],[12,5],[17,11],[22,16],[16,21],[8,20],[13,18]])put(x,y,0xffe2ab);
   path([3,11,5,7,9,4,14,3],0xf9abff,1.3);path([4,10,6,7,10,4,13,4],white);
   path([20,24,24,20,25,17],0xf4c8ff);path([12,26,16,26],0xbc76ff);
   star(6,7,0xfff4fc);
 }else if(type===1){
   // Gold folded peptide with three strands and short crosslinks.
   const gold=[0x782737,0xfb7925,0xffce39,0xfff499];
   for(const link of [[3,16,14,20],[9,7,20,11],[8,13,17,16]]){
     path(link,0x974124,1.3);path(link,0xffb425)
   }
   const fold=[3,17,8,5,11,3,13,5,8,20,10,22,13,20,18,6,21,6,21,10,17,19];
   path(fold,0x6b2237,2.2);path(fold,0xe64b18,1.8);path(fold,0xffb329,1.4,-.6);path(fold,0xffeb70,0,-1);
   for(const [x,y] of [[3,17],[6,10],[10,4],[12,8],[10,14],[10,21],[15,15],[20,6],[20,12],[17,19]])
     bead(x,y,2.65,gold);
   star(9,4,0xffffa0);star(17,18,0xfffdc5);
 }else if(type===2){
   // Interlocking, branched fibrin fibres. Negative space keeps the net open.
   const lines=[[2,15,9,14,14,7,25,4,32,8,37,14],[6,20,10,14,19,12,24,4,29,2],
     [3,9,10,6,17,3,24,5,30,12,37,13],[8,21,15,19,21,12,30,12,35,7],
     [14,7,19,12,25,20,32,19,37,14],[3,9,9,14,14,19,20,22,25,21,30,12,32,8],
     [2,15,6,20,14,19,25,15,32,19,36,20],[5,4,13,7,16,3,20,2]];
   for(const a of lines)path(a,0x084058,1.85);
   for(let i=0;i<lines.length;i++){
     const a=lines[i];
     path(a,0x087e88,1.2);path(a,i%3?0x51ffd2:0x24cdbe,0,-.4);
   }
   for(const [x,y] of [[3,9],[9,14],[13,7],[20,12],[24,5],[30,12],[14,19],[25,21],[32,19],[36,14]]){
     disk(x,y,2,1.8,0x15a69e);disk(x-.3,y-.6,1.4,1.2,0x79ffe0);put(x-1,y-1,white)
   }
   star(13,7,0xc9ffff);star(25,20,0xb6ffeb);
 }else if(type===3){
   // A folded blue fragment carrying the C3b visual tag.
   const blue=[0x212783,0x1557da,0x27baff,0xb6f7ff];
   disk(15,15,11,11,blue[0]);
   for(const [x,y,r] of [[10,8,5],[16,6,5],[23,9,5],[25,15,5],[23,21,4],[19,24,5],[12,23,5],[6,21,4],[6,15,5]])
     bead(x,y,r,blue);
   disk(15,15,11,9,0x3aaeff);disk(15,15,10,8,0x173d9b);
   const letters=['01110.11110.10000','10001.00001.10000','10000.00001.11110','10000.01110.10001','10000.00001.10001','10001.00001.10001','01110.11110.11110'];
   for(let j=0;j<letters.length;j++)for(let i=0;i<letters[j].length;i++)if(letters[j][i]==='1'){
     put(7+i,13+j,0x0f2158);put(7+i,12+j,white);
   }
   star(9,6,0xacf7ff);star(19,24,0xa2eaff)
 }else if(type===4){
   // Capsule-shaped green recovery pack.
   for(let y=1;y<14;y++){
     const inset=y===1||y===13?2:y===2||y===12?1:0;
     path([1+inset,y,15-inset,y],y<=2?0x84ffad:y<=9?0x12cb79:y<=11?0x0f965f:0x06534f);
   }
   path([2,4,4,2,6,2],white);
   for(let j=-1;j<=1;j++){
     path([8+j,4,8+j,12],0x095266);path([4,8+j,12,8+j],0x095266)
   }
   for(let j=-1;j<=1;j++){
     path([8+j,3,8+j,11],white);path([4,7+j,12,7+j],white)
   }
 }else{
   // Raised badges. The outer cut and the white glyph both encode the effect.
   const [rim,glint,bevel,face,base]=[
     [0xff964f,0xffe99a,0xe84923,0x812437,0x430f2d], // IFN-γ, strike
     [0x69e5ff,0xc6ffff,0x2784dc,0x144685,0x171d5c], // GM-CSF, protection
     [0xff80df,0xffd7ff,0xdb269e,0x751373,0x390e52]  // TNF, special
   ][type-5];
   const shield=[0,3,6,9,11,11,11,11,11,11,11,11,10,10,9,9,8,7,6,5,4,2,0];
   function inside(x,y){
     const a=Math.abs(x-12),b=Math.abs(y-12);
     if(type===5)return Math.max(a,b)<=8||a+b<=11;
     if(type===6)return a<=shield[y-1];
     return Math.max(a,b)<=11&&a+b<=12;
   }
   function edge(x,y){
     return !inside(x-1,y)||!inside(x+1,y)||!inside(x,y-1)||!inside(x,y+1);
   }
   for(let y=1;y<24;y++)for(let x=1;x<24;x++){
     if(!inside(x,y))continue;
     const outer=edge(x,y),lip=outer||edge(x-1,y)||edge(x+1,y)||edge(x,y-1)||edge(x,y+1);
     const tone=x+y<17?glint:x+y>31?bevel:rim;
     put(x,y,lip?(outer?tone:rim):y<12?face:base);
   }
   if(type===5){
     // Four knuckles and a folded thumb.
     const fist=['......##...','...##.##.##','##.##.##.##','##.##.##.##',
       '.........##','######.####','#######.###','###....####',
       '##.########','.#########.','..########.','...######..'];
     fist.forEach((row,y)=>{for(let x=0;x<row.length;x++)if(row[x]==='#')put(7+x,6+y,y>9?glint:white)});
   }else if(type===6){
     for(const [i,r] of [0,3,6,6,6,6,6,6,5,5,4,3,2,1,0].entries()){
       path([12-r,5+i,12+r,5+i],white);
       if(i>=3&&i<12)path([12,5+i,12+Math.min(4,r-1),5+i],rim);
     }
   }else{
     const bolt=[[12,13],[11,14],[11,14],[10,13],[9,12],[9,12],[8,17],
       [7,16],[7,15],[12,14],[11,13],[11,12],[10,11],[10,10]];
     bolt.forEach(([l,r],i)=>path([l,5+i,r,5+i],i>10?glint:white));
   }
 }
 const data=c.createImageData(w,h);
 for(let i=0;i<w*h;i++){
   const v=pixels[i]||((pixels[i-w]||pixels[i+w]||pixels[i-1]||pixels[i+1])?ink:0);
   if(!v)continue;
   data.data.set([v>>16,v>>8&255,v&255,255],4*i);
 }
 c.putImageData(data,0,0);return tile;
}
const tiles=sizes.map(bake);
function paint(ctx,type,x,y){
 const tile=tiles[type];
 if(tile)ctx.drawImage(tile,Math.round(x-tile.width/2),Math.round(y-tile.height))
}
g.MareProps={paint,sizes};
})(window);
