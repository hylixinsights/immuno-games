/* Final result only. The host and guest build their own localized poster
   from the same finished round, without sending images or invitation codes. */
(function(g){
'use strict';
const {t:tr,lang}=g.FuryI18n;
const root=document.querySelector('#victory'),find=q=>root.querySelector(q);
const fmt=new Intl.NumberFormat(tr('en-US','pt-BR'));
const number=n=>fmt.format(n);
const paths={
 share:'M11 2H3v19h18v-8 M10 14 21 3M14 3h7v7',
 save:'M12 2v13m-6-6 6 6 6-6M3 15v6h18v-6',
 home:'M2 11 12 2l10 9M5 9v12h5v-7h4v7h5V9',
 again:'M4 11a8 8 0 1 1 2 7M4 4v7h7'
};
const icon=k=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[k]+'" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/></svg>';
const star='<svg viewBox="0 0 32 32"><path d="M16 1 20.5 11 31 12 23 20 25 30 16 25 7 30 9 20 1 12 11.5 11Z" fill="#ffbd26" stroke="#fff5a9" stroke-width="1.5" stroke-linejoin="round"/><path d="M16 1 16 17 1 12 11.5 11Z" fill="#fff7b6"/><path d="M31 12 16 17 25 30 23 20Z" fill="#ff8621"/></svg>';
const points=tr('POINTS','PONTOS');
const artPath='victory.webp?v=fury6';
let current=null,images;
function load(src){
 return new Promise(resolve=>{
   const img=new Image();
   img.onload=()=>resolve(img);
   img.onerror=()=>resolve(null);
   img.src=src;
 })
}
function preload(){
 if(!images)images=Promise.all([load(artPath).then(img=>img||load('cover.webp')),load('logo.svg')]);
 return images
}
function hide(){
 if(!current)return;
 cancelAnimationFrame(current.frame);
 current=null;
 root.hidden=true;root.replaceChildren();
 root.parentElement.classList.remove('celebrating')
}
function disconnected(){
 if(!current)return;
 find('.rematch')?.replaceWith(Object.assign(document.createElement('small'),{
   textContent:tr('Co-op ended.','Dupla encerrada.')
 }))
}
function show(info,notice){
 hide();
 const data=current={...info,notice,frame:0};
 const {score,invaders,best,record,level,duo,guest,hero}=data;
 const stageCount=MareGame.levels.length;
 data.team=duo?'NEO + MAC':hero;
 data.details=data.team+'  ·  '+(duo?tr('Co-op','Dupla'):'Solo')+'  ·  '+level;
 data.stats=stageCount+tr(' stages',' fases')+'  ·  '+stageCount*MareGame.waves+tr(' waves',' ondas')+'  ·  '+number(invaders)+tr(' invaders',' invasores');
 data.title=tr('VICTORY!','VITÓRIA!');
 data.text=tr((duo?'We beat':'I beat')+' Innate Fury with '+number(score)+' points!',(duo?'Zeramos':'Zerei')+' Innate Fury com '+number(score)+' pontos!')+' '+data.details+'.';
 data.url='https://immuno.games/innatefury/?lang='+lang+(data.kids?'&difficulty=kids':'');
 data.filename='Innate-Fury-'+score+'.png';
 const rank=record?tr('New best!','Novo recorde!'):tr('Best ','Recorde ')+number(best);
 root.innerHTML=`<div class="winScene">
   <div class="winArt"><img src="${artPath}" alt="${tr('NEO and MAC raise the trophy','NEO e MAC erguem a taça')}"></div>
   <img class="winLogo" src="logo.svg" alt="Innate Fury">
   <div class="winBoard">
     <div class="winStars" aria-hidden="true">${star.repeat(3)}</div>
     <h1 id="winTitle" tabindex="-1"><span>${data.title}</span></h1>
     <div class="winTag">${tr('Homeostasis restored!','Homeostase restaurada!')}</div>
     <div class="winScore" role="img" aria-label="${number(score)} ${points}"><span aria-hidden="true">${number(score)}</span><small>${points}</small></div>
     <div class="winRank"><span>${data.details}</span><b class="winBest${record?' record':''}">${rank}</b></div>
     <div class="winStats">${data.stats}</div>
     <div class="winActions">
       <button data-go="shareScore" class="cta sun" disabled>${icon('share')}<span>${tr('Share score','Compartilhar')}</span></button>
       <button data-go="saveScore" class="cta" disabled>${icon('save')}<span>${tr('Save image','Salvar imagem')}</span></button>
     </div>
     <div class="winLinks">
       ${guest?'<small class="rematch">'+tr('Waiting for Player 1','Aguardando o jogador 1')+'</small>':'<button class="rematch" data-go="again">'+icon('again')+tr('Play again','Jogar de novo')+'</button>'}
       <button data-go="home">${icon('home')}Menu</button>
     </div>
   </div>
 </div><canvas class="winFx" aria-hidden="true"></canvas>`;
 const art=find('.winArt img');
 art.onerror=()=>{art.onerror=null;art.src='cover.webp'};
 root.parentElement.classList.add('celebrating');
 root.hidden=false;
 find('h1').focus({preventScroll:true});
 makeCard(data);
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)animate(data)
}

// Two confetti cannons, a second burst on the final chord and a glint on the cup.
function animate(data){
 const el=find('.winScore span'),canvas=find('canvas'),ctx=canvas.getContext('2d');
 const art=find('.winArt'),colors=['#ffe63f','#fff7cf','#72fff1','#ff548a','#ffac30','#ac99ff'];
 const pieces=[];
 for(const delay of [0,1.95])for(let i=0;i<86;i++){
   const side=i%2;
   pieces.push({side,start:delay+Math.random()*.22,vx:(side?-1:1)*(.05+Math.random()*.39),
    vy:1.12+Math.random()*.54,phase:Math.random()*6.28,spin:5+Math.random()*10,
    size:.005+Math.random()*.006,color:colors[i%colors.length]})
 }
 let last=-1,cupX,cupY,sideLen;
 const start=performance.now();
 function frame(now){
   if(current!==data)return;
   const t=Math.max(0,(now-start)/1000);
   const progress=Math.min(1,Math.max(0,(t-.25)/1.73));
   const n=Math.floor(data.score*(1-(1-progress)**2));
   if(n!==last){el.textContent=number(n);last=n}
   const scale=Math.min(2,1440/Math.max(root.clientWidth,root.clientHeight),devicePixelRatio||1);
   const w=Math.round(root.clientWidth*scale),h=Math.round(root.clientHeight*scale);
   if(w!==canvas.width||h!==canvas.height||!sideLen){
     canvas.width=w;canvas.height=h;
     const a=art.getBoundingClientRect(),b=root.getBoundingClientRect();
     sideLen=a.width*scale;cupX=(a.left-b.left)*scale;cupY=(a.top-b.top)*scale;
   }
   ctx.clearRect(0,0,w,h);
   const unit=Math.min(w,h);
   for(const p of pieces){
     const age=t-p.start;
     if(age<0||age>3.1)continue;
     const x=w*(p.side+p.vx*(1-Math.exp(-age*1.1))+.016*Math.sin(p.phase+5*age));
     const y=h*(.92-p.vy*age+.59*age*age);
     if(y>h+12||y< -12)continue;
     const size=p.size*unit;
     ctx.save();ctx.translate(x,y);ctx.rotate(p.spin*age+p.phase);
     const onBoard=w>h?x>w*.5:y>h*.5;
     ctx.fillStyle=p.color;ctx.globalAlpha=(onBoard?.36:.94)*Math.min(1,(3.1-age)*2);
     ctx.fillRect(-size*.5,-size*.85,size*Math.cos(age*9+p.phase),size*1.7);ctx.restore()
   }
   for(const [x,y,delay] of [[.34,.086,.38],[.63,.12,.8],[.5,.14,1.8],[.34,.086,2.7],[.53,.22,3.4],[.68,.09,4.2]]){
     const f=(t-delay)/.62;if(f<0||f>1)continue;
     const radius=sideLen*.085*Math.sin(f*Math.PI);
     ctx.save();ctx.translate(cupX+x*sideLen,cupY+y*sideLen);ctx.rotate(f*1.3);
     ctx.fillStyle='#fff';ctx.shadowColor='#ffed7b';ctx.shadowBlur=12;
     ctx.beginPath();
     for(let i=0;i<8;i++){
       const r=i%2?radius*.13:radius;
       ctx.lineTo(Math.cos(i*Math.PI/4)*r,Math.sin(i*Math.PI/4)*r)
     }
     ctx.fill();ctx.restore()
   }
   if(t<5.4)data.frame=requestAnimationFrame(frame);
   else canvas.remove()
 }
 data.frame=requestAnimationFrame(frame);el.textContent='0'
}

// Render a separate, deterministic 4:5 poster at full resolution. Never copy
// the live frame, whose score might still be counting up or covered by controls.
function poster(data,art,logo){
 const canvas=document.createElement('canvas');canvas.width=1080;canvas.height=1350;
 const c=canvas.getContext('2d',{alpha:false});
 c.fillStyle='#0a0927';c.fillRect(0,0,1080,1350);
 if(art)c.drawImage(art,0,0,1080,1080);
 const bg=c.createLinearGradient(0,690,0,1350);
 for(const [pos,color] of [[0,'#12062c00'],[.24,'#19092f99'],[.47,'#170b37'],[.85,'#0b0b2c'],[1,'#06071c']])bg.addColorStop(pos,color);
 c.fillStyle=bg;c.fillRect(0,690,1080,660);
 c.textAlign='center';c.lineJoin='round';
 function label(s,y,size,color,max=980,font='Barlow'){
   c.font='800 '+size+'px '+font+',sans-serif';c.fillStyle=color;c.fillText(s,540,y,max)
 }
 const title=tr('VICTORY!',data.duo?'ZERAMOS!':'ZEREI!');
 c.save();c.translate(540,935);c.rotate(-.045);c.transform(1,0,-.14,1,0,0);
 c.font='800 174px Barlow,sans-serif';c.lineWidth=22;c.strokeStyle='#12052b';
 c.strokeText(title,0,11,920);c.strokeText(title,0,0,920);
 c.fillStyle='#b42b39';c.fillText(title,0,12,920);
 const gold=c.createLinearGradient(0,-130,0,5);
 gold.addColorStop(0,'#fffbe0');gold.addColorStop(.48,'#fff18e');gold.addColorStop(.49,'#ffdc4a');gold.addColorStop(1,'#ff9713');
 c.lineWidth=4;c.strokeStyle='#fff0a0';c.strokeText(title,0,0,920);
 c.fillStyle=gold;c.fillText(title,0,0,920);c.restore();
 label(number(data.score)+' '+points,1064,120,'#ffffff');
 label(data.details.toUpperCase(),1128,43,'#70ffec',980,'Ox');
 label(data.stats,1185,37,'#ecebff',970,'Ox');
 c.fillStyle='#56527d';c.fillRect(76,1220,928,2);
 if(logo)c.drawImage(logo,66,1230,184,109);
 else{c.textAlign='left';c.font='800 40px Barlow,sans-serif';c.fillStyle='#fff';c.fillText('INNATE FURY',76,1298)}
 c.textAlign='right';c.font='800 43px Barlow,sans-serif';c.fillStyle='#ffda68';
 c.fillText('immuno.games/innatefury',1000,1299);
 return new Promise(resolve=>canvas.toBlob(resolve,'image/png'))
}
async function makeCard(data){
 try{
   const [[art,logo]]=await Promise.all([preload(),document.fonts?.ready]);
   if(current!==data)return;
   data.blob=await poster(data,art,logo);
   if(data.blob&&typeof File==='function')data.file=new File([data.blob],data.filename,{type:'image/png'});
 }catch(_){/* Text sharing remains available if canvas export is unavailable. */}
 if(current!==data)return;
 find('[data-go="saveScore"]').disabled=!data.blob;
 find('[data-go="shareScore"]').disabled=false;
 if(!data.blob)data.notice(tr('Image unavailable. You can still share your score.','Imagem indisponível. Você ainda pode compartilhar os pontos.'))
}
function save(){
 const d=current;
 if(!d?.blob)return;
 const url=URL.createObjectURL(d.blob),a=document.createElement('a');
 a.href=url;a.download=d.filename;
 document.body.appendChild(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(url),60000)
}
async function share(){
 const d=current;
 if(!d||d.sharing)return;
 d.sharing=true;
 try{
   if(navigator.share){
     const payload={title:'Innate Fury',text:d.text};
     if(d.file&&navigator.canShare?.({files:[d.file]}))payload.files=[d.file];
     else payload.url=d.url;
     await navigator.share(payload);
     return
   }
   if(d.blob&&g.ClipboardItem&&navigator.clipboard?.write){
     await navigator.clipboard.write([new ClipboardItem({'image/png':d.blob})]);
     if(current===d)d.notice(tr('Score card copied. Paste it into a chat!','Imagem copiada! Cole na conversa para compartilhar.'));
     return
   }
   throw new Error('text')
 }catch(err){
   if(err.name==='AbortError'||current!==d)return;
   const text=d.text+' '+d.url;
   try{
     await navigator.clipboard.writeText(text);
     if(current===d)d.notice(tr('Score and game link copied!','Pontuação e link do jogo copiados!'))
   }catch(_){
     if(current===d)g.prompt(tr('Copy your score','Copie sua pontuação'),text)
   }
 }finally{d.sharing=false}
}
g.FuryVictory={preload,show,hide,share,save,disconnected,sharing:()=>!!current?.sharing};
})(window);
