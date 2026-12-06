import { atual, definirLicenca, definirRender, licencaAtual, recarregar, temEstado } from './contexto';
import { ativar, carregarLicenca, telaAtivacao, trocarLicenca } from './telaAtivacao';
import { filtrarAjuda, telaAjuda } from './telaAjuda';
import { avisar } from './dialogo';
import { html, type Bruto } from './html';
import { ICONES } from './icones';
import { apagarAbastecimento, editarAbastecimento, novoAbastecimento, telaAbastecer } from './telaAbastecer';
import { itemAjustar, itemFeito, itemNaoAplica, itemReativar, telaManutencao } from './telaManutencao';
import { exportar, importar, salvarConfig, telaMais } from './telaMais';
import { apagarLeitura, editarLeitura, novaLeitura, telaPainel } from './telaPainel';
import { apagarServico, editarServico, novoServico, telaServicos } from './telaServicos';

type Rota = 'painel' | 'manutencao' | 'servicos' | 'abastecer' | 'ajuda' | 'mais';
const ABAS: [Rota, string][] = [
  ['painel', 'Painel'],
  ['manutencao', 'Manutenção'],
  ['servicos', 'Serviços'],
  ['abastecer', 'Abastecer'],
  ['ajuda', 'Ajuda'],
  ['mais', 'Mais'],
];

let persistente: boolean | null = null;
let ultimaRota: string | null = null;
let ultimoKm: number | null = null;

const reduzirMovimento = (): boolean => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const FMT_KM = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 0 });

/** Anima o km do valor anterior até o novo (efeito de hodômetro). */
function animarContadores(): void {
  const el = document.querySelector<HTMLElement>('[data-contar]');
  if (!el) return;
  const alvo = Number(el.dataset.contar);
  const de = ultimoKm ?? Math.max(0, alvo - Math.min(alvo, 2500));
  ultimoKm = alvo;
  if (reduzirMovimento() || de === alvo) { el.textContent = FMT_KM.format(alvo); return; }
  const inicio = performance.now();
  const duracao = 1100;
  const passo = (t: number): void => {
    const x = Math.min(1, (t - inicio) / duracao);
    const e = 1 - Math.pow(1 - x, 4);
    el.textContent = FMT_KM.format(Math.round(de + (alvo - de) * e));
    if (x < 1) requestAnimationFrame(passo);
  };
  requestAnimationFrame(passo);
}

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
    case 'ajuda': return telaAjuda(params);
    case 'mais': return telaMais(persistente);
    default: return telaPainel();
  }
}

function render(): void {
  const raiz = document.getElementById('app');
  if (!raiz) return;
  if (!temEstado()) {
    const entrada = ultimaRota !== 'ativacao';
    ultimaRota = 'ativacao';
    raiz.innerHTML = html`<main class="${entrada ? 'entrada' : ''}">${telaAtivacao()}</main>`.valor;
    return;
  }
  const { rota, params } = rotaAtual();
  const titulo = rota === 'ajuda' ? 'Curiosidades e ajuda' : ABAS.find(([r]) => r === rota)?.[1] ?? '';
  const vencidas = atual().painel.fila.filter((s) => s.estado === 'vencida').length;
  const chave = location.hash || '#painel';
  const entrada = chave !== ultimaRota;
  ultimaRota = chave;
  raiz.innerHTML = html`
    <header class="topo"><h1>${rota === 'painel' ? html`<span class="marca">${atual().licenca.veiculo.modelo}</span> · Manutenção` : titulo}</h1><span class="status">LOCAL · OFFLINE OK</span></header>
    <main id="conteudo" class="${entrada ? 'entrada' : ''}">${conteudo(rota, params)}</main>
    <nav class="abas">${ABAS.map(([r, nome]) => html`<a href="#${r}" class="${r === rota ? 'ativa' : ''}" ${r === rota ? html`aria-current="page"` : ''}>
      ${ICONES[r]}<span>${nome}</span>${r === 'manutencao' && vencidas ? html`<span class="badge">${vencidas}</span>` : ''}</a>`)}</nav>`.valor;
  animarContadores();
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
  'trocar-licenca': () => trocarLicenca(),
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
    if (form.dataset.form === 'ativar') {
      ev.preventDefault();
      const texto = String(new FormData(form).get('licenca') ?? '');
      void executar(async () => { await ativar(texto); });
      return;
    }
    if (form.dataset.form !== 'config') return;
    ev.preventDefault();
    void executar(() => salvarConfig(form));
  });
  document.addEventListener('input', (ev) => {
    const input = ev.target as HTMLInputElement;
    if (input.matches('[data-busca-ajuda]')) filtrarAjuda(input.value);
  });
  document.addEventListener('change', (ev) => {
    const input = ev.target as HTMLInputElement;
    if (input.dataset.acaoArquivo !== 'importar' || !input.files?.[0]) return;
    const arquivo = input.files[0];
    input.value = '';
    void executar(() => importar(arquivo));
  });
  window.addEventListener('hashchange', () => {
    if (location.hash.startsWith('#ativar=')) { void executar(async () => { definirLicenca(await carregarLicenca() ?? licencaAtual()); await recarregar(); }); return; }
    render();
    window.scrollTo(0, 0);
  });
  // Recalcula ao voltar ao app (o "hoje" pode ter mudado).
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') void recarregar(); });

  if (navigator.storage?.persist) persistente = await navigator.storage.persist().catch(() => null);
  const licenca = await carregarLicenca();
  if (licenca) definirLicenca(licenca);
  await recarregar();
}
