(() => {
  'use strict';
  const preferenceKey = 'immuno.shape-book.v1.preferences';
  const valid = value => value === 'en' || value === 'pt';
  function preferences() {
    try {
      const saved = JSON.parse(localStorage.getItem(preferenceKey));
      return saved && typeof saved === 'object' && !Array.isArray(saved) ? saved : {};
    } catch { return {}; }
  }
  const requested = new URLSearchParams(location.search).get('lang');
  const saved = preferences().lang;
  let language = valid(requested) ? requested : valid(saved) ? saved : 'en';
  function applyLanguage() {
    const pt = language === 'pt';
    document.documentElement.lang = pt ? 'pt-BR' : 'en';
    document.title = pt ? 'Experts em células B · Uma Forma para Lembrar' : 'B-cell researchers · A Shape to Remember';
    const description = pt
      ? 'Conheça Eduardo Silveira, Silvia Boscardin, Daniela Rosa e André Vale: pesquisa em células B, anticorpos, vacinas e memória imunológica.'
      : 'Meet Eduardo Silveira, Silvia Boscardin, Daniela Rosa and André Vale: research on B cells, antibodies, vaccines and immune memory.';
    document.querySelector('meta[name="description"]').content = description;
    document.querySelector('meta[property="og:title"]').content = document.title;
    document.querySelector('meta[property="og:description"]').content = description;
    document.querySelectorAll('[data-en][data-pt]').forEach(node => { node.textContent = node.dataset[language]; });
    document.querySelectorAll('[data-lang]').forEach(button => { button.setAttribute('aria-pressed', String(button.dataset.lang === language)); });
    document.querySelector('[data-language-group]').setAttribute('aria-label', pt ? 'Idioma' : 'Language');
    document.querySelectorAll('[data-back]').forEach(link => { link.href = './?lang=' + language; });
    document.querySelectorAll('[data-scholar]').forEach(link => {
      const url = new URL(link.href);
      url.searchParams.set('hl', pt ? 'pt-BR' : 'en');
      link.href = url.href;
    });
    try { localStorage.setItem(preferenceKey, JSON.stringify({ ...preferences(), lang: language })); } catch { /* Language switching also works without storage. */ }
    try {
      const url = new URL(location.href);
      url.searchParams.set('lang', language);
      history.replaceState(history.state, '', url);
    } catch { /* Local file previews may restrict history updates. */ }
  }
  document.querySelectorAll('[data-lang]').forEach(button => {
    button.addEventListener('click', () => { language = button.dataset.lang; applyLanguage(); });
  });
  applyLanguage();
})();
