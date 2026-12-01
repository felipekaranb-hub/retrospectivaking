// Leitura dos CSVs, regras de exibição e formatação.
// Usado tanto pelo site (Astro) quanto pelo `npm run validar`.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { randomBytes } from 'node:crypto';
import { join } from 'node:path';
import { parse } from 'csv-parse/sync';

// Os comandos (npm run ...) sempre rodam na raiz do projeto.
const caminho = (rel) => join(process.cwd(), rel);

export const PASTAS = {
  atendimentos: 'imagens/atendimentos',
  clientes: 'imagens/clientes',
  posts: 'imagens/posts',
};

export const MESES = [
  'janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho',
  'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro',
];

// ---------------------------------------------------------------------------
// Colunas
// ---------------------------------------------------------------------------
export const COLUNAS_ATENDIMENTO = {
  obrigatorias: ['nome', 'cargo_oficial', 'cargo_real', 'selfie_arquivo', 'musica_titulo', 'musica_artista',
    'hobby_ou_vicio', 'coisa_que_nao_sabe', 'frase_padrao', 'whatsapp'],
  opcionais: ['musica_spotify_url'],
};

export const COLUNAS_CLIENTE = {
  obrigatorias: ['nome_cliente', 'nome_exibicao', 'atendimento', 'mes_inicio', 'melhor_post_arquivo'],
  opcionais: ['logo_arquivo', 'melhor_post_destaque',
    'rel_mensagens', 'rel_audio_mais_longo_min', 'rel_resposta_mais_tarde', 'rel_emoji', 'rel_frase_vezes'],
};

// ---------------------------------------------------------------------------
// Formatação pt-BR
// ---------------------------------------------------------------------------
const umaCasa = (n) => {
  const r = Math.round(n * 10) / 10;
  return r.toLocaleString('pt-BR', { maximumFractionDigits: 1 });
};

/** 3200000 → "3,2 mi" · 48500 → "48,5 mil" · 930 → "930" */
export function formatarCompacto(n) {
  const abs = Math.abs(n);
  if (abs >= 1e6 || Math.round(abs / 100) / 10 >= 1000) return `${umaCasa(n / 1e6)} mi`;
  if (abs >= 1000) return `${umaCasa(n / 1000)} mil`;
  return Math.round(n).toLocaleString('pt-BR');
}

/** 4812 → "4.812" */
export const formatarInteiro = (n) => Math.round(n).toLocaleString('pt-BR');

/** 186000 → "R$ 186 mil" */
export const formatarMoeda = (n) => `R$ ${formatarCompacto(n)}`;

/** 7.4 → "7,4x" */
export const formatarRoas = (n) => `${umaCasa(n)}x`;

// ---------------------------------------------------------------------------
// Métricas (ordem fixa da coroação, seção 4.3)
// ---------------------------------------------------------------------------
const vezes = (n) => (n === 1 ? '1 vez' : `${n} vezes`);

export const METRICAS = [
  { chave: 'conteudos_publicados', titulo: 'Conteúdos publicados', frase: () => 'Foi post, story e reels que não acabava mais.' },
  {
    chave: 'alcance', titulo: 'Pessoas alcançadas',
    frase: (v) => {
      const lotacoes = Math.floor(v / 78000);
      return lotacoes >= 1
        ? `Dava pra lotar o Maracanã ${vezes(lotacoes)}.`
        : 'Isso é muita gente olhando pra você.';
    },
  },
  { chave: 'visualizacoes', titulo: 'Visualizações', frase: () => 'Sua marca foi vista mais que reprise na TV.' },
  { chave: 'visitas_perfil', titulo: 'Visitas ao perfil', frase: () => 'Teve gente que passou, olhou e voltou. Duas vezes.' },
  {
    chave: 'novos_seguidores', titulo: 'Novos seguidores',
    frase: (v) => (v >= 2000
      ? 'Uma cidade pequena inteira resolveu te acompanhar.'
      : 'Cada um deles escolheu você.'),
  },
  { chave: 'engajamento', titulo: 'Interações', frase: () => 'Ninguém ficou indiferente.' },
  { chave: 'curtidas', titulo: 'Curtidas', frase: () => 'Se cada curtida fosse um pão de queijo, ninguém passava fome nessa agência.' },
  { chave: 'comentarios', titulo: 'Comentários', frase: () => 'Teve conversa, teve elogio, teve marcação de amigo.' },
  { chave: 'compartilhamentos', titulo: 'Compartilhamentos', frase: () => 'Gente mostrando você pra outras pessoas. Isso não tem preço.' },
  { chave: 'cliques_link', titulo: 'Cliques no link', frase: () => 'Não foi só olhar, foi clicar.' },
  { chave: 'conversas_iniciadas', titulo: 'Conversas iniciadas', frase: () => 'Seu WhatsApp não teve paz. Ainda bem.' },
  { chave: 'leads', titulo: 'Contatos qualificados', frase: () => 'Gente levantando a mão e dizendo: eu quero.', sensivel: true },
  { chave: 'vendas', titulo: 'Vendas', frase: () => 'Agora sim a gente tá falando a língua do rei.', sensivel: true },
  { chave: 'faturamento', titulo: 'Faturamento', tipo: 'moeda', especial: true, frase: () => 'O momento mais esperado da noite.', sensivel: true },
  {
    chave: 'roas', titulo: 'Retorno sobre investimento', tipo: 'roas', sensivel: true,
    frase: (v) => `Cada R$ 1 investido virou R$ ${v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}.`,
  },
];

/** Prioridade dos números de orgulho no card compartilhável (seção 4.4). Nunca métricas sensíveis. */
export const PRIORIDADE_CARD = ['alcance', 'novos_seguidores', 'visualizacoes', 'conteudos_publicados', 'engajamento'];

export function formatarMetrica(metrica, valor) {
  if (metrica.tipo === 'moeda') return formatarMoeda(valor);
  if (metrica.tipo === 'roas') return formatarRoas(valor);
  return formatarCompacto(valor);
}

// ---------------------------------------------------------------------------
// Banco de exageros (seção 4.2) — sorteio determinístico por slug
// ---------------------------------------------------------------------------
export const BANCO_EXAGEROS = {
  rel_mensagens: ['4.812', '7.209', '9.999+', '12.347'],
  rel_audio_mais_longo_min: ['7', '9', '11', '14'],
  rel_resposta_mais_tarde: ['23:47', '00:12', '01:03'],
  rel_emoji: ['👑', '🙏', '🚀', '😂', '❤️'],
  rel_frase_vezes: ['47', '83', '112', '300+'],
};

function hash(texto) {
  // FNV-1a 32 bits
  let h = 0x811c9dc5;
  for (const c of texto) {
    h ^= c.codePointAt(0);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h;
}

function sortear(semente, lista) {
  return lista[hash(semente) % lista.length];
}

// ---------------------------------------------------------------------------
// Linha do tempo da intro (seção 4.1, tela 2)
// ---------------------------------------------------------------------------
// `mes` indica em que mês do ano o item "acontece", para riscar o que veio
// antes da entrada do cliente. Nada de time, placar, candidato ou partido.
export const LINHA_DO_TEMPO = [
  { texto: 'JANEIRO.', mes: 1, ehMes: true },
  { texto: 'FEVEREIRO.', mes: 2, ehMes: true },
  { texto: 'CARNAVAL?', mes: 2 },
  { texto: 'COPA?!', mes: 6 },
  { texto: 'BRASIL, CALMA.', mes: 7 },
  { texto: 'EL NIÑO?!', mes: 9 },
  { texto: 'ELEIÇÕES?!', mes: 10 },
  { texto: 'COMO ASSIM JÁ É NATAL?', mes: 12, final: true },
];

export function montarLinhaDoTempo(mesInicio) {
  if (mesInicio <= 1) return LINHA_DO_TEMPO.map((i) => ({ ...i, riscado: false }));
  const itens = [];
  let seloInserido = false;
  for (const item of LINHA_DO_TEMPO) {
    if (!seloInserido && item.mes >= mesInicio) {
      itens.push({ texto: `${MESES[mesInicio - 1].toUpperCase()}: VOCÊ CHEGOU. 👑`, selo: true });
      seloInserido = true;
      // Se o próprio item é o nome do mês de entrada, o selo o substitui.
      if (item.ehMes && item.mes === mesInicio) continue;
    }
    itens.push({ ...item, riscado: item.mes < mesInicio });
  }
  return itens;
}

// ---------------------------------------------------------------------------
// Leitura
// ---------------------------------------------------------------------------
export function lerCSV(rel) {
  const texto = readFileSync(caminho(rel), 'utf8');
  // Excel em português costuma exportar com ";" em vez de ",".
  const cabecalho = texto.replace(/^﻿/, '').split(/\r?\n/, 1)[0];
  const delimiter = cabecalho.includes(';') && !cabecalho.includes(',') ? ';' : ',';
  try {
    return parse(texto, {
      columns: (cab) => cab.map((c) => c.trim()),
      bom: true, trim: true, skip_empty_lines: true, relax_quotes: true, delimiter,
    });
  } catch (e) {
    const linha = e.lines ? ` (perto da linha ${e.lines})` : '';
    throw new Error(`✗ Não consegui ler ${rel}${linha}. Confira se foi exportado como CSV UTF-8. Detalhe: ${e.message}`);
  }
}

/** "32000" → 32000 · "7,4" → 7.4 · "" → null · "abc" → NaN */
export function lerNumero(bruto) {
  if (bruto === undefined || bruto === null) return null;
  const t = String(bruto).trim();
  if (t === '') return null;
  if (!/^-?\d+([.,]\d+)?$/.test(t)) return NaN;
  return Number(t.replace(',', '.'));
}

export function slugificar(texto) {
  return texto
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const ALFABETO = 'abcdefghjkmnpqrstuvwxyz23456789';
function codigoAleatorio(tamanho = 6) {
  const bytes = randomBytes(tamanho);
  return Array.from(bytes, (b) => ALFABETO[b % ALFABETO.length]).join('');
}

const ARQ_SLUGS = 'dados/slugs.json';

/**
 * Slugs estáveis: gerados uma vez e guardados em dados/slugs.json,
 * indexados por `nome_cliente`. O link nunca muda entre builds.
 */
export function resolverSlugs(clientes, { gravar = false } = {}) {
  const salvos = existsSync(caminho(ARQ_SLUGS)) ? JSON.parse(readFileSync(caminho(ARQ_SLUGS), 'utf8')) : {};
  const novos = [];
  const usados = new Set(Object.values(salvos));
  for (const c of clientes) {
    if (!c.nome_cliente || !c.nome_exibicao) continue;
    if (salvos[c.nome_cliente]) continue;
    let slug;
    do slug = `${slugificar(c.nome_exibicao)}-${codigoAleatorio()}`; while (usados.has(slug));
    usados.add(slug);
    salvos[c.nome_cliente] = slug;
    novos.push(c.nome_exibicao);
  }
  if (gravar && novos.length) {
    const ordenado = Object.fromEntries(Object.entries(salvos).sort(([a], [b]) => a.localeCompare(b, 'pt-BR')));
    writeFileSync(caminho(ARQ_SLUGS), JSON.stringify(ordenado, null, 2) + '\n');
  }
  return { slugs: salvos, novos };
}

export function urlEmbedSpotify(url) {
  if (!url) return null;
  const m = String(url).match(/open\.spotify\.com\/(?:intl-[a-z]+\/)?(track|episode)\/([A-Za-z0-9]+)/);
  return m ? `https://open.spotify.com/embed/${m[1]}/${m[2]}?utm_source=generator&theme=0` : null;
}

// ---------------------------------------------------------------------------
// Validação + montagem
// ---------------------------------------------------------------------------
const arquivoExiste = (pasta, nome) => existsSync(caminho(`${pasta}/${nome}`));

/**
 * Lê e valida tudo. Retorna { atendimentos, clientes, erros, avisos, slugsNovos }.
 * `clientes` já vem montado (métricas exibidas, relação, linha do tempo...).
 * Erros e avisos são frases legíveis para quem não programa.
 */
export function carregarTudo({ gravarSlugs = false } = {}) {
  const erros = [];
  const avisos = [];

  // --- atendimentos ---
  const linhasAt = lerCSV('dados/atendimentos.csv');
  const atendimentos = new Map();
  const faltandoColunaAt = COLUNAS_ATENDIMENTO.obrigatorias.filter((c) => linhasAt.length && !(c in linhasAt[0]));
  for (const col of faltandoColunaAt) erros.push(`✗ atendimentos.csv: falta a coluna "${col}"`);

  linhasAt.forEach((a, i) => {
    const quem = a.nome || `linha ${i + 2}`;
    for (const col of COLUNAS_ATENDIMENTO.obrigatorias) {
      if (!a[col]) erros.push(`✗ Atendimento ${quem}: falta preencher "${col}"`);
    }
    if (a.selfie_arquivo && !arquivoExiste(PASTAS.atendimentos, a.selfie_arquivo)) {
      erros.push(`✗ Atendimento ${quem}: a selfie "${a.selfie_arquivo}" não está em ${PASTAS.atendimentos}/`);
    }
    if (a.whatsapp && !/^\d{12,13}$/.test(a.whatsapp.replace(/\D/g, ''))) {
      erros.push(`✗ Atendimento ${quem}: WhatsApp "${a.whatsapp}" inválido (use DDI+DDD+número, ex.: 5514999999999)`);
    }
    if (a.musica_spotify_url && !urlEmbedSpotify(a.musica_spotify_url)) {
      avisos.push(`! Atendimento ${quem}: o link do Spotify não parece ser de uma música; o player não vai aparecer`);
    }
    if (atendimentos.has(a.nome)) erros.push(`✗ Atendimento ${quem}: nome repetido em atendimentos.csv`);
    atendimentos.set(a.nome, {
      ...a,
      whatsapp: (a.whatsapp || '').replace(/\D/g, ''),
      spotifyEmbed: urlEmbedSpotify(a.musica_spotify_url),
    });
  });

  // --- clientes ---
  const linhasCl = lerCSV('dados/clientes.csv');
  const todasColunas = [...COLUNAS_CLIENTE.obrigatorias, ...COLUNAS_CLIENTE.opcionais, ...METRICAS.map((m) => m.chave)];
  for (const col of todasColunas) {
    if (linhasCl.length && !(col in linhasCl[0])) erros.push(`✗ clientes.csv: falta a coluna "${col}"`);
  }

  const { slugs, novos } = resolverSlugs(linhasCl, { gravar: gravarSlugs });
  const nomesVistos = new Set();
  const clientes = [];

  linhasCl.forEach((c, i) => {
    const quem = c.nome_exibicao || c.nome_cliente || `linha ${i + 2}`;
    const errosAntes = erros.length;

    for (const col of COLUNAS_CLIENTE.obrigatorias) {
      if (!c[col]) {
        const msg = col === 'melhor_post_arquivo' ? 'falta o print do melhor post' : `falta preencher "${col}"`;
        erros.push(`✗ ${quem}: ${msg}`);
      }
    }
    if (c.nome_cliente && nomesVistos.has(c.nome_cliente)) erros.push(`✗ ${quem}: nome_cliente repetido`);
    nomesVistos.add(c.nome_cliente);

    const mesInicio = lerNumero(c.mes_inicio);
    if (c.mes_inicio && !(Number.isInteger(mesInicio) && mesInicio >= 1 && mesInicio <= 12)) {
      erros.push(`✗ ${quem}: mes_inicio "${c.mes_inicio}" precisa ser um número de 1 a 12`);
    }

    const atendimento = atendimentos.get(c.atendimento);
    if (c.atendimento && !atendimento) erros.push(`✗ ${quem}: atendimento "${c.atendimento}" não existe em atendimentos.csv`);

    if (c.logo_arquivo && !arquivoExiste(PASTAS.clientes, c.logo_arquivo)) {
      erros.push(`✗ ${quem}: o logo "${c.logo_arquivo}" não está em ${PASTAS.clientes}/`);
    }
    if (c.melhor_post_arquivo && !arquivoExiste(PASTAS.posts, c.melhor_post_arquivo)) {
      erros.push(`✗ ${quem}: o print do melhor post "${c.melhor_post_arquivo}" não está em ${PASTAS.posts}/`);
    }

    // Métricas: vazio ou zero = bloco não aparece.
    const metricas = [];
    for (const m of METRICAS) {
      const v = lerNumero(c[m.chave]);
      if (Number.isNaN(v)) {
        erros.push(`✗ ${quem}: "${m.chave}" = "${c[m.chave]}" não é um número válido (sem ponto de milhar; ex.: 32000 ou 7,4)`);
        continue;
      }
      if (v === null || v <= 0) continue;
      metricas.push({ ...m, valor: v, formatado: formatarMetrica(m, v), frase: m.frase(v) });
    }

    // Números da relação: preenchido pelo atendimento ou sorteado (determinístico pelo slug).
    const slug = slugs[c.nome_cliente];
    const relacao = {};
    const relSorteados = [];
    for (const [col, lista] of Object.entries(BANCO_EXAGEROS)) {
      const bruto = (c[col] || '').trim();
      if (bruto) {
        if ((col === 'rel_mensagens' || col === 'rel_audio_mais_longo_min' || col === 'rel_frase_vezes')
          && /^\d+$/.test(bruto)) {
          relacao[col] = formatarInteiro(Number(bruto));
        } else {
          relacao[col] = bruto;
        }
      } else {
        relacao[col] = sortear(`${slug}:${col}`, lista);
        relSorteados.push(col);
      }
    }
    if (c.rel_resposta_mais_tarde && !/^\d{1,2}:\d{2}$/.test(c.rel_resposta_mais_tarde.trim())) {
      avisos.push(`! ${quem}: rel_resposta_mais_tarde "${c.rel_resposta_mais_tarde}" não está no formato 23:47`);
    }

    if (erros.length === errosAntes && metricas.length < 3) {
      avisos.push(`! ${quem}: só ${metricas.length} métrica(s) preenchida(s); a coroação vai ficar curta`);
    }

    const mes = Number.isInteger(mesInicio) && mesInicio >= 1 && mesInicio <= 12 ? mesInicio : 1;
    const metricasCard = PRIORIDADE_CARD
      .map((k) => metricas.find((m) => m.chave === k))
      .filter(Boolean)
      .slice(0, 3);

    clientes.push({
      ...c,
      slug,
      valido: erros.length === errosAntes,
      mesInicio: mes,
      chegouDepois: mes > 1,
      mesInicioNome: MESES[mes - 1],
      atendimentoDados: atendimento,
      metricas,
      metricasCard,
      relacao,
      relSorteados,
      linhaDoTempo: montarLinhaDoTempo(mes),
    });
  });

  return { atendimentos, clientes, erros, avisos, slugsNovos: novos };
}
