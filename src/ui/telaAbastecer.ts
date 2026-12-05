import { novoId } from '../data/repo';
import { dataValida, diaNumero, formatarData, hojeLocal } from '../domain/datas';
import { formatarKm, formatarNumero, formatarReais, kmDeTexto, numeroBr, reaisParaCentavos } from '../domain/formato';
import type { Abastecimento, Combustivel } from '../domain/types';
import { atual, conferirKm, recarregar, repo } from './contexto';
import { confirmar, formulario } from './dialogo';
import { html, type Bruto } from './html';
import { ICONES } from './icones';

export const NOME_COMBUSTIVEL: Record<Combustivel, string> = {
  gnv: 'GNV',
  gasolina: 'Gasolina comum',
  gasolina_aditivada: 'Gasolina aditivada',
  gasolina_premium: 'Gasolina premium',
  etanol: 'Etanol',
};
const unidade = (c: Combustivel): string => (c === 'gnv' ? 'm³' : 'L');

export function telaAbastecer(): Bruto {
  const lista = [...atual().dados.abastecimentos].sort((a, b) => diaNumero(b.data) - diaNumero(a.data) || b.km - a.km);
  return html`
    <button class="btn primario largo" data-acao="abastecer-novo">+ Registrar abastecimento</button>
    ${lista.length ? html`<ul class="lista-cartoes">${lista.map((a, i) => html`<li class="cartao item" style="--i:${i}">
      <div class="item-topo"><div><strong>${NOME_COMBUSTIVEL[a.combustivel]}</strong> <span class="sub">${formatarData(a.data)} · ${formatarKm(a.km)}</span></div>
        <strong class="mono">${formatarReais(a.totalCentavos)}</strong></div>
      <div class="sub">${formatarNumero(a.quantidade)} ${unidade(a.combustivel)} · ${formatarReais(a.totalCentavos / a.quantidade)}/${unidade(a.combustivel)}${a.tanqueCheio ? ' · cheio' : ''}${a.posto ? ` · ${a.posto}` : ''}</div>
      <div class="acoes"><button class="btn mini" data-acao="abastecer-editar" data-id="${a.id}" aria-label="Editar">${ICONES.editar} Editar</button>
        <button class="btn mini perigo" data-acao="abastecer-apagar" data-id="${a.id}" aria-label="Apagar">${ICONES.lixo}</button></div>
    </li>`)}</ul>` : html`<p class="sub centro">Nenhum abastecimento registrado.</p>`}`;
}

function campos(a: Partial<Abastecimento>): Bruto {
  const preco = a.quantidade && a.totalCentavos ? (a.totalCentavos / 100 / a.quantidade).toFixed(3).replace('.', ',') : '';
  return html`
    <label>Data<input name="data" type="date" required value="${a.data ?? hojeLocal()}" max="${hojeLocal()}"></label>
    <label>Km<input name="km" inputmode="numeric" required value="${a.km ?? ''}"></label>
    <label>Combustível<select name="combustivel">${(Object.keys(NOME_COMBUSTIVEL) as Combustivel[]).map((c) =>
      html`<option value="${c}" ${c === (a.combustivel ?? 'gnv') ? 'selected' : ''}>${NOME_COMBUSTIVEL[c]}</option>`)}</select></label>
    <p class="sub">Preencha dois entre quantidade, preço e total; o terceiro é calculado.</p>
    <label>Quantidade (<span data-unidade>${unidade(a.combustivel ?? 'gnv')}</span>)<input name="quantidade" inputmode="decimal" value="${a.quantidade ? String(a.quantidade).replace('.', ',') : ''}"></label>
    <label>Preço por unidade (R$)<input name="preco" inputmode="decimal" value="${preco}"></label>
    <label>Total (R$)<input name="total" inputmode="decimal" value="${a.totalCentavos ? (a.totalCentavos / 100).toFixed(2).replace('.', ',') : ''}"></label>
    <label class="check"><input type="checkbox" name="cheio" ${a.tanqueCheio ? 'checked' : ''}> Completou (tanque/cilindro cheio)</label>
    <label>Posto (opcional)<input name="posto" value="${a.posto ?? ''}"></label>`;
}

/** Calcula o campo que ficou vazio entre quantidade, preço e total. */
function ligarCalculo(form: HTMLFormElement): void {
  const q = form.elements.namedItem('quantidade') as HTMLInputElement;
  const p = form.elements.namedItem('preco') as HTMLInputElement;
  const t = form.elements.namedItem('total') as HTMLInputElement;
  const sel = form.elements.namedItem('combustivel') as HTMLSelectElement;
  const und = form.querySelector('[data-unidade]') as HTMLElement;
  const calculado = new Set<HTMLInputElement>();
  const fmt = (n: number, casas: number): string => n.toFixed(casas).replace('.', ',');
  const recalcular = (origem: HTMLInputElement): void => {
    calculado.delete(origem);
    const vq = numeroBr(q.value), vp = numeroBr(p.value), vt = numeroBr(t.value);
    const vazio = (i: HTMLInputElement): boolean => !i.value.trim() || calculado.has(i);
    if (vazio(t) && vq && vp) { t.value = fmt(vq * vp, 2); calculado.add(t); }
    else if (vazio(p) && vq && vt) { p.value = fmt(vt / vq, 3); calculado.add(p); }
    else if (vazio(q) && vp && vt) { q.value = fmt(vt / vp, 3); calculado.add(q); }
  };
  for (const i of [q, p, t]) i.addEventListener('input', () => recalcular(i));
  sel.addEventListener('change', () => { und.textContent = unidade(sel.value as Combustivel); });
}

async function abrirForm(titulo: string, base: Partial<Abastecimento>, existente?: Abastecimento): Promise<void> {
  await formulario(titulo, campos(base), async (f) => {
    const data = String(f.get('data') ?? '');
    if (!dataValida(data)) return 'Data inválida.';
    const km = kmDeTexto(String(f.get('km') ?? ''));
    if (km === null) return 'Informe o km só com números.';
    const combustivel = String(f.get('combustivel')) as Combustivel;
    if (!(combustivel in NOME_COMBUSTIVEL)) return 'Combustível inválido.';
    const quantidade = numeroBr(String(f.get('quantidade') ?? ''));
    const total = reaisParaCentavos(String(f.get('total') ?? ''));
    if (!quantidade || quantidade <= 0) return 'Informe a quantidade.';
    if (!total || total <= 0) return 'Informe o total.';
    const decisao = await conferirKm(km, data, { ignorarRefId: existente?.id });
    if (decisao === 'cancelar') return 'Abastecimento não salvo. Revise o km.';
    const posto = String(f.get('posto') ?? '').trim();
    await repo.salvarAbastecimento({
      id: existente?.id ?? novoId(), criadoEm: existente?.criadoEm ?? Date.now(),
      data, km, combustivel, quantidade, totalCentavos: total, tanqueCheio: f.get('cheio') === 'on', posto: posto || undefined,
    });
    await recarregar();
    return null;
  }, { aoAbrir: ligarCalculo });
}

export function novoAbastecimento(): Promise<void> {
  return abrirForm('Registrar abastecimento', { km: atual().painel.kmAtual ?? undefined });
}

export async function editarAbastecimento(id: string): Promise<void> {
  const a = atual().dados.abastecimentos.find((x) => x.id === id);
  if (a) await abrirForm('Editar abastecimento', a, a);
}

export async function apagarAbastecimento(id: string): Promise<void> {
  const a = atual().dados.abastecimentos.find((x) => x.id === id);
  if (!a) return;
  if (!(await confirmar('Apagar abastecimento', `Apagar o abastecimento de ${formatarData(a.data)} (${formatarReais(a.totalCentavos)})?`, 'Apagar', true))) return;
  await repo.apagarAbastecimento(id);
  await recarregar();
}
