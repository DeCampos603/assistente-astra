import { dataValida, diasEntre, formatarData, hojeLocal } from '../domain/datas';
import { formatarKm, formatarNumero, formatarReais, kmDeTexto } from '../domain/formato';
import { compararPontos, pontosKm } from '../domain/km';
import type { Estado as EstadoItem, SituacaoItem } from '../domain/painel';
import type { LeituraKm } from '../domain/types';
import { atual, conferirKm, NOME_ORIGEM, recarregar, repo } from './contexto';
import { confirmar, formulario } from './dialogo';
import { html, type Bruto } from './html';
import { novoId } from '../data/repo';

export const ROTULO_ESTADO: Record<EstadoItem, string> = {
  vencida: 'Vencida',
  em_breve: 'Vence em breve',
  sem_historico: 'Sem histórico',
  em_dia: 'Em dia',
  sem_intervalo: 'Sem intervalo',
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

function cartaoFila(s: SituacaoItem): Bruto {
  return html`<li class="linha-item">
    <div><strong>${s.item.nome}</strong> ${chip(s.estado)}</div>
    <div class="sub">${resumoPrazo(s)}</div>
  </li>`;
}

export function telaPainel(): Bruto {
  const { painel: p, dados } = atual();
  const r = p.ritmo;
  const pontos = pontosKm(dados).sort(compararPontos).reverse();
  const vencidas = p.fila.filter((s) => s.estado === 'vencida').length;
  const custo = p.custoPorKm;

  return html`
  <section class="km-topo">
    <button class="km-botao" data-acao="editar-km" aria-label="Atualizar km atual">
      <span class="km-rotulo">Km atual</span>
      <span class="km-valor">${p.kmAtual === null ? 'Informar' : formatarKm(p.kmAtual)}</span>
      <span class="km-dica">${p.pontoAtual ? `${NOME_ORIGEM[p.pontoAtual.origem]}, ${formatarData(p.pontoAtual.data)} · toque para atualizar` : 'toque para informar'}</span>
    </button>
    <p class="sub centro">${r.medido ? `${formatarNumero(r.kmPorDia)} km/dia (medido)` : `≈ ${formatarNumero(r.kmPorDia)} km/dia (estimado pelo km/mês em Mais)`}</p>
  </section>

  <section class="cartao">
    <h2>Prioridades ${vencidas ? html`<span class="chip vencida">${vencidas} vencida${vencidas > 1 ? 's' : ''}</span>` : ''}</h2>
    ${p.fila.length
      ? html`<ul class="lista">${p.fila.slice(0, 5).map(cartaoFila)}</ul>
        ${p.fila.length > 5 ? html`<a class="link" href="#manutencao?f=atencao">Ver todas (${p.fila.length})</a>` : ''}`
      : html`<p class="sub">Nada vencido ou vencendo nos próximos ${formatarKm(dados.config.limiteKmBreve)} / ${dados.config.limiteDiasBreve} dias.</p>`}
    ${p.semHistorico.length
      ? html`<a class="aviso" href="#manutencao?f=sem_historico">${p.semHistorico.length} itens sem histórico. Informe quando foram feitos ou marque "não se aplica".</a>`
      : ''}
  </section>

  <section class="cartao grade">
    <div><span class="sub">Custo por km</span><strong>${custo ? formatarReais(custo.totalCentavosPorKm) : '—'}</strong>
      <span class="sub">${custo ? `combustível ${formatarReais(custo.combustivelCentavosPorKm)} · ${formatarKm(custo.kmRodados)} desde ${formatarData(custo.desde)}` : 'precisa de 2 leituras datadas'}</span></div>
    <div><span class="sub">Gasto do mês</span><strong>${formatarReais(p.gastoMesCentavos)}</strong></div>
    <div><span class="sub">Previsão 12 meses</span><strong>${formatarReais(p.previsao.manutencaoCentavos + p.previsao.combustivelCentavos)}</strong>
      <span class="sub">manutenção ${formatarReais(p.previsao.manutencaoCentavos)} · combustível ${formatarReais(p.previsao.combustivelCentavos)}${p.previsao.itensSemCusto ? ` · ${p.previsao.itensSemCusto} itens sem custo estimado` : ''}</span></div>
  </section>

  <section class="cartao">
    <h2>Histórico de km</h2>
    ${pontos.length ? html`<ul class="lista">${pontos.slice(0, 15).map((pt) => html`<li class="linha-item linha-acoes">
        <div><strong>${formatarKm(pt.km)}</strong> <span class="sub">${formatarData(pt.data)} · ${NOME_ORIGEM[pt.origem]}</span></div>
        ${pt.origem === 'manual'
          ? html`<div class="acoes"><button class="btn mini" data-acao="editar-leitura" data-id="${pt.refId}">Editar</button><button class="btn mini perigo" data-acao="apagar-leitura" data-id="${pt.refId}">Apagar</button></div>`
          : html`<a class="btn mini" href="#${pt.origem === 'servico' ? 'servicos' : 'abastecer'}">Abrir</a>`}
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
