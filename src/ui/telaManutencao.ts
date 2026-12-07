import { itemCatalogo } from '../domain/catalogo';
import { formatarData } from '../domain/datas';
import { formatarKm, formatarReais, kmDeTexto, reaisParaCentavos } from '../domain/formato';
import { itemAtivo, type SituacaoItem } from '../domain/painel';
import { atual, recarregar, repo } from './contexto';
import { formulario } from './dialogo';
import { html, type Bruto } from './html';
import { barra, chip, resumoPrazo } from './telaPainel';
import { ICONES } from './icones';
import { novoServico } from './telaServicos';

type Filtro = 'todos' | 'atencao' | 'sem_historico' | 'em_dia' | 'definir';
const FILTROS: [Filtro, string][] = [['todos', 'Todos'], ['atencao', 'Atenção'], ['sem_historico', 'Sem histórico'], ['em_dia', 'Em dia'], ['definir', 'Definir intervalo']];

function filtrar(itens: SituacaoItem[], f: Filtro): SituacaoItem[] {
  switch (f) {
    case 'atencao': return itens.filter((s) => s.estado === 'vencida' || s.estado === 'em_breve');
    case 'sem_historico': return itens.filter((s) => s.estado === 'sem_historico');
    case 'em_dia': return itens.filter((s) => s.estado === 'em_dia');
    case 'definir': return itens.filter((s) => s.estado === 'sem_intervalo');
    default: return itens;
  }
}

function intervaloTexto(s: SituacaoItem): string {
  const p: string[] = [];
  if (s.intervaloKm) p.push(formatarKm(s.intervaloKm));
  if (s.intervaloMeses) p.push(`${s.intervaloMeses} meses`);
  return p.length ? `${s.item.acao === 'trocar' ? 'Trocar' : 'Verificar'} a cada ${p.join(' ou ')}` : 'Sem intervalo definido';
}

function cartao(s: SituacaoItem, i: number): Bruto {
  const u = s.ultimoServico;
  return html`<li class="cartao item ${s.estado}" style="--i:${i}">
    <div class="item-topo"><div><strong>${s.item.nome}</strong><div class="sub">${s.item.sistema} · fonte ${s.item.fonte}</div></div>${chip(s.estado)}</div>
    <div class="sub">${intervaloTexto(s)}${s.custoEstimadoCentavos ? ` · custo estimado ${formatarReais(s.custoEstimadoCentavos)}` : ''}</div>
    ${u ? html`<div class="sub">Último: <span class="mono">${formatarKm(u.km)}</span> em ${formatarData(u.data)}${s.proximoKm !== null ? html` · próximo: <strong class="mono">${formatarKm(s.proximoKm)}</strong>` : ''}</div>` : ''}
    ${barra(s)}
    ${resumoPrazo(s) ? html`<div class="sub">${resumoPrazo(s)}</div>` : ''}
    ${s.semDataServico ? html`<div class="sub alerta">Data do último serviço não informada: o prazo de ${s.intervaloMeses} meses não está sendo contado.</div>` : ''}
    ${s.item.nota ? html`<div class="sub">${s.item.nota}</div>` : ''}
    <div class="acoes">
      ${s.estado === 'sem_intervalo'
        ? html`<button class="btn mini primario" data-acao="item-ajustar" data-id="${s.item.id}">${ICONES.ajuste} Definir intervalo</button>
          <button class="btn mini" data-acao="item-feito" data-id="${s.item.id}">${ICONES.check} Registrar feito</button>`
        : html`<button class="btn mini primario" data-acao="item-feito" data-id="${s.item.id}">${ICONES.check} Registrar feito</button>
          <button class="btn mini" data-acao="item-ajustar" data-id="${s.item.id}">${ICONES.ajuste} Ajustar</button>`}
      ${s.estado === 'sem_historico' || s.estado === 'sem_intervalo' ? html`<button class="btn mini" data-acao="item-nao-aplica" data-id="${s.item.id}">Não se aplica</button>` : ''}
    </div>
  </li>`;
}

export function telaManutencao(params: URLSearchParams): Bruto {
  const { painel, dados, catalogo } = atual();
  const f = (FILTROS.find(([k]) => k === params.get('f'))?.[0] ?? 'todos') as Filtro;
  const lista = filtrar(painel.itens, f);
  const ajustes = new Map(dados.ajustes.map((a) => [a.itemId, a]));
  const semPrazo = filtrar(painel.itens, 'definir').length;
  const inativos = catalogo.itens.filter((i) => !itemAtivo(i, ajustes.get(i.id), dados.config));
  return html`
    <nav class="filtros">${FILTROS.filter(([k]) => k !== 'definir' || filtrar(painel.itens, k).length > 0).map(([k, r]) => html`<a class="chip-filtro ${k === f ? 'ativo' : ''}" href="#manutencao?f=${k}">${r} <b>${filtrar(painel.itens, k).length}</b></a>`)}</nav>
    <p class="sub">Plano: ${catalogo.nome}</p>
    ${semPrazo ? html`<a class="aviso bloco" href="#manutencao?f=definir"><strong>${semPrazo} ${semPrazo === 1 ? 'item precisa' : 'itens precisam'} de intervalo</strong><div class="sub">O manual do seu carro não traz esses prazos. Informe o do livrete de manutenção ou o da sua oficina em "Definir intervalo".</div></a>` : ''}
    ${lista.length ? html`<ul class="lista-cartoes">${lista.map(cartao)}</ul>` : html`<p class="sub centro">Nenhum item neste filtro.</p>`}
    ${inativos.length ? html`<details class="cartao"><summary>Itens desativados (${inativos.length})</summary>
      <ul class="lista">${inativos.map((i) => html`<li class="linha-item linha-acoes"><span>${i.nome}</span><button class="btn mini" data-acao="item-reativar" data-id="${i.id}">Reativar</button></li>`)}</ul></details>` : ''}`;
}

export async function itemFeito(id: string): Promise<void> {
  await novoServico([id]);
}

export async function itemNaoAplica(id: string): Promise<void> {
  const a = atual().dados.ajustes.find((x) => x.itemId === id);
  await repo.salvarAjuste({ ...(a ?? { itemId: id }), ativo: false });
  await recarregar();
}

export async function itemReativar(id: string): Promise<void> {
  const a = atual().dados.ajustes.find((x) => x.itemId === id);
  await repo.salvarAjuste({ ...(a ?? { itemId: id }), ativo: true });
  await recarregar();
}

export async function itemAjustar(id: string): Promise<void> {
  const item = itemCatalogo(atual().catalogo, id);
  if (!item) return;
  const a = atual().dados.ajustes.find((x) => x.itemId === id);
  const padraoKm = [item.km && `${formatarKm(item.km)} normal`, item.kmSevero && `${formatarKm(item.kmSevero)} severo`, item.kmGnv && `${formatarKm(item.kmGnv)} com GNV`].filter(Boolean).join(', ') || 'nenhum';
  const padraoMeses = [item.meses && `${item.meses} normal`, item.mesesSevero && `${item.mesesSevero} severo`].filter(Boolean).join(', ') || 'nenhum';
  await formulario(`Ajustar: ${item.nome}`, html`
    <label>Intervalo em km<input name="km" inputmode="numeric" value="${a?.km ?? ''}" placeholder="padrão: ${padraoKm}"></label>
    <label>Intervalo em meses<input name="meses" inputmode="numeric" value="${a?.meses ?? ''}" placeholder="padrão: ${padraoMeses}"></label>
    <label>Custo estimado por vez (R$)<input name="custo" inputmode="decimal" value="${a?.custoEstimadoCentavos ? (a.custoEstimadoCentavos / 100).toFixed(2).replace('.', ',') : ''}" placeholder="usado na previsão de gastos"></label>
    <label class="check"><input type="checkbox" name="ativo" ${itemAtivo(item, a, atual().dados.config) ? 'checked' : ''}> Item ativo no plano</label>
    <p class="sub">Deixe em branco para usar o padrão do catálogo.</p>`, async (f) => {
    const kmTxt = String(f.get('km') ?? '').trim();
    const mesesTxt = String(f.get('meses') ?? '').trim();
    const custoTxt = String(f.get('custo') ?? '').trim();
    const km = kmTxt ? kmDeTexto(kmTxt) : undefined;
    const meses = mesesTxt ? kmDeTexto(mesesTxt) : undefined;
    const custo = custoTxt ? reaisParaCentavos(custoTxt) : undefined;
    if (km === null || (km !== undefined && km <= 0)) return 'Intervalo em km inválido.';
    if (meses === null || (meses !== undefined && meses <= 0)) return 'Intervalo em meses inválido.';
    if (custo === null || (custo !== undefined && custo < 0)) return 'Custo inválido.';
    const ativo = f.get('ativo') === 'on';
    if (km === undefined && meses === undefined && custo === undefined && ativo) await repo.removerAjuste(id);
    else await repo.salvarAjuste({ itemId: id, km, meses, custoEstimadoCentavos: custo, ativo });
    await recarregar();
    return null;
  });
}
