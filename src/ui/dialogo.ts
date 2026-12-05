import { html, type Bruto } from './html';

function abrir(conteudo: Bruto, classe = ''): HTMLDialogElement {
  const d = document.createElement('dialog');
  d.className = classe;
  d.innerHTML = conteudo.valor;
  document.body.append(d);
  d.addEventListener('close', () => d.remove());
  d.showModal();
  return d;
}

export interface Opcao {
  valor: string;
  rotulo: string;
  tipo?: 'primario' | 'perigo' | 'neutro';
}

/** Pergunta com várias opções. Devolve o valor escolhido ou null se fechar. */
export function escolher(titulo: string, texto: string | Bruto, opcoes: Opcao[]): Promise<string | null> {
  return new Promise((resolve) => {
    const d = abrir(html`
      <form method="dialog" class="dlg">
        <h2>${titulo}</h2>
        <div class="dlg-texto">${texto}</div>
        <div class="dlg-botoes coluna">
          ${opcoes.map((o) => html`<button class="btn ${o.tipo ?? 'neutro'}" value="${o.valor}">${o.rotulo}</button>`)}
        </div>
      </form>`);
    d.addEventListener('close', () => resolve(d.returnValue && d.returnValue !== 'cancelar' ? d.returnValue : null));
  });
}

export async function confirmar(titulo: string, texto: string | Bruto, rotuloOk = 'Confirmar', perigo = false): Promise<boolean> {
  const r = await escolher(titulo, texto, [
    { valor: 'ok', rotulo: rotuloOk, tipo: perigo ? 'perigo' : 'primario' },
    { valor: 'cancelar', rotulo: 'Cancelar' },
  ]);
  return r === 'ok';
}

export async function avisar(titulo: string, texto: string | Bruto): Promise<void> {
  await escolher(titulo, texto, [{ valor: 'ok', rotulo: 'OK', tipo: 'primario' }]);
}

/**
 * Formulário em diálogo. `enviar` devolve uma mensagem de erro para manter o diálogo aberto,
 * ou null para fechar. `aoAbrir` permite ligar comportamentos aos campos.
 */
export function formulario(
  titulo: string,
  campos: Bruto,
  enviar: (f: FormData, form: HTMLFormElement) => Promise<string | null>,
  opcoes: { rotuloOk?: string; aoAbrir?: (form: HTMLFormElement) => void } = {},
): Promise<boolean> {
  return new Promise((resolve) => {
    let salvo = false;
    const d = abrir(html`
      <form class="dlg" novalidate>
        <h2>${titulo}</h2>
        ${campos}
        <p class="erro" role="alert" hidden></p>
        <div class="dlg-botoes">
          <button type="button" class="btn neutro" data-fechar>Cancelar</button>
          <button type="submit" class="btn primario">${opcoes.rotuloOk ?? 'Salvar'}</button>
        </div>
      </form>`);
    const form = d.querySelector('form') as HTMLFormElement;
    const erro = form.querySelector('.erro') as HTMLParagraphElement;
    form.querySelector('[data-fechar]')?.addEventListener('click', () => d.close());
    opcoes.aoAbrir?.(form);
    (form.querySelector('input:not([type=hidden]),select,textarea') as HTMLElement | null)?.focus();
    form.addEventListener('submit', async (ev) => {
      ev.preventDefault();
      const botao = form.querySelector('button[type=submit]') as HTMLButtonElement;
      botao.disabled = true;
      try {
        const msg = await enviar(new FormData(form), form);
        if (msg) {
          erro.textContent = msg;
          erro.hidden = false;
        } else {
          salvo = true;
          d.close();
        }
      } catch (e) {
        erro.textContent = e instanceof Error ? e.message : String(e);
        erro.hidden = false;
      } finally {
        botao.disabled = false;
      }
    });
    d.addEventListener('close', () => resolve(salvo));
  });
}
