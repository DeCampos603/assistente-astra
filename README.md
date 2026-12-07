# Gestão de Manutenção

PWA de plano de revisões, custos e manutenção do carro, vendido com licença por cliente (planos por modelo: Astra, Vectra, Peugeot 208 e genérico). Nasceu como app pessoal do Astra 2.0 8V Flex + GNV; o repositório e o banco local mantêm o nome técnico `assistente-astra` para não perder dados nem backups. Planejamento completo em `PLANEJAMENTO.md` (fora deste repositório).

## Como funciona

- **Dados só no aparelho** (IndexedDB via Dexie). Nada pessoal vai para o repositório. Backup em JSON na aba *Mais*.
- **Nada derivado é gravado.** `src/domain/painel.ts` calcula km atual, estados, fila, datas previstas, custo por km e previsão a partir das leituras, serviços, abastecimentos e do catálogo. Editar ou apagar qualquer lançamento recalcula tudo.
- **Km atual** = leitura válida mais recente (manual, serviço ou abastecimento). Valor menor que o anterior pergunta se é correção; salto acima de 3x a média de km/dia (e > 500 km), ou > 1.000 km/dia sem média, pede confirmação (`src/domain/km.ts`).
- **Catálogo** em `src/domain/catalogo.ts`, com selo de fonte por item. Intervalo vale o que vencer primeiro (km ou meses); perfil severo e GNV usam o menor intervalo aplicável; ajustes do usuário sobrepõem o catálogo.

## Desenvolvimento

```bash
npm ci
npm test        # testes do domínio e do banco
npm run dev     # http://localhost:5173/assistente-astra/
npm run build
```

Publicação: Netlify conectado ao repositório (`netlify.toml`, roda os testes antes). O workflow do GitHub Pages fica até o Netlify estar no ar.

## Licenças e modelos

- O app só abre com licença assinada (ver `LICENCAS.md`).
- Plano de manutenção por modelo em `src/domain/catalogo.ts` (genérico, Astra 2.0 8V e Vectra 2.0 8V 2006-2011 e Peugeot 208 1.6 16V Flex Start 2015-2019). Peça que o modelo não tem fica com `naoAplica` (id mantido para backups). A licença define o plano inicial; o cliente pode trocar em Mais sem licença nova.
- Aba **Curiosidades e ajuda** em `src/domain/ajuda.ts`: tutoriais resumidos do manual de cada modelo (emergência, dia a dia, luzes do painel, ficha técnica), com busca. Texto escrito com palavras próprias e página de referência; nunca copiar o manual. Modelo sem guia mostra só dicas universais.
