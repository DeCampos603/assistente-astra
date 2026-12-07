/** Data no formato local AAAA-MM-DD. */
export type IsoDate = string;

export type Perfil = 'normal' | 'severo';
export type Acao = 'trocar' | 'verificar';

export interface ItemCatalogo {
  id: string;
  sistema: string;
  nome: string;
  acao: Acao;
  /** Intervalo base em km (uso normal). */
  km?: number;
  /** Intervalo base em meses (uso normal). */
  meses?: number;
  kmSevero?: number;
  mesesSevero?: number;
  /** Intervalo em km quando o carro roda com GNV. */
  kmGnv?: number;
  /** 1 (baixo) a 5 (crítico). Ordena a fila. */
  risco: number;
  fonte: string;
  nota?: string;
  /** Peça que este modelo não tem: o item fica desligado (o id continua para manter backups compatíveis). */
  naoAplica?: boolean;
}

export interface Catalogo {
  id: string;
  nome: string;
  itens: readonly ItemCatalogo[];
}

/** Ajuste do usuário sobre um item do catálogo. */
export interface AjustePlano {
  itemId: string;
  km?: number | null;
  meses?: number | null;
  ativo: boolean;
  custoEstimadoCentavos?: number | null;
}

export type OrigemLeitura = 'manual' | 'servico' | 'abastecimento';

export interface LeituraKm {
  id: string;
  data: IsoDate;
  km: number;
  criadoEm: number;
  obs?: string;
}

export interface Servico {
  id: string;
  /** Pode faltar em registros antigos (carga inicial sem data). */
  data: IsoDate | null;
  km: number;
  itens: string[];
  descricao: string;
  oficina?: string;
  valorCentavos: number;
  criadoEm: number;
}

export type Combustivel = 'gasolina' | 'gasolina_aditivada' | 'gasolina_premium' | 'etanol' | 'gnv';

export interface Abastecimento {
  id: string;
  data: IsoDate;
  km: number;
  combustivel: Combustivel;
  /** Litros ou m³, conforme o combustível. */
  quantidade: number;
  totalCentavos: number;
  tanqueCheio: boolean;
  posto?: string;
  criadoEm: number;
}

export interface Config {
  perfil: Perfil;
  usaGnv: boolean;
  /** Usado para prever datas enquanto não há histórico de leituras suficiente. */
  kmPorMesEstimado: number;
  limiteKmBreve: number;
  limiteDiasBreve: number;
  /** Plano escolhido em Mais; sem valor, vale o plano da licença. */
  catalogo?: string;
}

export const CONFIG_PADRAO: Config = {
  perfil: 'normal',
  usaGnv: true,
  kmPorMesEstimado: 1500,
  limiteKmBreve: 1000,
  limiteDiasBreve: 30,
};

/** Um ponto de hodômetro vindo de qualquer origem. */
export interface PontoKm {
  origem: OrigemLeitura;
  refId: string;
  data: IsoDate | null;
  km: number;
  criadoEm: number;
}

export interface Dados {
  leituras: LeituraKm[];
  servicos: Servico[];
  abastecimentos: Abastecimento[];
  ajustes: AjustePlano[];
  config: Config;
}
