# immuno.games

Jogos gratuitos para ensinar e aprender imunologia. Site estático, sem framework ou dependências de execução — só HTML, CSS e um
catálogo em JavaScript. O GitHub Pages usa Jekyll apenas para preparar a
publicação e respeitar as exclusões definidas em `_config.yml`.

---

## Como publicar no GitHub Pages

**1. Criar o repositório**

Crie um repositório **público** (o GitHub Pages só é gratuito em repositórios
públicos) e suba todos estes arquivos na raiz.

```bash
git init
git add .
git commit -m "Primeira versão do immuno.games"
git branch -M main
git remote add origin https://github.com/SEU-USUARIO/immuno-games.git
git push -u origin main
```

**2. Ligar o Pages**

Em `Settings` → `Pages`, escolha *Deploy from a branch*, branch `main`, pasta `/ (root)`.

**3. Registrar o domínio no GitHub ANTES de mexer no DNS**

Ainda em `Settings` → `Pages`, campo *Custom domain*: digite `immuno.games` e salve.

> Faça nesta ordem. Se você apontar o DNS antes de registrar o domínio no GitHub,
> outra pessoa pode reivindicar o domínio e hospedar um site nele.

**4. Configurar o DNS na GoDaddy**

Em *Meus produtos* → `immuno.games` → **DNS** → *Gerenciar zonas*.
Apague os registros `A` e `CNAME` que a GoDaddy cria sozinha (o
estacionamento `@` e o `www`) e crie estes seis:

| Tipo  | Nome | Valor                  |
|-------|------|------------------------|
| A     | @    | 185.199.108.153        |
| A     | @    | 185.199.109.153        |
| A     | @    | 185.199.110.153        |
| A     | @    | 185.199.111.153        |
| CNAME | www  | SEU-USUARIO.github.io  |

O `.` final no CNAME a GoDaddy coloca sozinha. TTL padrão (1 hora) serve.

**5. Ativar o HTTPS**

Espere o DNS propagar — em geral 15 minutos, mas pode levar até 24 horas.
Confira com:

```bash
dig immuno.games +short          # deve listar os quatro IPs
dig www.immuno.games +short      # deve mostrar SEU-USUARIO.github.io
```

Só **depois** que os dois resolverem, volte em `Settings` → `Pages` e marque
*Enforce HTTPS*. Se marcar antes, o certificado sai cobrindo só um dos dois
endereços e você terá que removê-lo e recriar o domínio para forçar a reemissão.

---

## Como adicionar um jogo novo

Três passos. A página inicial **não** precisa ser editada.

1. Crie a pasta com o jogo: `nome-do-jogo/index.html`
2. Coloque a capa em `capas/nome-do-jogo.webp` (proporção 3:2 ou mais alta)
3. Acrescente uma entrada no array `jogos` do `jogos.js`:

```json
{
  "id": "nome-do-jogo",
  "url": "nome-do-jogo/",
  "capa": "capas/nome-do-jogo.webp",
  "publicado": "2026-08-03",
  "tipo": "estrategia",
  "idiomaJogo": "lang",
  "nivel": "graduacao",
  "duracao": 10,
  "temas": ["vacinas"],
  "autores": ["Fulano de Tal"],
  "pt": {
    "nome": "Nome do Jogo",
    "subtitulo": "Subtítulo curto",
    "chamada": "Uma frase de até 105 caracteres para o cartão.",
    "resumo": "Duas ou três frases sobre o que o jogo faz.",
    "aprende": [
      "Primeiro objetivo de aprendizagem",
      "Segundo objetivo"
    ]
  },
  "en": {
    "nome": "Game title",
    "subtitulo": "Short subtitle",
    "chamada": "One short sentence for the card.",
    "resumo": "Describe what the player does.",
    "aprende": ["First objective", "Second objective"]
  }
}
```

Os valores de `nivel` e `temas` precisam existir nos dicionários `niveis` e
`temas`, no topo do mesmo arquivo. Para criar um tema novo, some uma linha lá.

**Créditos por papel (opcional).** Quando o jogo tem mais de um autor com papéis
diferentes, acrescente `creditos` dentro do bloco do idioma. A ficha passa a
mostrar cada papel com o nome embaixo (no lugar da lista simples de `autores`,
que continua valendo para a busca). Exemplo do `arena`:

```json
"creditos": [
  { "papel": "Idealização e primeiro protótipo", "nome": "Luca Foggia" },
  { "papel": "Curadoria científica e evolução do jogo", "nome": "Helder Nakaya" }
]
```

> **Atenção à vírgula.** As entradas são separadas por vírgula, e a última
> **não** leva vírgula depois. Um erro de sintaxe aqui deixa a página inicial
> em branco. Se isso acontecer, abra o console do navegador com F12 — ele
> aponta a linha exata.

Use o formato AAAA-MM-DD para a data da primeira publicação. Inclua cada jogo ao final da lista. Em um mesmo dia, a última entrada aparece primeiro na ordem padrão. A placa mostra até 96 jogos em posições estáveis. O catálogo não tem esse limite.

## Idiomas e filtros

O seletor PT/EN mantém os filtros. Para compartilhar a página em inglês use `https://immuno.games/?lang=en`. O campo `idiomaJogo` aceita `pt` para um jogo só em português, `interno` para o seletor do próprio jogo, `lang` para jogos que aceitam `?lang=en` ou `?lang=pt` e `flag` para `?en` ou `?pt`.

O gênero em `tipo` deve aparecer em `tipos`. O primeiro item em `temas` é o assunto do cartão. Todos os assuntos aparecem na ficha e nos filtros. Crie os rótulos em pt e en. Execute `node verification/catalog-test.cjs` antes de publicar.

## Comunidade

A página consulta a implantação do Apps Script configurada em `home.js`. A integração só devolve os totais por jogo. Sugestões, chaves de curtidas e inscrições ficam na planilha privada. A deduplicação usa a chave derivada pelo navegador ao curtir, com uma segunda transformação no serviço. Redes com IP compartilhado podem ter uma única curtida por jogo.

Mantenha `const CATALOGO =` seguido de JSON estrito, sem comentários internos ou vírgulas finais. O serviço consulta o catálogo a cada cinco minutos. Para um novo ID visível, confere a página do jogo e registra o lançamento. Só os inscritos confirmados recebem os avisos. Se a cota acabar, os envios restantes aguardam a renovação. Preserve IDs ao editar ou reordenar jogos. Para preparar um rascunho, use `"oculto": true`. Oculte o rascunho até a publicação definitiva.

---

## Rodar localmente

Basta abrir o `index.html` com duplo clique — funciona direto, sem servidor.

É por isso que o catálogo é um arquivo `.js` e não `.json`: navegadores
bloqueiam a leitura de JSON via `file://`, mas carregam scripts normalmente.
O conteúdo dentro das chaves segue a mesma sintaxe de JSON.

---

## Estrutura

```
.
├── index.html          página inicial (catálogo)
├── jogos.js            catálogo — a única coisa que muda ao publicar um jogo
├── 404.html
├── CNAME               immuno.games
├── _config.yml        exclui da publicação os cursos arquivados
├── capas/
│   ├── imunotropa.webp
│   └── arena.webp
├── imunotropa/
│   └── index.html      o jogo, arquivo único e autossuficiente
└── arena/
    └── index.html      Memória Imune (resposta primária vs. secundária), arquivo único
```

## Cursos de transcriptômica arquivados

Em 1 de novembro de 2026, os dois cursos abaixo foram retirados do catálogo e da
publicação em immuno.games para serem repensados como jogos. O código, os
materiais, os créditos e as verificações continuam preservados neste repositório:

- [Single-cell Transcriptomics](single-cell/) — versão original em inglês, com workflows 10x e Seurat.
- [Spatial Transcriptomics](spatial/) — versão original em inglês, com lições ilustradas. Créditos: Marcos Toquetão e CSBL.

As pastas `single-cell/` e `spatial/` estão excluídas da publicação em
`_config.yml`; seus endereços antigos retornam a página 404 do site. Não adicione
`.nojekyll` na raiz: isso desativaria as exclusões e republicaria os cursos.
Os arquivos originais podem ser consultados no GitHub ou executados localmente.
Para republicar uma versão reformulada, remova sua exclusão em `_config.yml` e
adicione a nova entrada em `jogos.js`.

### Documentação das versões arquivadas

Both courses are static and self-contained. Progress is stored separately in the browser for each course; learners can export and import it. Upload each complete course folder, including its assets. See the README and attribution files inside each folder. Allow roughly 60-90 minutes for a first pass, with optional deeper reading and exercises.

### Course update - platform context and knowledge journeys

The single-cell introduction briefly compares 10x Chromium droplets, BD Rhapsody nanowells and Illumina PIPseq partitions, while retaining the worked Seurat example. Pseudo-bulk explicitly preserves biological replication and raw count aggregation.

Both courses now show a knowledge-progress diagram with five block regions and a visible final goal. Progress comes from existing quiz records; course identifiers and saved-progress versions are unchanged. Diagrams represent learning milestones, not measured biology. Run `node verification/single-cell.cjs`, `node verification/spatial.cjs` and `node verification/journey.cjs` for the content, route-rendering and progress-rule checks. These checks do not test browser layout.

### UI/UX revision - 2026-09-08

The two transcriptomics courses now use quieter reading layouts, collapsible course blocks, separate one-question quiz screens and a three-expression cell guide. Previous/next and return links remain explicit on narrow screens. Each confirmed answer and submitted assessment is saved once. Reviewing an error advances exploration without XP; optional block checks use different questions, and a failed final has one separate recovery set. Existing achievements remain compatible. See `verification/UX-REVIEW.md` for the exact behavior and browser-test scope.
