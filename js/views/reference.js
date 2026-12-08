/**
 * Vista: Referencia Rápida de Reglas D&D 5e (Versión 2024)
 * Chuleta clara y buscable para consultar sin detener el ritmo en la mesa.
 */
import {
  ACTIONS_2024,
  CONDITIONS_2024,
  ORIGIN_FEATS_2024,
  QUICK_RULES_2024,
  WEAPON_MASTERIES_2024
} from '../rules2024.js';
import { escapeHtml } from '../utils.js';

let activeRefTab = 'quick';
let searchTerm = '';

export function renderReferenceView(container) {
  const q = searchTerm.trim().toLowerCase();
  const match = (text) => !q || text.toLowerCase().includes(q);

  container.innerHTML = `
    <div class="section-header">
      <div>
        <h1>Referencia Rápida D&D 2024</h1>
        <p class="section-subtitle">Consulta al instante acciones, maestrías de armas, condiciones y novedades clave de la edición 2024.</p>
      </div>
      <div class="section-actions" style="min-width:265px;">
        <input type="search" class="input input-sm" id="ref-search" value="${escapeHtml(searchTerm)}" placeholder="Buscar regla, estado o maestría…">
      </div>
    </div>

    <div class="sheet-tabs mb-2">
      <button class="sheet-tab ${activeRefTab === 'quick' ? 'active' : ''}" data-ref-tab="quick">Esenciales 2024</button>
      <button class="sheet-tab ${activeRefTab === 'actions' ? 'active' : ''}" data-ref-tab="actions">Acciones en Combate</button>
      <button class="sheet-tab ${activeRefTab === 'masteries' ? 'active' : ''}" data-ref-tab="masteries">Maestrías de Armas</button>
      <button class="sheet-tab ${activeRefTab === 'conditions' ? 'active' : ''}" data-ref-tab="conditions">Condiciones</button>
      <button class="sheet-tab ${activeRefTab === 'feats' ? 'active' : ''}" data-ref-tab="feats">Dotes de Origen</button>
    </div>

    <div class="ref-grid">
      ${renderRefCards(activeRefTab, match)}
    </div>
  `;

  container.querySelector('#ref-search')?.addEventListener('input', (e) => {
    searchTerm = e.target.value;
    const grid = container.querySelector('.ref-grid');
    const query = searchTerm.trim().toLowerCase();
    grid.innerHTML = renderRefCards(activeRefTab, (t) => !query || t.toLowerCase().includes(query));
  });

  container.querySelectorAll('[data-ref-tab]').forEach(btn => {
    btn.addEventListener('click', () => {
      activeRefTab = btn.dataset.refTab;
      renderReferenceView(container);
    });
  });
}

function renderRefCards(tab, match) {
  let items = [];

  if (tab === 'quick') {
    items = QUICK_RULES_2024.map(x => ({ title: x.title, meta: '', desc: x.desc }));
  } else if (tab === 'actions') {
    items = ACTIONS_2024.map(x => ({ title: x.name, meta: 'Acción', desc: x.desc }));
  } else if (tab === 'masteries') {
    items = WEAPON_MASTERIES_2024.map(x => ({ title: x.name, meta: x.weapons, desc: x.desc }));
  } else if (tab === 'conditions') {
    items = CONDITIONS_2024.map(x => ({ title: x.name, meta: 'Estado 2024', desc: x.desc }));
  } else if (tab === 'feats') {
    items = ORIGIN_FEATS_2024.map(x => ({ title: x.name, meta: 'Dote de Origen', desc: x.desc }));
  }

  const filtered = items.filter(it => match(`${it.title} ${it.meta} ${it.desc}`));

  if (filtered.length === 0) {
    return `<p class="small muted">No se encontraron resultados para esa búsqueda.</p>`;
  }

  return filtered.map(it => `
    <article class="ref-card">
      <div class="flex-between mb-1">
        <h4>${escapeHtml(it.title)}</h4>
        ${it.meta ? `<span class="tag">${escapeHtml(it.meta)}</span>` : ''}
      </div>
      <p>${escapeHtml(it.desc)}</p>
    </article>
  `).join('');
}
