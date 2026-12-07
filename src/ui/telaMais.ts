import { formatarData, hojeLocal } from '../domain/datas';
import { kmDeTexto } from '../domain/formato';
import { CATALOGOS, obterCatalogo } from '../domain/catalogo';
import type { Config } from '../domain/types';
import { atual, recarregar, repo } from './contexto';
import { avisar, confirmar } from './dialogo';
import { html, type Bruto } from './html';

export function telaMais(persistente: boolean | null): Bruto {
  const c = atual().dados.config;
  const l = atual().licenca;
  const emUso = atual().catalogo.id;
  const daLicenca = obterCatalogo(l.veiculo.catalogo);
  return html`
  <form class="cartao" data-form="config">
    <h2>Uso do carro</h2>
    <label>Plano de manutenção<select name="catalogo">
      ${CATALOGOS.map((cat) => html`<option value="${cat.id}" ${cat.id === emUso ? 'selected' : ''}>${cat.nome}${cat.id === daLicenca.id ? ' (da licença)' : ''}</option>`)}
    </select></label>
    <p class="sub">Troque se houver um plano mais específico para o seu carro. Seus serviços e ajustes continuam valendo.</p>
    <label>Perfil de uso<select name="perfil">
      <option value="normal" ${c.perfil === 'normal' ? 'selected' : ''}>Normal</option>
      <option value="severo" ${c.perfil === 'severo' ? 'selected' : ''}>Severo (anda e para, trajetos curtos, poeira)</option>
    </select></label>
    <label class="check"><input type="checkbox" name="usaGnv" ${c.usaGnv ? 'checked' : ''}> Usa GNV (encurta velas e filtro de ar, liga itens do kit)</label>
    <label>Km por mês (estimativa)<input name="kmPorMesEstimado" inputmode="numeric" value="${c.kmPorMesEstimado}"></label>
    <p class="sub">Usado para prever datas até haver 2 leituras com 7 dias ou mais de intervalo.</p>
    <label>"Vence em breve" quando faltar até (km)<input name="limiteKmBreve" inputmode="numeric" value="${c.limiteKmBreve}"></label>
    <label>…ou até (dias)<input name="limiteDiasBreve" inputmode="numeric" value="${c.limiteDiasBreve}"></label>
    <button class="btn primario" type="submit">Salvar</button>
  </form>

  <section class="cartao">
    <h2>Backup</h2>
    <p class="sub">Os dados ficam só neste aparelho. Exporte um backup com frequência e guarde no Google Drive.
      ${persistente === true ? 'Armazenamento persistente ativo.' : persistente === false ? 'O navegador não garantiu armazenamento persistente: instale o app e faça backups.' : ''}</p>
    <div class="acoes">
      <button class="btn primario" data-acao="exportar">Exportar backup (JSON)</button>
      <label class="btn">Importar backup<input type="file" accept="application/json,.json" data-acao-arquivo="importar" hidden></label>
    </div>
  </section>

  <section class="cartao">
    <h2>Licença</h2>
    <p>Licenciado para <strong>${l.nome}</strong>${l.cpfMascarado ? html` · CPF <span class="mono">${l.cpfMascarado}</span>` : ''}</p>
    <p class="sub">${l.veiculo.modelo} ${l.veiculo.ano}${l.veiculo.gnv ? ' · GNV' : ''} · plano de manutenção: ${atual().catalogo.nome}<br>
      Licença ${l.plano} emitida em ${formatarData(l.emitidoEm)} · id <span class="mono">${l.id.slice(0, 8)}</span></p>
    <div class="acoes"><button class="btn mini" data-acao="trocar-licenca">Trocar licença</button></div>
  </section>

  <section class="cartao">
    <h2>Sobre</h2>
    <p class="sub">Gestão de Manutenção v${__APP_VERSION__}.
      Selos: MP manual, GM09 plano GM 2009 (Astra), GM09V plano GM 2009 (Vectra), Peugeot tabela de revisões Peugeot, GNV setor de GNV, PR prática de oficina (não é do fabricante).</p>
  </section>`;
}

export async function salvarConfig(form: HTMLFormElement): Promise<void> {
  const f = new FormData(form);
  const num = (k: string): number | null => kmDeTexto(String(f.get(k) ?? ''));
  const kmMes = num('kmPorMesEstimado'), limKm = num('limiteKmBreve'), limDias = num('limiteDiasBreve');
  if (kmMes === null || limKm === null || limDias === null) {
    await avisar('Valores inválidos', 'Use apenas números inteiros.');
    return;
  }
  const cfg: Config = {
    perfil: f.get('perfil') === 'severo' ? 'severo' : 'normal',
    usaGnv: f.get('usaGnv') === 'on',
    kmPorMesEstimado: kmMes,
    limiteKmBreve: limKm,
    limiteDiasBreve: limDias,
  };
  const catalogo = String(f.get('catalogo') ?? '');
  // Guarda a escolha só quando difere da licença: se a licença mudar de plano, ela volta a valer.
  if (CATALOGOS.some((c) => c.id === catalogo) && catalogo !== obterCatalogo(atual().licenca.veiculo.catalogo).id) cfg.catalogo = catalogo;
  await repo.salvarConfig(cfg);
  await recarregar();
  await avisar('Salvo', 'Configuração salva. Tudo foi recalculado.');
}

export async function exportar(): Promise<void> {
  const b = await repo.exportar();
  const blob = new Blob([JSON.stringify(b, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `astra-backup-${hojeLocal()}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  localStorage.setItem('ultimoBackup', hojeLocal());
}

export async function importar(arquivo: File): Promise<void> {
  let json: unknown;
  try {
    json = JSON.parse(await arquivo.text());
  } catch {
    await avisar('Arquivo inválido', 'Não foi possível ler o arquivo como JSON.');
    return;
  }
  if (!(await confirmar('Importar backup', 'Isso substitui TODOS os dados deste aparelho pelos do arquivo. Continuar?', 'Substituir', true))) return;
  try {
    await repo.importar(json);
  } catch (e) {
    await avisar('Backup recusado', e instanceof Error ? e.message : String(e));
    return;
  }
  await recarregar();
  await avisar('Importado', 'Backup restaurado.');
}
