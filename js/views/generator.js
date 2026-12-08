/**
 * Vista: Generador Paso a Paso de Personajes D&D 5e (Reglas 2024)
 */
import { store } from '../store.js';
import {
  ABILITIES,
  ABILITY_MAP,
  AVATAR_COLORS,
  BACKGROUNDS_2024,
  BACKGROUND_MAP,
  CLASSES_2024,
  CLASS_MAP,
  ORIGIN_FEATS_2024,
  ORIGIN_FEAT_MAP,
  POINT_BUY_COSTS,
  SKILLS,
  SKILL_MAP,
  SPECIES_2024,
  SPECIES_MAP,
  STANDARD_ARRAY
} from '../rules2024.js';
import { STARTER_SPELLS_BY_CLASS } from '../spells2024.js';
import {
  abilityMod,
  buildSpellSlotsForClass,
  calcSuggestedMaxHp,
  escapeHtml,
  formatMod,
  profBonus,
  uid
} from '../utils.js';

const STEPS = [
  { id: 0, label: 'Identidad' },
  { id: 1, label: 'Clase' },
  { id: 2, label: 'Trasfondo (2024)' },
  { id: 3, label: 'Especie' },
  { id: 4, label: 'Características' },
  { id: 5, label: 'Habilidades y Fin' }
];

function createInitialDraft() {
  return {
    step: 0,
    name: '',
    playerName: '',
    level: 1,
    color: AVATAR_COLORS[0],
    classId: 'guerrero',
    subclass: '',
    backgroundId: 'soldado',
    speciesId: 'humano',
    humanExtraFeatId: 'afortunado',
    scoreMethod: 'standard', // 'standard' | 'pointbuy' | 'manual'
    baseScores: { str: 15, dex: 13, con: 14, int: 8, wis: 12, cha: 10 },
    bonusMode: '2_1', // '2_1' | '1_1_1'
    bonusPlus2: 'str',
    bonusPlus1: 'con',
    bonusFreeMode: false,
    chosenSkills: [],
    notes: ''
  };
}

let draft = createInitialDraft();

function computeFinalAbilities(d) {
  const res = { ...d.baseScores };
  const bg = BACKGROUND_MAP[d.backgroundId];
  const allowed = bg ? bg.abilities : ['str', 'dex', 'con'];

  if (d.bonusMode === '1_1_1') {
    allowed.forEach(k => {
      res[k] = Math.min(20, (Number(res[k]) || 10) + 1);
    });
  } else {
    const p2 = d.bonusFreeMode ? d.bonusPlus2 : (allowed.includes(d.bonusPlus2) ? d.bonusPlus2 : allowed[0]);
    let p1 = d.bonusFreeMode ? d.bonusPlus1 : (allowed.includes(d.bonusPlus1) && d.bonusPlus1 !== p2 ? d.bonusPlus1 : allowed.find(k => k !== p2) || allowed[1]);
    if (p1 === p2) p1 = ABILITIES.find(a => a.key !== p2).key;
    res[p2] = Math.min(20, (Number(res[p2]) || 10) + 2);
    res[p1] = Math.min(20, (Number(res[p1]) || 10) + 1);
  }
  return res;
}

function applyRecommendedArray(d) {
  const cls = CLASS_MAP[d.classId];
  const prio = [...(cls?.primary || ['str'])];
  if (!prio.includes('con')) prio.push('con');
  if (!prio.includes('dex')) prio.push('dex');
  if (!prio.includes('wis')) prio.push('wis');
  ABILITIES.forEach(a => {
    if (!prio.includes(a.key)) prio.push(a.key);
  });
  const scores = {};
  prio.forEach((k, i) => {
    scores[k] = STANDARD_ARRAY[i];
  });
  d.baseScores = scores;
}

function syncBackgroundBonuses(d) {
  const bg = BACKGROUND_MAP[d.backgroundId];
  if (!bg) return;
  if (!d.bonusFreeMode) {
    if (!bg.abilities.includes(d.bonusPlus2)) d.bonusPlus2 = bg.abilities[0];
    if (!bg.abilities.includes(d.bonusPlus1) || d.bonusPlus1 === d.bonusPlus2) {
      d.bonusPlus1 = bg.abilities.find(k => k !== d.bonusPlus2) || bg.abilities[1];
    }
  }
}

export function renderGeneratorView(container, ctx) {
  const camp = store.getActiveCampaign();
  if (!camp) return;
  syncBackgroundBonuses(draft);

  container.innerHTML = `
    <div class="section-header">
      <div>
        <h1>Generador de Personajes (D&D 2024)</h1>
        <p class="section-subtitle">Crea un aventurero para <strong>${escapeHtml(camp.name)}</strong> siguiendo las reglas del Manual del Jugador 2024.</p>
      </div>
      <div class="section-actions">
        <button class="btn btn-ghost btn-sm" id="btn-gen-reset">Reiniciar asistente</button>
      </div>
    </div>

    <div class="wizard-shell">
      <div class="wizard-steps">
        ${STEPS.map(s => `
          <button class="wizard-step-btn ${draft.step === s.id ? 'active' : draft.step > s.id ? 'done' : ''}" data-goto-step="${s.id}">
            <span class="step-num">${draft.step > s.id ? '✓' : s.id + 1}</span>
            <span>${s.label}</span>
          </button>
        `).join('')}
      </div>

      <div class="wizard-body" id="wizard-body">
        ${renderStepContent(draft)}
      </div>

      <div class="wizard-footer">
        <button class="btn btn-secondary" id="btn-step-prev" ${draft.step === 0 ? 'disabled' : ''}>← Anterior</button>
        <div class="small muted">Paso ${draft.step + 1} de ${STEPS.length}</div>
        ${draft.step < STEPS.length - 1
          ? `<button class="btn btn-primary" id="btn-step-next">Siguiente →</button>`
          : `<button class="btn btn-success" id="btn-gen-finish">✓ Guardar Personaje en la Partida</button>`
        }
      </div>
    </div>
  `;

  container.querySelector('#btn-gen-reset')?.addEventListener('click', () => {
    draft = createInitialDraft();
    renderGeneratorView(container, ctx);
  });

  container.querySelectorAll('[data-goto-step]').forEach(btn => {
    btn.addEventListener('click', () => {
      draft.step = Number(btn.dataset.gotoStep);
      renderGeneratorView(container, ctx);
    });
  });

  container.querySelector('#btn-step-prev')?.addEventListener('click', () => {
    if (draft.step > 0) {
      draft.step -= 1;
      renderGeneratorView(container, ctx);
    }
  });

  container.querySelector('#btn-step-next')?.addEventListener('click', () => {
    if (draft.step === 0 && !draft.name.trim()) {
      ctx.showToast('Ponle un nombre a tu personaje antes de continuar.');
      container.querySelector('#gen-name')?.focus();
      return;
    }
    draft.step = Math.min(STEPS.length - 1, draft.step + 1);
    renderGeneratorView(container, ctx);
  });

  container.querySelector('#btn-gen-finish')?.addEventListener('click', () => {
    finalizeCharacter(ctx);
  });

  bindStepEvents(container, ctx);
}

function renderStepContent(d) {
  if (d.step === 0) {
    return `
      <h2 class="mb-1">1. ¿Quién es este aventurero?</h2>
      <p class="small muted mb-2">Empieza con el nombre del personaje, quién lo juega en la mesa y el nivel inicial.</p>

      <div class="field-grid mb-2">
        <div class="field">
          <label for="gen-name">Nombre del personaje *</label>
          <input class="input" id="gen-name" value="${escapeHtml(d.name)}" placeholder="Ej. Lyra, Thorin, Kael...">
        </div>
        <div class="field">
          <label for="gen-player">Jugador en la mesa</label>
          <input class="input" id="gen-player" value="${escapeHtml(d.playerName)}" placeholder="Ej. Mamá, Leo, Sofía...">
        </div>
        <div class="field">
          <label for="gen-level">Nivel inicial (1–20)</label>
          <input type="number" min="1" max="20" class="input" id="gen-level" value="${d.level}">
        </div>
      </div>

      <div class="field mb-2">
        <label>Color del emblema del personaje</label>
        <div class="color-swatch-row mt-1">
          ${AVATAR_COLORS.map(col => `
            <button type="button" class="color-swatch ${d.color === col ? 'selected' : ''}" style="background:${col};" data-gen-color="${col}"></button>
          `).join('')}
        </div>
      </div>

      <div class="field">
        <label for="gen-notes">Breve descripción o personalidad (opcional)</label>
        <textarea class="textarea" id="gen-notes" placeholder="Ej. Le encantan los dragones pequeños, siempre lleva una cuerda y nunca abandona a sus amigos...">${escapeHtml(d.notes)}</textarea>
      </div>
    `;
  }

  if (d.step === 1) {
    const selected = CLASS_MAP[d.classId];
    return `
      <h2 class="mb-1">2. Elige la Clase (12 Clases D&D 2024)</h2>
      <p class="small muted mb-2">En las reglas 2024, todas las clases desbloquean su subclase al nivel 3, y tanto Paladín como Explorador lanzan conjuros desde nivel 1.</p>

      <div class="option-grid mb-2">
        ${CLASSES_2024.map(c => `
          <button type="button" class="option-card ${d.classId === c.id ? 'selected' : ''}" data-pick-class="${c.id}">
            <div class="option-card-title">
              <span>${c.name}</span>
              <span class="tag">d${c.hitDie}</span>
            </div>
            <div class="option-card-meta">
              Principal: <strong>${c.primary.map(k => ABILITY_MAP[k].abbr).join(' / ')}</strong>
              ${c.weaponMasteries > 0 ? ` · ${c.weaponMasteries} Maestrías` : ''}
            </div>
            <div class="option-card-desc">${escapeHtml(c.summary)}</div>
          </button>
        `).join('')}
      </div>

      ${selected ? `
        <div class="card-subtle">
          <div class="flex-between mb-1">
            <h3>Detalles de ${selected.name}</h3>
            <span class="small muted">Salvaciones: ${selected.saves.map(k => ABILITY_MAP[k].abbr).join(', ')}</span>
          </div>
          <p class="small"><strong>Armaduras:</strong> ${selected.armorProf} · <strong>Armas:</strong> ${selected.weaponProf}</p>
          <p class="small mt-1"><strong>Rasgos de nivel 1:</strong> ${selected.level1Features.join(' · ')}</p>
          ${d.level >= 3 ? `
            <div class="field mt-2" style="max-width:340px;">
              <label for="gen-subclass">Subclase (disponible en nivel ${d.level})</label>
              <select class="select" id="gen-subclass">
                <option value="">— Elegir subclase —</option>
                ${selected.subclasses.map(sc => `<option value="${escapeHtml(sc)}" ${d.subclass === sc ? 'selected' : ''}>${escapeHtml(sc)}</option>`).join('')}
              </select>
            </div>
          ` : ''}
        </div>
      ` : ''}
    `;
  }

  if (d.step === 2) {
    return `
      <h2 class="mb-1">3. Elige el Trasfondo (Regla clave de D&D 2024)</h2>
      <p class="small muted mb-2">En D&D 2024 el <strong>Trasfondo</strong> otorga tus bonificadores de característica (+2/+1 o +1/+1/+1), tu <strong>Dote de Origen</strong> y 2 competencias de habilidad.</p>

      <div class="option-grid">
        ${BACKGROUNDS_2024.map(b => {
          const feat = ORIGIN_FEAT_MAP[b.featId];
          const abText = b.abilities.map(k => ABILITY_MAP[k].abbr).join(', ');
          const skText = b.skills.map(k => SKILL_MAP[k].name).join(', ');
          return `
            <button type="button" class="option-card ${d.backgroundId === b.id ? 'selected' : ''}" data-pick-bg="${b.id}">
              <div class="option-card-title">
                <span>${b.name}</span>
                <span class="tag tag-gold">${abText}</span>
              </div>
              <div class="option-card-meta">Dote: <strong>${escapeHtml(feat?.name || '')}</strong></div>
              <div class="option-card-desc">Habilidades: ${skText}. ${escapeHtml(b.desc)}</div>
            </button>
          `;
        }).join('')}
      </div>
    `;
  }

  if (d.step === 3) {
    const selSp = SPECIES_MAP[d.speciesId];
    return `
      <h2 class="mb-1">4. Elige la Especie (10 Especies D&D 2024)</h2>
      <p class="small muted mb-2">Cada especie aporta velocidad, sentidos y rasgos únicos.</p>

      <div class="option-grid mb-2">
        ${SPECIES_2024.map(sp => `
          <button type="button" class="option-card ${d.speciesId === sp.id ? 'selected' : ''}" data-pick-species="${sp.id}">
            <div class="option-card-title">
              <span>${sp.name}</span>
              <span class="tag">${sp.speed} pies</span>
            </div>
            <div class="option-card-meta">${sp.size}${sp.darkvision ? ` · Visión Osc. ${sp.darkvision}p` : ''}</div>
            <div class="option-card-desc">${escapeHtml(sp.desc)}</div>
          </button>
        `).join('')}
      </div>

      ${selSp ? `
        <div class="card-subtle">
          <h3 class="mb-1">Rasgos de ${selSp.name}</h3>
          <ul style="margin:0;padding-left:1.15rem;" class="small">
            ${selSp.traits.map(t => `<li style="margin-bottom:0.2rem;">${escapeHtml(t)}</li>`).join('')}
          </ul>
          ${selSp.id === 'humano' ? `
            <div class="field mt-2" style="max-width:420px;">
              <label for="gen-human-feat">Rasgo Versátil (Humano): elige una Dote de Origen extra</label>
              <select class="select" id="gen-human-feat">
                ${ORIGIN_FEATS_2024.map(f => `<option value="${f.id}" ${d.humanExtraFeatId === f.id ? 'selected' : ''}>${escapeHtml(f.name)} — ${escapeHtml(f.desc.slice(0, 62))}…</option>`).join('')}
              </select>
            </div>
          ` : ''}
        </div>
      ` : ''}
    `;
  }

  if (d.step === 4) {
    const bg = BACKGROUND_MAP[d.backgroundId];
    const cls = CLASS_MAP[d.classId];
    const finals = computeFinalAbilities(d);
    const pbSpent = ABILITIES.reduce((acc, a) => acc + (POINT_BUY_COSTS[d.baseScores[a.key]] ?? 0), 0);
    const bonusChoices = d.bonusFreeMode ? ABILITIES.map(a => a.key) : (bg?.abilities || ['str', 'dex', 'con']);

    return `
      <div class="flex-between mb-1" style="flex-wrap:wrap;">
        <div>
          <h2>5. Características y Bonos de Trasfondo</h2>
          <p class="small muted">Usa Matriz Estándar, Compra de Puntos o introduce directamente tus <strong>dados tirados en la mesa</strong>.</p>
        </div>
        <button type="button" class="btn btn-secondary btn-sm" id="btn-auto-scores">✨ Sugerir reparto para ${escapeHtml(cls?.name || '')}</button>
      </div>

      <div class="flex-row mb-2">
        <button type="button" class="btn btn-sm ${d.scoreMethod === 'standard' ? 'btn-primary' : 'btn-secondary'}" data-score-method="standard">Matriz Estándar (15,14,13,12,10,8)</button>
        <button type="button" class="btn btn-sm ${d.scoreMethod === 'pointbuy' ? 'btn-primary' : 'btn-secondary'}" data-score-method="pointbuy">Compra de Puntos (${27 - pbSpent} / 27)</button>
        <button type="button" class="btn btn-sm ${d.scoreMethod === 'manual' ? 'btn-primary' : 'btn-secondary'}" data-score-method="manual">Tiradas en Mesa (Manual)</button>
      </div>

      <div class="abilities-grid">
        ${ABILITIES.map(ab => {
          const base = Number(d.baseScores[ab.key]) || 10;
          const fin = finals[ab.key];
          const diff = fin - base;
          return `
            <div class="ability-box">
              <div class="ability-abbr">${ab.name}</div>
              <div class="ability-mod">${formatMod(abilityMod(fin))}</div>
              <div class="small muted mb-1">Total: <strong>${fin}</strong>${diff > 0 ? ` <span style="color:var(--accent-hp);">(+${diff})</span>` : ''}</div>
              ${d.scoreMethod === 'pointbuy' ? `
                <div class="flex-row" style="justify-content:center;gap:0.25rem;">
                  <button type="button" class="btn btn-secondary btn-xs" data-pb-key="${ab.key}" data-pb-delta="-1" ${base <= 8 ? 'disabled' : ''}>-</button>
                  <strong class="tabular" style="min-width:24px;">${base}</strong>
                  <button type="button" class="btn btn-secondary btn-xs" data-pb-key="${ab.key}" data-pb-delta="1" ${base >= 15 ? 'disabled' : ''}>+</button>
                </div>
              ` : `
                <input type="number" min="3" max="20" class="ability-score-input" data-base-score="${ab.key}" value="${base}">
              `}
            </div>
          `;
        }).join('')}
      </div>

      <div class="card-subtle">
        <div class="flex-between mb-1" style="flex-wrap:wrap;">
          <h3>Bonificadores de Trasfondo (${escapeHtml(bg?.name || '')})</h3>
          <label class="small flex-row" style="cursor:pointer;">
            <input type="checkbox" id="chk-bonus-free" ${d.bonusFreeMode ? 'checked' : ''}> Permitir cualquier característica (regla de casa)
          </label>
        </div>

        <div class="flex-row mb-1">
          <button type="button" class="btn btn-xs ${d.bonusMode === '2_1' ? 'btn-primary' : 'btn-secondary'}" data-bonus-mode="2_1">+2 a una y +1 a otra</button>
          <button type="button" class="btn btn-xs ${d.bonusMode === '1_1_1' ? 'btn-primary' : 'btn-secondary'}" data-bonus-mode="1_1_1">+1 a las tres del trasfondo (${(bg?.abilities || []).map(k => ABILITY_MAP[k].abbr).join(', ')})</button>
        </div>

        ${d.bonusMode === '2_1' ? `
          <div class="field-grid" style="max-width:440px;">
            <div class="field">
              <label for="sel-plus2">Característica con +2</label>
              <select class="select input-sm" id="sel-plus2">
                ${bonusChoices.map(k => `<option value="${k}" ${d.bonusPlus2 === k ? 'selected' : ''}>${ABILITY_MAP[k].name}</option>`).join('')}
              </select>
            </div>
            <div class="field">
              <label for="sel-plus1">Característica con +1</label>
              <select class="select input-sm" id="sel-plus1">
                ${bonusChoices.filter(k => k !== d.bonusPlus2).map(k => `<option value="${k}" ${d.bonusPlus1 === k ? 'selected' : ''}>${ABILITY_MAP[k].name}</option>`).join('')}
              </select>
            </div>
          </div>
        ` : ''}
      </div>
    `;
  }

  // Paso 5: Habilidades y Resumen
  const cls = CLASS_MAP[d.classId];
  const bg = BACKGROUND_MAP[d.backgroundId];
  const sp = SPECIES_MAP[d.speciesId];
  const finals = computeFinalAbilities(d);
  const mods = Object.fromEntries(ABILITIES.map(a => [a.key, abilityMod(finals[a.key])]));
  const feats = [bg?.featId, d.speciesId === 'humano' ? d.humanExtraFeatId : null].filter(Boolean);
  const maxHp = calcSuggestedMaxHp(d.classId, d.speciesId, feats, d.level, finals.con);
  const ac = cls ? cls.defaultAC(mods) : 10 + mods.dex;

  const bgSkills = bg?.skills || [];
  const maxClassPicks = (cls?.skillCount || 2) + (d.speciesId === 'humano' ? 1 : 0);
  const availableChoices = d.speciesId === 'humano'
    ? SKILLS.map(s => s.key)
    : (cls?.skillChoices || SKILLS.map(s => s.key));

  return `
    <h2 class="mb-1">6. Habilidades y Resumen Final</h2>
    <p class="small muted mb-2">Tu trasfondo ya otorga <strong>${bgSkills.map(k => SKILL_MAP[k].name).join(' y ')}</strong>. Elige hasta <strong>${maxClassPicks}</strong> habilidades adicionales (${d.speciesId === 'humano' ? 'incluye +1 de Humano' : 'de tu clase'}).</p>

    <div class="sheet-two-col">
      <div class="card-subtle">
        <div class="flex-between mb-1">
          <h3>Elige habilidades (${d.chosenSkills.length} / ${maxClassPicks})</h3>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:0.35rem;">
          ${SKILLS.filter(s => availableChoices.includes(s.key) || bgSkills.includes(s.key)).map(sk => {
            const fromBg = bgSkills.includes(sk.key);
            const checked = fromBg || d.chosenSkills.includes(sk.key);
            const disabled = fromBg || (!checked && d.chosenSkills.length >= maxClassPicks);
            return `
              <label style="display:flex;align-items:center;gap:0.4rem;font-size:0.84rem;padding:0.25rem;cursor:${disabled ? 'default' : 'pointer'};opacity:${disabled && !checked ? '0.5' : '1'};">
                <input type="checkbox" data-pick-skill="${sk.key}" ${checked ? 'checked' : ''} ${disabled ? 'disabled' : ''}>
                <span>${sk.name} ${fromBg ? '<span class="muted">(Trasf.)</span>' : ''}</span>
              </label>
            `;
          }).join('')}
        </div>
      </div>

      <div class="card-subtle">
        <h3 class="mb-1">Resumen del Personaje</h3>
        <p style="font-family:var(--font-display);font-size:1.2rem;font-weight:700;">${escapeHtml(d.name || 'Sin nombre')}</p>
        <p class="small muted mb-2">${escapeHtml(sp?.name || '')} · ${escapeHtml(cls?.name || '')} Nv. ${d.level}${d.subclass ? ` (${escapeHtml(d.subclass)})` : ''} · ${escapeHtml(bg?.name || '')}${d.playerName ? ` · Jugador: ${escapeHtml(d.playerName)}` : ''}</p>

        <div class="stat-strip mb-2">
          <div class="stat-chip">
            <div class="stat-chip-val">${maxHp}</div>
            <div class="stat-chip-lbl">PG Máx.</div>
          </div>
          <div class="stat-chip">
            <div class="stat-chip-val">${ac}</div>
            <div class="stat-chip-lbl">CA Est.</div>
          </div>
          <div class="stat-chip">
            <div class="stat-chip-val">${formatMod(profBonus(d.level))}</div>
            <div class="stat-chip-lbl">Comp.</div>
          </div>
          <div class="stat-chip">
            <div class="stat-chip-val">${sp?.speed || 30}p</div>
            <div class="stat-chip-lbl">Vel.</div>
          </div>
        </div>

        <p class="small mb-1"><strong>Características:</strong> ${ABILITIES.map(a => `${a.abbr} ${finals[a.key]} (${formatMod(mods[a.key])})`).join(' · ')}</p>
        <p class="small mb-1"><strong>Dotes de Origen:</strong> ${feats.map(fid => ORIGIN_FEAT_MAP[fid]?.name).filter(Boolean).join(', ')}</p>
        <p class="small muted">Podrás editar cualquier valor, conjuro o arma en la Hoja Completa cuando quieras.</p>
      </div>
    </div>
  `;
}

function bindStepEvents(container, ctx) {
  // Paso 0
  container.querySelector('#gen-name')?.addEventListener('input', (e) => { draft.name = e.target.value; });
  container.querySelector('#gen-player')?.addEventListener('input', (e) => { draft.playerName = e.target.value; });
  container.querySelector('#gen-level')?.addEventListener('change', (e) => {
    draft.level = Math.max(1, Math.min(20, parseInt(e.target.value, 10) || 1));
  });
  container.querySelector('#gen-notes')?.addEventListener('input', (e) => { draft.notes = e.target.value; });
  container.querySelectorAll('[data-gen-color]').forEach(btn => {
    btn.addEventListener('click', () => {
      draft.color = btn.dataset.genColor;
      renderGeneratorView(container, ctx);
    });
  });

  // Paso 1
  container.querySelectorAll('[data-pick-class]').forEach(btn => {
    btn.addEventListener('click', () => {
      draft.classId = btn.dataset.pickClass;
      draft.subclass = '';
      draft.chosenSkills = [];
      applyRecommendedArray(draft);
      renderGeneratorView(container, ctx);
    });
  });
  container.querySelector('#gen-subclass')?.addEventListener('change', (e) => { draft.subclass = e.target.value; });

  // Paso 2
  container.querySelectorAll('[data-pick-bg]').forEach(btn => {
    btn.addEventListener('click', () => {
      draft.backgroundId = btn.dataset.pickBg;
      syncBackgroundBonuses(draft);
      // Limpiar habilidades duplicadas con el trasfondo
      const bgSkills = BACKGROUND_MAP[draft.backgroundId]?.skills || [];
      draft.chosenSkills = draft.chosenSkills.filter(k => !bgSkills.includes(k));
      renderGeneratorView(container, ctx);
    });
  });

  // Paso 3
  container.querySelectorAll('[data-pick-species]').forEach(btn => {
    btn.addEventListener('click', () => {
      draft.speciesId = btn.dataset.pickSpecies;
      renderGeneratorView(container, ctx);
    });
  });
  container.querySelector('#gen-human-feat')?.addEventListener('change', (e) => { draft.humanExtraFeatId = e.target.value; });

  // Paso 4
  container.querySelector('#btn-auto-scores')?.addEventListener('click', () => {
    draft.scoreMethod = 'standard';
    applyRecommendedArray(draft);
    renderGeneratorView(container, ctx);
  });

  container.querySelectorAll('[data-score-method]').forEach(btn => {
    btn.addEventListener('click', () => {
      draft.scoreMethod = btn.dataset.scoreMethod;
      if (draft.scoreMethod === 'pointbuy') {
        ABILITIES.forEach(a => {
          draft.baseScores[a.key] = Math.max(8, Math.min(15, draft.baseScores[a.key] || 10));
        });
      }
      renderGeneratorView(container, ctx);
    });
  });

  container.querySelectorAll('[data-base-score]').forEach(inp => {
    inp.addEventListener('change', () => {
      const k = inp.dataset.baseScore;
      draft.baseScores[k] = Math.max(3, Math.min(20, parseInt(inp.value, 10) || 10));
      renderGeneratorView(container, ctx);
    });
  });

  container.querySelectorAll('[data-pb-key]').forEach(btn => {
    btn.addEventListener('click', () => {
      const k = btn.dataset.pbKey;
      const delta = Number(btn.dataset.pbDelta);
      const curr = draft.baseScores[k];
      const next = curr + delta;
      if (next < 8 || next > 15) return;
      const spent = ABILITIES.reduce((acc, a) => acc + (POINT_BUY_COSTS[draft.baseScores[a.key]] ?? 0), 0);
      const newCost = spent - POINT_BUY_COSTS[curr] + POINT_BUY_COSTS[next];
      if (newCost > 27) {
        ctx.showToast('No te quedan suficientes puntos (máx. 27).');
        return;
      }
      draft.baseScores[k] = next;
      renderGeneratorView(container, ctx);
    });
  });

  container.querySelector('#chk-bonus-free')?.addEventListener('change', (e) => {
    draft.bonusFreeMode = e.target.checked;
    syncBackgroundBonuses(draft);
    renderGeneratorView(container, ctx);
  });

  container.querySelectorAll('[data-bonus-mode]').forEach(btn => {
    btn.addEventListener('click', () => {
      draft.bonusMode = btn.dataset.bonusMode;
      renderGeneratorView(container, ctx);
    });
  });

  container.querySelector('#sel-plus2')?.addEventListener('change', (e) => {
    draft.bonusPlus2 = e.target.value;
    if (draft.bonusPlus1 === draft.bonusPlus2) {
      const bg = BACKGROUND_MAP[draft.backgroundId];
      const pool = draft.bonusFreeMode ? ABILITIES.map(a => a.key) : (bg?.abilities || ['str', 'dex', 'con']);
      draft.bonusPlus1 = pool.find(k => k !== draft.bonusPlus2) || 'con';
    }
    renderGeneratorView(container, ctx);
  });

  container.querySelector('#sel-plus1')?.addEventListener('change', (e) => {
    draft.bonusPlus1 = e.target.value;
    renderGeneratorView(container, ctx);
  });

  // Paso 5
  container.querySelectorAll('[data-pick-skill]').forEach(chk => {
    chk.addEventListener('change', () => {
      const k = chk.dataset.pickSkill;
      if (chk.checked) {
        if (!draft.chosenSkills.includes(k)) draft.chosenSkills.push(k);
      } else {
        draft.chosenSkills = draft.chosenSkills.filter(x => x !== k);
      }
      renderGeneratorView(container, ctx);
    });
  });
}

function finalizeCharacter(ctx) {
  const name = draft.name.trim() || 'Aventurero sin nombre';
  const cls = CLASS_MAP[draft.classId];
  const bg = BACKGROUND_MAP[draft.backgroundId];
  const sp = SPECIES_MAP[draft.speciesId];

  const abilities = computeFinalAbilities(draft);
  const mods = Object.fromEntries(ABILITIES.map(a => [a.key, abilityMod(abilities[a.key])]));
  const originFeats = [bg?.featId, draft.speciesId === 'humano' ? draft.humanExtraFeatId : null].filter(Boolean);

  const maxHp = calcSuggestedMaxHp(draft.classId, draft.speciesId, originFeats, draft.level, abilities.con);
  const ac = cls ? cls.defaultAC(mods) : 10 + mods.dex;

  const savingThrows = {};
  (cls?.saves || []).forEach(k => { savingThrows[k] = true; });

  const skills = {};
  (bg?.skills || []).forEach(k => { skills[k] = 1; });
  draft.chosenSkills.forEach(k => { skills[k] = 1; });

  const resources = [];
  if (cls?.defaultResource) {
    const maxVal = cls.id === 'paladin'
      ? 5 * draft.level
      : cls.id === 'bardo'
        ? Math.max(1, mods.cha)
        : cls.defaultResource.max;
    resources.push({
      id: uid('res'),
      name: cls.defaultResource.name,
      max: Math.max(1, maxVal),
      current: Math.max(1, maxVal),
      recharge: cls.defaultResource.recharge
    });
  }
  if (originFeats.includes('afortunado')) {
    const pb = profBonus(draft.level);
    resources.push({
      id: uid('res'),
      name: 'Puntos de Suerte (Afortunado)',
      max: pb,
      current: pb,
      recharge: 'long'
    });
  }

  const starter = STARTER_SPELLS_BY_CLASS[draft.classId] || { cantrips: [], prepared: [] };
  const cantrips = [...starter.cantrips];
  const preparedSpells = [...starter.prepared];

  // Dote Iniciado en la Magia (2024) añade trucos y 1 conjuro de nivel 1
  if (originFeats.includes('iniciado_mago')) {
    if (!cantrips.includes('luz')) cantrips.push('luz');
    if (!cantrips.includes('mano-mago')) cantrips.push('mano-mago');
    if (!preparedSpells.includes('escudo')) preparedSpells.push('escudo');
  }
  if (originFeats.includes('iniciado_clerigo')) {
    if (!cantrips.includes('guia')) cantrips.push('guia');
    if (!cantrips.includes('llama-sagrada')) cantrips.push('llama-sagrada');
    if (!preparedSpells.includes('bendicion')) preparedSpells.push('bendicion');
  }
  if (originFeats.includes('iniciado_druida')) {
    if (!cantrips.includes('guia')) cantrips.push('guia');
    if (!cantrips.includes('producir-llama')) cantrips.push('producir-llama');
    if (!preparedSpells.includes('buenas-bayas')) preparedSpells.push('buenas-bayas');
  }

  const newChar = {
    id: uid('char'),
    name,
    playerName: draft.playerName.trim(),
    color: draft.color,
    level: draft.level,
    classId: draft.classId,
    subclass: draft.subclass,
    backgroundId: draft.backgroundId,
    speciesId: draft.speciesId,
    originFeats,
    abilities,
    savingThrows,
    skills,
    ac,
    speed: sp?.speed || 30,
    initiativeBonus: 0,
    hp: { current: maxHp, max: maxHp, temp: 0 },
    hitDice: { die: cls?.hitDie || 8, total: draft.level, used: 0 },
    deathSaves: { successes: 0, failures: 0 },
    heroicInspiration: draft.speciesId === 'humano',
    spellAbility: cls?.spellAbility || (originFeats.includes('iniciado_mago') ? 'int' : (originFeats.includes('iniciado_clerigo') || originFeats.includes('iniciado_druida')) ? 'wis' : null),
    spellSlots: buildSpellSlotsForClass(draft.classId, draft.level),
    cantrips,
    preparedSpells,
    customSpells: [],
    concentratingSpell: null,
    castLog: [],
    resources,
    conditions: [],
    attacks: structuredClone(cls?.defaultAttacks || []),
    spellsText: '',
    featuresText: (cls?.level1Features || []).map(f => `• ${f}`).join('\n'),
    equipment: `${cls?.startingGear || ''}${bg?.tool ? `\n• Herramienta de trasfondo: ${bg.tool}` : ''}`,
    coins: { cp: 0, sp: 0, ep: 0, gp: 15, pp: 0 },
    notes: draft.notes.trim()
  };

  store.mutateActiveCampaign(c => {
    c.characters.push(newChar);
  });

  draft = createInitialDraft();
  ctx.showToast(`¡${newChar.name} se ha unido a la partida!`);
  ctx.navigate('party');
}
