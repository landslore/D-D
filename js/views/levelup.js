/**
 * Asistente Interactivo de Subida de Nivel (D&D 2024) + Gestor de Dotes
 */
import { store } from '../store.js';
import { ABILITIES, ABILITY_MAP, CLASS_MAP } from '../rules2024.js';
import {
  FEATS_2024,
  FEAT_CATEGORIES,
  FEAT_MAP,
  getLevelFeatures,
  isFeatLevel,
  isFightingStyleLevel
} from '../feats2024.js';
import {
  abilityMod,
  buildSpellSlotsForClass,
  escapeHtml,
  formatMod,
  profBonus,
  uid
} from '../utils.js';

export function getCharAllFeatIds(char) {
  const origin = Array.isArray(char.originFeats) ? char.originFeats : [];
  const extra = Array.isArray(char.feats) ? char.feats : [];
  return Array.from(new Set([...origin, ...extra]));
}

function applyFeatMechanicalEffects(char, featId, chosenAbility = null) {
  const feat = FEAT_MAP[featId];
  if (!feat) return;

  // Mejora de característica (+1) de Dotes Generales / Épicas 2024
  if (chosenAbility && char.abilities?.[chosenAbility] !== undefined) {
    const cap = feat.category === 'epica' ? 30 : 20;
    char.abilities[chosenAbility] = Math.min(cap, (Number(char.abilities[chosenAbility]) || 10) + 1);
  }

  // Efectos mecánicos automáticos frecuentes
  if (featId === 'duro') {
    const gain = char.level * 2;
    char.hp.max += gain;
    char.hp.current += gain;
  } else if (featId === 'rapido') {
    char.speed = (Number(char.speed) || 30) + 10;
  } else if (featId === 'estilo_defensa') {
    char.ac = (Number(char.ac) || 10) + 1;
  } else if (featId === 'resistente' && chosenAbility) {
    char.savingThrows = char.savingThrows || {};
    char.savingThrows[chosenAbility] = true;
  } else if (featId === 'tocado_feerico') {
    char.preparedSpells = Array.isArray(char.preparedSpells) ? char.preparedSpells : [];
    if (!char.preparedSpells.includes('paso-brumoso')) char.preparedSpells.push('paso-brumoso');
  } else if (featId === 'telequinetico') {
    char.cantrips = Array.isArray(char.cantrips) ? char.cantrips : [];
    if (!char.cantrips.includes('mano-mago')) char.cantrips.push('mano-mago');
  } else if (featId === 'afortunado') {
    const pb = profBonus(char.level);
    char.resources = char.resources || [];
    if (!char.resources.some(r => r.name.includes('Suerte'))) {
      char.resources.push({ id: uid('res'), name: 'Puntos de Suerte (Afortunado)', max: pb, current: pb, recharge: 'long' });
    }
  }
}

export function openLevelUpModal(heroId, ctx, onFinished) {
  const camp = store.getActiveCampaign();
  const char = camp?.characters.find(x => x.id === heroId);
  if (!char) return;

  if (char.level >= 20) {
    ctx.showToast(`${char.name} ya ha alcanzado el nivel máximo (20).`);
    return;
  }

  const cls = CLASS_MAP[char.classId];
  const oldLevel = char.level;
  const nextLevel = oldLevel + 1;
  const hitDie = cls?.hitDie || 8;
  const conMod = abilityMod(char.abilities.con);
  const allFeatIds = getCharAllFeatIds(char);
  const extraDwarf = char.speciesId === 'enano' ? 1 : 0;
  const extraTough = allFeatIds.includes('duro') ? 2 : 0;
  const avgDie = Math.floor(hitDie / 2) + 1;
  const avgTotalGain = Math.max(1, avgDie + conMod) + extraDwarf + extraTough;

  const oldPb = profBonus(oldLevel);
  const nextPb = profBonus(nextLevel);
  const newFeatures = getLevelFeatures(char.classId, nextLevel);
  const needsSubclass = nextLevel === 3 && !char.subclass;
  const needsStyle = isFightingStyleLevel(char.classId, nextLevel);
  const needsFeatOrAsi = isFeatLevel(char.classId, nextLevel);

  const oldSlots = char.spellSlots || {};
  const nextSlots = buildSpellSlotsForClass(char.classId, nextLevel, oldSlots);
  const slotChanges = Object.entries(nextSlots).map(([lv, s]) => {
    const prev = oldSlots[lv]?.max || 0;
    if (prev === s.max) return null;
    return prev === 0
      ? `¡Nuevos espacios de Nivel ${lv} (${s.max})!`
      : `Nivel ${lv}: ${prev} → ${s.max} espacios`;
  }).filter(Boolean);

  // Estado local del asistente de subida de nivel
  const state = {
    hpMode: 'avg', // 'avg' | 'roll'
    dieRoll: avgDie,
    subclass: char.subclass || (cls?.subclasses?.[0] || ''),
    styleId: 'estilo_defensa',
    asiMode: 'asi', // 'asi' | 'feat'
    asiType: '2', // '2' | '1_1'
    asiAb1: cls?.primary?.[0] || 'str',
    asiAb2: (cls?.primary?.[1] || (cls?.primary?.[0] === 'con' ? 'dex' : 'con')),
    featSearch: '',
    featCat: nextLevel === 19 ? 'epica' : 'general',
    selectedFeatId: nextLevel === 19 ? 'epica_combate' : 'conjurador_guerra',
    featAbility: 'str'
  };

  // Elegir una dote inicial coherente con la clase
  if (nextLevel !== 19) {
    if (cls?.casterType !== 'none') state.selectedFeatId = 'conjurador_guerra';
    else if (char.classId === 'picaro' || char.classId === 'explorador') state.selectedFeatId = 'rapido';
    else state.selectedFeatId = 'centinela';
  }
  const initFeat = FEAT_MAP[state.selectedFeatId];
  if (initFeat?.abilityOptions?.length) state.featAbility = initFeat.abilityOptions[0];

  const renderModal = () => {
    const rolledTotal = Math.max(1, (Number(state.dieRoll) || 1) + conMod) + extraDwarf + extraTough;
    const hpGain = state.hpMode === 'avg' ? avgTotalGain : rolledTotal;

    const availFeats = FEATS_2024.filter(f => {
      if (state.featCat !== 'all' && f.category !== state.featCat) return false;
      if (state.featSearch.trim()) {
        const q = state.featSearch.trim().toLowerCase();
        if (!`${f.name} ${f.summary} ${f.bullets.join(' ')}`.toLowerCase().includes(q)) return false;
      }
      return true;
    });
    const selFeat = FEAT_MAP[state.selectedFeatId];

    ctx.openModal({
      title: `▲ Subir de Nivel: ${char.name} (Nv. ${oldLevel} → Nv. ${nextLevel})`,
      size: '',
      bodyHtml: `
        <!-- Resumen de lo que desbloquea este nivel -->
        <div class="levelup-banner mb-2">
          <div class="flex-between mb-1" style="flex-wrap:wrap;">
            <strong>${escapeHtml(cls?.name || '')} · Nivel ${nextLevel} (Reglas 2024)</strong>
            <div class="flex-row" style="gap:0.35rem;">
              ${nextPb > oldPb ? `<span class="tag tag-gold">★ Bono Competencia ${formatMod(oldPb)} → ${formatMod(nextPb)}</span>` : `<span class="tag">Bono Comp. ${formatMod(nextPb)}</span>`}
              ${needsSubclass ? `<span class="tag tag-hero">★ Elige Subclase</span>` : ''}
              ${needsStyle ? `<span class="tag tag-hero">★ Estilo de Combate</span>` : ''}
              ${needsFeatOrAsi ? `<span class="tag tag-gold">★ ¡Dote o +2 Característica!</span>` : ''}
            </div>
          </div>

          <div class="small">
            <strong>Nuevos rasgos desbloqueados en Nivel ${nextLevel}:</strong>
            <ul class="feat-bullets mt-1">
              ${newFeatures.map(f => `<li>${escapeHtml(f)}</li>`).join('')}
            </ul>
            ${slotChanges.length > 0 ? `<p class="mt-1" style="color:var(--accent-magic);"><strong>✨ Magia:</strong> ${slotChanges.map(escapeHtml).join(' · ')}</p>` : ''}
          </div>
        </div>

        <!-- 1. Puntos de Golpe -->
        <div class="card-subtle mb-2">
          <div class="flex-between mb-1" style="flex-wrap:wrap;">
            <h3>1. Puntos de Golpe (+${hpGain} PG máximos)</h3>
            <span class="small muted">Dado d${hitDie} · CON ${formatMod(conMod)}${extraDwarf ? ' · Enano +1' : ''}${extraTough ? ' · Dote Duro +2' : ''}</span>
          </div>
          <div class="flex-row" style="gap:0.5rem;">
            <button type="button" class="btn btn-sm ${state.hpMode === 'avg' ? 'btn-primary' : 'btn-secondary'}" data-lu-hpmode="avg">
              Media recomendada 2024 (+${avgTotalGain} PG)
            </button>
            <button type="button" class="btn btn-sm ${state.hpMode === 'roll' ? 'btn-primary' : 'btn-secondary'}" data-lu-hpmode="roll">
              Tiré el dado d${hitDie} en la mesa
            </button>
            ${state.hpMode === 'roll' ? `
              <label class="small flex-row" style="gap:0.35rem;">
                <span>Resultado del d${hitDie}:</span>
                <input type="number" min="1" max="${hitDie}" class="input input-sm input-number-center" id="lu-die-roll" style="width:60px;" value="${state.dieRoll}">
                <strong>= +${rolledTotal} PG</strong>
              </label>
            ` : ''}
          </div>
        </div>

        <!-- 2. Subclase (Nivel 3 en 2024) -->
        ${needsSubclass ? `
          <div class="card-subtle mb-2">
            <h3 class="mb-1">2. Elige tu Subclase (Nivel 3 en D&D 2024)</h3>
            <p class="small muted mb-1">En la edición 2024 todas las clases desbloquean su especialización al nivel 3.</p>
            <div class="field-grid">
              <div class="field">
                <label for="lu-subclass-sel">Subclase oficial 2024</label>
                <select class="select" id="lu-subclass-sel">
                  ${(cls?.subclasses || []).map(sc => `<option value="${escapeHtml(sc)}" ${state.subclass === sc ? 'selected' : ''}>${escapeHtml(sc)}</option>`).join('')}
                </select>
              </div>
              <div class="field">
                <label for="lu-subclass-custom">O escribe otra personalizada</label>
                <input class="input" id="lu-subclass-custom" value="${escapeHtml(state.subclass)}" placeholder="Nombre de la subclase">
              </div>
            </div>
          </div>
        ` : ''}

        <!-- 3. Estilo de Combate (Paladín / Explorador Nv. 2) -->
        ${needsStyle ? `
          <div class="card-subtle mb-2">
            <h3 class="mb-1">2. Elige una Dote de Estilo de Combate</h3>
            <div class="feats-grid mt-1">
              ${FEATS_2024.filter(f => f.category === 'estilo').map(f => `
                <button type="button" class="option-card ${state.styleId === f.id ? 'selected' : ''}" data-lu-style="${f.id}">
                  <div class="option-card-title"><span>${escapeHtml(f.name)}</span></div>
                  <div class="option-card-desc">${escapeHtml(f.bullets[0])}</div>
                </button>
              `).join('')}
            </div>
          </div>
        ` : ''}

        <!-- 4. Mejora de Característica o Nueva Dote (Nv. 4, 8, 12, 16, 19, etc.) -->
        ${needsFeatOrAsi ? `
          <div class="card-subtle mb-2">
            <div class="flex-between mb-1" style="flex-wrap:wrap;">
              <h3>★ ¡Nivel de Dote o Mejora de Característica!</h3>
              <div class="flex-row" style="gap:0.35rem;">
                <button type="button" class="btn btn-sm ${state.asiMode === 'asi' ? 'btn-primary' : 'btn-secondary'}" data-lu-asimode="asi">+2 Mejora de Característica</button>
                <button type="button" class="btn btn-sm ${state.asiMode === 'feat' ? 'btn-primary' : 'btn-secondary'}" data-lu-asimode="feat">Elegir una Dote (2024)</button>
              </div>
            </div>

            ${state.asiMode === 'asi' ? `
              <p class="small muted mb-1">Aumenta una característica en +2 o dos características distintas en +1 cada una (máximo 20).</p>
              <div class="flex-row mb-1">
                <button type="button" class="btn btn-xs ${state.asiType === '2' ? 'btn-primary' : 'btn-secondary'}" data-lu-asitype="2">+2 a una característica</button>
                <button type="button" class="btn btn-xs ${state.asiType === '1_1' ? 'btn-primary' : 'btn-secondary'}" data-lu-asitype="1_1">+1 a dos características</button>
              </div>
              <div class="field-grid" style="max-width:480px;">
                <div class="field">
                  <label>${state.asiType === '2' ? 'Característica (+2)' : 'Primera característica (+1)'}</label>
                  <select class="select input-sm" id="lu-asi-1">
                    ${ABILITIES.map(a => {
                      const cur = char.abilities[a.key];
                      const next = Math.min(20, cur + (state.asiType === '2' ? 2 : 1));
                      return `<option value="${a.key}" ${state.asiAb1 === a.key ? 'selected' : ''}>${a.name} (${cur} → ${next})</option>`;
                    }).join('')}
                  </select>
                </div>
                ${state.asiType === '1_1' ? `
                  <div class="field">
                    <label>Segunda característica (+1)</label>
                    <select class="select input-sm" id="lu-asi-2">
                      ${ABILITIES.filter(a => a.key !== state.asiAb1).map(a => {
                        const cur = char.abilities[a.key];
                        const next = Math.min(20, cur + 1);
                        return `<option value="${a.key}" ${state.asiAb2 === a.key ? 'selected' : ''}>${a.name} (${cur} → ${next})</option>`;
                      }).join('')}
                    </select>
                  </div>
                ` : ''}
              </div>
            ` : `
              <p class="small muted mb-1">En D&D 2024 todas las <strong>Dotes Generales</strong> otorgan además <strong>+1 a una característica</strong>.</p>
              <div class="flex-between mb-1" style="flex-wrap:wrap;gap:0.4rem;">
                <input type="search" class="input input-sm" id="lu-feat-search" style="max-width:230px;" value="${escapeHtml(state.featSearch)}" placeholder="Buscar dote…">
                <div class="flex-row" style="gap:0.25rem;">
                  ${[
                    ['general', 'Generales (Nv.4+)'],
                    ['origen', 'Origen'],
                    ['estilo', 'Combate'],
                    ...(nextLevel >= 19 ? [['epica', 'Épicas (Nv.19)']] : [])
                  ].map(([k, lbl]) => `
                    <button type="button" class="btn btn-xs ${state.featCat === k ? 'btn-primary' : 'btn-secondary'}" data-lu-featcat="${k}">${lbl}</button>
                  `).join('')}
                </div>
              </div>

              <div class="feat-picker-list mb-1">
                ${availFeats.map(f => {
                  const owned = allFeatIds.includes(f.id);
                  const cat = FEAT_CATEGORIES[f.category];
                  return `
                    <button type="button" class="option-card ${state.selectedFeatId === f.id ? 'selected' : ''}" data-lu-pickfeat="${f.id}">
                      <div class="option-card-title">
                        <span>${escapeHtml(f.name)} ${owned ? '<span class="muted small">(Ya la tienes)</span>' : ''}</span>
                        <span class="tag ${cat.badgeClass}">${cat.label}</span>
                      </div>
                      <div class="option-card-meta">Req.: ${escapeHtml(f.prereq)}${f.abilityOptions.length ? ` · +1 a ${f.abilityOptions.map(k => ABILITY_MAP[k].abbr).join('/')}` : ''}</div>
                      <ul class="feat-bullets mt-1">
                        ${f.bullets.map(b => `<li>${escapeHtml(b)}</li>`).join('')}
                      </ul>
                    </button>
                  `;
                }).join('')}
              </div>

              ${selFeat && selFeat.abilityOptions.length > 0 ? `
                <div class="field" style="max-width:320px;">
                  <label for="lu-feat-ab">Característica que sube +1 por «${escapeHtml(selFeat.name)}»</label>
                  <select class="select input-sm" id="lu-feat-ab">
                    ${selFeat.abilityOptions.map(k => {
                      const cur = char.abilities[k];
                      const next = Math.min(selFeat.category === 'epica' ? 30 : 20, cur + 1);
                      return `<option value="${k}" ${state.featAbility === k ? 'selected' : ''}>${ABILITY_MAP[k].name} (${cur} → ${next})</option>`;
                    }).join('')}
                  </select>
                </div>
              ` : ''}
            `}
          </div>
        ` : ''}
      `,
      footerHtml: `
        <button class="btn btn-secondary" type="button" id="btn-lu-cancel">Cancelar</button>
        <button class="btn btn-success" type="button" id="btn-lu-confirm">▲ Confirmar Subida a Nivel ${nextLevel}</button>
      `,
      onMount: (modalEl) => {
        modalEl.querySelector('#btn-lu-cancel')?.addEventListener('click', () => {
          if (onFinished) onFinished();
          else ctx.closeModal();
        });

        modalEl.querySelectorAll('[data-lu-hpmode]').forEach(btn => {
          btn.addEventListener('click', () => {
            state.hpMode = btn.dataset.luHpmode;
            renderModal();
          });
        });

        modalEl.querySelector('#lu-die-roll')?.addEventListener('change', (e) => {
          state.dieRoll = Math.max(1, Math.min(hitDie, parseInt(e.target.value, 10) || 1));
          renderModal();
        });

        modalEl.querySelector('#lu-subclass-sel')?.addEventListener('change', (e) => {
          state.subclass = e.target.value;
          const inp = modalEl.querySelector('#lu-subclass-custom');
          if (inp) inp.value = state.subclass;
        });
        modalEl.querySelector('#lu-subclass-custom')?.addEventListener('input', (e) => {
          state.subclass = e.target.value;
        });

        modalEl.querySelectorAll('[data-lu-style]').forEach(btn => {
          btn.addEventListener('click', () => {
            state.styleId = btn.dataset.luStyle;
            renderModal();
          });
        });

        modalEl.querySelectorAll('[data-lu-asimode]').forEach(btn => {
          btn.addEventListener('click', () => {
            state.asiMode = btn.dataset.luAsimode;
            renderModal();
          });
        });

        modalEl.querySelectorAll('[data-lu-asitype]').forEach(btn => {
          btn.addEventListener('click', () => {
            state.asiType = btn.dataset.luAsitype;
            renderModal();
          });
        });

        modalEl.querySelector('#lu-asi-1')?.addEventListener('change', (e) => {
          state.asiAb1 = e.target.value;
          if (state.asiAb2 === state.asiAb1) {
            state.asiAb2 = ABILITIES.find(a => a.key !== state.asiAb1).key;
          }
          renderModal();
        });
        modalEl.querySelector('#lu-asi-2')?.addEventListener('change', (e) => {
          state.asiAb2 = e.target.value;
          renderModal();
        });

        modalEl.querySelector('#lu-feat-search')?.addEventListener('input', (e) => {
          state.featSearch = e.target.value;
          renderModal();
          const inp = document.getElementById('lu-feat-search');
          if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
        });

        modalEl.querySelectorAll('[data-lu-featcat]').forEach(btn => {
          btn.addEventListener('click', () => {
            state.featCat = btn.dataset.luFeatcat;
            renderModal();
          });
        });

        modalEl.querySelectorAll('[data-lu-pickfeat]').forEach(btn => {
          btn.addEventListener('click', () => {
            state.selectedFeatId = btn.dataset.luPickfeat;
            const picked = FEAT_MAP[state.selectedFeatId];
            if (picked?.abilityOptions?.length && !picked.abilityOptions.includes(state.featAbility)) {
              state.featAbility = picked.abilityOptions[0];
            }
            renderModal();
          });
        });

        modalEl.querySelector('#lu-feat-ab')?.addEventListener('change', (e) => {
          state.featAbility = e.target.value;
        });

        // Confirmar subida de nivel
        modalEl.querySelector('#btn-lu-confirm')?.addEventListener('click', () => {
          store.mutateActiveCampaign(c => {
            const h = c.characters.find(x => x.id === heroId);
            if (!h) return;

            h.level = nextLevel;
            h.hp.max += hpGain;
            h.hp.current += hpGain;
            if (h.hitDice) h.hitDice.total = nextLevel;
            h.spellSlots = buildSpellSlotsForClass(h.classId, nextLevel, h.spellSlots);

            // Escalar recursos automáticos de clase
            (h.resources || []).forEach(r => {
              if (h.classId === 'paladin' && r.name.includes('Imposición')) {
                r.max = 5 * nextLevel;
                r.current = r.max;
              } else if (h.classId === 'picaro' && r.name.includes('Furtivo')) {
                r.max = Math.ceil(nextLevel / 2);
                r.current = r.max;
              } else if (h.classId === 'monje' && r.name.includes('Concentración')) {
                r.max = nextLevel;
                r.current = r.max;
              } else if (r.name.includes('Suerte')) {
                r.max = nextPb;
                r.current = r.max;
              }
            });

            if (needsSubclass && state.subclass.trim()) {
              h.subclass = state.subclass.trim();
            }

            h.feats = Array.isArray(h.feats) ? h.feats : [];
            if (needsStyle && state.styleId && !h.feats.includes(state.styleId)) {
              h.feats.push(state.styleId);
              applyFeatMechanicalEffects(h, state.styleId, null);
            }

            if (needsFeatOrAsi) {
              if (state.asiMode === 'asi') {
                if (state.asiType === '2') {
                  h.abilities[state.asiAb1] = Math.min(20, (h.abilities[state.asiAb1] || 10) + 2);
                } else {
                  h.abilities[state.asiAb1] = Math.min(20, (h.abilities[state.asiAb1] || 10) + 1);
                  h.abilities[state.asiAb2] = Math.min(20, (h.abilities[state.asiAb2] || 10) + 1);
                }
              } else if (state.selectedFeatId) {
                if (!h.feats.includes(state.selectedFeatId) && !(h.originFeats || []).includes(state.selectedFeatId)) {
                  h.feats.push(state.selectedFeatId);
                }
                const picked = FEAT_MAP[state.selectedFeatId];
                const ab = picked?.abilityOptions?.length ? state.featAbility : null;
                applyFeatMechanicalEffects(h, state.selectedFeatId, ab);
              }
            }

            // Añadir rasgos nuevos al texto de rasgos del personaje
            const noteHeader = `\n— Nivel ${nextLevel}:`;
            const additions = newFeatures.map(f => `• ${f}`).join('\n');
            h.featuresText = `${(h.featuresText || '').trim()}${noteHeader}\n${additions}`.trim();

            // Sincronizar combate si está cargado
            const cmb = (c.combat?.combatants || []).find(x => x.characterId === heroId);
            if (cmb) {
              cmb.maxHp = h.hp.max;
              cmb.hp = h.hp.current;
              cmb.ac = h.ac;
            }
          });

          ctx.showToast(`¡${char.name} subió a Nivel ${nextLevel} (+${hpGain} PG)!`);
          if (onFinished) onFinished();
          else ctx.closeModal();
        });
      }
    });
  };

  renderModal();
}

/**
 * Modal limpio para explorar, añadir o quitar Dotes de un personaje en cualquier momento.
 */
export function openManageFeatsModal(heroId, ctx, onDone) {
  let catFilter = 'all';
  let query = '';

  const render = () => {
    const camp = store.getActiveCampaign();
    const char = camp?.characters.find(x => x.id === heroId);
    if (!char) return;
    const owned = getCharAllFeatIds(char);

    const list = FEATS_2024.filter(f => {
      if (catFilter !== 'all' && f.category !== catFilter) return false;
      if (query.trim()) {
        const q = query.trim().toLowerCase();
        if (!`${f.name} ${f.summary} ${f.bullets.join(' ')}`.toLowerCase().includes(q)) return false;
      }
      return true;
    });

    ctx.openModal({
      title: `Gestionar Dotes — ${char.name}`,
      size: '',
      bodyHtml: `
        <div class="flex-between mb-2" style="flex-wrap:wrap;gap:0.5rem;">
          <input type="search" class="input input-sm" id="mf-search" style="max-width:250px;" value="${escapeHtml(query)}" placeholder="Buscar dote…">
          <div class="flex-row" style="gap:0.3rem;">
            ${[
              ['all', 'Todas'],
              ['origen', 'Origen (Nv.1)'],
              ['estilo', 'Estilo Combate'],
              ['general', 'Generales (Nv.4+)'],
              ['epica', 'Épicas (Nv.19)']
            ].map(([k, lbl]) => `
              <button class="btn btn-xs ${catFilter === k ? 'btn-primary' : 'btn-secondary'}" data-mf-cat="${k}">${lbl}</button>
            `).join('')}
          </div>
        </div>

        <div class="feats-grid" style="max-height:56vh;overflow-y:auto;padding-right:0.25rem;">
          ${list.map(f => {
            const isOwned = owned.includes(f.id);
            const cat = FEAT_CATEGORIES[f.category];
            return `
              <div class="feat-card ${isOwned ? 'is-owned' : ''}">
                <div>
                  <div class="flex-between mb-1" style="gap:0.4rem;">
                    <strong>${escapeHtml(f.name)}</strong>
                    <span class="tag ${cat.badgeClass}">${cat.label}</span>
                  </div>
                  <p class="small muted mb-1">Requisito: ${escapeHtml(f.prereq)}${f.abilityOptions.length ? ` · +1 ${f.abilityOptions.map(k => ABILITY_MAP[k].abbr).join('/')}` : ''}</p>
                  <ul class="feat-bullets">
                    ${f.bullets.map(b => `<li>${escapeHtml(b)}</li>`).join('')}
                  </ul>
                </div>
                <div class="mt-1" style="padding-top:0.5rem;border-top:1px solid var(--border-subtle);display:flex;justify-content:flex-end;">
                  <button class="btn btn-xs ${isOwned ? 'btn-danger' : 'btn-primary'}" data-mf-toggle="${f.id}">
                    ${isOwned ? 'Quitar dote' : '+ Añadir a ficha'}
                  </button>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      `,
      footerHtml: `<button class="btn btn-primary" id="btn-mf-done">Volver a la Hoja</button>`,
      onMount: (modalEl) => {
        modalEl.querySelector('#btn-mf-done')?.addEventListener('click', () => {
          if (onDone) onDone();
          else ctx.closeModal();
        });

        modalEl.querySelector('#mf-search')?.addEventListener('input', (e) => {
          query = e.target.value;
          render();
          const inp = document.getElementById('mf-search');
          if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
        });

        modalEl.querySelectorAll('[data-mf-cat]').forEach(btn => {
          btn.addEventListener('click', () => {
            catFilter = btn.dataset.mfCat;
            render();
          });
        });

        modalEl.querySelectorAll('[data-mf-toggle]').forEach(btn => {
          btn.addEventListener('click', () => {
            const fid = btn.dataset.mfToggle;
            store.mutateActiveCampaign(c => {
              const h = c.characters.find(x => x.id === heroId);
              if (!h) return;
              h.originFeats = Array.isArray(h.originFeats) ? h.originFeats : [];
              h.feats = Array.isArray(h.feats) ? h.feats : [];
              const hasIt = h.originFeats.includes(fid) || h.feats.includes(fid);
              if (hasIt) {
                h.originFeats = h.originFeats.filter(x => x !== fid);
                h.feats = h.feats.filter(x => x !== fid);
              } else {
                const feat = FEAT_MAP[fid];
                if (feat?.category === 'origen') h.originFeats.push(fid);
                else h.feats.push(fid);
              }
            });
            render();
          });
        });
      }
    });
  };

  render();
}
