// Card compartilhável (1080×1920) e imagem de prévia do WhatsApp (1200×630), gerados NO BUILD.
// Regras (seção 4.4 / 6 do briefing):
// - card: só números "de orgulho" (alcance → novos seguidores → visualizações → conteúdos → engajamento).
//   NUNCA vendas, faturamento, ROAS ou leads. O texto livre "melhor_post_destaque" também fica de fora,
//   porque pode citar qualquer número.
// - prévia (og:image): genérica da campanha, sem nenhum número de cliente.
import { readFileSync } from 'node:fs';
import { join, extname } from 'node:path';
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';
import { PRIORIDADE_CARD } from './dados.mjs';

const raiz = (...p) => join(process.cwd(), ...p);
const COR = {
  fundo: '#1d1d1b', tinta: '#1d1d1b', amarelo: '#ffcb05', branco: '#ffffff',
  lilas: '#c9b6ff', azul: '#3d5afe', creme: '#f6f1e7', cinza: '#c4c4bc',
};

let fontes;
function carregarFontes() {
  fontes ??= [
    { name: 'Anton', weight: 400, style: 'normal', data: readFileSync(raiz('node_modules/@fontsource/anton/files/anton-latin-400-normal.woff')) },
    { name: 'Inter', weight: 600, style: 'normal', data: readFileSync(raiz('node_modules/@fontsource/inter/files/inter-latin-600-normal.woff')) },
    { name: 'Inter', weight: 800, style: 'normal', data: readFileSync(raiz('node_modules/@fontsource/inter/files/inter-latin-800-normal.woff')) },
  ];
  return fontes;
}

const cacheImg = new Map();
function dataUri(...partes) {
  const arq = raiz(...partes);
  if (!cacheImg.has(arq)) {
    const tipo = extname(arq).toLowerCase() === '.png' ? 'image/png' : 'image/jpeg';
    cacheImg.set(arq, `data:${tipo};base64,${readFileSync(arq).toString('base64')}`);
  }
  return cacheImg.get(arq);
}
const elemento = (nome) => dataUri('imagens/elementos', `${nome}.png`);

// Mini "JSX" para o Satori.
function h(type, style = {}, ...children) {
  const filhos = children.flat().filter((c) => c !== null && c !== undefined && c !== false);
  const props = { style: { display: 'flex', ...style } };
  return { type, props: { ...props, children: filhos.length === 1 ? filhos[0] : filhos } };
}
const img = (src, style) => ({ type: 'img', props: { src, style } });

async function renderizar(arvore, largura, altura) {
  const svg = await satori(arvore, { width: largura, height: altura, fonts: carregarFontes() });
  return new Resvg(svg, { fitTo: { mode: 'width', value: largura } }).render().asPng();
}

const ROTULO_CARD = {
  alcance: 'pessoas alcançadas',
  novos_seguidores: 'novos seguidores',
  visualizacoes: 'visualizações',
  conteudos_publicados: 'conteúdos publicados',
  engajamento: 'interações',
};
const CORES_CARD = [
  { bg: COR.lilas, tx: COR.tinta, num: COR.tinta },
  { bg: COR.azul, tx: COR.branco, num: COR.amarelo },
  { bg: COR.branco, tx: COR.tinta, num: COR.tinta },
];

function tamanhoNome(nome) {
  const n = nome.length;
  if (n <= 10) return 150;
  if (n <= 16) return 118;
  if (n <= 24) return 94;
  return 76;
}

/** PNG 1080×1920 do card compartilhável de um cliente. */
export async function gerarCard(c) {
  // Garantia extra: só métricas da lista de orgulho, mesmo que alguém mexa em metricasCard.
  const metricas = c.metricasCard.filter((m) => PRIORIDADE_CARD.includes(m.chave)).slice(0, 3);
  const nome = c.nome_exibicao.toLocaleUpperCase('pt-BR');

  const cabecalho = h('div', {
    flexDirection: 'column', background: COR.amarelo, borderRadius: 56, padding: '56px 56px 64px',
    position: 'relative', overflow: 'hidden',
  },
    img(elemento('coroa'), { position: 'absolute', right: 36, top: 40, width: 250, height: 203, transform: 'rotate(14deg)' }),
    h('div', { fontFamily: 'Anton', fontSize: 50, lineHeight: 0.95, color: COR.tinta, flexDirection: 'column' },
      h('span', {}, 'KING'), h('span', {}, 'MARKETING')),
    h('div', {
      marginTop: 26, alignSelf: 'flex-start', border: `5px solid ${COR.tinta}`, borderRadius: 99,
      padding: '8px 26px', fontFamily: 'Inter', fontWeight: 800, fontSize: 30, letterSpacing: 4, color: COR.tinta,
    }, 'RETROSPECTIVA 2026'),
    h('div', {
      marginTop: 40, fontFamily: 'Anton', fontSize: tamanhoNome(nome), lineHeight: 0.95, color: COR.tinta,
      transform: 'skewX(-8deg)', textShadow: `6px 6px 0 ${COR.branco}`, flexWrap: 'wrap', maxWidth: 940,
    }, nome),
  );

  const blocos = metricas.map((m, i) => {
    const cor = CORES_CARD[i % CORES_CARD.length];
    return h('div', {
      background: cor.bg, borderRadius: 44, padding: '26px 40px', alignItems: 'center', gap: 28,
      border: `6px solid ${COR.tinta}`,
    },
      h('div', { fontFamily: 'Anton', fontSize: 120, lineHeight: 1, color: cor.num, transform: 'skewX(-8deg)' },
        m.formatado.toLocaleUpperCase('pt-BR')),
      h('div', { fontFamily: 'Inter', fontWeight: 800, fontSize: 34, lineHeight: 1.15, color: cor.tx, flex: 1, textTransform: 'uppercase' },
        ROTULO_CARD[m.chave] ?? m.titulo),
    );
  });

  const post = h('div', { alignItems: 'center', gap: 40, flex: 1 },
    h('div', {
      background: COR.amarelo, padding: 14, borderRadius: 36, transform: 'rotate(-4deg)',
      border: `6px solid ${COR.tinta}`,
    },
      img(dataUri('imagens/posts', c.melhor_post_arquivo), { width: 380, height: 475, borderRadius: 24, objectFit: 'cover' })),
    h('div', { flexDirection: 'column', flex: 1, gap: 14 },
      img(elemento('trofeu'), { width: 190, height: 190, objectFit: 'contain' }),
      h('div', { fontFamily: 'Anton', fontSize: 84, lineHeight: 0.95, color: COR.branco, flexDirection: 'column', transform: 'skewX(-8deg)' },
        h('span', {}, 'POST'), h('span', {}, 'DO ANO')),
    ),
  );

  const rodape = h('div', { justifyContent: 'center', alignItems: 'center', gap: 14, fontFamily: 'Inter', fontWeight: 600, fontSize: 32, color: COR.branco },
    h('span', {}, 'feito com'),
    img(elemento('coroa'), { width: 56, height: 45 }),
    h('span', {}, 'pela King Marketing'),
  );

  // Contêiner interno com tamanho fixo (o Satori não desconta o padding do root).
  const arvore = h('div', { width: '100%', height: '100%', background: COR.fundo },
    h('div', { width: 968, height: 1808, margin: 56, flexDirection: 'column', gap: 30 },
      cabecalho, ...blocos, post, rodape));

  return renderizar(arvore, 1080, 1920);
}

/** PNG 1200×630 genérico da campanha para a prévia do WhatsApp. Sem números de cliente. */
export async function gerarPrevia() {
  const arvore = h('div', { width: '100%', height: '100%', background: COR.fundo }, h('div', { width: 1136, height: 566, margin: 32, gap: 28 },
    h('div', {
      flex: 1, background: COR.amarelo, borderRadius: 48, padding: '48px 52px', flexDirection: 'column',
      justifyContent: 'space-between',
    },
      h('div', { fontFamily: 'Anton', fontSize: 40, lineHeight: 0.95, color: COR.tinta, flexDirection: 'column' },
        h('span', {}, 'KING'), h('span', {}, 'MARKETING')),
      h('div', { fontFamily: 'Anton', fontSize: 104, lineHeight: 0.92, color: COR.tinta, flexDirection: 'column', transform: 'skewX(-8deg)', textShadow: `6px 6px 0 ${COR.branco}` },
        h('span', {}, 'SUA RETROSPECTIVA'), h('span', {}, '2026 CHEGOU')),
      h('div', { fontFamily: 'Inter', fontWeight: 800, fontSize: 30, color: COR.tinta }, 'Abre aí, que o tapete já tá estendido.'),
    ),
    h('div', {
      width: 300, background: COR.lilas, borderRadius: 48, flexDirection: 'column', alignItems: 'center',
      justifyContent: 'center', gap: 10, position: 'relative',
    },
      img(elemento('coroa'), { width: 220, height: 178, transform: 'rotate(-10deg)' }),
      img(elemento('rei-xadrez'), { width: 140, height: 250, objectFit: 'contain' }),
    ),
  ));
  return renderizar(arvore, 1200, 630);
}
