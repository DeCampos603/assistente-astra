import { CHAVE_PUBLICA_HEX } from '../licenca/chavePublica';
import { extrairToken, verificarLicenca, type Licenca } from '../licenca/licenca';
import { definirLicenca, recarregar, repo } from './contexto';
import { confirmar } from './dialogo';
import { html, type Bruto } from './html';

let ultimoErro = '';

export function telaAtivacao(): Bruto {
  return html`
  <section class="ativacao">
    <div class="ativacao-logo" aria-hidden="true"><img src="icon.svg" alt="" width="96" height="96"></div>
    <h1>Ative a Gestão de Manutenção</h1>
    <p class="sub">Cole a chave de licença que você recebeu, ou abra o link de ativação neste aparelho.</p>
    <form class="cartao" data-form="ativar">
      <label>Chave de licença<textarea name="licenca" rows="4" spellcheck="false" autocomplete="off" placeholder="ASTRA1.…" required></textarea></label>
      <p class="erro" role="alert" ${ultimoErro ? '' : 'hidden'}>${ultimoErro}</p>
      <button class="btn primario largo" type="submit">Ativar</button>
    </form>
    <p class="sub centro">A licença é verificada neste aparelho, sem internet. Seus dados ficam só aqui.</p>
  </section>`;
}

/** Valida e grava a licença. Uma licença nova aplica o GNV dela e volta ao plano da licença. */
export async function ativar(texto: string): Promise<boolean> {
  const r = await verificarLicenca(texto, CHAVE_PUBLICA_HEX);
  if (!r.ok) {
    ultimoErro = r.motivo;
    // Mostra o erro sem redesenhar a tela, para não apagar o texto colado.
    const el = document.querySelector<HTMLElement>('[data-form="ativar"] .erro');
    if (el) {
      el.textContent = r.motivo;
      el.hidden = false;
    }
    return false;
  }
  ultimoErro = '';
  const token = extrairToken(texto);
  const anterior = await repo.lerLicenca();
  await repo.salvarLicenca(token);
  if (anterior !== token) {
    const { catalogo: _escolhaAnterior, ...config } = (await repo.carregar()).config;
    await repo.salvarConfig({ ...config, usaGnv: r.licenca.veiculo.gnv });
  }
  definirLicenca(r.licenca);
  await recarregar();
  return true;
}

/** Lê a licença guardada (e a do link, se houver). Devolve a licença válida ou null. */
export async function carregarLicenca(): Promise<Licenca | null> {
  const m = /^#ativar=(.+)$/.exec(location.hash);
  if (m) {
    history.replaceState(null, '', location.pathname + location.search + '#painel');
    const guardada = await repo.lerLicenca();
    const token = extrairToken(`#ativar=${m[1] ?? ''}`);
    if (!guardada || guardada === token || (await confirmar('Trocar licença', 'Este aparelho já tem uma licença. Usar a do link?', 'Usar a nova'))) {
      if (await ativar(token)) return null; // já definida dentro de ativar()
    }
  }
  const token = await repo.lerLicenca();
  if (!token) return null;
  const r = await verificarLicenca(token, CHAVE_PUBLICA_HEX);
  if (!r.ok) {
    ultimoErro = `A licença guardada não é mais válida: ${r.motivo}`;
    return null;
  }
  return r.licenca;
}

export async function trocarLicenca(): Promise<void> {
  if (!(await confirmar('Trocar licença', 'O app volta para a tela de ativação. Seus dados continuam neste aparelho.', 'Trocar'))) return;
  await repo.removerLicenca();
  definirLicenca(null);
  await recarregar();
}
