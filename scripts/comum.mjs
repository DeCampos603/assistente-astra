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

/** CPF só com dígitos, se os dígitos verificadores conferirem; senão null. */
export function normalizarCpf(texto) {
  const d = String(texto).replace(/\D/g, '');
  if (d.length !== 11 || /^(\d)\1{10}$/.test(d)) return null;
  const dv = (n) => {
    let soma = 0;
    for (let i = 0; i < n; i++) soma += Number(d[i]) * (n + 1 - i);
    const r = (soma * 10) % 11;
    return r === 10 ? 0 : r;
  };
  return dv(9) === Number(d[9]) && dv(10) === Number(d[10]) ? d : null;
}

export const formatarCpf = (d) => `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6, 9)}-${d.slice(9)}`;

/** Só os 6 dígitos do meio, no padrão de mascaramento usado pelo governo: ***.456.789-** */
export const mascararCpf = (d) => `***.${d.slice(3, 6)}.${d.slice(6, 9)}-**`;

export const COLUNAS_REGISTRO = ['emitidoEm', 'id', 'cpf', 'nome', 'email', 'modelo', 'ano', 'catalogo', 'gnv', 'plano'];

/** Lê o registro.csv (separador ;, campos entre aspas). Devolve linhas como objetos. */
export function lerRegistro(texto) {
  const linhas = [];
  let campo = '', linha = [], aspas = false;
  const fimCampo = () => { linha.push(campo); campo = ''; };
  const fimLinha = () => { fimCampo(); if (linha.some((c) => c !== '')) linhas.push(linha); linha = []; };
  for (let i = 0; i < texto.length; i++) {
    const c = texto[i];
    if (aspas) {
      if (c === '"' && texto[i + 1] === '"') { campo += '"'; i++; }
      else if (c === '"') aspas = false;
      else campo += c;
    } else if (c === '"') aspas = true;
    else if (c === ';') fimCampo();
    else if (c === '\n') fimLinha();
    else if (c !== '\r') campo += c;
  }
  if (campo !== '' || linha.length) fimLinha();
  const [cabecalho = [], ...dados] = linhas;
  return dados.map((l) => Object.fromEntries(cabecalho.map((k, i) => [k, l[i] ?? ''])));
}

export function escreverRegistro(registros) {
  const campo = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  return [COLUNAS_REGISTRO.join(';'), ...registros.map((r) => COLUNAS_REGISTRO.map((k) => campo(r[k])).join(';'))].join('\n') + '\n';
}
