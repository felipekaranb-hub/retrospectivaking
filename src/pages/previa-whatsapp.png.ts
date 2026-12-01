// Imagem da prévia do link no WhatsApp (og:image), 1200×630, genérica da campanha. Sem números.
import type { APIRoute } from 'astro';
import { gerarPrevia } from '../lib/card.mjs';

export const GET: APIRoute = async () =>
  new Response(await gerarPrevia(), { headers: { 'Content-Type': 'image/png' } });
