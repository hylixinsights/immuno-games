/* CATÁLOGO DO immuno.games
   A página inicial usa estes dados também ao abrir o index.html localmente.
   Mantenha o objeto em JSON e acrescente novos jogos ao fim da lista.
   publicado usa a primeira exibição pública no catálogo em São Paulo (AAAA-MM-DD).
   O primeiro item de temas é o assunto principal. tipo indica o gênero do jogo.
   idiomaJogo indica como o jogo aceita o idioma escolhido na página inicial.
   "pt" apenas em português, "interno" seletor no jogo, "lang" ?lang=en ou
   ?lang=pt, "flag" ?en ou ?pt. A chamada curta aparece no card.
*/

const CATALOGO = {
  "idiomaPadrao": "pt",
  "tipos": {
    "acao": {
      "pt": "Ação",
      "en": "Action"
    },
    "aventura": {
      "pt": "Aventura",
      "en": "Adventure"
    },
    "arcade": {
      "pt": "Arcade",
      "en": "Arcade"
    },
    "estrategia": {
      "pt": "Estratégia",
      "en": "Strategy"
    },
    "quebra-cabeca": {
      "pt": "Quebra-cabeça",
      "en": "Puzzle"
    },
    "simulacao": {
      "pt": "Simulação",
      "en": "Simulation"
    }
  },
  "temas": {
    "micologia": {
      "pt": "Micologia",
      "en": "Mycology"
    },
    "inata": {
      "pt": "Imunidade inata",
      "en": "Innate immunity"
    },
    "adaptativa": {
      "pt": "Imunidade adaptativa",
      "en": "Adaptive immunity"
    },
    "infeccao": {
      "pt": "Resposta a infecções",
      "en": "Immune responses to infection"
    },
    "vacinas": {
      "pt": "Vacinas e imunização",
      "en": "Vaccines and immunization"
    },
    "autoimunidade": {
      "pt": "Autoimunidade",
      "en": "Autoimmunity"
    },
    "tumor": {
      "pt": "Imunologia tumoral",
      "en": "Tumor immunology"
    },
    "transplante": {
      "pt": "Transplante",
      "en": "Transplantation"
    },
    "optogenetica": {
      "pt": "Optogenética",
      "en": "Optogenetics"
    },
    "morte-celular": {
      "pt": "Morte celular regulada",
      "en": "Regulated cell death"
    },
    "transcriptomics": {
      "pt": "Transcriptômica",
      "en": "Transcriptomics"
    },
    "anticorpos": {
      "pt": "Anticorpos",
      "en": "Antibodies"
    },
    "inflamacao": {
      "pt": "Inflamação",
      "en": "Inflammation"
    },
    "antigenos": {
      "pt": "Apresentação de antígenos",
      "en": "Antigen presentation"
    }
  },
  "niveis": {
    "medio": {
      "pt": "Ensino médio",
      "en": "High school"
    },
    "graduacao": {
      "pt": "Graduação",
      "en": "Undergraduate"
    },
    "pos": {
      "pt": "Pós-graduação",
      "en": "Graduate"
    }
  },
  "jogos": [
    {
      "id": "imunotropa",
      "url": "imunotropa/",
      "capa": "capas/imunotropa.webp",
      "publicado": "2026-07-29",
      "tipo": "acao",
      "idiomaJogo": "lang",
      "nivel": "graduacao",
      "duracao": 15,
      "temas": [
        "inata",
        "adaptativa",
        "infeccao"
      ],
      "autores": [
        "Helder Nakaya"
      ],
      "pt": {
        "nome": "ImunoTropa",
        "subtitulo": "Defesa Celular",
        "chamada": "Comande seis células imunes. Você consegue eliminar os invasores sem ferir o tecido?",
        "resumo": "Comande seis células imunes, uma por fase, do macrófago ao linfócito B. Cada uma tem um alvo e um mecanismo próprio. Errar o alvo pode destruir o tecido que você deveria proteger.",
        "aprende": [
          "Reconhecer o mecanismo efetor de seis células imunes",
          "Distinguir um alvo legítimo de uma célula saudável do próprio tecido",
          "Relacionar resposta excessiva com dano tecidual"
        ]
      },
      "en": {
        "nome": "ImunoTropa",
        "subtitulo": "Cellular defense",
        "chamada": "Command six immune cells. Can you stop the invaders without harming the tissue?",
        "resumo": "Take command of six immune cells, one per level, from a macrophage to a B cell. Each has its own target and way of fighting. A missed shot can damage the very tissue you need to protect.",
        "aprende": [
          "Identify how six different immune cells fight threats",
          "Tell a target apart from a healthy host cell",
          "Explain how an excessive immune response can damage tissue"
        ]
      }
    },
    {
      "id": "imunidade-coletiva",
      "url": "imunidade-coletiva/",
      "capa": "capas/imunidade-coletiva.webp",
      "publicado": "2026-08-03",
      "tipo": "estrategia",
      "idiomaJogo": "lang",
      "nivel": "medio",
      "duracao": 10,
      "temas": [
        "vacinas",
        "infeccao"
      ],
      "autores": [
        "Helder Nakaya"
      ],
      "pt": {
        "nome": "Imunidade Coletiva",
        "subtitulo": "Estratégia de Vacinação",
        "chamada": "Com poucas doses por turno, como você protegeria uma criança que não pode se vacinar?",
        "resumo": "Uma criança não pode se vacinar. A cada turno, você recebe doses e escolhe onde posicionar pessoas vacinadas para interromper a transmissão. Nesta simulação, poucas barreiras bem posicionadas podem proteger a criança antes que todos recebam uma dose.",
        "aprende": [
          "Entender como a imunidade coletiva protege quem não pode se vacinar",
          "Ver a vacinação como forma de interromper cadeias de transmissão",
          "Perceber que diálogo e confiança podem reduzir a hesitação vacinal"
        ]
      },
      "en": {
        "nome": "Herd Immunity",
        "subtitulo": "Vaccination strategy",
        "chamada": "With only a few doses each turn, how would you protect a child who cannot be vaccinated?",
        "resumo": "A child cannot be vaccinated. Each turn, you get a limited number of doses. Decide where to place vaccinated people to break chains of transmission. In this simulation, a few well-placed barriers can protect the child before everyone receives a dose.",
        "aprende": [
          "Explain how herd immunity protects people who cannot be vaccinated",
          "See how vaccination can break chains of transmission",
          "Explore how dialogue and trust can reduce vaccine hesitancy"
        ]
      }
    },
    {
      "id": "tetrismhc",
      "url": "tetrismhc/",
      "capa": "capas/tetrismhc.webp",
      "publicado": "2026-08-09",
      "tipo": "quebra-cabeca",
      "idiomaJogo": "lang",
      "nivel": "graduacao",
      "duracao": 10,
      "temas": [
        "antigenos",
        "adaptativa"
      ],
      "autores": [
        "Helder Nakaya"
      ],
      "pt": {
        "nome": "TetrisMHC",
        "subtitulo": "Apresente o antígeno",
        "chamada": "Encaixe proteínas em fileiras e descubra quais peptídeos chegam à superfície da célula.",
        "resumo": "Encaixe em fileiras as proteínas capturadas pela célula dendrítica. Cada fileira completa se desfaz em peptídeos. Alguns se ligam ao MHC II e chegam à membrana. Será que uma célula T CD4 vai reconhecer o complexo?",
        "aprende": [
          "Acompanhar o antígeno do endossomo até a superfície celular como peptídeo ligado ao MHC II",
          "Entender por que só alguns peptídeos são apresentados e apenas certos receptores de células T os reconhecem",
          "Relacionar o reconhecimento pela célula T CD4 à liberação de citocinas e à expansão clonal"
        ]
      },
      "en": {
        "nome": "TetrisMHC",
        "subtitulo": "Present the antigen",
        "chamada": "Fit proteins into rows and see which peptides make it to the cell surface.",
        "resumo": "Fit the proteins captured by a dendritic cell into rows. Each complete row breaks down into peptides. Some bind to MHC II and reach the cell surface. Will a CD4 T cell recognize the complex?",
        "aprende": [
          "Follow an antigen from the endosome to the surface as a peptide bound to MHC II",
          "Explain why only some peptides are presented and why only certain T cell receptors recognize them",
          "Connect recognition by CD4 T cells to cytokine release and clonal expansion"
        ]
      }
    },
    {
      "id": "arena",
      "url": "arena/",
      "capa": "capas/arena.webp",
      "publicado": "2026-09-28",
      "tipo": "estrategia",
      "idiomaJogo": "lang",
      "nivel": "graduacao",
      "duracao": 25,
      "temas": [
        "adaptativa",
        "inata",
        "vacinas",
        "tumor",
        "anticorpos"
      ],
      "autores": [
        "Luca Foggia",
        "Helder Nakaya"
      ],
      "pt": {
        "nome": "Memória Imune",
        "subtitulo": "Resposta primária vs. secundária",
        "chamada": "Posicione suas células de defesa. O que muda quando o mesmo invasor volta?",
        "resumo": "Posicione células imunes para defender o tecido de bactérias, vermes e tumores. Quando o invasor volta, a curva de anticorpos mostra como a memória acelera a resposta.",
        "aprende": [
          "Comparar resposta primária e secundária na curva de anticorpos",
          "Associar cada célula e citocina ao invasor que ela combate",
          "Entender como a vacinação induz memória e como o anti-PD-L1 pode ajudar a combater um tumor"
        ],
        "creditos": [
          {
            "papel": "Idealização e primeiro protótipo",
            "nome": "Luca Foggia"
          },
          {
            "papel": "Curadoria científica e evolução do jogo",
            "nome": "Helder Nakaya"
          }
        ]
      },
      "en": {
        "nome": "Immune Memory",
        "subtitulo": "Primary and secondary responses",
        "chamada": "Deploy your immune cells. What changes when the same invader returns?",
        "resumo": "Deploy immune cells to defend tissue against bacteria, worms and tumors. When an invader returns, watch the antibody curve to see how immune memory speeds up the response.",
        "aprende": [
          "Compare primary and secondary responses on the antibody graph",
          "Match immune cells and cytokines to the threats they counter",
          "Learn how vaccination builds memory and how anti-PD-L1 can help fight a tumor"
        ],
        "creditos": [
          {
            "papel": "Concept and first prototype",
            "nome": "Luca Foggia"
          },
          {
            "papel": "Scientific review and game development",
            "nome": "Helder Nakaya"
          }
        ]
      }
    },
    {
      "id": "immunorun",
      "url": "immunorun/",
      "capa": "capas/immunorun.webp",
      "publicado": "2026-10-04",
      "tipo": "arcade",
      "idiomaJogo": "lang",
      "nivel": "graduacao",
      "duracao": 8,
      "temas": [
        "infeccao",
        "inata",
        "adaptativa",
        "anticorpos",
        "inflamacao"
      ],
      "autores": [
        "Luca Foggia",
        "Helder Nakaya"
      ],
      "pt": {
        "nome": "ImmunoRun",
        "subtitulo": "Fuga bacteriana",
        "chamada": "Agora você é a bactéria. Pule e deslize para escapar de um macrófago faminto.",
        "resumo": "Você é uma bactéria tentando escapar de um macrófago. Pule, deslize e descubra como fagócitos, anticorpos e sinais inflamatórios participam da resposta à infecção. Jogue no modo arcade ou explore quatro etapas guiadas.",
        "aprende": [
          "Distinguir reconhecimento, fagocitose e eliminação",
          "Entender como IgG e C3b favorecem a captura",
          "Separar sinalização por TNF e proteção por biofilme"
        ],
        "creditos": [
          {
            "papel": "Idealização e primeiro protótipo",
            "nome": "Luca Foggia"
          },
          {
            "papel": "Finalização e curadoria científica",
            "nome": "Helder Nakaya"
          }
        ]
      },
      "en": {
        "nome": "ImmunoRun",
        "subtitulo": "Bacteria on the run",
        "chamada": "This time you’re the bacterium. Jump and slide to escape a hungry macrophage.",
        "resumo": "You are a bacterium on the run from a macrophage. Jump and slide past obstacles as you discover how phagocytes, antibodies and inflammatory signals respond to infection. Play in arcade mode or try four guided stages.",
        "aprende": [
          "Distinguish recognition, phagocytosis and elimination",
          "Explain how IgG and C3b help phagocytes catch bacteria",
          "Distinguish TNF signaling from the protective effect of a biofilm"
        ],
        "creditos": [
          {
            "papel": "Concept and first prototype",
            "nome": "Luca Foggia"
          },
          {
            "papel": "Game completion and scientific review",
            "nome": "Helder Nakaya"
          }
        ]
      }
    },
    {
      "id": "lumina",
      "url": "lumina/",
      "capa": "capas/lumina.webp",
      "publicado": "2026-10-05",
      "tipo": "simulacao",
      "idiomaJogo": "lang",
      "nivel": "medio",
      "duracao": 12,
      "temas": [
        "optogenetica"
      ],
      "autores": [
        "Helder Nakaya"
      ],
      "pt": {
        "nome": "Lúmina",
        "subtitulo": "Missões de Luz",
        "chamada": "Guie um verme e controle o ritmo de um coração com pulsos de luz.",
        "resumo": "Use a luz para guiar um verme, marcar o ritmo de um coração, estimular circuitos motores e reconhecer formas na retina. Ao longo de seis missões de optogenética, compare proteínas sensíveis à luz e descubra por que os controles experimentais importam.",
        "aprende": [
          "Relacionar luz, opsinas e atividade celular",
          "Explorar aplicações no movimento, no coração e na visão",
          "Comparar ativação, inibição e controles experimentais"
        ]
      },
      "en": {
        "nome": "Lúmina",
        "subtitulo": "Missions with light",
        "chamada": "Use pulses of light to steer a worm and set the pace of a beating heart.",
        "resumo": "Use light to guide a worm, set a heart’s rhythm, stimulate motor circuits and trace shapes on the retina. Across six optogenetics missions, compare light-sensitive proteins and discover why experimental controls matter.",
        "aprende": [
          "Connect light and opsins to changes in cell activity",
          "Explore applications in movement, heart function and vision",
          "Compare activation and inhibition with experimental controls"
        ]
      }
    },
    {
      "id": "hypha",
      "url": "hypha/",
      "capa": "capas/hypha.webp",
      "publicado": "2026-10-26",
      "tipo": "aventura",
      "idiomaJogo": "lang",
      "nivel": "graduacao",
      "duracao": 15,
      "temas": [
        "micologia"
      ],
      "autores": [
        "Pedro H. D. Santos",
        "Helder Nakaya"
      ],
      "pt": {
        "nome": "HYPHA",
        "subtitulo": "Do laboratório à sobrevivência",
        "chamada": "Guie as hifas de um fungo em busca de energia na madeira, numa folha de soja e numa rocha.",
        "resumo": "Você é um fungo em busca de energia. Explore madeira em decomposição, uma folha de soja e uma rocha com líquen. No laboratório, descubra a estratégia de cada habitat. Depois, guie suas hifas, colete recursos e use adaptações para sobreviver a desafios cada vez maiores.",
        "aprende": [
          "Distinguir decomposição, biotrofia e simbiose nos fungos",
          "Relacionar enzimas, haustórios e pigmentos a cada habitat",
          "Entender como água, nutrientes e defesas limitam o crescimento das hifas"
        ],
        "creditos": [
          {
            "papel": "Criação original — Hypha Lab e Hypha Run",
            "nome": "Prof. Pedro H. D. Santos"
          },
          {
            "papel": "Adaptação e integração dos jogos",
            "nome": "Helder Nakaya"
          }
        ]
      },
      "en": {
        "nome": "HYPHA",
        "subtitulo": "From lab to survival",
        "chamada": "Guide fungal hyphae in search of energy in wood, on a soybean leaf and on a rock.",
        "resumo": "You are a fungus in search of energy. Explore decaying wood, a soybean leaf and lichen on a rock. Discover which strategy works in each habitat in the lab. Then guide your hyphae, collect resources and adapt to increasingly difficult challenges.",
        "aprende": [
          "Distinguish decomposition, biotrophy and symbiosis in fungi",
          "Connect enzymes, haustoria and pigments to each habitat",
          "Understand how water, nutrients and defenses limit hyphal growth"
        ],
        "creditos": [
          {
            "papel": "Original creation — Hypha Lab and Hypha Run",
            "nome": "Prof. Pedro H. D. Santos"
          },
          {
            "papel": "Game adaptation and integration",
            "nome": "Helder Nakaya"
          }
        ]
      }
    },
    {
      "id": "cell-fate",
      "url": "cell-fate/",
      "capa": "capas/cell-fate.webp",
      "publicado": "2026-11-01",
      "tipo": "arcade",
      "idiomaJogo": "lang",
      "nivel": "graduacao",
      "duracao": 12,
      "temas": [
        "morte-celular"
      ],
      "autores": [
        "Helder Nakaya"
      ],
      "pt": {
        "nome": "Cell Fate",
        "subtitulo": "Pequena nave. Grandes destinos.",
        "chamada": "Pilote uma nave e siga pistas moleculares para identificar quatro tipos de morte celular.",
        "resumo": "Quatro vias de morte celular regulada em um arcade orbital. Identifique o mecanismo, aprenda a diferença entre ferroptose, apoptose, piroptose e necroptose e encare o desafio final.",
        "aprende": [
          "Reconhecer quatro mecanismos distintos de morte celular",
          "Relacionar os alvos do jogo aos mecanismos moleculares",
          "Investigar pistas e testes de resgate no desafio final"
        ],
        "creditos": [
          {
            "papel": "Concepção e desenvolvimento",
            "nome": "Helder Nakaya"
          },
          {
            "papel": "Laboratório",
            "nome": "CSBL"
          },
          {
            "papel": "Apoio",
            "nome": "SBI · Einstein"
          }
        ]
      },
      "en": {
        "nome": "Cell Fate",
        "subtitulo": "Small ship. Great destinies.",
        "chamada": "Pilot a spaceship and follow molecular clues to identify four ways a cell can die.",
        "resumo": "Four regulated cell death pathways in an orbital arcade. Identify the mechanism, learn how ferroptosis, apoptosis, pyroptosis and necroptosis differ, and face the final challenge.",
        "aprende": [
          "Recognize four distinct cell death mechanisms",
          "Connect in-game targets to molecular pathways",
          "Investigate clues and rescue assays in the final challenge"
        ],
        "creditos": [
          {
            "papel": "Concept and development",
            "nome": "Helder Nakaya"
          },
          {
            "papel": "Laboratory",
            "nome": "CSBL"
          },
          {
            "papel": "Support",
            "nome": "SBI · Einstein"
          }
        ]
      }
    },
    {
      "id": "neutrodoom",
      "url": "neutrodoom/",
      "capa": "capas/neutrodoom.webp",
      "publicado": "2026-11-11",
      "tipo": "acao",
      "idiomaJogo": "lang",
      "nivel": "graduacao",
      "duracao": 8,
      "temas": [
        "inata",
        "infeccao",
        "micologia"
      ],
      "autores": [
        "Helder Nakaya"
      ],
      "pt": {
        "nome": "NEUTRODOOM",
        "subtitulo": "Na linha de frente da imunidade",
        "chamada": "Na pele de um neutrófilo, enfrente sete ondas de bactérias e fungos sem destruir o tecido.",
        "resumo": "Você é um neutrófilo em um FPS retrô. Enfrente sete ondas rápidas de bactérias e Candida, proteja o tecido e tente superar seu recorde. Compare sua nota de defesa de 0 a 1.000 e compartilhe o resultado.",
        "aprende": [
          "Combinar fagocitose, grânulos, NETs e espécies reativas de oxigênio",
          "Distinguir invasores de células do próprio tecido",
          "Equilibrar eliminação de microrganismos e dano colateral"
        ]
      },
      "en": {
        "nome": "NEUTRODOOM",
        "subtitulo": "The frontline of immunity",
        "chamada": "Play as a neutrophil and fight seven waves of bacteria and fungi while protecting the tissue.",
        "resumo": "Become a neutrophil in a retro FPS. Face seven fast waves of bacteria and Candida, protect the tissue and beat your personal best. Compare your 0–1,000 defense rating and share your result.",
        "aprende": [
          "Combine phagocytosis, granules, NETs and reactive oxygen species",
          "Distinguish invaders from host tissue cells",
          "Balance microbial elimination against collateral damage"
        ]
      }
    },
    {
      "id": "coccichain",
      "url": "coccichain/",
      "capa": "capas/coccichain.webp",
      "publicado": "2026-11-15",
      "tipo": "arcade",
      "idiomaJogo": "lang",
      "nivel": "graduacao",
      "duracao": 10,
      "temas": [
        "infeccao",
        "inata",
        "adaptativa",
        "anticorpos"
      ],
      "autores": [
        "Helder Nakaya"
      ],
      "pt": {
        "nome": "CocciChain",
        "subtitulo": "Cresça em cadeia. Escape da defesa.",
        "chamada": "Colete glicose, alongue sua cadeia de bactérias e escape dos fagócitos.",
        "resumo": "Guie uma cadeia de cocos Gram-positivos por quatro fases, da garganta à válvula cardíaca. Consuma glicose para crescer, ative a cápsula e escape de fagócitos, anticorpos e antibióticos enquanto explora a ciência por trás das regras.",
        "aprende": [
          "Relacionar divisão bacteriana e formação de cadeias de cocos",
          "Explorar o papel da cápsula na evasão do reconhecimento imune e da fagocitose",
          "Entender como a opsonização favorece a captura de bactérias por fagócitos",
          "Distinguir mecanismos biológicos das simplificações do jogo"
        ]
      },
      "en": {
        "nome": "CocciChain",
        "subtitulo": "Grow your chain. Escape the defenses.",
        "chamada": "Collect glucose, grow your chain of bacteria and dodge the phagocytes.",
        "resumo": "Guide a chain of Gram-positive cocci through four levels, from the throat to a heart valve. Consume glucose to grow, activate your capsule, and escape phagocytes, antibodies, and antibiotics while exploring the science behind the rules.",
        "aprende": [
          "Connect bacterial division with the formation of chains of cocci",
          "Explore how the capsule helps bacteria evade immune recognition and phagocytosis",
          "Understand how opsonization helps phagocytes capture bacteria",
          "Distinguish biological mechanisms from the game's simplifications"
        ]
      }
    },
    {
      "id": "monocraft",
      "url": "monocraft/",
      "capa": "capas/monocraft.webp",
      "publicado": "2026-11-16",
      "tipo": "aventura",
      "idiomaJogo": "lang",
      "nivel": "graduacao",
      "duracao": 20,
      "temas": [
        "inata",
        "adaptativa",
        "infeccao",
        "antigenos",
        "inflamacao"
      ],
      "autores": [
        "Helder Nakaya"
      ],
      "pt": {
        "nome": "MonoCraft",
        "subtitulo": "Um mundo vivo. Seis missões.",
        "chamada": "Entre em um macrófago em 3D e explore as rotas de transporte da célula em seis missões.",
        "resumo": "Explore o interior de um macrófago em um mundo 3D de blocos. Investigue alvos, escolha rotas e transforme a célula ao longo de seis missões. Conheça pesquisadores da área e compartilhe sua taxa de acertos.",
        "aprende": [
          "Conectar transporte do fagossomo, lisossomos e mitofagia seletiva",
          "Explorar ubiquitinação, proteassomo e sinalização por TLR4",
          "Relacionar apresentação de antígenos em MHC II e ativação do inflamassoma NLRP3",
          "Distinguir processos biológicos das simplificações do jogo"
        ]
      },
      "en": {
        "nome": "MonoCraft",
        "subtitulo": "One living world. Six missions.",
        "chamada": "Step inside a 3D macrophage and explore its transport routes across six missions.",
        "resumo": "Explore the inside of a macrophage in a 3D voxel world. Investigate targets, choose pathways, and transform the cell across six missions. Meet researchers in the field and share your decision accuracy.",
        "aprende": [
          "Connect phagosome transport, lysosomes, and selective mitophagy",
          "Explore ubiquitination, the proteasome, and TLR4 signaling",
          "Connect MHC II antigen presentation and NLRP3 inflammasome activation",
          "Distinguish biological processes from game simplifications"
        ]
      }
    },
    {
      "id": "impossible-save",
      "url": "impossible-save/?v=7",
      "capa": "capas/impossible-save.webp",
      "publicado": "2026-11-24",
      "tipo": "arcade",
      "idiomaJogo": "lang",
      "nivel": "medio",
      "duracao": 3,
      "temas": [
        "autoimunidade"
      ],
      "autores": [
        "Helder Nakaya"
      ],
      "pt": {
        "nome": "A Defesa Impossível",
        "subtitulo": "Da barreira ao gol",
        "chamada": "Siga o impulso nervoso até a luva de Joana. Você consegue defender três de cinco pênaltis?",
        "resumo": "Joana, goleira que vive com esclerose múltipla, tem cinco pênaltis pela frente. Acompanhe o sinal nervoso até a luva e use o natalizumabe para bloquear a passagem de linfócitos T. A meta é defender três cobranças.",
        "aprende": [
          "Relacionar mielina, nós de Ranvier e condução saltatória",
          "Distinguir uma alteração visual de uma dificuldade de coordenação",
          "Entender como o local de uma lesão central influencia os sintomas da EM",
          "Explicar como o natalizumabe dificulta a entrada de linfócitos T no sistema nervoso central"
        ]
      },
      "en": {
        "nome": "The Impossible Save",
        "subtitulo": "From the barrier to the goal",
        "chamada": "Follow a nerve signal to Joana’s glove. Can you save three out of five penalties?",
        "resumo": "Joana, a goalkeeper living with multiple sclerosis, faces five penalties. Follow the nerve signal to her glove and use natalizumab to stop T cells from crossing the blood–brain barrier. Can you save three shots?",
        "aprende": [
          "Connect myelin and nodes of Ranvier to saltatory conduction",
          "Distinguish changes in vision from difficulties with coordination",
          "Relate the site of a central lesion to symptoms in MS",
          "Explain how natalizumab limits T cell entry into the central nervous system"
        ]
      }
    },
    {
      "id": "a-shape-to-remember",
      "url": "a-shape-to-remember/",
      "capa": "a-shape-to-remember/art/journey-cover.webp",
      "publicado": "2026-11-24",
      "tipo": "aventura",
      "idiomaJogo": "lang",
      "nivel": "graduacao",
      "duracao": 10,
      "temas": [
        "adaptativa",
        "infeccao",
        "anticorpos",
        "antigenos"
      ],
      "autores": [
        "Helder Nakaya"
      ],
      "pt": {
        "nome": "Uma Forma para Lembrar",
        "subtitulo": "Uma célula B pelo mapa dos tecidos",
        "chamada": "Guie uma célula B por um mundo de papel. Que forma ela vai reconhecer anos depois?",
        "resumo": "Guie sua célula B pela corrente sanguínea. Interaja com células de papel, encaixe um peptídeo no MHC II e procure a forma que a família da sua célula reconhece anos depois.",
        "aprende": [
          "Relacionar o contorno reconhecido pelo BCR ao antígeno intacto",
          "Acompanhar a apresentação de peptídeo no MHC II e a seleção no centro germinativo",
          "Distinguir células B de memória de plasmócitos de longa vida"
        ]
      },
      "en": {
        "nome": "A Shape to Remember",
        "subtitulo": "A B cell’s journey through the tissues",
        "chamada": "Guide a B cell through a world of paper. Which shape will it recognize years later?",
        "resumo": "Guide your B cell up the bloodstream. Meet folded-paper cells, fit a peptide into MHC II, and look for the shape your family remembers years later.",
        "aprende": [
          "Connect B-cell receptor specificity with recognition of intact antigen",
          "Follow peptide presentation on MHC II and selection in the germinal center",
          "Distinguish memory B cells from long-lived plasma cells"
        ]
      }
    },
    {
      "id": "innatefury",
      "url": "innatefury/",
      "capa": "innatefury/cover.webp",
      "publicado": "2026-12-13",
      "tipo": "acao",
      "idiomaJogo": "lang",
      "nivel": "graduacao",
      "duracao": 15,
      "temas": [
        "inata",
        "infeccao",
        "micologia",
        "inflamacao"
      ],
      "autores": [
        "Helder Nakaya"
      ],
      "pt": {
        "nome": "Innate Fury",
        "subtitulo": "Imunidade inata em ação",
        "chamada": "Escolha um neutrófilo ou um macrófago e enfrente 30 ondas de invasores, a sós ou em dupla.",
        "resumo": "Lute com NEO, o neutrófilo, ou MAC, o macrófago. Defenda seis regiões do corpo, da pele à corrente sanguínea. Enfrente 30 ondas e seis chefes. Jogue a sós ou compartilhe um código para jogar em dupla, em português ou inglês.",
        "aprende": [
          "Prender invasores nas redes extracelulares (NETs) de NEO",
          "Recrutar neutrófilos com a CXCL8 liberada por MAC",
          "Marcar alvos com C3b para facilitar a fagocitose",
          "Coletar IFN-γ, GM-CSF e TNF para ganhar poderes temporários"
        ],
        "creditos": [
          {
            "papel": "Concepção e desenvolvimento",
            "nome": "Helder Nakaya"
          },
          {
            "papel": "Apoio",
            "nome": "SBI · Einstein"
          }
        ]
      },
      "en": {
        "nome": "Innate Fury",
        "subtitulo": "Innate immunity in action",
        "chamada": "Choose a neutrophil or a macrophage and battle 30 waves of invaders solo or with a friend.",
        "resumo": "Play as NEO the neutrophil or MAC the macrophage. Defend six locations from the skin to the bloodstream across 30 waves and six bosses. Play solo or share a code for co-op. Play in English or Brazilian Portuguese.",
        "aprende": [
          "Trap invaders in NEO’s neutrophil extracellular traps (NETs)",
          "Recruit neutrophils with CXCL8 released by MAC",
          "Tag targets with C3b to facilitate phagocytosis",
          "Collect IFN-γ, GM-CSF and TNF for temporary boosts"
        ],
        "creditos": [
          {
            "papel": "Concept and development",
            "nome": "Helder Nakaya"
          },
          {
            "papel": "Support",
            "nome": "SBI · Einstein"
          }
        ]
      }
    },
    {
      "id": "alarme-nlrp3",
      "url": "alarme-nlrp3/",
      "capa": "capas/alarme-nlrp3.webp",
      "publicado": "2026-12-17",
      "tipo": "simulacao",
      "idiomaJogo": "flag",
      "nivel": "graduacao",
      "duracao": 8,
      "temas": [
        "inflamacao",
        "inata",
        "infeccao",
        "morte-celular"
      ],
      "autores": [
        "Helder Nakaya"
      ],
      "pt": {
        "nome": "Alarme NLRP3",
        "subtitulo": "Do priming à piroptose",
        "chamada": "Monte o inflamassoma e libere citocinas em três macrófagos. O relógio corre cada vez mais rápido.",
        "resumo": "Ative o inflamassoma em três macrófagos, cada vez mais rápido. Reconheça LPS, controle o efluxo de potássio, monte o complexo NLRP3–ASC–caspase-1 e libere citocinas através dos poros de gasdermina D. Encare 12 etapas com perguntas e desafios ou jogue no modo treino.",
        "aprende": [
          "Distinguir priming de ativação do inflamassoma NLRP3",
          "Relacionar LPS–TLR4, ATP–P2X7 e efluxo de K⁺ à sinalização do inflamassoma",
          "Montar o complexo NLRP3, ASC e pró-caspase-1",
          "Explicar a maturação de IL-1β e IL-18 e a piroptose mediada por gasdermina D"
        ],
        "creditos": [
          {
            "papel": "Coordenação",
            "nome": "Helder Nakaya"
          },
          {
            "papel": "Apoio",
            "nome": "SBI · Einstein"
          }
        ]
      },
      "en": {
        "nome": "NLRP3 Alarm",
        "subtitulo": "From priming to pyroptosis",
        "chamada": "Assemble the inflammasome and release cytokines in three macrophages as time runs short.",
        "resumo": "Activate the inflammasome in three macrophages under increasing time pressure. Recognize LPS, control potassium efflux, assemble the NLRP3–ASC–caspase-1 complex and release cytokines through gasdermin D pores. Face 12 stages with questions and challenges or play in practice mode.",
        "aprende": [
          "Distinguish priming from NLRP3 inflammasome activation",
          "Connect LPS–TLR4, ATP–P2X7 and K⁺ efflux to signaling",
          "Assemble the NLRP3, ASC and pro-caspase-1 complex",
          "Explain IL-1β and IL-18 maturation and gasdermin D-mediated pyroptosis"
        ],
        "creditos": [
          {
            "papel": "Coordination",
            "nome": "Helder Nakaya"
          },
          {
            "papel": "Support",
            "nome": "SBI · Einstein"
          }
        ]
      }
    },
    {
      "id": "flappy",
      "url": "flappy/",
      "capa": "capas/flappy.webp",
      "publicado": "2026-12-17",
      "tipo": "arcade",
      "idiomaJogo": "lang",
      "nivel": "medio",
      "duracao": 3,
      "temas": [
        "anticorpos",
        "adaptativa",
        "infeccao"
      ],
      "autores": [
        "Helder Nakaya"
      ],
      "pt": {
        "nome": "FlappY",
        "subtitulo": "O anticorpo voador",
        "chamada": "Voe entre os tecidos e capture vírus. Até onde seu anticorpo consegue chegar?",
        "resumo": "Toque para subir, passe pelas aberturas no tecido e capture os vírus verdes. Você começa com IgM. Consegue chegar à IgE sem esbarrar?",
        "aprende": [
          "Comparar as formas de IgM, IgG, IgA e IgE",
          "Reconhecer por que um anticorpo se liga a certos alvos e a outros não"
        ],
        "creditos": [
          {
            "papel": "Coordenação",
            "nome": "Helder Nakaya"
          },
          {
            "papel": "Apoio",
            "nome": "SBI · Einstein"
          }
        ]
      },
      "en": {
        "nome": "FlappY",
        "subtitulo": "The flying antibody",
        "chamada": "Fly through gaps in the tissue and catch viruses. How far can your antibody go?",
        "resumo": "Tap to rise, fly through gaps in the tissue and catch green viruses. You start with IgM. Can you reach IgE without crashing?",
        "aprende": [
          "Compare the shapes of IgM, IgG, IgA and IgE",
          "Discover why an antibody binds to some targets but not others"
        ],
        "creditos": [
          {
            "papel": "Coordination",
            "nome": "Helder Nakaya"
          },
          {
            "papel": "Support",
            "nome": "SBI · Einstein"
          }
        ]
      }
    },
    {
      "id": "imuno-fighters",
      "url": "imuno-fighters/?v=5",
      "capa": "capas/imuno-fighters.webp",
      "publicado": "2026-12-20",
      "tipo": "arcade",
      "idiomaJogo": "lang",
      "nivel": "graduacao",
      "duracao": 10,
      "temas": [
        "inata",
        "adaptativa",
        "inflamacao",
        "anticorpos"
      ],
      "autores": [
        "Helder Nakaya"
      ],
      "pt": {
        "nome": "Imuno Fighters",
        "subtitulo": "Luta celular em estilo arcade",
        "chamada": "Oito células imunes, quatro poderes cada. Encare o torneio ou desafie um amigo em um duelo online.",
        "resumo": "Escolha uma das oito células do sistema imune e enfrente as outras em um torneio de luta arcade. Cada célula tem poderes inspirados em mecanismos imunológicos. Jogue contra a máquina, em dupla no teclado ou em duelo online por código. Os combates são fictícios: no organismo, as células cooperam.",
        "aprende": [
          "Reconhecer funções de células da imunidade inata e adaptativa",
          "Associar habilidades como NETs, fagocitose e perforina aos mecanismos de defesa",
          "Distinguir as metáforas do combate das funções reais do sistema imune"
        ],
        "creditos": [
          {
            "papel": "Coordenação",
            "nome": "Helder Nakaya"
          },
          {
            "papel": "Apoio",
            "nome": "SBI · Einstein"
          }
        ]
      },
      "en": {
        "nome": "Imuno Fighters",
        "subtitulo": "Arcade-style cellular fighting",
        "chamada": "Eight immune cells, four powers each. Take on the tournament or challenge a friend to an online duel.",
        "resumo": "Choose one of eight immune cells and take on the others in an arcade fighting tournament. Each cell has powers inspired by immunological mechanisms. Play against the CPU, share a keyboard, or battle online with a room code. The fights are fictional: immune cells cooperate in the body.",
        "aprende": [
          "Recognize the roles of innate and adaptive immune cells",
          "Connect abilities such as NETs, phagocytosis and perforin to immune defense mechanisms",
          "Distinguish fighting-game metaphors from real immune cell functions"
        ],
        "creditos": [
          {
            "papel": "Coordination",
            "nome": "Helder Nakaya"
          },
          {
            "papel": "Support",
            "nome": "SBI · Einstein"
          }
        ]
      }
    },
    {
      "id": "imuno-kart",
      "url": "imuno-kart/?v=1.3",
      "capa": "capas/imuno-kart.webp",
      "publicado": "2026-12-21",
      "tipo": "arcade",
      "idiomaJogo": "lang",
      "nivel": "medio",
      "duracao": 17,
      "temas": [
        "inata",
        "adaptativa",
        "infeccao",
        "inflamacao"
      ],
      "autores": [
        "Helder Nakaya"
      ],
      "pt": {
        "nome": "Imuno Kart",
        "subtitulo": "Corrida de células imunes",
        "chamada": "Desvie das hemácias, atravesse as válvulas da linfa e use a habilidade da sua célula para ultrapassar. Corra a sós ou em dupla.",
        "resumo": "Corra com uma das seis células imunes em oito pistas, no traçado original ou espelhado. O modo Kids oferece direção assistida, adversários mais lentos, turbos automáticos e uma Copa de oito etapas. Jogue também no Grande Prêmio ou na Copa de 16 etapas, em tela dividida ou em uma sala online. Termine o campeonato e compartilhe sua pontuação.",
        "aprende": [
          "Relacionar neutrófilos e macrófagos à fagocitose de bactérias",
          "Reconhecer o papel das células NK e dos linfócitos T CD8 na eliminação de células infectadas",
          "Explorar o trajeto entre a circulação, o tecido inflamado, os vasos linfáticos e o linfonodo"
        ],
        "creditos": [
          {
            "papel": "Coordenação",
            "nome": "Helder Nakaya"
          },
          {
            "papel": "Apoio",
            "nome": "SBI · Einstein"
          }
        ]
      },
      "en": {
        "nome": "Imuno Kart",
        "subtitulo": "Immune cells on the racetrack",
        "chamada": "Dodge red blood cells, slip through lymphatic valves and use your cell’s skill to overtake. Race solo or with a friend.",
        "resumo": "Race as one of six immune cells across eight tracks, each with a mirror layout. Kids mode offers steering assistance, slower opponents, automatic boosts and an eight-stage Cup. Try the Grand Prix or 16-stage Cup, split-screen or online racing. Finish a championship and share your score.",
        "aprende": [
          "Learn how neutrophils and macrophages engulf bacteria",
          "Recognize how NK cells and CD8 T cells eliminate infected cells",
          "Explore the route through blood, inflamed tissue, lymphatic vessels and a lymph node"
        ],
        "creditos": [
          {
            "papel": "Coordination",
            "nome": "Helder Nakaya"
          },
          {
            "papel": "Support",
            "nome": "SBI · Einstein"
          }
        ]
      }
    },
    {
      "id": "dj-rag",
      "url": "dj-rag/",
      "capa": "capas/dj-rag.webp",
      "publicado": "2026-12-21",
      "tipo": "quebra-cabeca",
      "idiomaJogo": "lang",
      "nivel": "graduacao",
      "duracao": 8,
      "temas": [
        "adaptativa",
        "anticorpos",
        "autoimunidade"
      ],
      "autores": [
        "Helder Nakaya"
      ],
      "pt": {
        "nome": "DJ RAG",
        "subtitulo": "Recombinação V(D)J no ritmo da música",
        "chamada": "Misture V, D e J no ritmo da batida. Quais antígenos suas células B vão reconhecer na pista?",
        "resumo": "Cada receptor de célula B vira uma faixa. Combine segmentos de DNA, sele a junção no tempo certo e tente resgatar células autorreativas trocando a cadeia leve. Quando a pista abrir, aposte em qual faixa vai reconhecer o primeiro antígeno.",
        "aprende": [
          "Aplicar a regra 12/23 ao rearranjo da cadeia pesada das imunoglobulinas",
          "Relacionar a adição de bases pela TdT à diversidade das junções e à fase de leitura",
          "Distinguir uma segunda tentativa na cadeia pesada da edição da cadeia leve",
          "Entender por que o repertório se forma antes do encontro com o antígeno"
        ],
        "creditos": [
          {
            "papel": "Concepção e coordenação",
            "nome": "Helder Nakaya"
          },
          {
            "papel": "Apoio",
            "nome": "SBI · Einstein"
          }
        ]
      },
      "en": {
        "nome": "DJ RAG",
        "subtitulo": "V(D)J recombination to the beat",
        "chamada": "Mix V, D and J to the beat. Which antigens will your B cells recognise on the dance floor?",
        "resumo": "Each B-cell receptor becomes a track. Combine DNA segments, seal the junction on the beat and try to rescue self-reactive cells by changing the light chain. When the doors open, predict which track will recognise the first antigen.",
        "aprende": [
          "Apply the 12/23 rule to immunoglobulin heavy-chain rearrangement",
          "Connect the bases added by TdT to junctional diversity and reading frame",
          "Distinguish a second heavy-chain attempt from light-chain editing",
          "Understand why the repertoire forms before an encounter with an antigen"
        ],
        "creditos": [
          {
            "papel": "Concept and coordination",
            "nome": "Helder Nakaya"
          },
          {
            "papel": "Supported by",
            "nome": "SBI · Einstein"
          }
        ]
      }
    },
    {
      "id": "segundo-folego",
      "url": "segundo-folego/",
      "capa": "capas/segundo-folego.webp",
      "publicado": "2026-12-21",
      "tipo": "estrategia",
      "idiomaJogo": "lang",
      "nivel": "graduacao",
      "duracao": 5,
      "temas": [
        "tumor",
        "adaptativa",
        "infeccao"
      ],
      "autores": [
        "Helder Nakaya"
      ],
      "pt": {
        "nome": "Segundo Fôlego",
        "subtitulo": "Exaustão de células T",
        "chamada": "Até quando vale insistir no ataque? Guie as células T, alterne os alvos e saiba quando soltar.",
        "resumo": "Leve suas células T CD8+ de uma infecção aguda ao interior de um tumor. Ataques prolongados podem levar à exaustão. Na última fase, use a biópsia simulada para escolher uma estratégia de imunoterapia e repita o caso para comparar os resultados.",
        "aprende": [
          "Distinguir estímulo passageiro e perda persistente de função nas células T",
          "Entender como as progenitoras TCF1+ ajudam a sustentar a resposta",
          "Comparar o bloqueio de PD-1 e CTLA-4 com a terapia com linfócitos infiltrantes de tumor (TILs)"
        ],
        "creditos": [
          {
            "papel": "Criação e coordenação",
            "nome": "Helder Nakaya"
          },
          {
            "papel": "Apoio",
            "nome": "SBI · Einstein"
          }
        ]
      },
      "en": {
        "nome": "Second Wind",
        "subtitulo": "T cell exhaustion",
        "chamada": "How long should you keep attacking? Lead your T cells, switch targets and time your release.",
        "resumo": "Guide CD8+ T cells from an acute infection into a tumor. Prolonged attacks can lead to exhaustion. In the final phase, use a simulated biopsy to choose an immunotherapy strategy, then replay the case to compare outcomes.",
        "aprende": [
          "Distinguish brief stimulation from lasting loss of T cell function",
          "Explore how TCF1+ progenitors help sustain an immune response",
          "Compare PD-1 and CTLA-4 blockade with tumor-infiltrating lymphocyte (TIL) therapy"
        ],
        "creditos": [
          {
            "papel": "Game design and coordination",
            "nome": "Helder Nakaya"
          },
          {
            "papel": "Support",
            "nome": "SBI · Einstein"
          }
        ]
      }
    }
  ]
};
