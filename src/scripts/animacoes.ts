// Animações (seção 5.4 do briefing).
// Só rodam com a classe `anima` no <html>, que NÃO é colocada quando o usuário pede
// movimento reduzido (prefers-reduced-motion). Nesse caso a página fica estática:
// sem parallax, sem contadores (o valor final já está no HTML), sem tela de carregamento.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { formatarPorTipo, formatarComoFinal } from '../lib/formato.mjs';

const $ = <T extends Element = HTMLElement>(sel: string, raiz: ParentNode = document) => raiz.querySelector<T>(sel as any) as T | null;
const $$ = <T extends Element = HTMLElement>(sel: string, raiz: ParentNode = document) => Array.from(raiz.querySelectorAll<T>(sel as any)) as T[];
const sorteio = (min: number, max: number) => min + Math.random() * (max - min);

export function iniciarAnimacoes() {
  if (!document.documentElement.classList.contains('anima')) return;
  gsap.registerPlugin(ScrollTrigger);

  // Rolagem suave. No toque (celular) o Lenis deixa a rolagem nativa, que é mais leve.
  const lenis = new Lenis({ lerp: 0.12 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);

  dividirPalavras();
  const intro = animarPalavrasIntro();
  abertura(lenis, () => intro.play());
  animarPalavras();
  linhaDoTempo(lenis);
  objetos();
  surgir();
  coroaCai();
  contadores();

  window.addEventListener('load', () => ScrollTrigger.refresh());
}

// ---------------------------------------------------------------------------
// 4.0 Abertura: barra enche, "Calma, foi muita coisa." e some.
// ---------------------------------------------------------------------------
function abertura(lenis: Lenis, aoTerminar: () => void) {
  const el = $('#abertura');
  if (!el) return aoTerminar();
  el.style.animation = 'none'; // desliga a "saída de segurança" do CSS: o JS assumiu
  lenis.stop();
  window.scrollTo(0, 0);

  gsap.timeline({
    onComplete: () => {
      el.style.display = 'none';
      lenis.start();
      ScrollTrigger.refresh();
    },
  })
    .from('#abertura .obj-coroa', { y: -120, rotation: -40, opacity: 0, duration: 0.9, ease: 'bounce.out' }, 0)
    .to('#barra', { scaleX: 1, duration: 1.7, ease: 'power2.inOut' }, 0)
    .to('#calma', { opacity: 1, y: 0, duration: 0.4 }, 0.9)
    .from('#calma', { y: 12, duration: 0.4 }, 0.9)
    .to(el, { autoAlpha: 0, duration: 0.45, ease: 'power2.in', onStart: aoTerminar }, '+=0.5');
}

// ---------------------------------------------------------------------------
// Texto palavra por palavra
// ---------------------------------------------------------------------------
function dividirPalavras() {
  for (const bloco of $$('[data-palavras]')) {
    const andar = (no: Node) => {
      for (const filho of Array.from(no.childNodes)) {
        if (filho.nodeType === Node.TEXT_NODE) {
          const partes = (filho.textContent ?? '').split(/(\s+)/);
          const frag = document.createDocumentFragment();
          for (const p of partes) {
            if (!p) continue;
            if (/^\s+$/.test(p)) frag.append(p);
            else {
              const s = document.createElement('span');
              s.className = 'palavra';
              s.textContent = p;
              frag.append(s);
            }
          }
          filho.replaceWith(frag);
        } else if (filho.nodeType === Node.ELEMENT_NODE && (filho as Element).tagName !== 'BR') {
          andar(filho);
        }
      }
    };
    andar(bloco);
  }
}

const DE_PALAVRA = { y: 36, opacity: 0, rotation: 5, duration: 0.55, stagger: 0.055, ease: 'back.out(1.7)' };

function animarPalavrasIntro() {
  const tl = gsap.timeline({ paused: true });
  const blocos = $$('#intro [data-palavras]');
  blocos.forEach((b, i) => tl.from($$('.palavra', b), { ...DE_PALAVRA }, i === 0 ? 0 : '-=0.2'));
  tl.from('#intro .logo-cliente', { scale: 0, rotation: -30, duration: 0.6, ease: 'back.out(2)' }, 0);
  return tl;
}

function animarPalavras() {
  for (const bloco of $$('[data-palavras]')) {
    if (bloco.closest('#intro')) continue;
    gsap.from($$('.palavra', bloco), {
      ...DE_PALAVRA,
      scrollTrigger: { trigger: bloco, start: 'top 88%', once: true },
    });
  }
}

// ---------------------------------------------------------------------------
// 4.1 Tela 2: meses e eventos voando, ritmo acelerando com o scroll.
// ---------------------------------------------------------------------------
function linhaDoTempo(lenis: Lenis) {
  const sec = $('#linha');
  if (!sec) return;
  const itens = $$('li', sec);
  const objs = $$('.obj-linha', sec);
  const regua = $('#regua-enche', sec);
  const dica = $('#linha-dica', sec);
  gsap.set(objs, { autoAlpha: 0, scale: 0, xPercent: -50 });

  // Animação por TEMPO (não pela rolagem): no celular, um "peteleco" no dedo atravessava o ano inteiro
  // de uma vez. Agora a tela para, o ano passa acelerando (~5s) e a rolagem volta. Um toque acelera.
  const tl = gsap.timeline({ paused: true });
  let n = 0;
  let atual: HTMLElement | null = null;
  itens.forEach((li, i) => {
    // Cada item chega mais rápido e fica menos tempo que o anterior. Meses riscados (antes do cliente chegar) voam.
    const pressa = li.classList.contains('riscado') ? 0.65 : 1;
    const entra = Math.max(0.22, 0.42 - i * 0.03) * pressa;
    const segura = Math.max(0.14, 0.4 - i * 0.04) * pressa;
    const ultimo = i === itens.length - 1;
    const selo = li.classList.contains('selo');
    const alfa = li.classList.contains('riscado') ? 0.4 : 1;
    const lado = i % 2 ? 1 : -1;
    const inicio = tl.duration();

    if (selo) {
      tl.fromTo(li, { autoAlpha: 0, scale: 3, rotation: -14 },
        { autoAlpha: 1, scale: 1, rotation: -4, duration: entra + 0.15, ease: 'back.out(1.4)' }, inicio);
    } else {
      tl.fromTo(li,
        { autoAlpha: 0, scale: 0.25, xPercent: lado * 60, rotation: lado * 10 },
        { autoAlpha: alfa, scale: 1, xPercent: 0, rotation: lado * -2, duration: entra, ease: 'back.out(1.6)' }, inicio);
    }
    if (regua) tl.to(regua, { scaleX: Number(li.dataset.mes) / 12, duration: entra, ease: 'power1.out' }, inicio);

    if (li.dataset.elemento && objs[n]) {
      const o = objs[n++];
      const giro = Number(o.dataset.giro) || 0;
      if (atual) tl.to(atual, { autoAlpha: 0, y: -160, rotation: `+=${lado * 60}`, scale: 0.5, duration: entra * 0.6, ease: 'power2.in' }, inicio);
      tl.fromTo(o, { autoAlpha: 0, scale: 0, rotation: giro - lado * 90, y: 60 },
        { autoAlpha: 1, scale: 1, rotation: giro, y: 0, duration: entra + 0.1, ease: 'back.out(2.2)' }, inicio + entra * 0.15);
      atual = o;
    }

    if (!ultimo) {
      tl.to(li, { autoAlpha: 0, scale: 1.5, xPercent: -lado * 50, y: -40, duration: entra * 0.5, ease: 'power2.in' },
        `+=${selo ? segura + 0.45 : segura}`);
    } else {
      tl.to(li, { scale: 1.1, duration: 0.25, yoyo: true, repeat: 1, ease: 'sine.inOut' }, '+=0.1');
    }
  });
  if (dica) tl.to(dica, { autoAlpha: 0, duration: 0.3 }, '-=0.3');

  // Trava a rolagem enquanto o ano passa (Lenis + toque/roda, para cobrir o iPhone).
  const bloquear = (e: Event) => e.preventDefault();
  const travar = () => {
    lenis.stop();
    window.addEventListener('touchmove', bloquear, { passive: false });
    window.addEventListener('wheel', bloquear, { passive: false });
  };
  const destravar = () => {
    window.removeEventListener('touchmove', bloquear);
    window.removeEventListener('wheel', bloquear);
    lenis.start();
  };
  tl.eventCallback('onComplete', destravar);
  // Segurança: nunca deixa a rolagem travada por mais de 12s.
  const seguranca = () => window.setTimeout(() => { if (tl.progress() < 1) tl.progress(1); destravar(); }, 12000);

  // Um toque na tela acelera o resto.
  sec.addEventListener('click', () => { if (tl.isActive()) tl.timeScale(3); });
  (window as any).__linhaDuracao = () => tl.duration();

  ScrollTrigger.create({
    trigger: sec,
    start: 'top 35%',
    once: true,
    onEnter: () => {
      travar();
      seguranca();
      // Encaixa a tela no topo antes de começar.
      lenis.scrollTo(sec, { offset: -8, duration: 0.5, force: true, onComplete: () => tl.play() });
      // Se o encaixe não terminar (rolagem nativa no toque), começa assim mesmo.
      window.setTimeout(() => { if (!tl.isActive() && tl.progress() === 0) tl.play(); }, 650);
    },
  });
}

// ---------------------------------------------------------------------------
// Parallax dos objetos 3D (camadas com velocidades diferentes)
// ---------------------------------------------------------------------------
function objetos() {
  for (const el of $$('.obj[data-vel]')) {
    const vel = Number(el.dataset.vel) || 0;
    const giro = Number(el.dataset.giro) || 0;
    const sec = el.closest('section')!;
    el.style.transform = '';
    gsap.set(el, { rotation: giro });
    if (el.classList.contains('obj-linha') || el.id === 'coroa-cai' || el.closest('#abertura')) continue;

    gsap.from(el, {
      scale: 0.4, opacity: 0, duration: 0.7, ease: 'back.out(2)',
      scrollTrigger: { trigger: sec, start: 'top 75%', once: true },
    });
    if (vel) {
      gsap.fromTo(el, { y: vel * -220 }, {
        y: vel * 220, rotation: giro + vel * 25, ease: 'none',
        scrollTrigger: { trigger: sec, start: 'top bottom', end: 'bottom top', scrub: true },
      });
    }
  }
}

function coroaCai() {
  const coroa = $('#coroa-cai');
  if (!coroa) return;
  gsap.fromTo(coroa, { y: -260, rotation: -50, opacity: 0 }, {
    y: 0, rotation: -6, opacity: 1, ease: 'bounce.out',
    scrollTrigger: { trigger: coroa.closest('section'), start: 'top 85%', end: 'top 15%', scrub: 0.6 },
  });
}

// Cards e post: surgem com um pulinho
function surgir() {
  for (const el of $$('[data-surge]')) {
    gsap.from(el, {
      y: 40, opacity: 0, scale: 0.9, duration: 0.6, ease: 'back.out(1.6)',
      scrollTrigger: { trigger: el, start: 'top 92%', once: true },
    });
  }
}

// ---------------------------------------------------------------------------
// Números contando do zero ao entrar na tela (+ tambores e confete no faturamento)
// ---------------------------------------------------------------------------
function contadores() {
  for (const el of $$('[data-contador]')) {
    const valor = Number(el.dataset.valor);
    const tipo = el.dataset.tipo ?? 'numero';
    const sec = el.closest('section')!;
    const especial = sec.classList.contains('especial');
    const mostrar = (v: number) => (el.textContent = formatarComoFinal(tipo, v, valor));

    el.style.minHeight = `${el.offsetHeight}px`; // reserva o espaço do número final (nada pula)
    mostrar(0);
    const tambores = $('[data-tambores]', sec);
    const gatilho = { trigger: sec, start: 'top 55%', once: true };

    if (tambores) {
      gsap.fromTo(tambores, { rotation: -2.5 }, {
        rotation: 2.5, duration: 0.07, repeat: 15, yoyo: true, ease: 'none', scrollTrigger: gatilho,
      });
      gsap.from(el, { opacity: 0, scale: 0.6, duration: 0.5, delay: 1.2, ease: 'back.out(2)', scrollTrigger: gatilho });
    }
    const o = { v: 0 };
    gsap.to(o, {
      v: valor,
      duration: especial ? 2.2 : 1.6,
      delay: especial ? 1.2 : 0.1,
      ease: 'power3.out',
      onUpdate: () => mostrar(o.v),
      onComplete: () => {
        el.textContent = formatarPorTipo(tipo, valor);
        if (especial) confete(sec);
      },
      scrollTrigger: gatilho,
    });
  }
}

function confete(sec: HTMLElement) {
  const caixa = $('.confete', sec);
  if (!caixa) return;
  const cores = ['#ffcb05', '#c9b6ff', '#3d5afe', '#ffffff'];
  for (let i = 0; i < 46; i++) {
    const p = document.createElement('i');
    const largura = sorteio(6, 12);
    p.style.cssText = `position:absolute;left:50%;top:38%;width:${largura}px;height:${largura * 1.5}px;`
      + `background:${cores[i % cores.length]};border-radius:2px;`;
    caixa.append(p);
    const angulo = sorteio(-Math.PI, 0);
    const forca = sorteio(120, 260);
    gsap.timeline({ onComplete: () => p.remove() })
      .to(p, { x: Math.cos(angulo) * forca, y: Math.sin(angulo) * forca, rotation: sorteio(-360, 360), duration: 0.5, ease: 'power2.out' })
      .to(p, { y: `+=${sorteio(400, 650)}`, x: `+=${sorteio(-60, 60)}`, rotation: `+=${sorteio(-540, 540)}`, opacity: 0, duration: sorteio(1.6, 2.4), ease: 'power1.in' });
  }
}
