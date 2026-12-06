/**
 * Selos de terceiros fixos no rodapé (ex.: "Powered by Netlify" no plano gratuito) ficam por cima da
 * barra de abas. Este módulo mede o que estiver fixo na faixa inferior da tela, fora do app, e grava a
 * altura em --folga-selo; o CSS sobe a barra e o espaço final do conteúdo nessa medida.
 * O selo é desenhado num frame isolado: não alteramos nem escondemos o selo, só desviamos dele.
 */
const IGNORAR = new Set(['SCRIPT', 'STYLE', 'LINK', 'NOSCRIPT', 'TEMPLATE', 'DIALOG']);
/** Só conta o que encosta nesta faixa do rodapé. */
const FAIXA_RODAPE = 120;
/** Acima disso é um painel aberto (ex.: o cartão do selo expandido), não o selo em repouso. */
const ALTURA_MAXIMA = 140;

function retangulos(el: Element): DOMRect[] {
  const alvos: Element[] = [el, ...Array.from(el.querySelectorAll('iframe'))];
  if (el.shadowRoot) alvos.push(...Array.from(el.shadowRoot.querySelectorAll('iframe, div')));
  return alvos.map((a) => a.getBoundingClientRect());
}

/** Altura, a partir da base da tela, ocupada por elementos de fora do app. */
export function medirFolga(raiz: Element = document.body, alturaJanela = window.innerHeight): number {
  let folga = 0;
  for (const el of Array.from(raiz.children)) {
    if (IGNORAR.has(el.tagName) || el.id === 'app') continue;
    for (const r of retangulos(el)) {
      if (r.width <= 0 || r.height <= 0 || r.height > ALTURA_MAXIMA) continue;
      if (r.bottom < alturaJanela - FAIXA_RODAPE || r.top >= alturaJanela) continue;
      folga = Math.max(folga, Math.ceil(alturaJanela - r.top));
    }
  }
  return Math.min(folga, ALTURA_MAXIMA);
}

export function desviarDeSelos(): void {
  let ultimo = -1;
  const aplicar = (): void => {
    const f = medirFolga();
    if (f === ultimo) return;
    ultimo = f;
    document.documentElement.style.setProperty('--folga-selo', `${f}px`);
  };
  const tamanho = new ResizeObserver(aplicar);
  const observarFilhos = (): void => {
    for (const el of Array.from(document.body.children)) if (el.id !== 'app' && !IGNORAR.has(el.tagName)) tamanho.observe(el);
    aplicar();
  };
  new MutationObserver(observarFilhos).observe(document.body, { childList: true });
  addEventListener('resize', aplicar);
  observarFilhos();
  // O selo chega depois do carregamento e pode animar a entrada: confere mais algumas vezes.
  for (const ms of [500, 1500, 3000, 6000]) setTimeout(aplicar, ms);
}
