// Node 18+, no dependencies. Usage: node verification/imuno-fighters.cjs [path/to/imuno-fighters/index.html]
// Real room, UI, lockstep, animation-frame and match code. Fake ordered PeerJS
// links, clock, and a small DOM + drawing surface, without a public signaling server.
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const {EventEmitter}=require('node:events');
const file=process.argv[2] || require('node:path').resolve(__dirname,'../imuno-fighters/index.html');
const html=fs.readFileSync(file,'utf8');
const scripts=[...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/gi)].map(m=>m[1]);
const rooms=scripts.find(s=>s.includes('window.FighterRooms='));
const game=scripts.find(s=>s.includes('window.__imuno='));
assert.ok(rooms&&game,'Could not find gameplay and room code');
class El {
 constructor(tag='div'){
  this.tagName=tag.toUpperCase();this.dataset={};this.children=[];this.style={setProperty(){}};this.value='';this.disabled=this.hidden=false;
  const classes=new Set();this.classList={add(...x){for(const t of x)classes.add(t)},remove(...x){for(const t of x)classes.delete(t)},contains:k=>classes.has(k),toggle(k,v){if(v)classes.add(k);else classes.delete(k)}};
  this.parts=new Map();this.listeners={};this.attributes={};
 }
 append(...c){this.children.push(...c)}
 appendChild(c){this.append(c);return c}
 replaceChildren(...children){this.children=children}
 click(){if(!this.disabled)this.onclick?.({preventDefault(){},target:this,currentTarget:this})}
 setAttribute(k,v){this.attributes[k]=v}
 getAttribute(k){return this.attributes[k]}
 removeAttribute(k){delete this.attributes[k]}
 getContext(){
  const gradient={addColorStop(){}};
  return new Proxy({measureText(t){return {width:String(t).length*12}},createLinearGradient:()=>gradient,createRadialGradient:()=>gradient},{get:(target,name)=>target[name]??(()=>{})});
 }
 toDataURL(){return 'data:image/png;base64,'}
 querySelector(key){if(!this.parts.has(key))this.parts.set(key,new El(key));return this.parts.get(key)}
 querySelectorAll(key){return key==='button'?this.children:[]}
 addEventListener(k,f){(this.listeners[k]??=[]).push(f)}
 blur(){}
}
class Lab{
 now=1000;next=0;channels=[];timers=new Map();pending=[];sockets=new Map();opened=0;closed=0;log=[];
 schedule(fn,ms,repeat=false){
  const id=++this.next;this.timers.set(id,{at:this.now+ms,ms,repeat,fn});return id;
 }
 drain(){
  for(let n=0;this.pending.length;n++){assert.ok(n<10000,'message loop');this.pending.shift()()}
 }
 tick(ms=17){
  this.now+=ms;
  for(const [id,t] of [...this.timers])if(this.timers.has(id)&&t.at<=this.now){
   if(t.repeat)t.at+=t.ms;else this.timers.delete(id);t.fn();
  }
  this.drain();
 }
 peerClass(){
  const lab=this;
  return class Peer extends EventEmitter{
   constructor(id){
    super();assert.ok(!lab.sockets.has(id));this.id=id;lab.sockets.set(id,this);lab.opened++;
    lab.pending.push(()=>{this.open=true;this.emit('open',id)});
   }
   destroy(){this.destroyed=true;this.open=false;lab.closed++;lab.sockets.delete(this.id)}
   connect(id,config){
    const remote=lab.sockets.get(id);assert.ok(remote,'room missing');
    const a=Object.assign(new EventEmitter(),config),b=Object.assign(new EventEmitter(),config);
    lab.channels.push(a,b);for(const [sender,receiver] of [[a,b],[b,a]]){
     sender.send=m=>{assert.ok(sender.open);lab.log.push(m);lab.pending.push(()=>receiver.emit('data',m))};
     sender.close=()=>{sender.open=false;receiver.open=false;lab.closed++};
    }
    lab.pending.push(()=>{remote.emit('connection',b);a.open=b.open=true;b.emit('open');a.emit('open')});return a;
   }
  }
 }
}
function client(lab,lang='pt',touch=false){
 const dom=new Map(),el=(name)=>{if(!dom.has(name))dom.set(name,new El());return dom.get(name)};
 const attack=Array.from({length:4},(_,i)=>{const e=new El('button');e.dataset.i=''+i;return e});
 const components={'.tile':el('#grid'),'#grid button':el('#grid'),'#rBtns button':el('#rBtns')};
 const queryAll=s=>components[s]?.children??(s==='.ab'?attack:[]);
 const doc={hidden:false,activeElement:null,body:el('body'),documentElement:el('html'),addEventListener(){},querySelector:s=>queryAll(s)[0]??el(s),querySelectorAll:queryAll,createElement:tag=>new El(tag)};
 const events={};let frame;
 const env={document:doc,location:new URL('https://example.test/?lang='+lang),URL,URLSearchParams,HTMLElement:El,crypto:require('node:crypto').webcrypto,
  navigator:{onLine:true},matchMedia:q=>({matches:q.includes('coarse')?touch:true}),getComputedStyle:()=>({getPropertyValue:()=>''}),
  Image:El,Path2D:class{},performance:{now:()=>lab.now},Peer:lab.peerClass(),RTCPeerConnection:class{},console,
  addEventListener(k,f){(events[k]??=[]).push(f)},setTimeout:(f,t)=>lab.schedule(f,t),clearTimeout:id=>lab.timers.delete(id),
  setInterval:(f,t)=>lab.schedule(f,t,true),clearInterval:id=>lab.timers.delete(id),requestAnimationFrame:f=>{frame=f}};
 env.window=env;vm.createContext(env);vm.runInContext(rooms,env,{filename:'room.js'});vm.runInContext(game,env,{filename:'game.js'});
 const state=env.__imuno;
 const c={el,state,doc,frame:()=>frame(lab.now),get screen(){return state.S.screen},
   button:i=>el('#rBtns').children[i],key(code){for(const f of events.keydown??[])f({code,preventDefault(){}});for(const f of events.keyup??[])f({code})},
   click(id){const target=typeof id==='string'?el('#'+id):this.button(id);assert.ok(target?.onclick,'missing handler '+id);assert.ok(!target.disabled,'disabled '+id+' in '+this.screen);target.click()},
   pick(n){assert.equal(this.screen,'select');if(state.S.sel!==n){const tile=el('#grid').children[n];assert.ok(!tile.disabled);tile.click()} this.click('bGo')},
   status(){return [this.screen,el('#rSub').textContent,...el('#rBtns').children.map(b=>b.textContent+(b.disabled?' (disabled)':''))].join(' | ')}};
 return c;
}
function screens(clients,expected){for(const c of clients)assert.equal(c.screen,expected,c.status())}
function pair(){
 const lab=new Lab(),a=client(lab),b=client(lab,'en',true);
 a.click('bOnline');a.click('create');lab.drain();const code=a.el('#digits').textContent;assert.match(code,/^\d{6}$/);
 b.click('bOnline');b.el('#roomInput').value=code;b.el('#roomInput').oninput();
 b.el('#joinForm').onsubmit({preventDefault(){}});lab.drain();screens([a,b],'select');
 return {lab,a,b,clients:[a,b]};
}
function choose({lab,a,b,clients},ids){
 screens(clients,'select');a.pick(ids[0]);lab.drain();(b||a).pick(ids[1]);lab.drain();screens(clients,'versus');
}
function ready({lab,a,b,clients},ids){
 screens(clients,'versus');a.click('bSkip');lab.drain();if(b){b.click('bSkip');lab.drain()}
 screens(clients,'game');
 for(const c of clients){
  const G=c.state.G;
  assert.equal(G.done,false);assert.equal(G.round,1);assert.equal(G.t,0);assert.equal(G.timer,3600);assert.ok(G.f.every(f=>f.hp===f.c.hp&&f.cd.every(n=>n===0)));assert.deepEqual(Array.from(G.f,f=>f.ci),ids);assert.deepEqual(Array.from(G.f,f=>f.wins),[0,0]);
 }
 for(let i=0;i<4;i++){lab.tick();clients.forEach(c=>c.frame());lab.drain()}
 for(const c of clients)assert.ok(c.state.G.t>=2,'second game stalled');
}
// Accelerate the match to the last KO. The game runs its endRound, step,
// onEnd, endTimer, openResult and click handlers unchanged.
function finish({lab,clients},winner=0){
 for(const c of clients){
  const G=c.state.G; G.f[winner].wins=1;G.f[1-winner].hp=0;G.phase='ko';G.pt=139;
 }
 for(let i=0;i<360&&clients.some(c=>c.screen==='game');i++){
  lab.tick();clients.forEach(c=>c.frame());lab.drain();
 }
 screens(clients,'result');
 for(const c of clients){
  assert.equal(c.state.G.winner,winner);assert.equal(c.state.G.f[winner].wins,2);assert.equal(c.button(2).textContent,'Menu');
  assert.match(c.button(0).textContent,/Revanche|Rematch/i);assert.match(c.button(1).textContent,/Trocar|Change/i);
 }
}
function runLocal(){
 const lab=new Lab(),a=client(lab),env={lab,a,clients:[a]};
 a.click('b2p');choose(env,[0,1]);ready(env,[0,1]);finish(env);a.click(0);ready(env,[0,1]);finish(env,1);
 a.click(1);choose(env,[3,7]);ready(env,[3,7]);finish(env);a.click(2);screens([a],'title');
 console.log('PASS local 2P, rematch, change both cells, menu');
}
function assertPaired(env){
 assert.equal(env.lab.opened,2,'new peer created');
 assert.equal(env.lab.closed,0,'lost original connection');
 for(const c of env.clients)assert.equal(c.state.S.mode,'net','lost online mode');
}
function settle(lab){lab.drain();lab.tick(600)}
function assertVersus(env){
 screens(env.clients,'versus');assertPaired(env);
 for(const c of env.clients)assert.equal(c.el('#bSkip').disabled,false,'Ready must be available to both players');
}
function runOnline(){
 const env=pair(),{lab,a,b,clients}=env;let ids=[0,1];choose(env,ids);ready(env,ids);
 for(const [i,[initiator,action]] of [[0,0],[1,1],[1,0],[0,1],[0,0],[1,0]].entries()){
  finish(env,i%2);
  clients[initiator].click(action);settle(lab);
  if(action){screens(clients,'select');ids=[(i+2)%8,(i+3)%8];choose(env,ids)}
  assertVersus(env);ready(env,ids);
 }
 console.log('PASS 6 consecutive online restarts from a single click on either device, alternating winners, one room');
}
function dualAction(){
 for(const [av,bv] of [[0,0],[0,1],[1,0],[1,1]]){
  for(const order of [[0,1],[1,0]]){
   const env=pair(),{lab,a,b,clients}=env;
   choose(env,[4,3]);ready(env,[4,3]);finish(env);
   // Inputs happen before either client receives the other device's request.
   for(const side of order)clients[side].click([av,bv][side]);settle(lab);
   let ids=[4,3];
   if(av||bv){screens(clients,'select');ids=[2,7];choose(env,ids)}
   assertVersus(env);ready(env,ids);
  }
 }
 console.log('PASS simultaneous clicks in both orders, all 4 action pairs, change has priority');
}
function delayedResult(){
 for(const side of [0,1])for(const action of [0,1]){
  const env=pair(),{lab,a,b,clients}=env;
  choose(env,[6,2]);ready(env,[6,2]);
  const early=clients[side],late=clients[1-side];
  // Stop one client just before its last simulation step. A message
  // from the faster client may arrive before the other displays results.
  for(const c of clients){
   const G=c.state.G;G.f[0].wins=2;G.f[0].state='win';G.f[1].hp=0;G.winner=0;G.phase='end';G.pt=129;
  }
  lab.tick();early.frame();lab.drain();
  assert.equal(early.state.G.done,true);assert.equal(late.state.G.done,false);
  lab.tick(330);assert.equal(early.screen,'result');
  early.click(action);lab.drain();
  for(let i=0;i<30&&late.screen==='game';i++){lab.tick();late.frame();lab.drain()}
  settle(lab);
  let ids=[6,2];
  if(action===1){screens(clients,'select');ids=[2,6];choose(env,ids)}
  assertVersus(env);ready(env,ids);
 }
 console.log('PASS early host/guest clicks before peer reaches result, 4 scenarios');
}
function changeAfterRematch(){
 for(const who of [0,1])for(const firstReady of [false,true]){
  const env=pair(),{lab,a,b,clients}=env,changer=clients[who],other=clients[1-who];
  choose(env,[0,1]);ready(env,[0,1]);finish(env);
  other.key(firstReady?'Enter':'Space');settle(lab);assertVersus(env);
  if(firstReady){
   other.click('bSkip');lab.drain();screens(clients,'versus');
   assert.ok(other.el('#vsChange').disabled||other.el('#vsChange').hidden,'Ready player may not force a switch');
  }
  assert.equal(changer.el('#vsChange').hidden,false,'unready player must be able to switch');
  changer.click('vsChange');settle(lab);screens(clients,'select');
  choose(env,[5,3]);assertVersus(env);
  changer.click('bSkip');lab.drain();screens(clients,'versus');
  other.click('bSkip');lab.drain();screens(clients,'game');
  for(const c of clients){
   assert.equal(c.state.G.done,false);assert.equal(c.state.G.round,1);
   assert.deepEqual(Array.from(c.state.G.f,f=>f.ci),[5,3]);
   assert.deepEqual(Array.from(c.state.G.f,f=>f.wins),[0,0]);
  }
  assertPaired(env);
 }
 console.log('PASS keyboard rematch then change either side, opponent ready or not, ready flags reset');
}
function fastFollowup(){
 for(const i of [0,1])for(const action of [0,1]){
  const env=pair(),{lab,clients}=env,early=clients[i],late=clients[1-i];
  choose(env,[2,3]);ready(env,[2,3]);
  for(const c of clients){
   const G=c.state.G;G.f[1].wins=2;G.f[1].state='win';G.f[0].hp=0;G.winner=1;G.phase='end';G.pt=129;
  }
  lab.tick();early.frame();lab.drain();lab.tick(330);
  assert.equal(early.screen,'result');early.click(action);lab.drain();
  const acted=early.screen===(action?'select':'versus');
  if(acted){
   if(action)early.pick(5);else early.click('bSkip');
   lab.drain();
  }
  for(let n=0;n<35&&late.screen==='game';n++){lab.tick();late.frame();lab.drain()}
  settle(lab);
  const ids=action?(i===0?[5,4]:[4,5]):[2,3];
  if(action){
   screens(clients,'select');
   if(!acted){early.pick(5);lab.drain()}
   late.pick(4);lab.drain();assertVersus(env);
  }
  screens(clients,'versus');
  if(!acted||action){early.click('bSkip');lab.drain()}
  late.click('bSkip');lab.drain();screens(clients,'game');
  assertPaired(env);
  for(const c of clients)assert.deepEqual(Array.from(c.state.G.f,f=>f.ci),ids);
 }
 console.log('PASS quick confirmation on faster device before its peer ends, both roles and actions');
}
function disconnect(){
 for(const action of [0,1]){
  const env=pair(),{lab,a,b,clients}=env;
  choose(env,[2,3]);ready(env,[2,3]);finish(env);
  b.click(action);
  // Cut both ends of the transport with the final request in flight.
  lab.pending=[];lab.channels.forEach(c=>c.open=false);lab.channels.forEach(c=>c.emit('close'));
  settle(lab);screens(clients,'lobby');
  for(const c of clients){
   assert.equal(c.el('#roomError').hidden,false);assert.ok(c.el('#errText').textContent);
   c.click('roomBack');assert.equal(c.screen,'title');
  }
  lab.tick(22000);screens(clients,'title');
 }
 console.log('PASS connection lost while clicking either action, clean disconnect and menu');
}
function fullMatches(){
 const env=pair(),{lab,clients}=env;
 let ids=[0,1];
 choose(env,ids);
 for(const [i,side] of [0,1,0].entries()){
  ready(env,ids);
  // No manipulation of fight state here. One fighter uses its projectile
  // until it wins two rounds. Alternate winner and starter each time.
  for(let n=0;n<2000&&clients.some(c=>c.screen==='game');n++){
   if(n%3===0)clients[side].key('KeyX');
   lab.tick(83);clients.forEach(c=>c.frame());lab.drain();
  }
  screens(clients,'result');
  for(const c of clients){
   assert.equal(c.state.G.winner,side);assert.equal(c.state.G.round,2);
   assert.equal(c.state.G.f[side].wins,2);assert.equal(c.state.G.f[1-side].hp,0);
  }
  if(i===2)break;
  clients[side].click(i);settle(lab);
  if(i===1){ids=[2,7];choose(env,ids)}
  assertVersus(env);
 }
 console.log('PASS 3 complete online matches with keyboard attacks, 6 rounds, rematch, change');
}
function retryRequest(){
 for(const action of [0,1]){
  const env=pair(),{lab,a,clients}=env,ids=[1,0];choose(env,ids);ready(env,ids);finish(env);
  a.click(action);assert.equal(lab.pending.length,1);lab.pending.length=0;
  lab.tick(5200);screens(clients,'result');
  assert.equal(a.button(action).disabled,false);
  a.key('Enter');lab.drain();if(action)choose(env,ids);assertVersus(env);ready(env,ids);assertPaired(env);
 }
 console.log('PASS retry after missing initial request for both actions, Enter selects enabled action');
}
for(const test of [retryRequest,runLocal,runOnline,dualAction,delayedResult,changeAfterRematch,fastFollowup,disconnect,fullMatches]){
 try{test()}catch(e){console.error('FAIL',test.name,e.message);if(process.env.TRACE)console.error(e.stack);process.exitCode=1}
}
