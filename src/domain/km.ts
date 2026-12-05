import { diaNumero, diasEntre } from './datas';
import type { Dados, IsoDate, PontoKm } from './types';

/** Todos os pontos de hodômetro: leituras manuais, serviços e abastecimentos. */
export function pontosKm(d: Pick<Dados, 'leituras' | 'servicos' | 'abastecimentos'>): PontoKm[] {
  return [
    ...d.leituras.map((l): PontoKm => ({ origem: 'manual', refId: l.id, data: l.data, km: l.km, criadoEm: l.criadoEm })),
    ...d.servicos.map((s): PontoKm => ({ origem: 'servico', refId: s.id, data: s.data, km: s.km, criadoEm: s.criadoEm })),
    ...d.abastecimentos.map((a): PontoKm => ({ origem: 'abastecimento', refId: a.id, data: a.data, km: a.km, criadoEm: a.criadoEm })),
  ];
}

/** Ordem cronológica: data, depois momento do lançamento. Pontos sem data ficam antes de todos. */
export function compararPontos(a: PontoKm, b: PontoKm): number {
  const da = a.data === null ? -Infinity : diaNumero(a.data);
  const db = b.data === null ? -Infinity : diaNumero(b.data);
  if (da !== db) return da - db;
  return a.criadoEm - b.criadoEm;
}

/**
 * Ponto vigente = leitura válida mais recente (por data e, no mesmo dia, pela ordem de lançamento).
 * Sem nenhum ponto datado, vale o maior km conhecido.
 */
export function pontoAtual(pontos: readonly PontoKm[]): PontoKm | null {
  if (pontos.length === 0) return null;
  const datados = pontos.filter((p) => p.data !== null);
  if (datados.length === 0) return pontos.reduce((m, p) => (p.km > m.km ? p : m));
  return [...datados].sort(compararPontos).at(-1) ?? null;
}

export interface Ritmo {
  kmPorDia: number;
  medido: boolean;
}

const JANELA_DIAS = 180;
const MIN_DIAS_MEDICAO = 7;

/**
 * Km por dia medido entre o ponto atual e o ponto datado mais antigo dentro de 180 dias antes dele.
 * Precisa de pelo menos 7 dias de intervalo; senão usa o km/mês informado pelo usuário.
 */
export function ritmo(pontos: readonly PontoKm[], kmPorMesEstimado: number): Ritmo {
  const estimado: Ritmo = { kmPorDia: Math.max(0, kmPorMesEstimado) / 30, medido: false };
  const datados = pontos.filter((p): p is PontoKm & { data: IsoDate } => p.data !== null).sort(compararPontos);
  const ultimo = datados.at(-1);
  if (!ultimo) return estimado;
  const base = datados.find((p) => diasEntre(p.data, ultimo.data) <= JANELA_DIAS);
  if (!base) return estimado;
  const dias = diasEntre(base.data, ultimo.data);
  const km = ultimo.km - base.km;
  if (dias < MIN_DIAS_MEDICAO || km <= 0) return estimado;
  return { kmPorDia: km / dias, medido: true };
}

export type ResultadoValidacao =
  | { tipo: 'ok' }
  | { tipo: 'menor'; anterior: PontoKm }
  | { tipo: 'salto'; anterior: PontoKm; kmPorDia: number; limite: number }
  | { tipo: 'invalido'; motivo: string };

const SALTO_SEM_MEDIA_KM_DIA = 1000;
const SALTO_MULTIPLO_MEDIA = 3;
const SALTO_MIN_KM = 500;

/**
 * Confere uma nova leitura contra o ponto vigente.
 * - menor que o anterior: pergunta se é correção;
 * - salto: mais de 3x a média de km/dia (e mais de 500 km), ou mais de 1.000 km/dia sem média medida.
 * `ignorarRefId` exclui o próprio registro quando se está editando.
 */
export function validarNovaLeitura(
  pontos: readonly PontoKm[],
  km: number,
  data: IsoDate,
  ignorarRefId?: string,
): ResultadoValidacao {
  if (!Number.isInteger(km) || km < 0) return { tipo: 'invalido', motivo: 'Informe um km inteiro e positivo.' };
  if (km > 2_000_000) return { tipo: 'invalido', motivo: 'Km fora do esperado.' };
  const outros = pontos.filter((p) => p.refId !== ignorarRefId);
  const anteriores = outros.filter((p) => p.data === null || diaNumero(p.data) <= diaNumero(data));
  const anterior = pontoAtual(anteriores);
  if (!anterior) return { tipo: 'ok' };
  if (km < anterior.km) return { tipo: 'menor', anterior };

  const delta = km - anterior.km;
  const dias = anterior.data === null ? null : Math.max(1, diasEntre(anterior.data, data));
  if (dias === null) return { tipo: 'ok' };
  const kmDia = delta / dias;
  const r = ritmo(anteriores, 0);
  if (r.medido) {
    const limite = r.kmPorDia * SALTO_MULTIPLO_MEDIA;
    if (delta > SALTO_MIN_KM && kmDia > limite) return { tipo: 'salto', anterior, kmPorDia: kmDia, limite };
  } else if (kmDia > SALTO_SEM_MEDIA_KM_DIA) {
    return { tipo: 'salto', anterior, kmPorDia: kmDia, limite: SALTO_SEM_MEDIA_KM_DIA };
  }
  return { tipo: 'ok' };
}
