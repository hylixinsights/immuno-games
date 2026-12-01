(() => {
  'use strict';

  const preferenceKey = 'impossible-save.language';
  const validLanguage = value => value === 'pt' || value === 'en';
  const readLanguage = () => {
    try {
      const saved = JSON.parse(localStorage.getItem(preferenceKey));
      return validLanguage(saved) ? saved : 'en';
    } catch (_) {
      return 'en';
    }
  };
  const requestedLanguage = new URLSearchParams(location.search).get('lang');
  let language = validLanguage(requestedLanguage) ? requestedLanguage : readLanguage();

  function applyLanguage() {
    const portuguese = language === 'pt';
    const title = portuguese
      ? 'Experts brasileiros · A Defesa Impossível'
      : 'Brazilian experts · The Impossible Save';
    const description = portuguese
      ? 'Conheça sete pesquisadores brasileiros que estudam esclerose múltipla, neuroimunologia e doenças neurológicas autoimunes. Explore suas pesquisas com A Defesa Impossível.'
      : 'Meet seven Brazilian researchers studying multiple sclerosis, neuroimmunology and autoimmune neurological diseases. Explore their work through The Impossible Save.';

    document.documentElement.lang = portuguese ? 'pt-BR' : 'en';
    document.title = title;
    document.querySelector('meta[name="description"]').content = description;
    document.querySelector('meta[property="og:title"]').content = title;
    document.querySelector('meta[property="og:description"]').content = description;
    document.querySelector('meta[property="og:locale"]').content = portuguese ? 'pt_BR' : 'en_US';
    document.querySelectorAll('[data-en][data-pt]').forEach(node => {
      node.textContent = node.dataset[language];
    });
    document.querySelector('[data-language-group]').setAttribute('aria-label', portuguese ? 'Idioma' : 'Language');
    document.querySelectorAll('[data-lang]').forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.lang === language));
    });
    document.querySelectorAll('[data-back]').forEach(link => {
      link.href = './?lang=' + language;
    });
    document.querySelectorAll('[data-scholar]').forEach(link => {
      const url = new URL(link.href);
      url.searchParams.set('hl', portuguese ? 'pt-BR' : 'en');
      link.href = url.href;
    });
    try {
      localStorage.setItem(preferenceKey, JSON.stringify(language));
    } catch (_) { /* The page remains usable without browser storage. */ }
    try {
      const url = new URL(location.href);
      url.searchParams.set('lang', language);
      history.replaceState(history.state, '', url);
    } catch (_) { /* Direct file previews can restrict history updates. */ }
  }

  document.querySelectorAll('[data-lang]').forEach(button => {
    button.addEventListener('click', () => {
      language = button.dataset.lang;
      applyLanguage();
    });
  });
  applyLanguage();
})();
