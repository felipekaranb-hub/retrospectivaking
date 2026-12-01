// Formatação pt-BR. Usado no build e no navegador (contadores), então sem dependências de Node.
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


/** Formata conforme o tipo da métrica (numero | moeda | roas). */
export function formatarPorTipo(tipo, n) {
  if (tipo === 'moeda') return formatarMoeda(n);
  if (tipo === 'roas') return formatarRoas(n);
  return formatarCompacto(n);
}

/**
 * Formata um valor intermediário do contador na MESMA escala e com as mesmas casas
 * do valor final (ex.: final "1,2 mi" → "0,4 mi", "0,9 mi"...). Assim o texto nunca
 * fica maior que o valor final durante a contagem e não quebra linha.
 */
export function formatarComoFinal(tipo, v, final) {
  if (tipo === 'roas') return formatarRoas(v);
  const texto = formatarPorTipo(tipo, final);
  const unidade = / mi$/.test(texto) ? 'mi' : / mil$/.test(texto) ? 'mil' : '';
  const prefixo = tipo === 'moeda' ? 'R$ ' : '';
  if (!unidade) return prefixo + Math.round(v).toLocaleString('pt-BR');
  const casas = /,\d/.test(texto) ? 1 : 0;
  const n = v / (unidade === 'mi' ? 1e6 : 1e3);
  const s = n.toLocaleString('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas });
  return `${prefixo}${s} ${unidade}`;
}
