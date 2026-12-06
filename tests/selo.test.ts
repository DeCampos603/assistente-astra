import { describe, expect, it } from 'vitest';
import { medirFolga } from '../src/ui/selo';

type R = { top: number; bottom: number; width: number; height: number };
const caixa = (top: number, height: number, width = 200): R => ({ top, bottom: top + height, width, height });
const el = (tagName: string, id: string, r: R, iframes: R[] = []) => ({
  tagName, id, shadowRoot: null,
  getBoundingClientRect: () => r,
  querySelectorAll: () => iframes.map((f) => ({ getBoundingClientRect: () => f })),
});
const raiz = (...filhos: ReturnType<typeof el>[]) => ({ children: filhos }) as unknown as Element;

describe('desvio de selos de terceiros', () => {
  it('sem nada fora do app, folga zero', () => {
    expect(medirFolga(raiz(el('DIV', 'app', caixa(0, 800, 390)), el('SCRIPT', '', caixa(0, 0))), 800)).toBe(0);
  });
  it('selo fixo no rodapé: folga até o topo dele', () => {
    expect(medirFolga(raiz(el('DIV', 'app', caixa(0, 800, 390)), el('IFRAME', '', caixa(740, 44))), 800)).toBe(60);
  });
  it('selo dentro de um contêiner de tamanho zero é achado pelo iframe', () => {
    expect(medirFolga(raiz(el('DIV', '', caixa(0, 0, 0), [caixa(750, 40)])), 800)).toBe(50);
  });
  it('ignora o que está longe do rodapé, painéis grandes e elementos invisíveis', () => {
    expect(medirFolga(raiz(el('DIV', '', caixa(100, 44)), el('DIV', '', caixa(400, 400)), el('DIV', '', caixa(760, 40, 0))), 800)).toBe(0);
  });
});
