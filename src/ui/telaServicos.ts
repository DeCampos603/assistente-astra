import { novoId } from '../data/repo';
import { itemCatalogo } from '../domain/catalogo';
import { dataValida, diaNumero, formatarData, hojeLocal } from '../domain/datas';
import { formatarKm, formatarReais, kmDeTexto, reaisParaCentavos } from '../domain/formato';
import type { Servico } from '../domain/types';
import { atual, conferirKm, recarregar, repo } from './contexto';
import { confirmar, formulario } from './dialogo';
import { html, type Bruto } from './html';
import { ICONES } from './icones';


const ordenar = (a: Servico, b: Servico): number =>
  (b.data ? diaNumero(b.data) : -1) - (a.data ? diaNumero(a.data) : -1) || b.km - a.km;

export function telaServicos(): Bruto {
  const servicos = [...atual().dados.servicos].sort(ordenar);
  return html`
    <button class="btn primario largo" data-acao="servico-novo">+ Registrar serviço</button>
    ${servicos.length ? html`<ul class="lista-cartoes">${servicos.map((s, i) => html`<li class="cartao item" style="--i:${i}">
      <div class="item-topo"><div><strong class="mono">${formatarKm(s.km)}</strong> <span class="sub">${formatarData(s.data)}</span>${s.oficina ? html`<div class="sub">${s.oficina}</div>` : ''}</div>
        <strong class="mono">${s.valorCentavos ? formatarReais(s.valorCentavos) : ''}</strong></div>
      ${s.itens.length ? html`<div>${s.itens.map((id) => itemCatalogo(atual().catalogo, id)?.nome ?? id).join(', ')}</div>` : ''}
      ${s.descricao ? html`<div class="sub">${s.descricao}</div>` : ''}
      ${s.data ? '' : html`<div class="sub alerta">Sem data: edite e informe para contar os prazos em meses.</div>`}
      <div class="acoes"><button class="btn mini" data-acao="servico-editar" data-id="${s.id}" aria-label="Editar">${ICONES.editar} Editar</button>
        <button class="btn mini perigo" data-acao="servico-apagar" data-id="${s.id}" aria-label="Apagar">${ICONES.lixo}</button></div>
    </li>`)}</ul>` : html`<p class="sub centro">Nenhum serviço registrado.</p>`}`;
}

function campos(s: Partial<Servico>): Bruto {
  const marcados = new Set(s.itens ?? []);
  const { catalogo } = atual();
  const SISTEMAS = [...new Set(catalogo.itens.map((i) => i.sistema))];
  return html`
    <label>Data<input name="data" type="date" value="${s.data ?? ''}" max="${hojeLocal()}"></label>
    <p class="sub">Deixe a data vazia só se não souber (os prazos em meses não serão contados).</p>
    <label>Km<input name="km" inputmode="numeric" required value="${s.km ?? ''}"></label>
    <fieldset><legend>Itens do plano feitos</legend>
      ${SISTEMAS.map((sis) => {
        const itens = catalogo.itens.filter((i) => i.sistema === sis);
        const algum = itens.some((i) => marcados.has(i.id));
        return html`<details ${algum ? 'open' : ''}><summary>${sis}</summary>
          ${itens.map((i) => html`<label class="check"><input type="checkbox" name="itens" value="${i.id}" ${marcados.has(i.id) ? 'checked' : ''}> ${i.nome}</label>`)}
        </details>`;
      })}
    </fieldset>
    <label>Descrição<textarea name="descricao" rows="2">${s.descricao ?? ''}</textarea></label>
    <label>Oficina<input name="oficina" value="${s.oficina ?? ''}"></label>
    <label>Valor total (R$)<input name="valor" inputmode="decimal" value="${s.valorCentavos ? (s.valorCentavos / 100).toFixed(2).replace('.', ',') : ''}"></label>`;
}

async function abrirForm(titulo: string, base: Partial<Servico>, existente?: Servico): Promise<void> {
  await formulario(titulo, campos(base), async (f) => {
    const dataTxt = String(f.get('data') ?? '');
    const data = dataTxt ? dataTxt : null;
    if (data !== null && !dataValida(data)) return 'Data inválida.';
    const km = kmDeTexto(String(f.get('km') ?? ''));
    if (km === null) return 'Informe o km só com números.';
    const valorTxt = String(f.get('valor') ?? '').trim();
    const valor = valorTxt ? reaisParaCentavos(valorTxt) : 0;
    if (valor === null || valor < 0) return 'Valor inválido.';
    const itens = f.getAll('itens').map(String);
    const descricao = String(f.get('descricao') ?? '').trim();
    if (!itens.length && !descricao) return 'Marque ao menos um item ou escreva a descrição.';
    if (data !== null) {
      const decisao = await conferirKm(km, data, { ignorarRefId: existente?.id });
      if (decisao === 'cancelar') return 'Serviço não salvo. Revise o km.';
    }
    const oficina = String(f.get('oficina') ?? '').trim();
    await repo.salvarServico({
      id: existente?.id ?? novoId(), criadoEm: existente?.criadoEm ?? Date.now(),
      data, km, itens, descricao, oficina: oficina || undefined, valorCentavos: valor,
    });
    await recarregar();
    return null;
  });
}

export function novoServico(itens: string[] = []): Promise<void> {
  return abrirForm('Registrar serviço', { data: hojeLocal(), km: atual().painel.kmAtual ?? undefined, itens });
}

export async function editarServico(id: string): Promise<void> {
  const s = atual().dados.servicos.find((x) => x.id === id);
  if (s) await abrirForm('Editar serviço', s, s);
}

export async function apagarServico(id: string): Promise<void> {
  const s = atual().dados.servicos.find((x) => x.id === id);
  if (!s) return;
  if (!(await confirmar('Apagar serviço', `Apagar o serviço de ${formatarKm(s.km)}? Os itens ligados a ele voltam ao estado anterior.`, 'Apagar', true))) return;
  await repo.apagarServico(id);
  await recarregar();
}
