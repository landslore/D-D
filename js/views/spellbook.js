/**
 * Módulo del Grimorio y Gestión de Conjuros D&D 5e (2024)
 * Permite elegir conjuros diarios (preparados y trucos), lanzar conjuros gastando
 * automáticamente espacios, lanzar rituales gratis, controlar Concentración y ver historial del día.
 */
import {
  SPELLS_2024,
  SPELL_MAP,
  STARTER_SPELLS_BY_CLASS,
  getRecommendedSpellLimits
} from '../spells2024.js';
import {
  addActiveEffectToCampaign,
  dropHeroConcentration,
  escapeHtml,
  formatMod,
  uid
} from '../utils.js';

let spellSubMode = 'today'; // 'today' | 'catalog'
let catalogSearch = '';
let catalogLevel = 'all'; // 'all' | '0' | '1' | '2' | '3' | '4+'
let catalogOnlyMyClass = true;

export function resetSpellbookViewState(classId) {
  spellSubMode = 'today';
  catalogSearch = '';
  catalogLevel = 'all';
  catalogOnlyMyClass = Boolean(STARTER_SPELLS_BY_CLASS[classId]);
}

function getAllSpellsForChar(char) {
  const custom = Array.isArray(char.customSpells) ? char.customSpells : [];
  const map = { ...SPELL_MAP };
  custom.forEach(s => { map[s.id] = s; });
  return { list: [...SPELLS_2024, ...custom], map };
}

function getAvailableSlotLevels(char, minLevel) {
  const entries = Object.entries(char.spellSlots || {})
    .map(([lv, slot]) => ({ level: Number(lv), ...slot, avail: Math.max(0, (slot.max || 0) - (slot.used || 0)) }))
    .filter(x => x.level >= minLevel && x.avail > 0)
    .sort((a, b) => a.level - b.level);
  return entries;
}

function countCastToday(char, spellId) {
  return (char.castLog || []).filter(entry => entry.spellId === spellId).length;
}

export function renderSpellbookTab(char, cls, spellStats) {
  const { list: allSpells, map: spellMap } = getAllSpellsForChar(char);
  const limits = getRecommendedSpellLimits(char.classId, char.level);
  const cantripIds = Array.isArray(char.cantrips) ? char.cantrips : [];
  const preparedIds = Array.isArray(char.preparedSpells) ? char.preparedSpells : [];
  const slotEntries = Object.entries(char.spellSlots || {}).sort((a, b) => Number(a[0]) - Number(b[0]));

  const myCantrips = cantripIds.map(id => spellMap[id]).filter(Boolean);
  const myPrepared = preparedIds
    .map(id => spellMap[id])
    .filter(Boolean)
    .sort((a, b) => a.level - b.level || a.name.localeCompare(b.name));

  const castLog = Array.isArray(char.castLog) ? char.castLog : [];

  return `
    <div class="card-subtle mb-2">
      <div class="flex-between" style="flex-wrap:wrap;gap:0.65rem;">
        <div class="flex-row" style="gap:0.45rem;">
          ${spellStats
            ? `<span class="tag tag-ally">CD Salvación ${spellStats.dc}</span>
               <span class="tag tag-ally">Ataque Conjuro ${formatMod(spellStats.attackBonus)}</span>`
            : `<span class="tag">Sin característica mágica principal</span>`
          }
          <span class="tag">Trucos: ${myCantrips.length}${limits.cantrips ? ` / ${limits.cantrips}` : ''}</span>
          <span class="tag tag-gold">Preparados hoy: ${myPrepared.length}${limits.prepared ? ` / ${limits.prepared}` : ''}</span>
        </div>

        <div class="flex-row" style="gap:0.35rem;">
          <button class="btn btn-sm ${spellSubMode === 'today' ? 'btn-primary' : 'btn-secondary'}" data-spell-mode="today">✨ Mis Conjuros del Día</button>
          <button class="btn btn-sm ${spellSubMode === 'catalog' ? 'btn-primary' : 'btn-secondary'}" data-spell-mode="catalog">📖 Elegir Conjuros (${allSpells.length})</button>
        </div>
      </div>

      ${char.concentratingSpell ? `
        <div class="spell-conc-banner mt-1">
          <span>◎ <strong>Concentrando en:</strong> ${escapeHtml(char.concentratingSpell)} <span class="small muted">(Si recibes daño: Salvación CON CD 10 o mitad del daño)</span></span>
          <button class="btn btn-ghost btn-xs" id="btn-drop-conc">Soltar</button>
        </div>
      ` : ''}

      ${slotEntries.length > 0 ? `
        <div class="spell-slots-bar mt-2">
          ${slotEntries.map(([lv, slot]) => {
            const avail = Math.max(0, (slot.max || 0) - (slot.used || 0));
            return `
              <div class="spell-slot-group">
                <span class="small"><strong>${slot.isPact ? `Pacto Nv.${lv}` : `Nv. ${lv}`}</strong> <span class="muted">(${avail}/${slot.max})</span></span>
                <div class="pips-row">
                  ${Array.from({ length: slot.max }).map((_, i) => `
                    <button class="pip ${i >= avail ? 'used' : ''}" data-sb-slot-lv="${lv}" data-sb-slot-idx="${i}" title="Pulsa para gastar o recuperar espacio">${i < avail ? '✦' : ''}</button>
                  `).join('')}
                </div>
              </div>
            `;
          }).join('')}
        </div>
      ` : ''}

      <details class="mt-1">
        <summary class="small muted" style="cursor:pointer;">⚙ Ajustar espacios de conjuro máximos</summary>
        <div class="flex-row mt-1" style="gap:0.75rem;">
          ${[1, 2, 3, 4, 5].map(lv => {
            const maxVal = char.spellSlots?.[lv]?.max || 0;
            return `
              <label class="small flex-row" style="gap:0.3rem;">
                <span>Nv.${lv}:</span>
                <input type="number" min="0" max="6" class="input input-sm input-number-center" style="width:48px;" data-sb-slot-max="${lv}" value="${maxVal}">
              </label>
            `;
          }).join('')}
        </div>
      </details>
    </div>

    ${spellSubMode === 'today'
      ? renderTodaySpellsMode(char, cls, myCantrips, myPrepared, castLog)
      : renderCatalogSpellsMode(char, cls, allSpells, cantripIds, preparedIds)
    }
  `;
}

function renderTodaySpellsMode(char, cls, myCantrips, myPrepared, castLog) {
  const hasAny = myCantrips.length > 0 || myPrepared.length > 0;
  const hasPreset = Boolean(STARTER_SPELLS_BY_CLASS[char.classId]);

  if (!hasAny) {
    return `
      <div class="empty-state" style="padding:2rem 1.25rem;">
        <h3>Aún no has elegido conjuros para ${escapeHtml(char.name)}</h3>
        <p>Elige tus trucos y conjuros preparados del día en el Grimorio para poder lanzarlos con un toque y llevar el control de espacios y concentración.</p>
        <div class="flex-row" style="justify-content:center;">
          <button class="btn btn-primary btn-sm" data-spell-mode="catalog">📖 Abrir Grimorio y Elegir</button>
          ${hasPreset ? `<button class="btn btn-secondary btn-sm" id="btn-load-starter-spells">✨ Preparar recomendados de ${escapeHtml(cls?.name || '')}</button>` : ''}
        </div>
      </div>
    `;
  }

  return `
    ${myCantrips.length > 0 ? `
      <div class="mb-2">
        <h3 class="mb-1">Trucos (Nivel 0 — a voluntad, no gastan espacio)</h3>
        <div class="spell-cards-grid">
          ${myCantrips.map(sp => `
            <div class="spell-card">
              <div class="flex-between mb-1">
                <strong>${escapeHtml(sp.name)}</strong>
                <div class="flex-row" style="gap:0.25rem;">
                  <span class="tag">${escapeHtml(sp.castingTime)}</span>
                  ${sp.concentration ? `<span class="tag tag-gold">Conc.</span>` : ''}
                </div>
              </div>
              <p class="small muted mb-1">${escapeHtml(sp.range)} · ${escapeHtml(sp.duration || 'Instantáneo')} · ${escapeHtml(sp.school)}</p>
              <p class="small spell-summary">${escapeHtml(sp.summary)}</p>
              <div class="flex-between mt-1" style="padding-top:0.45rem;border-top:1px solid var(--border-subtle);">
                <button class="btn btn-secondary btn-xs" data-cast-cantrip="${sp.id}">✨ Lanzar truco</button>
                <button class="btn btn-ghost btn-xs" data-toggle-cantrip="${sp.id}" title="Quitar truco">Quitar</button>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    ` : ''}

    <div class="mb-2">
      <div class="flex-between mb-1">
        <h3>Conjuros Preparados del Día (Nivel 1+)</h3>
        <button class="btn btn-ghost btn-xs" data-spell-mode="catalog">+ Cambiar preparación diaria</button>
      </div>

      ${myPrepared.length === 0 ? `<p class="small muted">No tienes conjuros de nivel 1+ preparados hoy. Pulsa "Elegir Conjuros" para preparar tu lista del día.</p>` : `
        <div class="spell-cards-grid">
          ${myPrepared.map(sp => {
            const availSlots = getAvailableSlotLevels(char, sp.level);
            const castCount = countCastToday(char, sp.id);
            const baseSlot = availSlots[0];
            const upcastSlots = availSlots.slice(1, 3);
            return `
              <div class="spell-card ${castCount > 0 ? 'was-cast' : ''}">
                <div class="flex-between mb-1">
                  <strong>${escapeHtml(sp.name)}</strong>
                  <div class="flex-row" style="gap:0.25rem;">
                    <span class="tag tag-ally">Nv. ${sp.level}</span>
                    ${sp.concentration ? `<span class="tag tag-gold">Conc.</span>` : ''}
                    ${sp.ritual ? `<span class="tag tag-hero">Ritual</span>` : ''}
                  </div>
                </div>
                <div class="flex-between small muted mb-1">
                  <span>${escapeHtml(sp.castingTime)} · ${escapeHtml(sp.range)} · <strong>${escapeHtml(sp.duration || 'Instantáneo')}</strong></span>
                  ${castCount > 0 ? `<strong style="color:var(--accent-magic);">Lanzado hoy ×${castCount}</strong>` : ''}
                </div>
                <p class="small spell-summary">${escapeHtml(sp.summary)}</p>

                <div class="flex-between mt-1" style="padding-top:0.5rem;border-top:1px solid var(--border-subtle);flex-wrap:wrap;gap:0.35rem;">
                  <div class="flex-row" style="gap:0.3rem;">
                    ${baseSlot
                      ? `<button class="btn btn-primary btn-xs" data-cast-spell="${sp.id}" data-cast-lv="${baseSlot.level}">✨ Lanzar (Nv.${baseSlot.level})</button>`
                      : `<button class="btn btn-secondary btn-xs" disabled title="Recupera espacios en un descanso">Sin espacios</button>`
                    }
                    ${upcastSlots.map(u => `
                      <button class="btn btn-secondary btn-xs" data-cast-spell="${sp.id}" data-cast-lv="${u.level}" title="Lanzar con espacio superior de nivel ${u.level}">Nv.${u.level}</button>
                    `).join('')}
                    ${sp.ritual
                      ? `<button class="btn btn-secondary btn-xs" data-cast-ritual="${sp.id}" title="Lanzar como ritual (+10 min) sin gastar espacio">🕯 Ritual</button>`
                      : ''
                    }
                  </div>
                  <button class="btn btn-ghost btn-xs" data-toggle-prepared="${sp.id}" title="Quitar de preparados hoy">Quitar</button>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      `}
    </div>

    ${castLog.length > 0 ? `
      <div class="card-subtle">
        <div class="flex-between mb-1">
          <strong class="small">Conjuros lanzados desde el último descanso (${castLog.length})</strong>
          <button class="btn btn-ghost btn-xs" id="btn-undo-cast">↩ Deshacer último</button>
        </div>
        <div class="flex-row" style="gap:0.35rem;">
          ${castLog.slice(-10).reverse().map(entry => `
            <span class="tag">${escapeHtml(entry.name)}${entry.slotLevel === 'ritual' ? ' (Ritual)' : entry.slotLevel > 0 ? ` (Nv.${entry.slotLevel})` : ' (Truco)'}</span>
          `).join('')}
        </div>
      </div>
    ` : ''}
  `;
}

function renderCatalogSpellsMode(char, cls, allSpells, cantripIds, preparedIds) {
  const q = catalogSearch.trim().toLowerCase();
  const hasPreset = Boolean(STARTER_SPELLS_BY_CLASS[char.classId]);

  const filtered = allSpells.filter(sp => {
    if (catalogOnlyMyClass && cls && STARTER_SPELLS_BY_CLASS[char.classId]) {
      const isCustom = !SPELL_MAP[sp.id];
      if (!isCustom && !(sp.classes || []).includes(char.classId)) return false;
    }
    if (catalogLevel === '0' && sp.level !== 0) return false;
    if (catalogLevel === '1' && sp.level !== 1) return false;
    if (catalogLevel === '2' && sp.level !== 2) return false;
    if (catalogLevel === '3' && sp.level !== 3) return false;
    if (catalogLevel === '4+' && sp.level < 4) return false;
    if (q && !`${sp.name} ${sp.summary} ${sp.school}`.toLowerCase().includes(q)) return false;
    return true;
  }).sort((a, b) => a.level - b.level || a.name.localeCompare(b.name));

  return `
    <div class="card-subtle mb-2">
      <div class="flex-between mb-1" style="flex-wrap:wrap;gap:0.5rem;">
        <input type="search" class="input input-sm" id="sb-search" style="max-width:260px;" value="${escapeHtml(catalogSearch)}" placeholder="Buscar conjuro o efecto…">
        <div class="flex-row" style="gap:0.45rem;">
          ${hasPreset ? `
            <label class="small flex-row" style="cursor:pointer;gap:0.3rem;">
              <input type="checkbox" id="sb-only-class" ${catalogOnlyMyClass ? 'checked' : ''}>
              <span>Solo lista de ${escapeHtml(cls?.name || 'mi clase')}</span>
            </label>
            <button class="btn btn-secondary btn-xs" id="btn-load-starter-spells">✨ Preparar recomendados</button>
          ` : ''}
        </div>
      </div>

      <div class="flex-row" style="gap:0.3rem;">
        ${[
          ['all', 'Todos'],
          ['0', 'Trucos (0)'],
          ['1', 'Nivel 1'],
          ['2', 'Nivel 2'],
          ['3', 'Nivel 3'],
          ['4+', 'Nivel 4–5']
        ].map(([k, lbl]) => `
          <button class="btn btn-xs ${catalogLevel === k ? 'btn-primary' : 'btn-secondary'}" data-sb-lv-filter="${k}">${lbl}</button>
        `).join('')}
      </div>
    </div>

    <div class="spell-catalog-list mb-2">
      ${filtered.length === 0 ? `<p class="small muted">No hay conjuros que coincidan con ese filtro. Prueba desmarcando "Solo mi clase" o añade un conjuro personalizado abajo.</p>` : filtered.map(sp => {
        const isPicked = sp.level === 0 ? cantripIds.includes(sp.id) : preparedIds.includes(sp.id);
        return `
          <div class="spell-catalog-row ${isPicked ? 'is-picked' : ''}">
            <div style="flex:1;min-width:0;">
              <div class="flex-row" style="gap:0.35rem;">
                <strong class="small">${escapeHtml(sp.name)}</strong>
                <span class="tag ${sp.level === 0 ? '' : 'tag-ally'}">${sp.level === 0 ? 'Truco' : `Nv. ${sp.level}`}</span>
                <span class="small muted">${escapeHtml(sp.castingTime)} · ${escapeHtml(sp.range)}</span>
                ${sp.concentration ? `<span class="tag tag-gold">Conc.</span>` : ''}
                ${sp.ritual ? `<span class="tag tag-hero">Ritual</span>` : ''}
              </div>
              <p class="small muted mt-1">${escapeHtml(sp.summary)}</p>
            </div>
            <button class="btn btn-xs ${isPicked ? 'btn-success' : 'btn-secondary'}" ${sp.level === 0 ? `data-toggle-cantrip="${sp.id}"` : `data-toggle-prepared="${sp.id}"`}>
              ${isPicked ? (sp.level === 0 ? '✓ Conocido' : '✓ Preparado') : (sp.level === 0 ? '+ Aprender' : '+ Preparar')}
            </button>
          </div>
        `;
      }).join('')}
    </div>

    <details class="card-subtle">
      <summary class="small" style="cursor:pointer;font-weight:700;">+ Añadir un conjuro personalizado (si no está en el catálogo)</summary>
      <form id="custom-spell-form" class="field-grid mt-1">
        <div class="field">
          <label>Nombre del conjuro *</label>
          <input class="input input-sm" id="cs-name" required placeholder="Ej. Nube de Dagas">
        </div>
        <div class="field">
          <label>Nivel (0 = Truco)</label>
          <select class="select input-sm" id="cs-level">
            <option value="0">Truco (0)</option>
            <option value="1" selected>Nivel 1</option>
            <option value="2">Nivel 2</option>
            <option value="3">Nivel 3</option>
            <option value="4">Nivel 4</option>
            <option value="5">Nivel 5</option>
          </select>
        </div>
        <div class="field">
          <label>Tiempo</label>
          <input class="input input-sm" id="cs-time" value="1 Acción">
        </div>
        <div class="field">
          <label>Alcance</label>
          <input class="input input-sm" id="cs-range" value="60 pies">
        </div>
        <div class="field" style="grid-column:1/-1;">
          <label>Efecto resumido</label>
          <input class="input input-sm" id="cs-summary" placeholder="Daño, salvación o efecto principal..." required>
        </div>
        <div class="flex-row" style="grid-column:1/-1;justify-content:space-between;">
          <div class="flex-row">
            <label class="small flex-row" style="cursor:pointer;"><input type="checkbox" id="cs-conc"> Concentración</label>
            <label class="small flex-row" style="cursor:pointer;"><input type="checkbox" id="cs-ritual"> Ritual</label>
          </div>
          <button class="btn btn-primary btn-sm" type="submit">Guardar y preparar</button>
        </div>
      </form>
    </details>
  `;
}

export function bindSpellbookEvents(modalEl, heroId, updateHero, rerender, ctx) {
  // Cambiar entre "Mis conjuros del día" y "Catálogo"
  modalEl.querySelectorAll('[data-spell-mode]').forEach(btn => {
    btn.addEventListener('click', () => {
      spellSubMode = btn.dataset.spellMode;
      rerender();
    });
  });

  // Soltar concentración
  modalEl.querySelector('#btn-drop-conc')?.addEventListener('click', () => {
    updateHero((h, c) => {
      dropHeroConcentration(c, h.id);
    }, true);
    ctx.showToast('Concentración finalizada.');
  });

  // Pips interactivos de espacios de conjuro
  modalEl.querySelectorAll('[data-sb-slot-lv]').forEach(pip => {
    pip.addEventListener('click', () => {
      const lv = pip.dataset.sbSlotLv;
      const idx = Number(pip.dataset.sbSlotIdx);
      updateHero(h => {
        const slot = h.spellSlots?.[lv];
        if (!slot) return;
        const avail = slot.max - slot.used;
        if (idx < avail) slot.used = Math.min(slot.max, slot.used + 1);
        else slot.used = Math.max(0, slot.used - 1);
      }, true);
    });
  });

  // Editar máximo de espacios
  modalEl.querySelectorAll('[data-sb-slot-max]').forEach(inp => {
    inp.addEventListener('change', () => {
      const lv = inp.dataset.sbSlotMax;
      const val = Math.max(0, Math.min(6, parseInt(inp.value, 10) || 0));
      updateHero(h => {
        h.spellSlots = h.spellSlots || {};
        if (val === 0) {
          delete h.spellSlots[lv];
        } else {
          const prevUsed = h.spellSlots[lv]?.used || 0;
          h.spellSlots[lv] = {
            ...(h.spellSlots[lv] || {}),
            max: val,
            used: Math.min(prevUsed, val)
          };
        }
      }, true);
    });
  });

  // Cargar recomendados de clase
  modalEl.querySelector('#btn-load-starter-spells')?.addEventListener('click', () => {
    updateHero(h => {
      const preset = STARTER_SPELLS_BY_CLASS[h.classId];
      if (!preset) return;
      h.cantrips = Array.from(new Set([...(h.cantrips || []), ...preset.cantrips]));
      h.preparedSpells = Array.from(new Set([...(h.preparedSpells || []), ...preset.prepared]));
    }, true);
    ctx.showToast('Conjuros recomendados añadidos a tu lista del día.');
  });

  // Toggle truco (nivel 0)
  modalEl.querySelectorAll('[data-toggle-cantrip]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.toggleCantrip;
      updateHero(h => {
        h.cantrips = Array.isArray(h.cantrips) ? h.cantrips : [];
        if (h.cantrips.includes(id)) h.cantrips = h.cantrips.filter(x => x !== id);
        else h.cantrips.push(id);
      }, true);
    });
  });

  // Toggle conjuro preparado (nivel 1+)
  modalEl.querySelectorAll('[data-toggle-prepared]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.togglePrepared;
      updateHero(h => {
        h.preparedSpells = Array.isArray(h.preparedSpells) ? h.preparedSpells : [];
        if (h.preparedSpells.includes(id)) h.preparedSpells = h.preparedSpells.filter(x => x !== id);
        else h.preparedSpells.push(id);
      }, true);
    });
  });

  // Lanzar truco
  modalEl.querySelectorAll('[data-cast-cantrip]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.castCantrip;
      let toastMsg = '';
      updateHero((h, c) => {
        const { map } = getAllSpellsForChar(h);
        const sp = map[id];
        if (!sp) return;
        h.castLog = Array.isArray(h.castLog) ? h.castLog : [];
        h.castLog.push({ spellId: sp.id, name: sp.name, slotLevel: 0, time: Date.now() });
        if (sp.durationRounds > 0) {
          addActiveEffectToCampaign(c, {
            name: sp.name,
            casterId: h.id,
            casterName: h.name,
            remainingRounds: sp.durationRounds,
            totalRounds: sp.durationRounds,
            concentration: sp.concentration,
            note: sp.summary
          });
        }
        if (sp.concentration) {
          h.concentratingSpell = sp.name;
          h.conditions = h.conditions || [];
          if (!h.conditions.includes('concentrando')) h.conditions.push('concentrando');
          const cmb = (c.combat?.combatants || []).find(x => x.characterId === h.id);
          if (cmb && !(cmb.conditions || []).includes('concentrando')) {
            cmb.conditions = [...(cmb.conditions || []), 'concentrando'];
          }
          toastMsg = `${h.name} lanza ${sp.name} (${sp.duration || 'Conc.'}). Concentración activa.`;
        } else {
          toastMsg = `${h.name} lanza el truco ${sp.name}${sp.durationRounds > 0 ? ` (${sp.duration})` : ''}.`;
        }
      }, true);
      if (toastMsg) ctx.showToast(toastMsg);
    });
  });

  // Lanzar conjuro gastando espacio
  modalEl.querySelectorAll('[data-cast-spell]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.castSpell;
      const lv = Number(btn.dataset.castLv);
      let toastMsg = '';
      updateHero((h, c) => {
        const { map } = getAllSpellsForChar(h);
        const sp = map[id];
        const slot = h.spellSlots?.[lv];
        if (!sp || !slot || slot.used >= slot.max) return;
        slot.used += 1;
        h.castLog = Array.isArray(h.castLog) ? h.castLog : [];
        h.castLog.push({ spellId: sp.id, name: sp.name, slotLevel: lv, time: Date.now() });

        let endedPrev = [];
        if (sp.durationRounds > 0) {
          endedPrev = addActiveEffectToCampaign(c, {
            name: sp.name,
            casterId: h.id,
            casterName: h.name,
            remainingRounds: sp.durationRounds,
            totalRounds: sp.durationRounds,
            concentration: sp.concentration,
            note: sp.summary
          });
        }

        const rem = slot.max - slot.used;
        if (sp.concentration) {
          const prev = endedPrev.length ? ` (termina ${endedPrev.join(', ')})` : '';
          h.concentratingSpell = sp.name;
          h.conditions = h.conditions || [];
          if (!h.conditions.includes('concentrando')) h.conditions.push('concentrando');
          const cmb = (c.combat?.combatants || []).find(x => x.characterId === h.id);
          if (cmb && !(cmb.conditions || []).includes('concentrando')) {
            cmb.conditions = [...(cmb.conditions || []), 'concentrando'];
          }
          toastMsg = `${h.name} lanza ${sp.name} (Nv.${lv}, ${sp.duration || 'Conc.'}). Quedan ${rem}/${slot.max}${prev}.`;
        } else {
          toastMsg = `${h.name} lanza ${sp.name} (Nv.${lv}${sp.durationRounds > 0 ? `, ${sp.duration}` : ''}). Quedan ${rem}/${slot.max} espacios.`;
        }
      }, true);
      if (toastMsg) ctx.showToast(toastMsg);
    });
  });

  // Lanzar como Ritual (sin gastar espacio)
  modalEl.querySelectorAll('[data-cast-ritual]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.castRitual;
      let toastMsg = '';
      updateHero((h, c) => {
        const { map } = getAllSpellsForChar(h);
        const sp = map[id];
        if (!sp) return;
        h.castLog = Array.isArray(h.castLog) ? h.castLog : [];
        h.castLog.push({ spellId: sp.id, name: sp.name, slotLevel: 'ritual', time: Date.now() });
        if (sp.durationRounds > 0) {
          addActiveEffectToCampaign(c, {
            name: sp.name,
            casterId: h.id,
            casterName: h.name,
            remainingRounds: sp.durationRounds,
            totalRounds: sp.durationRounds,
            concentration: sp.concentration,
            note: sp.summary
          });
        }
        if (sp.concentration) {
          h.concentratingSpell = sp.name;
          h.conditions = h.conditions || [];
          if (!h.conditions.includes('concentrando')) h.conditions.push('concentrando');
          const cmb = (c.combat?.combatants || []).find(x => x.characterId === h.id);
          if (cmb && !(cmb.conditions || []).includes('concentrando')) {
            cmb.conditions = [...(cmb.conditions || []), 'concentrando'];
          }
        }
        toastMsg = `${h.name} lanza ${sp.name} como Ritual (${sp.duration || 'sin gastar espacio'}).`;
      }, true);
      if (toastMsg) ctx.showToast(toastMsg);
    });
  });

  // Deshacer último lanzamiento
  modalEl.querySelector('#btn-undo-cast')?.addEventListener('click', () => {
    updateHero(h => {
      if (!Array.isArray(h.castLog) || h.castLog.length === 0) return;
      const last = h.castLog.pop();
      if (typeof last.slotLevel === 'number' && last.slotLevel > 0 && h.spellSlots?.[last.slotLevel]) {
        h.spellSlots[last.slotLevel].used = Math.max(0, h.spellSlots[last.slotLevel].used - 1);
      }
      if (h.concentratingSpell === last.name) {
        h.concentratingSpell = null;
        h.conditions = (h.conditions || []).filter(x => x !== 'concentrando');
      }
    }, true);
    ctx.showToast('Último lanzamiento deshecho y espacio restaurado.');
  });

  // Filtros del catálogo
  modalEl.querySelector('#sb-search')?.addEventListener('input', (e) => {
    catalogSearch = e.target.value;
    rerender();
    const inp = document.getElementById('sb-search');
    if (inp) {
      inp.focus();
      inp.setSelectionRange(inp.value.length, inp.value.length);
    }
  });

  modalEl.querySelector('#sb-only-class')?.addEventListener('change', (e) => {
    catalogOnlyMyClass = e.target.checked;
    rerender();
  });

  modalEl.querySelectorAll('[data-sb-lv-filter]').forEach(btn => {
    btn.addEventListener('click', () => {
      catalogLevel = btn.dataset.sbLvFilter;
      rerender();
    });
  });

  // Conjuro personalizado
  modalEl.querySelector('#custom-spell-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = modalEl.querySelector('#cs-name').value.trim();
    const summary = modalEl.querySelector('#cs-summary').value.trim();
    if (!name || !summary) return;
    const level = parseInt(modalEl.querySelector('#cs-level').value, 10) || 0;
    const newSp = {
      id: uid('sp'),
      name,
      level,
      school: 'Personalizado',
      castingTime: modalEl.querySelector('#cs-time').value.trim() || '1 Acción',
      range: modalEl.querySelector('#cs-range').value.trim() || '60 pies',
      concentration: modalEl.querySelector('#cs-conc').checked,
      ritual: modalEl.querySelector('#cs-ritual').checked,
      classes: [],
      summary
    };
    updateHero(h => {
      h.customSpells = Array.isArray(h.customSpells) ? h.customSpells : [];
      h.customSpells.push(newSp);
      if (level === 0) {
        h.cantrips = Array.isArray(h.cantrips) ? h.cantrips : [];
        h.cantrips.push(newSp.id);
      } else {
        h.preparedSpells = Array.isArray(h.preparedSpells) ? h.preparedSpells : [];
        h.preparedSpells.push(newSp.id);
      }
    }, true);
    spellSubMode = 'today';
    rerender();
    ctx.showToast(`Conjuro "${name}" añadido y preparado.`);
  });
}
