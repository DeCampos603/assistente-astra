import { dataValida, diasEntre, formatarData, hojeLocal } from '../domain/datas';
import { formatarKm, formatarNumero, formatarReais, kmDeTexto } from '../domain/formato';
import { compararPontos, pontosKm } from '../domain/km';
import type { Estado as EstadoItem, SituacaoItem } from '../domain/painel';
import type { LeituraKm } from '../domain/types';
import { atual, conferirKm, NOME_ORIGEM, recarregar, repo } from './contexto';
import { confirmar, formulario } from './dialogo';
import { html, type Bruto } from './html';
import { novoId } from '../data/repo';
import { ICONES } from './icones';

export const ROTULO_ESTADO: Record<EstadoItem, string> = {
  vencida: 'Vencida',
  em_breve: 'Vence em breve',
  sem_historico: 'Sem histórico',
  em_dia: 'Em dia',
  sem_intervalo: 'Definir intervalo',
};

export const chip = (e: EstadoItem): Bruto => html`<span class="chip ${e}">${ROTULO_ESTADO[e]}</span>`;

export function resumoPrazo(s: SituacaoItem): string {
  const partes: string[] = [];
  if (s.kmRestante !== null) partes.push(s.kmRestante <= 0 ? `vencida há ${formatarKm(-s.kmRestante)}` : `faltam ${formatarKm(s.kmRestante)}`);
  if (s.dataLimiteMeses) {
    const dias = diasEntre(atual().painel.hoje, s.dataLimiteMeses);
    partes.push(dias <= 0 ? `prazo venceu em ${formatarData(s.dataLimiteMeses)}` : `prazo até ${formatarData(s.dataLimiteMeses)}`);
  }
  if (s.dataPrevista && s.estado !== 'vencida') partes.push(`previsto para ${formatarData(s.dataPrevista)}`);
  return partes.join(' · ');
}

/** Barra com a fração do intervalo já consumida. */
export function barra(s: SituacaoItem): Bruto {
  if (s.progresso === null) return html``;
  const p = Math.min(1, s.progresso);
  return html`<div class="barra cor-${s.estado}" role="img" aria-label="${Math.round(s.progresso * 100)}% do intervalo usado"><span style="--p:${p.toFixed(3)}"></span></div>
    <div class="barra-legenda"><span>${Math.round(s.progresso * 100)}% do intervalo</span><span>${s.proximoKm !== null ? formatarKm(s.proximoKm) : formatarData(s.dataLimiteMeses)}</span></div>`;
}

function cartaoFila(s: SituacaoItem): Bruto {
  return html`<li class="linha-item">
    <div class="item-topo"><strong>${s.item.nome}</strong>${chip(s.estado)}</div>
    ${barra(s)}
    <div class="sub">${resumoPrazo(s)}</div>
  </li>`;
}

const RAIO = 88;
const CIRC = 2 * Math.PI * RAIO;
const ARCO = CIRC * 0.75;

function anel(s: SituacaoItem | undefined): Bruto {
  const p = Math.min(1, s?.progresso ?? 0);
  const off = ARCO * (1 - p);
  return html`<svg class="anel cor-${s?.estado ?? 'em_dia'}" viewBox="0 0 200 200" aria-hidden="true">
    <circle class="tick" cx="100" cy="100" r="98" fill="none" stroke-width="3" stroke-dasharray="1.5 10.3"></circle>
    <circle class="trilha" cx="100" cy="100" r="${RAIO}" fill="none" stroke-width="9" stroke-linecap="round" stroke-dasharray="${ARCO.toFixed(1)} ${CIRC.toFixed(1)}"></circle>
    <circle class="valor" cx="100" cy="100" r="${RAIO}" fill="none" stroke-width="9" stroke-linecap="round"
      stroke-dasharray="${ARCO.toFixed(1)} ${CIRC.toFixed(1)}" style="--off:${off.toFixed(1)};--total:${ARCO.toFixed(1)}"></circle>
  </svg>`;
}

export function telaPainel(): Bruto {
  const { painel: p, dados } = atual();
  const semPrazo = p.itens.filter((s) => s.estado === 'sem_intervalo').length;
  const r = p.ritmo;
  const pontos = pontosKm(dados).sort(compararPontos).reverse();
  const vencidas = p.fila.filter((s) => s.estado === 'vencida').length;
  const custo = p.custoPorKm;
  const urgente = p.itens.filter((s) => s.progresso !== null).sort((a, b) => (b.progresso ?? 0) - (a.progresso ?? 0))[0];

  return html`
  <section class="hero">
    <button class="anel-botao" data-acao="editar-km" aria-label="Atualizar km atual">
      ${anel(urgente)}
      <span class="anel-centro">
        <span class="anel-rotulo">KM ATUAL</span>
        <span class="anel-km">${p.kmAtual === null ? '---' : html`<span data-contar="${p.kmAtual}">${formatarKm(p.kmAtual).replace(' km', '')}</span>`}<small>KM</small></span>
        <span class="anel-dica">${ICONES.editar} toque para atualizar</span>
      </span>
    </button>
    <div class="hero-lado">
      ${urgente ? html`<p class="proxima cor-${urgente.estado}">Mais próxima: <strong>${urgente.item.nome}</strong><br><span class="sub">${resumoPrazo(urgente)}</span></p>` : ''}
      <div class="hero-pills">
        <span class="pill">${ICONES.raio}<strong>${formatarNumero(r.kmPorDia)}</strong> km/dia ${r.medido ? 'medido' : 'estimado'}</span>
        ${p.pontoAtual ? html`<span class="pill">${NOME_ORIGEM[p.pontoAtual.origem]} · <strong>${formatarData(p.pontoAtual.data)}</strong></span>` : ''}
      </div>
    </div>
  </section>

  <section class="cartao">
    <h2>Prioridades ${vencidas ? html`<span class="chip vencida">${vencidas} vencida${vencidas > 1 ? 's' : ''}</span>` : ''}</h2>
    ${p.fila.length
      ? html`<ul class="lista">${p.fila.slice(0, 5).map(cartaoFila)}</ul>
        ${p.fila.length > 5 ? html`<a class="link" href="#manutencao?f=atencao">Ver todas (${p.fila.length}) ${ICONES.seta}</a>` : ''}`
      : html`<p class="vazio">${ICONES.check} Nada vencido ou vencendo nos próximos ${formatarKm(dados.config.limiteKmBreve)} / ${dados.config.limiteDiasBreve} dias.</p>`}
    ${p.semHistorico.length
      ? html`<a class="aviso" href="#manutencao?f=sem_historico"><span><strong class="mono">${p.semHistorico.length}</strong> itens sem histórico. Informe quando foram feitos ou marque "não se aplica".</span>${ICONES.seta}</a>`
      : ''}
    ${semPrazo
      ? html`<a class="aviso" href="#manutencao?f=definir"><span><strong class="mono">${semPrazo}</strong> itens sem intervalo: o manual do seu carro não traz esses prazos. Toque para definir com o livrete ou sua oficina.</span>${ICONES.seta}</a>`
      : ''}
  </section>

  <section class="cartao">
    <h2>Custos</h2>
    <div class="grade">
      <div class="metrica"><span class="rotulo">Custo/km</span><strong>${custo ? formatarReais(custo.totalCentavosPorKm) : '—'}</strong>
        <span class="sub">${custo ? `combustível ${formatarReais(custo.combustivelCentavosPorKm)}` : 'precisa de 2 leituras datadas'}</span></div>
      <div class="metrica"><span class="rotulo">Mês</span><strong>${formatarReais(p.gastoMesCentavos)}</strong>
        <span class="sub">${custo ? `${formatarKm(custo.kmRodados)} desde ${formatarData(custo.desde)}` : 'gasto lançado'}</span></div>
      <div class="metrica larga"><span class="rotulo">Previsão 12 meses</span><strong>${formatarReais(p.previsao.manutencaoCentavos + p.previsao.combustivelCentavos)}</strong>
        <span class="sub">manutenção ${formatarReais(p.previsao.manutencaoCentavos)} · combustível ${formatarReais(p.previsao.combustivelCentavos)}${p.previsao.itensSemCusto ? ` · ${p.previsao.itensSemCusto} itens sem custo` : ''}</span></div>
    </div>
  </section>

  <section class="cartao">
    <h2>Histórico de km</h2>
    ${pontos.length ? html`<ul class="lista">${pontos.slice(0, 15).map((pt) => html`<li class="linha-item linha-acoes">
        <div><strong class="mono">${formatarKm(pt.km)}</strong> <span class="sub">${formatarData(pt.data)} · ${NOME_ORIGEM[pt.origem]}</span></div>
        ${pt.origem === 'manual'
          ? html`<div class="acoes"><button class="btn mini" data-acao="editar-leitura" data-id="${pt.refId}" aria-label="Editar">${ICONES.editar}</button><button class="btn mini perigo" data-acao="apagar-leitura" data-id="${pt.refId}" aria-label="Apagar">${ICONES.lixo}</button></div>`
          : html`<a class="btn mini" href="#${pt.origem === 'servico' ? 'servicos' : 'abastecer'}">Abrir ${ICONES.seta}</a>`}
      </li>`)}</ul>` : html`<p class="sub">Nenhuma leitura ainda.</p>`}
  </section>`;
}

function camposLeitura(l?: LeituraKm): Bruto {
  return html`
    <label>Km do hodômetro<input name="km" inputmode="numeric" autocomplete="off" required value="${l ? l.km : ''}" placeholder="ex.: 290.000"></label>
    <label>Data<input name="data" type="date" required value="${l?.data ?? hojeLocal()}" max="${hojeLocal()}"></label>
    <label>Observação (opcional)<input name="obs" value="${l?.obs ?? ''}"></label>`;
}

function lerLeitura(f: FormData): { km: number; data: string; obs: string } | string {
  const km = kmDeTexto(String(f.get('km') ?? ''));
  const data = String(f.get('data') ?? '');
  if (km === null) return 'Informe o km só com números.';
  if (!dataValida(data)) return 'Informe uma data válida.';
  return { km, data, obs: String(f.get('obs') ?? '').trim() };
}

export async function novaLeitura(): Promise<void> {
  await formulario('Atualizar km atual', camposLeitura(), async (f) => {
    const v = lerLeitura(f);
    if (typeof v === 'string') return v;
    const decisao = await conferirKm(v.km, v.data, { permitirCorrecao: true });
    if (decisao === 'cancelar') return 'Leitura não salva. Revise o valor.';
    if (decisao === 'salvar') await repo.salvarLeitura({ id: novoId(), km: v.km, data: v.data, obs: v.obs || undefined, criadoEm: Date.now() });
    await recarregar();
    return null;
  });
}

export async function editarLeitura(id: string): Promise<void> {
  const l = atual().dados.leituras.find((x) => x.id === id);
  if (!l) return;
  await formulario('Editar leitura', camposLeitura(l), async (f) => {
    const v = lerLeitura(f);
    if (typeof v === 'string') return v;
    const decisao = await conferirKm(v.km, v.data, { ignorarRefId: id });
    if (decisao === 'cancelar') return 'Alteração não salva.';
    await repo.salvarLeitura({ ...l, km: v.km, data: v.data, obs: v.obs || undefined });
    await recarregar();
    return null;
  });
}

export async function apagarLeitura(id: string): Promise<void> {
  const l = atual().dados.leituras.find((x) => x.id === id);
  if (!l) return;
  if (!(await confirmar('Apagar leitura', `Apagar ${formatarKm(l.km)} de ${formatarData(l.data)}? Tudo será recalculado.`, 'Apagar', true))) return;
  await repo.apagarLeitura(id);
  await recarregar();
}
