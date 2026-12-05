/** Trecho de HTML já confiável (não será escapado). */
export class Bruto {
  constructor(readonly valor: string) {}
  toString(): string {
    return this.valor;
  }
}

const MAPA: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

export const esc = (v: unknown): string => String(v ?? '').replace(/[&<>"']/g, (c) => MAPA[c] ?? c);

function valor(v: unknown): string {
  if (v instanceof Bruto) return v.valor;
  if (Array.isArray(v)) return v.map(valor).join('');
  if (v === null || v === undefined || v === false) return '';
  return esc(v);
}

/** Template com escape automático de toda interpolação. */
export function html(partes: TemplateStringsArray, ...vals: unknown[]): Bruto {
  let s = partes[0] ?? '';
  vals.forEach((v, i) => {
    s += valor(v) + (partes[i + 1] ?? '');
  });
  return new Bruto(s);
}
