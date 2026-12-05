import { atual, definirRender, recarregar, repo } from './contexto';
import { avisar } from './dialogo';
import { html, type Bruto } from './html';
import { apagarAbastecimento, editarAbastecimento, novoAbastecimento, telaAbastecer } from './telaAbastecer';
import { itemAjustar, itemFeito, itemNaoAplica, itemReativar, telaManutencao } from './telaManutencao';
import { exportar, importar, salvarConfig, telaMais } from './telaMais';
import { apagarLeitura, editarLeitura, novaLeitura, telaPainel } from './telaPainel';
import { apagarServico, editarServico, novoServico, telaServicos } from './telaServicos';

type Rota = 'painel' | 'manutencao' | 'servicos' | 'abastecer' | 'mais';
const ABAS: [Rota, string, string][] = [
  ['painel', 'Painel', '◉'],
  ['manutencao', 'Manutenção', '🔧'],
  ['servicos', 'Serviços', '📋'],
  ['abastecer', 'Abastecer', '⛽'],
  ['mais', 'Mais', '⋯'],
];

let persistente: boolean | null = null;

function rotaAtual(): { rota: Rota; params: URLSearchParams } {
  const [nome = '', query = ''] = location.hash.slice(1).split('?');
  const rota = (ABAS.find(([r]) => r === nome)?.[0] ?? 'painel') as Rota;
  return { rota, params: new URLSearchParams(query) };
}

function conteudo(rota: Rota, params: URLSearchParams): Bruto {
  switch (rota) {
    case 'manutencao': return telaManutencao(params);
    case 'servicos': return telaServicos();
    case 'abastecer': return telaAbastecer();
    case 'mais': return telaMais(persistente);
    default: return telaPainel();
  }
}

function render(): void {
  const { rota, params } = rotaAtual();
  const raiz = document.getElementById('app');
  if (!raiz) return;
  const titulo = ABAS.find(([r]) => r === rota)?.[1] ?? '';
  const vencidas = atual().painel.fila.filter((s) => s.estado === 'vencida').length;
  raiz.innerHTML = html`
    <header class="topo"><h1>${rota === 'painel' ? 'Assistente Astra' : titulo}</h1></header>
    <main id="conteudo">${conteudo(rota, params)}</main>
    <nav class="abas">${ABAS.map(([r, nome, icone]) => html`<a href="#${r}" class="${r === rota ? 'ativa' : ''}" ${r === rota ? html`aria-current="page"` : ''}>
      <span class="icone" aria-hidden="true">${icone}</span><span>${nome}</span>${r === 'manutencao' && vencidas ? html`<span class="badge">${vencidas}</span>` : ''}</a>`)}</nav>`.valor;
}

const ACOES: Record<string, (id: string) => Promise<void>> = {
  'editar-km': () => novaLeitura(),
  'editar-leitura': editarLeitura,
  'apagar-leitura': apagarLeitura,
  'item-feito': itemFeito,
  'item-ajustar': itemAjustar,
  'item-nao-aplica': itemNaoAplica,
  'item-reativar': itemReativar,
  'servico-novo': () => novoServico(),
  'servico-editar': editarServico,
  'servico-apagar': apagarServico,
  'abastecer-novo': () => novoAbastecimento(),
  'abastecer-editar': editarAbastecimento,
  'abastecer-apagar': apagarAbastecimento,
  exportar: () => exportar(),
};

async function executar(fn: () => Promise<void>): Promise<void> {
  try {
    await fn();
  } catch (e) {
    console.error(e);
    await avisar('Erro', e instanceof Error ? e.message : String(e));
  }
}

export async function iniciar(): Promise<void> {
  definirRender(render);
  document.addEventListener('click', (ev) => {
    const alvo = (ev.target as HTMLElement).closest<HTMLElement>('[data-acao]');
    const fn = alvo && ACOES[alvo.dataset.acao ?? ''];
    if (!alvo || !fn) return;
    ev.preventDefault();
    void executar(() => fn(alvo.dataset.id ?? ''));
  });
  document.addEventListener('submit', (ev) => {
    const form = ev.target as HTMLFormElement;
    if (form.dataset.form !== 'config') return;
    ev.preventDefault();
    void executar(() => salvarConfig(form));
  });
  document.addEventListener('change', (ev) => {
    const input = ev.target as HTMLInputElement;
    if (input.dataset.acaoArquivo !== 'importar' || !input.files?.[0]) return;
    const arquivo = input.files[0];
    input.value = '';
    void executar(() => importar(arquivo));
  });
  window.addEventListener('hashchange', () => { render(); window.scrollTo(0, 0); });
  // Recalcula ao voltar ao app (o "hoje" pode ter mudado).
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') void recarregar(); });

  if (navigator.storage?.persist) persistente = await navigator.storage.persist().catch(() => null);
  await repo.semearSeNecessario();
  await recarregar();
}
