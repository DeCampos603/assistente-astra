#!/usr/bin/env node
// Gera o par de chaves Ed25519 das licenças. Rode UMA vez, no seu PC.
//   node scripts/gerar-chaves.mjs [--dir C:\caminho\fora\do\repo]
// A chave privada fica em ~/.astra-licencas/privada.pem (nunca no repositório).
// A chave pública é gravada em src/licenca/chavePublica.ts para ir no app.
import { generateKeyPairSync } from 'node:crypto';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { arquivoChaveTs, lerArgs, pastaChaves } from './comum.mjs';

const args = lerArgs();
const ARQ_CHAVE_PUBLICA_TS = arquivoChaveTs(args);
const pasta = pastaChaves(args);
const arqPrivada = join(pasta, 'privada.pem');
if (existsSync(arqPrivada)) {
  console.error(`Já existe uma chave privada em ${arqPrivada}.`);
  console.error('Não vou sobrescrever: trocar a chave invalida TODAS as licenças já vendidas.');
  process.exit(1);
}
mkdirSync(join(pasta, 'emitidas'), { recursive: true });
const { publicKey, privateKey } = generateKeyPairSync('ed25519');
writeFileSync(arqPrivada, privateKey.export({ type: 'pkcs8', format: 'pem' }), { mode: 0o600, flag: 'wx' });
const hex = Buffer.from(publicKey.export({ format: 'jwk' }).x, 'base64url').toString('hex');
writeFileSync(join(pasta, 'publica.hex'), hex + '\n');
writeFileSync(ARQ_CHAVE_PUBLICA_TS, `/**
 * Chave pública Ed25519 (32 bytes em hex) usada para validar as licenças.
 * Gerada no PC do dono por \`node scripts/gerar-chaves.mjs\`, que reescreve este arquivo.
 * Vazia = nenhuma licença é aceita.
 */
export const CHAVE_PUBLICA_HEX = '${hex}';
`);
console.log('Par de chaves criado.');
console.log(`  Chave privada (SEGREDO, faça backup num cofre de senhas): ${arqPrivada}`);
console.log(`  Chave pública gravada em: ${ARQ_CHAVE_PUBLICA_TS}`);
console.log(`  Chave pública: ${hex}`);
console.log('Próximo passo: commit e push de src/licenca/chavePublica.ts.');
