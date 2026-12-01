import type { ImageMetadata } from 'astro';

// Todas as imagens do projeto passam pelo pipeline do Astro (WebP, tamanhos, caminho base).
const todas = import.meta.glob<{ default: ImageMetadata }>('/imagens/**/*.{png,jpg,jpeg,webp}', { eager: true });
const marca = import.meta.glob<{ default: ImageMetadata }>('/marca/*.{png,svg,webp}', { eager: true });

export function imagem(pasta: string, arquivo?: string | null): ImageMetadata | null {
  if (!arquivo) return null;
  return todas[`/imagens/${pasta}/${arquivo}`]?.default ?? null;
}

/** Elemento 3D de imagens/elementos/. Se o arquivo não existir, retorna null (usa placeholder). */
export const elemento = (nome: string) => imagem('elementos', `${nome}.png`);

/** Logo da King em marca/ (logo.svg ou logo.png). Null = usar logo em texto. */
export function logoKing(): ImageMetadata | null {
  const chave = Object.keys(marca).find((k) => /\/logo[^/]*\.(svg|png|webp)$/i.test(k));
  return chave ? marca[chave].default : null;
}
