#!/usr/bin/env node
// Emite a licença de um cliente.
//   node scripts/gerar-licenca.mjs --nome "Fulano" --modelo "Astra 2.0" --ano 2007 --catalogo astra-2007-flex-gnv [--gnv] [--email x@y] [--plano vitalicio] [--url https://seu-site/] [--dir pasta-das-chaves]
// Grava uma cópia em ~/.astra-licencas/emitidas/ e no registro.csv.
import { createPrivateKey, createPublicKey, randomUUID, sign, verify } from 'node:crypto';
import { appendFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { arquivoChaveTs, b64url, catalogosConhecidos, chavePublicaDoApp, lerArgs, pastaChaves, PREFIXO } from './comum.mjs';

const args = lerArgs();
const falta = ['nome', 'modelo', 'ano', 'catalogo'].filter((k) => typeof args[k] !== 'string');
if (falta.length) {
  console.error(`Faltam: ${falta.map((k) => '--' + k).join(', ')}`);
  console.error(`Catálogos disponíveis: ${catalogosConhecidos().join(', ')}`);
  process.exit(1);
}
const ano = Number(args.ano);
if (!Number.isInteger(ano) || ano < 1950 || ano > 2100) { console.error('--ano inválido.'); process.exit(1); }
const catalogos = catalogosConhecidos();
if (!catalogos.includes(args.catalogo)) {
  console.error(`Catálogo "${args.catalogo}" não existe. Disponíveis: ${catalogos.join(', ')}`);
  process.exit(1);
}

const pasta = pastaChaves(args);
const arqPrivada = join(pasta, 'privada.pem');
if (!existsSync(arqPrivada)) { console.error(`Chave privada não encontrada em ${arqPrivada}. Rode gerar-chaves.mjs antes.`); process.exit(1); }
const privada = createPrivateKey(readFileSync(arqPrivada));
const publicaHex = Buffer.from(createPublicKey(privada).export({ format: 'jwk' }).x, 'base64url').toString('hex');
const doApp = chavePublicaDoApp(arquivoChaveTs(args));
if (doApp !== publicaHex) {
  console.error('A chave pública do app (src/licenca/chavePublica.ts) não corresponde à sua chave privada.');
  console.error('Licenças emitidas agora não seriam aceitas pela versão publicada. Abortei.');
  process.exit(1);
}

const hoje = new Date();
const emitidoEm = `${hoje.getFullYear()}-${String(hoje.getMonth() + 1).padStart(2, '0')}-${String(hoje.getDate()).padStart(2, '0')}`;
const payload = {
  v: 1,
  id: randomUUID(),
  nome: String(args.nome).trim(),
  ...(typeof args.email === 'string' ? { email: args.email.trim() } : {}),
  veiculo: { modelo: String(args.modelo).trim(), ano, catalogo: args.catalogo, gnv: args.gnv === true },
  plano: typeof args.plano === 'string' ? args.plano : 'vitalicio',
  emitidoEm,
};
const payloadB64 = b64url(JSON.stringify(payload));
const mensagem = Buffer.from(`${PREFIXO}.${payloadB64}`);
const assinatura = sign(null, mensagem, privada);
if (!verify(null, mensagem, createPublicKey(privada), assinatura)) { console.error('Falha ao conferir a assinatura.'); process.exit(1); }
const token = `${PREFIXO}.${payloadB64}.${b64url(assinatura)}`;

const url = (typeof args.url === 'string' ? args.url : process.env.ASTRA_URL ?? 'https://assistente-astra.netlify.app/').replace(/#.*$/, '');
const link = `${url}#ativar=${token}`;
const nomeArq = `${emitidoEm}-${payload.nome.replace(/[^\p{L}\p{N}]+/gu, '_')}-${payload.id.slice(0, 8)}.txt`;
writeFileSync(join(pasta, 'emitidas', nomeArq), `${JSON.stringify(payload, null, 2)}\n\nLicença:\n${token}\n\nLink de ativação:\n${link}\n`);
const csv = join(pasta, 'registro.csv');
if (!existsSync(csv)) writeFileSync(csv, 'emitidoEm;id;nome;email;modelo;ano;catalogo;gnv;plano\n');
const campo = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
appendFileSync(csv, [emitidoEm, payload.id, payload.nome, payload.email, payload.veiculo.modelo, ano, args.catalogo, payload.veiculo.gnv, payload.plano].map(campo).join(';') + '\n');

console.log(`Licença emitida para ${payload.nome} (${payload.veiculo.modelo} ${ano}).`);
console.log(`\nLink de ativação (envie ao cliente):\n${link}\n`);
console.log(`Cópia salva em ${join(pasta, 'emitidas', nomeArq)}`);
