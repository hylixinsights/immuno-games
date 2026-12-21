/* Lúmina — jogo estático, sem bibliotecas ou serviços externos. */
(() => {
'use strict';
const igEnglish = new URLSearchParams(location.search).get('lang') === 'en';
const L10n = (pt, en) => igEnglish ? en : pt;
document.documentElement.lang = L10n('pt-BR', 'en');

if (igEnglish) {
  const text = {
  "Lúmina · Missões de luz | immuno.games": "Lúmina · Missions of Light | immuno.games",
  "Missões": "Missions",
  "Caderno de descobertas": "Discovery notebook",
  "UM JOGO DE OPTOGENÉTICA": "AN OPTOGENETICS GAME",
  "LÚMINA / MISSÕES DE LUZ": "LÚMINA / MISSIONS OF LIGHT",
  "Pequenas luzes.": "Little lights.",
  "Grandes descobertas.": "Big discoveries.",
  "Uma célula. Um pulso de luz. Um mundo de possibilidades. Entre no laboratório e descubra a optogenética jogando.": "One cell. A pulse of light. A world of possibilities. Step into the lab and explore optogenetics through play.",
  "Começar a explorar": "Start exploring",
  "6 missões curtas": "6 short missions",
  "Mouse, toque ou teclado": "Mouse, touch or keyboard",
  "A ciência acontece quando você experimenta.": "Science starts with an experiment.",
  "LABORATÓRIO VIVO": "LIVING LAB",
  "Conheça Nema, Pulsar e Sinapse.": "Meet Nema, Pulsar and Synapse.",
  "SEU MAPA DE EXPLORAÇÃO": "YOUR EXPLORATION MAP",
  "Onde vamos acender a luz?": "Where will you shine the light?",
  "Modo tranquilo": "Relaxed mode",
  "Sem limite de tempo ou de colisões": "Unlimited time and collisions",
  "A luz não faz tudo sozinha.": "It takes more than light.",
  "A resposta depende da proteína, da célula e do circuito. Cada missão revela uma parte dessa história.": "The response depends on the protein, the cell and the circuit. Each mission reveals part of the story.",
  "Explorar a ciência ↗": "Explore the science ↗",
  "SEU CADERNO DE LABORATÓRIO": "YOUR LAB NOTEBOOK",
  "Experimente.": "Experiment.",
  "Depois, conecte as ideias.": "Then connect the dots.",
  "A ciência fica disponível desde o início. Complete missões para carimbar suas descobertas.": "Read the science from the start. Complete missions to stamp your discoveries.",
  "Gene → proteína → luz → atividade celular → efeito no circuito": "Gene → protein → light → cell activity → effect on the circuit",
  "A optogenética combina a expressão de proteínas sensíveis à luz com iluminação de células selecionadas. ChR2 é um canal de cátions: sua ativação costuma favorecer a despolarização. NpHR é uma bomba de cloreto que pode reduzir a excitabilidade. A resposta depende das condições experimentais.": "Optogenetics uses light to influence selected cells that express light-sensitive proteins. ChR2 is a cation channel that usually promotes depolarization when activated. NpHR is a chloride pump that can reduce excitability. The response depends on the experimental conditions.",
  "Um modelo para aprender": "A model for learning",
  "Personagens, cores dos organismos, coleta de itens, energia, tempos e pontuações são recursos de jogo. As curvas guiadas e as imagens da retina são simplificações, não simulações quantitativas. Uma célula excitada pode inibir outras: o efeito celular não é igual ao efeito no comportamento. As aplicações cardíacas e motoras apresentadas vêm de pesquisa experimental; a missão de visão se inspira em um estudo clínico específico, não em uma promessa de recuperação completa.": "The characters, colors, collectibles, energy, timing and scores are part of the game. The guided turns and retinal images simplify the science. An excited cell can inhibit other cells, so the effect on a single cell may differ from the effect on behavior. The heart and movement missions draw on experimental research. The vision mission draws on one clinical study. It makes no promise of full recovery.",
  "Concepção dos jogos originais:": "Original game concept by",
  ". Esta versão combina e amplia suas mecânicas, com arte de personagens gerada por IA.": ". This version expands on the original mechanics and uses AI-generated character art.",
  "Voltar às missões ↗": "Back to missions ↗",
  "← Missões": "← Missions",
  "Som desligado": "Sound off",
  "Pausar": "Pause",
  "COLETAS": "ITEMS",
  "TEMPO": "TIME",
  "CHANCES": "LIVES",
  "AO VIVO": "LIVE",
  "CH​​R2 / LUZ AZUL": "ChR2 / BLUE LIGHT",
  "Vamos experimentar ↗": "Let’s experiment ↗",
  "Repetir missão": "Replay mission",
  "Reserva de luz": "Light supply",
  "SUA MISSÃO": "YOUR MISSION",
  "Como jogar": "How to play",
  "O QUE ESTÁ ACONTECENDO?": "WHAT’S HAPPENING?",
  "↻ Recomeçar missão": "↻ Restart mission",
  "· Ciência em pequenas doses de luz.": "· Science in small doses of light.",
  "Concepção original: Helder Nakaya · immuno.games": "Original concept by Helder Nakaya · immuno.games",
  "Navegação principal": "Main navigation",
  "Ativar sons": "Enable sounds",
  "Área interativa da missão. As instruções e controles estão abaixo.": "Interactive mission area. Instructions and controls are below.",
  "Personagens de um laboratório em miniatura: um verme verde em uma placa, um coração coral e um neurônio lilás, iluminados por um pequeno projetor.": "A tiny projector illuminates a green worm in a dish, a coral heart and a lilac neuron in a miniature lab.",
  "Lúmina: seis missões para descobrir como a luz pode mudar a atividade de células. Uma aventura de optogenética.": "Find out how light changes cell activity in six optogenetics missions."
};
  const nodes = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (nodes.nextNode()) {
    const node = nodes.currentNode;
    if (node.parentElement.matches('script,style')) continue;
    const key = node.data.trim();
    if (Object.hasOwn(text,key)) node.data = node.data.replace(key,text[key]);
  }
  for (const el of document.querySelectorAll('[alt],[aria-label],[title],meta[content]')) {
    for (const attr of ['alt','aria-label','title','content']) {
      const key = el.getAttribute(attr);
      if (Object.hasOwn(text,key)) el.setAttribute(attr,text[key]);
    }
  }
  if (text[document.title]) document.title = text[document.title];
}
const $ = id => document.getElementById(id);
const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const angleDiff = a => Math.atan2(Math.sin(a), Math.cos(a));
const COLORS = { mint:'#b8e9be', gold:'#f6ca75', blue:'#87d8f7', coral:'#eaa391', purple:'#c5b5f0' };
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const SOURCES = {
  worm:['Stirman et al. · Nature Methods, 2011','https://pubmed.ncbi.nlm.nih.gov/21240278/'],
  heart:['Bruegmann et al. · Nature Methods, 2010','https://pubmed.ncbi.nlm.nih.gov/20881965/'],
  brain:['Kravitz et al. · Nature, 2010','https://www.nature.com/articles/nature09159'],
  retina:['Sahel et al. · Nature Medicine, 2021','https://www.nature.com/articles/s41591-021-01351-4'],
  lab:['Zhang et al. · Nature, 2007','https://pubmed.ncbi.nlm.nih.gov/17410168/']
};
const MISSIONS = [
  {id:'primeira-luz', type:'worm', world:L10n('01 / COMPORTAMENTO', "01 / BEHAVIOR"), tag:L10n('Placa de Petri', "Petri dish"), name:L10n('Uma luz, muitas curvas', "One light, many turns"), short:L10n('Ajude Nema a encontrar três colônias.', "Help Nema find three colonies."), title:L10n('Encontre o caminho.', "Find your way."), goal:3, time:85,
    description:L10n('Nema está explorando a placa. Use a luz para mudar sua direção e recolha as três colônias douradas.', "Nema is exploring the dish. Steer with light and collect the three golden colonies."),
    instructions:[L10n('Segure e arraste na direção desejada. Nema faz a curva aos poucos.', "Hold and drag in the direction you want to go. Nema turns gradually."),L10n('Solte para seguir reto e recuperar a reserva de luz.', "Release to go straight and recharge your light."),L10n('Teclado: ← e → ou A/D. Os botões abaixo também fazem curvas.', "Use ← and → or A/D on your keyboard. You can also turn with the buttons below.")],
    live:L10n('O projetor acompanha células-alvo com ChR2. A luz muda sua atividade; o movimento é a resposta do circuito.', "The projector tracks target cells that express ChR2. Light changes their activity, and the circuit responds with movement."),
    model:L10n('O direcionamento pelo cursor é uma adaptação de jogo. C. elegans não segue uma lanterna; seus olhos e sua expressão aqui são ficcionais.', "Steering with the cursor is a game mechanic. C. elegans does not follow a flashlight. We gave Nema eyes and facial expressions for the game."),
    discovery:L10n('Da luz ao movimento', "From light to movement"),
    science:L10n('Em C. elegans, sistemas de rastreamento permitem iluminar regiões selecionadas enquanto o animal se move. Neurônios ou músculos que expressam opsinas podem ter sua atividade modificada. A resposta depende da população estimulada.', "Tracking systems can illuminate specific areas of a moving C. elegans worm. Light can change the activity of neurons or muscles that express opsins. The response depends on which cells receive the light."),
    lesson:L10n('No jogo, o projetor acompanha Nema automaticamente. Na pesquisa, acertar o alvo e medir a resposta são partes do experimento.', "Here the projector follows Nema automatically. In the lab, hitting the target and measuring the response are both part of the experiment."), source:'worm',
    question:L10n('Por que a luz muda o movimento nesta missão?', "Why does light change how the worm moves in this mission?"), answers:[L10n('Porque o verme gosta de luz azul.', "The worm likes blue light."),L10n('Porque células selecionadas expressam uma proteína sensível à luz.', "Selected cells express a light-sensitive protein."),L10n('Porque a luz empurra o corpo.', "Light pushes the body forward.")], correct:1,
    explanation:L10n('A opsina converte a iluminação em uma mudança celular. O circuito transforma essa mudança em comportamento.', "An opsin turns light into a change in cell activity. The circuit turns that change into behavior.")},
  {id:'dose-certa', type:'worm', world:L10n('02 / PRECISÃO', "02 / PRECISION"), tag:L10n('Placa de Petri', "Petri dish"), name:L10n('A dose certa', "Just enough light"), short:L10n('Faça curvas entre obstáculos e economize luz.', "Steer around obstacles and save light."), title:L10n('Pequenos pulsos. Bom caminho.', "Short pulses help you steer."), goal:4, time:100,
    description:L10n('Contorne as ilhas corais e colete quatro colônias. Planeje a curva, use a luz e aproveite os trechos retos.', "Navigate around the coral islands and collect four colonies. Plan each turn, use your light and recharge on straight stretches."),
    instructions:[L10n('Ilumine na direção da próxima colônia.', "Point the light toward the next colony."),L10n('Evite as ilhas marcadas com ×. A borda da placa não tira chances.', "Avoid islands marked ×. Touching the edge of the dish costs no lives."),L10n('Solte a luz quando estiver alinhado. Reserva vazia precisa se recuperar.', "Release when you’re on course. An empty light supply takes time to recharge.")],
    live:L10n('O lugar e o momento do estímulo importam. A precisão temporal permite relacionar uma intervenção à resposta observada.', "Where and when you stimulate cells matters. Precise timing helps connect an intervention to the response you observe."),
    model:L10n('As ilhas, a reserva recarregável e os limites de tempo são desafios lúdicos, não parâmetros experimentais.', "The islands, rechargeable light and time limits are part of the game. They have no experimental equivalents."),
    discovery:L10n('Onde, quando e por quanto tempo', "Where, when and for how long"),
    science:L10n('A iluminação direcionada permite comparar respostas em regiões diferentes de um mesmo animal. A interpretação depende tanto da expressão da opsina quanto do local e do tempo da estimulação.', "Targeted light lets researchers compare responses in different parts of the same animal. Interpreting the results requires knowing where the opsin is expressed and where and when the light was delivered."),
    lesson:L10n('Uma intervenção localizada ajuda a testar a participação de células específicas. Ela não explica, sozinha, todo o comportamento.', "A local intervention can help test the role of specific cells. Understanding the whole behavior takes more evidence."), source:'worm',
    question:L10n('O que importa além de acender a luz?', "What else matters when you turn on the light?"), answers:[L10n('Apenas deixar tudo mais brilhante.', "Just making everything brighter."),L10n('Usar qualquer cor por bastante tempo.', "Using any color for long enough."),L10n('Escolher as células, o local e o momento do estímulo.', "Choosing which cells to stimulate, where and when.")],correct:2,
    explanation:L10n('Especificidade genética, espacial e temporal trabalham juntas.', "Genetic targeting, location and timing all work together.")},
  {id:'pulso',type:'heart',world:L10n('03 / RITMO CARDÍACO', "03 / HEART RHYTHM"),tag:L10n('Coração', "Heart"),name:L10n('No ritmo da luz', "Beat by beat"),short:L10n('Dê a Pulsar oito batimentos bem sincronizados.', "Give Pulsar eight well-timed beats."),title:L10n('Encontre o ritmo de Pulsar.', "Find Pulsar’s rhythm."),goal:8,time:60,
    description:L10n('Células cardíacas com ChR2 respondem a pulsos. Toque quando o marcador passar pela faixa verde do compasso.', "Heart cells expressing ChR2 respond to pulses of light. Tap when the marker crosses the green band."),
    instructions:[L10n('Espere o marcador chegar à faixa verde.', "Wait for the marker to reach the green band."),L10n('Toque no coração ou em “Dar um pulso”. Teclado: Espaço.', "Tap the heart or the pulse button. On a keyboard, press Space."),L10n('Solte entre os pulsos. Tocar muitas vezes não acelera a recuperação do tecido.', "Release between pulses. Repeated taps won’t speed up tissue recovery.")],
    live:L10n('Um pulso pode iniciar uma onda elétrica no tecido cardíaco. Depois de responder, as células precisam se recuperar.', "A pulse can start an electrical wave in heart tissue. After responding, the cells need time to recover."),
    model:L10n('O compasso é uma ajuda musical. A frequência, a janela de acerto e a recuperação foram adaptadas para jogar; não representam um protocolo clínico.', "The beat helps you keep time. The frequency, timing window and recovery period are tuned for play and have no clinical use."),
    discovery:L10n('Um marca-passo de luz', "A pacemaker powered by light"),
    science:L10n('Experimentos com músculo cardíaco expressando ChR2 mostraram que a luz pode controlar atividade elétrica e contração. A propagação do sinal pelo tecido permite que uma estimulação local desencadeie uma resposta mais ampla.', "In experiments with heart muscle expressing ChR2, light could control electrical activity and contraction. As the signal travels through the tissue, a local stimulus can trigger a wider response."),
    lesson:L10n('Após a excitação, existe um período de recuperação. Estímulos próximos demais podem não gerar uma nova resposta.', "After excitation, cells need time to recover. A second stimulus too soon may fail to trigger another response."), source:'heart',
    question:L10n('Por que muitos toques rápidos podem falhar?', "Why might rapid taps fail?"),answers:[L10n('Porque o tecido ainda está se recuperando.', "The tissue is still recovering."),L10n('Porque ChR2 só responde à luz âmbar.', "ChR2 only responds to amber light."),L10n('Porque cada pulso remove a opsina.', "Each pulse removes the opsin.")],correct:0,
    explanation:L10n('A resposta depende do estado elétrico do tecido, além da luz e da proteína.', "The response depends on the tissue’s electrical state as well as the light and the protein.")},
  {id:'circuito',type:'brain',world:L10n('04 / CIRCUITOS MOTORES', "04 / MOTOR CIRCUITS"),tag:L10n('Cérebro', "Brain"),name:L10n('Dois lados, uma decisão', "Two sides, one decision"),short:L10n('Guie o explorador ativando um lado do circuito.', "Guide the explorer by activating one side of the circuit."),title:L10n('Uma curva começa no circuito.', "A turn starts in the circuit."),goal:4,time:100,
    description:L10n('Guie o camundongo até os quatro pontos de exploração. Nesta representação da via direta, iluminar um lado favorece a curva para o lado oposto.', "Guide the mouse to all four targets. In this model of the direct pathway, lighting up one side encourages a turn to the opposite side."),
    instructions:[L10n('Use os botões abaixo para escolher a curva.', "Choose a turn with the buttons below."),L10n('← estimula o lado direito; → estimula o esquerdo. Segure para continuar virando.', "← stimulates the right side and → the left. Hold to keep turning."),L10n('Solte para seguir reto. No tabuleiro, arrastar escolhe a curva automaticamente.', "Release to go straight. Drag on the board to choose turns automatically.")],
    live:L10n('ChR2 está em uma população da via direta do estriado. A luz chega ao alvo por uma fibra óptica representada no painel.', "A group of cells in the direct pathway of the striatum expresses ChR2. An optical fiber shown on the board delivers light to the target."),
    model:L10n('É uma simplificação de um circuito específico. “Esquerda → direita” não é uma regra para qualquer neurônio ou comportamento.', "This model simplifies one specific circuit. Stimulating the left side does not always cause a right turn in other circuits."),
    discovery:L10n('Ativar uma célula, mudar uma rede', "Activate a cell, change a network"),
    science:L10n('Em camundongos, a ativação optogenética de populações da via direta e da via indireta do estriado produziu efeitos distintos no movimento. A estimulação unilateral também permitiu investigar assimetrias motoras.', "In mice, optogenetic activation of cells in the direct and indirect pathways of the striatum had different effects on movement. Stimulating just one side also let researchers study motor asymmetry."),
    lesson:L10n('O resultado depende de quais células recebem a opsina e de suas conexões. A mesma proteína pode produzir efeitos comportamentais diferentes em circuitos diferentes.', "The outcome depends on which cells express the opsin and how they connect. The same protein can change behavior in different ways across circuits."), source:'brain',
    question:L10n('A mesma opsina sempre produz o mesmo comportamento?', "Does the same opsin always produce the same behavior?"),answers:[L10n('Sim: luz azul sempre aumenta o movimento.', "Yes, blue light always increases movement."),L10n('Não: o efeito depende da população e das conexões.', "No, it depends on the cells and their connections."),L10n('Sim: a cor escolhe sozinha o comportamento.', "Yes, color alone determines behavior.")],correct:1,
    explanation:L10n('A luz atua na célula que expressa a opsina; o comportamento emerge da rede.', "Light acts on the cell expressing the opsin. Behavior emerges from the network.")},
  {id:'visao',type:'retina',world:L10n('05 / VISÃO', "05 / VISION"),tag:'Retina',name:L10n('Desenhar com luz', "Drawing with light"),short:L10n('Explore sinais luminosos e reconheça três formas.', "Explore light signals and recognize three shapes."),title:L10n('Transforme luz em informação.', "Turn light into information."),goal:3,time:100,
    description:L10n('Um padrão foi projetado sobre uma retina simplificada com ChrimsonR. Varra a grade com luz âmbar e identifique a forma.', "A pattern falls on a simplified retina expressing ChrimsonR. Scan the grid with amber light and identify the shape."),
    instructions:[L10n('Segure e arraste sobre a grade para revelar os sinais.', "Hold and drag over the grid to reveal signals."),L10n('Depois de explorar, escolha a forma nos botões abaixo. São três rodadas.', "Once you’ve explored, choose a shape below. There are three rounds."),L10n('Teclado: setas movem o foco; segure Espaço para iluminar.', "Use the arrow keys to move the focus and hold Space to shine light.")],
    live:L10n('Aqui, ChrimsonR responde à estimulação âmbar e favorece a ativação. Isso mostra por que “âmbar sempre inibe” está errado.', "Here, amber light activates ChrimsonR and promotes cell activation. Amber light can have different effects with different opsins."),
    model:L10n('Os desenhos são uma metáfora de codificação visual. O estudo de referência relatou recuperação parcial em um participante usando óculos especiais; não visão normal.', "The drawings illustrate visual coding. The reference study reported partial recovery of visual function in one participant wearing special goggles. Vision remained limited."),
    discovery:L10n('Novas entradas para o sistema visual', "New inputs for the visual system"),
    science:L10n('Um estudo de 2021 descreveu recuperação parcial de função visual em um participante após expressão de ChrimsonR em células da retina, combinada a óculos que projetavam estímulos luminosos. Houve treinamento e avaliação da percepção de objetos.', "A 2021 study reported partial recovery of visual function in one participant. Retinal cells expressed ChrimsonR and special goggles projected light stimuli. The participant trained and took tests of object perception."),
    lesson:L10n('A missão transforma sinais em formas para ensinar o princípio. Os pixels, as cores e o reconhecimento imediato não reproduzem a experiência clínica.', "This mission turns signals into shapes to illustrate the principle. The pixels, colors and instant recognition simplify the clinical experience."), source:'retina',
    question:L10n('O que esta missão ensina sobre a luz âmbar?', "What does this mission teach us about amber light?"),answers:[L10n('Ela sempre silencia qualquer célula.', "It always silences every cell."),L10n('Ela restaura qualquer visão sem treinamento.', "It restores all vision without training."),L10n('Seu efeito depende da opsina: aqui, ChrimsonR favorece a ativação.', "Its effect depends on the opsin. Here, ChrimsonR promotes activation.")],correct:2,
    explanation:L10n('Comprimento de onda e proteína precisam ser considerados juntos. A cor não determina sozinha a resposta.', "Wavelength and protein matter together. Color alone cannot predict the response.")},
  {id:'controle',type:'lab',world:L10n('06 / MÉTODO CIENTÍFICO', "06 / SCIENTIFIC METHOD"),tag:L10n('Laboratório', "Laboratory"),name:L10n('A prova está no controle', "The key is the control"),short:L10n('Compare três condições e descubra o papel da opsina.', "Compare three conditions to discover what the opsin does."),title:L10n('Faça a comparação que importa.', "Choose the right comparison."),goal:3,time:120,
    description:L10n('Registre três condições: ChR2 + azul, sem opsina + azul e NpHR + âmbar. Selecione a amostra, escolha a luz e segure para medir.', "Record three conditions — ChR2 + blue, no opsin + blue and NpHR + amber. Select a sample, choose the light and hold to measure."),
    instructions:[L10n('Escolha a amostra e a cor nos botões abaixo.', "Use the buttons below to choose a sample and a color."),L10n('Segure “Iluminar” por um segundo para registrar a condição.', "Hold “Illuminate” for one second to record the condition."),L10n('Compare o traçado antes e durante a luz. Registre as três condições pedidas.', "Compare the trace before and during illumination. Record all three conditions.")],
    live:L10n('Comparamos a mudança em relação à atividade basal. O controle sem opsina não apresenta a resposta direta mediada por ela.', "We compare activity with the baseline. The control without an opsin shows no direct opsin-mediated response."),
    model:L10n('Os traçados e a separação das cores são idealizados. Espectros reais se sobrepõem; intensidade, expressão e outros efeitos da luz também importam.', "The traces and colors are idealized. Real spectra overlap. Intensity, expression levels and other effects of light also matter."),
    discovery:L10n('Ativar, inibir, comparar', "Activate, inhibit, compare"),
    science:L10n('ChR2 e NpHR permitem intervenções com efeitos celulares diferentes: um canal de cátions pode favorecer a excitação, enquanto uma bomba de cloreto pode favorecer a inibição. Controles ajudam a avaliar se a resposta está ligada à manipulação.', "ChR2 and NpHR can affect cells in different ways. A cation channel can promote excitation, while a chloride pump can promote inhibition. Controls help test whether the intervention explains the response."),
    lesson:L10n('“Sem resposta direta pela opsina” não significa que a luz jamais tenha outros efeitos. Um controle isolado não exclui toda explicação alternativa.', "Light can have other effects even when there is no direct opsin-mediated response. One control cannot rule out every alternative explanation."), source:'lab',
    question:L10n('Por que iluminar uma amostra sem a opsina?', "Why shine light on a sample without the opsin?"),answers:[L10n('Para ajudar a separar o efeito da opsina de outros efeitos.', "To help separate the effect of the opsin from other effects."),L10n('Para provar que a luz nunca aquece tecidos.', "To prove that light never heats tissue."),L10n('Para criar uma opsina nova durante o teste.', "To create a new opsin during the test.")],correct:0,
    explanation:L10n('Comparar condições é parte da evidência. Outros controles podem ser necessários.', "Comparisons provide evidence. You may need additional controls.")}
];
const STORAGE = 'lumina-progress-v1';
let saved = {stars:{}, practice:false};
try {const raw=JSON.parse(localStorage.getItem(STORAGE)); if(raw && typeof raw==='object') {saved.practice=raw.practice===true; for(const m of MISSIONS) {const n=raw.stars?.[m.id]; if(Number.isInteger(n)&&n>=1&&n<=3)saved.stars[m.id]=n;}}} catch {}
const save = () => {try {localStorage.setItem(STORAGE,JSON.stringify(saved));}catch {}};
const canvas=$('board'), ctx=canvas.getContext('2d');
const heartImage=new Image(); heartImage.src='assets/coracao.webp';
let screen='home', g=null, last=0, hudTime=0, sound=false, audioContext=null;
const input={down:false, x:450, y:230, left:false, right:false, up:false, bottom:false, light:false, pointerId:null, control:null};
const particles=[];
const starsHTML = n => `<span class="stars" aria-label="${n}${L10n(" de 3 estrelas\">", " out of 3 stars\">")}${'★'.repeat(n)}${'☆'.repeat(3-n)}</span>`;
function svgArt(type){
  const wrap=body=>`<svg viewBox="0 0 360 132" aria-hidden="true">${body}</svg>`;
  if(type==='brain')return wrap('<g fill="none" stroke="#ac99c2" stroke-width="2"><path d="m112 30 21 29-15 26-42 17m57-43 35 18 47-29 35-22m-35 22 32 36 40 18M168 77l-8 42m55-71-8-28"/></g><circle cx="165" cy="73" r="25" fill="#c5b5df"/><circle cx="157" cy="69" r="3" fill="#254443"/><circle cx="174" cy="69" r="3" fill="#254443"/><path d="M159 80q7 7 14 0" fill="none" stroke="#254443" stroke-width="2"/><g fill="#fff7dc" stroke="#d1b277" stroke-width="2"><circle cx="112" cy="30" r="5"/><circle cx="76" cy="102" r="5"/><circle cx="250" cy="26" r="5"/><circle cx="287" cy="102" r="5"/></g>');
  if(type==='retina')return wrap('<ellipse cx="180" cy="68" rx="78" ry="42" fill="#f8f4e6" stroke="#cbbd93" stroke-width="2"/><circle cx="180" cy="68" r="32" fill="#a7bd9d"/><circle cx="180" cy="68" r="19" fill="#284e47"/><circle cx="188" cy="59" r="7" fill="#f7e9bd"/><path d="m71 35 40 17m-46 18h37m-26 37 35-18" stroke="#d9aa55" stroke-width="3" stroke-linecap="round"/>');
  return wrap('<g fill="#f5f3de" stroke="#a8bba4" stroke-width="2"><rect x="99" y="35" width="42" height="70" rx="21"/><rect x="159" y="35" width="42" height="70" rx="21"/><rect x="219" y="35" width="42" height="70" rx="21"/></g><path d="M108 64h24v21a12 12 0 0 1-24 0z" fill="#9dd6d4"/><path d="M168 70h24v15a12 12 0 0 1-24 0z" fill="#c5ccb5"/><path d="M228 60h24v25a12 12 0 0 1-24 0z" fill="#eaca89"/><g fill="#3b6455" font-family="monospace" font-size="9" text-anchor="middle"><text x="120" y="26">ChR2</text><text x="180" y="26">CTRL</text><text x="240" y="26">NpHR</text></g>');
}
function renderHome(){
  $('practice').checked=saved.practice;
  $('mission-grid').innerHTML=MISSIONS.map((m,i)=>`<button class="mission-card" data-mission="${i}${L10n("\" aria-label=\"Missão ", "\" aria-label=\"Mission ")}${i+1}: ${m.name}"><div class="card-art ${m.type==='worm'?'petri':m.type}"><span class="card-number">0${i+1}</span>${m.type==='worm'?'<img src="assets/laboratorio.webp" alt="" loading="lazy">':m.type==='heart'?'<img src="assets/coracao.webp" alt="" loading="lazy">':svgArt(m.type)}</div><div class="card-body"><div class="card-top"><span>${m.tag}</span>${starsHTML(saved.stars[m.id]||0)}</div><h3>${m.name}</h3><p>${m.short}</p><div class="card-foot"><span>${saved.stars[m.id]?L10n('Explorar novamente', "Explore again"):L10n('Entrar na missão', "Start mission")} · ${m.type==='lab'?'2':'1–2'} min</span><span>↗</span></div></div></button>`).join('');
  $('mission-grid').querySelectorAll('[data-mission]').forEach(b=>b.onclick=()=>openMission(Number(b.dataset.mission)));
  $('discovery-count').textContent=Object.keys(saved.stars).length;
}
function renderNotebook(){
  $('notes').innerHTML=MISSIONS.map((m,i)=>`<article class="note ${saved.stars[m.id]?'complete':''}"><span class="note-badge">${saved.stars[m.id]?L10n('✓ DESCOBERTA REGISTRADA', "✓ DISCOVERY RECORDED"):L10n('○ PRONTA PARA EXPLORAR', "○ READY TO EXPLORE")} / 0${i+1}</span><h2>${m.discovery}</h2><p>${m.science}</p><small>${m.lesson}</small><a href="${SOURCES[m.source][1]}" target="_blank" rel="noopener">${SOURCES[m.source][0]} ↗</a></article>`).join('');
}
function showScreen(next){
  if(g?.mode==='playing')pause(); release(); screen=next;document.body.classList.toggle('in-game',next==='play');
  for(const id of ['home','notebook','play'])$(id).hidden=id!==next;
  $('nav-missions').classList.toggle('active',next==='home');$('nav-notebook').classList.toggle('active',next==='notebook');
  if(next==='home')renderHome();if(next==='notebook')renderNotebook();
  window.scrollTo({top:0,behavior:'instant'});
}
function say(message){$('announcer').textContent=message;}
function note(message,duration=3){if(!g)return;g.message=message;g.messageTime=duration;$('feedback').textContent=message;}
function tone(freq=620,duration=.08){
  if(!sound)return;
  try {audioContext ||= new (window.AudioContext||window.webkitAudioContext)();if(audioContext.state==='suspended')audioContext.resume();const o=audioContext.createOscillator(),a=audioContext.createGain();o.type='sine';o.frequency.value=freq;a.gain.setValueAtTime(.035,audioContext.currentTime);a.gain.exponentialRampToValueAtTime(.001,audioContext.currentTime+duration);o.connect(a);a.connect(audioContext.destination);o.start();o.stop(audioContext.currentTime+duration);}catch{}
}
function burst(x,y,color){if(reducedMotion)return;for(let i=0;i<16;i++){const a=TAU*i/16;particles.push({x,y,vx:Math.cos(a)*75,vy:Math.sin(a)*75,life:.8,color});}}
function release(){Object.assign(input,{down:false,left:false,right:false,up:false,bottom:false,light:false,pointerId:null,control:null});document.querySelectorAll('.holding').forEach(b=>b.classList.remove('holding'));if(g){g.light=false;g.side=0;}}
function openMission(index){
  release(); const m=MISSIONS[index];
  g={index,m,mode:'ready',practice:saved.practice,t:0,left:m.time,hp:3,energy:100,locked:false,light:false,side:0,got:0,used:0,collisions:0,mistakes:0,hit:0,message:'',messageTime:0,x:205,y:350,angle:-.55,body:[],trail:[],pulses:[],beatAt:-10,goodAt:-10,labOpsin:'chr2',color:m.type==='retina'?'amber':'blue',recorded:new Set(),sampleHold:0,trace:[],activity:30,retinaRound:0,retinaSeen:new Set(),retinaCooldown:0,quizDone:false,quizFirst:true,litSince:0};
  particles.length=0;
  if(m.type==='worm'){
    g.food=(index===0?[[420,250],[449,405],[263,195]]:[[223,172],[495,203],[480,439],[232,450]]).map(([x,y])=>({x,y,got:false}));
    g.hazards=index===0?[]:[{x:355,y:254,r:41},{x:373,y:403,r:36}];
    for(let i=0;i<25;i++)g.body.push({x:g.x-Math.cos(g.angle)*i*3.1,y:g.y-Math.sin(g.angle)*i*3.1});
  }
  if(m.type==='brain'){g.x=168;g.y=343;g.angle=-.8;g.food=[[207,193],[490,170],[518,368],[334,418]].map(([x,y])=>({x,y,got:false}));g.hazards=[{x:349,y:263,r:48}];}
  if(m.type==='retina'){g.retinaOrder=[0,1,2].sort(()=>Math.random()-.5);input.x=360;input.y=280;}
  showScreen('play');
  $('world-label').textContent=m.world;$('mission-title').textContent=m.name;$('side-title').textContent=m.title;$('side-copy').textContent=m.description;
  $('instructions').innerHTML='<ol>'+m.instructions.map(x=>`<li>${x}</li>`).join('')+'</ol>';
  $('science-live').textContent=m.live;$('model-note').textContent=m.model;
  $('legend').innerHTML=['worm','brain'].includes(m.type)?L10n('<div><i></i>Ponto dourado: colete</div><div><i class="coral"></i>Ilha ×: desvie</div><div><i class="blue"></i>Brilho azul: estímulo</div>', "<div><i></i>Gold dot · collect</div><div><i class=\"coral\"></i>Island × · avoid</div><div><i class=\"blue\"></i>Blue glow · stimulus</div>"):m.type==='heart'?L10n('<div><i></i>Marcador: momento do pulso</div><div><i class="blue"></i>Onda: resposta ao estímulo</div>', "<div><i></i>Marker · pulse timing</div><div><i class=\"blue\"></i>Wave · tissue response</div>"):m.type==='retina'?L10n('<div><i></i>Âmbar: sinal revelado</div><div><i class="blue"></i>Círculo: foco de iluminação</div>', "<div><i></i>Amber · signal revealed</div><div><i class=\"blue\"></i>Circle · focus of light</div>"):L10n('<div>↑ ChR2 + azul: atividade aumenta</div><div>— Sem opsina + azul: nível basal</div><div>↓ NpHR + âmbar: atividade diminui</div>', "<div>↑ ChR2 + blue increases activity</div><div>— No opsin + blue stays at baseline</div><div>↓ NpHR + amber reduces activity</div>");
  buildControls();
  overlay(L10n('EXPERIMENTO 0', "EXPERIMENT 0")+(index+1),m.title,m.description,L10n('Vamos experimentar ↗', "Let’s experiment ↗"),start);
  $('overlay-secondary').hidden=true;updateHUD();resize();draw();
}
function overlay(label,title,copy,button,action){
  $('overlay-label').textContent=label;$('overlay-title').textContent=title;$('overlay-copy').textContent=copy;
  $('quiz').hidden=true;$('quiz').replaceChildren();$('overlay-action').hidden=false;$('overlay-action').textContent=button;$('overlay-action').onclick=action;
  $('overlay').hidden=false;$('overlay-action').focus({preventScroll:true});say(title);
}
function start(){g.mode='playing';release();$('overlay').hidden=true;canvas.focus({preventScroll:true});note(defaultHint(),4);updateHUD();}
function pause(){if(g?.mode!=='playing')return;g.mode='paused';release();overlay(L10n('PAUSA', "PAUSED"),L10n('Pode respirar.', "Take a breath."),L10n('Sua experiência está no mesmo lugar. O tempo e a luz estão parados.', "Your experiment is on hold. The timer and light have stopped."),L10n('Continuar ↗', "Resume ↗"),()=>{g.mode='playing';$('overlay').hidden=true;release();canvas.focus({preventScroll:true});});$('overlay-secondary').hidden=true;updateHUD();}
function defaultHint(){
  if(g.m.type==='worm')return g.locked?L10n('Luz em recuperação. Solte e espere um instante.', "Light recharging. Release and wait a moment."):L10n('Segure na placa para fazer curvas. Solte nos trechos retos.', "Hold on the dish to turn. Release to go straight.");
  if(g.m.type==='brain')return L10n('Escolha uma curva: a luz atua no lado oposto do circuito.', "Choose a turn. Light acts on the opposite side of the circuit.");
  if(g.m.type==='heart')return L10n('Um toque quando o marcador entrar na faixa verde.', "Tap once when the marker enters the green band.");
  if(g.m.type==='retina')return L10n('Varra a grade com luz âmbar. Depois identifique a forma.', "Scan the grid with amber light, then identify the shape.");
  return L10n('Selecione uma amostra e uma luz. Segure para registrar a resposta.', "Choose a sample and a light. Hold to record the response.");
}
function control(label,id,small='',classes=''){return `<button class="control ${classes}" id="${id}">${label}${small?'<small>'+small+'</small>':''}</button>`;}
function bindHold(button,kind){
  const down=e=>{if(g.mode!=='playing'||e.isPrimary===false)return;e.preventDefault();button.focus({preventScroll:true});release();input.control=kind;input.down=false;if(kind==='left')input.left=true;if(kind==='right')input.right=true;if(kind==='light')input.light=true;button.classList.add('holding');try{button.setPointerCapture(e.pointerId);}catch{}};
  const up=()=>{if(input.control===kind)release();};
  button.addEventListener('pointerdown',down);['pointerup','pointercancel','lostpointercapture'].forEach(name=>button.addEventListener(name,up));
  button.addEventListener('keydown',e=>{if(![' ','Enter'].includes(e.key)||g.mode!=='playing')return;e.preventDefault();if(e.repeat)return;input.control=kind;input[kind]=true;button.classList.add('holding');});
  button.addEventListener('keyup',e=>{if([' ','Enter'].includes(e.key)){e.preventDefault();up();}});button.addEventListener('blur',up);
}
function buildControls(){
  const box=$('controls'),type=g.m.type;
  if(type==='worm'||type==='brain'){
    box.innerHTML=control(L10n('↶ Virar à esquerda', "↶ Turn left"),'turn-left',type==='brain'?L10n('Estimula estriado direito', "Stimulates right striatum"):L10n('Segure · tecla ←', "Hold · ← key"),'large')+control(L10n('Virar à direita ↷', "Turn right ↷"),'turn-right',type==='brain'?L10n('Estimula estriado esquerdo', "Stimulates left striatum"):L10n('Segure · tecla →', "Hold · → key"),'large');bindHold($('turn-left'),'left');bindHold($('turn-right'),'right');
  }else if(type==='heart'){
    box.innerHTML=control(L10n('✦ Dar um pulso de luz', "✦ Give a pulse of light"),'pulse',L10n('Toque e solte · tecla Espaço', "Tap and release · Space"),'large');$('pulse').onclick=()=>{if(g.mode==='playing')heartPulse();};
  }else if(type==='retina'){
    box.innerHTML=L10n('<span class="control-label">QUAL FORMA APARECEU?</span>', "<span class=\"control-label\">WHICH SHAPE APPEARED?</span>")+[L10n('Círculo', "Circle"),L10n('Cruz', "Cross"),L10n('Seta', "Arrow")].map((x,i)=>control(x,'shape-'+i)).join('');[0,1,2].forEach(i=>$('shape-'+i).onclick=()=>guessShape(i));updateRetinaButtons();
  }else{
    box.innerHTML=L10n('<span class="control-label">1 / AMOSTRA</span>', "<span class=\"control-label\">1 / SAMPLE</span>")+control('ChR2','opsin-chr2')+control(L10n('Sem opsina', "No opsin"),'opsin-none')+control('NpHR','opsin-nphr')+L10n('<span class="control-label">2 / ESTÍMULO</span>', "<span class=\"control-label\">2 / STIMULUS</span>")+control(L10n('Luz azul', "Blue light"),'color-blue')+control(L10n('Luz âmbar', "Amber light"),'color-amber','','amber')+control(L10n('✦ Iluminar', "✦ Illuminate"),'lab-light',L10n('Segure · ou Espaço', "Hold · or Space"),'large');
    for(const op of ['chr2','none','nphr'])$('opsin-'+op).onclick=()=>{if(g.mode!=='playing')return;release();g.labOpsin=op;g.sampleHold=0;setLabButtons();note(L10n('Amostra selecionada. Compare a atividade antes e durante a luz.', "Sample selected. Compare activity before and during illumination."));};
    for(const color of ['blue','amber'])$('color-'+color).onclick=()=>{if(g.mode!=='playing')return;release();g.color=color;g.sampleHold=0;setLabButtons();};
    bindHold($('lab-light'),'light');setLabButtons();
  }
}
function setLabButtons(){for(const op of ['chr2','none','nphr'])$('opsin-'+op).setAttribute('aria-pressed',String(g.labOpsin===op));for(const c of ['blue','amber'])$('color-'+c).setAttribute('aria-pressed',String(g.color===c));}
function updateRetinaButtons(){for(let i=0;i<3;i++)$('shape-'+i).disabled=g.retinaSeen.size<10||g.mode!=='playing';}
function finish(win){
  if(g.mode!=='playing')return;g.mode=win?'won':'lost';release();
  if(!win){overlay(L10n('MAIS UMA TENTATIVA?', "TRY AGAIN?"),g.hp<=0?L10n('Antecipe a próxima curva.', "Plan the next turn a little earlier."):L10n('O tempo acabou.', "Time’s up."),g.hp<=0?L10n('Use pequenos pulsos e contorne as ilhas. Você também pode ativar o modo tranquilo no mapa.', "Use short pulses and steer around the islands. You can also turn on relaxed mode on the map."):L10n('Tente de novo ou ative o modo tranquilo no mapa para explorar sem pressa.', "Try again or turn on relaxed mode on the map to explore at your own pace."),L10n('Tentar novamente ↗', "Try again ↗"),()=>openMission(g.index));$('overlay-secondary').hidden=true;updateHUD();return;}
  const careful=g.m.type==='worm'||g.m.type==='brain'?g.collisions===0:g.m.type==='heart'?g.mistakes<=3:g.m.type==='retina'?g.mistakes===0:true;
  g.stars=careful?2:1;saved.stars[g.m.id]=Math.max(saved.stars[g.m.id]||0,g.stars);save();renderHome();
  overlay(L10n('DESCOBERTA 0', "DISCOVERY 0")+(g.index+1)+L10n(' REGISTRADA', " RECORDED"),g.m.discovery,g.m.science,L10n('Conectar as ideias ↗', "Connect the dots ↗"),showQuiz);
  $('overlay-secondary').hidden=false;$('overlay-secondary').textContent=L10n('Repetir missão', "Replay mission");$('overlay-secondary').onclick=()=>openMission(g.index);tone(780,.18);updateHUD();
}
function showQuiz(){
  const m=g.m;g.mode='quiz';$('overlay-label').textContent=L10n('UMA IDEIA PARA LEVAR', "A TAKEAWAY");$('overlay-title').textContent=L10n('O que você descobriu?', "What did you discover?");$('overlay-copy').textContent=L10n('Acerte para ganhar uma estrela de descoberta.', "Answer correctly to earn a discovery star.");$('quiz').hidden=false;$('overlay-action').hidden=true;$('overlay-secondary').hidden=true;
  $('quiz').innerHTML=`<div class="quiz-question">${m.question}</div>${m.answers.map((a,i)=>`<button class="quiz-option" data-answer="${i}">${a}</button>`).join('')}<div class="quiz-feedback" id="quiz-feedback" role="status"></div>`;
  $('quiz').querySelectorAll('[data-answer]').forEach(b=>b.onclick=()=>{
    if(g.quizDone)return;
    if(Number(b.dataset.answer)!==m.correct){b.classList.add('wrong');b.disabled=true;g.quizFirst=false;$('quiz-feedback').textContent=L10n('Ainda não. Relembre: a resposta depende da proteína, da célula e do circuito. Tente outra opção.', "Try another option. Remember, the response depends on the protein, the cell and the circuit.");return;}
    g.quizDone=true;b.classList.add('correct');g.stars=Math.min(3,g.stars+1);saved.stars[m.id]=Math.max(saved.stars[m.id]||0,g.stars);save();renderHome();
    $('quiz-feedback').textContent=m.explanation+'  '+g.stars+L10n(' de 3 estrelas nesta missão.', " out of 3 stars on this mission.");tone(900,.12);
    $('quiz').querySelectorAll('button').forEach(x=>x.disabled=true);$('overlay-action').hidden=false;$('overlay-action').textContent=g.index<5?L10n('Próxima missão ↗', "Next mission ↗"):L10n('Voltar ao mapa ↗', "Back to map ↗");$('overlay-action').onclick=()=>g.index<5?openMission(g.index+1):showScreen('home');
    $('overlay-secondary').hidden=false;$('overlay-secondary').textContent=L10n('Ver no caderno', "View notebook");$('overlay-secondary').onclick=()=>showScreen('notebook');$('overlay-action').focus({preventScroll:true});
  });$('quiz').querySelector('button').focus({preventScroll:true});
}
function updateMovement(dt){
  const mouse=g.m.type==='brain', turn=mouse?2.35:2.9;
  let error=0;g.side=0;
  if(g.light){error=(input.left||input.right)?((input.left?-1:0)+(input.right?1:0))*1.5:angleDiff(Math.atan2(input.y-g.y,input.x-g.x)-g.angle);g.side=Math.abs(error)<.06?0:error<0?-1:1;g.angle+=clamp(error*4,-turn,turn)*dt;}
  const speed=(mouse?77:g.index===0?64:73)*(g.light&&Math.abs(error)>.65?.65:1);
  g.x+=Math.cos(g.angle)*speed*dt;g.y+=Math.sin(g.angle)*speed*dt;
  if(mouse){if(g.x<108||g.x>612){g.x=clamp(g.x,108,612);g.angle=Math.PI-g.angle;}if(g.y<118||g.y>445){g.y=clamp(g.y,118,445);g.angle=-g.angle;}}
  else{const d=Math.hypot(g.x-360,g.y-310);if(d>249){const nx=(g.x-360)/d,ny=(g.y-310)/d;g.x=360+nx*249;g.y=310+ny*249;const vx=Math.cos(g.angle),vy=Math.sin(g.angle),dot=vx*nx+vy*ny;if(dot>0)g.angle=Math.atan2(vy-2*dot*ny,vx-2*dot*nx);}}
  for(const h of g.hazards){const dx=g.x-h.x,dy=g.y-h.y,d=Math.hypot(dx,dy),limit=h.r+13;if(d<limit){const nx=d>.01?dx/d:1,ny=d>.01?dy/d:0;g.x=h.x+nx*(limit+1);g.y=h.y+ny*(limit+1);const vx=Math.cos(g.angle),vy=Math.sin(g.angle),dot=Math.min(0,vx*nx+vy*ny);g.angle=Math.atan2(vy-2*dot*ny,vx-2*dot*nx);if(g.hit<=0){g.collisions++;if(!g.practice)g.hp--;g.hit=1.6;burst(g.x,g.y,COLORS.coral);tone(160,.12);note(g.practice?L10n('Uma colisão. Tente uma curva mais aberta.', "A collision. Try a wider turn."):L10n('Colisão! Antecipe a próxima curva.', "Collision! Start your next turn earlier."));if(g.hp<=0){finish(false);return;}}}}
  for(const f of g.food)if(!f.got&&Math.hypot(g.x-f.x,g.y-f.y)<30){f.got=true;g.got++;burst(f.x,f.y,COLORS.gold);tone(500+g.got*100);note(`${g.got}${L10n(" de ", " of ")}${g.m.goal}${L10n(" pontos explorados. Continue!", " targets reached. Keep going!")}`);say(g.got+L10n(' de ', " of ")+g.m.goal+L10n(' coletados.', " collected."));if(g.got===g.m.goal){finish(true);return;}}
  if(!mouse){g.body[0]={x:g.x,y:g.y};for(let i=1;i<g.body.length;i++){const p=g.body[i-1],b=g.body[i],a=Math.atan2(b.y-p.y,b.x-p.x);b.x=p.x+Math.cos(a)*3.1;b.y=p.y+Math.sin(a)*3.1;}}
  g.trail.push({x:g.x,y:g.y});if(g.trail.length>210)g.trail.shift();
}
const BEAT_PERIOD=1.65, BEAT_TARGET=.72, BEAT_WINDOW=.14;
function heartPulse(){
  if(g.mode!=='playing'||g.m.type!=='heart')return;
  const elapsed=g.t-g.beatAt;
  if(elapsed<.48){g.mistakes++;note(L10n('Cedo demais: o tecido ainda está se recuperando.', "Too soon. The tissue is still recovering."),2);tone(180);return;}
  if(g.energy<10){note(L10n('Espere a reserva de luz recuperar.', "Wait for the light to recharge."));return;}
  g.beatAt=g.t;g.energy=Math.max(0,g.energy-10);g.pulses.push(g.t);tone(330,.13);
  const phase=(g.t%BEAT_PERIOD)/BEAT_PERIOD;
  if(Math.abs(phase-BEAT_TARGET)<=BEAT_WINDOW){g.got++;g.goodAt=g.t;burst(360,275,COLORS.mint);note(L10n('Bom pulso! ', "Good pulse! ")+g.got+L10n(' de 8 batimentos no compasso.', " of 8 beats on time."),2);if(g.got>=g.m.goal)finish(true);}
  else{g.mistakes++;note(L10n('O tecido respondeu. Para pontuar, acompanhe a faixa verde.', "The tissue responded. Follow the green band to score."),2.5);}
}
const SHAPES=[['01110','10001','10001','10001','01110'],['00100','00100','11111','00100','00100'],['00100','00010','11111','00010','00100']];
function retinaCell(row,col){return{x:240+col*60,y:170+row*60};}
function updateRetina(dt){
  const move=210*dt;input.x=clamp(input.x+((input.right?1:0)-(input.left?1:0))*move,200,520);input.y=clamp(input.y+((input.bottom?1:0)-(input.up?1:0))*move,130,450);
  if(g.light)for(let row=0;row<5;row++)for(let col=0;col<5;col++){const p=retinaCell(row,col);if(Math.hypot(p.x-input.x,p.y-input.y)<75)g.retinaSeen.add(row*5+col);}
  updateRetinaButtons();
}
function guessShape(index){
  if(g.mode!=='playing'||g.retinaSeen.size<10||g.retinaCooldown>0)return;
  if(index!==g.retinaOrder[g.retinaRound]){g.mistakes++;g.retinaCooldown=.7;note(L10n('Observe mais um pouco. Essa forma não corresponde ao padrão.', "Look a bit longer. That shape doesn’t match the pattern."));tone(200);return;}
  release();g.got++;tone(720);burst(360,300,COLORS.gold);
  if(g.got===3){finish(true);return;}
  g.retinaRound++;g.retinaSeen.clear();g.energy=Math.min(100,g.energy+35);g.retinaCooldown=.8;note(L10n('Forma identificada! Explore o próximo padrão.', "Shape identified! Explore the next pattern."));updateRetinaButtons();
}
function updateLab(dt){
  const exc=g.light&&g.labOpsin==='chr2'&&g.color==='blue';const inh=g.light&&g.labOpsin==='nphr'&&g.color==='amber';
  const target=exc?88:inh?5:30;g.activity+=(target-g.activity)*Math.min(1,dt*9);
  if(g.light){g.sampleHold+=dt;const key=g.labOpsin+'-'+g.color;
    if(g.sampleHold>=1.1&&!g.recorded.has(key)){
      g.recorded.add(key);
      if(['chr2-blue','none-blue','nphr-amber'].includes(key)){g.got++;tone(620+g.got*70);note(key==='none-blue'?L10n('Controle registrado: mesma luz, sem resposta direta pela opsina.', "Control recorded. Same light, no direct opsin response."):key==='chr2-blue'?L10n('ChR2 + azul: atividade aumentada registrada.', "ChR2 + blue recorded an increase in activity."):L10n('NpHR + âmbar: atividade reduzida registrada.', "NpHR + amber recorded a decrease in activity."));burst(360,230,COLORS.mint);if(g.got===3){finish(true);return;}}
      else note(L10n('Condição extra registrada. Compare agora as três condições pedidas.', "Extra condition recorded. Now compare the three requested conditions."));
    }
  }else g.sampleHold=0;
  const cycle=(g.t*(g.activity/25))%1;const spike=cycle<.09?Math.sin(cycle/.09*Math.PI)*g.activity:Math.sin(g.t*8)*1.5;
  g.trace.push({v:spike,lit:g.light,color:g.color});if(g.trace.length>250)g.trace.shift();
}
function update(dt){
  if(!g||g.mode!=='playing')return;
  g.t+=dt;if(!g.practice)g.left=Math.max(0,g.left-dt);g.hit=Math.max(0,g.hit-dt);g.messageTime=Math.max(0,g.messageTime-dt);g.retinaCooldown=Math.max(0,g.retinaCooldown-dt);
  if(g.locked&&g.energy>=30){g.locked=false;note(L10n('Luz pronta. Continue explorando.', "Light ready. Keep exploring."),2);}
  const type=g.m.type, wants=type==='retina'||type==='lab'?(input.down||input.light):(input.down||input.left||input.right);
  g.light=type==='heart'?g.t-g.beatAt<.18:wants&&!g.locked;
  if(type!=='heart'){
    if(g.light){g.energy=Math.max(0,g.energy-dt*16);g.used+=dt;g.litSince+=dt;if(g.energy===0){g.locked=true;g.light=false;note(L10n('Reserva vazia. Solte para recuperar a luz.', "Out of light. Release to recharge."));}}
    else{g.energy=Math.min(100,g.energy+dt*26);g.litSince=0;}
  }else g.energy=Math.min(100,g.energy+dt*18);
  if(type==='worm'||type==='brain')updateMovement(dt);else if(type==='retina')updateRetina(dt);else if(type==='lab')updateLab(dt);
  for(let i=particles.length-1;i>=0;i--){const p=particles[i];p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt;if(p.life<=0)particles.splice(i,1);}
  if(!g.practice&&g.left<=0&&g.mode==='playing')finish(false);
}
function updateHUD(){
  if(!g)return;const type=g.m.type;
  $('goal-label').textContent={worm:L10n('COLÔNIAS', "COLONIES"),brain:L10n('EXPLORAÇÕES', "TARGETS"),heart:L10n('BONS PULSOS', "GOOD BEATS"),retina:L10n('FORMAS', "SHAPES"),lab:L10n('CONDIÇÕES', "CONDITIONS")}[type];$('goal-value').textContent=g.got+' / '+g.m.goal;
  $('time-value').textContent=g.practice?L10n('Livre', "Free"):Math.ceil(g.left)+' s';
  $('quality-label').textContent=['worm','brain'].includes(type)?L10n('CHANCES', "LIVES"):type==='heart'?L10n('COMPASSO', "RHYTHM"):L10n('EXPERIMENTO', "EXPERIMENT");
  $('quality-value').textContent=['worm','brain'].includes(type)?g.practice?'∞':'● '.repeat(g.hp)+'○ '.repeat(3-g.hp):type==='heart'?L10n('1,65 s', "1.65 s"):type==='retina'?(g.retinaRound+1)+' / 3':L10n('Comparar', "Compare");
  $('energy').value=g.energy;$('energy-value').textContent=Math.round(g.energy)+'%';
  $('pause').disabled=!['playing','paused'].includes(g.mode);$('pause').textContent=g.mode==='paused'?L10n('Continuar', "Resume"):L10n('Pausar', "Pause");
  $('feedback').textContent=g.messageTime>0?g.message:defaultHint();
  $('board-badge').textContent=type==='retina'?L10n('CHRIMSONR / LUZ ÂMBAR', "CHRIMSONR / AMBER LIGHT"):type==='lab'?`${{chr2:'ChR2',none:L10n('SEM OPSINA', "NO OPSIN"),nphr:'NpHR'}[g.labOpsin]}${L10n(" / LUZ ", " / LIGHT · ")}${g.color==='blue'?L10n('AZUL', "BLUE"):L10n('ÂMBAR', "AMBER")}`:L10n('ChR2 / LUZ AZUL', "ChR2 / BLUE LIGHT");
}
// Desenho em coordenadas lógicas, independente da densidade de pixels da tela.
function circle(x,y,r,fill,stroke,width=1){ctx.beginPath();ctx.arc(x,y,r,0,TAU);if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke();}}
function line(points,color,width=1){if(!points.length)return;ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineCap='round';ctx.lineJoin='round';ctx.stroke();}
function rect(x,y,w,h,r,fill,stroke){ctx.beginPath();ctx.roundRect(x,y,w,h,r);if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=1;ctx.stroke();}}
function textLabel(text,x,y,size=12,color='#b3c9bd',align='center'){ctx.font=`${size}px "Segoe UI",sans-serif`;ctx.fillStyle=color;ctx.textAlign=align;ctx.fillText(text,x,y);}
function glow(x,y,r,color){const grd=ctx.createRadialGradient(x,y,0,x,y,r);grd.addColorStop(0,color+'45');grd.addColorStop(1,color+'00');circle(x,y,r,grd);}
function beam(x,y,color=COLORS.blue){glow(x,y,67,color);circle(x,y,32,color+'12',color+'aa',1.4);circle(x,y,3,'#f7f6df');ctx.setLineDash([3,7]);circle(x,y,43,null,color+'55');ctx.setLineDash([]);}
function background(){
  const gradient=ctx.createRadialGradient(330,260,15,360,310,480);gradient.addColorStop(0,'#1b4645');gradient.addColorStop(1,'#102e30');ctx.fillStyle=gradient;ctx.fillRect(0,0,720,620);
  for(let i=0;i<70;i++){const x=(i*173.71)%720,y=(i*113.47)%620;circle(x,y,i%3===0?1.3:.6,'#add7bb12');}
}
function drawDish(){
  glow(360,310,290,'#75b39b');circle(360,310,280,'#102b2e','#b9daca38',2);circle(360,310,270,'#19433e','#9cd8b952',3);circle(360,310,259,'#1b413a','#c1ead02d',1);
  ctx.save();ctx.beginPath();ctx.arc(360,310,257,0,TAU);ctx.clip();
  for(let i=0;i<55;i++){const a=i*2.39996,r=Math.sqrt((i+.5)/55)*250;circle(360+Math.cos(a)*r,310+Math.sin(a)*r,1+i%3*.8,'#b0d4b91c');}
  for(let y=100;y<570;y+=40)line([{x:90,y},{x:630,y}],'#b7d9c007');for(let x=80;x<640;x+=40)line([{x,y:45},{x,y:575}],'#b7d9c007');
  ctx.restore();ctx.save();ctx.translate(546,116);ctx.rotate(.72);rect(-40,-10,80,20,4,'#e7e5c8');textLabel('C. elegans',0,4,10,'#426151');ctx.restore();
  textLabel(L10n('PROJETOR COM RASTREAMENTO DO ALVO', "PROJECTOR TRACKING THE TARGET"),360,604,9,'#7ea698');
}
function drawFood(){
  for(const [i,f] of g.food.entries()){
    if(f.got){circle(f.x,f.y,16,null,'#8bc89c35');textLabel('✓',f.x,f.y+5,13,'#8bc89c70');continue;}
    const wobble=reducedMotion?0:Math.sin(g.t*3+i)*1.5;glow(f.x,f.y,36,COLORS.gold);circle(f.x,f.y,19+wobble,'#e6be6430','#f0cc80b0',1.3);
    for(let k=0;k<5;k++){const a=k*2.4,r=k===0?0:9;circle(f.x+Math.cos(a)*r,f.y+Math.sin(a)*r,3.5,'#efd490');}textLabel(String(i+1),f.x,f.y+36,10,'#e8ce94');
  }
}
function drawHazards(){
  for(const h of g.hazards){glow(h.x,h.y,h.r+15,'#b78173');circle(h.x,h.y,h.r,'#755950','#dbab8b',1);circle(h.x-7,h.y-8,h.r*.68,'#9b7b6240');
    ctx.save();ctx.beginPath();ctx.arc(h.x,h.y,h.r-2,0,TAU);ctx.clip();for(let i=-90;i<90;i+=13)line([{x:h.x+i,y:h.y-h.r},{x:h.x+i+h.r*2,y:h.y+h.r}],'#d7a59120',3);ctx.restore();textLabel('×',h.x,h.y+7,23,'#efc4a6');}
}
function drawWorm(){
  if(g.trail.length>1)line(g.trail,'#bbefd513',3);
  ctx.save();if(g.hit>0&&Math.floor(g.t*9)%2)ctx.globalAlpha=.55;
  for(let i=g.body.length-1;i>=0;i--){const p=g.body[i],r=(1-i/g.body.length)*10+3;circle(p.x+2,p.y+5,r+2,'#071c2340');circle(p.x,p.y,r,'#70b7a6');circle(p.x-1.5,p.y-2,r*.82,'#b9e9c8a0');if(i%5===0)circle(p.x-2,p.y-3,2,'#f4f2b6b0');}
  ctx.translate(g.x,g.y);ctx.rotate(g.angle);circle(1,0,12,'#c5ecc7');circle(5,-6,3.5,'#133e3b');circle(5,6,3.5,'#133e3b');circle(6,-7,1,'#fff');circle(6,5,1,'#fff');ctx.restore();
  if(g.light){beam(g.x,g.y);ctx.setLineDash([4,7]);line([{x:g.x,y:g.y},{x:input.down?input.x:g.x+Math.cos(g.angle+g.side*.8)*70,y:input.down?input.y:g.y+Math.sin(g.angle+g.side*.8)*70}],'#8ed9ee70');ctx.setLineDash([]);}
  textLabel('NEMA',g.x,g.y-24,9,'#c3ddc8');
}
function drawBrain(){
  rect(84,91,552,387,28,'#1c4042','#78969460');rect(98,105,524,358,22,null,'#92aaab20');
  for(let x=126;x<620;x+=42)for(let y=130;y<450;y+=42)circle(x,y,1,'#b9d6d520');
  if(g.trail.length>1)line(g.trail,'#c5b5f018',3);drawHazards();drawFood();
  ctx.save();ctx.translate(g.x,g.y);ctx.rotate(g.angle);if(g.hit>0&&Math.floor(g.t*9)%2)ctx.globalAlpha=.55;
  ctx.beginPath();ctx.moveTo(-20,0);ctx.bezierCurveTo(-45,4,-35,26,-53,22);ctx.strokeStyle='#d6b3aa';ctx.lineWidth=3;ctx.stroke();ctx.beginPath();ctx.ellipse(-3,0,24,15,0,0,TAU);ctx.fillStyle='#cfc7ba';ctx.fill();circle(10,-12,9,'#d9b9ae');circle(10,12,9,'#d9b9ae');circle(16,0,12,'#e5dcca');circle(21,-5,2.3,'#1c3838');circle(21,5,2.3,'#1c3838');circle(28,0,2,'#bd8c82');ctx.restore();
  rect(145,504,430,91,18,'#0f2c30','#71919a50');textLabel(L10n('FIBRAS ÓPTICAS → ESTRIADO / VIA DIRETA', "OPTICAL FIBERS → STRIATUM / DIRECT PATHWAY"),360,525,9,'#9ebbb8');
  for(const [i,x] of [267,453].entries()){
    const active=g.light&&((i===0&&g.side>0)||(i===1&&g.side<0));circle(x,558,23,active?'#6eafc275':'#afa4ca25',active?COLORS.blue:'#a69bb370');line([{x,y:534},{x,y:548}],active?COLORS.blue:'#809697',3);if(active)glow(x,558,35,COLORS.blue);textLabel(i===0?L10n('ESQUERDO', "LEFT"):L10n('DIREITO', "RIGHT"),x,591,8,'#bfcbcb');textLabel(i===0?'→':'←',x,564,19,active?'#d6f9ff':'#a9abb8');}
  textLabel(L10n('Estímulo', "Stimulus"),360,553,10,'#98aeb0');textLabel('↓',360,571,16,'#c7d9c7');if(g.light)beam(g.x,g.y);
}
function drawHeart(){
  const age=g.t-g.beatAt;const pulse=age<.55?Math.sin(age/.55*Math.PI):0;glow(360,248,185,COLORS.coral);
  for(const t of g.pulses){const a=g.t-t;if(a>2)continue;ctx.globalAlpha=Math.max(0,1-a/2);circle(360,265,65+a*130,null,COLORS.blue,1.5);ctx.globalAlpha=1;}g.pulses=g.pulses.filter(t=>g.t-t<2);
  const size=300+pulse*18;
  if(heartImage.complete&&heartImage.naturalWidth)ctx.drawImage(heartImage,360-size/2,238-size/2,size,size);
  else{ctx.save();ctx.translate(360,245);ctx.scale(1+pulse*.06,1+pulse*.06);ctx.beginPath();ctx.moveTo(0,65);ctx.bezierCurveTo(-130,-20,-70,-100,0,-45);ctx.bezierCurveTo(70,-100,130,-20,0,65);ctx.fillStyle=COLORS.coral;ctx.fill();ctx.restore();}
  textLabel('PULSAR',360,414,10,'#e7b6a1');
  const x=115,w=490,y=484,phase=(g.t%BEAT_PERIOD)/BEAT_PERIOD;
  rect(x,y,w,22,11,'#07272b','#68867b50');rect(x+w*(BEAT_TARGET-BEAT_WINDOW),y,w*BEAT_WINDOW*2,22,7,'#92c69b60');
  line([{x:x+w*phase,y:y-12},{x:x+w*phase,y:y+34}],COLORS.gold,3);circle(x+w*phase,y+11,5,COLORS.gold);
  textLabel(L10n('ESPERE', "WAIT"),x+70,y+49,10,'#8ca9a0');textLabel(L10n('PULSE AQUI', "PULSE HERE"),x+w*BEAT_TARGET,y+49,10,'#cee7b9');
  const pts=[];for(let px=110;px<=610;px+=3){let v=0;for(const t of g.pulses){const pos=610-(g.t-t)*200;const d=(px-pos)/13;if(Math.abs(d)<3)v+=Math.exp(-d*d)*Math.sin(d*3.5)*20;}pts.push({x:px,y:440-v});}line(pts,'#91cebf',1.7);
  textLabel(age<.48?L10n('RECUPERANDO A EXCITABILIDADE', "RECOVERING EXCITABILITY"):L10n('TECIDO PRONTO PARA RESPONDER', "TISSUE READY TO RESPOND"),360,584,10,age<.48?'#e6c994':'#90b5a2');
}
function drawRetina(){
  const shape=SHAPES[g.retinaOrder[g.retinaRound]];rect(176,107,368,368,23,'#092b30','#89a29b60');
  for(let row=0;row<5;row++)for(let col=0;col<5;col++){const p=retinaCell(row,col),seen=g.retinaSeen.has(row*5+col),on=shape[row][col]==='1';circle(p.x,p.y,22,seen&&on?'#d9b568':'#284541',seen&&on?'#f3d898':'#65817b60',1.2);if(seen&&on){glow(p.x,p.y,27,COLORS.gold);circle(p.x-4,p.y-5,5,'#ffefbc50');}if(seen&&!on)textLabel('·',p.x,p.y+5,18,'#7e9990');}
  if(g.light)beam(input.x,input.y,COLORS.gold);else{ctx.setLineDash([3,4]);circle(input.x,input.y,32,null,'#c4c69c65');ctx.setLineDash([]);}
  textLabel(L10n('CÉLULAS COM CHRIMSONR · PADRÃO PROJETADO', "CELLS WITH CHRIMSONR · PROJECTED PATTERN"),360,76,10,'#d3c6a1');
  rect(176,505,368,65,12,'#16383a','#698a7b40');textLabel(g.retinaSeen.size<10?L10n('Explore pelo menos 10 células para comparar as formas.', "Explore at least 10 cells to compare shapes."):L10n('Agora escolha uma forma nos botões abaixo.', "Now choose a shape below."),360,530,12,'#c6d4bc');textLabel(`${g.retinaSeen.size}${L10n(" / 25 células exploradas · rodada ", " / 25 cells explored · round ")}${g.retinaRound+1}${L10n(" de 3", " of 3")}`,360,552,10,'#91ab9a');
}
function drawLab(){
  const lightColor=g.color==='blue'?COLORS.blue:COLORS.gold;
  const c=g.activity>60?COLORS.blue:g.activity<15?COLORS.gold:COLORS.purple;
  for(let i=0;i<7;i++){const a=i*TAU/7;const x=360+Math.cos(a)*120,y=226+Math.sin(a)*85;line([{x:360,y:226},{x,y},{x:x+Math.cos(a+.4)*28,y:y+Math.sin(a+.4)*20}],c+'75',3);circle(x,y,4,c);}
  glow(360,226,105,c);circle(360,226,61,'#9387b350',c+'c0',2);circle(360,226,40,'#bcabcf30');circle(348,220,5,'#e5e7d5');circle(375,220,5,'#e5e7d5');
  if(g.labOpsin!=='none')for(let i=0;i<7;i++){const a=i/7*TAU;ctx.save();ctx.translate(360+Math.cos(a)*62,226+Math.sin(a)*62);ctx.rotate(a);rect(-4,-7,8,14,2,g.labOpsin==='chr2'?'#81cce0':'#dfb86d');ctx.restore();}
  if(g.light){glow(360,190,145,lightColor);ctx.fillStyle=lightColor+'18';ctx.beginPath();ctx.moveTo(341,69);ctx.lineTo(379,69);ctx.lineTo(420,212);ctx.lineTo(300,212);ctx.fill();}
  rect(332,51,56,32,9,'#dcdcc3');circle(360,82,12,g.light?lightColor:'#657f79');textLabel({chr2:L10n('AMOSTRA COM ChR2', "ChR2 SAMPLE"),none:L10n('CONTROLE SEM OPSINA', "CONTROL WITHOUT OPSIN"),nphr:L10n('AMOSTRA COM NpHR', "NpHR SAMPLE")}[g.labOpsin],360,337,12,'#c6d3c3');
  rect(114,366,492,106,12,'#09272c','#78998b40');
  for(let i=0;i<5;i++)line([{x:126,y:388+i*17},{x:594,y:388+i*17}],'#69958112');
  const pts=[];g.trace.forEach((sample,i)=>{const x=128+i*1.85;if(sample.lit){ctx.fillStyle=(sample.color==='blue'?'#87d8f7':'#f6ca75')+'0b';ctx.fillRect(x,374,2,89);}pts.push({x,y:452-sample.v*.75});});line(pts,c,1.8);
  textLabel(`${L10n("ATIVIDADE RELATIVA: ", "RELATIVE ACTIVITY · ")}${Math.round(g.activity)}${L10n(" · TRAÇADO ILUSTRATIVO", " · ILLUSTRATIVE TRACE")}`,360,491,10,'#9db7aa');
  const items=[['chr2-blue',L10n('ChR2 + azul', "ChR2 + blue")],['none-blue',L10n('Controle + azul', "Control + blue")],['nphr-amber',L10n('NpHR + âmbar', "NpHR + amber")]];
  items.forEach(([key,label],i)=>{const x=121+i*163,done=g.recorded.has(key);rect(x,529,153,41,9,done?'#47765460':'#183a36',done?'#a4cd9b80':'#6f897540');textLabel((done?'✓ ':'○ ')+label,x+76,554,11,done?'#d0e8b5':'#96b3a0');});
}
function draw(){
  if(!g||screen!=='play'||!ctx)return;ctx.save();ctx.setTransform(canvas.width/720,0,0,canvas.height/620,0,0);background();
  if(g.m.type==='worm'){drawDish();drawHazards();drawFood();drawWorm();}
  else if(g.m.type==='brain')drawBrain();else if(g.m.type==='heart')drawHeart();else if(g.m.type==='retina')drawRetina();else drawLab();
  for(const p of particles){ctx.globalAlpha=Math.max(0,p.life/.8);circle(p.x,p.y,2.5,p.color);}ctx.globalAlpha=1;ctx.restore();
}
function resize(){if(screen!=='play')return;const r=canvas.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(r.width*dpr);canvas.height=Math.round(r.height*dpr);draw();}
function pointerPos(e){const r=canvas.getBoundingClientRect();input.x=clamp((e.clientX-r.left)/r.width*720,0,720);input.y=clamp((e.clientY-r.top)/r.height*620,0,620);}
canvas.addEventListener('pointerdown',e=>{if(g?.mode!=='playing'||e.isPrimary===false)return;e.preventDefault();release();canvas.focus({preventScroll:true});pointerPos(e);input.down=true;input.pointerId=e.pointerId;try{canvas.setPointerCapture(e.pointerId);}catch{}if(g.m.type==='heart')heartPulse();});
canvas.addEventListener('pointermove',e=>{if(input.down&&e.pointerId===input.pointerId){e.preventDefault();pointerPos(e);}});
for(const event of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(event,e=>{if(input.pointerId===e.pointerId)release();});canvas.addEventListener('contextmenu',e=>e.preventDefault());
window.addEventListener('keydown',e=>{
  if(screen!=='play'||!g||e.ctrlKey||e.metaKey||e.altKey)return;
  if(e.key==='Escape'||e.key.toLowerCase()==='p'){e.preventDefault();if(e.repeat)return;if(g.mode==='playing')pause();else if(g.mode==='paused')$('overlay-action').click();return;}
  if(g.mode!=='playing'||['BUTTON','INPUT','SELECT','TEXTAREA'].includes(document.activeElement?.tagName))return;
  const key=e.key.toLowerCase();if(!['arrowleft','arrowright','arrowup','arrowdown','a','d','w','s',' '].includes(key))return;e.preventDefault();
  if(key===' '){if(g.m.type==='heart'){if(!e.repeat)heartPulse();}else if(['lab','retina'].includes(g.m.type))input.light=true;else if(!e.repeat)pause();return;}
  if(['arrowleft','a'].includes(key))input.left=true;if(['arrowright','d'].includes(key))input.right=true;if(['arrowup','w'].includes(key))input.up=true;if(['arrowdown','s'].includes(key))input.bottom=true;
});
window.addEventListener('keyup',e=>{const k=e.key.toLowerCase();if(['arrowleft','a'].includes(k))input.left=false;if(['arrowright','d'].includes(k))input.right=false;if(['arrowup','w'].includes(k))input.up=false;if(['arrowdown','s'].includes(k))input.bottom=false;if(k===' ')input.light=false;});
window.addEventListener('blur',()=>{release();if(g?.mode==='playing')pause();});document.addEventListener('visibilitychange',()=>{if(document.hidden){release();if(g?.mode==='playing')pause();}});
window.addEventListener('resize',resize);
$('nav-missions').onclick=()=>showScreen('home');$('nav-notebook').onclick=()=>showScreen('notebook');$('how-science').onclick=()=>showScreen('notebook');$('back-missions').onclick=()=>showScreen('home');$('exit').onclick=()=>showScreen('home');
$('begin').onclick=()=>{let i=MISSIONS.findIndex(m=>!saved.stars[m.id]);openMission(i<0?0:i);};$('practice').onchange=e=>{saved.practice=e.target.checked;save();};
$('pause').onclick=()=>g.mode==='paused'?$('overlay-action').click():pause();$('restart').onclick=()=>openMission(g.index);
$('sound').onclick=()=>{sound=!sound;$('sound').textContent=sound?L10n('Som ligado', "Sound on"):L10n('Som desligado', "Sound off");$('sound').setAttribute('aria-pressed',String(sound));$('sound').setAttribute('aria-label',sound?L10n('Desativar sons', "Mute sounds"):L10n('Ativar sons', "Enable sounds"));tone();};
function frame(t){const dt=last?Math.min((t-last)/1000,.04):0;last=t;if(screen==='play'){update(dt);draw();hudTime+=dt;if(hudTime>.1){updateHUD();hudTime=0;}}requestAnimationFrame(frame);}
renderHome();requestAnimationFrame(frame);
})();
