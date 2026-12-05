import type { Catalogo, ItemCatalogo } from './types';

/**
 * Plano de manutenção do Astra 2.0 8V Flex + GNV.
 * Fonte: PLANEJAMENTO.md, seção 5.1. Selos: MP = manual do proprietário,
 * GM09 = plano GM 2009, GNV = setor de GNV, PR = prática de oficina (não é do fabricante),
 * Dono = decisão do proprietário. Itens de verificação semanal ficam fora (não dependem de km).
 */
const ITENS_ASTRA: readonly ItemCatalogo[] = [
  // Motor
  { id: 'oleo_motor', sistema: 'Motor', nome: 'Óleo do motor', acao: 'trocar', km: 15000, meses: 12, kmSevero: 7500, mesesSevero: 6, risco: 5, fonte: 'MP' },
  { id: 'filtro_oleo', sistema: 'Motor', nome: 'Filtro de óleo', acao: 'trocar', km: 15000, meses: 12, kmSevero: 7500, mesesSevero: 6, risco: 4, fonte: 'MP / PR', nota: 'Manual: a cada 2 trocas de óleo. Sugestão: toda troca.' },
  { id: 'vazamentos_motor', sistema: 'Motor', nome: 'Vazamentos do motor', acao: 'verificar', km: 15000, meses: 12, risco: 3, fonte: 'MP', nota: 'Vigiar junta da tampa de válvulas.' },
  { id: 'correia_dentada', sistema: 'Motor', nome: 'Correia dentada e tensionador', acao: 'trocar', km: 50000, meses: 48, risco: 5, fonte: 'Dono / GM09', nota: 'Manual permite 60.000; o dono adotou 50.000 km ou 4 anos.' },
  { id: 'bomba_agua', sistema: 'Motor', nome: "Bomba d'água e polias", acao: 'trocar', km: 50000, meses: 48, risco: 5, fonte: 'PR', nota: 'Trocar junto com a correia dentada.' },
  { id: 'correias_acessorios', sistema: 'Motor', nome: 'Correias de acessórios', acao: 'trocar', km: 60000, risco: 3, fonte: 'MP' },
  { id: 'coxins', sistema: 'Motor', nome: 'Coxins', acao: 'verificar', km: 30000, risco: 2, fonte: 'PR' },
  { id: 'compressao', sistema: 'Motor', nome: 'Compressão / estanqueidade dos cilindros', acao: 'verificar', meses: 12, risco: 3, fonte: 'PR', nota: 'Anual por causa do GNV.' },
  // Ignição
  { id: 'velas', sistema: 'Ignição', nome: 'Velas de ignição', acao: 'trocar', km: 30000, kmGnv: 15000, risco: 4, fonte: 'MP / GNV', nota: 'NGK BPR6EY, folga 0,8 a 0,9 mm. Com GNV: limpar ~5.000 km.' },
  { id: 'cabos_bobina', sistema: 'Ignição', nome: 'Cabos de vela e bobina', acao: 'verificar', km: 30000, kmGnv: 15000, risco: 3, fonte: 'PR', nota: 'Medir resistência e fuga a cada troca de velas.' },
  // Admissão
  { id: 'filtro_ar', sistema: 'Admissão', nome: 'Filtro de ar', acao: 'trocar', km: 30000, kmGnv: 10000, risco: 3, fonte: 'MP / GNV' },
  { id: 'corpo_borboleta', sistema: 'Admissão', nome: 'Corpo de borboleta, marcha lenta e mangueiras de vácuo', acao: 'verificar', km: 30000, risco: 2, fonte: 'PR' },
  // Combustível
  { id: 'filtro_combustivel', sistema: 'Combustível', nome: 'Filtro de combustível', acao: 'trocar', km: 15000, risco: 3, fonte: 'MP' },
  { id: 'prefiltro_gargalo', sistema: 'Combustível', nome: 'Pré-filtro do gargalo', acao: 'trocar', km: 30000, risco: 2, fonte: 'MP' },
  { id: 'prefiltro_bomba', sistema: 'Combustível', nome: 'Pré-filtro (pescador) da bomba', acao: 'verificar', km: 30000, risco: 2, fonte: 'MP' },
  { id: 'bicos_sonda', sistema: 'Combustível', nome: 'Bicos, bomba de combustível e sonda lambda', acao: 'verificar', km: 45000, risco: 2, fonte: 'PR' },
  // Arrefecimento
  { id: 'liquido_arrefecimento', sistema: 'Arrefecimento', nome: 'Líquido de arrefecimento', acao: 'trocar', km: 150000, meses: 60, risco: 4, fonte: 'MP', nota: '7 L, aditivo ACDelco alaranjado 35% a 50%.' },
  { id: 'arrefecimento_componentes', sistema: 'Arrefecimento', nome: 'Mangueiras, reservatório, tampa, ventoinha e sensor', acao: 'verificar', km: 15000, meses: 12, risco: 4, fonte: 'PR' },
  { id: 'valvula_termostatica', sistema: 'Arrefecimento', nome: 'Válvula termostática', acao: 'trocar', risco: 3, fonte: 'PR', nota: 'Sem intervalo fixo; verificar junto com o arrefecimento.' },
  // Transmissão
  { id: 'oleo_cambio', sistema: 'Transmissão', nome: 'Nível do óleo do câmbio manual', acao: 'verificar', km: 15000, meses: 12, risco: 2, fonte: 'MP' },
  // Freios
  { id: 'pastilhas_discos', sistema: 'Freios', nome: 'Pastilhas, discos e mangueiras', acao: 'verificar', km: 15000, meses: 12, risco: 5, fonte: 'MP' },
  { id: 'lonas_tambores', sistema: 'Freios', nome: 'Lonas e tambores', acao: 'verificar', km: 30000, risco: 3, fonte: 'MP' },
  { id: 'fluido_freio', sistema: 'Freios', nome: 'Fluido de freio DOT 4', acao: 'trocar', km: 30000, meses: 24, risco: 5, fonte: 'MP' },
  { id: 'freio_estacionamento', sistema: 'Freios', nome: 'Freio de estacionamento', acao: 'verificar', km: 15000, meses: 12, risco: 3, fonte: 'MP' },
  // Direção
  { id: 'direcao_fluido', sistema: 'Direção', nome: 'Nível do fluido da direção', acao: 'verificar', km: 15000, meses: 12, risco: 2, fonte: 'MP' },
  { id: 'direcao_folgas', sistema: 'Direção', nome: 'Mangueiras, folgas e coifas da direção', acao: 'verificar', km: 30000, risco: 3, fonte: 'MP' },
  // Suspensão
  { id: 'amortecedores', sistema: 'Suspensão', nome: 'Amortecedores', acao: 'verificar', km: 15000, meses: 12, risco: 3, fonte: 'MP' },
  { id: 'suspensao_buchas', sistema: 'Suspensão', nome: 'Buchas, pivôs, bieletas, terminais e homocinéticas', acao: 'verificar', km: 15000, meses: 12, risco: 4, fonte: 'PR' },
  // Pneus
  { id: 'rodizio', sistema: 'Pneus', nome: 'Rodízio dos pneus', acao: 'verificar', km: 10000, risco: 2, fonte: 'MP' },
  { id: 'alinhamento', sistema: 'Pneus', nome: 'Alinhamento e balanceamento', acao: 'verificar', km: 10000, risco: 3, fonte: 'PR' },
  { id: 'pneus_desgaste', sistema: 'Pneus', nome: 'Desgaste, idade (DOT) e torque das rodas', acao: 'verificar', km: 15000, meses: 12, risco: 4, fonte: 'MP / PR' },
  // Ar-condicionado
  { id: 'filtro_antipolen', sistema: 'Ar-condicionado', nome: 'Filtro antipólen', acao: 'trocar', km: 15000, risco: 2, fonte: 'MP' },
  { id: 'ar_funcionamento', sistema: 'Ar-condicionado', nome: 'Funcionamento do ar-condicionado', acao: 'verificar', km: 15000, meses: 12, risco: 1, fonte: 'MP' },
  { id: 'filtro_secador', sistema: 'Ar-condicionado', nome: 'Filtro secador', acao: 'trocar', km: 70000, risco: 2, fonte: 'Oficina Brasil / PR', nota: '60.000 a 80.000 km, ou quando o sistema for aberto.' },
  // Elétrica
  { id: 'scanner_iluminacao', sistema: 'Elétrica', nome: 'Códigos de falha, iluminação e palhetas', acao: 'verificar', km: 15000, meses: 12, risco: 2, fonte: 'MP' },
  { id: 'bateria', sistema: 'Elétrica', nome: 'Bateria, alternador e aterramentos', acao: 'verificar', meses: 6, risco: 3, fonte: 'PR' },
  // Carroceria
  { id: 'cintos_corrosao', sistema: 'Carroceria', nome: 'Cintos, pintura e assoalho (corrosão)', acao: 'verificar', km: 15000, meses: 12, risco: 2, fonte: 'MP' },
  { id: 'drenos_borrachas', sistema: 'Carroceria', nome: 'Drenos e borrachas', acao: 'verificar', meses: 12, risco: 1, fonte: 'PR' },
  // GNV
  { id: 'gnv_csv', sistema: 'GNV', nome: 'Inspeção anual e CSV', acao: 'verificar', meses: 12, risco: 5, fonte: 'Inmetro', nota: 'Sem a inspeção do ano o licenciamento pode travar (confirmar no Detran-RJ).' },
  { id: 'gnv_cilindro', sistema: 'GNV', nome: 'Requalificação do cilindro', acao: 'verificar', meses: 60, risco: 5, fonte: 'Inmetro' },
  { id: 'gnv_filtro', sistema: 'GNV', nome: 'Filtro de gás', acao: 'trocar', km: 10000, risco: 3, fonte: 'GNV' },
  { id: 'gnv_kit', sistema: 'GNV', nome: 'Redutor, bicos, mangueiras, válvulas e regulagem', acao: 'verificar', km: 10000, risco: 4, fonte: 'GNV / PR' },
];

export const CATALOGO_ASTRA: Catalogo = {
  id: 'astra-2007-flex-gnv',
  nome: 'Chevrolet Astra 2.0 8V Flex (2003-2011)',
  itens: ITENS_ASTRA,
};

/** Ajustes do plano genérico em relação ao do Astra (o Astra serve de base por ter fonte documentada). */
const AJUSTES_GENERICO: Record<string, Partial<ItemCatalogo>> = {
  correia_dentada: { km: 60000, meses: 48, nota: 'Varia muito entre motores (40.000 a 100.000 km). Confirme no manual do seu carro; alguns usam corrente.' },
  bomba_agua: { km: 60000, meses: 48 },
  velas: { nota: 'Confirme o modelo e a folga no manual.' },
  liquido_arrefecimento: { nota: 'Use o aditivo indicado no manual.' },
  oleo_cambio: { nome: 'Nível do óleo do câmbio', nota: 'Câmbio automático: confirme o intervalo de troca no manual.' },
};

export const CATALOGO_GENERICO: Catalogo = {
  id: 'generico',
  nome: 'Plano genérico (carro de passeio)',
  itens: ITENS_ASTRA.map((i) => ({
    ...i,
    fonte: i.sistema === 'GNV' ? i.fonte : 'Genérico',
    nota: undefined,
    ...AJUSTES_GENERICO[i.id],
  })),
};

export const CATALOGOS: readonly Catalogo[] = [CATALOGO_GENERICO, CATALOGO_ASTRA];

/** Catálogo pelo id; id desconhecido cai no genérico para o app nunca ficar sem plano. */
export function obterCatalogo(id: string | undefined): Catalogo {
  return CATALOGOS.find((c) => c.id === id) ?? CATALOGO_GENERICO;
}

export function itemCatalogo(catalogo: Catalogo, id: string): ItemCatalogo | undefined {
  return catalogo.itens.find((i) => i.id === id);
}
