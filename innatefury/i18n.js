// The language belongs to this device, never to the room or the saved score.
(function(g){
 'use strict';
 const key='innatefury_language';
 const url=new URL(location.href);
 const valid=v=>v==='en'||v==='pt';
 const requested=url.searchParams.get('lang')?.toLowerCase().split('-')[0];
 let saved;
 try{saved=localStorage.getItem(key)}catch(_){}
 const lang=valid(requested)?requested:valid(saved)?saved:'en';
 const t=(en,pt)=>lang==='pt'?pt:en;
 function remember(v){try{localStorage.setItem(key,v)}catch(_){}}
 if(valid(requested))remember(lang);
 document.documentElement.lang=t('en','pt-BR');
 function bind(){
   for(const node of document.querySelectorAll('[data-pt]')){
     const val=node.dataset[lang];
     if(val==null)continue;
     if(node.tagName==='META')node.content=val;
     else node.textContent=val
   }
   for(const node of document.querySelectorAll('[data-alt-pt]'))
     node.setAttribute('aria-label',t(node.dataset.altEn,node.dataset.altPt));
   for(const node of document.querySelectorAll('[data-local-link]')){
     const ref=new URL(node.getAttribute('href'),location.href);
     ref.searchParams.set('lang',lang);node.href=ref.href
   }
   for(const node of document.querySelectorAll('[data-lang]')){
     const next=node.dataset.lang;
     node.setAttribute('aria-pressed',String(next===lang));
     node.addEventListener('click',()=>{
       if(!valid(next)||next===lang)return;
       const dest=new URL(location.href);
       dest.searchParams.set('lang',next);remember(next);
       location.replace(dest.href)
     })
   }
 }
 g.FuryI18n={lang,t};
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',bind,{once:true});
 else bind()
})(window);
