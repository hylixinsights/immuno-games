/* Innate Fury • parallax tissue panoramas, painted once at arcade resolution.
   "far" moves at about one sixth of camera speed. "near" includes the floor.
   Seeded placement keeps every landmark at the same position on both devices. */
(function(g){
'use strict';
function build(stage){
  let seed=81713+stage*1723, c;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0) / 4294967296);
  const r=(a,b)=>a+(b-a)*rand(), int=(a,b)=>Math.floor(r(a,b+1));
  const {round,sin,cos,PI}=Math, tau=PI*2;
  const warm=stage===0,cold=stage===1,oral=stage===2,gut=stage===3,liver=stage===4;
  const width=5*480;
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
  // The brush border follows both sides of the villus, including its tip.
  // A pale lymphatic vessel and a red capillary loop sit inside the core.
  function villus(x,y,radius,bend,detail){
    const axis=h=>x+bend*(h-y)/(160-y)+3*sin(h*.053);
    const spine=[];
    for(let h=y;h<175;h+=6)spine.push(axis(h),h);
    line(spine,radius*2+2,'#072b39');line(spine,radius*2,'#296056');
    line(spine,radius*1.6,'#6b904e');line(spine,radius*1.23,'#32594d');
    if(!detail)return;
    const rim=[];
    for(let h=154;h>y;h-=8)rim.push([axis(h),h,-PI]);
    for(let i=0;i<=7;i++)rim.push([axis(y),y,-PI+PI*i/7]);
    for(let h=y+8;h<160;h+=8)rim.push([axis(h),h,0]);
    const loop=rim.flatMap(([u,v,t])=>[u+(radius-10)*cos(t),v+(radius-10)*sin(t)]);
    for(let j=0;j<spine.length;j+=2){
      for(const d of [-1,1]){
        const u=spine[j]+d*(radius-10)*.55,v=spine[j+1];
        oval(u,v,2.5,4,'#467156');box(u-1,v-2,2,2,'#6a9f6e')
      }
    }
    line(spine.slice(2),6,'#224745');line(spine.slice(2),4,'#69c78b');
    line(spine.slice(2),1,'#ffffa6');
    line(loop,5,'#472f3c');line(loop,3,'#d25d45');
    for(let i=0;i<loop.length;i+=4)oval(loop[i],loop[i+1],1.1,2.3,'#ffac61');
    for(const [u,v,t] of rim){
      c.save();c.translate(u,v);c.rotate(t);c.translate(radius-3,0);
      const goblet=rand()<.12;
      oval(0,0,6,5,'#0f403f');oval(0,0,5.3,4.2,goblet?'#65d395':'#b4bb5e');
      oval(-1,.4,4,3.7,goblet?'#2b9882':'#6e9855');
      oval(-1.8,0,2.4,2.1,'#1b4550');box(-2,-1,1,1,'#58ae7d');
      if(goblet)oval(2,0,3,2.7,'#afffb6');
      for(let j=-3;j<5;j+=2){
        box(5,j,int(3,5),1,'#e3df74');box(8,j,1,1,'#fffabb')
      }
      c.restore()
    }
  }
  function bacillus(x,y,a){
    c.save();c.translate(x,y);c.rotate(r(-1.4,1.4));
    for(let j=-1;j<=1;j++){
      line([-a*.65,j*2,-a*1.36,j*6,-a*1.9,j*7-3,-a*2.7,j*7+1],.8,'#3e574a');
      line([0,0,a*.8,j*5+2,a*1.2,j*7-1],.7,'#3e574a')
    }
    line([-a*.6,0,a*.55,0],a*.95,'#293243');
    line([-a*.6,0,a*.55,0],a*.67,'#873342');
    line([-a*.62,-1,a*.46,-1],a*.39,'#ee7b57');
    box(-a*.56,-2,2,1,'#ffda76');box(1,-2,1,1,'#ffdda7');c.restore()
  }
  // Biconcave erythrocytes seen at different angles. The short axis sets
  // the apparent tilt. Larger cells reveal the dimple and the shaded rim.
  function disc(x,y,a,tilt,angle){
    const b=a*tilt;
    c.save();c.translate(x,y);c.rotate(angle);
    oval(0,a*.07,a+1,b+a*.18,'#290c2d');
    oval(0,a*.08,a,b+a*.12,'#8b1032');
    oval(0,0,a*.98,b+a*.04,'#d61732');
    oval(-a*.04,-a*.07,a*.9,b,'#fa3d34');
    oval(-a*.09,-a*.05,a*.77,b*.83,'#e6222d');
    oval(-a*.07,-a*.08,a*.46,b*.49,'#920c30');
    arc(-a*.08,-a*.08,a*.46,b*.46,.15,2.6,a*.08,'#ff7241');
    arc(0,-a*.07,a*.91,b,3.51,5.7,a*.09,'#ff9560');
    if(a>11){
      arc(-a*.04,-a*.1,a*.85,b*.91,3.97,4.76,a*.056,'#ffe493');
      arc(-a*.07,-a*.08,a*.41,b*.38,3.56,5.4,a*.066,'#610b2f');
      arc(0,a*.1,a*.92,b+a*.09,.23,1.31,1,'#f7436d');
      box(-a*.68,-b*.72,2,1,'#ffe190');
      if(a>20){
        arc(-a*.09,-a*.05,a*.7,b*.76,.5,2.94,a*.08,'#fc3935');
        arc(-a*.05,-a*.07,a*.87,b*.94,5,5.28,1.4,'#ffe098');
        for(let i=0;i<21;i++){
          const t=i*2.4,p=.58+.2*sin(i*1.78);
          box(p*a*cos(t),p*b*sin(t)-a*.07,i%3===0?2:1,1,i%2?'#ff926969':'#62072a54')
        }
      }
    }
    c.restore()
  }
  // Hepatocyte plates lie between the radial sinusoids of a hepatic lobule.
  function hepatocyte(x,y,a,bright){
    const poly=(scale,dy,col)=>{
      c.beginPath();
      for(let k=0;k<12;k++){
        const f=k*PI/6+.11*cos(.53*y),q=a*scale*(.95+.04*cos(k*PI)+.085*sin(x+y*.3+k*1.3));
        c.lineTo(round(x+q*cos(f)),round(y+dy+q*.98*sin(f)))
      }
      c.closePath();c.fillStyle=col;c.fill()
    };
    poly(1.1,0,'#241336');poly(1.04,-.6,bright?'#ffba6c':'#c46a5d');
    poly(.98,1,'#792e56');poly(.84,0,bright?'#c46248':'#a14653');
    for(let j=0;j<7;j++)
      box(x+r(-.64,.64)*a,y+r(-.55,.55)*a,2,1,j%2?'#ffb750':'#86315c');
    const count=rand()<.24?2:1;
    for(let j=0;j<count;j++){
      const u=x+(j-(count-1)*.5)*a*.56;
      oval(u,y,a*.32,a*.36,'#3b1e50');oval(u,y-1,a*.22,a*.22,'#733462');
      box(u-1,y-2,2,1,'#feb97e')
    }
  }
  function lobule(x,y,a){
    const unit=a/6;
    for(let j=0;j<6;j++){
      const t=j*PI/3;
      c.save();c.translate(x,y);c.rotate(t);
      for(let k=1;k<=3;k++){
        const d=k*1.72*unit;
        for(let i=0;i<k;i++)
          hepatocyte(d,(i-(k-1)*.5)*1.77*unit,unit*.99,rand()>.38)
      }
      c.rotate(PI/6);
      const pts=[unit,0,unit*2.2,-1,unit*3.3,1,unit*4.6,-1,a,0];
      line(pts,unit*.82,'#321040');line(pts,unit*.67,'#863361');line(pts,unit*.39,'#471540');
      for(let i=1;i<4;i++)disc(unit*(1.5+i*1.15),0,unit*.29,.62,r(-.3,.3));
      c.restore()
    }
    oval(x,y,unit*1.4,unit*1.34,'#2c0f38');
    arc(x,y,unit*1.29,unit*1.19,0,tau,3,'#984569');
    arc(x,y,unit*1.21,unit*1.11,3.4,5.5,1.5,'#ffb185');
    disc(x+unit*.34,y+unit*.47,unit*.5,.79,-.4);
    disc(x-unit*.46,y-unit*.4,unit*.41,.46,.65)
  }
  function amoeba(x,y,a){
    const path=[];
    for(let i=0;i<20;i++){
      let t=tau*i/20,q=a*(1+.19*cos(5*t)+.26*sin(3*t));
      path.push([x+q*cos(t),y+.82*q*sin(t)])
    }
    c.beginPath();
    for(let i=0;i<20;i++){
      const [u,v]=path[i],[s,t]=path[(i+1)%20];
      if(!i)c.moveTo((u+s)/2,(v+t)/2);
      else c.quadraticCurveTo(u,v,(u+s)/2,(v+t)/2)
    }
    c.closePath();c.fillStyle='#8564a4';c.fill();
    c.strokeStyle='#ffdf9b';c.lineWidth=1.4;c.stroke();
    oval(x-2,y-2,a*.32,a*.34,'#3b286e');oval(x-3,y-3,a*.21,a*.21,'#bb7cc1');
    disc(x+a*.5,y+1,a*.24,.8,.35);
    for(let j=0;j<4;j++)box(x+r(-.63,.61)*a,y+r(-.5,.5)*a,2,1,'#fbc18a')
  }
  function diplococcus(x,y,a){
    c.save();c.translate(x,y);c.rotate(r(-1.4,1.4));
    oval(0,0,a*1.2,a*.88,'#9373c890');
    arc(0,0,a*1.19,a*.87,0,tau,1,'#9bb7f9');
    for(const dir of [-1,1]){
      oval(dir*a*.48,0,a*.5,a*.69,'#210f39');
      oval(dir*a*.48,-.6,a*.38,a*.56,'#6648b2');
      oval(dir*a*.54,-a*.23,a*.21,a*.23,'#d083ec');
      box(dir*a*.56,-a*.36,1,1,'#ffe4ff')
    }
    c.restore()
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
  }else if(oral){
    gradient(0,0,800,165,['#300f40','#762251','#c13855','#fe6d61','#ba2b60','#3e1749']);
    for(const x of [180,390,591])aura(x,95,105,'#ffc267a0');
    c.globalAlpha=.52;
    for(let i=0;i<33;i++)hypha(i*25,160,-PI/2+r(-.46,.46),r(56,146),r(3,6),1,false);
    c.globalAlpha=.55;
    for(let x=0;x<840;x+=int(42,66))epithelium(x,130+int(-12,17),int(22,44),int(19,40),true);
    c.globalAlpha=1
  }else if(gut){
    gradient(0,0,800,165,['#0b2b42','#0c6974','#79b96d','#dcdf78','#347862','#102f46']);
    c.globalAlpha=.27;
    for(let x=-5;x<835;x+=int(18,37))villus(x,int(35,98),r(9,18),r(-26,26),false);
    c.globalAlpha=1;
    for(const x of [200,448,688]){
      aura(x,81,124,'#e9ff71a0');
      for(let i=0;i<9;i++){
        const dx=r(-52,52);line([x+dx+44,-10,x+2*dx-14,160],r(2,12),'#fbffb327')
      }
    }
    c.globalAlpha=.42;
    for(let x=-18;x<850;x+=int(19,46))villus(x,int(92,134),r(12,22),r(-12,12),false);
    c.globalAlpha=.51;
    for(let x=7;x<805;x+=int(36,63))bacillus(x,int(33,98),r(4,7));
    c.globalAlpha=1
  }else if(liver){
    gradient(0,0,800,165,['#1f134a','#512676','#a64787','#ff9551','#933d70','#351541']);
    c.globalAlpha=.46;
    for(let x=0;x<865;x+=128)lobule(x,72+18*cos(x*.014),68);
    c.globalAlpha=1;
    for(const x of [205,427,654]){
      aura(x,95,126,'#ffaf4ca9');aura(x,90,56,'#ffd974a0')
    }
    for(let i=0;i<4;i++){
      const pts=[];
      for(let x=-10;x<825;x+=5)pts.push(x,15+i*35+21*sin(x*.025+i*4));
      line(pts,9,'#41226f6b');line(pts,7,'#3e194cb4');
      for(let j=0;j<pts.length;j+=6)disc(pts[j],pts[j+1],3,.57,r(-.5,.5))
    }
    c.globalAlpha=.38;
    for(let x=20;x<811;x+=int(49,104))amoeba(x,int(44,129),int(7,18));
    c.globalAlpha=1
  }else{
    // Warm currents of plasma run between the red cells.
    gradient(0,0,800,168,['#240c30','#75123d','#e62e37','#ff8042','#b01031','#2c0e38']);
    for(let j=0;j<11;j++){
      const pts=[];
      for(let x=-10;x<814;x+=5)
        pts.push(x,16*j+14*sin(x*.009+j*.42)+6*cos(x*.022+j*.47));
      line(pts,7,'#52073542');line(pts,.8,'#ff996e69')
    }
    for(const x of [201,523,803]){
      aura(x,81,154,'#ff562ec7');aura(x,82,66,'#ffe263d9');
      for(let j=0;j<69;j++){
        const t=r(0,tau),a=r(14,136),b=a+r(16,65);
        line([x+a*cos(t),82+a*.49*sin(t),x+b*cos(t),82+b*.49*sin(t)],r(.45,1.3),'#ffd48380')
      }
    }
    c.globalAlpha=.49;
    for(let i=0;i<127;i++)disc(int(-12,819),int(2,152),r(3,11),r(.35,.94),r(-1.5,1.5));
    c.globalAlpha=1
  }
  for(let i=0;i<324;i++){
    const x=int(0,799),y=int(1,148);
    if(i%51===0)fleck(x,y,cold?'#9effea':'#ffcd98');
    else box(x,y,int(1,2),1,cold?'#b5fff783':'#ffebb16f')
  }
  const shade=['#481937','#122855','#481937','#083d49','#301747','#350c36'][stage];
  gradient(0,104,800,166,[shade+'00',shade,'#170e30']);
  const near=layer(width);
  function fiber(x,y,x1,y1){
    const x2=(x+x1)/2,y2=(y+y1)/2+r(5,24);
    line([x,y,x2,y2,x1,y1],r(.5,1.4),'#ffe1a9ac');
    oval(x2,y2,1.6,1.6,'#ffe1a9')
  }
  if(warm){
    for(const [x,w] of [[30,121],[440,138],[727,49],[987,134],[1400,107],[1675,55],[1880,142],[2330,116]]){
      for(let j=0;j<8;j++){
        const k=j%2?1:-1;
        fiber(x+r(-20,20),int(4,53),x+k*r(25,w*1.4),int(20,111))
      }
      for(let j=0;j<4;j++){
        const span=w*(1-j*.23);
        for(let i=-span;i<=span+5;i+=int(34,51)){
          const y=j*18-2+17*cos(i/span*1.65);
          epithelium(x+i,y,r(24,37),r(12,19),j>=2)
        }
      }
    }
    for(let j=0;j<2;j++)for(let x=-15;x<width+40;x+=int(32,56)){
      const y=139+15*j+10*sin(x*.029)+r(-8,6);
      epithelium(x,y,r(22,33),r(10,19),!j)
    }
    const path=x=>116+18*sin(x*.017+2)+7*cos(x*.032);
    for(let x=55;x<width;x+=int(130,210)){
      vessel(x-36,x,t=>path(x)+.025*(t-x)*(t-x)-.98*(t-x),5,true);
    }
    vessel(-8,width+12,path,10,true);
    for(let i=0;i<64;i++){
      const x=int(0,width);
      fiber(x,path(x)+3,x+r(-75,75),151)
    }
    for(const [x,y,dir] of [[62,64,1],[421,56,-1],[754,51,1],[996,57,1],[1383,58,-1],[1701,47,-1],[1894,66,1],[2312,61,-1]]){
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
    for(const [x,a,b] of [[45,79,92],[398,81,67],[616,52,61],[883,105,89],[1035,55,62],[1385,96,103],
      [1560,63,80],[1746,72,51],[1917,88,94],[2093,52,61],[2358,110,85]]){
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
    for(let x=0;x<width+19;x+=int(37,70)){
      let y=149+int(-10,18),a=r(21,48),b=r(19,38);
      bubble(x,y,a,b,.94);
      oval(x,y-b,a*.21,4,'#112556');oval(x,y-b-1,a*.17,2.6,'#44b9c6')
    }
    vessel(-12,width+12,path,5,true,true);
    for(let i=0;i<129;i++){
      const x=int(0,width),y=int(16,136),a=r(3,9);bubble(x,y,a,a,r(.35,.81))
    }
  }else if(oral){
    for(let x=-7;x<width+41;x+=int(23,44))
      epithelium(x,142+r(-8,7),r(15,28),r(14,30),true);
    for(let x=0;x<width+40;x+=int(42,90))
      hypha(x,154,-PI*.5+r(-.65,.65),r(28,85),r(4,9),1,false);
    for(const x of [0,182,447,702,882,1140,1264,1408,1640,1841,2023,2249,2356])
      hypha(x,-12,r(1.05,1.98),r(43,94),r(5,10),2,false);
    for(const x of [26,412,535,781,945,1037,1377,1437,1575,1760,1913,1993,2278,2370]){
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
    for(const i of [53,109,275,398,444,609,737,813,958,1165,1340,1415,1485,1538,1689,1824,1946,2060,2232,2378]){
      const y=int(120,144),a=r(5,9);
      yeast(i,y,a);yeast(i+a*.76,y-a*1.4,a*.61);
      yeast(i+a*1.6,y+a*.5,a*.72)
    }
  }else if(gut){
    // Open spaces between villi let the amber light in the lumen show through.
    for(const [x,h] of [[26,61],[102,103],[302,133],[407,72],[476,45],[625,96],[739,113],[893,37],[1011,82],
        [1206,107],[1301,39],[1419,85],[1530,69],[1612,112],[1738,97],[1873,46],[1948,71],[2080,118],[2290,59],[2390,39]]){
      villus(x,h,int(17,25),int(-24,24),true);
      if(h<80)villus(x+47,h+41,17,int(-13,12),true)
    }
    for(let i=0;i<3;i++){
      const pts=[];
      for(let x=-2;x<width+7;x+=4)pts.push(x,126+i*7+7*sin(x*.032+i)+4*sin(x*.019));
      line(pts,12,'#0a526e6b');line(pts,2,'#82e6acba');line(pts,.7,'#f3ffcb')
    }
    for(let x=16;x<width;x+=int(39,87)){
      const y=int(18,112),a=r(2,6);
      oval(x,y,a,a,'#08685969');arc(x,y,a,a,3.5,5.25,1,'#f8fab7')
    }
    for(let x=122;x<width;x+=int(101,178))bacillus(x,int(39,99),r(7,11))
  }else if(liver){
    for(const [x,y,a] of [[37,80,108],[349,8,78],[467,81,95],[622,130,79],[831,16,103],[968,98,88],
      [1101,10,76],[1331,68,109],[1439,-12,71],[1528,98,58],[1775,53,108],[1920,85,91],[2100,-4,68],[2364,77,114]]){
      lobule(x,y,a)
    }
    const path=x=>125+14*sin(x*.027)+5*sin(x*.057);
    const pts=[];
    for(let x=-10;x<width+14;x+=3)pts.push(x,path(x));
    line(pts,27,'#26123a');line(pts,24,'#9a3864');line(pts,20,'#5b225d');
    line(pts,13,'#321541');
    for(let x=0;x<width+19;x+=int(14,31)){
      disc(x,path(x)+r(-2,2),r(5,11),r(.35,.71),r(-.54,.54));
      box(x-6,path(x)-11,3,1,'#fff2ad')
    }
    for(let x=10;x<width+10;x+=int(25,37))hepatocyte(x,path(x)+28,r(15,21),false);
    for(let x=156;x<width;x+=int(167,278))amoeba(x,int(54,109),r(10,18))
  }else{
    for(let x=-7;x<width+29;x+=int(43,79)){
      const y=int(25,132),a=r(10,20);
      line([x-2*a,y+7,x-3,y+1],2,'#ffb36b72');
      disc(x,y,a,r(.25,.85),r(-.86,.86))
    }
    for(let j=0;j<5;j++){
      const pts=[];
      for(let x=-10;x<width+15;x+=4)
        pts.push(x,(j<2?0:143)+(j%2)*12+6*sin(x*.015+j)+5*cos(x*.028));
      line(pts,14,'#2f0f31');line(pts,11,'#771539');line(pts,5,'#a82743');
      for(let i=0;i<pts.length;i+=16){
        oval(pts[i],pts[i+1],11,4.3,'#531335');oval(pts[i],pts[i+1]-1,8,3,'#8b1f42');
        box(pts[i]-6,pts[i+1]-3,6,1,'#f55055')
      }
    }
    for(const x of [40,125,365,471,543,712,885,1046,1218,1366,1453,1600,1724,1894,2028,2203,2341]){
      const y=int(27,121),a=r(28,46);
      disc(x,y,a,r(.33,.86),r(-.99,1.28))
    }
    for(let x=175;x<width;x+=int(110,189))diplococcus(x,int(39,123),r(6,11))
  }
  // A cool middle-value plane under the fighters, with horizontal, crimped
  // collagen fibres. Larger bundles progressively frame the foreground.
  const floor=[
    ['#341731','#60264f','#a14a68','#fd8b79','#693e67','#37254e','#221a40'],
    ['#0a1635','#133766','#1d6494','#69e6e7','#264b7b','#192b55','#10163b'],
    ['#2c1335','#612052','#973461','#ee577e','#683257','#401f48','#211632'],
    ['#0b2b38','#17443e','#35956e','#d2e38d','#295956','#173546','#12223a'],
    ['#25143f','#42205c','#914871','#ffb077','#54365e','#34234e','#191335'],
    ['#250f32','#551239','#a62250','#ff7c68','#632343','#371a38','#160f2a']
  ][stage];
  gradient(0,147,width,123,[floor[4],floor[5],floor[6],floor[6]]);
  for(const x of [190,545,730,1100,1320,1570,1900,2132,2330]){
    c.save();c.translate(x,163);c.scale(1,.42);
    aura(0,0,142,['#f8805e4f','#43ccd953','#e73e5c4d','#89f66538','#f8905554','#ff393d66'][stage]);c.restore()
  }
  for(let j=0;j<4;j++){
    const pts=[];
    for(let x=-4;x<width+14;x+=3)pts.push(x,145+j*2+1.6*sin(x*.071+j)+2*cos(x*.039));
    line(pts,5,floor[0]);line(pts,3,floor[2]);line(pts,1,j===0?floor[3]:floor[4])
  }
  for(let y=155;y<230;y+=2){
    for(let x=-45;x<width;x+=int(40,110)){
      const off=y+int(-1,2),z=r(3,13);
      const pts=[];
      for(let i=0;i<=z;i++)pts.push(x+i*5,round(off+1.5*sin(x*.06+i*.3)));
      line(pts,1,rand()>.45?'#16133345':floor[3]+'24')
    }
  }
  for(let i=0;i<850;i++){
    const x=int(0,width-1),y=int(154,228);
    box(x,y,int(1,5),1,rand()>.5?'#d3d5ff23':'#060e242f')
  }
  if(gut){
    for(let x=-7;x<width+18;x+=15){
      const y=233+round(4*sin(.031*x)+3*sin(.05*x));
      oval(x,y+20,10,23,'#061f38');oval(x,y+18,8,21,'#429875');
      oval(x,y+20,7,21,'#185654');oval(x,y+18,5,7,'#102f41');
      box(x-2,y+15,3,3,'#4ead89');
      for(let i=-6;i<=6;i+=2)box(x+i,y-5,1,int(3,6),'#75b577')
    }
  }else if(liver){
    c.save();c.globalAlpha=.66;
    for(let j=0;j<2;j++)for(let x=-10+j*18;x<width+24;x+=36)
      hepatocyte(x,246+28*j+5*sin(x*.03),r(19,23),false);
    c.restore()
  }else if(stage===5){
    c.save();c.globalAlpha=.72;
    for(let x=-3;x<width+30;x+=int(44,82))
      disc(x,r(251,267),r(24,38),r(.33,.56),r(-.5,.5));
    c.restore()
  }else for(let j=0;j<3;j++){
    const pts=[];
    for(let x=-8;x<=width+10;x+=3)pts.push(x,238+j*16+sin(x*.037+j*3)*5+sin(x*.016)*3);
    line(pts,20,floor[6]);line(pts,16,floor[1]);
    for(let k=0;k<4;k++){
      const p=pts.map((v,n)=>n%2?v-6+k*3: v);
      line(p,2,k===0?floor[2]:floor[0]);line(p,1,floor[2]+'66')
    }
    for(let x=int(5,20);x<width;x+=int(40,72)){
      const y=pts[round((x+8)/3)*2+1];
      oval(x,y,11,5,floor[6]);oval(x,y-1,9,4,floor[2]);oval(x+1,y,7,3,floor[1]);
      box(x-3,y-4,4,1,floor[3])
    }
  }
  gradient(0,212,width,58,['#140e3500','#140e3559','#090c27d6']);
  return {far,near}
}
g.FuryTissues={build};
})(window);
