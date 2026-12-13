/* Innate Fury • parallax tissue panoramas, painted once at arcade resolution.
   "far" moves at about one third of camera speed. "near" includes the floor.
   Seeded placement keeps every landmark at the same position on both devices. */
(function(g){
'use strict';
function build(stage){
  let seed=81713+stage*1723, c;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0) / 4294967296);
  const r=(a,b)=>a+(b-a)*rand(), int=(a,b)=>Math.floor(r(a,b+1));
  const {round,sin,cos,PI}=Math, tau=PI*2;
  const warm=stage===0,cold=stage===1;
  function layer(width){
    const t=document.createElement('canvas');t.width=width;t.height=270;
    c=t.getContext('2d');c.lineCap='round';c.lineJoin='round';c.imageSmoothingEnabled=false;
    return t
  }
  function box(x,y,w,h,col){c.fillStyle=col;c.fillRect(round(x),round(y),round(w),round(h))}
  function oval(x,y,w,h,col){
    c.beginPath();c.ellipse(x,y,w,h,0,0,tau);c.fillStyle=col;c.fill()
  }
  function gradient(x,y,w,h,colors){
    const fill=c.createLinearGradient(0,y,0,y+h);
    colors.forEach((col,i)=>fill.addColorStop(i/(colors.length-1),col));box(x,y,w,h,fill)
  }
  function aura(x,y,size,col){
    const lit=c.createRadialGradient(x,y,0,x,y,size);
    lit.addColorStop(0,col);lit.addColorStop(1,col.slice(0,7)+'00');
    box(x-size,y-size,size*2,size*2,lit)
  }
  function line(pts,w,col){
    c.beginPath();
    for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);
    c.strokeStyle=col;c.lineWidth=w;c.stroke()
  }
  function arc(x,y,w,h,start,end,weight,col){
    c.beginPath();c.ellipse(x,y,w,h,0,start,end);c.lineWidth=weight;c.strokeStyle=col;c.stroke()
  }
  function fleck(x,y,col){
    box(x-1,y,3,1,col);box(x,y-2,1,5,col);box(x,y,1,1,'#fffceb')
  }
  // Blood vessels in perspective. Disc-shaped red cells occupy the lumen.
  function vessel(x0,x1,plot,radius,blood,random=false){
    const pts=[];
    for(let x=x0;x<x1;x+=4)pts.push(x,plot(x));
    pts.push(x1,plot(x1));
    const palettes=[
       ['#401637','#842147','#c72e58','#f65069','#ff9a7f'],
       ['#2c1846','#5b255c','#982358','#e14665','#ffafa5'],
       ['#311432','#5b1043','#a11b5d','#ea3874','#ff8a88']
    ];
    const [shadow,base,core,lit,hi]=palettes[stage];
    line(pts,radius*2+3,shadow);line(pts,radius*2,base);
    c.save();c.translate(0,-radius*.2);line(pts,radius*1.5,core);
    c.translate(0,-radius*.48);line(pts,radius*.46,lit);
    c.translate(0,-radius*.10);line(pts,.9,hi);c.restore();
    if(!blood)return;
    let x=x0+4;
    while(x<x1){
      const size=r(.64,1.04)*radius;
      c.save();c.translate(x,plot(x)+r(-.24,.24)*radius);
      c.rotate(Math.atan2(plot(x+3)-plot(x-3),6)+r(-.65,.65));
      oval(0,0,size,size*.64,shadow);
      oval(0,-.6,size*.89,size*.54,'#ff674e');
      oval(.5,.1,size*.79,size*.46,'#ce2949');
      oval(0,-.9,size*.45,size*.21,'#80113a');
      arc(0,-.9,size*.46,size*.24,.28,2.5,.8,'#ff9b67');
      arc(0,-.6,size*.81,size*.52,3.70,5.28,.95,'#ffcb8f');
      c.restore();
      x+=size*r(1.85,2.7)+(random?r(1,8):0)
    }
    for(let x=x0;x<x1;x+=int(15,38)){
      line([x,plot(x)-radius*.82,x+5,plot(x+5)-radius*.82],1,'#ffe1ae');
      box(x+8,plot(x+8)-radius*.83,2,1,'#ffafaa')
    }
  }
  // Flattened epithelial cells seen in section. Each cell gets its own
  // membrane, inset cytoplasm, nucleus and a few stained organelles.
  const membranes=[
    ['#381839','#69204b','#9d3456','#dc535c','#ff9875','#ffdb99'],
    ['#121f4c','#1b3b6b','#126499','#239cb2','#68dece','#c8fff1'],
    ['#220f3c','#561549','#812051','#bc326a','#f6738d','#ffc899']
  ][stage];
  function epithelium(x,y,a,b,lit){
    const m=membranes;
    c.save();c.translate(x,y);c.rotate(sin(x*.084+y*.12)*.14);c.translate(-x,-y);
    function rim(dx,dy,k,col){
      const l=a*k,h=b*k;
      c.beginPath();c.moveTo(x-l+dx,y-h*.3+dy);
      for(const [u,v] of [[-.90,-.74],[-.45,-1],[.53,-.92],[.87,-.71],[1,-.06],[.87,.6],[.55,.92],[-.37,.96],[-.81,.72],[-.95,.38]])
        c.lineTo(round(x+l*u+dx),round(y+h*v+dy));
      c.closePath();c.fillStyle=col;c.fill();
    }
    rim(0,0,1.04,m[0]);rim(0,-1,1,m[lit?4:2]);rim(0,1,.97,m[1]);rim(0,0,.9,m[lit?2:1]);
    line([x-a*.85,y-b*.56,x-a*.46,y-b*.86,x+a*.5,y-b*.8,x+a*.78,y-b*.62],1.5,m[lit?5:3]);
    for(let j=0;j<10;j++){
      box(x+r(-.79,.79)*a,y+r(-.6,.6)*b,int(1,3),1,m[int(0,3)])
    }
    const cx=x+r(-.28,.28)*a;
    const f=a*(.36+.07*cos(x*.15)),k=b*(.49+.06*sin(y));
    oval(cx,y,f,k,m[0]);oval(cx+1,y,f*.86,k*.8,warm?'#642557':'#621950');
    oval(cx+f*.38,y+.6,f*.33,k*.42,m[lit?3:2]);
    box(cx-f*.29,y-1,1,1,m[lit?3:2]);
    arc(cx,y,f-.5,k-.5,3.83,5.61,1,m[lit?3:2]);
    box(cx-f*.5,y-k*.8,2,1,m[lit?4:3]);c.restore()
  }
  // Alveoli and surfactant bubbles in several depth planes.
  function bubble(x,y,a,b,power=1){
    c.save();c.globalAlpha*=power;
    oval(x,y,a,b,'#15479162');
    arc(x,y,a,b,0,tau,Math.max(1,a*.07),'#122552c9');
    arc(x,y,a-1,b-1,.03,4.91,Math.max(1,a*.05),'#27b5c9');
    arc(x,y,a-2,b-2,2.74,4.67,1,'#b9fff3');
    arc(x,y,a*.82,b*.79,3.66,4.58,Math.max(1,a*.09),'#a6f9f5a8');
    arc(x,y,a*.83,b*.83,.55,1.45,Math.max(1,a*.08),'#57effcb8');
    arc(x,y,a*.94,b*.94,.16,1.53,.9,'#56a5ff');
    box(x-a*.56,y-b*.62,Math.max(1,a*.11),Math.max(1,b*.09),'#e8ffff');
    if(a>12)box(x-a*.35,y-b*.74,2,1,'#edffff');
    c.restore()
  }
  // Segmented, branching fungal filaments. The branches remain attached at
  // their septa. A narrow edge of reflected light separates each depth plane.
  function hypha(x,y,angle,len,w,depth,pale){
    const colors=pale?['#331537','#843b65','#de8b9c','#ffcfba','#fff2d4']:
      ['#341337','#5d204d','#91365e','#bf4e72','#fe8592'];
    const n=Math.max(3,round(len/17)),nodes=[[x,y,angle]],bend=r(-.125,.125);
    for(let j=1;j<=n;j++){
      angle+=bend+r(-.27,.27);
      x+=cos(angle)*len/n;y+=sin(angle)*len/n;
      nodes.push([round(x),round(y),angle]);
    }
    if(depth>0){
      for(let j=0;j<2;j++){
        const z=nodes[round(n*(j?.65:.37))];
        hypha(z[0],z[1],z[2]+(j?1:-1)*r(.56,1.08),len*r(.34,.65),w*.69,depth-1,pale)
      }
    }
    const pts=nodes.flatMap(a=>a.slice(0,2));
    c.save();line(pts,w+2.4,colors[0]);line(pts,w,colors[1]);
    c.translate(-1,-.65);line(pts,w*.72,colors[2]);
    c.translate(-.5,-.5);line(pts,w*.42,colors[3]);c.restore();
    for(let j=1;j<n;j++){
      const [u,v,t]=nodes[j],dx=sin(t)*w*.47,dy=-cos(t)*w*.47;
      line([u-dx,v-dy,u+dx,v+dy],w>=6?2:1,colors[1]);
      box(u-1,v-3,1,1,colors[4]);
      if(w>6)oval(u,v+5,1.6,2.4,colors[1])
    }
    const head=nodes[n];oval(head[0]-.5,head[1]-.5,w*.35,w*.35,colors[3]);
    if(w>4)box(head[0]-2,head[1]-2,2,2,colors[4])
  }
  const far=layer(800);
  box(0,0,800,270,'#150e31');
  if(warm){
    gradient(0,0,800,160,['#53194e','#b83962','#f56d64','#ffc576','#f57562','#873565']);
    for(const x of [265,547]){
      aura(x,80,120,'#ffe280e0');aura(x,72,52,'#ffefa3dc');
      for(let n=0;n<12;n++){
        const dx=r(-44,44),end=dx*2.1;
        line([x+dx*.4,0,x+end,157],r(1,13),'#ffefa22c')
      }
    }
    // The two torn edges of the epidermis hang over a sunlit wound.
    c.globalAlpha=.23;
    for(let row=0;row<4;row++)for(let x=0;x<842;x+=int(19,35)){
      const top=53+25*cos((x-242)*.0205)+9*sin(x*.043);
      epithelium(x,top+row*14+int(-3,3),r(14,25),r(7,13),true)
    }
    c.globalAlpha=1;
    for(const x of [242,548]){
      aura(x,68,104,'#ff913ce5');
      aura(x,67,80,'#ffec8bea');
      for(const dx of [-34,-12,10,47]){
        line([x+dx,0,x+dx*1.8-20,139],dx===10?16:4,'#fff7b433');
        line([x+dx+8,0,x+dx*1.8-12,139],1,'#fffacd82')
      }
    }
    c.globalAlpha=.82;
    for(let i=0;i<2;i++)for(let x=-25;x<850;x+=int(30,47)){
      const ridge=122-18*cos((x+24*i)*.026)+sin(x*.015)*10+i*19;
      epithelium(x,ridge,r(20,33),r(11,21),true)
    }
    c.globalAlpha=.55;vessel(-10,818,x=>100+sin(x*.026+1)*16,5,true);
    c.globalAlpha=1;
  }else if(cold){
    gradient(0,0,800,159,['#101442','#173575','#217aae','#49c8cf','#1772ac','#1b275f']);
    for(const x of [192,442,676])aura(x,82,102,'#7cfff4b2');
    for(let i=0;i<2;i++)for(let x=-15;x<839;x+=int(34,50)){
      bubble(x,29+i*70+int(-12,16),int(25,47),int(24,55),i?.36:.26)
    }
    for(let i=0;i<11;i++){
      const x=72*i;
      line([x+43,0,x-84,167],r(4,27),'#cefff514');
      line([x+66,0,x-46,127],2,'#cefff51f')
    }
    c.globalAlpha=.48;
    vessel(-8,816,x=>98+12*cos(x*.022)-8*sin(x*.04),3,false);
    c.globalAlpha=1;
    for(let x=0;x<810;x+=int(18,38))bubble(x,131+int(-20,25),int(13,32),int(18,41),.74);
  }else{
    gradient(0,0,800,165,['#300f40','#762251','#c13855','#fe6d61','#ba2b60','#3e1749']);
    for(const x of [180,390,591])aura(x,95,105,'#ffc267a0');
    c.globalAlpha=.52;
    for(let i=0;i<33;i++)hypha(i*25,160,-PI/2+r(-.46,.46),r(56,146),r(3,6),1,false);
    c.globalAlpha=.55;
    for(let x=0;x<840;x+=int(42,66))epithelium(x,130+int(-12,17),int(22,44),int(19,40),true);
    c.globalAlpha=1
  }
  for(let i=0;i<324;i++){
    const x=int(0,799),y=int(1,148);
    if(i%51===0)fleck(x,y,cold?'#9effea':'#ffcd98');
    else box(x,y,int(1,2),1,cold?'#b5fff783':'#ffebb16f')
  }
  gradient(0,104,800,166,[cold?'#2564af00':'#b9356300',cold?'#122855':'#481937','#170e30']);
  const near=layer(1440);
  function fiber(x,y,x1,y1){
    const x2=(x+x1)/2,y2=(y+y1)/2+r(5,24);
    line([x,y,x2,y2,x1,y1],r(.5,1.4),'#ffe1a9ac');
    oval(x2,y2,1.6,1.6,'#ffe1a9')
  }
  if(warm){
    for(const [x,w] of [[30,121],[440,138],[727,49],[987,134],[1400,107]]){
      for(let j=0;j<8;j++){
        const k=j%2?1:-1;
        fiber(x+r(-20,20),int(4,53),x+k*r(25,w*1.4),int(20,111))
      }
      for(let j=0;j<4;j++){
        const width=w*(1-j*.23);
        for(let i=-width;i<=width+5;i+=int(34,51)){
          const y=j*18-2+17*cos(i/width*1.65);
          epithelium(x+i,y,r(24,37),r(12,19),j>=2)
        }
      }
    }
    for(let j=0;j<2;j++)for(let x=-15;x<1480;x+=int(32,56)){
      const y=139+15*j+10*sin(x*.029)+r(-8,6);
      epithelium(x,y,r(22,33),r(10,19),!j)
    }
    const path=x=>116+18*sin(x*.017+2)+7*cos(x*.032);
    for(let x=55;x<1440;x+=int(130,210)){
      vessel(x-36,x,t=>path(x)+.025*(t-x)*(t-x)-.98*(t-x),5,true);
    }
    vessel(-8,1452,path,10,true);
    for(let i=0;i<38;i++){
      const x=int(0,1440);
      fiber(x,path(x)+3,x+r(-75,75),151)
    }
    for(const [x,y,dir] of [[62,64,1],[421,56,-1],[754,51,1],[996,57,1],[1383,58,-1]]){
      const xx=x+dir*72, yy=path(xx)-8;
      for(let i=0;i<8;i++){
        const dx=r(-27,32);
        line([x+dx,y-12,xx+dx*.42,yy,xx-dir*32+dx*.8,y+6],r(.4,1),'#ffdba884')
      }
      for(let j=0;j<3;j++){
        const py=y+j*(yy-y)/3;
        line([x-19*dir,py-5,xx-25*dir,py+6,xx+11*dir,py],.8,'#ffdda5a6');
        box(xx-25*dir,py+5,2,2,'#ffeff4')
      }
    }
  }else if(cold){
    // A succession of alveolar arches with capillary loops in their walls.
    const path=x=>135+sin(x*.021)*11+7*sin(x*.038);
    for(const [x,a,b] of [[45,79,92],[398,81,67],[616,52,61],[883,105,89],[1035,55,62],[1385,96,103]]){
      const y=int(17,31);
      bubble(x,y,a,b,.86);
      arc(x,y,a,b,.1,3,7,'#13355c');
      arc(x,y,a,b,.15,3,4,'#137e9d');
      arc(x,y,a-3,b-3,.15,3,2,'#78fdee');
      for(let n=1;n<=13;n++){
        const v=n*.224;
        bubble(x+cos(v)*(a-5),y+sin(v)*(b-5),r(3,8),r(4,8),.9)
      }
      // Link both ends of the capillary to smaller branches.
      for(const dir of [-1,1]){
        const xx=x+dir*a*.92,yy=y+(b+5)*.392;
        const pts=[xx,yy,xx+dir*6,yy-16,xx+dir*10,yy-23,xx+dir*12,-4];
        line(pts,5,'#161c46');line(pts,3,'#962869');line(pts,1,'#ea4f7c')
      }
      vessel(x-a*.92,x+a*.92,q=>y+(b+5)*Math.sqrt(Math.max(0,1-((q-x)/a)**2)),4,true);
    }
    for(let x=0;x<1459;x+=int(37,70)){
      let y=149+int(-10,18),a=r(21,48),b=r(19,38);
      bubble(x,y,a,b,.94);
      oval(x,y-b,a*.21,4,'#112556');oval(x,y-b-1,a*.17,2.6,'#44b9c6')
    }
    vessel(-12,1452,path,5,true,true);
    for(let i=0;i<77;i++){
      const x=int(0,1440),y=int(16,136),a=r(3,9);bubble(x,y,a,a,r(.35,.81))
    }
  }else{
    for(let x=-7;x<1481;x+=int(23,44))
      epithelium(x,142+r(-8,7),r(15,28),r(14,30),true);
    for(let x=0;x<1480;x+=int(42,90))
      hypha(x,154,-PI*.5+r(-.65,.65),r(28,85),r(4,9),1,false);
    for(const x of [0,182,447,702,882,1140,1264,1408])
      hypha(x,-12,r(1.05,1.98),r(43,94),r(5,10),2,false);
    for(const x of [26,412,535,781,945,1037,1377,1437]){
      const dir=x%480<240?1:-1;
      hypha(x,162,-PI*.5+dir*.35,r(93,158),r(8,13),2,true);
      hypha(x+9,151,-PI*.5-dir*.63,r(65,92),r(6,9),1,true)
    }
    // Smaller budding forms nestled near the filaments.
    function yeast(x,y,a){
      c.save();c.translate(x,y);c.rotate(r(-.6,.6));
      oval(0,0,a+1,a*1.33+1,'#311431');oval(0,0,a,a*1.33,'#ffb483');
      oval(.2,0,a*.81,a*1.14,'#942554');oval(.4,-.6,a*.68,a*.87,'#cf5a6e');
      arc(0,0,a-.6,a*1.33-.6,3.45,4.83,1.5,'#ffead7');
      box(-a*.52,-a*.55,2,2,'#ffbbb3');c.restore()
    }
    for(const i of [53,109,275,398,444,609,737,813,958,1165,1340,1415]){
      const y=int(120,144),a=r(5,9);
      yeast(i,y,a);yeast(i+a*.76,y-a*1.4,a*.61);
      yeast(i+a*1.6,y+a*.5,a*.72)
    }
  }
  // A cool middle-value plane under the fighters, with horizontal, crimped
  // collagen fibres. Larger bundles progressively frame the foreground.
  const floor=[
    ['#341731','#60264f','#a14a68','#fd8b79','#693e67','#37254e','#221a40'],
    ['#0a1635','#133766','#1d6494','#69e6e7','#264b7b','#192b55','#10163b'],
    ['#2c1335','#612052','#973461','#ee577e','#683257','#401f48','#211632']
  ][stage];
  gradient(0,147,1440,123,[floor[4],floor[5],floor[6],floor[6]]);
  for(const x of [190,545,730,1100,1320]){
    c.save();c.translate(x,163);c.scale(1,.42);
    aura(0,0,142,warm?'#f8805e4f':cold?'#43ccd953':'#e73e5c4d');c.restore()
  }
  for(let j=0;j<4;j++){
    const pts=[];
    for(let x=-4;x<1454;x+=3)pts.push(x,145+j*2+1.6*sin(x*.071+j)+2*cos(x*.039));
    line(pts,5,floor[0]);line(pts,3,floor[2]);line(pts,1,j===0?floor[3]:floor[4])
  }
  for(let y=155;y<230;y+=2){
    for(let x=-45;x<1440;x+=int(40,110)){
      const off=y+int(-1,2),z=r(3,13);
      const pts=[];
      for(let i=0;i<=z;i++)pts.push(x+i*5,round(off+1.5*sin(x*.06+i*.3)));
      line(pts,1,rand()>.45?'#16133345':floor[3]+'24')
    }
  }
  for(let i=0;i<510;i++){
    const x=int(0,1439),y=int(154,228);
    box(x,y,int(1,5),1,rand()>.5?'#d3d5ff23':'#060e242f')
  }
  for(let j=0;j<3;j++){
    const pts=[];
    for(let x=-8;x<=1450;x+=3)pts.push(x,238+j*16+sin(x*.037+j*3)*5+sin(x*.016)*3);
    line(pts,20,floor[6]);line(pts,16,floor[1]);
    for(let k=0;k<4;k++){
      const p=pts.map((v,n)=>n%2?v-6+k*3: v);
      line(p,2,k===0?floor[2]:floor[0]);line(p,1,floor[2]+'66')
    }
    for(let x=int(5,20);x<1440;x+=int(40,72)){
      const y=pts[round((x+8)/3)*2+1];
      oval(x,y,11,5,floor[6]);oval(x,y-1,9,4,floor[2]);oval(x+1,y,7,3,floor[1]);
      box(x-3,y-4,4,1,floor[3])
    }
  }
  gradient(0,212,1440,58,['#140e3500','#140e3559','#090c27d6']);
  return {far,near}
}
g.FuryTissues={build};
})(window);
