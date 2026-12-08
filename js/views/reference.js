/**
 * Vista: Referencia Rápida de Reglas D&D 5e (Versión 2024)
 * Chuleta clara y buscable para consultar sin detener el ritmo en la mesa.
 */
import {
  ABILITY_MAP,
  ACTIONS_2024,
  CONDITIONS_2024,
  QUICK_RULES_2024,
  WEAPON_MASTERIES_2024
} from '../rules2024.js';
import { FEATS_2024, FEAT_CATEGORIES } from '../feats2024.js';
import { escapeHtml } from '../utils.js';

let activeRefTab = 'quick';
let featCatFilter = 'all';
let searchTerm = '';

export function renderReferenceView(container) {
  const q = searchTerm.trim().toLowerCase();
  const match = (text) => !q || text.toLowerCase().includes(q);

  container.innerHTML = `
    <div class="section-header">
      <div>
        <h1>Referencia Rápida D&amp;D 2024</h1>
        <p class="section-subtitle">Consulta al instante acciones, maestrías de armas, condiciones y todas las dotes de la edición 2024.</p>
      </div>
      <div class="section-actions" style="min-width:265px;">
        <input type="search" class="input input-sm" id="ref-search" value="${escapeHtml(searchTerm)}" placeholder="Buscar regla, dote o maestría…">
      </div>
    </div>

    <div class="sheet-tabs mb-2">
      <button class="sheet-tab ${activeRefTab === 'quick' ? 'active' : ''}" data-ref-tab="quick">Esenciales 2024</button>
      <button class="sheet-tab ${activeRefTab === 'actions' ? 'active' : ''}" data-ref-tab="actions">Acciones en Combate</button>
      <button class="sheet-tab ${activeRefTab === 'masteries' ? 'active' : ''}" data-ref-tab="masteries">Maestrías de Armas</button>
      <button class="sheet-tab ${activeRefTab === 'conditions' ? 'active' : ''}" data-ref-tab="conditions">Condiciones</button>
      <button class="sheet-tab ${activeRefTab === 'feats' ? 'active' : ''}" data-ref-tab="feats">Dotes 2024 (${FEATS_2024.length})</button>
    </div>

    ${activeRefTab === 'feats' ? `
      <div class="flex-between mb-2" style="flex-wrap:wrap;gap:0.5rem;">
        <div class="flex-row" style="gap:0.35rem;">
          ${[
            ['all', 'Todas'],
            ['origen', 'Origen (Nv. 1)'],
            ['estilo', 'Estilo de Combate'],
            ['general', 'Generales (Nv. 4+)'],
            ['epica', 'Épicas (Nv. 19)']
          ].map(([k, lbl]) => `
            <button class="btn btn-xs ${featCatFilter === k ? 'btn-primary' : 'btn-secondary'}" data-ref-featcat="${k}">${lbl}</button>
          `).join('')}
        </div>
        <span class="small muted">En D&amp;D 2024 se elige Dote o +2 Característica en los niveles 4, 8, 12, 16 y 19 (Guerrero también en 6 y 14; Pícaro en 10).</span>
      </div>
    ` : ''}

    <div class="${activeRefTab === 'feats' ? 'feats-grid' : 'ref-grid'}" id="ref-results">
      ${activeRefTab === 'feats' ? renderFeatCards(match) : renderRefCards(activeRefTab, match)}
    </div>
  `;

  container.querySelector('#ref-search')?.addEventListener('input', (e) => {
    searchTerm = e.target.value;
    const grid = container.querySelector('#ref-results');
    const query = searchTerm.trim().toLowerCase();
    const m = (t) => !query || t.toLowerCase().includes(query);
    grid.innerHTML = activeRefTab === 'feats' ? renderFeatCards(m) : renderRefCards(activeRefTab, m);
  });

  container.querySelectorAll('[data-ref-tab]').forEach(btn => {
    btn.addEventListener('click', () => {
      activeRefTab = btn.dataset.refTab;
      renderReferenceView(container);
    });
  });

  container.querySelectorAll('[data-ref-featcat]').forEach(btn => {
    btn.addEventListener('click', () => {
      featCatFilter = btn.dataset.refFeatcat;
      renderReferenceView(container);
    });
  });
}

function renderFeatCards(match) {
  const list = FEATS_2024.filter(f => {
    if (featCatFilter !== 'all' && f.category !== featCatFilter) return false;
    return match(`${f.name} ${f.prereq} ${f.summary} ${f.bullets.join(' ')}`);
  });

  if (list.length === 0) {
    return `<p class="small muted">No se encontraron dotes para esa búsqueda.</p>`;
  }

  return list.map(f => {
    const cat = FEAT_CATEGORIES[f.category];
    const abText = f.abilityOptions.length
      ? `+1 a ${f.abilityOptions.map(k => ABILITY_MAP[k].abbr).join('/')}`
      : '';
    return `
      <article class="feat-card">
        <div>
          <div class="flex-between mb-1" style="gap:0.4rem;">
            <h4>${escapeHtml(f.name)}</h4>
            <span class="tag ${cat.badgeClass}">${cat.label}</span>
          </div>
          <p class="small muted mb-1"><strong>Req.:</strong> ${escapeHtml(f.prereq)}${abText ? ` · <strong style="color:var(--accent-hp);">${abText}</strong>` : ''}</p>
          <p class="small mb-1" style="color:var(--ink-secondary);">${escapeHtml(f.summary)}</p>
          <ul class="feat-bullets">
            ${f.bullets.map(b => `<li>${escapeHtml(b)}</li>`).join('')}
          </ul>
        </div>
      </article>
    `;
  }).join('');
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
