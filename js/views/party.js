/**
 * Vista: Mesa de Juego — Grupo de Aventureros + Hoja Completa de Personaje (D&D 2024)
 */
import { store } from '../store.js';
import {
  ABILITIES,
  AVATAR_COLORS,
  BACKGROUND_MAP,
  CLASS_MAP,
  CONDITIONS_2024,
  ORIGIN_FEAT_MAP,
  SKILLS,
  SPECIES_MAP,
  WEAPON_MASTERIES_2024,
  getResourceHelp
} from '../rules2024.js';
import {
  bindSpellbookEvents,
  renderSpellbookTab,
  resetSpellbookViewState
} from './spellbook.js';
import {
  getCharAllFeatIds,
  openLevelUpModal,
  openManageFeatsModal
} from './levelup.js';
import { FEAT_CATEGORIES, FEAT_MAP, isFeatLevel } from '../feats2024.js';
import {
  abilityMod,
  addActiveEffectToCampaign,
  advanceCampaignEffects,
  buildSpellSlotsForClass,
  calcAttackBonus,
  calcConcentrationDC,
  calcInitiative,
  calcPassivePerception,
  calcSpellStats,
  calcSuggestedMaxHp,
  dropHeroConcentration,
  escapeHtml,
  formatDurationRounds,
  formatMod,
  getInitials,
  getSaveMod,
  getSkillMod,
  getSpeed,
  hpHealthClass,
  profBonus,
  uid
} from '../utils.js';

let activeSheetTab = 'stats';

export function renderPartyView(container, ctx) {
  const camp = store.getActiveCampaign();
  if (!camp) return;

  const chars = camp.characters || [];

  container.innerHTML = `
    <div class="section-header">
      <div>
        <h1>${escapeHtml(camp.name)}</h1>
        <p class="section-subtitle">
          ${camp.subtitle ? `${escapeHtml(camp.subtitle)} · ` : ''}Máster: <strong>${escapeHtml(camp.dmName || 'DM')}</strong>
          ${camp.setting ? ` · ${escapeHtml(camp.setting)}` : ''}
        </p>
      </div>
      <div class="section-actions">
        ${camp.adventureId ? `<button class="btn btn-secondary btn-sm" id="btn-party-dmguide">📖 Guía del Máster</button>` : ''}
        ${chars.length > 0 ? `
          <button class="btn btn-secondary btn-sm" id="btn-party-short-rest" title="Descanso Corto para todo el grupo">Descanso Corto (Grupo)</button>
          <button class="btn btn-secondary btn-sm" id="btn-party-long-rest" title="Descanso Largo para todo el grupo (Reglas 2024)">Descanso Largo (Grupo)</button>
        ` : ''}
        <button class="btn btn-primary" id="btn-goto-generator">+ Crear Personaje</button>
      </div>
    </div>

    ${(camp.activeEffects || []).length > 0 ? `
      <div class="card-subtle active-effects-bar mb-2">
        <div class="flex-between" style="flex-wrap:wrap;gap:0.5rem;">
          <strong class="small">⏱ Conjuros y Efectos Activos (${camp.activeEffects.length})</strong>
          <div class="flex-row" style="gap:0.3rem;">
            <span class="small muted">Avanzar tiempo:</span>
            <button class="btn btn-secondary btn-xs" data-party-adv="10">+1 min</button>
            <button class="btn btn-secondary btn-xs" data-party-adv="100">+10 min</button>
            <button class="btn btn-secondary btn-xs" data-party-adv="600">+1 h</button>
          </div>
        </div>
        <div class="flex-row mt-1" style="gap:0.45rem;">
          ${camp.activeEffects.map(eff => `
            <span class="effect-chip ${eff.concentration ? 'is-conc' : ''}">
              <span>${eff.concentration ? '◎ ' : '✨ '}<strong>${escapeHtml(eff.name)}</strong>${eff.casterName ? ` (${escapeHtml(eff.casterName)})` : ''} · <strong>${formatDurationRounds(eff.remainingRounds)}</strong></span>
              <button data-party-rm-eff="${eff.id}" aria-label="Terminar efecto">×</button>
            </span>
          `).join('')}
        </div>
      </div>
    ` : ''}

    ${chars.length === 0 ? `
      <div class="empty-state">
        <h3>Aún no hay aventureros en esta partida</h3>
        <p>Crea los personajes de tu familia con el generador paso a paso de D&D 5e (2024) para llevar sus puntos de golpe, conjuros, recursos y equipo en la mesa.</p>
        <div class="flex-row" style="justify-content:center;">
          <button class="btn btn-primary" id="btn-empty-create">+ Crear primer personaje</button>
          ${camp.adventureId ? `<button class="btn btn-secondary" id="btn-empty-dmguide">📖 Ver Guía del Máster</button>` : ''}
        </div>
      </div>
    ` : `
      <div class="party-grid">
        ${chars.map(c => renderHeroCard(c)).join('')}
      </div>
    `}
  `;

  container.querySelector('#btn-goto-generator')?.addEventListener('click', () => ctx.navigate('generator'));
  container.querySelector('#btn-empty-create')?.addEventListener('click', () => ctx.navigate('generator'));
  container.querySelector('#btn-party-dmguide')?.addEventListener('click', () => ctx.navigate('dmguide'));
  container.querySelector('#btn-empty-dmguide')?.addEventListener('click', () => ctx.navigate('dmguide'));

  container.querySelectorAll('[data-party-adv]').forEach(btn => {
    btn.addEventListener('click', () => {
      const delta = Number(btn.dataset.partyAdv);
      let expNames = [];
      store.mutateActiveCampaign(c => {
        expNames = advanceCampaignEffects(c, delta).map(e => e.name);
      });
      ctx.showToast(expNames.length ? `⏱ Expiraron: ${expNames.join(', ')}` : `⏱ Tiempo avanzado (+${formatDurationRounds(delta)}).`);
    });
  });

  container.querySelectorAll('[data-party-rm-eff]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.partyRmEff;
      store.mutateActiveCampaign(c => {
        const eff = (c.activeEffects || []).find(e => e.id === id);
        c.activeEffects = (c.activeEffects || []).filter(e => e.id !== id);
        if (eff?.concentration && eff.casterId) dropHeroConcentration(c, eff.casterId);
      });
    });
  });

  container.querySelector('#btn-party-short-rest')?.addEventListener('click', () => {
    let expired = [];
    store.mutateActiveCampaign(c => {
      c.characters.forEach(applyShortRest);
      expired = advanceCampaignEffects(c, 600).map(e => e.name); // Descanso Corto = 1 hora
    });
    ctx.showToast(`Descanso Corto (+1 h) aplicado.${expired.length ? ` Expiraron: ${expired.join(', ')}.` : ''}`);
  });

  container.querySelector('#btn-party-long-rest')?.addEventListener('click', () => {
    store.mutateActiveCampaign(c => {
      c.characters.forEach(applyLongRest);
      advanceCampaignEffects(c, 4800); // Descanso Largo = 8 horas
      // También sincronizar vida en combate si están cargados
      (c.combat?.combatants || []).forEach(cmb => {
        if (cmb.characterId) {
          const hero = c.characters.find(h => h.id === cmb.characterId);
          if (hero) {
            cmb.hp = hero.hp.current;
            cmb.maxHp = hero.hp.max;
          }
        }
      });
    });
    ctx.showToast('Descanso Largo (8 h, Reglas 2024) aplicado: PG, espacios y Dados de Golpe restaurados.');
  });

  // Eventos por cada tarjeta de héroe
  container.querySelectorAll('[data-hero-id]').forEach(cardEl => {
    const heroId = cardEl.dataset.heroId;

    // Abrir hoja completa
    cardEl.querySelectorAll('[data-open-sheet]').forEach(el => {
      el.addEventListener('click', () => openCharacterSheetModal(heroId, ctx));
    });

    // Abrir directamente el Grimorio (Magia y Conjuros)
    cardEl.querySelectorAll('[data-open-spells]').forEach(el => {
      el.addEventListener('click', () => openCharacterSheetModal(heroId, ctx, 'magic'));
    });

    // Botones rápidos de daño / curación
    cardEl.querySelectorAll('[data-hp-delta]').forEach(btn => {
      btn.addEventListener('click', () => {
        const delta = Number(btn.dataset.hpDelta);
        adjustHeroHp(heroId, delta, ctx);
      });
    });

    // Formulario cantidad exacta
    const customForm = cardEl.querySelector('.hp-custom-form');
    if (customForm) {
      customForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const input = customForm.querySelector('input');
        const val = Number(input.value);
        if (!val) return;
        const mode = e.submitter?.dataset.mode || 'dmg';
        adjustHeroHp(heroId, mode === 'heal' ? Math.abs(val) : -Math.abs(val), ctx);
        input.value = '';
      });
    }

    // Inspiración Heroica
    cardEl.querySelector('[data-toggle-insp]')?.addEventListener('click', () => {
      store.mutateActiveCampaign(c => {
        const h = c.characters.find(x => x.id === heroId);
        if (h) h.heroicInspiration = !h.heroicInspiration;
      });
    });

    // Espacios de conjuro (pips)
    cardEl.querySelectorAll('[data-slot-level]').forEach(pip => {
      pip.addEventListener('click', () => {
        const slotLv = pip.dataset.slotLevel;
        const idx = Number(pip.dataset.pipIndex);
        store.mutateActiveCampaign(c => {
          const h = c.characters.find(x => x.id === heroId);
          if (!h?.spellSlots?.[slotLv]) return;
          const slot = h.spellSlots[slotLv];
          const remaining = slot.max - slot.used;
          // Si pulsa un pip activo, lo gasta; si pulsa uno gastado, lo recupera
          if (idx < remaining) {
            slot.used = Math.min(slot.max, slot.used + 1);
          } else {
            slot.used = Math.max(0, slot.used - 1);
          }
        });
      });
    });

    // Recursos de clase (pips o +/-)
    cardEl.querySelectorAll('[data-res-delta]').forEach(btn => {
      btn.addEventListener('click', () => {
        const resIdx = Number(btn.dataset.resIdx);
        const delta = Number(btn.dataset.resDelta);
        store.mutateActiveCampaign(c => {
          const h = c.characters.find(x => x.id === heroId);
          const res = h?.resources?.[resIdx];
          if (!res) return;
          res.current = Math.max(0, Math.min(res.max, res.current + delta));
        });
      });
    });

    cardEl.querySelectorAll('[data-res-pip]').forEach(pip => {
      pip.addEventListener('click', () => {
        const resIdx = Number(pip.dataset.resIdx);
        const idx = Number(pip.dataset.resPip);
        store.mutateActiveCampaign(c => {
          const h = c.characters.find(x => x.id === heroId);
          const res = h?.resources?.[resIdx];
          if (!res) return;
          res.current = idx < res.current ? idx : idx + 1;
        });
      });
    });

    // Desplegar explicación de qué es y cómo se usa cada recurso
    cardEl.querySelectorAll('[data-toggle-res-help]').forEach(btn => {
      btn.addEventListener('click', () => {
        const box = btn.closest('.resource-item')?.querySelector('.resource-help-box');
        if (!box) return;
        const willShow = box.hidden;
        box.hidden = !willShow;
        btn.setAttribute('aria-expanded', String(willShow));
      });
    });

    // Quitar condición
    cardEl.querySelectorAll('[data-remove-cond]').forEach(btn => {
      btn.addEventListener('click', () => {
        const condId = btn.dataset.removeCond;
        store.mutateActiveCampaign(c => {
          if (condId === 'concentrando') {
            dropHeroConcentration(c, heroId);
          } else {
            const h = c.characters.find(x => x.id === heroId);
            if (h) h.conditions = (h.conditions || []).filter(id => id !== condId);
          }
        });
      });
    });

    // Añadir condición rápida
    cardEl.querySelector('[data-add-cond]')?.addEventListener('change', (e) => {
      const condId = e.target.value;
      if (!condId) return;
      store.mutateActiveCampaign(c => {
        const h = c.characters.find(x => x.id === heroId);
        if (!h) return;
        h.conditions = h.conditions || [];
        if (!h.conditions.includes(condId)) h.conditions.push(condId);
      });
    });

    // Descanso individual
    cardEl.querySelector('[data-char-short]')?.addEventListener('click', () => {
      store.mutateActiveCampaign(c => {
        const h = c.characters.find(x => x.id === heroId);
        if (h) applyShortRest(h);
      });
      ctx.showToast('Descanso corto aplicado.');
    });

    cardEl.querySelector('[data-char-long]')?.addEventListener('click', () => {
      store.mutateActiveCampaign(c => {
        const h = c.characters.find(x => x.id === heroId);
        if (h) applyLongRest(h);
      });
      ctx.showToast('Descanso largo (2024) aplicado.');
    });
  });
}

function adjustHeroHp(heroId, delta, ctx) {
  let concToast = '';
  store.mutateActiveCampaign(c => {
    const h = c.characters.find(x => x.id === heroId);
    if (!h) return;
    if (delta < 0) {
      const rawDamage = Math.abs(delta);
      let dmg = rawDamage;
      // Primero absorben los PG temporales
      if ((h.hp.temp || 0) > 0) {
        const absorbed = Math.min(h.hp.temp, dmg);
        h.hp.temp -= absorbed;
        dmg -= absorbed;
      }
      h.hp.current = Math.max(0, h.hp.current - dmg);

      const isConc = Boolean(h.concentratingSpell || (h.conditions || []).includes('concentrando'));
      if (isConc && rawDamage > 0) {
        const spName = h.concentratingSpell || 'su conjuro';
        if (h.hp.current <= 0) {
          dropHeroConcentration(c, h.id);
          concToast = `⚠ ${h.name} cayó a 0 PG y perdió la concentración en ${spName}.`;
        } else {
          const dc = calcConcentrationDC(rawDamage);
          if (c.combat) {
            c.combat.pendingConcentration = { heroId: h.id, heroName: h.name, spellName: spName, damage: rawDamage, dc };
          }
          concToast = `⚠ ¡${h.name} debe tirar Salvación de CON CD ${dc} para mantener ${spName}!`;
        }
      }
    } else {
      h.hp.current = Math.min(h.hp.max, h.hp.current + delta);
      if (h.hp.current > 0 && h.deathSaves) {
        h.deathSaves = { successes: 0, failures: 0 };
      }
    }
    // Sincronizar si está en el rastreador de combate
    const combatant = (c.combat?.combatants || []).find(cmb => cmb.characterId === heroId);
    if (combatant) {
      combatant.hp = h.hp.current;
      combatant.maxHp = h.hp.max;
    }
  });
  if (concToast && ctx?.showToast) ctx.showToast(concToast);
}

function applyShortRest(char) {
  // Recuperar espacios de Magia de Pacto (Brujo)
  Object.values(char.spellSlots || {}).forEach(slot => {
    if (slot.isPact) slot.used = 0;
  });
  // Recuperar recursos marcados como short
  (char.resources || []).forEach(r => {
    if (r.recharge === 'short') r.current = r.max;
  });
}

function applyLongRest(char) {
  char.hp.current = char.hp.max;
  char.hp.temp = 0;
  char.deathSaves = { successes: 0, failures: 0 };
  // En D&D 2024 el Descanso Largo recupera TODOS los Dados de Golpe
  if (char.hitDice) {
    char.hitDice.used = 0;
  }
  Object.values(char.spellSlots || {}).forEach(slot => {
    slot.used = 0;
  });
  char.castLog = [];
  char.concentratingSpell = null;
  if (Array.isArray(char.conditions)) {
    char.conditions = char.conditions.filter(x => x !== 'concentrando');
  }
  (char.resources || []).forEach(r => {
    r.current = r.max;
  });
  // Reducir Cansancio en 1 nivel (Regla 2024)
  if (Array.isArray(char.conditions)) {
    if (char.conditions.includes('cansancio_3')) {
      char.conditions = char.conditions.filter(x => x !== 'cansancio_3');
      if (!char.conditions.includes('cansancio_2')) char.conditions.push('cansancio_2');
    } else if (char.conditions.includes('cansancio_2')) {
      char.conditions = char.conditions.filter(x => x !== 'cansancio_2');
      if (!char.conditions.includes('cansancio_1')) char.conditions.push('cansancio_1');
    } else {
      char.conditions = char.conditions.filter(x => x !== 'cansancio_1');
    }
  }
  // Rasgo Ingenioso de Humano 2024: gana Inspiración Heroica tras Descanso Largo
  if (char.speciesId === 'humano') {
    char.heroicInspiration = true;
  }
}

function renderHeroCard(c) {
  const cls = CLASS_MAP[c.classId];
  const sp = SPECIES_MAP[c.speciesId];
  const hpPct = c.hp.max > 0 ? Math.max(0, Math.min(100, Math.round((c.hp.current / c.hp.max) * 100))) : 0;
  const hpState = hpHealthClass(c.hp.current, c.hp.max);
  const initVal = calcInitiative(c);
  const pp = calcPassivePerception(c);
  const speed = getSpeed(c);

  const slotEntries = Object.entries(c.spellSlots || {}).filter(([, s]) => s && s.max > 0);
  const resources = c.resources || [];
  const conds = c.conditions || [];

  return `
    <article class="hero-card" data-hero-id="${c.id}">
      <div class="hero-card-top">
        <div class="hero-identity">
          <div class="hero-avatar" style="background:${escapeHtml(c.color || '#a63a2b')};" data-open-sheet role="button" title="Abrir hoja de personaje">
            ${escapeHtml(getInitials(c.name))}
          </div>
          <div class="hero-name-wrap">
            <div class="hero-name" data-open-sheet>${escapeHtml(c.name)}</div>
            <div class="hero-meta">
              ${escapeHtml(sp?.name || c.speciesName || '')} · ${escapeHtml(cls?.name || c.className || '')} Nv. ${c.level}
              ${c.subclass ? `(${escapeHtml(c.subclass)})` : ''}
            </div>
          </div>
        </div>
        ${c.playerName ? `<span class="player-tag">${escapeHtml(c.playerName)}</span>` : ''}
      </div>

      <div class="stat-strip">
        <div class="stat-chip">
          <div class="stat-chip-val">${c.ac}</div>
          <div class="stat-chip-lbl">CA</div>
        </div>
        <div class="stat-chip">
          <div class="stat-chip-val">${formatMod(initVal)}</div>
          <div class="stat-chip-lbl">Inic.</div>
        </div>
        <div class="stat-chip">
          <div class="stat-chip-val">${speed}p</div>
          <div class="stat-chip-lbl">Vel.</div>
        </div>
        <div class="stat-chip">
          <div class="stat-chip-val">${pp}</div>
          <div class="stat-chip-lbl">Perc. Pas.</div>
        </div>
      </div>

      <div class="hp-box">
        <div class="hp-header">
          <div class="hp-numbers">
            <span class="hp-current">${c.hp.current}</span>
            <span class="hp-max">/ ${c.hp.max} PG</span>
            ${(c.hp.temp || 0) > 0 ? `<span class="hp-temp">+${c.hp.temp} temp</span>` : ''}
          </div>
          <button class="inspiration-btn ${c.heroicInspiration ? 'active' : ''}" data-toggle-insp title="Inspiración Heroica (Reglas 2024)">
            ★ Inspiración
          </button>
        </div>

        <div class="hp-bar-track">
          <div class="hp-bar-fill ${hpState}" style="width:${hpPct}%;"></div>
        </div>

        <div class="hp-controls">
          <div class="hp-btn-group">
            <button class="hp-btn dmg" data-hp-delta="-5" title="Quitar 5 PG">-5</button>
            <button class="hp-btn dmg" data-hp-delta="-1" title="Quitar 1 PG">-1</button>
            <button class="hp-btn heal" data-hp-delta="1" title="Curar 1 PG">+1</button>
            <button class="hp-btn heal" data-hp-delta="5" title="Curar 5 PG">+5</button>
          </div>
          <form class="hp-custom-form">
            <input type="number" min="1" max="999" class="hp-custom-input" placeholder="±" aria-label="Cantidad de PG">
            <button class="hp-btn dmg" type="submit" data-mode="dmg" title="Aplicar daño">Daño</button>
            <button class="hp-btn heal" type="submit" data-mode="heal" title="Aplicar curación">Curar</button>
          </form>
        </div>
      </div>

      ${(slotEntries.length > 0 || resources.length > 0) ? `
        <div class="hero-resources">
          ${slotEntries.map(([lv, slot]) => {
            const avail = Math.max(0, slot.max - slot.used);
            return `
              <div class="resource-row">
                <span class="resource-label">${slot.isPact ? `Pacto Nv.${lv}` : `Conjuros Nv.${lv}`}</span>
                <div class="pips-row">
                  ${Array.from({ length: slot.max }).map((_, i) => `
                    <button class="pip ${i >= avail ? 'used' : ''}" data-slot-level="${lv}" data-pip-index="${i}" title="Pulsa para gastar o recuperar espacio">${i < avail ? '✦' : ''}</button>
                  `).join('')}
                </div>
              </div>
            `;
          }).join('')}

          ${resources.map((res, rIdx) => {
            const help = getResourceHelp(res);
            return `
              <div class="resource-item">
                <div class="resource-row">
                  <button type="button" class="resource-label-btn" data-toggle-res-help aria-expanded="false" title="${escapeHtml(`${help.timing} — ${help.desc}`)}">
                    <span>${escapeHtml(res.name)}</span>
                    <span class="resource-help-icon" aria-hidden="true">?</span>
                  </button>
                  ${res.max <= 6 ? `
                    <div class="pips-row">
                      ${Array.from({ length: res.max }).map((_, i) => `
                        <button class="pip gold ${i >= res.current ? 'used' : ''}" data-res-idx="${rIdx}" data-res-pip="${i}" title="${escapeHtml(res.name)}">${i < res.current ? '●' : ''}</button>
                      `).join('')}
                    </div>
                  ` : `
                    <div class="flex-row" style="gap:0.3rem;">
                      <button class="btn btn-secondary btn-xs" data-res-idx="${rIdx}" data-res-delta="-1">-</button>
                      <strong class="tabular small">${res.current}/${res.max}</strong>
                      <button class="btn btn-secondary btn-xs" data-res-idx="${rIdx}" data-res-delta="1">+</button>
                    </div>
                  `}
                </div>
                <div class="resource-help-box" hidden>
                  <div class="resource-help-timing">${escapeHtml(help.timing)}</div>
                  <div>${escapeHtml(help.desc)}</div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      ` : ''}

      <div class="conditions-row">
        ${conds.map(cid => {
          const found = CONDITIONS_2024.find(x => x.id === cid);
          const label = cid === 'concentrando' && c.concentratingSpell
            ? `Concentración: ${c.concentratingSpell}`
            : (found?.name || cid);
          return `
            <span class="condition-pill" title="${escapeHtml(found?.desc || '')}">
              ${escapeHtml(label)}
              <button data-remove-cond="${cid}" aria-label="Quitar condición">×</button>
            </span>
          `;
        }).join('')}
        <select class="select input-sm" style="width:auto;padding:0.2rem 0.45rem;font-size:0.75rem;" data-add-cond aria-label="Añadir condición">
          <option value="">+ Estado</option>
          ${CONDITIONS_2024.filter(x => !conds.includes(x.id)).map(x => `<option value="${x.id}">${escapeHtml(x.name)}</option>`).join('')}
        </select>
      </div>

      <div class="hero-card-footer">
        <div class="flex-row" style="gap:0.25rem;">
          <button class="btn btn-ghost btn-xs" data-char-short title="Recupera recursos de descanso corto">D. Corto</button>
          <button class="btn btn-ghost btn-xs" data-char-long title="Recupera PG, conjuros y Dados de Golpe">D. Largo</button>
        </div>
        <div class="flex-row" style="gap:0.35rem;">
          ${(cls?.casterType !== 'none' || (c.preparedSpells?.length || 0) > 0 || (c.cantrips?.length || 0) > 0) ? `
            <button class="btn btn-secondary btn-xs" data-open-spells title="Elegir y lanzar conjuros del día">✨ Grimorio${(c.preparedSpells?.length || 0) > 0 ? ` (${c.preparedSpells.length})` : ''}</button>
          ` : ''}
          <button class="btn btn-secondary btn-xs" data-open-sheet>Abrir Hoja</button>
        </div>
      </div>
    </article>
  `;
}

/* ==========================================================================
   Hoja Completa de Personaje (Modal interactivo y editable)
   ========================================================================== */

export function openCharacterSheetModal(heroId, ctx, initialTab = null) {
  if (initialTab) activeSheetTab = initialTab;
  const initCamp = store.getActiveCampaign();
  const initChar = initCamp?.characters.find(x => x.id === heroId);
  if (initChar) resetSpellbookViewState(initChar.classId);

  const renderSheet = () => {
    const camp = store.getActiveCampaign();
    const char = camp?.characters.find(x => x.id === heroId);
    if (!char) {
      ctx.closeModal();
      return;
    }

    const cls = CLASS_MAP[char.classId];
    const sp = SPECIES_MAP[char.speciesId];
    const bg = BACKGROUND_MAP[char.backgroundId];
    const pb = profBonus(char.level);
    const spellStats = calcSpellStats(char);

    ctx.openModal({
      title: `${char.name} — ${sp?.name || ''} ${cls?.name || ''} Nv. ${char.level}`,
      size: '',
      bodyHtml: `
        <div class="flex-between mb-2" style="flex-wrap:wrap;">
          <div class="flex-row">
            <span class="tag tag-hero">Bono Comp. ${formatMod(pb)}</span>
            <span class="tag">CA ${char.ac}</span>
            <span class="tag">Inic. ${formatMod(calcInitiative(char))}</span>
            <span class="tag">Vel. ${getSpeed(char)} pies</span>
            <span class="tag">Perc. Pasiva ${calcPassivePerception(char)}</span>
            ${bg ? `<span class="tag tag-gold">Trasfondo: ${escapeHtml(bg.name)}</span>` : ''}
          </div>
          <div class="flex-row">
            <button class="btn btn-secondary btn-xs" id="btn-sheet-levelup">▲ Subir Nivel</button>
          </div>
        </div>

        <div class="sheet-tabs">
          <button class="sheet-tab ${activeSheetTab === 'stats' ? 'active' : ''}" data-sheet-tab="stats">Características</button>
          <button class="sheet-tab ${activeSheetTab === 'combat' ? 'active' : ''}" data-sheet-tab="combat">Combate</button>
          <button class="sheet-tab ${activeSheetTab === 'magic' ? 'active' : ''}" data-sheet-tab="magic">✨ Magia y Conjuros</button>
          <button class="sheet-tab ${activeSheetTab === 'features' ? 'active' : ''}" data-sheet-tab="features">Dotes y Rasgos</button>
          <button class="sheet-tab ${activeSheetTab === 'gear' ? 'active' : ''}" data-sheet-tab="gear">Equipo y Notas</button>
        </div>

        <div id="sheet-tab-content">
          ${activeSheetTab === 'stats' ? renderSheetStatsTab(char) : ''}
          ${activeSheetTab === 'combat' ? renderSheetCombatTab(char, cls) : ''}
          ${activeSheetTab === 'magic' ? renderSpellbookTab(char, cls, spellStats) : ''}
          ${activeSheetTab === 'features' ? renderSheetFeaturesTab(char, sp) : ''}
          ${activeSheetTab === 'gear' ? renderSheetGearTab(char) : ''}
        </div>
      `,
      footerHtml: `
        <button class="btn btn-danger btn-sm" id="btn-sheet-delete" style="margin-right:auto;">Eliminar Personaje</button>
        <button class="btn btn-primary" data-close-modal>Listo</button>
      `,
      onMount: (modalEl) => {
        // Cambio de pestaña dentro de la hoja
        modalEl.querySelectorAll('[data-sheet-tab]').forEach(btn => {
          btn.addEventListener('click', () => {
            activeSheetTab = btn.dataset.sheetTab;
            renderSheet();
          });
        });

        // Asistente completo de Subida de Nivel (Reglas 2024)
        modalEl.querySelector('#btn-sheet-levelup')?.addEventListener('click', () => {
          openLevelUpModal(heroId, ctx, () => renderSheet());
        });

        // Gestor de Dotes
        modalEl.querySelector('#btn-manage-feats')?.addEventListener('click', () => {
          openManageFeatsModal(heroId, ctx, () => renderSheet());
        });

        // Eliminar personaje
        modalEl.querySelector('#btn-sheet-delete')?.addEventListener('click', () => {
          if (!confirm(`¿Seguro que quieres eliminar a ${char.name} de esta partida?`)) return;
          store.mutateActiveCampaign(c => {
            c.characters = c.characters.filter(x => x.id !== heroId);
            if (c.combat?.combatants) {
              c.combat.combatants = c.combat.combatants.filter(x => x.characterId !== heroId);
            }
          });
          ctx.closeModal();
          ctx.showToast(`Personaje ${char.name} eliminado.`);
        });

        bindSheetTabEvents(modalEl, heroId, renderSheet, ctx);
      }
    });
  };

  renderSheet();
}

function renderSheetStatsTab(char) {
  return `
    <div class="abilities-grid">
      ${ABILITIES.map(ab => {
        const score = char.abilities?.[ab.key] ?? 10;
        const mod = abilityMod(score);
        return `
          <div class="ability-box">
            <div class="ability-abbr">${ab.abbr}</div>
            <div class="ability-mod">${formatMod(mod)}</div>
            <input type="number" min="1" max="30" class="ability-score-input" data-ab-key="${ab.key}" value="${score}" aria-label="${ab.name}">
          </div>
        `;
      }).join('')}
    </div>

    <div class="sheet-two-col">
      <div>
        <div class="card-subtle mb-2">
          <h3 class="mb-1">Tiradas de Salvación</h3>
          <div class="skills-list">
            ${ABILITIES.map(ab => {
              const isProf = Boolean(char.savingThrows?.[ab.key]);
              const mod = getSaveMod(char, ab.key);
              return `
                <div class="skill-row">
                  <div class="skill-left">
                    <button class="prof-toggle ${isProf ? 'prof' : ''}" data-toggle-save="${ab.key}" title="Alternar competencia">${isProf ? '✓' : ''}</button>
                    <span>${ab.name}</span>
                  </div>
                  <span class="skill-mod">${formatMod(mod)}</span>
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <div class="card-subtle">
          <h3 class="mb-1">Identidad y Jugador</h3>
          <div class="field-grid" style="grid-template-columns:1fr 1fr;">
            <div class="field">
              <label>Nombre</label>
              <input class="input input-sm" data-field="name" value="${escapeHtml(char.name)}">
            </div>
            <div class="field">
              <label>Jugador</label>
              <input class="input input-sm" data-field="playerName" value="${escapeHtml(char.playerName || '')}">
            </div>
            <div class="field">
              <label>Subclase (Nv. 3+)</label>
              <input class="input input-sm" data-field="subclass" value="${escapeHtml(char.subclass || '')}" placeholder="Elige al nivel 3">
            </div>
            <div class="field">
              <label>Nivel (1–20)</label>
              <input type="number" min="1" max="20" class="input input-sm" data-field-num="level" value="${char.level}">
            </div>
          </div>
          <div class="mt-1">
            <label class="small muted">Color del emblema</label>
            <div class="color-swatch-row mt-1">
              ${AVATAR_COLORS.map(col => `
                <button class="color-swatch ${char.color === col ? 'selected' : ''}" style="background:${col};" data-pick-color="${col}" aria-label="Color ${col}"></button>
              `).join('')}
            </div>
          </div>
        </div>
      </div>

      <div class="card-subtle">
        <div class="flex-between mb-1">
          <h3>Habilidades</h3>
          <span class="small muted">Pulsa círculo: ○ / ✓ / ★ Pericia</span>
        </div>
        <div class="skills-list">
          ${SKILLS.map(sk => {
            const profLevel = char.skills?.[sk.key] || 0;
            const mod = getSkillMod(char, sk.key);
            const abAbbr = ABILITIES.find(a => a.key === sk.ability)?.abbr || '';
            return `
              <div class="skill-row">
                <div class="skill-left">
                  <button class="prof-toggle ${profLevel === 1 ? 'prof' : profLevel === 2 ? 'expert' : ''}" data-cycle-skill="${sk.key}">
                    ${profLevel === 1 ? '✓' : profLevel === 2 ? '★' : ''}
                  </button>
                  <span>${sk.name} <span class="muted" style="font-size:0.74rem;">(${abAbbr})</span></span>
                </div>
                <span class="skill-mod">${formatMod(mod)}</span>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    </div>
  `;
}

function renderSheetCombatTab(char, cls) {
  const hd = char.hitDice || { die: cls?.hitDie || 8, total: char.level, used: 0 };
  const ds = char.deathSaves || { successes: 0, failures: 0 };
  const attacks = char.attacks || [];

  return `
    <div class="field-grid mb-2" style="grid-template-columns:repeat(auto-fit, minmax(130px, 1fr));">
      <div class="field">
        <label>CA (Armadura)</label>
        <input type="number" class="input input-number-center" data-field-num="ac" value="${char.ac}">
      </div>
      <div class="field">
        <label>PG Actuales</label>
        <input type="number" class="input input-number-center" data-hp-field="current" value="${char.hp.current}">
      </div>
      <div class="field">
        <label>PG Máximos</label>
        <input type="number" class="input input-number-center" data-hp-field="max" value="${char.hp.max}">
      </div>
      <div class="field">
        <label>PG Temporales</label>
        <input type="number" min="0" class="input input-number-center" data-hp-field="temp" value="${char.hp.temp || 0}">
      </div>
      <div class="field">
        <label>Velocidad (pies)</label>
        <input type="number" class="input input-number-center" data-field-num="speed" value="${char.speed || 30}">
      </div>
      <div class="field">
        <label>Bono extra Inic.</label>
        <input type="number" class="input input-number-center" data-field-num="initiativeBonus" value="${char.initiativeBonus || 0}">
      </div>
    </div>

    <div class="sheet-two-col mb-2">
      <div class="card-subtle">
        <div class="flex-between">
          <div>
            <h3>Dados de Golpe (d${hd.die})</h3>
            <p class="small muted">Disponibles: <strong>${Math.max(0, hd.total - hd.used)} / ${hd.total}</strong> (Se recuperan todos en Descanso Largo 2024)</p>
          </div>
          <div class="flex-row">
            <button class="btn btn-secondary btn-xs" id="btn-hd-spend">Gastar 1</button>
            <button class="btn btn-ghost btn-xs" id="btn-hd-recover">+1</button>
          </div>
        </div>
      </div>

      <div class="card-subtle">
        <h3 class="mb-1">Salvaciones de Muerte</h3>
        <div class="flex-between small">
          <span>Éxitos:</span>
          <div class="pips-row">
            ${[0, 1, 2].map(i => `<button class="pip ${i >= ds.successes ? 'used' : ''}" style="border-color:var(--accent-hp);${i < ds.successes ? 'background:var(--accent-hp);' : ''}" data-ds-type="successes" data-ds-idx="${i}">${i < ds.successes ? '✓' : ''}</button>`).join('')}
          </div>
          <span>Fallos:</span>
          <div class="pips-row">
            ${[0, 1, 2].map(i => `<button class="pip ${i >= ds.failures ? 'used' : ''}" style="border-color:var(--accent-primary);${i < ds.failures ? 'background:var(--accent-primary);' : ''}" data-ds-type="failures" data-ds-idx="${i}">${i < ds.failures ? '✕' : ''}</button>`).join('')}
          </div>
        </div>
      </div>
    </div>

    <div class="card-subtle">
      <div class="flex-between mb-1">
        <h3>Ataques, Armas y Maestría (2024)</h3>
        <button class="btn btn-secondary btn-xs" id="btn-add-attack">+ Añadir Ataque</button>
      </div>
      ${attacks.length === 0 ? `<p class="small muted">Sin ataques registrados.</p>` : `
        <div style="display:flex;flex-direction:column;gap:0.55rem;">
          ${attacks.map((atk, idx) => {
            const toHit = calcAttackBonus(char, atk);
            return `
              <div style="display:grid;grid-template-columns:1.3fr 85px 76px 1.1fr 1.1fr auto;gap:0.45rem;align-items:center;">
                <input class="input input-sm" data-atk-idx="${idx}" data-atk-field="name" value="${escapeHtml(atk.name)}" placeholder="Arma o truco">
                <select class="select input-sm" data-atk-idx="${idx}" data-atk-field="ability">
                  ${ABILITIES.map(a => `<option value="${a.key}" ${atk.ability === a.key ? 'selected' : ''}>${a.abbr}</option>`).join('')}
                </select>
                <div class="stat-chip" style="padding:0.25rem;" title="Bono de ataque total">
                  <div class="stat-chip-val" style="font-size:0.9rem;">${formatMod(toHit)}</div>
                </div>
                <input class="input input-sm" data-atk-idx="${idx}" data-atk-field="damage" value="${escapeHtml(atk.damage)}" placeholder="1d8 cortante">
                <select class="select input-sm" data-atk-idx="${idx}" data-atk-field="mastery">
                  <option value="">Sin maestría</option>
                  ${WEAPON_MASTERIES_2024.map(m => `<option value="${escapeHtml(m.name)}" ${atk.mastery === m.name ? 'selected' : ''}>${escapeHtml(m.name)}</option>`).join('')}
                </select>
                <button class="btn btn-ghost btn-xs" data-del-atk="${idx}" title="Eliminar">✕</button>
              </div>
            `;
          }).join('')}
        </div>
      `}
    </div>

    <div class="card-subtle mt-2">
      <div class="flex-between mb-1">
        <h3>Recursos de Clase (Furia, Segundo Aliento, Suerte...)</h3>
        <button class="btn btn-secondary btn-xs" id="btn-add-resource">+ Añadir Recurso</button>
      </div>
      ${(char.resources || []).length === 0 ? `<p class="small muted">Sin recursos personalizados.</p>` : `
        <div style="display:flex;flex-direction:column;gap:0.5rem;">
          ${(char.resources || []).map((r, idx) => `
            <div style="display:grid;grid-template-columns:1.5fr 76px 130px auto;gap:0.45rem;align-items:center;">
              <input class="input input-sm" data-res-edit="${idx}" data-res-field="name" value="${escapeHtml(r.name)}">
              <input type="number" min="1" max="99" class="input input-sm input-number-center" data-res-edit="${idx}" data-res-field="max" value="${r.max}">
              <select class="select input-sm" data-res-edit="${idx}" data-res-field="recharge">
                <option value="short" ${r.recharge === 'short' ? 'selected' : ''}>Descanso Corto</option>
                <option value="long" ${r.recharge === 'long' ? 'selected' : ''}>Descanso Largo</option>
              </select>
              <button class="btn btn-ghost btn-xs" data-del-res="${idx}">✕</button>
            </div>
          `).join('')}
        </div>
      `}
    </div>
  `;
}

function renderSheetFeaturesTab(char, sp) {
  const allFeatIds = getCharAllFeatIds(char);
  const featObjs = allFeatIds
    .map(fid => FEAT_MAP[fid] || (ORIGIN_FEAT_MAP[fid] ? { ...ORIGIN_FEAT_MAP[fid], category: 'origen', bullets: [ORIGIN_FEAT_MAP[fid].desc] } : null))
    .filter(Boolean);

  // Calcular próximo nivel en que el personaje gana Dote o +2 Característica
  let nextFeatLv = null;
  for (let lv = char.level + 1; lv <= 20; lv++) {
    if (isFeatLevel(char.classId, lv)) {
      nextFeatLv = lv;
      break;
    }
  }

  return `
    <div class="card-subtle mb-2">
      <div class="flex-between mb-1" style="flex-wrap:wrap;gap:0.5rem;">
        <div>
          <h3>Dotes del Personaje (${featObjs.length})</h3>
          <p class="small muted">
            ${nextFeatLv ? `Próxima Dote o Mejora de Característica (+2): <strong>Nivel ${nextFeatLv}</strong> (al pulsar «▲ Subir Nivel»).` : 'Todas las mejoras de dotes desbloqueadas.'}
          </p>
        </div>
        <button class="btn btn-secondary btn-sm" id="btn-manage-feats">+ Añadir / Gestionar Dotes</button>
      </div>

      ${featObjs.length === 0 ? `<p class="small muted">Aún no tiene dotes asignadas.</p>` : `
        <div class="feats-grid mt-1">
          ${featObjs.map(f => {
            const cat = FEAT_CATEGORIES[f.category] || FEAT_CATEGORIES.origen;
            return `
              <div class="feat-card">
                <div>
                  <div class="flex-between mb-1" style="gap:0.4rem;">
                    <strong>${escapeHtml(f.name)}</strong>
                    <span class="tag ${cat.badgeClass}">${cat.label}</span>
                  </div>
                  <ul class="feat-bullets">
                    ${(f.bullets || []).map(b => `<li>${escapeHtml(b)}</li>`).join('')}
                  </ul>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      `}
    </div>

    <div class="sheet-two-col">
      <div class="card-subtle">
        <h3 class="mb-1">Rasgos de Especie (${escapeHtml(sp?.name || '')})</h3>
        <ul class="feat-bullets">
          ${(sp?.traits || []).map(t => `<li>${escapeHtml(t)}</li>`).join('')}
        </ul>
      </div>

      <div class="card-subtle">
        <div class="field">
          <label>Rasgos de Clase y Subclase</label>
          <textarea class="textarea" rows="8" data-field="featuresText">${escapeHtml(char.featuresText || '')}</textarea>
        </div>
      </div>
    </div>
  `;
}

function renderSheetGearTab(char) {
  const coins = char.coins || { cp: 0, sp: 0, ep: 0, gp: 0, pp: 0 };
  return `
    <div class="card-subtle mb-2">
      <h3 class="mb-1">Monedas</h3>
      <div class="coins-grid">
        ${[
          ['cp', 'PC (Cobre)'],
          ['sp', 'PP (Plata)'],
          ['ep', 'PE (Electro)'],
          ['gp', 'PO (Oro)'],
          ['pp', 'PPT (Platino)']
        ].map(([k, lbl]) => `
          <div class="coin-box">
            <label>${lbl}</label>
            <input type="number" min="0" class="input input-sm input-number-center" data-coin-key="${k}" value="${coins[k] || 0}">
          </div>
        `).join('')}
      </div>
    </div>

    <div class="sheet-two-col">
      <div class="card-subtle">
        <div class="field">
          <label>Equipo, Mochila y Objetos Mágicos</label>
          <textarea class="textarea" rows="8" data-field="equipment" placeholder="Armadura, pociones de curación, antorchas, objetos mágicos...">${escapeHtml(char.equipment || '')}</textarea>
        </div>
      </div>
      <div class="card-subtle">
        <div class="field">
          <label>Historia, Personalidad y Notas del Jugador</label>
          <textarea class="textarea" rows="8" data-field="notes" placeholder="Vínculos, objetivos, mascotas, detalles de la aventura...">${escapeHtml(char.notes || '')}</textarea>
        </div>
      </div>
    </div>
  `;
}

function bindSheetTabEvents(modalEl, heroId, rerender, ctx) {
  const updateHero = (fn, shouldRerender = false) => {
    store.mutateActiveCampaign(c => {
      const h = c.characters.find(x => x.id === heroId);
      if (h) fn(h, c);
    });
    if (shouldRerender) rerender();
  };

  // Características
  modalEl.querySelectorAll('[data-ab-key]').forEach(inp => {
    inp.addEventListener('change', () => {
      const val = Math.max(1, Math.min(30, parseInt(inp.value, 10) || 10));
      updateHero(h => { h.abilities[inp.dataset.abKey] = val; }, true);
    });
  });

  // Salvaciones
  modalEl.querySelectorAll('[data-toggle-save]').forEach(btn => {
    btn.addEventListener('click', () => {
      const k = btn.dataset.toggleSave;
      updateHero(h => {
        h.savingThrows = h.savingThrows || {};
        h.savingThrows[k] = !h.savingThrows[k];
      }, true);
    });
  });

  // Habilidades (ciclo 0 -> 1 -> 2 -> 0)
  modalEl.querySelectorAll('[data-cycle-skill]').forEach(btn => {
    btn.addEventListener('click', () => {
      const k = btn.dataset.cycleSkill;
      updateHero(h => {
        h.skills = h.skills || {};
        h.skills[k] = ((h.skills[k] || 0) + 1) % 3;
      }, true);
    });
  });

  // Campos de texto simples
  modalEl.querySelectorAll('[data-field]').forEach(el => {
    el.addEventListener('change', () => {
      updateHero(h => { h[el.dataset.field] = el.value; });
    });
  });

  // Campos numéricos
  modalEl.querySelectorAll('[data-field-num]').forEach(el => {
    el.addEventListener('change', () => {
      const field = el.dataset.fieldNum;
      const val = parseInt(el.value, 10) || 0;
      updateHero(h => {
        if (field === 'level') {
          h.level = Math.max(1, Math.min(20, val));
          h.spellSlots = buildSpellSlotsForClass(h.classId, h.level, h.spellSlots);
          if (h.hitDice) h.hitDice.total = h.level;
        } else {
          h[field] = val;
        }
      }, field === 'level');
    });
  });

  // Campos de HP
  modalEl.querySelectorAll('[data-hp-field]').forEach(el => {
    el.addEventListener('change', () => {
      const k = el.dataset.hpField;
      const val = Math.max(0, parseInt(el.value, 10) || 0);
      updateHero((h, c) => {
        h.hp[k] = val;
        if (h.hp.current > h.hp.max) h.hp.current = h.hp.max;
        const cmb = (c.combat?.combatants || []).find(x => x.characterId === heroId);
        if (cmb) { cmb.hp = h.hp.current; cmb.maxHp = h.hp.max; }
      });
    });
  });

  // Color avatar
  modalEl.querySelectorAll('[data-pick-color]').forEach(btn => {
    btn.addEventListener('click', () => {
      updateHero(h => { h.color = btn.dataset.pickColor; }, true);
    });
  });

  // Dados de golpe
  modalEl.querySelector('#btn-hd-spend')?.addEventListener('click', () => {
    updateHero(h => {
      h.hitDice = h.hitDice || { die: 8, total: h.level, used: 0 };
      if (h.hitDice.used < h.hitDice.total) h.hitDice.used += 1;
    }, true);
  });
  modalEl.querySelector('#btn-hd-recover')?.addEventListener('click', () => {
    updateHero(h => {
      h.hitDice = h.hitDice || { die: 8, total: h.level, used: 0 };
      if (h.hitDice.used > 0) h.hitDice.used -= 1;
    }, true);
  });

  // Salvaciones de muerte
  modalEl.querySelectorAll('[data-ds-type]').forEach(btn => {
    btn.addEventListener('click', () => {
      const t = btn.dataset.dsType;
      const idx = Number(btn.dataset.dsIdx);
      updateHero(h => {
        h.deathSaves = h.deathSaves || { successes: 0, failures: 0 };
        h.deathSaves[t] = idx < h.deathSaves[t] ? idx : idx + 1;
      }, true);
    });
  });

  // Ataques
  modalEl.querySelector('#btn-add-attack')?.addEventListener('click', () => {
    updateHero(h => {
      h.attacks = h.attacks || [];
      h.attacks.push({ name: 'Nueva arma', ability: 'str', proficient: true, damage: '1d8 cortante', mastery: '' });
    }, true);
  });

  modalEl.querySelectorAll('[data-atk-idx]').forEach(el => {
    el.addEventListener('change', () => {
      const idx = Number(el.dataset.atkIdx);
      const f = el.dataset.atkField;
      updateHero(h => {
        if (h.attacks?.[idx]) h.attacks[idx][f] = el.value;
      }, f === 'ability');
    });
  });

  modalEl.querySelectorAll('[data-del-atk]').forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.delAtk);
      updateHero(h => {
        h.attacks = (h.attacks || []).filter((_, i) => i !== idx);
      }, true);
    });
  });

  // Recursos de clase
  modalEl.querySelector('#btn-add-resource')?.addEventListener('click', () => {
    updateHero(h => {
      h.resources = h.resources || [];
      h.resources.push({ id: uid('res'), name: 'Nuevo recurso', max: 2, current: 2, recharge: 'long' });
    }, true);
  });

  modalEl.querySelectorAll('[data-res-edit]').forEach(el => {
    el.addEventListener('change', () => {
      const idx = Number(el.dataset.resEdit);
      const f = el.dataset.resField;
      updateHero(h => {
        const r = h.resources?.[idx];
        if (!r) return;
        if (f === 'max') {
          r.max = Math.max(1, parseInt(el.value, 10) || 1);
          r.current = Math.min(r.current, r.max);
        } else {
          r[f] = el.value;
        }
      });
    });
  });

  modalEl.querySelectorAll('[data-del-res]').forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.delRes);
      updateHero(h => {
        h.resources = (h.resources || []).filter((_, i) => i !== idx);
      }, true);
    });
  });

  // Espacios de conjuro máx
  modalEl.querySelectorAll('[data-slot-max]').forEach(el => {
    el.addEventListener('change', () => {
      const lv = el.dataset.slotMax;
      const val = Math.max(0, Math.min(9, parseInt(el.value, 10) || 0));
      updateHero(h => {
        if (h.spellSlots?.[lv]) {
          h.spellSlots[lv].max = val;
          h.spellSlots[lv].used = Math.min(h.spellSlots[lv].used, val);
        }
      });
    });
  });

  // Monedas
  modalEl.querySelectorAll('[data-coin-key]').forEach(el => {
    el.addEventListener('change', () => {
      const k = el.dataset.coinKey;
      const val = Math.max(0, parseInt(el.value, 10) || 0);
      updateHero(h => {
        h.coins = h.coins || { cp: 0, sp: 0, ep: 0, gp: 0, pp: 0 };
        h.coins[k] = val;
      });
    });
  });

  // Grimorio y conjuros interactivos
  bindSpellbookEvents(modalEl, heroId, updateHero, rerender, ctx);
}
