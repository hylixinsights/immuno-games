(() => {
  'use strict';
  const endpoint = 'https://script.google.com/macros/s/AKfycbzpqO5fv59Ngldht1atwZc0PnaEtAXfRPBzLxQ-hzlUF3ZQ9vhGZT2i1EbcNCt4kAHd/exec';
  const $ = id => document.getElementById(id);
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({
    '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
  })[c]);
  const icon = name => '<svg class="icon" aria-hidden="true"><use href="#' + name + '"/></svg>';
  const read = key => { try { return localStorage.getItem('ig.' + key); } catch { return null; } };
  function save(key, value) { try { localStorage.setItem('ig.' + key, value); } catch {} }
  const labels = {
    pt: {
      title:'Imunologia para jogar', nav:'Navegação principal', suggest:'Sugerir um jogo', alerts:'Receber avisos',
      heading:'Imunologia', second:'para', accent:'jogar.', lead:'Explore o sistema imune em jogos gratuitos. Jogue direto no navegador, sem cadastro.',
      browse:'Explorar jogos', random:'Jogo surpresa', plate:'Toque em uma célula para descobrir um jogo', games:'Jogos',
      order:'Ordenar jogos', newest:'Mais recentes', oldest:'Mais antigos', liked:'Mais curtidos', search:'Buscar por jogo ou conceito',
      tipo:'Tipo de jogo', tema:'Assunto', nivel:'Nível', reset:'Limpar filtros', empty:'Nenhum jogo encontrado. Experimente outro assunto ou limpe os filtros.',
      play:'Jogar', only:'Jogar', details:'Ver detalhes', like:'Curtir', doneLike:'Curtida registrada', likeError:'Não foi possível registrar a curtida. Confira a conexão e tente novamente.',
      learn:'O que você vai aprender', close:'Fechar', authors:'Autoria', full:'Abrir ficha', internal:'Para mudar o idioma, use o seletor dentro do jogo.',
      found:'jogos encontrados', one:'jogo encontrado', of:'de', about:'Jogos gratuitos para usar em sala de aula ou em casa. Um projeto de Helder Nakaya.',
      privacy:'Uma curtida por IP em cada jogo. Ao curtir, o navegador consulta o ipify e cria uma chave. A planilha não guarda o IP.',
      unavailable:'Os totais de curtidas não carregaram.', retry:'Tentar de novo', loading:'Carregando…',
      newsletter:'Quer saber quando sair um jogo?', short:'Receba um e-mail a cada lançamento. Cancele quando quiser.',
      ideaIntro:'Que conceito você gostaria de explorar? Conte como imaginou o jogo.', idea:'Sua ideia', hint:'Por exemplo, um jogo de estratégia sobre a memória imune…',
      ideaNote:'Escreva de 8 a 1.200 caracteres. Não inclua dados pessoais.', sendIdea:'Enviar sugestão', invalid:'Confira o conteúdo antes de enviar.',
      suggested:'Sugestão recebida!', thanks:'Obrigado por ajudar a escolher os próximos jogos.',
      email:'Seu e-mail', optin:'Quero receber avisos de novos jogos em português e sei que posso cancelar a qualquer momento.',
      signup:'Inscrever-me', subscribed:'Confira sua caixa de entrada', verify:'Se você ainda não confirmou a inscrição, procure a mensagem de immuno.games. O link vale por 48 horas. Confira também o spam.',
      confirm:'Confirmar inscrição', confirmBody:'Confirme que quer receber os próximos lançamentos do immuno.games por e-mail.',
      leave:'Cancelar inscrição', leaveBody:'Quer parar de receber os avisos de novos jogos?', removed:'Inscrição cancelada', removedBody:'Seu e-mail foi removido da lista.',
      success:'Inscrição confirmada!', successBody:'Você vai receber um aviso quando um novo jogo for publicado.',
      expired:'Este link expirou ou já foi usado.', quota:'O limite de envios foi atingido. Tente novamente mais tarde.',
      failed:'Não foi possível concluir. Confira sua conexão e tente novamente.', sending:'Enviando…'
    },
    en: {
      title:'Play and learn immunology', nav:'Main navigation', suggest:'Suggest a game', alerts:'Get game alerts',
      heading:'Immunology', second:'at', accent:'play.', lead:'Explore the immune system through free games. Play right in your browser, no sign-up needed.',
      browse:'Browse games', random:'Surprise me', plate:'Tap a cell to discover a game', games:'Games',
      order:'Sort games', newest:'Newest first', oldest:'Oldest first', liked:'Most liked', search:'Search games or concepts',
      tipo:'Game type', tema:'Topic', nivel:'Level', reset:'Clear filters', empty:'No games found. Try another topic or clear the filters.',
      play:'Play', only:'Play in Portuguese', details:'View details', like:'Like', doneLike:'Like recorded', likeError:'Could not save your like. Check your connection and try again.',
      learn:'What you’ll learn', close:'Close', authors:'By', full:'View details', internal:'Use the language switch inside the game to play in English.',
      found:'games found', one:'game found', of:'of', about:'Free games for the classroom or home. A project by Helder Nakaya.',
      privacy:'One like per IP per game. When you like a game, your browser uses ipify to generate a key. The spreadsheet does not store your IP.',
      unavailable:'Like counts could not be loaded.', retry:'Try again', loading:'Loading…',
      newsletter:'Want to know when a new game drops?', short:'Get an email for each release. Unsubscribe at any time.',
      ideaIntro:'What would you like to explore? Tell us how you imagine the game.', idea:'Your idea', hint:'For example, a strategy game about immune memory…',
      ideaNote:'Use 8 to 1,200 characters. Please leave out personal information.', sendIdea:'Send suggestion', invalid:'Please check your entry before submitting.',
      suggested:'Suggestion received!', thanks:'Thanks for helping us choose the next games.',
      email:'Your email', optin:'I want to receive new game alerts in English. I can unsubscribe at any time.',
      signup:'Subscribe', subscribed:'Check your inbox', verify:'If you haven’t confirmed your subscription yet, look for an email from immuno.games. The link expires in 48 hours. Check your spam folder, too.',
      confirm:'Confirm subscription', confirmBody:'Confirm that you want email updates when immuno.games publishes a new game.',
      leave:'Unsubscribe', leaveBody:'Would you like to stop receiving game alerts?', removed:'Unsubscribed', removedBody:'Your address has been removed from the list.',
      success:'Subscription confirmed!', successBody:'You will get an email when a new game is published.',
      expired:'This link expired or has already been used.', quota:'We’ve reached the sending limit. Please try again later.',
      failed:'Something went wrong. Check your connection and try again.', sending:'Sending…'
    }
  };

  const queryLang = new URLSearchParams(location.search).get('lang');
  let lang = (queryLang || read('lang')) === 'en' ? 'en' : 'pt';
  let t = labels[lang];
  if (typeof CATALOGO === 'undefined' || !Array.isArray(CATALOGO.jogos)) {
    $('warning').textContent = lang === 'en' ? 'Could not load games. Reload the page.' : 'Falha ao carregar os jogos. Recarregue a página.';
    return;
  }
  const games = CATALOGO.jogos.filter(game => !game.oculto);
  const byId = new Map(games.map(game => [game.id,game]));
  const normalize = text => String(text).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  const local = game => game[lang] || game.pt;
  const kinds = {tipo:'tipos',tema:'temas',nivel:'niveis'};
  const label = (group,key,l=lang) => CATALOGO[kinds[group]][key]?.[l] || key;
  const matches = (game,group,key) => group === 'tema' ? game.temas.includes(key) : game[group] === key;
  const corpus = new Map(games.map(game => [game.id,normalize([game.id,...game.autores,...['pt','en'].flatMap(l => {
    const content = game[l] || game.pt;
    return [content.nome,content.subtitulo,content.resumo,content.chamada,...(content.aprende || []),
      label('tipo',game.tipo,l),label('nivel',game.nivel,l),...game.temas.map(k=>label('tema',k,l))];
  })].join(' '))]));
  let counts = null;
  const liked = new Set(games.filter(g => read('liked.'+g.id)==='1').map(g=>g.id));
  const pending = new Set();
  let toastTimer;
  function toast(message) {
    $('toast').textContent = message;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(()=>{ $('toast').textContent=''; },4100);
  }
  function options(id, pairs) {
    const el=$(id), old=el.value;
    el.replaceChildren(...pairs.map(([key,name])=>new Option(name,key)));
    if (pairs.some(([key])=>key===old)) el.value=old;
    el.setAttribute('aria-label', t[id]);
  }
  function translate() {
    t=labels[lang];
    document.documentElement.lang=lang==='pt'?'pt-BR':'en';
    document.title='immuno.games · '+t.title;
    document.querySelector('meta[name="description"]').content=t.lead;
    document.querySelectorAll('[data-t]').forEach(el=>{el.textContent=t[el.dataset.t];});
    document.querySelectorAll('[data-lang]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.lang===lang)));
    $('nav').setAttribute('aria-label',t.nav);
    $('busca').placeholder=t.search;
    $('busca').setAttribute('aria-label',t.search);
    $('dismiss').setAttribute('aria-label',t.close);
    options('order',['newest','oldest','liked'].map(key=>[key,t[key]]));
    for (const [id,group] of Object.entries(kinds)) {
      const available=Object.keys(CATALOGO[group]).filter(k=>games.some(g=>matches(g,id,k))).map(k=>[k,label(id,k)]);
      if (id!=='nivel') available.sort((a,b)=>a[1].localeCompare(b[1],lang));
      options(id,[['',t[id]],...available]);
    }
    if (typeof montarPlaca==='function') montarPlaca($('placa'),games,lang,openGame);
    render();
  }
  function selected() {
    const words=normalize($('busca').value.trim()).split(/\s+/);
    const order=$('order').value;
    const filters=Object.keys(kinds).filter(id=>$(id).value);
    const list=games.filter(game=>filters.every(id=>matches(game,id,$(id).value)) && words.every(w=>corpus.get(game.id).includes(w)));
    return list.sort((a,b)=>{
      const diff=order==='liked' && counts ? (counts[b.id]||0)-(counts[a.id]||0) : 0;
      const date=a.publicado.localeCompare(b.publicado) || games.indexOf(a)-games.indexOf(b);
      return diff || (order==='oldest' ? date : -date);
    });
  }
  function urlFor(game) {
    const suffix = game.idiomaJogo==='flag' ? lang : game.idiomaJogo==='lang' ? 'lang='+lang : '';
    return game.url+(suffix ? (game.url.includes('?')?'&':'?')+suffix : '');
  }
  function prettyDate(game,full=false) {
    const d=game.publicado.length===7 ? game.publicado+'-01' : game.publicado;
    return new Intl.DateTimeFormat(lang==='pt'?'pt-BR':'en',{year:'numeric',month:'short',day:full?'numeric':undefined,timeZone:'UTC'}).format(new Date(d+'T00:00:00Z'));
  }
  function duration(game) {
    return '<span class="duration">'+icon('clock')+game.duracao+' min</span>';
  }
  function tags(game,all=false) {
    const list=[['tipo',game.tipo],...(all?game.temas:game.temas.slice(0,1)).map(k=>['tema',k])];
    return '<div class="tags">'+list.map(([id,key])=>{
      const isGenre=id==='tipo';
      return '<button class="tag '+(isGenre?'genre '+esc(key):'')+'" data-filter="'+id+'" data-value="'+esc(key)+'">'+esc(label(id,key))+'</button>';
    }).join('')+'</div>';
  }
  function play(game) {
    const text = game.idiomaJogo==='pt' ? t.only : t.play;
    return '<a class="cta" href="'+esc(urlFor(game))+'" aria-label="'+text+' · '+esc(local(game).nome)+'">'+icon('play')+text+'</a>';
  }
  function drawLike(button) {
    const id=button.dataset.like;
    const done=liked.has(id);
    const n=counts?.[id] ?? '–';
    const title=(done?t.doneLike:t.like)+' · '+local(byId.get(id)).nome;
    button.title=title;
    button.setAttribute('aria-label',title+' ('+n+')');
    button.setAttribute('aria-pressed',String(done));
    button.setAttribute('aria-busy',String(pending.has(id)));
    button.disabled=pending.has(id);
    button.innerHTML=icon('heart')+'<span>'+esc(n)+'</span>';
  }
  function render() {
    const list=selected();
    const filtered=Boolean($('busca').value.trim() || Object.keys(kinds).some(id=>$(id).value));
    $('count').textContent=list.length;
    $('matches').textContent=list.length+' '+t.of+' '+games.length+' '+t.games.toLowerCase();
    $('filter-info').hidden=!filtered;
    $('empty').hidden=!!list.length;
    for(const id of Object.keys(kinds)) $(id).parentElement.classList.toggle('active',!!$(id).value);
    $('grade').innerHTML=list.map((g,i)=>{
      const item=local(g), id=esc(g.id);
      const name=esc(item.nome);
      const image=g.id==='neutrodoom'?'capas/neutrodoom-horizontal.webp':g.capa;
      return '<li class="card" id="jogo-'+id+'">'+
        '<button class="cover" data-game="'+id+'" aria-label="'+t.full+' · '+name+'"><img alt="" src="'+esc(image)+'" loading="'+(i<4?'eager':'lazy')+'"></button>'+
        '<div class="card-body"><div class="row">'+duration(g)+'<time class="date" datetime="'+g.publicado+'">'+esc(prettyDate(g,true))+'</time><button class="like" data-like="'+id+'"></button></div>'+
        '<h3><button data-game="'+id+'">'+name+'</button></h3>'+
        '<p class="blurb">'+esc(item.chamada||item.resumo)+'</p>'+tags(g)+
        '<div class="controls"><button class="details" data-game="'+id+'">'+t.details+'</button>'+play(g)+'</div></div></li>';
    }).join('');
    document.querySelectorAll('[data-like]').forEach(drawLike);
    $('warning').hidden=true;
  }
  function clear() {
    for (const id of ['busca',...Object.keys(kinds)]) $(id).value='';
    render();
    $('busca').focus({preventScroll:true});
  }

  // The sheet is private. Only aggregated votes are fetched by the catalogue.
  async function request(url,options={},ms=16000) {
    const abort=new AbortController();
    const timer=setTimeout(()=>abort.abort(),ms);
    try {
      const r=await fetch(url,{...options,credentials:'omit',referrerPolicy:'no-referrer',signal:abort.signal});
      if (!r.ok) throw Error('offline');
      return await r.json();
    } finally { clearTimeout(timer); }
  }
  async function call(data) {
    const options=data?{method:'POST',body:JSON.stringify({...data,lang})}:{cache:'no-store'};
    const result=await request(endpoint,options);
    if (!result.ok) throw Error(result.error || 'failed');
    return result;
  }
  function applyCounts(data) {
    if (!data || typeof data!=='object') throw Error('failed');
    for (const id of liked) {
      if (data[id]===0 && !pending.has(id)) { liked.delete(id); save('liked.'+id,'0'); }
    }
    counts=Object.fromEntries(games.filter(g=>Number.isSafeInteger(data[g.id])).map(g=>[g.id,Math.max(counts?.[g.id]||0,data[g.id])]));
    $('offline').hidden=true;
    if ($('order').value==='liked') {
      const focused=document.activeElement.dataset.like;
      render();
      if (focused) $('jogo-'+focused)?.querySelector('.like').focus({preventScroll:true});
    } else document.querySelectorAll('[data-like]').forEach(drawLike);
  }
  async function totals() {
    $('retry').disabled=true;
    try { applyCounts((await call()).counts); }
    catch { $('offline').hidden=!!counts; }
    finally { $('retry').disabled=false; }
  }
  async function like(id) {
    if (liked.has(id)) { toast(t.doneLike); return; }
    if (pending.has(id)) return;
    pending.add(id);
    const update=()=>$('jogo-'+id)?.querySelectorAll('.like').forEach(drawLike);
    update();
    try {
      // Ask for an IP only on an explicit vote. No raw address goes to the sheet.
      const {ip}=await request('https://api64.ipify.org?format=json',{cache:'no-store'},7500);
      if (typeof ip!=='string' || !/^[0-9a-f.:]{3,45}$/i.test(ip)) throw Error('address');
      const bytes=new TextEncoder().encode('immuno.games|'+id+'|'+ip.toLowerCase());
      const key=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),x=>x.toString(16).padStart(2,'0')).join('');
      const result=await call({action:'like',id,key});
      applyCounts(result.counts);
      liked.add(id);
      save('liked.'+id,'1');
      toast(t.doneLike);
    } catch { toast(t.likeError); }
    finally { pending.delete(id); update(); }
  }

  const popup=$('popup');
  function modal(content) {
    $('body').innerHTML=content;
    if (!popup.open) popup.showModal();
    popup.scrollTop=0;
    $('dismiss').focus({preventScroll:true});
  }
  function openGame(id) {
    const g=byId.get(id);
    if (!g) return;
    const item=local(g);
    const credits=item.creditos?.map(c=>'<div><b>'+esc(c.papel)+'</b> · '+esc(c.nome)+'</div>').join('') ||
      '<b>'+t.authors+'</b> · '+esc(g.autores.join(', '));
    modal('<div class="art"><img class="poster" src="'+esc(g.capa)+'" alt=""></div><div class="inside">'+
      '<h2 id="popup-title">'+esc(item.nome)+'</h2>'+tags(g,true)+
      '<div class="meta">'+duration(g)+'<span>'+esc(label('nivel',g.nivel))+'</span><time>'+esc(prettyDate(g,true))+'</time></div>'+
      '<p>'+esc(item.resumo)+'</p>'+
      (item.aprende?.length?'<h3>'+t.learn+'</h3><ul>'+item.aprende.map(s=>'<li>'+esc(s)+'</li>').join('')+'</ul>':'')+
      '<div class="credits">'+credits+'</div>'+
      (g.idiomaJogo==='interno' && lang==='en'?'<p>'+t.internal+'</p>':'')+
      play(g)+'</div>');
  }
  function message(title,body) {
    modal('<div class="inside"><h2 id="popup-title">'+title+'</h2><p>'+body+'</p><button class="cta" data-close>'+t.close+'</button></div>');
  }
  function openForm(action,token) {
    const suggestion=action==='suggest', signup=action==='subscribe';
    const heading=suggestion?t.suggest:signup?t.newsletter:t[action];
    const desc=suggestion?t.ideaIntro:signup?t.short:t[action+'Body'];
    const fields=suggestion?
      '<label>'+t.idea+'<textarea name="idea" required minlength="8" maxlength="1200" placeholder="'+t.hint+'"></textarea></label><p>'+t.ideaNote+'</p>':
      signup?'<label>'+t.email+'<input type="email" autocomplete="email" name="email" placeholder="email@example.com" required maxlength="254"></label>'+
        '<label class="check"><input name="consent" type="checkbox" required>'+t.optin+'</label>':'';
    const submit=suggestion?t.sendIdea:signup?t.signup:t[action];
    modal('<div class="inside"><h2 id="popup-title">'+heading+'</h2><p>'+desc+'</p><form>'+fields+
      '<input type="text" name="website" hidden autocomplete="off" tabindex="-1"><p class="error" role="alert"></p>'+
      '<button class="cta" type="submit">'+submit+'</button></form></div>');
    const form=popup.querySelector('form');
    form.addEventListener('submit',async e=>{
      e.preventDefault();
      const button=form.querySelector('button');
      if(button.disabled) return;
      const error=form.querySelector('.error');
      const values=new FormData(form);
      const payload={action,website:values.get('website')};
      if(suggestion) {
        payload.idea=values.get('idea').trim();
        if(payload.idea.length<8) { error.textContent=t.invalid; return; }
      } else if(signup) {
        payload.email=values.get('email').trim();
        payload.consent=values.has('consent');
      } else payload.token=token;
      error.textContent='';
      button.disabled=true;
      button.textContent=t.sending;
      try {
        await call(payload);
        const copy=suggestion?[t.suggested,t.thanks]:signup?[t.subscribed,t.verify]:action==='leave'?[t.removed,t.removedBody]:[t.success,t.successBody];
        if (popup.open && form.isConnected) message(...copy);
        else toast(copy[0]);
      } catch(err) {
        error.textContent=['quota','expired'].includes(err.message)?t[err.message]:t.failed;
        if (!popup.open || !form.isConnected) toast(error.textContent);
        button.disabled=false;
        button.textContent=submit;
      }
    });
  }
  popup.addEventListener('click',e=>{ if(e.target===popup) popup.close(); });
  $('dismiss').onclick=()=>popup.close();
  $('busca').addEventListener('input',render);
  for(const id of ['order',...Object.keys(kinds)]) $(id).addEventListener('change',render);
  $('retry').onclick=totals;
  $('surprise').onclick=()=>{
    const list=selected();
    const pool=list.length?list:games;
    if(pool.length) openGame(pool[Math.floor(Math.random()*pool.length)].id);
  };
  document.addEventListener('click',event=>{
    const button=event.target.closest('button');
    if (!button) return;
    const data=button.dataset;
    if(data.lang) {
      lang=data.lang;
      save('lang',lang);
      const url=new URL(location.href);
      url.searchParams.set('lang',lang);
      try { history.replaceState(null,'',url); } catch {}
      translate();
    } else if (data.like) like(data.like);
    else if (data.game) openGame(data.game);
    else if (data.open) openForm(data.open);
    else if ('close' in data) popup.close();
    else if ('reset' in data) clear();
    else if (data.filter) {
      if(popup.open) popup.close();
      const el=$(data.filter);
      el.value=el.value===data.value?'':data.value;
      render();
      $('jogos').scrollIntoView();
      el.focus({preventScroll:true});
    }
  });
  translate();
  totals();
  if(subscriptionLink) openForm(subscriptionLink[1],subscriptionLink[2]);
  else if(location.hash.startsWith('#jogo-')) $(location.hash.slice(1))?.scrollIntoView();
})();
