import type { IsoDate } from './types';

const DIA_MS = 86_400_000;
const RE_DATA = /^(\d{4})-(\d{2})-(\d{2})$/;

/** Converte AAAA-MM-DD em dias desde a época (UTC), evitando fuso e horário de verão. */
export function diaNumero(data: IsoDate): number {
  const m = RE_DATA.exec(data);
  if (!m) throw new Error(`Data inválida: ${data}`);
  return Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])) / DIA_MS;
}

export function deDiaNumero(dia: number): IsoDate {
  return new Date(Math.round(dia) * DIA_MS).toISOString().slice(0, 10);
}

export function diasEntre(de: IsoDate, ate: IsoDate): number {
  return diaNumero(ate) - diaNumero(de);
}

export function somarDias(data: IsoDate, dias: number): IsoDate {
  return deDiaNumero(diaNumero(data) + dias);
}

/** Soma meses de calendário; dia 31 + 1 mês cai no último dia do mês seguinte. */
export function somarMeses(data: IsoDate, meses: number): IsoDate {
  const m = RE_DATA.exec(data);
  if (!m) throw new Error(`Data inválida: ${data}`);
  const ano = Number(m[1]);
  const mes = Number(m[2]) - 1 + meses;
  const dia = Number(m[3]);
  const ultimoDia = new Date(Date.UTC(ano, mes + 1, 0)).getUTCDate();
  return new Date(Date.UTC(ano, mes, Math.min(dia, ultimoDia))).toISOString().slice(0, 10);
}

export function hojeLocal(agora: Date = new Date()): IsoDate {
  const y = agora.getFullYear();
  const mo = String(agora.getMonth() + 1).padStart(2, '0');
  const d = String(agora.getDate()).padStart(2, '0');
  return `${y}-${mo}-${d}`;
}

export function dataValida(data: string): data is IsoDate {
  if (!RE_DATA.test(data)) return false;
  return deDiaNumero(diaNumero(data)) === data;
}

export function formatarData(data: IsoDate | null | undefined): string {
  if (!data) return '—';
  const [y, m, d] = data.split('-');
  return `${d}/${m}/${y}`;
}
