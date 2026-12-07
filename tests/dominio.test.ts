import { describe, expect, it } from 'vitest';
import { somarMeses, diasEntre } from '../src/domain/datas';
import { kmDeTexto, reaisParaCentavos } from '../src/domain/formato';
import { pontoAtual, pontosKm, ritmo, validarNovaLeitura } from '../src/domain/km';
import { calcularPainel as calc, itemAtivo } from '../src/domain/painel';
import { CATALOGO_208, CATALOGO_ASTRA, CATALOGO_GENERICO, CATALOGO_VECTRA, CATALOGOS, catalogoEfetivo, obterCatalogo } from '../src/domain/catalogo';
import { CONFIG_PADRAO, type Dados, type LeituraKm, type Servico } from '../src/domain/types';

const calcularPainel = (d: Dados, hoje: string) => calc(d, hoje, CATALOGO_ASTRA);
let seq = 0;
const leitura = (data: string, km: number): LeituraKm => ({ id: `l${++seq}`, data, km, criadoEm: ++seq });
const servico = (km: number, itens: string[], data: string | null = null, valorCentavos = 0): Servico => ({
  id: `s${++seq}`, data, km, itens, descricao: '', valorCentavos, criadoEm: ++seq,
});

const base = (extra: Partial<Dados> = {}): Dados => ({
  leituras: [],
  servicos: [servico(280000, ['oleo_motor']), servico(281000, ['correia_dentada', 'bomba_agua', 'valvula_termostatica'])],
  abastecimentos: [],
  ajustes: [],
  config: { ...CONFIG_PADRAO },
  ...extra,
});

const item = (d: Dados, id: string, hoje = '2026-12-05') => {
  const s = calcularPainel(d, hoje).itens.find((i) => i.item.id === id);
  if (!s) throw new Error(`item ${id} ausente`);
  return s;
};

describe('datas e formatos', () => {
  it('soma meses respeitando fim de mês', () => {
    expect(somarMeses('2026-01-31', 1)).toBe('2026-02-28');
    expect(somarMeses('2024-12-15', 48)).toBe('2028-12-15');
  });
  it('conta dias sem depender de fuso', () => {
    expect(diasEntre('2026-02-28', '2026-03-01')).toBe(1);
  });
  it('lê km e reais no formato brasileiro', () => {
    expect(kmDeTexto('281.000')).toBe(281000);
    expect(kmDeTexto('12a')).toBeNull();
    expect(reaisParaCentavos('1.234,56')).toBe(123456);
    expect(reaisParaCentavos('89.9')).toBe(8990);
  });
});

describe('km atual', () => {
  it('sem leituras datadas usa o maior km conhecido', () => {
    expect(pontoAtual(pontosKm(base()))?.km).toBe(281000);
  });
  it('vale a leitura mais recente, não a maior', () => {
    const d = base({ leituras: [leitura('2026-12-01', 290000), leitura('2026-12-03', 289500)] });
    expect(pontoAtual(pontosKm(d))?.km).toBe(289500);
  });
  it('mede km/dia com 7+ dias de intervalo e cai na estimativa antes disso', () => {
    const curto = pontosKm(base({ leituras: [leitura('2026-12-01', 290000), leitura('2026-12-03', 290100)] }));
    expect(ritmo(curto, 1500)).toEqual({ kmPorDia: 50, medido: false });
    const longo = pontosKm(base({ leituras: [leitura('2026-11-01', 289000), leitura('2026-12-01', 290500)] }));
    expect(ritmo(longo, 1500)).toEqual({ kmPorDia: 50, medido: true });
  });
});

describe('validação de nova leitura', () => {
  const pts = pontosKm(base({ leituras: [leitura('2026-11-01', 289000), leitura('2026-12-01', 290500)] }));
  it('aceita leitura normal', () => {
    expect(validarNovaLeitura(pts, 290700, '2026-12-05').tipo).toBe('ok');
  });
  it('valor menor pergunta se é correção e aponta o anterior', () => {
    const r = validarNovaLeitura(pts, 290000, '2026-12-05');
    expect(r.tipo).toBe('menor');
    if (r.tipo === 'menor') expect(r.anterior.km).toBe(290500);
  });
  it('salto acima de 3x a média pede confirmação', () => {
    expect(validarNovaLeitura(pts, 292500, '2026-12-05').tipo).toBe('salto');
  });
  it('viagem curta acima da média mas abaixo de 500 km não alarma', () => {
    expect(validarNovaLeitura(pts, 290900, '2026-12-02').tipo).toBe('ok');
  });
  it('sem média medida, salto acima de 1.000 km/dia pede confirmação', () => {
    const p = pontosKm(base({ leituras: [leitura('2026-12-01', 290000)] }));
    expect(validarNovaLeitura(p, 291500, '2026-12-02').tipo).toBe('salto');
    expect(validarNovaLeitura(p, 290800, '2026-12-02').tipo).toBe('ok');
  });
  it('ao editar, ignora o próprio registro', () => {
    const l = leitura('2026-12-05', 291000);
    const p = pontosKm(base({ leituras: [leitura('2026-12-01', 290500), l] }));
    expect(validarNovaLeitura(p, 290600, '2026-12-05', l.id).tipo).toBe('ok');
  });
  it('rejeita km não inteiro', () => {
    expect(validarNovaLeitura(pts, 1.5, '2026-12-05').tipo).toBe('invalido');
  });
});

describe('estados e recálculo', () => {
  it('correia: próximo em 331.000 e recalcula conforme o km atual', () => {
    const d = base({ leituras: [leitura('2026-12-05', 290000)] });
    const c = item(d, 'correia_dentada');
    expect(c.proximoKm).toBe(331000);
    expect(c.kmRestante).toBe(41000);
    expect(c.estado).toBe('em_dia');
    expect(c.semDataServico).toBe(true);

    d.leituras.push(leitura('2026-12-06', 330500));
    const c2 = item(d, 'correia_dentada', '2026-12-06');
    expect(c2.kmRestante).toBe(500);
    expect(c2.estado).toBe('em_breve');
  });

  it('óleo vence aos 295.000 no normal e 287.500 no severo', () => {
    const d = base({ leituras: [leitura('2026-12-05', 290000)] });
    expect(item(d, 'oleo_motor').proximoKm).toBe(295000);
    expect(item(d, 'oleo_motor').estado).toBe('em_dia');
    d.config.perfil = 'severo';
    expect(item(d, 'oleo_motor').proximoKm).toBe(287500);
    expect(item(d, 'oleo_motor').estado).toBe('vencida');
  });

  it('prazo em meses vence antes do km quando há data', () => {
    const d = base({ servicos: [servico(280000, ['oleo_motor'], '2025-11-01')], leituras: [leitura('2026-12-05', 284000)] });
    const o = item(d, 'oleo_motor');
    expect(o.dataLimiteMeses).toBe('2026-11-01');
    expect(o.estado).toBe('vencida');
  });

  it('apagar a leitura errada recalcula tudo', () => {
    const errada = leitura('2026-12-05', 300000);
    const d = base({ leituras: [leitura('2026-11-01', 289000), errada] });
    expect(item(d, 'oleo_motor').estado).toBe('vencida');
    d.leituras = d.leituras.filter((l) => l.id !== errada.id);
    expect(item(d, 'oleo_motor').estado).toBe('em_dia');
  });

  it('itens sem serviço ficam como sem histórico; GNV some quando desligado', () => {
    const d = base();
    expect(item(d, 'fluido_freio').estado).toBe('sem_historico');
    expect(calcularPainel(d, '2026-12-05').itens.some((i) => i.item.sistema === 'GNV')).toBe(true);
    d.config.usaGnv = false;
    expect(calcularPainel(d, '2026-12-05').itens.some((i) => i.item.sistema === 'GNV')).toBe(false);
  });

  it('GNV encurta o intervalo das velas', () => {
    const d = base({ servicos: [servico(280000, ['velas'])] });
    expect(item(d, 'velas').intervaloKm).toBe(15000);
    d.config.usaGnv = false;
    expect(item(d, 'velas').intervaloKm).toBe(30000);
  });

  it('ajuste do usuário sobrepõe o catálogo e pode desativar o item', () => {
    const d = base({ ajustes: [{ itemId: 'correia_dentada', km: 40000, ativo: true }, { itemId: 'coxins', ativo: false }] });
    expect(item(d, 'correia_dentada').proximoKm).toBe(321000);
    expect(calcularPainel(d, '2026-12-05').itens.some((i) => i.item.id === 'coxins')).toBe(false);
  });

  it('fila põe vencidas antes de em breve, e sem histórico fica separado', () => {
    const d = base({ leituras: [leitura('2026-12-05', 330800)] });
    const p = calcularPainel(d, '2026-12-05');
    expect(p.fila[0]?.estado).toBe('vencida');
    expect(p.fila.map((s) => s.item.id)).toContain('correia_dentada');
    expect(p.fila.every((s) => s.estado === 'vencida' || s.estado === 'em_breve')).toBe(true);
    expect(p.semHistorico[0]?.item.risco).toBe(5);
  });

  it('progresso usa o que estiver mais adiantado entre km e tempo', () => {
    const d = base({ servicos: [servico(280000, ['oleo_motor'], '2026-06-05')], leituras: [leitura('2026-12-05', 283000)] });
    const o = item(d, 'oleo_motor');
    // km: 3000/15000 = 0,2; tempo: 183/365 ≈ 0,5
    expect(o.progresso).toBeCloseTo(183 / 365, 3);
    expect(item(base(), 'fluido_freio').progresso).toBeNull();
  });

  it('data prevista pelo ritmo medido', () => {
    const d = base({ leituras: [leitura('2026-11-05', 288500), leitura('2026-12-05', 290000)] });
    const o = item(d, 'oleo_motor');
    expect(o.kmRestante).toBe(5000);
    expect(o.dataPrevistaKm).toBe('2027-03-15'); // 5000 / 50 km por dia = 100 dias
  });
});

describe('custos', () => {
  it('custo por km soma combustível e serviços desde o primeiro ponto datado', () => {
    const d = base({
      leituras: [leitura('2026-11-01', 289000), leitura('2026-12-01', 290000)],
      abastecimentos: [{ id: 'a1', data: '2026-11-15', km: 289500, combustivel: 'gnv', quantidade: 15, totalCentavos: 7500, tanqueCheio: true, criadoEm: 1 }],
      servicos: [...base().servicos, servico(289800, ['filtro_ar'], '2026-11-20', 12500)],
    });
    const p = calcularPainel(d, '2026-12-05');
    expect(p.custoPorKm?.kmRodados).toBe(1000);
    expect(p.custoPorKm?.totalCentavosPorKm).toBeCloseTo(20);
    expect(p.custoPorKm?.combustivelCentavosPorKm).toBeCloseTo(7.5);
  });

  it('previsão de 12 meses conta ocorrências pelo que vencer primeiro', () => {
    const d = base({
      leituras: [leitura('2026-11-05', 288500), leitura('2026-12-05', 290000)], // 50 km/dia
      ajustes: [{ itemId: 'oleo_motor', ativo: true, custoEstimadoCentavos: 30000 }],
    });
    const p = calcularPainel(d, '2026-12-05');
    // óleo vence em 100 dias e depois a cada 300 dias (15.000 km / 50): 1 + floor(265/300) = 1
    expect(p.previsao.itens[0]).toMatchObject({ ocorrencias: 1, totalCentavos: 30000 });
    expect(p.previsao.manutencaoCentavos).toBe(30000);
  });
});

describe('catálogos por modelo', () => {
  it('genérico usa intervalos genéricos e o Astra os do manual/dono', () => {
    const d = base();
    const g = calc(d, '2026-12-05', CATALOGO_GENERICO).itens.find((i) => i.item.id === 'correia_dentada');
    const a = calc(d, '2026-12-05', CATALOGO_ASTRA).itens.find((i) => i.item.id === 'correia_dentada');
    expect(g?.intervaloKm).toBe(60000);
    expect(a?.intervaloKm).toBe(50000);
    expect(g?.item.fonte).toBe('Genérico');
  });
  it('id desconhecido cai no genérico', () => {
    expect(obterCatalogo('nao-existe').id).toBe('generico');
    expect(obterCatalogo('astra-2007-flex-gnv').id).toBe('astra-2007-flex-gnv');
  });
  it('todo catálogo tem os itens do plano base, sem ids repetidos (backups compatíveis)', () => {
    const base = CATALOGO_ASTRA.itens.map((i) => i.id);
    expect(CATALOGO_GENERICO.itens.map((i) => i.id)).toEqual(base);
    for (const c of CATALOGOS) {
      const ids = c.itens.map((i) => i.id);
      expect(new Set(ids).size).toBe(ids.length);
      expect(ids).toEqual(expect.arrayContaining(base));
    }
    expect(new Set(CATALOGOS.map((c) => c.id)).size).toBe(CATALOGOS.length);
  });
  it('Vectra segue o manual (igual ao plano GM 2009): revisão de 10.000 km, correia a 50.000', () => {
    const d = base();
    const p = calc(d, '2026-12-05', CATALOGO_VECTRA);
    const item = (id: string) => p.itens.find((i) => i.item.id === id);
    expect(item('oleo_motor')?.intervaloKm).toBe(10000);
    expect(item('correia_dentada')).toMatchObject({ intervaloKm: 50000, intervaloMeses: 60 });
    expect(item('velas')?.item.fonte).toBe('MP / GNV');
    expect(item('oleo_cambio_automatico')?.intervaloKm).toBe(60000);
    // itens do mesmo sistema ficam juntos
    const sistemas = CATALOGO_VECTRA.itens.map((i) => i.sistema);
    expect(sistemas.filter((s, i) => s !== sistemas[i - 1]).length).toBe(new Set(sistemas).size);
  });
  it('208: só o rodízio tem prazo (único que o manual traz); o resto o cliente define', () => {
    const d = base();
    const p = calc(d, '2026-12-05', CATALOGO_208);
    const item = (id: string) => p.itens.find((i) => i.item.id === id);
    expect(item('rodizio')).toMatchObject({ intervaloKm: 10000, intervaloMeses: null });
    for (const id of ['oleo_motor', 'correia_dentada', 'velas', 'filtro_ar', 'fluido_freio']) {
      expect(item(id)).toMatchObject({ intervaloKm: null, intervaloMeses: null, estado: 'sem_intervalo' });
    }
    // sem prazo inventado em nenhum item fora o rodízio e as regras legais do GNV
    const comPrazo = CATALOGO_208.itens.filter((i) => i.km || i.meses || i.kmSevero || i.mesesSevero || i.kmGnv).map((i) => i.id);
    expect(comPrazo.sort()).toEqual(['gnv_cilindro', 'gnv_csv', 'rodizio']);
    expect(CATALOGO_208.itens.some((i) => i.id === 'oleo_cambio_automatico')).toBe(false);
    expect(item('oleo_motor')?.item.nota).toContain('Definir intervalo');
    // cliente define o prazo e o item passa a ser calculado
    const p2 = calc({ ...d, ajustes: [{ itemId: 'oleo_motor', km: 10000, ativo: true }] }, '2026-12-05', CATALOGO_208);
    expect(p2.itens.find((i) => i.item.id === 'oleo_motor')?.intervaloKm).toBe(10000);
    const cfg = d.config;
    const gargalo = CATALOGO_208.itens.find((i) => i.id === 'prefiltro_gargalo')!;
    expect(itemAtivo(gargalo, undefined, cfg)).toBe(false);
    expect(itemAtivo(gargalo, { itemId: 'prefiltro_gargalo', ativo: true }, cfg)).toBe(true);
  });
  it('plano escolhido em Mais vence o da licença; escolha inválida volta ao da licença', () => {
    expect(catalogoEfetivo(undefined, 'astra-2007-flex-gnv').id).toBe('astra-2007-flex-gnv');
    expect(catalogoEfetivo('vectra-2006-2011-2-0-8v', 'generico').id).toBe('vectra-2006-2011-2-0-8v');
    expect(catalogoEfetivo('removido', 'astra-2007-flex-gnv').id).toBe('astra-2007-flex-gnv');
  });
});
