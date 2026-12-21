(() => {
  const lang = new URLSearchParams(location.search).get('lang') === 'en' ? 'en' : 'pt';
  document.documentElement.lang = lang === 'pt' ? 'pt-BR' : 'en';
  if (lang === 'en') {
    document.querySelectorAll('[data-en]').forEach(el => el.textContent = el.dataset.en);
  }
  document.querySelector('[data-code="' + lang + '"]').setAttribute('aria-current', 'true');
  document.querySelector('[data-back]').href = './index.html?lang=' + lang;
  document.querySelector('.brand').href = '../index.html?lang=' + lang + '#jogos';
  document.querySelectorAll('.scholar').forEach(el=>{
    const url = new URL(el.href);
    url.searchParams.set('hl',document.documentElement.lang);
    el.href = url.href;
  });
})();
