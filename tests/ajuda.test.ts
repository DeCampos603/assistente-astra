import { describe, expect, it } from 'vitest';
import { CATEGORIAS_AJUDA, filtrarTopicos, GUIA_208, GUIA_ASTRA, GUIA_GENERICO, GUIA_VECTRA, guiaDoCatalogo } from '../src/domain/ajuda';
import { CATALOGOS } from '../src/domain/catalogo';

describe('curiosidades e ajuda', () => {
  it('cada catálogo tem um guia; desconhecido cai no genérico', () => {
    for (const c of CATALOGOS) expect(guiaDoCatalogo(c.id).catalogo).toBe(c.id);
    expect(guiaDoCatalogo('nao-existe')).toBe(GUIA_GENERICO);
  });
  it('ids únicos, categorias válidas e conteúdo em todo tópico', () => {
    for (const g of [GUIA_ASTRA, GUIA_VECTRA, GUIA_208, GUIA_GENERICO]) {
      const ids = g.topicos.map((t) => t.id);
      expect(new Set(ids).size).toBe(ids.length);
      for (const t of g.topicos) {
        expect(CATEGORIAS_AJUDA).toContain(t.categoria);
        expect(Boolean(t.texto) || Boolean(t.passos?.length)).toBe(true);
        expect([t.texto ?? '', ...(t.passos ?? []), ...(t.dicas ?? [])].join(' ')).not.toMatch(/undefined|\$\{/);
      }
    }
  });
  it('guias de modelo trazem o que muda entre carros', () => {
    const v = filtrarTopicos(GUIA_VECTRA.topicos, 'capacidades')[0];
    expect(v?.passos?.join(' ')).toContain('58 L');
    expect(filtrarTopicos(GUIA_ASTRA.topicos, 'capacidades')[0]?.passos?.join(' ')).toContain('52 L');
    expect(GUIA_VECTRA.topicos.some((t) => t.id === 'cambio_auto')).toBe(true);
    expect(GUIA_ASTRA.topicos.some((t) => t.id === 'cambio_auto')).toBe(false);
    const p = filtrarTopicos(GUIA_208.topicos, 'capacidades')[0];
    expect(p?.passos?.join(' ')).toContain('55 L');
    // 208 é Flex Start: sem tanquinho de partida a frio
    expect(GUIA_208.topicos.some((t) => t.id === 'partida_frio')).toBe(false);
    expect(filtrarTopicos(GUIA_208.topicos, 'pilha')[0]?.passos?.join(' ')).toContain('CR1620');
  });
  it('genérico não traz dados de um modelo específico', () => {
    const tudo = JSON.stringify(GUIA_GENERICO.topicos);
    expect(tudo).not.toMatch(/58 L|52 L|BPR6EY|CR2032|alaranjado|pág/);
    expect(GUIA_GENERICO.topicos.every((t) => t.pagina === undefined)).toBe(true);
  });
  it('busca ignora acento e maiúscula e combina termos', () => {
    expect(filtrarTopicos(GUIA_VECTRA.topicos, 'FUSIVEL').map((t) => t.id)).toContain('fusiveis');
    expect(filtrarTopicos(GUIA_VECTRA.topicos, 'luz oleo').map((t) => t.id)).toContain('luz_oleo');
    expect(filtrarTopicos(GUIA_VECTRA.topicos, 'zzzz')).toHaveLength(0);
    expect(filtrarTopicos(GUIA_VECTRA.topicos, '', 'Curiosidades').every((t) => t.categoria === 'Curiosidades')).toBe(true);
  });
});
