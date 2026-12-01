// Gera saida/links.csv (nome_exibicao, atendimento, link) para o disparo no WhatsApp.
// Fica FORA de dist/ de propósito: dist/ é publicado, e a lista de links não pode ficar pública.
import { mkdirSync, writeFileSync } from 'node:fs';
import { loadEnv } from 'vite';
import { carregarTudo } from '../src/lib/dados.mjs';

const env = { ...loadEnv('production', process.cwd(), ''), ...process.env };
const site = (env.SITE_URL || 'https://kingmarketing.com.br').replace(/\/$/, '');
const base = `/${(env.BASE_PATH || '/retro/').replace(/^\/|\/$/g, '')}/`.replace('//', '/');

const { clientes } = carregarTudo();
const aspas = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
const linhas = [['nome_exibicao', 'atendimento', 'link'].join(',')];
for (const c of clientes) linhas.push([c.nome_exibicao, c.atendimento, `${site}${base}${c.slug}/`].map(aspas).join(','));

mkdirSync('saida', { recursive: true });
writeFileSync('saida/links.csv', '﻿' + linhas.join('\n') + '\n');
console.log(`✓ saida/links.csv com ${clientes.length} link(s) — base ${site}${base}`);
