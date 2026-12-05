import { execFileSync } from 'node:child_process';
import { generateKeyPairSync, sign } from 'node:crypto';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { extrairToken, verificarLicenca } from '../src/licenca/licenca';

const par = () => {
  const { publicKey, privateKey } = generateKeyPairSync('ed25519');
  const hex = Buffer.from(publicKey.export({ format: 'jwk' }).x as string, 'base64url').toString('hex');
  return { hex, privateKey };
};

const emitir = (privateKey: ReturnType<typeof par>['privateKey'], payload: object): string => {
  const p = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = sign(null, Buffer.from(`ASTRA1.${p}`), privateKey).toString('base64url');
  return `ASTRA1.${p}.${sig}`;
};

const PAYLOAD = {
  v: 1, id: 'abc', nome: 'Fulano de Tal', plano: 'vitalicio', emitidoEm: '2026-12-05',
  veiculo: { modelo: 'Astra 2.0', ano: 2007, catalogo: 'astra-2007-flex-gnv', gnv: true },
};

describe('licença offline', () => {
  const { hex, privateKey } = par();

  it('aceita licença assinada pela chave do dono', async () => {
    const r = await verificarLicenca(emitir(privateKey, PAYLOAD), hex);
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.licenca.nome).toBe('Fulano de Tal');
  });

  it('aceita o link de ativação inteiro', async () => {
    const link = `https://x.netlify.app/#ativar=${emitir(privateKey, PAYLOAD)}`;
    expect((await verificarLicenca(link, hex)).ok).toBe(true);
  });

  it('recusa licença adulterada (troca de nome)', async () => {
    const t = emitir(privateKey, PAYLOAD);
    const [pre, , sig] = t.split('.');
    const falso = Buffer.from(JSON.stringify({ ...PAYLOAD, nome: 'Outro' })).toString('base64url');
    const r = await verificarLicenca(`${pre}.${falso}.${sig}`, hex);
    expect(r).toEqual({ ok: false, motivo: 'Licença inválida: a assinatura não confere.' });
  });

  it('recusa licença assinada por outra chave', async () => {
    const outro = par();
    expect((await verificarLicenca(emitir(outro.privateKey, PAYLOAD), hex)).ok).toBe(false);
  });

  it('recusa quando o app não tem chave pública', async () => {
    const r = await verificarLicenca(emitir(privateKey, PAYLOAD), '');
    expect(r.ok).toBe(false);
  });

  it('recusa payload assinado mas incompleto', async () => {
    const r = await verificarLicenca(emitir(privateKey, { v: 1, nome: 'x' }), hex);
    expect(r).toEqual({ ok: false, motivo: 'Licença de versão desconhecida.' });
  });

  it('recusa lixo sem quebrar', async () => {
    for (const t of ['', 'abc', 'ASTRA1.!!.??', 'ASTRA1.e30.AAAA']) expect((await verificarLicenca(t, hex)).ok).toBe(false);
  });

  it('extrai o token de texto com espaços e quebras', () => {
    expect(extrairToken('  ASTRA1.a\n.b ')).toBe('ASTRA1.a.b');
  });
});

describe('scripts do dono', () => {
  it('geram chaves e uma licença que o app aceita', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'astra-chaves-'));
    const ts = join(dir, 'chavePublica.ts');
    writeFileSync(ts, "export const CHAVE_PUBLICA_HEX = '';\n");
    execFileSync('node', ['scripts/gerar-chaves.mjs', '--dir', dir, '--arquivo-ts', ts]);
    const hexApp = /'([0-9a-f]{64})'/.exec(readFileSync(ts, 'utf8'))?.[1] ?? '';
    expect(hexApp).toHaveLength(64);
    expect(readFileSync(join(dir, 'privada.pem'), 'utf8')).toContain('PRIVATE KEY');

    // não sobrescreve a chave existente
    expect(() => execFileSync('node', ['scripts/gerar-chaves.mjs', '--dir', dir, '--arquivo-ts', ts], { stdio: 'pipe' })).toThrow();

    const saida = execFileSync('node', [
      'scripts/gerar-licenca.mjs', '--dir', dir, '--arquivo-ts', ts,
      '--nome', 'Alexandre', '--modelo', 'Astra 2.0 8V', '--ano', '2007', '--catalogo', 'astra-2007-flex-gnv', '--gnv', '--url', 'https://exemplo.app/',
    ]).toString();
    const link = /https:\/\/exemplo\.app\/#ativar=\S+/.exec(saida)?.[0] ?? '';
    const r = await verificarLicenca(link, hexApp);
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.licenca.veiculo).toEqual({ modelo: 'Astra 2.0 8V', ano: 2007, catalogo: 'astra-2007-flex-gnv', gnv: true });
    expect(readFileSync(join(dir, 'registro.csv'), 'utf8')).toContain('"Alexandre"');
  });

  it('recusa catálogo inexistente', () => {
    const dir = mkdtempSync(join(tmpdir(), 'astra-chaves-'));
    expect(() => execFileSync('node', ['scripts/gerar-licenca.mjs', '--dir', dir, '--nome', 'x', '--modelo', 'y', '--ano', '2000', '--catalogo', 'zzz'], { stdio: 'pipe' })).toThrow();
  });
});
