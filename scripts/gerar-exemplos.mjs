// Gera as imagens ILUSTRATIVAS dos clientes e do atendimento fictícios.
// Rodar só quando quiser recriar as imagens de exemplo: `npm run exemplos`.
// Nada aqui é de cliente real. Não usar foto de pessoa real.
import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';

const raiz = new URL('../imagens/', import.meta.url);
const salvar = async (svg, pasta, nome, formato = 'png') => {
  await mkdir(new URL(pasta + '/', raiz), { recursive: true });
  let img = sharp(Buffer.from(svg));
  img = formato === 'jpg' ? img.jpeg({ quality: 86 }) : img.png();
  await img.toFile(new URL(`${pasta}/${nome}`, raiz).pathname);
  console.log(`✓ imagens/${pasta}/${nome}`);
};

const fonte = `font-family="Inter, DejaVu Sans, sans-serif"`;

// ---------- Logos ----------
const logos = {
  'pao-dourado.png': `
  <svg xmlns="http://www.w3.org/2000/svg" width="800" height="800" viewBox="0 0 800 800">
    <circle cx="400" cy="400" r="380" fill="#F4E3C1"/>
    <circle cx="400" cy="400" r="380" fill="none" stroke="#8A4B12" stroke-width="18"/>
    <g transform="translate(400 330)">
      <ellipse cx="0" cy="0" rx="190" ry="105" fill="#D98E2B"/>
      <ellipse cx="0" cy="-12" rx="170" ry="80" fill="#EFAE4A"/>
      <path d="M-110 -40 q30 40 0 80 M-40 -55 q30 50 0 105 M30 -55 q30 50 0 105 M100 -40 q30 40 0 80"
        stroke="#B86B17" stroke-width="14" fill="none" stroke-linecap="round"/>
    </g>
    <text x="400" y="560" text-anchor="middle" ${fonte} font-weight="800" font-size="74" fill="#5B2F08">PÃO DOURADO</text>
    <text x="400" y="625" text-anchor="middle" ${fonte} font-weight="600" font-size="38" letter-spacing="10" fill="#8A4B12">PADARIA</text>
  </svg>`,
  'bella-moda.png': `
  <svg xmlns="http://www.w3.org/2000/svg" width="800" height="800" viewBox="0 0 800 800">
    <rect x="20" y="20" width="760" height="760" rx="120" fill="#2B1630"/>
    <path d="M400 170 l55 60 h-30 v40 l140 120 h-330 l140 -120 v-40 h-30z" fill="none" stroke="#F2A7C3" stroke-width="16" stroke-linejoin="round"/>
    <text x="400" y="560" text-anchor="middle" font-family="DejaVu Serif, serif" font-style="italic" font-weight="700" font-size="120" fill="#F2A7C3">Bella</text>
    <text x="400" y="640" text-anchor="middle" ${fonte} font-weight="600" font-size="44" letter-spacing="22" fill="#FFFFFF">MODA</text>
  </svg>`,
  'studio-equilibrio.png': `
  <svg xmlns="http://www.w3.org/2000/svg" width="800" height="800" viewBox="0 0 800 800">
    <circle cx="400" cy="400" r="380" fill="#DDEFE6"/>
    <circle cx="400" cy="250" r="46" fill="#2F7D5B"/>
    <path d="M400 300 v150 M400 360 l-150 -60 M400 360 l150 -60 M400 450 l-110 90 M400 450 l110 90"
      stroke="#2F7D5B" stroke-width="30" stroke-linecap="round" fill="none"/>
    <text x="400" y="630" text-anchor="middle" ${fonte} font-weight="800" font-size="68" fill="#1E4D39">EQUILÍBRIO</text>
    <text x="400" y="690" text-anchor="middle" ${fonte} font-weight="500" font-size="30" letter-spacing="6" fill="#2F7D5B">STUDIO DE PILATES</text>
  </svg>`,
};

// ---------- Avatar ilustrativo do atendimento ----------
const avatar = `
<svg xmlns="http://www.w3.org/2000/svg" width="800" height="1000" viewBox="0 0 800 1000">
  <rect width="800" height="1000" fill="#C9B6FF"/>
  <circle cx="660" cy="150" r="90" fill="#F6C945" opacity=".9"/>
  <path d="M120 1000 q0 -260 280 -260 q280 0 280 260z" fill="#3D5AFE"/>
  <rect x="355" y="640" width="90" height="120" rx="40" fill="#E6A57E"/>
  <path d="M215 470 q-20 -300 185 -300 q205 0 185 300 q-10 120 -40 180 h-290 q-30 -60 -40 -180z" fill="#3B2314"/>
  <ellipse cx="400" cy="470" rx="160" ry="190" fill="#F1B993"/>
  <path d="M240 400 q40 -170 160 -170 q120 0 160 170 q-80 -90 -160 -60 q-90 -30 -160 60z" fill="#3B2314"/>
  <ellipse cx="340" cy="470" rx="16" ry="20" fill="#2A1A10"/>
  <ellipse cx="460" cy="470" rx="16" ry="20" fill="#2A1A10"/>
  <path d="M310 430 q30 -18 60 0 M430 430 q30 -18 60 0" stroke="#3B2314" stroke-width="10" fill="none" stroke-linecap="round"/>
  <path d="M345 560 q55 45 110 0" stroke="#A4473A" stroke-width="12" fill="none" stroke-linecap="round"/>
  <circle cx="300" cy="530" r="24" fill="#F08F86" opacity=".45"/>
  <circle cx="500" cy="530" r="24" fill="#F08F86" opacity=".45"/>
  <rect x="560" y="700" width="130" height="170" rx="20" fill="#1d1d1b"/>
  <rect x="575" y="720" width="100" height="120" rx="8" fill="#F6C945"/>
</svg>`;

// ---------- Prints de post (estilo feed, 1080x1350) ----------
const post = ({ usuario, corFundo, corDestaque, arte, legenda, curtidas }) => `
<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350" viewBox="0 0 1080 1350">
  <rect width="1080" height="1350" fill="#FFFFFF"/>
  <circle cx="70" cy="60" r="34" fill="${corDestaque}"/>
  <text x="122" y="72" ${fonte} font-weight="700" font-size="32" fill="#111">${usuario}</text>
  <text x="1010" y="72" ${fonte} font-weight="700" font-size="40" fill="#111">···</text>
  <rect y="120" width="1080" height="1000" fill="${corFundo}"/>
  ${arte}
  <path d="M60 1180 c0 -20 30 -30 40 -8 c10 -22 40 -12 40 8 c0 25 -40 45 -40 45 s-40 -20 -40 -45z" fill="#E0245E"/>
  <circle cx="200" cy="1185" r="24" fill="none" stroke="#111" stroke-width="5"/>
  <path d="M260 1170 l50 15 l-50 15z" fill="none" stroke="#111" stroke-width="5" stroke-linejoin="round"/>
  <text x="60" y="1268" ${fonte} font-weight="700" font-size="30" fill="#111">${curtidas} curtidas</text>
  <text x="60" y="1315" ${fonte} font-size="28" fill="#333"><tspan font-weight="700">${usuario}</tspan> ${legenda}</text>
</svg>`;

const posts = {
  'pao-dourado-post.jpg': post({
    usuario: 'paodourado.ficticio', corFundo: '#F4E3C1', corDestaque: '#D98E2B', curtidas: '3.412',
    legenda: 'Saiu fornada nova! Quem vem?',
    arte: `<g transform="translate(540 600)">
      <ellipse cx="0" cy="40" rx="380" ry="190" fill="#D98E2B"/><ellipse cx="0" cy="10" rx="340" ry="150" fill="#EFAE4A"/>
      <path d="M-220 -60 q50 70 0 140 M-80 -90 q50 90 0 190 M60 -90 q50 90 0 190 M200 -60 q50 70 0 140" stroke="#B86B17" stroke-width="22" fill="none" stroke-linecap="round"/>
      <text x="0" y="-250" text-anchor="middle" ${fonte} font-weight="800" font-size="88" fill="#5B2F08">FORNADA DAS 17H</text>
      <text x="0" y="360" text-anchor="middle" ${fonte} font-weight="600" font-size="48" fill="#8A4B12">quentinho, do jeito que você gosta</text></g>`,
  }),
  'bella-moda-post.jpg': post({
    usuario: 'bellamoda.ficticio', corFundo: '#2B1630', corDestaque: '#F2A7C3', curtidas: '9.870',
    legenda: 'Provador liberado: escolhe o look.',
    arte: `<g transform="translate(540 620)">
      <rect x="-300" y="-380" width="600" height="760" rx="300" fill="#41244A" stroke="#F2A7C3" stroke-width="14"/>
      <path d="M0 -250 l40 45 h-22 v30 l120 100 h-276 l120 -100 v-30 h-22z" fill="none" stroke="#FFFFFF" stroke-width="12" stroke-linejoin="round"/>
      <path d="M-120 -60 h240 l50 360 h-340z" fill="#F2A7C3"/>
      <circle cx="420" cy="-330" r="70" fill="#FFFFFF"/><path d="M400 -360 v60 l50 -30z" fill="#2B1630"/>
      <text x="0" y="455" text-anchor="middle" ${fonte} font-weight="800" font-size="64" fill="#FFFFFF">PROVADOR, PARTE 3</text></g>`,
  }),
  'studio-equilibrio-post.jpg': post({
    usuario: 'studioequilibrio.ficticio', corFundo: '#DDEFE6', corDestaque: '#2F7D5B', curtidas: '1.204',
    legenda: 'Aula experimental de sábado: vagas abertas.',
    arte: `<g transform="translate(540 620)">
      <circle cx="0" cy="-230" r="70" fill="#2F7D5B"/>
      <path d="M0 -150 v230 M0 -60 l-240 -110 M0 -60 l240 -110 M0 80 l-180 160 M0 80 l180 160" stroke="#2F7D5B" stroke-width="48" stroke-linecap="round" fill="none"/>
      <rect x="-380" y="270" width="760" height="40" rx="20" fill="#1E4D39"/>
      <text x="0" y="-360" text-anchor="middle" ${fonte} font-weight="800" font-size="76" fill="#1E4D39">AULA EXPERIMENTAL</text>
      <text x="0" y="420" text-anchor="middle" ${fonte} font-weight="600" font-size="52" fill="#2F7D5B">sábado, 9h · vagas abertas</text></g>`,
  }),
};

for (const [nome, svg] of Object.entries(logos)) await salvar(svg, 'clientes', nome);
await salvar(avatar, 'atendimentos', 'duda.png');
for (const [nome, svg] of Object.entries(posts)) await salvar(svg, 'posts', nome, 'jpg');
