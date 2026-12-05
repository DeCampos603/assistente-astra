#!/usr/bin/env node
// Emite a licença de um cliente. O CPF é a chave única do cliente.
//   node scripts/gerar-licenca.mjs --cpf 123.456.789-09 --nome "Fulano" --modelo "Astra 2.0" --ano 2007 --catalogo astra-2007-flex-gnv [--gnv] [--email x@y] [--plano vitalicio] [--reemitir] [--url https://seu-site/] [--dir pasta-das-chaves]
// O CPF completo fica só no registro.csv do seu PC. A licença leva só o CPF mascarado (***.456.789-**),
// porque o link é legível por quem o recebe.
// CPF já registrado é recusado; use --reemitir para gerar outra licença do mesmo cliente (mantém o id).
// Grava uma cópia em ~/.astra-licencas/emitidas/ e no registro.csv.
import { createPrivateKey, createPublicKey, randomUUID, sign, verify } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { arquivoChaveTs, b64url, catalogosConhecidos, chavePublicaDoApp, escreverRegistro, formatarCpf, lerArgs, mascararCpf, lerRegistro, normalizarCpf, pastaChaves, PREFIXO } from './comum.mjs';

const args = lerArgs();
const falta = ['cpf', 'nome', 'modelo', 'ano', 'catalogo'].filter((k) => typeof args[k] !== 'string');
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

const cpf = normalizarCpf(args.cpf);
if (!cpf) { console.error('--cpf inválido (confira os dígitos).'); process.exit(1); }

const pasta = pastaChaves(args);
const csv = join(pasta, 'registro.csv');
const registros = existsSync(csv) ? lerRegistro(readFileSync(csv, 'utf8')) : [];
const doCliente = registros.filter((r) => normalizarCpf(r.cpf) === cpf);
if (doCliente.length && args.reemitir !== true) {
  const u = doCliente[doCliente.length - 1];
  console.error(`CPF ${formatarCpf(cpf)} já tem licença: ${u.nome}, ${u.modelo} ${u.ano}, emitida em ${u.emitidoEm} (id ${u.id.slice(0, 8)}).`);
  console.error('Para gerar outra licença para o mesmo cliente (troca de carro, correção de dados), repita com --reemitir.');
  process.exit(1);
}
if (!doCliente.length && args.reemitir === true) { console.error(`--reemitir: nenhum registro com o CPF ${formatarCpf(cpf)}.`); process.exit(1); }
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
  // Mesmo cliente, mesmo id: o id identifica o cliente sem expor o CPF.
  id: doCliente[0]?.id || randomUUID(),
  nome: String(args.nome).trim(),
  cpfMascarado: mascararCpf(cpf),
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

const url = (typeof args.url === 'string' ? args.url : process.env.ASTRA_URL ?? 'https://cronograma-manutencao.netlify.app/').replace(/#.*$/, '');
const link = `${url}#ativar=${token}`;
const nomeArq = `${emitidoEm}-${payload.nome.replace(/[^\p{L}\p{N}]+/gu, '_')}-${payload.id.slice(0, 8)}.txt`;
writeFileSync(join(pasta, 'emitidas', nomeArq), `CPF completo (só nesta cópia; a licença leva ${mascararCpf(cpf)}): ${formatarCpf(cpf)}\n\n${JSON.stringify(payload, null, 2)}\n\nLicença:\n${token}\n\nLink de ativação:\n${link}\n`);
// Reescreve o registro inteiro: também migra arquivos antigos, sem a coluna cpf.
registros.push({ emitidoEm, id: payload.id, cpf: formatarCpf(cpf), nome: payload.nome, email: payload.email, modelo: payload.veiculo.modelo, ano, catalogo: args.catalogo, gnv: payload.veiculo.gnv, plano: payload.plano });
writeFileSync(csv, escreverRegistro(registros));

console.log(`Licença ${doCliente.length ? 'reemitida' : 'emitida'} para ${payload.nome}, CPF ${formatarCpf(cpf)} (${payload.veiculo.modelo} ${ano}).`);
console.log(`\nLink de ativação (envie ao cliente):\n${link}\n`);
console.log(`Cópia salva em ${join(pasta, 'emitidas', nomeArq)}`);
