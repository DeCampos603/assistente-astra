import Dexie, { type EntityTable } from 'dexie';
import { CONFIG_PADRAO, type Abastecimento, type AjustePlano, type Config, type Dados, type LeituraKm, type Servico } from '../domain/types';

interface RegistroConfig {
  chave: 'app';
  valor: Config;
}

interface RegistroMeta {
  chave: string;
  valor: unknown;
}

export class AstraDB extends Dexie {
  leituras!: EntityTable<LeituraKm, 'id'>;
  servicos!: EntityTable<Servico, 'id'>;
  abastecimentos!: EntityTable<Abastecimento, 'id'>;
  ajustes!: EntityTable<AjustePlano, 'itemId'>;
  config!: EntityTable<RegistroConfig, 'chave'>;
  meta!: EntityTable<RegistroMeta, 'chave'>;

  constructor(nome = 'assistente-astra') {
    super(nome);
    this.version(1).stores({
      leituras: 'id, data, km',
      servicos: 'id, data, km',
      abastecimentos: 'id, data, km',
      ajustes: 'itemId',
      config: 'chave',
      meta: 'chave',
    });
  }
}

export async function carregarDados(db: AstraDB): Promise<Dados> {
  const [leituras, servicos, abastecimentos, ajustes, cfg] = await Promise.all([
    db.leituras.toArray(),
    db.servicos.toArray(),
    db.abastecimentos.toArray(),
    db.ajustes.toArray(),
    db.config.get('app'),
  ]);
  return { leituras, servicos, abastecimentos, ajustes, config: { ...CONFIG_PADRAO, ...cfg?.valor } };
}
