# Briefing — Retrospectiva 2026 King Marketing

> Documento para o Claude Code. Leia inteiro antes de começar. Decisões marcadas como **[DECIDIDO]** não devem ser alteradas sem perguntar. Itens **[PROVISÓRIO]** podem ser ajustados.

---

## 1. Visão geral

Um site animado **por cliente**, estilo Spotify Wrapped, com a retrospectiva de 2026 de cada cliente da King Marketing (agência de marketing em Marília/SP).

- **40 clientes**, **3 atendimentos** (cada cliente tem um atendimento fixo).
- Enviado **por link no WhatsApp**, então o design é **mobile first** (o cliente vai abrir no navegador interno do WhatsApp).
- **Prazo:** envio na semana de 7/12/2026.
- **Só português.**
- **Tom:** moderno, humanizado e bem-humorado, mas sem exagero (público do interior). **O humor é sobre o ano e sobre o próprio atendimento. Nunca zoar o cliente.** [DECIDIDO]

Um único template, alimentado por planilhas (CSV) preenchidas pelo atendimento. O build gera uma página estática por cliente.

---

## 2. Decisões já tomadas

| Tema | Decisão |
|---|---|
| Período | Ano de 2026 **ou** desde o mês em que o cliente entrou (`mes_inicio`). |
| Comparação com 2025 | **Não tem.** Nada de "crescemos X%". |
| Métricas | Variam por cliente. **A página mostra só as métricas preenchidas.** Campo vazio ou zero = bloco não aparece. |
| Privacidade | URL com código aleatório (`/retro/padaria-do-ze-k7x2m9`), `noindex`, sem sitemap, sem página que liste os clientes. |
| Card compartilhável | Só números "de orgulho": alcance, novos seguidores, conteúdos, melhor post. **Nunca** vendas, faturamento, ROAS, leads. |
| Carta do atendimento | Texto padrão (abaixo) com campos personalizados. |
| Números da relação | Podem ser inventados com exagero óbvio de humor. Se vierem vazios, usar o banco de exageros (seção 4.2). |
| Melhor post | Atendimento escolhe e envia o print. Se não escolher, usar o post de maior métrica informada. Entra como **imagem (print)**. |
| Política / Copa / eleições | Nenhum cliente teve campanha política. Eleições, Copa e El Niño entram **só como "eventos que fizeram o ano voar"**. Nada de candidato, partido, resultado ou placar. |
| Encerramento | Assinatura do atendimento + King, com chamada para 2027. |
| Hospedagem | Domínio da King, em `kingmarketing.com.br/retro/`. A própria King cuida do servidor. |
| Analytics | **Não tem.** Nenhum script de rastreamento. |

---

## 3. Dados (entrada)

Duas planilhas em `dados/`. O atendimento preenche no Excel/Google Sheets e exporta como CSV (UTF-8, separador vírgula).

### 3.1 `dados/atendimentos.csv` — 1 linha por atendimento (3 linhas)

| Coluna | Obrigatório | Exemplo |
|---|---|---|
| `nome` | sim | Mariana |
| `cargo_oficial` | sim | Atendimento |
| `cargo_real` | sim | Psicóloga de cliente nas horas vagas |
| `selfie_arquivo` | sim | `mariana.jpg` (em `imagens/atendimentos/`) |
| `musica_titulo` | sim | Nome da música |
| `musica_artista` | sim | Nome do artista |
| `musica_spotify_url` | não | `https://open.spotify.com/track/...` |
| `hobby_ou_vicio` | sim | Café às 15h e série coreana |
| `coisa_que_nao_sabe` | sim | Já fui campeã de soletrando na escola |
| `frase_padrao` | sim | Vou verificar e te retorno |
| `whatsapp` | sim | 5514999999999 |

### 3.2 `dados/clientes.csv` — 1 linha por cliente (40 linhas)

**Identificação**

| Coluna | Obrigatório | Observação |
|---|---|---|
| `nome_cliente` | sim | Nome interno/legal |
| `nome_exibicao` | sim | Como o cliente é chamado no texto ("Padaria do Zé") |
| `atendimento` | sim | Igual à coluna `nome` de `atendimentos.csv` |
| `mes_inicio` | sim | 1 a 12. Use 1 se o cliente está desde janeiro (ou antes) |
| `logo_arquivo` | não | Em `imagens/clientes/` |

**Métricas** (todas opcionais, apenas números, sem ponto de milhar: `32000`, decimais com vírgula ou ponto)

`conteudos_publicados`, `alcance`, `visualizacoes`, `engajamento`, `curtidas`, `comentarios`, `compartilhamentos`, `visitas_perfil`, `novos_seguidores`, `cliques_link`, `conversas_iniciadas`, `leads`, `vendas`, `faturamento` (em R$), `roas`

**Melhor post**

| Coluna | Obrigatório | Observação |
|---|---|---|
| `melhor_post_arquivo` | sim | Print em `imagens/posts/` |
| `melhor_post_destaque` | não | Ex.: "48 mil pessoas alcançadas" |

**Números da relação** (opcionais, podem ser exagerados de propósito)

`rel_mensagens`, `rel_audio_mais_longo_min`, `rel_resposta_mais_tarde` (ex.: `23:47`), `rel_emoji`, `rel_frase_vezes`

> Se `rel_*` estiver vazio, sortear do banco de exageros (seção 4.2) de forma **determinística** (seed = slug do cliente), para o número não mudar a cada build.

### 3.3 Imagens

```
imagens/
  atendimentos/   selfies (jpg/png)
  clientes/       logos (png/svg, fundo transparente se possível)
  posts/          prints do melhor post
  elementos/      objetos 3D/ilustrações (ver seção 5.3)
```

### 3.4 Validação (obrigatório)

Script `npm run validar` que, antes do build:
- confere colunas obrigatórias, números válidos, `mes_inicio` entre 1 e 12;
- confere se todo arquivo de imagem citado existe;
- confere se todo `atendimento` existe em `atendimentos.csv`;
- lista, por cliente, **quais seções/métricas vão aparecer**;
- avisa (sem travar) cliente com menos de 3 métricas.

Saída legível para não programadores (ex.: `✗ Padaria do Zé: falta o print do melhor post`).

---

## 4. Roteiro tela a tela

Cada "tela" ocupa a altura da viewport no celular. A rolagem conduz a história. Placeholders entre `{chaves}`.

### 4.0 Abertura (loading)
- Fundo preto, logo King amarela, barra de carregamento.
- Texto: **"Carregando seu 2026…"** → **"Calma, foi muita coisa."**

### 4.1 Introdução — "Que ano, hein?"

Tela 1:
> **Seja bem-vindo à sua retrospectiva, {nome_exibicao}.**
> Aqui a gente vai falar sobre o seu ano…
> **…e que ano, hein?**

Tela 2 (meses e eventos "voando", tipografia gigante, ritmo acelerando com o scroll):
> JANEIRO.
> FEVEREIRO.
> CARNAVAL?
> COPA?!
> BRASIL, CALMA.
> EL NIÑO?!
> ELEIÇÕES?!
> **COMO ASSIM JÁ É NATAL?**

- Se `mes_inicio > 1`: os meses anteriores aparecem apagados/riscados, e quando chega o mês de entrada surge um selo: **"{MÊS}: VOCÊ CHEGOU. 👑"**. A partir dali o texto fala "desde que você chegou".
- **Proibido:** citar time, placar, candidato, partido ou resultado.

Tela 3 (transição):
> No meio de tanta coisa acontecendo, alguém segurou as pontas do seu Instagram.
> **Prazer, sou eu.**

### 4.2 Carta do atendimento

Formato de carta, primeira pessoa, com a selfie como "foto de crachá/polaroid" levemente torta.

> **Oi, {nome_exibicao}!**
>
> Eu sou {nome}. No papel, sou **{cargo_oficial}**. Na prática, **{cargo_real}**.
>
> Esse ano a minha trilha sonora foi **{musica_titulo}**, de {musica_artista}. *(player do Spotify se houver URL)*
>
> Meu hobby (ou vício, a gente não julga) foi **{hobby_ou_vicio}**.
>
> E uma coisa que você não sabe sobre mim: **{coisa_que_nao_sabe}**.

Bloco "Nossos números" (cards estilo bento, com tom de exagero assumido):
- **{rel_mensagens}** mensagens trocadas *(e contando)*
- Áudio mais longo: **{rel_audio_mais_longo_min} minutos** *(virou podcast)*
- Resposta mais tarde: **{rel_resposta_mais_tarde}** *(atendimento King não dorme, só cochila)*
- Emoji oficial da nossa amizade: **{rel_emoji}**
- Frase que eu mais te falei: **"{frase_padrao}"** — **{rel_frase_vezes}x**

**Banco de exageros** (quando `rel_*` vier vazio):
- `rel_mensagens`: 4.812 · 7.209 · 9.999+ · 12.347
- `rel_audio_mais_longo_min`: 7 · 9 · 11 · 14
- `rel_resposta_mais_tarde`: 23:47 · 00:12 · 01:03
- `rel_emoji`: 👑 · 🙏 · 🚀 · 😂 · ❤️
- `rel_frase_vezes`: 47 · 83 · 112 · 300+

> Importante: o exagero é sempre sobre o **atendimento** ("virei podcast", "não durmo"), nunca insinua que o cliente é chato, demorado ou que dá trabalho.

Fechamento da carta (transição):
> Mas chega de falar de mim.
> **Hoje a noite é sua.**
> Ajeita a coroa, que o tapete já tá estendido. 👑

### 4.3 A coroação — "Man of the hour"

Clima de noite de gala/coroação: tapete, holofote, coroa, peça de rei do xadrez (combina com o tema de realeza e xadrez da King).

Tela de abertura:
> **SENHORAS E SENHORES…**
> com vocês, a estrela de 2026:
> **{NOME_EXIBICAO}** 👑

Depois, **uma métrica por tela** (número enorme, contando do zero até o valor ao entrar na tela) + frase de apoio. Ordem fixa, pulando o que não existir:

| Métrica | Título | Frase de apoio (exemplos — usar 1) |
|---|---|---|
| `conteudos_publicados` | CONTEÚDOS PUBLICADOS | "Foi post, story e reels que não acabava mais." |
| `alcance` | PESSOAS ALCANÇADAS | "Dava pra lotar o Maracanã {alcance/78000} vezes." (só se ≥ 1; senão "Isso é muita gente olhando pra você.") |
| `visualizacoes` | VISUALIZAÇÕES | "Sua marca foi vista mais que reprise na TV." |
| `visitas_perfil` | VISITAS AO PERFIL | "Teve gente que passou, olhou e voltou. Duas vezes." |
| `novos_seguidores` | NOVOS SEGUIDORES | "Uma cidade pequena inteira resolveu te acompanhar." (≥ 2.000) / "Cada um deles escolheu você." (< 2.000) |
| `engajamento` | INTERAÇÕES | "Ninguém ficou indiferente." |
| `curtidas` | CURTIDAS | "Se cada curtida fosse um pão de queijo, ninguém passava fome nessa agência." |
| `comentarios` | COMENTÁRIOS | "Teve conversa, teve elogio, teve marcação de amigo." |
| `compartilhamentos` | COMPARTILHAMENTOS | "Gente mostrando você pra outras pessoas. Isso não tem preço." |
| `cliques_link` | CLIQUES NO LINK | "Não foi só olhar, foi clicar." |
| `conversas_iniciadas` | CONVERSAS INICIADAS | "Seu WhatsApp não teve paz. Ainda bem." |
| `leads` | CONTATOS QUALIFICADOS | "Gente levantando a mão e dizendo: eu quero." |
| `vendas` | VENDAS | "Agora sim a gente tá falando a língua do rei." |
| `faturamento` | FATURAMENTO | Tela especial: rufar de tambores, suspense, confete. "O momento mais esperado da noite." |
| `roas` | RETORNO SOBRE INVESTIMENTO | "Cada R$ 1 investido virou R$ {roas}." |

Regras:
- Formatação pt-BR: `3,2 mi`, `48,5 mil`, `R$ 1,2 mi`, `ROAS 7,4x`.
- Frases com faixas (ex.: seguidores) usam a versão adequada ao número, para nunca soar irônico com número pequeno.
- Números pequenos não ganham tom de deboche. Na dúvida, usar a frase neutra.

Tela de resumo da coroação: grid bento com todas as métricas exibidas, em cards de cores chapadas e borda grossa.

### 4.4 O post do ano + card compartilhável

Tela "O post do ano":
> **E O PRÊMIO DE POST DO ANO VAI PARA…**
> *(print do post aparece com moldura de troféu/holofote)*
> {melhor_post_destaque}

Card compartilhável (formato 9:16, 1080×1920):
- Logo King + "RETROSPECTIVA 2026"
- {nome_exibicao} 👑
- Até 3 números de orgulho, nesta prioridade: `alcance` → `novos_seguidores` → `visualizacoes` → `conteudos_publicados` → `engajamento`
- Miniatura do melhor post
- Rodapé: "feito com 👑 pela King Marketing"

Botões: **Baixar imagem** e **Compartilhar** (Web Share API com arquivo quando suportado; senão, só baixar).

### 4.5 Encerramento

> 2026 foi histórico. Mas, cá entre nós…
> **2027 vai ser ainda maior.**
> Bora pra próxima? 🚀
>
> Com carinho,
> **{nome}** e todo o time **King Marketing** 👑

Botão: **"Responder pro(a) {nome}"** → `https://wa.me/{whatsapp}?text=Vi minha retrospectiva! 👑`

---

## 5. Direção visual

### 5.1 Referências
- **Spotify Wrapped:** telas cheias, números gigantes, cores fortes, frases curtas, card final compartilhável.
- **Slush (lapa.ninja/post/slush):** tipografia display condensada e inclinada em caixa alta, objetos 3D brincalhões flutuando por cima do texto, faixas de letreiro (marquee) inclinadas entre seções, cards arredondados com borda grossa e cores chapadas, seções como painéis arredondados sobre fundo escuro. (Print em `referencias/referencia-slush.jpg`. Prévia dos elementos sobre fundo escuro em `referencias/previa-elementos.png`.)
- **Identidade King:** fundo escuro `#1d1d1b`, amarelo de destaque, tema de realeza e xadrez (rei, coroa, tabuleiro, cheque-mate).

### 5.2 Sistema
- **Cores [PROVISÓRIO]:** base `#1d1d1b`, amarelo King (pegar do logo SVG), branco, + 2 cores de apoio só para cards de métricas (sugestão: lilás `#C9B6FF` e azul `#3D5AFE`). Contraste AA em todos os textos.
- **Tipografia [PROVISÓRIO]:** display condensada pesada (Anton ou Bebas Neue, Google Fonts) com inclinação via `transform: skew(-8deg)`; texto corrido em Inter ou similar. Se a King tiver fonte de marca, substituir.
- **Densidade:** no máximo 2–3 objetos por tela. Os números precisam respirar. Mais contido que a Slush.
- **Faixa de letreiro** entre seções: `RETROSPECTIVA 2026 ♛ KING MARKETING ♛` inclinada, correndo em sentidos opostos.

### 5.3 Elementos gráficos (pendente — decidir depois)
Usar **placeholders** (formas simples ou emoji grandes) até os arquivos reais chegarem em `imagens/elementos/` com estes nomes:

`coroa.png`, `rei-xadrez.png`, `trofeu.png`, `coracao-like.png`, `celular.png`, `bola.png`, `santinho.png`, `gorro-natal.png`, `confete.png`, `holofote.png`, `microfone.png`

PNG com fundo transparente, ~1000px no maior lado. O código deve trocar o placeholder pelo arquivo automaticamente quando ele existir.

Os 12 objetos **já chegam prontos** em `imagens/elementos/`: PNG transparente, recortados, 1000px no lado maior, com margem de 4% e conferidos sobre o fundo `#1d1d1b`. Usar direto, sem reprocessar. Nomes: `coroa`, `rei-xadrez`, `trofeu`, `microfone`, `coracao-like`, `celular`, `bola`, `santinho`, `sol-el-nino`, `gorro-natal`, `calendario`, `foguete` (`.png`). Existe também `calendario-vermelho.png` (versão original, fora da paleta), que só deve ser usada se pedirem.

Os objetos têm proporções diferentes (o microfone e o rei são altos e estreitos). Dimensionar pela altura visual, não pela largura, para não ficarem desproporcionais na mesma tela.

### 5.5 Marca e dados do site de exemplo
- **Marca:** logo, fontes e cores da King ficam em `marca/`. Se a pasta estiver vazia, seguir com os valores provisórios (seção 5.2) e um logo em texto ("KING MARKETING" na fonte display, em amarelo), e avisar que falta o arquivo.
- **Site de exemplo para aprovação:** usar 3 clientes fictícios e 1 atendimento fictício, com logos, posts e avatares **ilustrativos** (nada de foto de pessoa real).

### 5.4 Animação
- Parallax: objetos em camadas com velocidades diferentes no scroll.
- Números contando ao entrar na tela.
- Transições de texto palavra por palavra na intro.
- `prefers-reduced-motion`: desligar parallax e contadores (mostrar o valor final).
- Precisa rodar liso em celular Android intermediário. Evitar blur pesado e muitos elementos `position: fixed`.

---

## 6. Especificação técnica [PROVISÓRIO, pode propor alternativa]

- **Stack:** Astro (geração estática com `getStaticPaths` a partir dos CSVs) + GSAP/ScrollTrigger + Lenis. Sem backend.
- **Saída:** pasta `dist/` estática para subir em `kingmarketing.com.br/retro/` (configurar `base: '/retro'`).
- **Slugs:** `slug(nome_exibicao)-{6 caracteres aleatórios}`. Gerar uma vez e salvar em `dados/slugs.json`, para o link **não mudar** entre builds.
- **Privacidade:** `<meta name="robots" content="noindex, nofollow">` em todas as páginas; sem sitemap; sem `index` listando clientes (`/retro/` retorna página genérica ou 404). Não bloquear no `robots.txt` (isso impediria o Google de ler o `noindex`).
- **Card compartilhável:** gerar o PNG **no build** (Satori + resvg ou similar), um por cliente, salvo como arquivo estático. Isso é mais confiável que gerar no navegador do WhatsApp.
- **Prévia no WhatsApp (Open Graph):** cada página com `og:title` "{nome_exibicao}, sua retrospectiva 2026 chegou 👑", `og:description` curta e `og:image` genérica da campanha (1200×630), **sem nenhum número**.
- **Spotify:** usar o embed oficial (`open.spotify.com/embed/track/...`). Não hospedar nem tocar áudio próprio.
- **Performance:** imagens convertidas para WebP no build, lazy load, página inicial < 1,5 MB. Testar em 390×844.
- **Saída para o atendimento:** gerar `dist/links.csv` com `nome_exibicao, atendimento, link` para disparo no WhatsApp.

---

## 6.1 Ambiente

- O projeto roda no **Claude Code na nuvem**, a partir deste repositório do GitHub. Não depender de nada instalado na máquina de ninguém.
- Instalar dependências só via npm. Fontes: baixar como pacote npm (ex.: `@fontsource/anton`, `@fontsource/inter`) em vez de depender do Google Fonts em tempo de execução.
- Trabalhar em branch própria e abrir PR a cada etapa entregue (3, 5 e 7), com prints/descrição do que mudou.
- **Este repositório é PÚBLICO** (necessário para o GitHub Pages da fase de aprovação). Portanto:
  - aqui só entram **dados fictícios**. Nunca commitar CSVs, logos ou prints de clientes reais;
  - a versão com os dados reais será gerada em outro lugar (repositório privado ou build local) e publicada no domínio da King.
- **GitHub Pages para aprovação:** criar workflow em `.github/workflows/deploy.yml` (GitHub Actions) que faz o build e publica no Pages a cada push na `main`. URL esperada: `https://felipekaranb-hub.github.io/retrospectivaking/`.
- **Caminho base configurável** por variável de ambiente: `/retrospectivaking/` no Pages, `/retro/` em produção (`kingmarketing.com.br/retro/`). Nenhum link ou imagem pode ter caminho fixo.
- No site de exemplo, incluir uma página inicial simples listando os clientes fictícios (só no modo de aprovação, desligada em produção), para facilitar a navegação de quem vai aprovar.
- `dist/` não vai para o repositório (`.gitignore`).

## 7. Ordem de trabalho sugerida

1. Estrutura do projeto, leitura dos CSVs, script de validação.
2. Template com dados de exemplo (2 clientes: um só social; um com tráfego e vendas; um com `mes_inicio = 8`).
3. Seções 4.0 a 4.5 sem animação, com o conteúdo certo.
4. Direção visual (cores, tipografia, cards, letreiro).
5. Animações e parallax.
6. Card compartilhável + Open Graph.
7. Build dos 40 clientes, `links.csv`, revisão visual de uma amostra.

Mostrar o resultado ao fim das etapas 3, 5 e 7 antes de seguir.

---

## 8. Checklist de revisão antes do envio

- [ ] Nenhum cliente tem bloco vazio ou "0" aparecendo
- [ ] Nenhum card compartilhável mostra vendas, faturamento, ROAS ou leads
- [ ] Nenhum texto zoa o cliente
- [ ] Nenhuma menção a time, placar, candidato ou partido
- [ ] Clientes com `mes_inicio > 1` mostram "desde que você chegou"
- [ ] Prévia do link no WhatsApp aparece certa e sem números
- [ ] Página abre e roda bem no navegador do WhatsApp (Android e iPhone)
- [ ] Links não mudam entre um build e outro
