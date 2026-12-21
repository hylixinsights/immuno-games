/* Shared menu controls. The games own their menus and saved progress. */
(() => {
  const game = document.currentScript.dataset.game;
  const readLanguage = () => document.documentElement.lang === 'en' ? 'en' : 'pt';
  const icons = {
    back: '<path d="m12 5-7 7 7 7m-7-7h15"/>',
    people: '<circle cx="9" cy="7" r="3.5"/><path d="M2 20v-2a6 6 0 0 1 6-5h2a6 6 0 0 1 6 5v2M16 4a3.5 3.5 0 0 1 0 7m2 3a5 5 0 0 1 4 5v1"/>'
  };
  function addLink(parent, href, label, icon) {
    const link = document.createElement('a');
    link.href = href;
    if (icon) link.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + icons[icon] + '</svg>';
    link.append(label);
    parent.append(link);
    return link;
  }
  function install() {
    const bar = document.getElementById('ig-tools');
    if (!bar || bar.hasChildNodes()) return;
    const lang = readLanguage(), pt = lang === 'pt';
    bar.dataset.game = game;
    bar.setAttribute('role', 'navigation');
    bar.setAttribute('aria-label', pt ? 'Navegação do jogo' : 'Game navigation');
    const home = '../index.html?lang=' + lang + '#jogos';
    document.querySelectorAll('[data-ig-home]').forEach(link => link.href = home);
    addLink(bar, home, pt ? 'Jogos' : 'Games', 'back').title = 'immuno.games';
    addLink(bar, 'experts.html?lang=' + lang, pt ? 'Especialistas' : 'Experts', 'people').className = 'ig-experts';
    // HYPHA already offers live language switching in its own header.
    if (game === 'hypha') return;
    const toggle = document.createElement('span');
    toggle.setAttribute('role','group');
    toggle.setAttribute('aria-label', pt ? 'Idioma' : 'Language');
    for (const code of ['pt','en']) {
      const url = new URL(location.href);
      url.searchParams.set('lang',code);
      const link = addLink(toggle, url.href, code.toUpperCase());
      link.lang = code === 'pt' ? 'pt-BR' : 'en';
      link.setAttribute('aria-label',code === 'pt' ? 'Português' : 'English');
      if (lang === code) link.setAttribute('aria-current','true');
    }
    bar.append(toggle);
  }
  install();
  if (game === 'hypha' || game === 'imunotropa' && !document.querySelector('#ig-tools a')) {
    const observer = new MutationObserver(() => {
      install();
      if (game !== 'hypha' && document.querySelector('#ig-tools a')) observer.disconnect();
    });
    observer.observe(document.querySelector(game === 'hypha' ? '#app' : '#card') || document.body, { childList: true });
  }
})();
