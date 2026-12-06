import './styles.css';
import { registerSW } from 'virtual:pwa-register';
import { iniciar } from './ui/app';
import { desviarDeSelos } from './ui/selo';

registerSW({ immediate: true });
desviarDeSelos();
iniciar().catch((e: unknown) => {
  console.error(e);
  const raiz = document.getElementById('app');
  if (raiz) raiz.textContent = `Falha ao abrir o banco local: ${e instanceof Error ? e.message : String(e)}`;
});
