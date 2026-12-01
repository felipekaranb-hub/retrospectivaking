// npm run validar
// Confere as planilhas e as imagens e mostra, cliente por cliente, o que vai aparecer.
// Com --build (usado pelo `npm run build`), para o build se houver erro.
import { carregarTudo } from '../src/lib/dados.mjs';

const modoBuild = process.argv.includes('--build');
const noCI = !!process.env.CI;

const { clientes, atendimentos, erros, avisos, slugsNovos } = carregarTudo({ gravarSlugs: true });

const titulo = (t) => console.log(`\n\x1b[1m${t}\x1b[0m`);

titulo(`Retrospectiva 2026 · ${clientes.length} cliente(s), ${atendimentos.size} atendimento(s)`);

if (slugsNovos.length) {
  const msg = `Link novo criado para: ${slugsNovos.join(', ')}. Salve (commite) o arquivo dados/slugs.json para o link não mudar.`;
  if (noCI) erros.push(`✗ ${msg} (o link foi criado durante o build automático e mudaria a cada build)`);
  else console.log(`\n★ ${msg}`);
}

titulo('O que vai aparecer em cada retrospectiva');
for (const c of clientes) {
  const marca = c.valido ? '✓' : '✗';
  console.log(`\n${marca} ${c.nome_exibicao || c.nome_cliente}  →  /${c.slug ?? '?'}`);
  console.log(`   Período: ${c.chegouDepois ? `desde ${c.mesInicioNome} ("desde que você chegou")` : 'ano inteiro'}`);
  console.log(`   Atendimento: ${c.atendimento || '—'}${c.atendimentoDados?.spotifyEmbed ? ' (com player do Spotify)' : ''}`);
  console.log(`   Coroação (${c.metricas.length} métrica(s)): ${c.metricas.map((m) => `${m.titulo} ${m.formatado}`).join(' · ') || 'nenhuma'}`);
  console.log(`   Card compartilhável: ${c.metricasCard.map((m) => `${m.titulo} ${m.formatado}`).join(' · ') || 'só nome e post'}`);
  const rel = c.relSorteados.length
    ? `sorteados do banco de exageros: ${c.relSorteados.map((r) => r.replace('rel_', '')).join(', ')}`
    : 'todos preenchidos';
  console.log(`   Nossos números: ${rel}`);
  console.log(`   Post do ano: ${c.melhor_post_arquivo || '—'}${c.melhor_post_destaque ? ` ("${c.melhor_post_destaque}")` : ''}`);
}

if (avisos.length) {
  titulo(`Avisos (${avisos.length}) — não impedem o build`);
  avisos.forEach((a) => console.log(a));
}

if (erros.length) {
  titulo(`Erros (${erros.length}) — corrija antes de publicar`);
  erros.forEach((e) => console.log(`\x1b[31m${e}\x1b[0m`));
  console.log('');
  if (modoBuild || noCI) process.exit(1);
  process.exitCode = 1;
} else {
  console.log('\n\x1b[32m✓ Tudo certo com as planilhas e imagens.\x1b[0m\n');
}
