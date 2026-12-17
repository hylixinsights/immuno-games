/* The catalogue in a 12 × 8 microplate. Positions stay fixed when the grid is filtered. */
function montarPlaca(element, jogos, lang, onSelect) {
  const ink = '#102f2a';
  const colors = {
    acao: ['#ff7c68','#d84553','#ffd6ad'],
    aventura: ['#b7a0ff','#8162dc','#ede1ff'],
    arcade: ['#ffcf42','#f28e22','#fff5ac'],
    estrategia: ['#bcf55d','#5fb84c','#f7ffac'],
    'quebra-cabeca': ['#ff8fc7','#cf549c','#ffe6ed'],
    simulacao: ['#59e5fb','#2194c1','#ddffff']
  };
  const first = [15, 34, 64, 41, 10, 57, 85, 38, 89, 43, 19, 72, 25, 66, 5, 82];
  const order = first.concat(Array.from({length:96}, (_,i)=>i).filter(i=>!first.includes(i)));
  const games = jogos.slice(0,96);
  const prefix = 'ig96-';
  const use = (name,x=0,y=0) => `<use href="#${prefix}${name}" x="${x}" y="${y}"/>`;
  const path = (fill,d) => `<path fill="${fill}" d="${d}"/>`;
  const art = (x,y,scale,shapes,animation='') =>
    `<g transform="translate(${x} ${y}) scale(${scale})" pointer-events="none">
       <g class="${animation}">${shapes.map(([color,d])=>path(color,d)).join('')}</g>
     </g>`;

  // Pixel sprites. A different silhouette and pose for each of the two characters.
  const phagocyte = art(11,4,4.15,[
    [ink, 'M7 2h4V1h5v1h3v2h2v3h1v2h2V7h3v1h1v5h-1v2h-3v1h-2v3h-2v2h-3v1h-3v-1h-3v2H7v-1H5v-2H4v-4H2v-2H1v-2H0V7h1V6h3v1h1V5h1V3h1z'],
    ['#cf4359','M8 3h4V2h3v1h3v2h2v3h1v2h4V8h1v1h1v3h-1v2h-3v1h-2v3h-2v2h-3v1h-1v-1h-5v2H7v-1H6v-2H5v-4H3v-2H2v-2H1V8h1V7h1v1h3V6h1V4h1z'],
    ['#ff7160','M8 3h4V2h3v1h3v2h2v3h1v2h4V8h1v1h1v2h-2v1h-3v2h-3v2h-2v2h-3v-1h-4v2H8v1H6v-1H5v-4H3v-2H2v-2H1V8h1V7h1v1h3V6h1V4h1z'],
    ['#ff9b77','M8 3h4V2h3v1h2v1h-6v1H9v1H8v2H6V6h1V4h1zM1 8h2v2h1v2H2v-1H1zM6 14h2v1H6zM7 16h2v2H7zM23 10h2v1h-2z'],
    ['#fff6ce','M8 4h2v1H8zM7 5h1v2H7zM11 3h2v1h-2zM2 8h1v1H2zM25 8h1v1h-1z'],
    ['#e75358','M16 5h2v1h-2zM6 10h1v1H6zM4 12h2v1H4zM9 7h1v1H9z'],
    [ink,'M11 9h2v4h-2zM18 8h2v4h-2zM14 13h4v2h-1v1h-2v-1h-1z'],
    ['#fff','M11 9h1v1h-1zM18 8h1v1h-1zM15 13h2v1h-2z'],
    ['#ffac9d','M9 13h2v1H9zM19 12h2v1h-2z'],
    ['#ff97b2','M15 15h2v1h-2z'],
    [ink,'M14 22h3v1h-3zM13 21h1v1h-1zM17 21h1v1h-1z'],
    ['#cf4359','M14 21h3v1h-3z']
  ],'ig-bob');
  const microbe = art(408,19,4.3,[
    [ink,'M10 0h4v3h-1v2h3V4h1V2h3v1h1v3h-3v2h2v2h2V9h2v4h-2v-1h-2v3h-2v2h2v1h1v3h-3v-2h-2v-1h-3v2h1v3h-4v-3h1v-2H8v-1H6v2H5v2H2v-3h1v-1h2v-2H4v-3H2v1H0V9h2v1h2V8h2V6H3V3h1V2h3v2h1v1h3V3h-1z'],
    ['#65be50','M11 1h2v1h-2zM4 3h2v2H4zM18 3h2v2h-2zM8 6h8v1h1v2h2v5h-2v2h-2v1H9v-1H6v-2H5V9h2V7h1zM11 21h2v1h-2zM3 19h1v1H3zM19 19h1v1h-1z'],
    ['#c2f554','M8 6h8v1h1v2h1v3h-1v2h-2v1H8v-1H6v-1H5V9h2V7h1zM18 3h1v1h-1zM4 3h1v1H4z'],
    ['#f7ffab','M8 7h2v1H8zM7 8h1v1H7zM11 6h2v1h-2z'],
    ['#8dd04e','M15 8h1v1h-1zM16 11h1v2h-1zM13 14h1v1h-1z'],
    [ink,'M6 9h2v1h1v3H7v-3H6zM12 10h1V9h2v1h-1v3h-2zM9 14h3v1H9z'],
    ['#fa9271','M6 13h2v1H6zM14 13h2v1h-2z'],
    ['#c2f554','M0.6 10.4h1.2v1.2H.6zM22.2 10.4h1.2v1.2h-1.2z']
  ],'ig-bob ig-lag');
  const antibody = art(35,204,3.6,[
    [ink,'M0 4h3v1h3v1h2v1h2V3h1V0h5v5h-1v5h-1v2h1v2h1v2h1v3h-2v1h-3v-2h-1v-2h-1v-2H8v-2H6v-1H4v-1H1V9H0z'],
    ['#8265dc','M1 5h2v1h3v1h2v1h3V3h1V1h3v4h-1v5h-1v2h1v2h1v2h1v2h-3v-1h-1v-2h-1v-2H9v-2H6v-1H4V9H2V8H1z'],
    ['#bcaaff','M1 5h2v1h3v1h2v1h3V3h1V1h2v4h-1v4h-1v2h-2v-1H8V9H6V8H4V7H1zM12 12h1v2h1v2h1v1h-1v-1h-1v-2h-1z'],
    ['#ffcf42','M1 5h2v3H1zM12 1h3v2h-3z'],
    ['#fff','M4 6h2v1H4zM11 4h1v3h-1z']
  ],'ig-drift');
  const spark = (x,y,k,color) => art(x,y,k,[[color,'M3 0h1v2h1v1h2v1H5v1H4v2H3V5H2V4H0V3h2V2h1z']],'ig-spark');
  const accents = [
    spark(168,20,3.1,'#efab12'),spark(17,143,2.7,'#2eac93'),spark(467,8,1.7,'#a48aff'),
    spark(436,224,4.3,'#f45e4f'),spark(403,252,2.3,'#5d4bc1'),spark(106,262,2.8,'#ebaa1b'),
    path('#0e967a','M141 66h7v7h-7zM245 14h5v5h-5zM488 137h7v7h-7zM465 261h6v6h-6zM31 196h5v5h-5z'),
    path('#b097ef','M7 26h5v5H7zM211 45h6v6h-6zM90 203h6v6h-6zM347 265h6v6h-6z'),
    path('#f45e4f','M378 16h6v6h-6zM218 295h6v6h-6zM481 194h6v6h-6z')
  ].join('');

  // Chamfered acrylic rim and translucent ribs, projected along the two axes of the plate.
  const top = 'M50 116V106L61 102L346 22L360 22L473 159V169L463 173L179 253H164Z';
  const rim = `<path d="${top}" stroke="${ink}" stroke-width="3.6" stroke-linejoin="round"/>`;
  const ribs = (n,dx,dy,x,y,side) => Array.from({length:n}, (_,i)=>
    `<g transform="translate(${x+dx*i} ${y+dy*i}) skewY(${side?50:-15.64})">
       <path fill="${side?'#348577':'#6bc7b4'}" d="M0 0h${dx-4}v20H0z"/>
       <path fill="${side?'#97edcd':'#d7fff0'}" d="M0 0h3v20H0z"/>
     </g>`).join('');
  const tray = `
    <g stroke-linejoin="round">
      <path fill="#d9e6d4" transform="translate(2 46)" d="${top}"/>
      <g fill="#397c6d" transform="translate(0 33)">${rim}</g>
      <g fill="#a7efd5" transform="translate(0 26)">${rim}</g>
      <path fill="#58ad9c" d="M50 108l114 136v34L50 142z"/>
      <path fill="#a7efd5" d="M164 238l309-78v35l-294 84h-15z"/>
      <path fill="#e4fff1" d="M164 245h15v34h-15z"/>
      ${ribs(8,14,17,54,126,true)}${ribs(12,24,-6.74,181,258,false)}
      <path fill="none" stroke="${ink}" stroke-width="3.6" d="M50 106v43l114 137h15l284-80 10-4v-43M50 142l114 137h15l284-80 10-4"/>
      <path fill="#428f86" d="M53 118l111 137h15l292-83v6l-292 84h-15L53 128z"/>
      <g fill="#9ddfce" transform="translate(0 7)">${rim}</g>
      <g fill="#d8f5e7">${rim}</g>
      <path fill="none" stroke="#fff" stroke-width="3" d="M59 109L345 28h12l111 134"/>
      <path fill="none" stroke="#abe7d1" stroke-width="3" d="M54 114l112 134h12l286-80"/>
    </g>`;
  const defs = `<defs>
      <g id="${prefix}well">
        <ellipse cy="1.8" rx="11.7" ry="7.3" fill="#fff"/>
        <ellipse rx="11.3" ry="7.1" fill="#609e97"/>
        <ellipse cy="1.15" rx="10.2" ry="5.3" fill="#a0d9cb"/>
        <ellipse cy="2.2" rx="9" ry="4" fill="#bdeade"/>
        <path fill="#f3fff9" d="M-7 1h3v2h-3z"/>
      </g>
    </defs>`;
  const mapped = new Map(games.map((g,i)=>[order[i],i]));
  let wells='', players='';
  for(let i=0; i<96; i++) {
    const c=i%12, r=Math.floor(i/12), x=74.5+c*25+r*14, y=118-c*7+r*17;
    wells+=use('well',x,y);
    if (!mapped.has(i)) continue;
    const index=mapped.get(i), game=games[index];
    const [base,dark,light]=colors[game.tipo] || colors.acao;
    players+=`<g transform="translate(${x} ${y})" class="ig-play" role="button" data-index="${index}" tabindex="0">
        <title></title>
        <ellipse rx="12" ry="7.6" fill="${ink}"/>
        <ellipse rx="15" ry="10" fill="transparent" class="ig-focus"/>
        <ellipse cy="-3" rx="${games.length<=16 ? 20 : 12}" ry="${games.length<=16 ? 20 : 11}" fill="transparent"/>
        <g class="ig-cell">
          ${path(ink,'M-6-13H6v2h3v3h2V1H9v2H6v2H-6V3H-9V1h-2v-9h2v-3h3z')}
          ${path(dark,'M-5-11H5v2h2v2h2v7H7v2H5v1H-5V2H-7V0h-2v-7h2v-2h2z')}
          ${path(base,'M-5-11H5v2h2v2h1v5H6v2H-6v-1H-9v-6h2v-2h2z')}
          ${path(light,'M-5-10h6v2h-6zM-7-8h2v2h-2z')}
          ${path(ink,index%5===1?'M-5-5h4v2h-4zM3-6h2.6v4H3z':'M-4-6h2.6v4H-4zM3-6h2.6v4H3z')}
          ${index%4===0?path('#fff','M7-17h2v3h3v2H9v3H7v-3H4v-2h3z'):''}
        </g>
      </g>`;
  }
  element.innerHTML=`<svg viewBox="0 0 520 316" xmlns="http://www.w3.org/2000/svg" class="ig-plate" role="group" aria-label="${lang==='en'?'Pick a cell to explore a game':'Escolha uma célula para conhecer um jogo'}">
    <style>
      .ig-plate{width:100%;height:auto;display:block;overflow:visible}
      .ig-plate .ig-play{cursor:pointer;outline:none;touch-action:manipulation}
      .ig-plate .ig-cell{transition:transform .18s ease-out}
      .ig-plate .ig-play:is(:hover,:focus-visible) .ig-cell{transform:translateY(-6px)}
      .ig-plate .ig-play:focus-visible .ig-focus{stroke:${ink};stroke-width:2.4;fill:#ffdd5d}
      @media (prefers-reduced-motion:no-preference) {
        .ig-plate .ig-bob{animation:igFloat 3.6s ease-in-out infinite}
        .ig-plate .ig-lag{animation-delay:-1.6s;animation-duration:3s}
        .ig-plate .ig-drift{animation:igFloat 4.3s ease-in-out infinite}
        .ig-plate .ig-spark{animation:igTwinkle 2.7s ease-in-out infinite}
        @keyframes igFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-1.5px)}}
        @keyframes igTwinkle{0%,100%{opacity:.72}45%{opacity:1}}
      }
      @media (prefers-reduced-motion:reduce){.ig-plate .ig-cell{transition:none}}
    </style>
    ${defs}${accents}${tray}${wells}${players}${phagocyte}${microbe}${antibody}
  </svg>`;
  element.querySelectorAll('.ig-play').forEach(button=>{
    const game=games[Number(button.dataset.index)];
    const name=(game[lang] || game.pt).nome;
    button.setAttribute('aria-label',name);
    button.querySelector('title').textContent=name;
    button.addEventListener('click',()=>onSelect(game.id));
    button.addEventListener('keydown',e=>{
      if(e.key==='Enter' || e.key===' ') {
        e.preventDefault();
        if(!e.repeat) onSelect(game.id);
      }
    });
  });
}
