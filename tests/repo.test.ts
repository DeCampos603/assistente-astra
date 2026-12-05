import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it } from 'vitest';
import { AstraDB } from '../src/data/db';
import { Repo, validarBackup } from '../src/data/repo';
import { pontoAtual, pontosKm } from '../src/domain/km';

let repo: Repo;
let n = 0;
beforeEach(async () => {
  repo = new Repo(new AstraDB(`teste-${++n}`));
  await repo.semearSeNecessario();
});

describe('repositório', () => {
  it('semeia a carga inicial uma única vez', async () => {
    await repo.semearSeNecessario();
    const d = await repo.carregar();
    expect(d.servicos.map((s) => s.km).sort()).toEqual([280000, 281000]);
  });

  it('corrige o km do registro de origem', async () => {
    await repo.salvarLeitura({ id: 'x', data: '2026-12-05', km: 299000, criadoEm: 1 });
    let d = await repo.carregar();
    const p = pontoAtual(pontosKm(d));
    if (!p) throw new Error('sem ponto');
    await repo.corrigirKmDoPonto(p, 290000);
    d = await repo.carregar();
    expect(d.leituras[0]?.km).toBe(290000);
  });

  it('exporta e importa sem perder dados', async () => {
    await repo.salvarLeitura({ id: 'x', data: '2026-12-05', km: 290000, criadoEm: 1 });
    await repo.salvarAjuste({ itemId: 'oleo_motor', ativo: true, custoEstimadoCentavos: 25000 });
    const json = JSON.parse(JSON.stringify(await repo.exportar()));
    const outro = new Repo(new AstraDB(`teste-${++n}`));
    await outro.importar(json);
    const d = await outro.carregar();
    expect(d.leituras).toHaveLength(1);
    expect(d.servicos).toHaveLength(2);
    expect(d.ajustes[0]?.custoEstimadoCentavos).toBe(25000);
  });

  it('recusa arquivo que não é backup', () => {
    expect(() => validarBackup({ foo: 1 })).toThrow(/não é um backup/);
    expect(() => validarBackup({ app: 'assistente-astra', versao: 1, leituras: [{ id: 1 }], servicos: [], abastecimentos: [], ajustes: [] })).toThrow(/leituras/);
  });
});
