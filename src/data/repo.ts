import { dataValida } from '../domain/datas';
import { CONFIG_PADRAO, type Abastecimento, type AjustePlano, type Config, type Dados, type LeituraKm, type PontoKm, type Servico } from '../domain/types';
import { type AstraDB, carregarDados } from './db';

export const novoId = (): string => crypto.randomUUID();

export class Repo {
  constructor(private readonly db: AstraDB) {}

  carregar(): Promise<Dados> {
    return carregarDados(this.db);
  }

  /** Carga inicial informada pelo dono. Roda uma única vez por aparelho. */
  async semearSeNecessario(): Promise<void> {
    await this.db.transaction('rw', this.db.meta, this.db.servicos, async () => {
      if (await this.db.meta.get('semeado')) return;
      const agora = Date.now();
      await this.db.servicos.bulkAdd([
        {
          id: novoId(), data: null, km: 280000, itens: ['oleo_motor'], valorCentavos: 0, criadoEm: agora,
          descricao: 'Troca de óleo (carga inicial). Confirmar se o filtro de óleo foi trocado.',
        },
        {
          id: novoId(), data: null, km: 281000, itens: ['correia_dentada', 'bomba_agua', 'valvula_termostatica'], valorCentavos: 0, criadoEm: agora + 1,
          descricao: "Correia dentada, bomba d'água e válvula termostática (carga inicial). Confirmar se o tensionador foi trocado.",
        },
      ]);
      await this.db.meta.put({ chave: 'semeado', valor: true });
    });
  }

  salvarLeitura(l: LeituraKm): Promise<string> {
    return this.db.leituras.put(l);
  }
  apagarLeitura(id: string): Promise<void> {
    return this.db.leituras.delete(id);
  }
  salvarServico(s: Servico): Promise<string> {
    return this.db.servicos.put(s);
  }
  apagarServico(id: string): Promise<void> {
    return this.db.servicos.delete(id);
  }
  salvarAbastecimento(a: Abastecimento): Promise<string> {
    return this.db.abastecimentos.put(a);
  }
  apagarAbastecimento(id: string): Promise<void> {
    return this.db.abastecimentos.delete(id);
  }

  async salvarAjuste(a: AjustePlano): Promise<void> {
    await this.db.ajustes.put(a);
  }
  async removerAjuste(itemId: string): Promise<void> {
    await this.db.ajustes.delete(itemId);
  }

  async salvarConfig(c: Config): Promise<void> {
    await this.db.config.put({ chave: 'app', valor: c });
  }

  /** Corrige o km do registro de origem de um ponto (leitura, serviço ou abastecimento). */
  async corrigirKmDoPonto(p: PontoKm, km: number): Promise<void> {
    const tabela = p.origem === 'manual' ? this.db.leituras : p.origem === 'servico' ? this.db.servicos : this.db.abastecimentos;
    const n = await tabela.update(p.refId, { km });
    if (n === 0) throw new Error('Registro a corrigir não encontrado.');
  }

  async exportar(): Promise<Backup> {
    const d = await this.carregar();
    return { app: 'assistente-astra', versao: 1, exportadoEm: new Date().toISOString(), ...d };
  }

  /** Substitui todos os dados pelos do backup, numa transação. */
  async importar(bruto: unknown): Promise<void> {
    const b = validarBackup(bruto);
    const db = this.db;
    await db.transaction('rw', [db.leituras, db.servicos, db.abastecimentos, db.ajustes, db.config, db.meta], async () => {
      await Promise.all([db.leituras.clear(), db.servicos.clear(), db.abastecimentos.clear(), db.ajustes.clear()]);
      await db.leituras.bulkAdd(b.leituras);
      await db.servicos.bulkAdd(b.servicos);
      await db.abastecimentos.bulkAdd(b.abastecimentos);
      await db.ajustes.bulkAdd(b.ajustes);
      await db.config.put({ chave: 'app', valor: b.config });
      await db.meta.put({ chave: 'semeado', valor: true });
    });
  }
}

export interface Backup extends Dados {
  app: 'assistente-astra';
  versao: 1;
  exportadoEm: string;
}

class ErroBackup extends Error {}

const ehObj = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x);
const ehInt = (x: unknown): x is number => typeof x === 'number' && Number.isInteger(x) && x >= 0;
const ehTexto = (x: unknown): x is string => typeof x === 'string';
const ehData = (x: unknown): x is string => typeof x === 'string' && dataValida(x);

function lista<T>(x: unknown, nome: string, ok: (v: Record<string, unknown>) => boolean): T[] {
  if (!Array.isArray(x)) throw new ErroBackup(`Backup sem a lista "${nome}".`);
  x.forEach((v, i) => {
    if (!ehObj(v) || !ok(v)) throw new ErroBackup(`Registro ${i + 1} de "${nome}" inválido.`);
  });
  return x as T[];
}

export function validarBackup(x: unknown): Backup {
  if (!ehObj(x) || x.app !== 'assistente-astra') throw new ErroBackup('Arquivo não é um backup do Assistente Astra.');
  if (x.versao !== 1) throw new ErroBackup(`Versão de backup não suportada: ${String(x.versao)}.`);
  const leituras = lista<LeituraKm>(x.leituras, 'leituras', (v) => ehTexto(v.id) && ehData(v.data) && ehInt(v.km) && typeof v.criadoEm === 'number');
  const servicos = lista<Servico>(x.servicos, 'servicos', (v) =>
    ehTexto(v.id) && (v.data === null || ehData(v.data)) && ehInt(v.km) && Array.isArray(v.itens) && v.itens.every(ehTexto) &&
    ehTexto(v.descricao) && ehInt(v.valorCentavos) && typeof v.criadoEm === 'number');
  const abastecimentos = lista<Abastecimento>(x.abastecimentos, 'abastecimentos', (v) =>
    ehTexto(v.id) && ehData(v.data) && ehInt(v.km) && ehTexto(v.combustivel) && typeof v.quantidade === 'number' &&
    ehInt(v.totalCentavos) && typeof v.tanqueCheio === 'boolean' && typeof v.criadoEm === 'number');
  const ajustes = lista<AjustePlano>(x.ajustes, 'ajustes', (v) => ehTexto(v.itemId) && typeof v.ativo === 'boolean');
  const config: Config = { ...CONFIG_PADRAO, ...(ehObj(x.config) ? (x.config as Partial<Config>) : {}) };
  return { app: 'assistente-astra', versao: 1, exportadoEm: ehTexto(x.exportadoEm) ? x.exportadoEm : '', leituras, servicos, abastecimentos, ajustes, config };
}
