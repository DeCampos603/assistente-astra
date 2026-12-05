// Utilitários dos scripts do dono. Só usam módulos nativos do Node (sem npm install).
import { existsSync, readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), '..');
export const ARQ_CHAVE_PUBLICA_TS = join(RAIZ, 'src', 'licenca', 'chavePublica.ts');
export const PREFIXO = 'ASTRA1';

export function lerArgs(argv = process.argv.slice(2)) {
  const args = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (!a.startsWith('--')) throw new Error(`Argumento inesperado: ${a}`);
    const nome = a.slice(2);
    const prox = argv[i + 1];
    if (prox === undefined || prox.startsWith('--')) args[nome] = true;
    else { args[nome] = prox; i++; }
  }
  return args;
}

/** Pasta das chaves, FORA do repositório. */
export function pastaChaves(args) {
  const pasta = resolve(typeof args.dir === 'string' ? args.dir : join(homedir(), '.astra-licencas'));
  if (pasta === RAIZ || pasta.startsWith(RAIZ + '\\') || pasta.startsWith(RAIZ + '/')) {
    throw new Error('A pasta das chaves não pode ficar dentro do repositório.');
  }
  return pasta;
}

/** Arquivo da chave pública do app (`--arquivo-ts` só é usado pelos testes). */
export const arquivoChaveTs = (args) => (typeof args['arquivo-ts'] === 'string' ? resolve(args['arquivo-ts']) : ARQ_CHAVE_PUBLICA_TS);

export function chavePublicaDoApp(arquivo = ARQ_CHAVE_PUBLICA_TS) {
  if (!existsSync(arquivo)) return '';
  const m = /CHAVE_PUBLICA_HEX = '([0-9a-f]*)'/.exec(readFileSync(arquivo, 'utf8'));
  return m ? m[1] : '';
}

export function catalogosConhecidos() {
  const txt = readFileSync(join(RAIZ, 'src', 'domain', 'catalogo.ts'), 'utf8');
  return [...txt.matchAll(/id: '([a-z0-9-]+)',\s*\n\s*nome:/g)].map((m) => m[1]);
}

export const b64url = (buf) => Buffer.from(buf).toString('base64url');
