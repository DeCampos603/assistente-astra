import { CATEGORIAS_AJUDA, guiaDoCatalogo, normalizarBusca, textoDoTopico, type CategoriaAjuda, type TopicoAjuda } from '../domain/ajuda';
import { atual } from './contexto';
import { html, type Bruto } from './html';

const ehCategoria = (c: string | null): c is CategoriaAjuda => CATEGORIAS_AJUDA.some((x) => x === c);

function cartao(t: TopicoAjuda): Bruto {
  return html`<li><details class="cartao ajuda" data-texto="${textoDoTopico(t)}">
    <summary><span>${t.titulo}</span><span class="sub mono">${t.categoria}</span></summary>
    ${t.texto ? html`<p>${t.texto}</p>` : ''}
    ${t.passos?.length ? html`<ol>${t.passos.map((p) => html`<li>${p}</li>`)}</ol>` : ''}
    ${t.dicas?.length ? html`<ul class="dicas">${t.dicas.map((d) => html`<li>${d}</li>`)}</ul>` : ''}
    ${t.pagina ? html`<p class="sub">Manual, pág. ${t.pagina}</p>` : ''}
  </details></li>`;
}

export function telaAjuda(params: URLSearchParams): Bruto {
  const guia = guiaDoCatalogo(atual().catalogo.id);
  const c = params.get('c');
  const categoria = ehCategoria(c) ? c : null;
  const topicos = guia.topicos.filter((t) => !categoria || t.categoria === categoria);
  const qtd = (cat: CategoriaAjuda): number => guia.topicos.filter((t) => t.categoria === cat).length;
  return html`
    <label class="busca"><input type="search" placeholder="Buscar: pneu, fusível, luz do óleo…" data-busca-ajuda autocomplete="off" aria-label="Buscar na ajuda"></label>
    <nav class="filtros">
      <a class="chip-filtro ${categoria ? '' : 'ativo'}" href="#ajuda">Tudo <b>${guia.topicos.length}</b></a>
      ${CATEGORIAS_AJUDA.filter((cat) => qtd(cat) > 0).map((cat) => html`<a class="chip-filtro ${cat === categoria ? 'ativo' : ''}" href="#ajuda?c=${encodeURIComponent(cat)}">${cat} <b>${qtd(cat)}</b></a>`)}
    </nav>
    <p class="sub">${guia.fonte}</p>
    <ul class="lista-cartoes">${topicos.map(cartao)}</ul>
    <p class="sub centro" data-ajuda-vazia hidden>Nada encontrado. Tente outra palavra.</p>
    <p class="sub">Resumo para consulta rápida. Em caso de dúvida, siga o manual do carro ou um profissional.</p>`;
}

/** Filtra os cartões já desenhados, sem redesenhar a tela (mantém o foco no campo). */
export function filtrarAjuda(texto: string): void {
  const termos = normalizarBusca(texto).split(/\s+/).filter(Boolean);
  let visiveis = 0;
  document.querySelectorAll<HTMLDetailsElement>('details.ajuda').forEach((el) => {
    const ok = termos.every((w) => (el.dataset.texto ?? '').includes(w));
    const li = el.parentElement;
    if (li) li.hidden = !ok;
    if (ok) visiveis++;
    el.open = ok && termos.length > 0 && visiveis <= 3;
  });
  const vazio = document.querySelector<HTMLElement>('[data-ajuda-vazia]');
  if (vazio) vazio.hidden = visiveis > 0;
}
