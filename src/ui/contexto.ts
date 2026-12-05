import { AstraDB } from '../data/db';
import { Repo } from '../data/repo';
import { formatarData } from '../domain/datas';
import { formatarKm, formatarNumero } from '../domain/formato';
import { pontosKm, validarNovaLeitura } from '../domain/km';
import { calcularPainel, type Painel } from '../domain/painel';
import { hojeLocal } from '../domain/datas';
import type { Catalogo, Dados, IsoDate, OrigemLeitura, PontoKm } from '../domain/types';
import { catalogoEfetivo } from '../domain/catalogo';
import type { Licenca } from '../licenca/licenca';
import { avisar, confirmar, escolher } from './dialogo';
import { html } from './html';

export const repo = new Repo(new AstraDB());

export interface Estado {
  dados: Dados;
  painel: Painel;
  catalogo: Catalogo;
  licenca: Licenca;
}

let estado: Estado | null = null;
let licencaAtiva: Licenca | null = null;

export function definirLicenca(l: Licenca | null): void {
  licencaAtiva = l;
}
export const licencaAtual = (): Licenca | null => licencaAtiva;
let aoMudar: () => void = () => undefined;

export function definirRender(fn: () => void): void {
  aoMudar = fn;
}

export function atual(): Estado {
  if (!estado) throw new Error('Dados ainda não carregados.');
  return estado;
}

/** Recarrega do banco e recalcula tudo. Nada derivado é gravado. */
export async function recarregar(): Promise<void> {
  if (!licencaAtiva) {
    estado = null;
    aoMudar();
    return;
  }
  const dados = await repo.carregar();
  const catalogo = catalogoEfetivo(dados.config.catalogo, licencaAtiva.veiculo.catalogo);
  estado = { dados, catalogo, licenca: licencaAtiva, painel: calcularPainel(dados, hojeLocal(), catalogo) };
  aoMudar();
}

export const temEstado = (): boolean => estado !== null;

export const NOME_ORIGEM: Record<OrigemLeitura, string> = {
  manual: 'leitura manual',
  servico: 'serviço',
  abastecimento: 'abastecimento',
};

const descreverPonto = (p: PontoKm): string => `${formatarKm(p.km)} em ${formatarData(p.data)} (${NOME_ORIGEM[p.origem]})`;

export type DecisaoKm = 'salvar' | 'corrigido' | 'cancelar';

/**
 * Confere um km antes de salvar qualquer registro.
 * - `permitirCorrecao`: numa leitura manual nova, oferece corrigir a leitura anterior em vez de criar outra.
 * - `ignorarRefId`: registro em edição.
 */
export async function conferirKm(km: number, data: IsoDate, opcoes: { permitirCorrecao?: boolean; ignorarRefId?: string } = {}): Promise<DecisaoKm> {
  const r = validarNovaLeitura(pontosKm(atual().dados), km, data, opcoes.ignorarRefId);
  switch (r.tipo) {
    case 'ok':
      return 'salvar';
    case 'invalido':
      await avisar('Km inválido', r.motivo);
      return 'cancelar';
    case 'menor': {
      const texto = html`<p>O valor ${formatarKm(km)} é menor que a leitura anterior: <strong>${descreverPonto(r.anterior)}</strong>.</p>
        <p>${opcoes.permitirCorrecao ? 'É correção de um erro de digitação?' : 'Se a leitura anterior estiver errada, corrija-a no histórico de km.'}</p>`;
      const opcoesDlg = opcoes.permitirCorrecao
        ? [
            { valor: 'corrigir', rotulo: `Sim: corrigir a anterior para ${formatarKm(km)}`, tipo: 'primario' as const },
            { valor: 'salvar', rotulo: 'Não: salvar como nova leitura' },
            { valor: 'cancelar', rotulo: 'Cancelar' },
          ]
        : [
            { valor: 'salvar', rotulo: 'Salvar mesmo assim' },
            { valor: 'cancelar', rotulo: 'Cancelar e revisar', tipo: 'primario' as const },
          ];
      const escolha = await escolher('Km menor que o anterior', texto, opcoesDlg);
      if (escolha === 'corrigir') {
        await repo.corrigirKmDoPonto(r.anterior, km);
        return 'corrigido';
      }
      return escolha === 'salvar' ? 'salvar' : 'cancelar';
    }
    case 'salto': {
      const delta = km - r.anterior.km;
      const ok = await confirmar(
        'Salto de km fora do normal',
        html`<p>Foram ${formatarKm(delta)} desde ${descreverPonto(r.anterior)}: cerca de ${formatarNumero(r.kmPorDia)} km/dia, acima do limite de ${formatarNumero(r.limite)} km/dia.</p><p>O valor está certo?</p>`,
        'Está certo, salvar',
      );
      return ok ? 'salvar' : 'cancelar';
    }
  }
}
