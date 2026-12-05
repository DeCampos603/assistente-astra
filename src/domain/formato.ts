const KM = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 0 });
const BRL = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const DEC = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 });

export const formatarKm = (km: number): string => `${KM.format(Math.round(km))} km`;
export const formatarNumero = (n: number): string => DEC.format(n);
export const formatarReais = (centavos: number): string => BRL.format(centavos / 100);

/** Aceita "1.234,56", "1234,56" ou "1234.56" e devolve centavos inteiros. */
export function reaisParaCentavos(texto: string): number | null {
  const n = numeroBr(texto);
  return n === null ? null : Math.round(n * 100);
}

/** Lê número no formato brasileiro ou internacional. */
export function numeroBr(texto: string): number | null {
  const t = texto.trim().replace(/\s|R\$/g, '');
  if (!t) return null;
  let normal: string;
  if (t.includes(',')) normal = t.replace(/\./g, '').replace(',', '.');
  else if (/^\d{1,3}(\.\d{3})+$/.test(t)) normal = t.replace(/\./g, '');
  else normal = t;
  const n = Number(normal);
  return Number.isFinite(n) ? n : null;
}

/** Lê km inteiro aceitando separador de milhar ("281.000"). */
export function kmDeTexto(texto: string): number | null {
  const t = texto.trim().replace(/[\s.]/g, '').replace(/km$/i, '');
  if (!/^\d+$/.test(t)) return null;
  return Number(t);
}
