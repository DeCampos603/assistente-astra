import { verifyAsync } from '@noble/ed25519';
import { dataValida } from '../domain/datas';

/**
 * Licença offline: `ASTRA1.<payload base64url>.<assinatura base64url>`.
 * A assinatura Ed25519 cobre o texto `ASTRA1.<payload base64url>`.
 * A chave privada fica só com o dono; o app tem apenas a pública.
 */
export const PREFIXO = 'ASTRA1';

export interface VeiculoLicenca {
  modelo: string;
  ano: number;
  /** id do catálogo de manutenção (ver domain/catalogo.ts). */
  catalogo: string;
  gnv: boolean;
}

export interface Licenca {
  v: 1;
  id: string;
  nome: string;
  email?: string;
  /** CPF mascarado (***.456.789-**): identifica o cliente sem expor o número. Licenças antigas não têm. */
  cpfMascarado?: string;
  veiculo: VeiculoLicenca;
  plano: string;
  emitidoEm: string;
}

export type ResultadoLicenca = { ok: true; licenca: Licenca } | { ok: false; motivo: string };

export function base64urlParaBytes(s: string): Uint8Array {
  if (!/^[A-Za-z0-9_-]*$/.test(s)) throw new Error('base64url inválido');
  const b64 = s.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (s.length % 4)) % 4);
  const bin = atob(b64);
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
}

export function hexParaBytes(hex: string): Uint8Array {
  if (!/^([0-9a-f]{2})*$/i.test(hex)) throw new Error('hex inválido');
  return Uint8Array.from(hex.match(/../g) ?? [], (h) => parseInt(h, 16));
}

function validarPayload(x: unknown): Licenca | null {
  if (typeof x !== 'object' || x === null) return null;
  const l = x as Record<string, unknown>;
  const v = l.veiculo as Record<string, unknown> | undefined;
  const ok =
    l.v === 1 && typeof l.id === 'string' && l.id.length > 0 &&
    typeof l.nome === 'string' && l.nome.trim().length > 0 &&
    (l.email === undefined || typeof l.email === 'string') &&
    (l.cpfMascarado === undefined || (typeof l.cpfMascarado === 'string' && /^\*{3}\.\d{3}\.\d{3}-\*{2}$/.test(l.cpfMascarado))) &&
    typeof l.plano === 'string' && typeof l.emitidoEm === 'string' && dataValida(l.emitidoEm) &&
    typeof v === 'object' && v !== null &&
    typeof v.modelo === 'string' && typeof v.catalogo === 'string' &&
    typeof v.ano === 'number' && Number.isInteger(v.ano) && typeof v.gnv === 'boolean';
  return ok ? (x as Licenca) : null;
}

/** Extrai a licença de um texto colado ou de um link com `#ativar=`. */
export function extrairToken(texto: string): string {
  const t = texto.trim();
  const m = /[#&?]ativar=([^&\s]+)/.exec(t);
  return (m ? decodeURIComponent(m[1] ?? '') : t).replace(/\s+/g, '');
}

export async function verificarLicenca(texto: string, chavePublicaHex: string): Promise<ResultadoLicenca> {
  const token = extrairToken(texto);
  const partes = token.split('.');
  if (partes.length !== 3 || partes[0] !== PREFIXO) return { ok: false, motivo: 'Formato de licença não reconhecido.' };
  const [, payloadB64 = '', assinaturaB64 = ''] = partes;
  let chave: Uint8Array;
  try {
    chave = hexParaBytes(chavePublicaHex);
  } catch {
    return { ok: false, motivo: 'Chave pública do app inválida.' };
  }
  if (chave.length !== 32) return { ok: false, motivo: 'Este app ainda não tem chave pública configurada.' };
  let assinatura: Uint8Array;
  let payloadBytes: Uint8Array;
  try {
    assinatura = base64urlParaBytes(assinaturaB64);
    payloadBytes = base64urlParaBytes(payloadB64);
  } catch {
    return { ok: false, motivo: 'Licença corrompida (caracteres inválidos).' };
  }
  if (assinatura.length !== 64) return { ok: false, motivo: 'Assinatura da licença com tamanho inválido.' };
  const mensagem = new TextEncoder().encode(`${PREFIXO}.${payloadB64}`);
  let valida = false;
  try {
    valida = await verifyAsync(assinatura, mensagem, chave);
  } catch {
    valida = false;
  }
  if (!valida) return { ok: false, motivo: 'Licença inválida: a assinatura não confere.' };
  let json: unknown;
  try {
    json = JSON.parse(new TextDecoder().decode(payloadBytes));
  } catch {
    return { ok: false, motivo: 'Conteúdo da licença ilegível.' };
  }
  const licenca = validarPayload(json);
  if (!licenca) return { ok: false, motivo: 'Licença de versão desconhecida.' };
  return { ok: true, licenca };
}
