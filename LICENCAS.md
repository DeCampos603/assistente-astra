# Licenças: guia do dono

O app só abre com uma licença assinada por você. A verificação é offline (Ed25519): a **chave pública** vai no app (`src/licenca/chavePublica.ts`); a **chave privada** fica só no seu PC, fora do repositório.

Os scripts usam apenas o Node (22+), sem `npm install`. Rode na pasta do repositório.

## 1. Uma vez só: gerar o par de chaves

```powershell
node scripts/gerar-chaves.mjs
```

- Cria `%USERPROFILE%\.astra-licencas\privada.pem` (SEGREDO) e grava a chave pública em `src/licenca/chavePublica.ts`.
- Faça **backup da `privada.pem`** num cofre de senhas. Se perder, não dá para emitir licenças compatíveis com as já vendidas.
- O script se recusa a sobrescrever uma chave existente.
- Depois: commit e push de `src/licenca/chavePublica.ts` (o Netlify publica).

## 2. A cada venda: emitir a licença do cliente

```powershell
node scripts/gerar-licenca.mjs --cpf 123.456.789-09 --nome "Nome do Cliente" --modelo "Vectra 2.0 8V Sedã" --ano 2008 --catalogo vectra-2006-2011-2-0-8v
```

- `--cpf` (obrigatório) é a **chave única do cliente**. O script confere os dígitos e **recusa CPF já registrado**.
  - O CPF completo fica só no seu `registro.csv` e na cópia em `emitidas\`. A licença leva apenas o CPF mascarado (`***.456.789-**`), que o app mostra em Mais junto do nome. O link é legível por quem o recebe, por isso o número inteiro nunca vai nele (LGPD).
  - Para emitir outra licença do mesmo cliente (trocou de carro, nome errado), repita com `--reemitir`. O id da licença continua o mesmo.
- `--catalogo`: `generico`, `astra-2007-flex-gnv` , `vectra-2006-2011-2-0-8v` ou `peugeot-208-1-6-16v-2015-2019` (novos modelos entram em `src/domain/catalogo.ts`).
  - Se o modelo do cliente ainda não tem plano, emita com `generico`. Quando o plano dele for publicado, o cliente escolhe em **Mais > Plano de manutenção**, sem licença nova.
- `--gnv`: só se o carro tiver GNV. Opcionais: `--email`, `--plano` (padrão `vitalicio`), `--url` (padrão `https://cronograma-manutencao.netlify.app/`).
- Imprime o **link de ativação**: envie ao cliente; ao abrir no celular, o app ativa sozinho.
- Guarda uma cópia em `.astra-licencas\emitidas\` e uma linha em `registro.csv`. Um `registro.csv` antigo, sem a coluna `cpf`, é convertido automaticamente na primeira emissão.

## Limites (decisão consciente)

- Impede **forjar** licença. Não impede **compartilhar** uma licença nem alguém alterar o código do app para pular a verificação. "Licenciado para <nome> · CPF ***.456.789-**" aparece no app como desestímulo.
- Não há bloqueio remoto. Para isso seria preciso servidor.
