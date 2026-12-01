// @ts-check
import { defineConfig } from 'astro/config';
import { loadEnv } from 'vite';

// Variáveis de ambiente (podem vir de um arquivo .env — ver .env.example):
//   BASE_PATH  caminho base. Pages (aprovação): /retrospectivaking/ · Produção (King): /retro/
//   SITE_URL   domínio.      Pages: https://felipekaranb-hub.github.io · Produção: https://kingmarketing.com.br
//   MODO       "aprovacao" liga a página inicial com a lista de clientes. Qualquer outro valor = produção.
const arquivoEnv = loadEnv(process.env.NODE_ENV ?? 'production', process.cwd(), '');
for (const chave of ['BASE_PATH', 'SITE_URL', 'MODO']) {
  if (!process.env[chave] && arquivoEnv[chave]) process.env[chave] = arquivoEnv[chave];
}

export default defineConfig({
  site: process.env.SITE_URL || 'https://kingmarketing.com.br',
  base: process.env.BASE_PATH || '/retro/',
  trailingSlash: 'ignore',
  build: { format: 'directory', assets: '_assets' },
  devToolbar: { enabled: false },
  // resvg é binário nativo: não empacotar.
  vite: { ssr: { external: ['@resvg/resvg-js'] } },
});
