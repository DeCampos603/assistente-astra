import { diasEntre, diaNumero, somarDias, somarMeses } from './datas';
import { pontoAtual, pontosKm, ritmo, type Ritmo } from './km';
import type { AjustePlano, Catalogo, Config, Dados, IsoDate, ItemCatalogo, PontoKm, Servico } from './types';

export type Estado = 'vencida' | 'em_breve' | 'sem_historico' | 'em_dia' | 'sem_intervalo';

export interface SituacaoItem {
  item: ItemCatalogo;
  intervaloKm: number | null;
  intervaloMeses: number | null;
  ultimoServico: Servico | null;
  proximoKm: number | null;
  kmRestante: number | null;
  /** Data limite pelo prazo em meses (exige data do último serviço). */
  dataLimiteMeses: IsoDate | null;
  /** Data em que o km deve ser atingido, pelo ritmo atual. */
  dataPrevistaKm: IsoDate | null;
  /** O que vencer primeiro entre as duas datas acima. */
  dataPrevista: IsoDate | null;
  estado: Estado;
  /** Sem data no último serviço, o prazo em meses não pôde ser aplicado. */
  semDataServico: boolean;
  custoEstimadoCentavos: number | null;
  /** Fração do intervalo já consumida (0 = recém-feito, 1 = vencendo agora, >1 = vencida). Pelo que estiver mais adiantado: km ou tempo. */
  progresso: number | null;
}

export interface Previsao12m {
  manutencaoCentavos: number;
  combustivelCentavos: number;
  itens: { item: ItemCatalogo; ocorrencias: number; totalCentavos: number }[];
  itensSemCusto: number;
}

export interface Painel {
  hoje: IsoDate;
  kmAtual: number | null;
  pontoAtual: PontoKm | null;
  ritmo: Ritmo;
  itens: SituacaoItem[];
  /** Vencidas e vencendo, por prioridade. */
  fila: SituacaoItem[];
  semHistorico: SituacaoItem[];
  custoPorKm: { totalCentavosPorKm: number; combustivelCentavosPorKm: number; kmRodados: number; desde: IsoDate } | null;
  gastoMesCentavos: number;
  previsao: Previsao12m;
}

const ORDEM_ESTADO: Record<Estado, number> = { vencida: 0, em_breve: 1, sem_historico: 2, em_dia: 3, sem_intervalo: 4 };

function intervalo(item: ItemCatalogo, ajuste: AjustePlano | undefined, cfg: Config): { km: number | null; meses: number | null } {
  const candidatosKm = [item.km];
  if (cfg.perfil === 'severo') candidatosKm.push(item.kmSevero);
  if (cfg.usaGnv) candidatosKm.push(item.kmGnv);
  const candidatosMeses = [item.meses];
  if (cfg.perfil === 'severo') candidatosMeses.push(item.mesesSevero);
  const minimo = (xs: (number | undefined)[]): number | null => {
    const v = xs.filter((x): x is number => typeof x === 'number' && x > 0);
    return v.length ? Math.min(...v) : null;
  };
  const km = ajuste?.km !== undefined ? (ajuste.km && ajuste.km > 0 ? ajuste.km : null) : minimo(candidatosKm);
  const meses = ajuste?.meses !== undefined ? (ajuste.meses && ajuste.meses > 0 ? ajuste.meses : null) : minimo(candidatosMeses);
  return { km, meses };
}

/** Último serviço do item: maior km; empate decidido pela data e pelo lançamento. */
function ultimoServicoDo(itemId: string, servicos: readonly Servico[]): Servico | null {
  let melhor: Servico | null = null;
  for (const s of servicos) {
    if (!s.itens.includes(itemId)) continue;
    if (!melhor || s.km > melhor.km || (s.km === melhor.km && chaveData(s) > chaveData(melhor))) melhor = s;
  }
  return melhor;
}

const chaveData = (s: Servico): number => (s.data ? diaNumero(s.data) * 1e13 : 0) + s.criadoEm;

const menorData = (a: IsoDate | null, b: IsoDate | null): IsoDate | null =>
  a === null ? b : b === null ? a : diaNumero(a) <= diaNumero(b) ? a : b;

export function itemAtivo(item: ItemCatalogo, ajuste: AjustePlano | undefined, cfg: Config): boolean {
  if (ajuste) return ajuste.ativo;
  if (item.naoAplica) return false;
  return item.sistema !== 'GNV' || cfg.usaGnv;
}

export function situacaoItem(
  item: ItemCatalogo,
  ajuste: AjustePlano | undefined,
  dados: Dados,
  kmAtual: number | null,
  r: Ritmo,
  hoje: IsoDate,
): SituacaoItem {
  const cfg = dados.config;
  const { km: intervaloKm, meses: intervaloMeses } = intervalo(item, ajuste, cfg);
  const ultimo = ultimoServicoDo(item.id, dados.servicos);
  const custo = ajuste?.custoEstimadoCentavos ?? null;
  const base: SituacaoItem = {
    item, intervaloKm, intervaloMeses, ultimoServico: ultimo,
    proximoKm: null, kmRestante: null, dataLimiteMeses: null, dataPrevistaKm: null, dataPrevista: null,
    estado: 'sem_historico', semDataServico: false, custoEstimadoCentavos: custo, progresso: null,
  };
  if (intervaloKm === null && intervaloMeses === null) return { ...base, estado: 'sem_intervalo' };
  if (!ultimo) return base;

  const proximoKm = intervaloKm !== null ? ultimo.km + intervaloKm : null;
  const kmRestante = proximoKm !== null && kmAtual !== null ? proximoKm - kmAtual : null;
  const dataLimiteMeses = intervaloMeses !== null && ultimo.data ? somarMeses(ultimo.data, intervaloMeses) : null;
  let dataPrevistaKm: IsoDate | null = null;
  if (kmRestante !== null) {
    if (kmRestante <= 0) dataPrevistaKm = hoje;
    else if (r.kmPorDia > 0) dataPrevistaKm = somarDias(hoje, Math.ceil(kmRestante / r.kmPorDia));
  }
  const dataPrevista = menorData(dataLimiteMeses, dataPrevistaKm);
  const diasMeses = dataLimiteMeses ? diasEntre(hoje, dataLimiteMeses) : null;

  let estado: Estado = 'em_dia';
  if ((kmRestante !== null && kmRestante <= 0) || (diasMeses !== null && diasMeses <= 0)) estado = 'vencida';
  else if ((kmRestante !== null && kmRestante <= cfg.limiteKmBreve) || (diasMeses !== null && diasMeses <= cfg.limiteDiasBreve)) estado = 'em_breve';

  const fracoes: number[] = [];
  if (intervaloKm !== null && kmAtual !== null) fracoes.push((kmAtual - ultimo.km) / intervaloKm);
  if (dataLimiteMeses && ultimo.data) {
    const total = diasEntre(ultimo.data, dataLimiteMeses);
    if (total > 0) fracoes.push(diasEntre(ultimo.data, hoje) / total);
  }
  const progresso = fracoes.length ? Math.max(0, ...fracoes) : null;

  return {
    ...base, proximoKm, kmRestante, dataLimiteMeses, dataPrevistaKm, dataPrevista, estado, progresso,
    semDataServico: intervaloMeses !== null && !ultimo.data,
  };
}

export function compararPrioridade(a: SituacaoItem, b: SituacaoItem): number {
  const e = ORDEM_ESTADO[a.estado] - ORDEM_ESTADO[b.estado];
  if (e !== 0) return e;
  if (a.estado === 'sem_historico' || a.estado === 'vencida') {
    const risco = b.item.risco - a.item.risco;
    if (risco !== 0) return risco;
  }
  const da = a.dataPrevista ? diaNumero(a.dataPrevista) : Infinity;
  const db = b.dataPrevista ? diaNumero(b.dataPrevista) : Infinity;
  if (da !== db) return da - db;
  const ka = a.kmRestante ?? Infinity;
  const kb = b.kmRestante ?? Infinity;
  if (ka !== kb) return ka - kb;
  return b.item.risco - a.item.risco;
}

/** Custo por km desde o primeiro ponto datado. Inclui combustível e serviços lançados a partir dessa data. */
function custoPorKm(dados: Dados, pontos: readonly PontoKm[], kmAtual: number | null): Painel['custoPorKm'] {
  if (kmAtual === null) return null;
  const datados = pontos.filter((p): p is PontoKm & { data: IsoDate } => p.data !== null);
  if (datados.length === 0) return null;
  const primeiro = datados.reduce((m, p) => (diaNumero(p.data) < diaNumero(m.data) || (p.data === m.data && p.km < m.km) ? p : m));
  const kmRodados = kmAtual - primeiro.km;
  if (kmRodados <= 0) return null;
  const desde = diaNumero(primeiro.data);
  const combustivel = dados.abastecimentos.filter((a) => diaNumero(a.data) >= desde).reduce((s, a) => s + a.totalCentavos, 0);
  const servicos = dados.servicos.filter((s) => s.data !== null && diaNumero(s.data) >= desde).reduce((s, x) => s + x.valorCentavos, 0);
  return {
    totalCentavosPorKm: (combustivel + servicos) / kmRodados,
    combustivelCentavosPorKm: combustivel / kmRodados,
    kmRodados,
    desde: primeiro.data,
  };
}

const HORIZONTE_DIAS = 365;
const DIAS_POR_MES = 365.25 / 12;

/** Quantas vezes o item vence nos próximos 12 meses, pelo que vencer primeiro (km ou meses). */
function ocorrencias12m(s: SituacaoItem, r: Ritmo, hoje: IsoDate): number {
  const periodos: number[] = [];
  if (s.intervaloKm !== null && r.kmPorDia > 0) periodos.push(s.intervaloKm / r.kmPorDia);
  if (s.intervaloMeses !== null) periodos.push(s.intervaloMeses * DIAS_POR_MES);
  if (periodos.length === 0) return 0;
  const periodo = Math.min(...periodos);
  const primeiro = s.estado === 'sem_historico' || s.estado === 'vencida' || !s.dataPrevista ? 0 : Math.max(0, diasEntre(hoje, s.dataPrevista));
  if (primeiro > HORIZONTE_DIAS) return 0;
  return 1 + Math.floor((HORIZONTE_DIAS - primeiro) / periodo);
}

export function calcularPainel(dados: Dados, hoje: IsoDate, catalogo: Catalogo): Painel {
  const pontos = pontosKm(dados);
  const atual = pontoAtual(pontos);
  const kmAtual = atual?.km ?? null;
  const r = ritmo(pontos, dados.config.kmPorMesEstimado);
  const ajustes = new Map(dados.ajustes.map((a) => [a.itemId, a]));

  const itens = catalogo.itens
    .filter((i) => itemAtivo(i, ajustes.get(i.id), dados.config))
    .map((i) => situacaoItem(i, ajustes.get(i.id), dados, kmAtual, r, hoje))
    .sort(compararPrioridade);

  const custo = custoPorKm(dados, pontos, kmAtual);
  const mes = hoje.slice(0, 7);
  const gastoMesCentavos =
    dados.abastecimentos.filter((a) => a.data.startsWith(mes)).reduce((s, a) => s + a.totalCentavos, 0) +
    dados.servicos.filter((s) => s.data?.startsWith(mes)).reduce((s, x) => s + x.valorCentavos, 0);

  const previstos = itens
    .filter((s) => s.custoEstimadoCentavos !== null && s.custoEstimadoCentavos > 0)
    .map((s) => {
      const ocorrencias = ocorrencias12m(s, r, hoje);
      return { item: s.item, ocorrencias, totalCentavos: ocorrencias * (s.custoEstimadoCentavos ?? 0) };
    })
    .filter((p) => p.ocorrencias > 0)
    .sort((a, b) => b.totalCentavos - a.totalCentavos);
  const combustivel12m = custo ? custo.combustivelCentavosPorKm * r.kmPorDia * HORIZONTE_DIAS : 0;

  return {
    hoje,
    kmAtual,
    pontoAtual: atual,
    ritmo: r,
    itens,
    fila: itens.filter((s) => s.estado === 'vencida' || s.estado === 'em_breve'),
    semHistorico: itens.filter((s) => s.estado === 'sem_historico'),
    custoPorKm: custo,
    gastoMesCentavos,
    previsao: {
      manutencaoCentavos: previstos.reduce((s, p) => s + p.totalCentavos, 0),
      combustivelCentavos: Math.round(combustivel12m),
      itens: previstos,
      itensSemCusto: itens.filter((s) => s.estado !== 'sem_intervalo' && !s.custoEstimadoCentavos).length,
    },
  };
}
