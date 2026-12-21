// Fast catalogue and home page regressions. Run with node verification/catalog-test.cjs.
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const assert = require('node:assert/strict');
const root=path.join(__dirname,'..');
const file=p=>fs.readFileSync(path.join(root,p),'utf8');
const raw=file('jogos.js');
const catalog=JSON.parse(raw.match(/const\s+CATALOGO\s*=\s*(\{[\s\S]*\})\s*;?\s*$/)[1]);
const games=catalog.jogos.filter(g=>!g.oculto);
assert.equal(new Set(games.map(g=>g.id)).size,games.length);
for (const g of games) {
  assert.ok(/^[a-z0-9-]+$/.test(g.id));
  assert.ok(/^[a-zA-Z0-9_-]+\/(?:\?[a-zA-Z0-9_=&.-]+)?$/.test(g.url));
  assert.ok(/^\d{4}-\d{2}-\d{2}$/.test(g.publicado));
  assert.ok(fs.existsSync(path.join(root,g.capa)),g.capa);
  for (const lang of ['pt','en']) {
    assert.ok(g[lang].nome && g[lang].chamada && g[lang].resumo && g[lang].aprende.length);
    assert.ok(catalog.tipos[g.tipo][lang] && catalog.niveis[g.nivel][lang]);
    assert.ok(g.temas.length && g.temas.every(k=>catalog.temas[k][lang]));
  }
}
const ids=new Map();
const html=file('index.html');
for (const [,id] of html.matchAll(/\bid="([^"]+)"/g)) {
  assert.ok(!ids.has(id),'duplicate id '+id);
  ids.set(id,{id,value:'',dataset:{},parentElement:{classList:{toggle(){}}},attrs:{},setAttribute(k,v){this.attrs[k]=v;},
    replaceChildren(...opts){this.opts=opts;this.value=opts[0].value;},addEventListener(k,fn){this[k]=fn;},
    querySelectorAll(){return []},focus(){},showModal(){this.open=true;},close(){this.open=false;}});
}
const $=id=>ids.get(id);
const storage=new Map(), location=new URL('https://immuno.games/');
const document={getElementById:$,querySelectorAll:()=>[],querySelector:()=>({}),documentElement:{},activeElement:{dataset:{}},addEventListener(k,v){this[k]=v;}};
const page={document,location,URLSearchParams,URL,crypto:require('node:crypto').webcrypto,TextEncoder,subscriptionLink:null,AbortController,
  history:{replaceState(){}},setTimeout:()=>0,clearTimeout(){},localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},
  Option:class {constructor(name,value){this.name=name;this.value=value;}},
  fetch:async()=>({ok:true,json:async()=>({ok:true,counts:{imunotropa:10,arena:4}})})};
const click=dataset=>document.click({target:{closest:()=>({dataset})}});
const displayed=()=>Array.from($('grade').innerHTML.matchAll(/<li class="card" id="jogo-([^"]+)"/g),m=>m[1]);
const set=(id,value)=>{const el=$(id);el.value=value;(el.change || el.input)();};
vm.runInNewContext([raw,file('plate.js'),file('home.js')].join('\n'),page);
const sorted=[...games].reverse().sort((a,b)=>b.publicado.localeCompare(a.publicado)).map(g=>g.id);
assert.deepEqual(displayed(),sorted);
assert.equal($('placa').innerHTML.match(/class="ig-play"/g).length,Math.min(96,games.length));
set('order','oldest');assert.deepEqual(displayed(),sorted.slice().reverse());
set('tipo','arcade'); set('tema','anticorpos');set('nivel','medio');
assert.ok(displayed().includes('flappy'));
const filtered=displayed();click({lang:'en'});assert.deepEqual(displayed(),filtered);
assert.equal(document.documentElement.lang,'en');
assert.ok($('grade').innerHTML.includes('flappy/?lang=en'));
set('busca','NONEXISTENT');assert.deepEqual(displayed(),[]);
click({reset:''});set('busca','inflamassoma');assert.ok(displayed().includes('alarme-nlrp3'));
click({reset:''});assert.ok($('grade').innerHTML.includes('alarme-nlrp3/?en'));
assert.ok($('grade').innerHTML.includes('impossible-save/?v=7&amp;lang=en'));
assert.ok(!$('grade').innerHTML.includes('Play in Portuguese'));
for (const g of games.filter(g=>g.idiomaJogo==='lang')) {
  assert.ok($('grade').innerHTML.includes(g.url.replaceAll('&','&amp;')+(g.url.includes('?')?'&amp;':'?')+'lang=en'),g.id);
}
for (const lang of ['pt','en']) {
  click({lang});
  for (const g of games) {
    click({game:g.id});assert.ok($('popup').open);
    assert.ok($('body').innerHTML.includes(g[lang].nome));
    assert.ok(!$('body').innerHTML.includes('undefined'));
    click({close:''});
  }
}
assert.ok(!/hnakaya@|mailto:/i.test(html+file('home.js')));
setImmediate(()=>{
  set('order','liked'); assert.deepEqual(displayed().slice(0,2),['imunotropa','arena']);
  console.log('PASS', games.length,'games, PT/EN, details, dates, likes, combined filters, empty state, reset, search, links and plate');
});
