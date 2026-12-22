/* Web interface and WebRTC session. In duo, only the room owner advances the simulation. */
(function(){
'use strict';
const tr=window.FuryI18n.t;
const $=q=>document.querySelector(q), menu=$('#menu'),sound=$('#soundKey'),arena=$('#arena'),pad=$('#pad');
const Rooms=window.MareRooms,Art=window.MareDraw,SE=window.SFX;
const Victory=window.FuryVictory;
const {KIDS}=MareGame;
const levels=[tr('Easy','Fácil'),'Normal',tr('Hard','Difícil'),'Kids'];
const defaultLevel=new URLSearchParams(location.search).get('difficulty')==='kids'?KIDS:0;
let difficulty=0,round='',remoteReady='',localReady='',readyTimeout=0;
let mode='',screen='',paired=false,code='',typed='',game=null,view=null,prev=null;
let loaded=false,muted=false,paused=false,hidden=document.hidden,active=false;
let scale=1,clock=0,step=0,sync=0,frames=0,input=0,keys=0,latest=0,lastInput=0,music=-2;
let remoteMask=0,pendingEvents=[],best=0;
const render=(state,dt)=>Art.draw(state,mode==='guest'?1:0,dt,difficulty===KIDS);
const safe=s=>String(s).replace(/[<>&"']/g,a=>'&#'+a.charCodeAt(0)+';');
const icon=(k,c='')=>'<svg class="'+c+'" aria-hidden="true"><use href="#'+k+'"/></svg>';
const btn=(act,label,style='',ico='')=>'<button data-go="'+act+'" class="cta '+style+'">'+(ico?icon(ico,'lead'):'')+'<span>'+label+'</span>'+icon('arrow','chev')+'</button>';
const link=(act,label,ico='')=>'<button class="textButton" data-go="'+act+'">'+(ico?icon(ico):'')+label+'</button>';
const back='<button class="square back" aria-label="'+tr('Back','Voltar')+'" data-go="back">'+icon('back')+'</button>';
const panel=(k,title,html,cl='',canBack=true)=>'<div class="shade">'+(canBack?back:'')+'<section class="panel '+cl+'"><div class="kicker">'+k+'</div><h1>'+title+'</h1>'+html+'</section></div>';
const canFull=!!(document.documentElement.requestFullscreen||document.documentElement.webkitRequestFullscreen);
const fsEl=()=>document.fullscreenElement||document.webkitFullscreenElement;
let manualWindow=false,changing=false,noticeTimer;
function notice(msg){
 const el=$('#notice');el.textContent=msg;el.hidden=false;clearTimeout(noticeTimer);
 noticeTimer=setTimeout(()=>{el.hidden=true},4600)
}
async function landscape(){
 if(matchMedia('(pointer: coarse)').matches&&window.screen.orientation?.lock){
   try{await window.screen.orientation.lock('landscape')}catch(_){}
 }
}
async function enterFull(explicit=false){
 if(changing||manualWindow&&!explicit)return;
 const el=document.documentElement;
 if(fsEl()){if(explicit)landscape();return}
 const request=el.requestFullscreen||el.webkitRequestFullscreen;
 if(!request){
   adjust();if(explicit)notice(portrait?tr('Rotate your phone to play.','Gire o celular para jogar.'):tr('Game resized to fit the browser.','Tela ajustada ao navegador.'));
   return
 }
 changing=true;
 try{
   await request.call(el,{navigationUI:'hide'});
   await landscape();
 }catch(e){
   if(explicit)notice(tr('Game resized to fit your screen.','Tela ajustada ao espaço disponível.'));
 }finally{changing=false;adjust()}
}
function toggleFull(){
 if(!fsEl()){manualWindow=false;enterFull(true);return}
 manualWindow=true;
 try{window.screen.orientation?.unlock()}catch(_){}
 const exit=document.exitFullscreen||document.webkitExitFullscreen;
 if(exit)Promise.resolve(exit.call(document)).catch(()=>{});
}
// Measure the part of the page actually visible on this phone, including when
// the browser bars slide in/out or a rotated Safari tab still has a scroll offset.
const viewport=$('#viewport'),shell=$('#shell'),vv=window.visualViewport;
let portrait=false,layoutFrame=0,settleDelay=0,settleLate=0;
let playBounds={x:0,y:0,width:0,height:0};
function size(reportReady=true){
 const vw=vv?.width||innerWidth,vh=vv?.height||innerHeight;
 if(!(vw>0&&vh>0))return;
 const x=vv?.offsetLeft||0,y=vv?.offsetTop||0;
 portrait=vw<=vh;
 Object.assign(viewport.style,{left:x+'px',top:y+'px',width:vw+'px',height:vh+'px'});
 viewport.classList.toggle('portrait',portrait);
 scale=Math.min(vw/480,vh/270);
 const left=(vw-480*scale)/2,top=(vh-270*scale)/2;
 const scene=$('#scene'),extra=Math.max(0,Math.min(200,Math.ceil(left/scale)));
 const w=480+2*extra;
 playBounds={x:x+Math.max(0,left-extra*scale),y:y+top,width:Math.min(w*scale,vw),height:270*scale};
 const css=viewport.style;
 css.setProperty('--wing',extra+'px');
 css.setProperty('--extra',Math.max(0,extra-6)+'px');
 css.setProperty('--scale',String(scale));
 css.setProperty('--win-scale',String(portrait?Math.min(vw/270,vh/480):scale));
 // A single coordinate system for both centering and scale.
 Object.assign(shell.style,{left:left+'px',top:top+'px',transform:'scale('+scale+')'});
 shell.classList.toggle('narrow',extra<24);
 if(scene.width!==w){
   scene.width=w;scene.style.width=w+'px';scene.style.left=-extra+'px';
   if(loaded&&active&&view)render(view,0)
 }
 const full=$('#fullKey');
 full.setAttribute('aria-label',fsEl()?tr('Exit full screen','Sair da tela cheia'):canFull?tr('Full screen','Tela cheia'):tr('Fit to screen','Reajustar tela'));
 full.classList.toggle('isfull',!!fsEl());
 if(portrait&&active&&screen==='play')setPause(true);
 if(paired&&reportReady)syncReady()
}
function adjust(){
 if(!layoutFrame)layoutFrame=requestAnimationFrame(()=>{layoutFrame=0;size()});
 clearTimeout(settleDelay);clearTimeout(settleLate);
 settleDelay=setTimeout(size,170);settleLate=setTimeout(size,600);
}
size();
for(const ev of ['resize','orientationchange','scroll','focus'])window.addEventListener(ev,adjust,{passive:true});
for(const ev of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(ev,adjust);
for(const ev of ['resize','scroll'])vv?.addEventListener(ev,adjust,{passive:true});
window.screen.orientation?.addEventListener?.('change',adjust);
function save(key,val){try{localStorage.setItem('innatefury_'+key,String(val))}catch(e){}}
function restore(key){try{return Number(localStorage.getItem('innatefury_'+key))||0}catch(e){return 0}}
function setMuted(on){muted=on;SE.mute(on);sound.innerHTML=icon(on?'mute':'sound');sound.setAttribute('aria-pressed',String(!muted));save('mute',on?1:0)}
function track(n){
 if(n===music)return;
 music=n;SE.music(n);
 if(n===MareGame.levels.length)Victory?.preload()
}
function setScreen(key,html){
 screen=key;
 document.querySelectorAll('.startOnly').forEach(el=>el.hidden=key!=='home');
 if(['host','join','invite','retryJoin','lobby','error'].includes(key)){
   const homeBtn='<button data-go="home" class="square back roomHome" aria-label="'+tr('Back to menu','Voltar ao menu')+'">'+icon('back')+tr('Home','Início')+'</button>';
   html=html.replace(back,homeBtn);
 }
 menu.innerHTML=html;menu.hidden=!html;
 $('#turnHome').hidden=key==='home';
 $('#turnDuo').hidden=key!=='home';
 $('#turnAction').dataset.go=key==='home'?'solo':'turn';
 $('#turn').scrollTop=0;
 $('#turnShare').hidden=true;
 arena.hidden=!active;$('#cover').hidden=active;
 $('#edge').classList.toggle('playing',active);
 sound.hidden=active&&!html;
 $('#fullKey').hidden=false;
 $('#shell').classList.toggle('inFight',active&&!html);
 if(key!=='invite'){
    $('#turnAction span').textContent=key==='home'?tr('Play solo','Jogar solo'):active?tr('Back to game','Voltar à partida'):canFull?tr('Open full screen','Abrir em tela cheia'):tr('Fit to screen','Ajustar tela');
    $('#turnInfo').textContent=active?tr('Rotate your phone to continue.','Gire o celular para continuar.'):tr('Play solo or co-op in your browser.','Jogue sozinho ou em dupla, direto no navegador.');
 }
 pad.hidden=!!html;
 if(!active)track(0);
 adjust();
}

function leave(){
 paired=false;mode='';typed=code='';difficulty=0;
 clearMatch();
 Rooms.leave();
}
function home(){
 leave();
 const actions=btn('solo',tr('Play solo','Jogar solo'),'sun','solo')+btn('duo',tr('Play co-op','Jogar em dupla'),'','duoIcon')+link('help',tr('How to play','Como jogar'),'gamepad');
 setScreen('home','<img class="homeLogo" src="logo.svg" alt="Innate Fury"><div class="homeActions">'+actions+'</div>');
}

function kidsHint(){
 return '<span id="kidsHint" role="status"'+(difficulty===KIDS?'':' hidden')+'>'+
   tr('Unlimited lives. Get back up where you fell.','Vidas infinitas. Você volta onde caiu.')+'</span>'
}
function chooser(){
 const buttons=[KIDS,0,1,2].map(i=>
   '<button data-go="level'+i+'" aria-pressed="'+(i===difficulty)+'"><span>'+
   '<i aria-hidden="true">'+(i===KIDS?icon('infinity'):'<b></b>'.repeat(i+1))+'</i>'+levels[i]+'</span></button>'
 ).join('');
 return '<div class="levelChoice" role="group" aria-labelledby="difficultyLabel"><div class="levelHeader"><strong id="difficultyLabel">'+tr('Difficulty','Dificuldade')+'</strong>'+kidsHint()+'</div>'+buttons+'</div>'
}
function choose(i){
 difficulty=i;
 menu.querySelectorAll('.levelChoice button').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.go==='level'+i)));
 $('#kidsHint').hidden=i!==KIDS;
 const chosen=$('#chosenLevel');
 if(chosen)chosen.textContent=levels[i];
 if(paired)Rooms.remember(i);
 if(mode==='host'&&screen==='lobby')transmit('D'+i);
}
function solo(){
 leave();difficulty=defaultLevel;
 let cards='<div class="fighters"><button data-go="lia"><canvas class="pix" width="74" height="73"></canvas>NEO<small>'+tr('Neutrophil · NETs','Neutrófilo · NETs')+'</small></button><button data-go="caio"><canvas class="pix" width="74" height="73"></canvas>MAC<small>'+tr('Macrophage · CXCL8','Macrófago · CXCL8')+'</small></button></div>';
 setScreen('solo',panel(tr('SOLO  •  6 STAGES  •  30 WAVES','SOLO  •  6 FASES  •  30 ONDAS'),tr('Choose your cell','Escolha sua célula'),chooser()+cards,'selectFighter'));
 const ports=menu.querySelectorAll('canvas');
 Art.ready.then(()=>ports.forEach((el,i)=>{
   const c=el.getContext('2d');if(i){c.translate(74,0);c.scale(-1,1)}
   Art.portrait(c,i?'p2':'p1',0,0,0,74,73);
 }));
}
function help(){
 const keys=[['hand',tr('Pseudopod','Pseudópode'),'#ffcb5b'],['boot',tr('Sweep','Varredura'),'#ff8985'],['leap',tr('Jump','Pulo'),'#80ebff'],['bolt',tr('Special','Especial'),'#dbbcff']];
 setScreen('help',panel(tr('CONTROLS','CONTROLES'),tr('How to play','Como jogar'),
 '<div class="keys">'+keys.map(a=>'<div style="color:'+a[2]+'">'+icon(a[0])+a[1]+'</div>').join('')+'</div>'+
 '<p>'+tr('Hold <strong>Pseudopod</strong> for a combo. Jump and attack in midair. Tap Jump just before landing to leap again. Use the lightning bolt at 100% charge.','Segure <strong>Pseudópode</strong> para combinar golpes. Pule e ataque no ar. Para saltar de novo, toque em pulo pouco antes de cair. Use o raio com 100% de energia.')+'</p>'+
 '<p>'+tr('Tap <strong>Grab</strong>, aim and tap <strong>Throw</strong>. You can hit your teammate too! Pick up health kits and stay near a fallen teammate to revive them.','Toque em <strong>Pegar</strong>, mire e toque em <strong>Lançar</strong>. O arremesso também acerta o parceiro! Pegue kits de cura e fique perto do parceiro caído para reanimá-lo.')+'</p>'+
 '<p>'+tr('In <strong>Kids</strong>, you always get back up where you fell, with full health and 3 seconds of protection.','No modo <strong>Kids</strong>, você sempre volta onde caiu, com vida cheia e 3 segundos de proteção.')+'</p>'+
 '<p class="tip">'+tr('Arrows or WASD to move · J attack, grab and throw · K sweep<br>Space jump · L special · Esc pause','Setas ou WASD para andar · J golpe, pegar e lançar · K varredura<br>Espaço pula · L especial · Esc pausa')+'</p>'+
 '<div class="pairRow helpLinks">'+btn('guide',tr('Immune guide','Guia imune'),'sea')+btn('signals',tr('Cytokines','Citocinas'))+btn('back',tr('Got it','Entendi'),'sun')+'</div>','help'))
}
function signals(){
 const rows=[
   tr('Interferon gamma boosts the ability of phagocytes to kill microbes.','O interferon gama ativa a defesa dos fagócitos.'),
   tr('GM-CSF helps immune cells survive.','O GM-CSF ajuda na sobrevivência de células de defesa.'),
   tr('TNF primes neutrophils to respond to new signals.','O TNF prepara os neutrófilos para responder a novos sinais.')
 ];
 const list=MareGame.signals.map((a,i)=>'<div class="signalRow" style="--signal:'+a.color+'"><canvas width="25" height="25"></canvas><div><b>'+a.name+' &nbsp; · &nbsp; '+a.label+'</b><p>'+rows[i]+'</p></div></div>').join('');
 setScreen('signals',panel(tr('IMMUNE GUIDE','GUIA IMUNE'),tr('Cytokines','Citocinas'),
  '<p>'+tr('Step on a badge for a <strong>12-second boost</strong>.<br>If your teammate is nearby, you both get the boost.','Pise no emblema para ganhar um poder por <strong>12 segundos</strong>.<br>Se o parceiro estiver perto, os dois recebem o efeito.')+'</p>'+
  list+'<p class="tip">'+tr('The game uses these boosts to represent cytokine effects.','Os bônus representam os efeitos das citocinas no jogo.')+'</p>'+
  btn('back',tr('Back to controls','Voltar aos controles'),'sun'),'help signalPanel'));
 menu.querySelectorAll('.signalRow canvas').forEach((el,i)=>MareProps.paint(el.getContext('2d'),5+i,12,25))
}
function guide(){
 setScreen('guide',panel(tr('INNATE IMMUNITY','IMUNIDADE INATA'),tr('Immune guide','Guia imune'),
 '<p>'+tr('<strong>Phagocytosis</strong> · Both cells use pseudopods to surround and engulf small invaders. Finish one off at close range to see it happen.','<strong>Fagocitose</strong> · As duas células envolvem e englobam invasores pequenos com pseudópodes. Finalize de perto para ver a captura.')+'</p>'+
 '<p>'+tr('<strong>NEO · Neutrophil</strong> · NEO releases NETs, webs of DNA and proteins that trap microbes.','<strong>NEO · Neutrófilo</strong> · Seu especial libera NETs, redes de DNA e proteínas que prendem os microrganismos.')+'</p>'+
 '<p>'+tr('<strong>MAC · Macrophage</strong> · MAC releases a chemokine called CXCL8. Neutrophils follow the signal and attack nearby invaders.','<strong>MAC · Macrófago</strong> · Seu especial libera a quimiocina CXCL8. Neutrófilos seguem o sinal e atacam os invasores próximos.')+'</p>'+
 '<p>'+tr('<strong>Throwables</strong> · Granules contain antimicrobial molecules such as defensins. Fibrin forms a mesh. The complement protein C3b tags targets for phagocytosis.','<strong>Arremessos</strong> · Os grânulos contêm moléculas antimicrobianas, como as defensinas. A fibrina forma uma malha. O complemento C3b marca o alvo e facilita a fagocitose.')+'</p>'+
 '<p class="tip">'+tr('Throwing and relative sizes are adaptations for the game.','Os arremessos e as escalas são adaptações para o jogo.')+'</p>'+
 btn('back',tr('Back to controls','Voltar aos controles'),'sun'),'help guide'))
}
function duo(){
 leave();typed='';code='';
 setScreen('duo',panel(tr('2 PLAYERS  •  2 PHONES','2 JOGADORES  •  2 CELULARES'),tr('Play co-op','Jogar em dupla'),
   '<p>'+tr('One player creates a room. The other joins with the code.<br>Both need internet. Use the same Wi-Fi if possible.','Uma pessoa cria a sala e a outra entra com o código.<br>Os dois precisam de internet. Use o mesmo Wi-Fi se puder.')+'</p>'+
   '<div class="pairRow"><button class="cta sea" data-go="host"><small>1P  /  '+tr('NEO · NEUTROPHIL','NEO · NEUTRÓFILO')+'</small><span>'+tr('Create room','Criar sala')+'</span></button>'+
   '<button class="cta sun" data-go="list"><small>2P  /  '+tr('MAC · MACROPHAGE','MAC · MACRÓFAGO')+'</small><span>'+tr('Join with code','Entrar com código')+'</span></button></div>'+
   '<p class="tip">'+tr('Keep the game open on both phones while you play.','Mantenha as duas telas abertas durante a partida.')+'</p>'));
}
function error(msg){
 const wasGuest=mode==='guest',pin=code;
 const retryJoin=wasGuest&&!active&&/^\d{6}$/.test(pin);
 leave();
 if(retryJoin)typed=pin;
 setScreen('error',panel(tr('CO-OP','JOGAR EM DUPLA'),tr('Connection lost','Conexão interrompida'),'<p>'+safe(msg)+'</p>'+
   (retryJoin?btn('join',tr('Retry room ','Tentar sala ')+pin,'sun')+link('list',tr('Change code','Trocar código')):
   btn(wasGuest?'list':'host',wasGuest?tr('Enter code','Digitar código'):tr('Create new room','Criar outra sala'),'sun')+link('duo',tr('Back to co-op','Voltar à dupla')))));
}
function keypad(){
 leave();typed='';
 const keys=['1','2','3','4','5','6','7','8','9','del','0','join'];
 const buttons=keys.map(k=>'<button data-go="'+(k.length===1?'digit'+k:k)+'"'+(k==='del'?' aria-label="'+tr('Delete','Apagar')+'"':k==='join'?' aria-label="'+tr('Join','Entrar')+'" disabled':'')+'>'+(k==='del'?icon('back'):k==='join'?tr('Join','Entrar'):k)+'</button>').join('');
 setScreen('keypad',panel('2P  •  MAC',tr('Room code','Código da sala'),
   '<div id="digits" aria-live="polite"></div><div class="keypad">'+buttons+'</div>','codePanel'));renderDigits();
}
function renderDigits(){
 $('#digits').innerHTML=Array.from({length:6},(_,i)=>'<span>'+(typed[i]||'')+'</span>').join('');
 $('[data-go="join"]').disabled=typed.length!==6;
}
function editDigit(k){
 if(screen!=='keypad')return;
 if(k==='del')typed=typed.slice(0,-1);
 else if(/^\d$/.test(k))typed=(typed+k).slice(0,6);
 renderDigits()
}
function waiting(key,title,desc){
 setScreen(key,panel(tr('CO-OP','JOGAR EM DUPLA'),title,'<div class="connecting"></div><p>'+desc+'</p>'));
}
function portraitRoom(msg){
 $('#turnInfo').textContent=tr('Room ','Sala ')+code+' · '+msg;
 $('#turnAction span').textContent=tr('Back to room','Voltar à sala');
 $('#turnShare').hidden=screen!=='host'||!navigator.share;
}
function openRoom(recovering=false){
 const status=recovering?tr('Reconnecting to the same room…','Reconectando à mesma sala…'):tr('Waiting for Player 2','Aguardando o segundo jogador');
 if(!$('#roomCode')){
   setScreen('host',panel('1P  •  NEO',tr('Room open','Sala aberta'),
    '<div class="inviteRow"><canvas id="roomQR" aria-label="'+tr('Invitation QR code','QR Code do convite')+'"></canvas><div class="inviteInfo">'+
    '<div id="roomCode" aria-label="'+tr('Room code','Código da sala')+'">'+code+'</div>'+
    (navigator.share?'<button class="cta sun" data-go="sendInvite"><span>'+tr('Share','Compartilhar')+'</span></button>':'')+
    '<button class="cta sea" data-go="share"><span>'+tr('Copy link','Copiar link')+'</span></button></div></div>'+
    '<p class="inviteHint">'+tr('Send the invite or show the QR code. Return to this tab to play.','Envie o convite ou mostre o QR Code. Volte a esta aba para jogar.')+'</p>'+
    '<div class="waitLine" role="status"><i></i><span></span></div>','hostPanel'));
   Rooms.drawQR($('#roomQR'),code);
 }
 $('.waitLine span').textContent=status;
 $('.waitLine').classList.toggle('retry',recovering);
 portraitRoom(status);
}
async function sendInvite(){
 if(mode!=='host'||screen!=='host'||!code)return;
 const pin=code;
 try{
   await navigator.share({title:'Innate Fury',text:tr('Play Innate Fury with me! Room code ','Jogue Innate Fury comigo! Código da sala ')+pin,url:Rooms.invite(pin)});
 }catch(e){
   if(e.name!=='AbortError'&&code===pin&&screen==='host')await share()
 }
}
async function share(){
 const url=Rooms.invite(code);
 try{await navigator.clipboard.writeText(url)}
 catch(_){
   const box=document.createElement('textarea');
   box.value=url;box.setAttribute('readonly','');box.style.cssText='position:fixed;left:-999px;user-select:text';
   document.body.appendChild(box);box.select();let ok=false;
   try{ok=document.execCommand('copy')}catch(e){}box.remove();
   if(!ok){window.prompt(tr('Copy invite','Copie o convite'),url);return}
 }
 const b=$('[data-go="share"] span');
 if(b){b.textContent=tr('Link copied!','Link copiado!');setTimeout(()=>b.textContent=tr('Copy link','Copiar link'),2000)}
}
function waitForHost(){
 if(screen!=='retryJoin'){
   setScreen('retryJoin',panel('2P  •  MAC',tr('Waiting for Player 1','Aguardando o jogador 1'),
    '<div class="connecting"></div><div class="pin">'+code+'</div>'+
    '<p>'+tr('The game will reconnect automatically when Player 1 returns.','Vamos tentar de novo automaticamente assim que o jogador 1 voltar ao jogo.')+'</p>'+
    link('list',tr('Change code','Trocar código'))));
   portraitRoom(tr('Waiting for Player 1','Aguardando o jogador 1'));
 }
}
function connect(role,n='',saved=null){
 leave();mode=role;code=n;difficulty=saved?.level??(role==='host'?defaultLevel:0);
 if(role==='host'){
   if(saved)openRoom(true);
   else waiting('host',tr('Creating room','Criando sala'),tr('Connecting both browsers…','Conectando os dois navegadores…'));
 }else if(saved)waitForHost();
 else waiting('join',tr('Joining room','Entrando na sala'),tr('Code','Código')+' &nbsp; <strong>'+code+'</strong>');
 Rooms.connect(role,n,roomEvent,saved,difficulty);
}
function lobby(){
 clearMatch();paired=true;
 setScreen('lobby',panel(tr('ROOM  ','SALA  ')+code,tr('Team ready','Dupla pronta'),
   '<div class="team"><div>1P &nbsp; NEO</div><span>+</span><div>2P &nbsp; MAC</div></div>'+
   '<p>'+tr('You play as ','Você joga com ')+'<strong>'+(mode==='host'?'NEO':'MAC')+'</strong>.</p>'+
   (mode==='host'?chooser()+'<p id="pairStatus" class="pairStatus" role="status"></p>'+btn('begin',tr('Start game','Iniciar partida'),'sun'):
   '<p class="guestLevel">'+tr('Difficulty','Dificuldade')+' <strong id="chosenLevel" aria-live="polite">'+levels[difficulty]+'</strong>'+kidsHint()+'</p>'+
   '<p>'+tr('Wait for Player 1 to start the game.','Aguarde o primeiro jogador iniciar a partida.')+'</p>'),'lobby'));
 portraitRoom(tr('Team ready','Dupla pronta'));
 if(mode==='host')transmit('D'+difficulty);
 syncReady();
 if(mode==='host')readyTimeout=setTimeout(()=>{
   if(screen==='lobby'&&!remoteReady)$('#pairStatus').textContent=tr('Reload the game on the second phone to continue.','Atualize o jogo no segundo celular para continuar.');
 },9000);
}
function invitation(pin){
 typed=pin;
 setScreen('invite',panel(tr('INVITE  •  2P','CONVITE  •  2P'),tr('Join room','Entrar na sala'),
  '<div class="pin">'+pin+'</div><p>'+tr('Play as MAC alongside NEO.','Jogue com MAC ao lado de NEO.')+'</p>'+btn('join',tr('Join room','Entrar na sala'),'sun')));
 $('#turnAction span').textContent=tr('Join room ','Entrar na sala ')+pin;
 $('#turnInfo').textContent=tr('You received a co-op invite.','Você recebeu um convite para jogar em dupla.');
}
function backAction(){
 if(screen==='guide'||screen==='signals'){help();return}
 if(screen==='home')return;
 if(active){
   if(screen==='help'){pauseMenu();return}
   if(screen==='over'){home();return}
   if(screen==='restart'){pauseMenu();return}
   setPause(!paused);return
 }
 if(['duo','solo','help','invite','disconnected'].includes(screen))home();else duo();
}
function command(go){
 SE.unlock();if(go!=='audio')SE.play('tap');
 if(/^level[0123]$/.test(go)&&(screen==='solo'||(screen==='lobby'&&mode==='host'))){choose(+go[5]);return}
 if(go.startsWith('digit')){editDigit(go.slice(-1));return}
 if(['duo','solo','host','lia','caio','list','join','begin','retry','again','resume'].includes(go))enterFull();
 switch(go){
   case 'duo':duo();break;
   case 'solo':solo();break;
   case 'full':toggleFull();break;
   case 'reload':location.reload();break;
   case 'turn':
     if(screen==='invite'){command('join');return}
     enterFull(true);break;
   case 'audio':setMuted(!muted);break;
   case 'help':help();break;
   case 'guide':guide();break;
   case 'signals':signals();break;
   case 'back':backAction();break;
   case 'home':home();break;
   case 'host':connect('host');break;
   case 'list':keypad();break;
   case 'del':editDigit('del');break;
   case 'join':if(/^\d{6}$/.test(typed))connect('guest',typed);break;
   case 'sendInvite':sendInvite();break;
   case 'share':share();break;
   case 'shareScore':Victory.share();break;
   case 'saveScore':Victory.save();break;
   case 'begin':if(screen==='lobby'&&remoteReady==='yes'&&readyState()==='yes')startDuo();break;
   case 'lia':case 'caio':mode='solo';if(loaded)begin(go==='caio'?1:0,0,0);else Art.ready.then(()=>{if(screen==='solo'&&mode==='solo')begin(go==='caio'?1:0,0,0)});break;
   case 'pause':setPause(true);break;
   case 'resume':setPause(false);break;
   case 'retry':if(game&&mode==='solo')begin(game.choice,game.stage,game.base,game.baseTotal);break;
   case 'again':if(game){if(mode==='host')startDuo();else begin(game.choice,0,0)}break;
   case 'restart':if(paused&&game)setScreen('restart',panel(tr('RESTART GAME','REINICIAR PARTIDA'),tr('Start over?','Recomeçar do zero?'),
     '<p>'+(paired?tr('Both players return to stage 1 at full health with zero points.','Os dois jogadores voltam à fase 1 com vida cheia e placar zerado.'):
       tr('You return to stage 1 at full health with zero points.','Você volta à fase 1 com vida cheia e placar zerado.'))+'</p>'+
     btn('confirmRestart',tr('Yes, restart','Sim, reiniciar'),'sun')+btn('back',tr('Cancel','Cancelar')),'compact',false));break;
   case 'confirmRestart':if(paused&&game&&screen==='restart'){if(mode==='host')startDuo();else begin(game.choice,0,0)}break;
 }
}

document.addEventListener('click',e=>{
 const b=e.target.closest('[data-go]');if(b&&!b.disabled)command(b.dataset.go);
});
document.addEventListener('contextmenu',e=>e.preventDefault());
function transmit(s){
 if(paired)Rooms.send(active&&round?'@'+round+':'+s:s)
}
function clearMatch(){
 Victory?.hide();
 // A lobby can survive changing apps. A match never survives changing modes.
 active=false;paused=false;game=null;view=null;prev=null;
 clock=step=sync=frames=latest=lastInput=remoteMask=0;
 round='';remoteReady='';localReady='';pendingEvents=[];best=0;
 clearTimeout(readyTimeout);
 clearInput();origin=null;Art.reset();
 SE.pause(hidden);
}
function readyState(){
 if(hidden||document.hidden)return 'away';
 if(portrait)return 'rotate';
 return loaded?'yes':'load'
}
function syncReady(){
 if(!paired||!['lobby','prepare'].includes(screen))return;
 const status=readyState();
 if(mode==='guest'&&status!==localReady){
   localReady=status;
   transmit(screen==='prepare'?'A'+round+':'+status:'Y'+status)
 }
 if(mode!=='host')return;
 const ready=remoteReady==='yes'&&status==='yes';
 const hint=$('#pairStatus');
 if(hint){
   const msg=status!=='yes'?tr('Getting your screen ready…','Preparando sua tela…'):remoteReady==='rotate'?tr('Waiting for Player 2 to rotate their phone.','Aguardando o jogador 2 girar o celular.'):
     remoteReady==='away'?tr('Waiting for Player 2 to return to the game.','Aguardando o jogador 2 voltar ao jogo.'):
     ready?tr('Ready for stage 1.','Tudo pronto para a fase 1.'):tr('Getting Player 2’s screen ready…','Preparando a tela do jogador 2…');
   if(hint.textContent!==msg)hint.textContent=msg;
   hint.classList.toggle('waiting',!ready)
 }
 if(screen==='lobby'){
   const start=$('[data-go="begin"]');if(start)start.disabled=!ready;
 }else if(ready){
   const id=round;
   transmit('G'+id);
   if(paired&&round===id)begin(0,0,0)
 }
}
function prepare(id,level){
 clearMatch();round=id;difficulty=level;
 setScreen('prepare',panel(tr('CO-OP  •  ','JOGO EM DUPLA  •  ')+levels[level],tr('Loading stage 1','Preparando a fase 1'),
   '<div class="connecting"></div><p id="pairStatus" class="pairStatus">'+tr('Syncing both phones…','Sincronizando os dois celulares…')+'</p>'+
   btn('home',tr('Back to menu','Voltar ao menu'),'leaveMatch'),'compact',false));
 // Wait for a new layout on this device before acknowledging the new round.
 requestAnimationFrame(()=>{if(round===id&&screen==='prepare')size()});
}
function startDuo(){
 if(!paired||mode!=='host'||!loaded)return;
 const id=crypto.getRandomValues(new Uint32Array(1))[0].toString(16).padStart(8,'0');
 prepare(id,difficulty);
 transmit('N'+id+':'+difficulty);
 // Older guests ignore the Kids start message and stay in the lobby.
 if(difficulty===KIDS)readyTimeout=setTimeout(()=>{
   if(screen==='prepare'&&round===id&&!remoteReady){
     $('#pairStatus').textContent=tr('Reload the game on the second phone to play Kids.','Atualize o jogo no segundo celular para jogar no modo Kids.');
     transmit('B')
   }
 },9000);
}
function resetSession(){
 const id=round;
 clearMatch();round=id;
 if(paired)Rooms.started();
 size(false);active=true;
 setScreen('play','');SE.pause(hidden);
}
function begin(choice,stage,base,baseTotal=0){
 resetSession();
 game=mode==='host'?new MareGame.Game(true,0,0,0,difficulty):new MareGame.Game(false,choice,stage,base,difficulty);
 game.total=game.baseTotal=mode==='host'?0:baseTotal;
 publish(true);render(view,0)
}
function pauseMenu(){
 const restart=mode==='guest'?'':btn('restart',tr('Start over','Reiniciar do zero'));
 setScreen('pause',panel((mode==='solo'?tr('SOLO','MODO SOLO'):tr('CO-OP','JOGO EM DUPLA'))+'  •  '+levels[difficulty],tr('Game paused','Jogo pausado'),
 btn('resume',tr('Resume','Continuar'),'sun')+restart+btn('home',tr('Back to menu','Voltar ao menu'),'leaveMatch')+link('help',tr('How to play','Como jogar'),'gamepad'),'compact pausePanel',false));
}
function setPause(on,fromPeer=false){
 if(!active||screen==='over'||on===paused)return;
 if(mode==='guest'&&!fromPeer){transmit(on?'P':'R');if(!on)return}
 if((hidden||portrait)&&!on){transmit('P');return}
 if(!on&&mode==='guest'){latest=performance.now();prev=null}
 paused=on;clearInput();remoteMask=0;if(game&&game.two)game.press(1,0);
 if(mode==='host')transmit(on?'P':'R');
 SE.pause(on||hidden);clock=0;
 if(on)pauseMenu();else{setScreen('play','');adjust()}
}
function finish(){
 if(screen==='over')return;
 let win=view[3]==='won';clearInput();track(-1);if(!win)SE.play('lose');
 // Keep the shorter original campaign records separate.
 let key='six_'+(mode==='solo'?'solo':'duo')+(difficulty?'_'+difficulty:'');
 const previous=restore(key);
 best=Math.max(view[6],previous);save(key,best);
 if(win&&Victory){
   setScreen('over','');
   Victory.show({
     score:view[6],invaders:view[7],best,record:view[6]>previous,
     hero:view[9][0][1]==='p1'?'NEO':'MAC',duo:mode!=='solo',guest:mode==='guest',
     level:levels[difficulty],kids:difficulty===KIDS
   },notice);
   SE.play('victory');
   return
 }
 setScreen('over',panel(win?tr('ALL SIX STAGES CLEARED','SEIS FASES CONCLUÍDAS'):tr('STAGE 0','FASE 0')+(view[1]+1)+'  •  '+MareGame.levels[view[1]],
   win?tr('Homeostasis restored!','Homeostase restaurada!'):tr('Game over','Fim de jogo'),
   '<p><strong>'+view[6]+tr(' POINTS',' PONTOS')+'</strong> &nbsp; • &nbsp; '+view[7]+tr(' INVADERS',' INVASORES')+'<br>'+
   tr('Best score on ','Recorde no nível ')+levels[difficulty]+' &nbsp; '+best+'</p>'+
   (mode==='guest'?'<p>'+tr('Waiting for Player 1 to decide.','Aguarde a decisão do primeiro jogador.')+'</p>':(win||mode==='host')?btn('again',tr('Play again','Jogar de novo'),'sun'):btn('retry',tr('Retry stage','Repetir fase'),'sun'))+
   link('home',tr('Back to menu','Voltar ao menu')),'compact',false))
}
function publish(force){
 view=game.snapshot();track(view[1]+1);
 if(game.events.length){
   Art.effect(game.events);
   if(paired)pendingEvents.push(...game.events);
   game.events=[];
 }
 let over=view[3]==='lost'||view[3]==='won';
 // Capture the win before sending the final packet, even if the peer just left.
 if(view[3]==='won')finish();
 if(mode==='host'&&(sync>=40||force||over)){
   transmit('S'+JSON.stringify([view,pendingEvents.slice(-24)]));sync=sync%40;pendingEvents=[];
 }
 if(over&&view&&screen!=='over')finish();
}
function valid(s,ev){
 const nums=a=>a.every(n=>Number.isFinite(n)&&Math.abs(n)<1e8);
 const unit=a=>Array.isArray(a)&&a.length===17&&['p1','p2','e1','e2','e3','blade','pulse','boss'].includes(a[1])&&Number.isInteger(a[0])&&nums(a.slice(2))&&a[8]>0;
 const prop=a=>Array.isArray(a)&&a.length===9&&nums(a)&&[0,1,2,3].includes(a[1])&&
   [0,1,2].includes(a[5])&&(a[5]?[1,2].includes(a[6]):a[6]===0)&&[-1,1].includes(a[8]);
 const shot=a=>Array.isArray(a)&&a.length===6&&nums(a)&&Number.isInteger(a[0])&&[0,1].includes(a[1])&&[-1,1].includes(a[4]);
 return Array.isArray(s)&&s.length===17&&Number.isInteger(s[1])&&s[1]>=0&&s[1]<MareGame.levels.length&&Number.isInteger(s[2])&&s[2]>=0&&s[2]<MareGame.waves&&['intro','fight','fall','go','clear','lost','won'].includes(s[3])
   &&nums([s[0],s[2],...s.slice(4,9)])&&Array.isArray(s[9])&&s[9].length===2&&s[9].every(unit)
   &&Array.isArray(s[10])&&s[10].length<=12&&s[10].every(unit)
   &&Array.isArray(s[11])&&s[11].length<10&&s[11].every(a=>Array.isArray(a)&&a.length===3&&nums(a))
   &&Array.isArray(s[12])&&s[12].length<=MareGame.waves*3&&s[12].every(prop)
   &&Array.isArray(s[13])&&s[13].length<=16&&s[13].every(shot)
   &&Array.isArray(s[14])&&s[14].length<=12&&s[14].every(a=>Array.isArray(a)&&a.length===4&&nums(a))
   &&Array.isArray(s[15])&&s[15].length<=3&&s[15].every(a=>Array.isArray(a)&&a.length===4&&[5,6,7].includes(a[0])&&nums(a))
   &&Array.isArray(s[16])&&s[16].length===2&&s[16].every(a=>Array.isArray(a)&&a.length===3&&nums(a)&&a.every(n=>n>=0&&n<=MareGame.duration))
   &&Array.isArray(ev)&&ev.length<=24&&ev.every(a=>Array.isArray(a)&&a.length===4&&typeof a[0]==='string'&&nums(a.slice(1)));
}
function receive(s){
 if(!paired||typeof s!=='string')return;
 if(mode==='host'&&screen==='lobby'&&/^Y(yes|load|away|rotate)$/.test(s)){
   remoteReady=s.slice(1);clearTimeout(readyTimeout);syncReady();return
 }
 if(mode==='host'&&screen==='prepare'&&s.startsWith('A'+round+':')){
   remoteReady=s.slice(10);syncReady();return
 }
 if(mode==='guest'){
   if(/^D[0123]$/.test(s)&&screen==='lobby'){choose(+s[1]);return}
   const next=s.match(/^N([a-f0-9]{8}):([0123])$/);
   if(next&&next[1]!==round&&(screen==='lobby'||active)){prepare(next[1],+next[2]);return}
   if(screen==='prepare'&&s==='G'+round){
     resetSession();latest=performance.now();
     if(readyState()!=='yes')setPause(true);
     return
   }
   if(s==='B'&&screen==='lobby'){error(tr('Reload the game on both devices and create a new room.','Atualize o jogo nos dois aparelhos e crie uma nova sala.'));return}
 }
 // Discard input, pause commands and snapshots from any previous round.
 if(!round||!active||screen==='over'||!s.startsWith('@'+round+':'))return;
 s=s.slice(10);
 if(s==='P'||s==='R'){setPause(s==='P',true);return}
 if(mode==='host'){
   if(s[0]==='I'&&game&&!paused&&screen==='play'){
     let m=Number(s.slice(1));if(!Number.isInteger(m)||m<0||m>255)return;
     remoteMask=m;lastInput=performance.now();game.press(1,m)
   }
   return
 }
 if(mode!=='guest'||s[0]!=='S')return;
 let state,ev;
 try{[state,ev]=JSON.parse(s.slice(1));if(!valid(state,ev))throw Error()}catch(e){error(tr('Game versions do not match. Reload the page on both phones.','Dados incompatíveis. Recarregue a página nos dois celulares.'));return}
 // A burst of packets can arrive before the last 40 ms blend finishes.
 // Continue from the on-screen position, not an unseen packet endpoint.
 const now=performance.now();
 prev=view&&view[1]===state[1]?smooth(now):null;
 view=state;latest=now;
 track(view[1]+1);Art.effect(ev);
 if(!prev)render(view,0);
 if(view[3]==='won'||view[3]==='lost'){render(view,0);finish()}
}
function smooth(now){
 if(!prev||!view)return view;
 // Spread a burst of scroll updates over a few frames. Keep the normal
 // 40 ms blend in combat, and never build an unbounded queue of old states.
 const span=Math.min(90,Math.max(40,(view[5]-prev[5])*1000/(60*5)));
 const f=Math.max(0,Math.min(1,(now-latest)/span));if(f>=1)return view;
 let snap=view.slice();snap[5]=Math.round(prev[5]+f*(view[5]-prev[5]));
 for(let j of [9,10,12,13])snap[j]=view[j].map(p=>{
    let from=prev[j].find(a=>a[0]===p[0]);if(!from)return p;
    if(j===12&&(p[5]!==2||from[5]!==2))return p;
    let out=p.slice();for(let k=2;k<=(j===13?3:4);k++)out[k]=Math.round(from[k]+(p[k]-from[k])*f);return out;
 });
 return snap
}
function lifecycle(on){
 hidden=on;clearInput();clock=0;
 if(on&&active&&!paused&&screen==='play')setPause(true);
 SE.pause(hidden||paused);
 if(on)syncReady();else adjust();
}
function roomEvent(type,arg){
 if(type==='error'){
   if(screen==='over'&&view?.[3]==='won'&&Victory){
     paired=false;Rooms.leave();Victory.disconnected();return
   }
   if(screen==='over'){leave();setScreen('disconnected',panel(tr('GAME OVER','FIM DA PARTIDA'),tr('Co-op ended','Dupla encerrada'),'<p>'+tr('The other player left the room.','O outro jogador saiu da sala.')+'</p>'+btn('home',tr('Back to menu','Voltar ao menu'),'sun'),'compact',false));return}
   if(mode)error(arg);return
 }
 if(type==='data'){receive(arg);return}
 if(active||!mode)return;
 if(type==='connected'){code=arg;lobby();return}
 if(type==='retrying'||type==='listening'){
   code=arg;paired=false;clearMatch();
   if(mode==='host')openRoom(type==='retrying');
   else waitForHost();
 }
}
window.addEventListener('pageshow',()=>{lifecycle(document.hidden);size()});
document.addEventListener('paste',e=>{
 if(screen!=='keypad')return;
 const pasted=e.clipboardData?.getData('text').trim().match(/^(?:.*#sala=)?(\d{6})$/);
 if(pasted){typed=pasted[1];renderDigits();e.preventDefault()}
});

document.addEventListener('visibilitychange',()=>lifecycle(document.hidden));
/* Multitouch: each action has an independent pointer. Keyboard controls also work offline. */
const pointers=new Map(),joy=$('#joy'),stick=$('#joy b');
let joyId=null,axis=0,origin=null;
function updateInput(){
 let m=axis|keys;
 for(const val of pointers.values())m|=val;
 if(m===input)return;input=m;
 document.querySelectorAll('.action').forEach(b=>b.classList.toggle('active',!!(input&Number(b.dataset.bit))));
 if(active&&mode==='guest')transmit('I'+input);
 if(active&&game)game.press(0,input)
}
function clearInput(){
 joyId=null;axis=keys=0;pointers.clear();stick.style.transform='';updateInput();
 if(game)for(let p of game.heroes){p.buffer=0;p.buttons=0}
}
function moveStick(e){
 let dx=(e.clientX-origin.x)/scale,dy=(e.clientY-origin.y)/scale,r=Math.hypot(dx,dy);
 let k=r>18?18/r:1;
 stick.style.transform='translate('+dx*k+'px,'+dy*k+'px)';
 axis=0;if(r>4){
   if(Math.abs(dx)/r>.39)axis|=dx>0?2:1;
   if(Math.abs(dy)/r>.39)axis|=dy>0?8:4;
 }
 updateInput()
}
document.addEventListener('pointerdown',e=>{
 SE.unlock();
 if(screen!=='play'||!active||e.button>0)return;
 const b=e.target.closest('.action'),rect=joy.getBoundingClientRect();
 if(b){
   e.preventDefault();b.setPointerCapture(e.pointerId);pointers.set(e.pointerId,Number(b.dataset.bit));updateInput()
 }else if(joyId===null&&e.clientX<playBounds.x+playBounds.width*.42&&e.clientY>playBounds.y+playBounds.height*.42){
   e.preventDefault();joyId=e.pointerId;joy.setPointerCapture(e.pointerId);
   origin={x:rect.left+rect.width*.5,y:rect.top+rect.height*.5};
   if(Math.hypot(e.clientX-origin.x,e.clientY-origin.y)>39*scale)origin={x:e.clientX,y:e.clientY};
   moveStick(e)
 }
},{passive:false});
document.addEventListener('pointermove',e=>{if(e.pointerId===joyId)moveStick(e)});
function release(e){
 if(joyId===e.pointerId){joyId=null;axis=0;stick.style.transform=''}
 pointers.delete(e.pointerId);updateInput()
}
for(let name of ['pointerup','pointercancel','lostpointercapture'])document.addEventListener(name,release);
const keyMap={ArrowLeft:1,ArrowRight:2,ArrowUp:4,ArrowDown:8,KeyA:1,KeyD:2,KeyW:4,KeyS:8,KeyJ:16,KeyK:32,Space:64,KeyL:128};
document.addEventListener('keydown',e=>{
 SE.unlock();
 if(e.code==='Escape'&&!e.repeat){
   if(Victory?.sharing())return;
   // Leaving fullscreen or dismissing the Android share sheet must not leave the room.
   if(!active&&(mode==='host'||mode==='guest'))return;
   backAction();return
 }
 if(screen==='keypad'&&!e.ctrlKey&&!e.metaKey){
   if(/^\d$/.test(e.key)||e.key==='Backspace'){e.preventDefault();editDigit(e.key==='Backspace'?'del':e.key)}
   if(e.key==='Enter'&&typed.length===6){e.preventDefault();command('join')}
   return
 }
 if(screen==='play'&&keyMap[e.code]){e.preventDefault();keys|=keyMap[e.code];updateInput()}
});
document.addEventListener('keyup',e=>{keys&=~(keyMap[e.code]||0);updateInput()});
window.addEventListener('blur',clearInput);
function run(now){
 requestAnimationFrame(run);
 let dt=clock?Math.min(76,Math.max(0,now-clock)):16;clock=now;
 if(hidden||screen!=='play'||!active||paused||!loaded)return;
 sync+=dt;
 if(mode==='guest'){
   if(sync>=60){transmit('I'+input);sync=0}
   if(view)render(smooth(now),dt*.06);
   if(now-latest>4500)setPause(true);
 }else if(game){
   if(remoteMask&&now-lastInput>500){remoteMask=0;game.press(1,0)}
   step+=dt;
   let moved=false;
   while(step>=1000/60){
     game.press(0,input);if(game.two)game.press(1,remoteMask);
     game.step();step-=1000/60;moved=true;
   }
   if(moved||!frames){publish(false);render(view,dt*.06)}
 }
 frames++;
}
setMuted(!!restore('mute'));
Art.ready.then(()=>{loaded=true;adjust()}).catch(()=>{leave();setScreen('missing',panel('INNATE FURY',tr('Could not load game','Falha ao carregar'),'<p>'+tr('Check your connection and reload the page.','Confira a internet e recarregue a página.')+'</p><button class="cta sun" data-go="reload">'+tr('Reload','Recarregar')+'</button>','compact',false))});
function checkInvite(){
 const pin=location.hash.match(/^#sala=(\d{6})$/);
 if(!pin)return;
 history.replaceState(null,'',location.pathname+location.search);
 if(mode&&code===pin[1])return;
 if(active&&mode!=='solo')return;
 leave();invitation(pin[1]);
}
// A reloaded tab may still own an invitation. Inspect it before home() clears it.
const savedRoom=Rooms.pending();
const incoming=location.hash.match(/^#sala=(\d{6})$/);
if(savedRoom&&(!incoming||savedRoom.code===incoming[1])){
 if(incoming)history.replaceState(null,'',location.pathname+location.search);
 connect(savedRoom.role,savedRoom.code,savedRoom)
}
else if(incoming)checkInvite();
else home();
window.addEventListener('hashchange',checkInvite);
requestAnimationFrame(run);
})();
