import { carregarTudo } from './dados.mjs';

/** Monta um caminho respeitando o caminho base (nada de caminho fixo). */
export function url(caminho = ''): string {
  const base = import.meta.env.BASE_URL.replace(/\/?$/, '/');
  return base + caminho.replace(/^\//, '');
}

/** Modo aprovação: liga a página inicial com a lista de clientes fictícios. */
export const modoAprovacao = process.env.MODO === 'aprovacao';

let cache: ReturnType<typeof carregarTudo> | undefined;
/** Lê os CSVs uma vez por build. */
export function dados() {
  cache ??= carregarTudo({ gravarSlugs: true });
  return cache;
}
