// Punto di ingresso: due sezioni, «Compila» (partecipante) e «Facilitatore».
// Le viste si montano su un elemento: la stessa logica si può inserire in un'altra piattaforma.

import './styles/base.css';
import './styles/app.css';
import { byId } from './ui/dom';
import { mountFacilitator } from './ui/facilitator';
import { mountParticipant } from './ui/participant';

type Route = 'compila' | 'facilitatore';
const routeOf = (hash: string): Route => (hash.startsWith('#/facilitatore') ? 'facilitatore' : 'compila');

function show(route: Route): void {
  // Ogni cambio di sezione rimonta la vista su un contenitore nuovo (nessun ascoltatore duplicato)
  const old = byId('app');
  const fresh = old.cloneNode(false) as HTMLElement;
  old.replaceWith(fresh);
  if (route === 'facilitatore') mountFacilitator(fresh);
  else mountParticipant(fresh);
  document.querySelectorAll<HTMLAnchorElement>('[data-route]').forEach((a) => a.classList.toggle('active', a.dataset.route === route));
  window.scrollTo({ top: 0 });
}

window.addEventListener('hashchange', () => show(routeOf(location.hash)));
show(routeOf(location.hash));
