// Card compartilhável 1080×1920 de cada cliente, gerado no build (arquivo estático).
import type { APIRoute } from 'astro';
import { dados } from '../../lib/site';
import { gerarCard } from '../../lib/card.mjs';

export function getStaticPaths() {
  return dados().clientes.map((c) => ({ params: { slug: c.slug }, props: { c } }));
}

export const GET: APIRoute = async ({ props }) =>
  new Response(await gerarCard(props.c), { headers: { 'Content-Type': 'image/png' } });
