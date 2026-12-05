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
node scripts/gerar-licenca.mjs --nome "Nome do Cliente" --modelo "Astra 2.0 8V" --ano 2007 --catalogo astra-2007-flex-gnv --gnv --url https://SEU-SITE.netlify.app/
```

- `--catalogo`: `generico` ou `astra-2007-flex-gnv` (novos modelos entram em `src/domain/catalogo.ts`).
- `--gnv`: só se o carro tiver GNV. Opcionais: `--email`, `--plano` (padrão `vitalicio`).
- Imprime o **link de ativação**: envie ao cliente; ao abrir no celular, o app ativa sozinho.
- Guarda uma cópia em `.astra-licencas\emitidas\` e uma linha em `registro.csv`.

## Limites (decisão consciente)

- Impede **forjar** licença. Não impede **compartilhar** uma licença nem alguém alterar o código do app para pular a verificação. "Licenciado para <nome>" aparece no app como desestímulo.
- Não há bloqueio remoto. Para isso seria preciso servidor.
