// Botão "Compartilhar": Web Share API com o arquivo do card, quando o aparelho suporta.
// Se não suportar, o botão fica escondido e só o "Baixar imagem" aparece.
export function iniciarCompartilhar() {
  const btn = document.querySelector<HTMLButtonElement>('#compartilhar');
  if (!btn) return;
  const url = btn.dataset.card!;
  const nome = btn.dataset.arquivo!;
  const titulo = btn.dataset.titulo ?? 'Minha retrospectiva 2026';

  const teste = new File([new Blob(['x'], { type: 'image/png' })], nome, { type: 'image/png' });
  if (!navigator.canShare || !navigator.canShare({ files: [teste] })) return;
  btn.hidden = false;

  // Baixa o card antes do clique, para o compartilhamento abrir na hora (o iPhone exige isso).
  let arquivo: Promise<File> | null = null;
  const preparar = () => (arquivo ??= fetch(url)
    .then((r) => r.blob())
    .then((b) => new File([b], nome, { type: 'image/png' })));
  new IntersectionObserver((entradas, obs) => {
    if (entradas.some((e) => e.isIntersecting)) { preparar(); obs.disconnect(); }
  }, { rootMargin: '600px' }).observe(btn);

  btn.addEventListener('click', async () => {
    try {
      await navigator.share({ files: [await preparar()], title: titulo });
    } catch (e) {
      if ((e as Error).name !== 'AbortError') window.location.href = url;
    }
  });
}
