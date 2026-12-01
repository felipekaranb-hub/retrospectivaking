// npm run checklist  (rodar DEPOIS do `npm run build`)
// Confere automaticamente, no site gerado em dist/, os itens da seção 8 do briefing que dá para conferir
// por programa. Os itens que dependem de olho humano ou de celular de verdade aparecem como "manual".
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { carregarTudo, PRIORIDADE_CARD } from '../src/lib/dados.mjs';

const dist = join(process.cwd(), 'dist');
if (!existsSync(dist)) {
  console.log('✗ Não achei a pasta dist/. Rode "npm run build" antes.');
  process.exit(1);
}

const { clientes } = carregarTudo();
const slugsSalvos = JSON.parse(readFileSync(join(process.cwd(), 'dados/slugs.json'), 'utf8'));

// Texto visível da página (sem tags, scripts e estilos).
const textoVisivel = (html) => html
  .replace(/<script[\s\S]*?<\/script>/gi, ' ')
  .replace(/<style[\s\S]*?<\/style>/gi, ' ')
  .replace(/<[^>]+>/g, ' ')
  .replace(/&nbsp;/g, ' ')
  .replace(/\s+/g, ' ');

const PROIBIDOS_POLITICA_FUTEBOL = [
  /\bcandidat[oa]s?\b/i, /\bpartido\b/i, /\bplacar\b/i, /\bgols?\b/i, /\bvot(e|ou|aram|o)\b/i,
  /\b(Lula|Bolsonaro|Tarc[ií]sio|Haddad|Alckmin|Michelle)\b/i, /\b(PT|PL|PSDB|MDB|PSOL|PSD)\b/,
  /\b(Flamengo|Corinthians|Palmeiras|Santos|Vasco|Gr[eê]mio|Internacional|Cruzeiro|Atl[eé]tico|Botafogo|Fluminense|Bahia|Fortaleza|S[aã]o Paulo FC|Mar[ií]lia AC)\b/i,
  /\bsele[cç][aã]o\b/i, /\b\d+\s*[xX×]\s*\d+\b/, /\bhexa\b/i,
];
// Palavras que soariam como zoar o cliente (heurística; a revisão humana continua valendo).
const PROIBIDOS_ZOAR = [/\bchat[oa]\b/i, /\bdemorad[oa]\b/i, /\bdá trabalho\b/i, /\benrolad[oa]\b/i, /\bpregui[cç]os[oa]\b/i, /\bsumid[oa]\b/i, /\bpaci[eê]ncia\b/i];
const SENSIVEIS = ['vendas', 'faturamento', 'roas', 'leads'];

const resultado = []; // { item, cliente, ok, detalhe }
const registrar = (item, cliente, ok, detalhe = '') => resultado.push({ item, cliente, ok, detalhe });

for (const c of clientes) {
  const arq = join(dist, c.slug, 'index.html');
  if (!existsSync(arq)) { registrar(1, c.nome_exibicao, false, `página não gerada (${c.slug})`); continue; }
  const html = readFileSync(arq, 'utf8');
  const texto = textoVisivel(html);

  // 1. Nenhum bloco vazio ou "0"
  const numeros = [...html.matchAll(/data-contador[^>]*>([^<]*)</g)].map((m) => m[1].trim());
  const ruins = numeros.filter((n) => !n || /^(R\$\s*)?0([,.]0+)?(x| mil| mi)?$/i.test(n));
  const lixo = texto.match(/\b(undefined|null|NaN)\b|\{[a-z_]+\}/);
  const telas = (html.match(/class="tela[^"]*metrica/g) ?? []).length;
  registrar(1, c.nome_exibicao, !ruins.length && !lixo && telas === c.metricas.length,
    ruins.length ? `número vazio/zero: ${ruins.join(', ')}` : lixo ? `texto quebrado: "${lixo[0]}"`
      : telas !== c.metricas.length ? `${telas} telas de métrica para ${c.metricas.length} métricas` : `${telas} métricas, nenhuma vazia`);

  // 2. Card sem vendas, faturamento, ROAS ou leads
  const chavesCard = c.metricasCard.map((m) => m.chave);
  const sensivelNoCard = chavesCard.filter((k) => SENSIVEIS.includes(k) || !PRIORIDADE_CARD.includes(k));
  const cardExiste = existsSync(join(dist, c.slug, 'retrospectiva-2026.png'));
  registrar(2, c.nome_exibicao, !sensivelNoCard.length && cardExiste,
    !cardExiste ? 'card não gerado' : sensivelNoCard.length ? `card com ${sensivelNoCard.join(', ')}` : `card com: ${chavesCard.join(', ') || 'só nome e post'}`);

  // 3. Nenhum texto zoa o cliente (heurística)
  const zoa = PROIBIDOS_ZOAR.map((r) => texto.match(r)?.[0]).filter(Boolean);
  registrar(3, c.nome_exibicao, !zoa.length, zoa.length ? `revisar: ${zoa.join(', ')}` : 'nenhuma palavra suspeita (revisão humana dos textos livres continua valendo)');

  // 4. Nada de time, placar, candidato ou partido
  const pol = PROIBIDOS_POLITICA_FUTEBOL.map((r) => texto.match(r)?.[0]).filter(Boolean);
  registrar(4, c.nome_exibicao, !pol.length, pol.length ? `encontrado: ${pol.join(', ')}` : 'nenhuma menção');

  // 5. mes_inicio > 1 mostra "desde que você chegou"
  const temDesde = /desde que você chegou/i.test(texto);
  const ok5 = c.chegouDepois ? temDesde && /VOCÊ CHEGOU/.test(texto) : !temDesde;
  registrar(5, c.nome_exibicao, ok5, c.chegouDepois ? (ok5 ? `entrou em ${c.mesInicioNome}: selo e "desde que você chegou" presentes` : 'falta "desde que você chegou"') : 'ano inteiro (não se aplica)');

  // 6. Prévia do WhatsApp certa e sem números
  const og = (p) => html.match(new RegExp(`<meta property="og:${p}" content="([^"]*)"`))?.[1] ?? '';
  const ogTexto = `${og('title')} ${og('description')}`.replace(/2026/g, '');
  const ogImg = og('image');
  const ogArq = ogImg ? join(dist, ogImg.replace(/^https?:\/\/[^/]+/, '').replace(new RegExp(`^${(process.env.BASE_PATH || '/retro/').replace(/\/$/, '')}`), '')) : '';
  const ok6 = !!og('title') && !/\d/.test(ogTexto) && /^https?:\/\//.test(ogImg) && /previa-whatsapp\.png$/.test(ogImg) && existsSync(ogArq)
    && /noindex/.test(html);
  registrar(6, c.nome_exibicao, ok6, ok6 ? `"${og('title')}" + imagem genérica` : `revisar og: título "${og('title')}", imagem "${ogImg}"`);

  // 8. Links não mudam
  const ok8 = slugsSalvos[c.nome_cliente] === c.slug;
  registrar(8, c.nome_exibicao, ok8, ok8 ? `/${c.slug}/ salvo em dados/slugs.json` : 'slug não está salvo em dados/slugs.json');
}

const ITENS = {
  1: 'Nenhum cliente tem bloco vazio ou "0" aparecendo',
  2: 'Nenhum card compartilhável mostra vendas, faturamento, ROAS ou leads',
  3: 'Nenhum texto zoa o cliente',
  4: 'Nenhuma menção a time, placar, candidato ou partido',
  5: 'Clientes com mes_inicio > 1 mostram "desde que você chegou"',
  6: 'Prévia do link no WhatsApp aparece certa e sem números',
  7: 'Página abre e roda bem no navegador do WhatsApp (Android e iPhone)',
  8: 'Links não mudam entre um build e outro',
};
let falhas = 0;
for (const [n, titulo] of Object.entries(ITENS)) {
  const linhas = resultado.filter((r) => r.item === Number(n));
  if (!linhas.length) { console.log(`\n◻ ${n}. ${titulo}\n   manual: testar no celular de verdade`); continue; }
  const ok = linhas.every((r) => r.ok);
  if (!ok) falhas++;
  console.log(`\n${ok ? '✓' : '✗'} ${n}. ${titulo}`);
  for (const r of linhas) console.log(`   ${r.ok ? '✓' : '✗'} ${r.cliente}: ${r.detalhe}`);
}
console.log(falhas ? `\n✗ ${falhas} item(ns) com problema.\n` : '\n✓ Tudo que dá para conferir automaticamente passou.\n');
process.exit(falhas ? 1 : 0);
