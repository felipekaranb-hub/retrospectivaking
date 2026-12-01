// Versão leve do card (540 px, WebP) só para mostrar na página. O download é o PNG em tamanho cheio.
import type { APIRoute } from 'astro';
import sharp from 'sharp';
import { dados } from '../../lib/site';
import { gerarCard } from '../../lib/card.mjs';

export function getStaticPaths() {
  return dados().clientes.map((c) => ({ params: { slug: c.slug }, props: { c } }));
}

export const GET: APIRoute = async ({ props }) => {
  const webp = await sharp(await gerarCard(props.c)).resize({ width: 540 }).webp({ quality: 80 }).toBuffer();
  return new Response(webp, { headers: { 'Content-Type': 'image/webp' } });
};
