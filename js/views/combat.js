/**
 * Vista: Tablero Completo de Combate D&D 5e (2024)
 * - Fase 1: Pedir Iniciativas (guía al DM antes de empezar Ronda 1)
 * - Fase 2: Combate Activo con Rondas exactas (salta enemigos derrotados, cuenta 6s/ronda)
 * - Tablero Táctico (cuadrícula 5p/casilla, movimiento, muros y cálculo automático de cobertura)
 * - Duración de Hechizos y Efectos Activos + Alertas automáticas de Prueba de Concentración
 * - Panel de Turno Activo (ataques, conjuros, espacios, recursos y tácticas sin salir de Combate)
 */
import { store } from '../store.js';
import { CLASS_MAP, CONDITIONS_2024, getResourceHelp } from '../rules2024.js';
import { SPELL_MAP } from '../spells2024.js';
import {
  addActiveEffectToCampaign,
  advanceCampaignEffects,
  calcAttackBonus,
  calcConcentrationDC,
  calcInitiative,
  dropHeroConcentration,
  escapeHtml,
  formatDurationRounds,
  formatMod,
  getSaveMod,
  getSpeed,
  hpHealthClass,
  uid
} from '../utils.js';
import { openCharacterSheetModal } from './party.js';
import {
  autoPlaceCombatantsOnGrid,
  bindCombatGridEvents,
  renderCombatGridSection,
  resetGridMeasurement,
  setSelectedGridToken
} from './combatGrid.js';

const CONCENTRATION_BREAKING_CONDS = ['incapacitado', 'aturdido', 'inconsciente', 'paralizado', 'petrificado'];

function getHeroForCombatant(camp, cmb) {
  if (!cmb?.characterId) return null;
  return (camp.characters || []).find(h => h.id === cmb.characterId) || null;
}

function ensureTurnState(cmb) {
  if (!cmb.turnState) {
    cmb.turnState = { action: false, bonus: false, reaction: false, move: false };
  }
  return cmb.turnState;
}

function getAllSpellsMap(hero) {
  const map = { ...SPELL_MAP };
  (hero.customSpells || []).forEach(s => { map[s.id] = s; });
  return map;
}

function pushCombatLog(camp, text) {
  camp.combat.log = Array.isArray(camp.combat.log) ? camp.combat.log : [];
  camp.combat.log.unshift({ id: uid('log'), round: camp.combat.round || 1, text });
  if (camp.combat.log.length > 30) camp.combat.log.length = 30;
}

function isSkippedCombatant(cmb) {
  // Saltamos enemigos derrotados a 0 PG, pero SÍ nos detenemos en héroes a 0 PG (Salvaciones de Muerte)
  return cmb.type === 'foe' && (Number(cmb.hp) || 0) <= 0;
}

function formatCombatElapsed(round) {
  const sec = Math.max(0, (Math.max(1, Number(round) || 1) - 1) * 6);
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function renderCombatView(container, ctx) {
  const camp = store.getActiveCampaign();
  if (!camp) return;

  const combat = camp.combat;
  const list = combat.combatants || [];
  const phase = list.length === 0 ? 'setup' : (combat.phase || 'active');

  if (list.length > 0 && (combat.activeIndex < 0 || combat.activeIndex >= list.length)) {
    combat.activeIndex = 0;
  }

  const activeCmb = phase === 'active' ? (list[combat.activeIndex] || null) : null;
  const activeHero = activeCmb ? getHeroForCombatant(camp, activeCmb) : null;
  const log = Array.isArray(combat.log) ? combat.log : [];
  const effects = Array.isArray(camp.activeEffects) ? camp.activeEffects : [];
  const pendingConc = combat.pendingConcentration || null;

  container.innerHTML = `
    <div class="section-header">
      <div>
        <h1>Combate y Tablero Táctico</h1>
        <p class="section-subtitle">Pide iniciativas, controla rondas y turnos, mueve fichas en la cuadrícula con cobertura automática y controla duraciones de conjuros.</p>
      </div>
      <div class="section-actions">
        <button class="btn btn-secondary btn-sm" id="btn-load-party">+ Cargar Grupo</button>
        ${list.length > 0 && phase === 'active' ? `<button class="btn btn-secondary btn-sm" id="btn-reopen-setup">🎲 Pedir Iniciativas</button>` : ''}
        ${list.length > 0 ? `<button class="btn btn-danger btn-sm" id="btn-clear-foes">Terminar Combate</button>` : ''}
      </div>
    </div>

    <!-- Alerta prioritaria de Prueba de Concentración -->
    ${pendingConc ? renderConcentrationAlertBanner(pendingConc, camp) : ''}

    <!-- Barra de Hechizos y Efectos con Duración Activos -->
    ${renderActiveEffectsBar(effects)}

    ${list.length === 0 ? `
      <div class="empty-state mb-2">
        <h3>La mesa está en calma</h3>
        <p>Pulsa <strong>"+ Cargar Grupo"</strong> y añade los enemigos abajo, o lanza un encuentro completo directamente desde la pestaña <strong>Guía del Máster</strong>.</p>
        <div class="flex-row" style="justify-content:center;">
          <button class="btn btn-primary" id="btn-empty-load-party">+ Cargar Grupo</button>
          ${camp.adventureId ? `<button class="btn btn-secondary" id="btn-goto-dm-from-combat">📖 Abrir Guía del Máster</button>` : ''}
        </div>
      </div>
    ` : phase === 'setup' ? renderInitiativeSetupPhase(list, camp) : `
      <!-- Barra de Rondas y Turnos -->
      <div class="combat-toolbar">
        <div class="flex-row" style="gap:0.75rem;flex-wrap:wrap;">
          <div class="round-badge">
            <span class="tag tag-gold">Ronda ${combat.round}</span>
            <span class="tag">Turno ${combat.activeIndex + 1} de ${list.length}</span>
            <span class="tag" title="Cada ronda dura 6 segundos en D&D">⏱ ${formatCombatElapsed(combat.round)}</span>
          </div>
          ${activeCmb ? `<span class="small">Turno de: <strong style="color:var(--accent-primary);font-size:1rem;">${escapeHtml(activeCmb.name)}</strong></span>` : ''}
        </div>
        <div class="flex-row">
          <button class="btn btn-secondary btn-sm" id="btn-prev-turn">← Anterior</button>
          <button class="btn btn-primary" id="btn-next-turn">Siguiente Turno →</button>
          <button class="btn btn-ghost btn-sm" id="btn-sort-init" title="Reordenar por iniciativa actual">↓ Ordenar</button>
        </div>
      </div>

      <!-- Tablero Táctico (Cuadrícula 5 pies + Cobertura automática) -->
      ${renderCombatGridSection(camp, activeCmb)}

      <!-- Panel interactivo del Turno Activo -->
      ${activeCmb ? renderActiveTurnPanel(activeCmb, activeHero, combat.round) : ''}

      <!-- Lista completa de orden de iniciativa -->
      <div class="combat-list mb-2">
        ${list.map((cmb, idx) => renderCombatantRow(cmb, idx, idx === combat.activeIndex, getHeroForCombatant(camp, cmb))).join('')}
      </div>
    `}

    <!-- Formulario rápido para añadir enemigos o aliados en cualquier momento -->
    <div class="card mb-2">
      <form id="add-combatant-form" style="display:grid;grid-template-columns:1.5fr 72px 78px 74px 74px 106px 1.4fr auto;gap:0.55rem;align-items:end;">
        <div class="field">
          <label for="cmb-name">Añadir enemigo o aliado</label>
          <input class="input input-sm" id="cmb-name" placeholder="Ej. Trasgo, Lobo, Guardia..." required>
        </div>
        <div class="field">
          <label for="cmb-count">Cant.</label>
          <input type="number" min="1" max="12" class="input input-sm input-number-center" id="cmb-count" value="1">
        </div>
        <div class="field">
          <label for="cmb-init">Inic.</label>
          <input type="number" class="input input-sm input-number-center" id="cmb-init" value="10">
        </div>
        <div class="field">
          <label for="cmb-hp">PG</label>
          <input type="number" min="1" class="input input-sm input-number-center" id="cmb-hp" value="12">
        </div>
        <div class="field">
          <label for="cmb-ac">CA</label>
          <input type="number" min="1" class="input input-sm input-number-center" id="cmb-ac" value="13">
        </div>
        <div class="field">
          <label for="cmb-type">Bando</label>
          <select class="select input-sm" id="cmb-type">
            <option value="foe">Enemigo</option>
            <option value="ally">Aliado</option>
          </select>
        </div>
        <div class="field">
          <label for="cmb-note">Ataques / Táctica (opcional)</label>
          <input class="input input-sm" id="cmb-note" placeholder="Ej. Cimitarra +4 (1d6+2)">
        </div>
        <button class="btn btn-primary btn-sm" type="submit">+ Añadir</button>
      </form>
    </div>

    ${log.length > 0 ? `
      <div class="card-subtle">
        <div class="flex-between mb-1">
          <strong class="small">Registro del combate (últimas acciones)</strong>
          <button class="btn btn-ghost btn-xs" id="btn-clear-log">Limpiar</button>
        </div>
        <div class="combat-log-list">
          ${log.slice(0, 10).map(item => `
            <div class="combat-log-item small">
              <span class="tag">R${item.round}</span>
              <span>${escapeHtml(item.text)}</span>
            </div>
          `).join('')}
        </div>
      </div>
    ` : ''}
  `;

  bindConcentrationBannerEvents(container, ctx);
  bindActiveEffectsEvents(container, ctx);
  bindCombatToolbarEvents(container, camp, ctx);

  if (phase === 'setup' && list.length > 0) {
    bindInitiativeSetupEvents(container, ctx);
  } else if (phase === 'active' && list.length > 0) {
    bindCombatGridEvents(container, camp, activeCmb, ctx, pushCombatLog);
    if (activeCmb) bindActiveTurnPanelEvents(container, activeCmb, activeHero, ctx);
    bindCombatantRowEvents(container, ctx);
  }
}

/* ==========================================================================
   Fase 1: Pedir Iniciativas (Paso guiado antes de Ronda 1)
   ========================================================================== */

function renderInitiativeSetupPhase(list, camp) {
  return `
    <section class="card init-setup-card mb-2">
      <div class="flex-between mb-1" style="flex-wrap:wrap;gap:0.65rem;">
        <div>
          <span class="tag tag-gold">Paso 1 de 2 · Preparación del Combate</span>
          <h2 style="margin-top:0.35rem;">🎲 ¡Pedid Iniciativa en la Mesa!</h2>
          <p class="small muted">Que cada jugador tire <strong>1d20 + su bono de iniciativa</strong> en la mesa y anota aquí los totales. Después pulsa el botón verde para ordenar automáticamente y empezar la Ronda 1.</p>
        </div>
        <div class="flex-row">
          <button class="btn btn-secondary btn-sm" id="btn-roll-foe-init" title="Tira 1d20 automático solo para los enemigos">🎲 Tirar iniciativa enemigos</button>
          <button class="btn btn-success" id="btn-start-combat-sorted">▶ Ordenar y Empezar Ronda 1</button>
        </div>
      </div>

      <div class="init-setup-grid mt-2">
        ${list.map(cmb => {
          const hero = getHeroForCombatant(camp, cmb);
          const tagCls = cmb.type === 'hero' ? 'tag-hero' : cmb.type === 'ally' ? 'tag-ally' : 'tag-foe';
          const tagLbl = cmb.type === 'hero' ? (hero?.playerName || 'Héroe') : cmb.type === 'ally' ? 'Aliado' : 'Enemigo';
          return `
            <div class="init-setup-row" data-setup-id="${cmb.id}">
              <div>
                <div class="flex-row" style="gap:0.4rem;">
                  <strong>${escapeHtml(cmb.name)}</strong>
                  <span class="tag ${tagCls}">${escapeHtml(tagLbl)}</span>
                </div>
                <div class="small muted">
                  CA ${cmb.ac} · ${cmb.hp}/${cmb.maxHp} PG
                  ${cmb.type === 'hero' ? ` · Bono Inic.: <strong>${formatMod(cmb.initBonus)}</strong>` : ''}
                </div>
              </div>
              <div class="flex-row" style="gap:0.4rem;">
                <label class="small muted" for="setup-init-${cmb.id}">Total:</label>
                <input type="number" id="setup-init-${cmb.id}" class="init-input" data-setup-init="${cmb.id}" value="${cmb.initiative === '' || cmb.initiative === undefined ? '' : cmb.initiative}" placeholder="d20">
                <button class="btn btn-ghost btn-xs" data-setup-del="${cmb.id}" title="Quitar">✕</button>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    </section>
  `;
}

function bindInitiativeSetupEvents(container, ctx) {
  container.querySelectorAll('[data-setup-init]').forEach(inp => {
    inp.addEventListener('change', () => {
      const id = inp.dataset.setupInit;
      const val = inp.value === '' ? 0 : (parseInt(inp.value, 10) || 0);
      store.mutateActiveCampaign(c => {
        const t = c.combat.combatants.find(x => x.id === id);
        if (t) t.initiative = val;
      });
    });
  });

  container.querySelectorAll('[data-setup-del]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.setupDel;
      store.mutateActiveCampaign(c => {
        c.combat.combatants = c.combat.combatants.filter(x => x.id !== id);
      });
    });
  });

  container.querySelector('#btn-roll-foe-init')?.addEventListener('click', () => {
    store.mutateActiveCampaign(c => {
      c.combat.combatants.forEach(cmb => {
        if (cmb.type === 'foe') {
          cmb.initiative = Math.floor(Math.random() * 20) + 1 + (Number(cmb.initBonus) || 0);
        }
      });
    });
    ctx.showToast('Iniciativa tirada automáticamente para los enemigos.');
  });

  container.querySelector('#btn-start-combat-sorted')?.addEventListener('click', () => {
    // Recoger cualquier valor tecleado que aún no disparara change
    const typed = {};
    container.querySelectorAll('[data-setup-init]').forEach(inp => {
      typed[inp.dataset.setupInit] = inp.value === '' ? 0 : (parseInt(inp.value, 10) || 0);
    });

    store.mutateActiveCampaign(c => {
      c.combat.combatants.forEach(cmb => {
        if (typed[cmb.id] !== undefined) cmb.initiative = typed[cmb.id];
        cmb.turnState = { action: false, bonus: false, reaction: false, move: false };
        cmb.movedFeetThisTurn = 0;
      });
      c.combat.combatants.sort((a, b) => {
        const diff = (Number(b.initiative) || 0) - (Number(a.initiative) || 0);
        if (diff !== 0) return diff;
        return (Number(b.initBonus) || 0) - (Number(a.initBonus) || 0);
      });
      c.combat.phase = 'active';
      c.combat.round = 1;
      c.combat.activeIndex = 0;
      c.combat.pendingConcentration = null;
      autoPlaceCombatantsOnGrid(c.combat, false);
      const first = c.combat.combatants[0];
      if (first) setSelectedGridToken(first.id);
      pushCombatLog(c, `¡Comienza el combate! Ronda 1 · Abre turno ${first?.name || ''}.`);
    });
    ctx.showToast('¡Iniciativa ordenada! Empieza la Ronda 1.');
  });
}

/* ==========================================================================
   Banner de Prueba de Concentración + Barra de Efectos / Duraciones Activas
   ========================================================================== */

function renderConcentrationAlertBanner(pending, camp) {
  const hero = (camp.characters || []).find(h => h.id === pending.heroId);
  const conSave = hero ? formatMod(getSaveMod(hero, 'con')) : '+0';
  return `
    <div class="conc-alert-banner mb-2">
      <div>
        <div class="flex-row" style="gap:0.45rem;">
          <strong style="color:var(--accent-primary);">⚠ ¡Prueba de Concentración para ${escapeHtml(pending.heroName)}!</strong>
          <span class="tag tag-foe">CD ${pending.dc}</span>
          <span class="tag">Salvación CON: ${conSave}</span>
        </div>
        <p class="small mt-1">
          Recibió <strong>${pending.damage} de daño</strong> mientras mantenía <strong>${escapeHtml(pending.spellName)}</strong>.
          Tira <strong>1d20 ${conSave}</strong> en la mesa: si saca <strong>${pending.dc} o más</strong>, lo mantiene; si falla, el conjuro termina al instante.
        </p>
      </div>
      <div class="flex-row" style="gap:0.4rem;">
        <button class="btn btn-success btn-sm" id="btn-conc-pass">✓ Superó (Mantiene)</button>
        <button class="btn btn-danger btn-sm" id="btn-conc-fail">✕ Falló (Pierde ${escapeHtml(pending.spellName)})</button>
      </div>
    </div>
  `;
}

function bindConcentrationBannerEvents(container, ctx) {
  container.querySelector('#btn-conc-pass')?.addEventListener('click', () => {
    let msg = '';
    store.mutateActiveCampaign(c => {
      const p = c.combat.pendingConcentration;
      if (p) {
        pushCombatLog(c, `${p.heroName} superó Concentración (CD ${p.dc}) y mantiene ${p.spellName}.`);
        msg = `${p.heroName} mantiene la concentración en ${p.spellName}.`;
      }
      c.combat.pendingConcentration = null;
    });
    if (msg) ctx.showToast(msg);
  });

  container.querySelector('#btn-conc-fail')?.addEventListener('click', () => {
    let msg = '';
    store.mutateActiveCampaign(c => {
      const p = c.combat.pendingConcentration;
      if (p) {
        dropHeroConcentration(c, p.heroId);
        pushCombatLog(c, `${p.heroName} falló Concentración (CD ${p.dc}) y perdió ${p.spellName}.`);
        msg = `Concentración perdida: ${p.spellName} ha terminado.`;
      }
      c.combat.pendingConcentration = null;
    });
    if (msg) ctx.showToast(msg);
  });
}

function renderActiveEffectsBar(effects) {
  return `
    <section class="card-subtle active-effects-bar mb-2">
      <div class="flex-between" style="flex-wrap:wrap;gap:0.5rem;">
        <div class="flex-row" style="gap:0.45rem;">
          <strong class="small">⏱ Conjuros y Efectos Activos (${effects.length})</strong>
          ${effects.length === 0 ? `<span class="small muted">Los conjuros con duración (ej. Armadura de Mago 8h, Bendición 1 min) aparecerán aquí automáticamente.</span>` : ''}
        </div>
        <div class="flex-row" style="gap:0.3rem;">
          <span class="small muted">Avanzar tiempo:</span>
          <button class="btn btn-secondary btn-xs" data-adv-time="10" title="Avanzar 1 minuto (10 rondas)">+1 min</button>
          <button class="btn btn-secondary btn-xs" data-adv-time="100" title="Avanzar 10 minutos (100 rondas)">+10 min</button>
          <button class="btn btn-secondary btn-xs" data-adv-time="600" title="Avanzar 1 hora (600 rondas)">+1 h</button>
          <button class="btn btn-ghost btn-xs" id="btn-add-custom-effect">+ Efecto</button>
        </div>
      </div>

      ${effects.length > 0 ? `
        <div class="flex-row mt-1" style="gap:0.45rem;">
          ${effects.map(eff => `
            <span class="effect-chip ${eff.concentration ? 'is-conc' : ''} ${eff.remainingRounds <= 2 ? 'is-expiring' : ''}" title="${escapeHtml(eff.note || '')}">
              <span>${eff.concentration ? '◎ ' : '✨ '}<strong>${escapeHtml(eff.name)}</strong>${eff.casterName ? ` (${escapeHtml(eff.casterName)})` : ''} · <strong>${formatDurationRounds(eff.remainingRounds)}</strong></span>
              <button data-remove-effect="${eff.id}" aria-label="Terminar efecto">×</button>
            </span>
          `).join('')}
        </div>
      ` : ''}
    </section>
  `;
}

function bindActiveEffectsEvents(container, ctx) {
  container.querySelectorAll('[data-adv-time]').forEach(btn => {
    btn.addEventListener('click', () => {
      const delta = Number(btn.dataset.advTime);
      let expiredNames = [];
      store.mutateActiveCampaign(c => {
        const exp = advanceCampaignEffects(c, delta);
        expiredNames = exp.map(e => e.name);
        if (expiredNames.length > 0) {
          pushCombatLog(c, `Tiempo avanzado (${formatDurationRounds(delta)}). Expiraron: ${expiredNames.join(', ')}.`);
        }
      });
      if (expiredNames.length > 0) {
        ctx.showToast(`⏱ Expiraron: ${expiredNames.join(', ')}`);
      } else {
        ctx.showToast(`⏱ Tiempo avanzado (+${formatDurationRounds(delta)}).`);
      }
    });
  });

  container.querySelectorAll('[data-remove-effect]').forEach(btn => {
    btn.addEventListener('click', () => {
      const effId = btn.dataset.removeEffect;
      store.mutateActiveCampaign(c => {
        const eff = (c.activeEffects || []).find(e => e.id === effId);
        c.activeEffects = (c.activeEffects || []).filter(e => e.id !== effId);
        if (eff?.concentration && eff.casterId) {
          dropHeroConcentration(c, eff.casterId);
        }
      });
    });
  });

  container.querySelector('#btn-add-custom-effect')?.addEventListener('click', () => {
    ctx.openModal({
      title: 'Añadir Conjuro o Efecto con Duración',
      size: 'modal-sm',
      bodyHtml: `
        <form id="custom-eff-form" class="field-grid" style="grid-template-columns:1fr;">
          <div class="field">
            <label for="ef-name">Nombre del conjuro o efecto *</label>
            <input class="input" id="ef-name" required placeholder="Ej. Armadura de Mago, Antorcha, Veneno...">
          </div>
          <div class="field-grid">
            <div class="field">
              <label for="ef-caster">Personaje / Origen</label>
              <input class="input" id="ef-caster" placeholder="Ej. Lyra">
            </div>
            <div class="field">
              <label for="ef-dur">Duración</label>
              <select class="select" id="ef-dur">
                <option value="1">1 ronda (6 seg)</option>
                <option value="10" selected>1 minuto (10 rondas)</option>
                <option value="100">10 minutos (100 rondas)</option>
                <option value="600">1 hora (600 rondas)</option>
                <option value="4800">8 horas (4800 rondas)</option>
              </select>
            </div>
          </div>
          <label class="small flex-row" style="cursor:pointer;">
            <input type="checkbox" id="ef-conc"> Requiere Concentración (◎)
          </label>
        </form>
      `,
      footerHtml: `
        <button class="btn btn-secondary" type="button" data-close-modal>Cancelar</button>
        <button class="btn btn-primary" type="submit" form="custom-eff-form">Añadir efecto</button>
      `,
      onMount: (modalEl) => {
        modalEl.querySelector('#custom-eff-form').addEventListener('submit', (e) => {
          e.preventDefault();
          const name = modalEl.querySelector('#ef-name').value.trim();
          if (!name) return;
          const rounds = Number(modalEl.querySelector('#ef-dur').value) || 10;
          const casterName = modalEl.querySelector('#ef-caster').value.trim();
          const conc = modalEl.querySelector('#ef-conc').checked;
          store.mutateActiveCampaign(c => {
            addActiveEffectToCampaign(c, { name, casterName, remainingRounds: rounds, totalRounds: rounds, concentration: conc });
          });
          ctx.closeModal();
          ctx.showToast(`Efecto "${name}" (${formatDurationRounds(rounds)}) añadido.`);
        });
      }
    });
  });
}

/* ==========================================================================
   Panel de Turno Activo
   ========================================================================== */

function renderActiveTurnPanel(cmb, hero, round) {
  const ts = ensureTurnState(cmb);
  const speed = hero ? getSpeed(hero) : 30;
  const moved = Number(cmb.movedFeetThisTurn) || 0;
  const remMove = Math.max(0, speed - moved);
  const cls = hero ? CLASS_MAP[hero.classId] : null;

  const attacks = hero ? (hero.attacks || []) : [];
  const resources = hero ? (hero.resources || []) : [];
  const slotEntries = hero ? Object.entries(hero.spellSlots || {}).filter(([, s]) => s && s.max > 0) : [];
  const spellMap = hero ? getAllSpellsMap(hero) : {};
  const cantrips = hero ? (hero.cantrips || []).map(id => spellMap[id]).filter(Boolean) : [];
  const prepared = hero ? (hero.preparedSpells || []).map(id => spellMap[id]).filter(Boolean).sort((a, b) => a.level - b.level) : [];

  return `
    <section class="active-turn-panel card mb-2" data-active-cmb="${cmb.id}">
      <div class="flex-between mb-1" style="flex-wrap:wrap;gap:0.6rem;">
        <div class="flex-row" style="gap:0.5rem;">
          <span class="tag tag-gold">▶ Ronda ${round} · Turno Actual</span>
          <h2 style="font-size:1.25rem;">${escapeHtml(cmb.name)}</h2>
          <span class="tag">CA ${cmb.ac}</span>
          <span class="tag ${cmb.hp <= 0 ? 'tag-foe' : 'tag-hero'}">${cmb.hp} / ${cmb.maxHp} PG</span>
          ${hero && cmb.hp <= 0 ? `<span class="tag tag-foe">💀 ¡Tira Salvación de Muerte!</span>` : ''}
          ${hero?.concentratingSpell ? `<span class="tag tag-gold">◎ Conc.: ${escapeHtml(hero.concentratingSpell)}</span>` : ''}
        </div>
        <div class="flex-row" style="gap:0.35rem;">
          ${hero ? `
            <button class="inspiration-btn ${hero.heroicInspiration ? 'active' : ''}" id="btn-at-insp" title="Inspiración Heroica">★ Inspiración</button>
            ${(cls?.casterType !== 'none' || prepared.length > 0 || cantrips.length > 0)
              ? `<button class="btn btn-secondary btn-xs" id="btn-at-open-spells">✨ Grimorio</button>`
              : ''
            }
            <button class="btn btn-secondary btn-xs" id="btn-at-open-sheet">📄 Hoja</button>
          ` : ''}
        </div>
      </div>

      <div class="turn-economy-bar mb-2">
        <span class="small muted" style="font-weight:700;">Economía del turno:</span>
        <button class="economy-pill ${ts.action ? 'used' : ''}" data-turn-econ="action">${ts.action ? '✓' : '○'} Acción</button>
        <button class="economy-pill ${ts.bonus ? 'used' : ''}" data-turn-econ="bonus">${ts.bonus ? '✓' : '○'} Acc. Adicional</button>
        <button class="economy-pill ${ts.reaction ? 'used' : ''}" data-turn-econ="reaction">${ts.reaction ? '✓' : '○'} Reacción</button>
        <button class="economy-pill ${ts.move ? 'used' : ''}" data-turn-econ="move">${ts.move ? '✓' : '○'} Movimiento (${remMove}/${speed}p)</button>
      </div>

      ${hero ? `
        <div class="active-turn-grid">
          <div class="card-subtle">
            <h4 class="mb-1">⚔ Ataques y Armas (pulsa para registrar acción)</h4>
            ${attacks.length === 0 ? `<p class="small muted mb-1">Sin armas configuradas en la ficha.</p>` : `
              <div class="turn-actions-list mb-1">
                ${attacks.map((atk, i) => {
                  const toHit = calcAttackBonus(hero, atk);
                  return `
                    <button class="turn-action-chip" data-at-attack="${i}">
                      <strong>${escapeHtml(atk.name)}</strong>
                      <span class="tag tag-hero">${formatMod(toHit)}</span>
                      <span class="small">${escapeHtml(atk.damage)}</span>
                      ${atk.mastery ? `<span class="tag tag-gold">${escapeHtml(atk.mastery)}</span>` : ''}
                    </button>
                  `;
                }).join('')}
              </div>
            `}

            <div class="flex-row mt-1" style="gap:0.3rem;">
              <button class="btn btn-secondary btn-xs" data-at-quick="Esquivar" data-at-econ="action">Esquivar</button>
              <button class="btn btn-secondary btn-xs" data-at-quick="Correr" data-at-econ="action">Correr</button>
              <button class="btn btn-secondary btn-xs" data-at-quick="Destrabarse" data-at-econ="action">Destrabarse</button>
              <button class="btn btn-secondary btn-xs" data-at-quick="Esconderse" data-at-econ="action">Esconderse</button>
              <button class="btn btn-secondary btn-xs" data-at-quick="Ayudar a un aliado" data-at-econ="action">Ayudar</button>
              <button class="btn btn-secondary btn-xs" data-at-quick="Bebió Poción de Curación (2024)" data-at-econ="bonus">🧪 Poción (Acc. Adic.)</button>
            </div>
          </div>

          <div class="card-subtle">
            ${(slotEntries.length > 0 || cantrips.length > 0 || prepared.length > 0) ? `
              <div class="flex-between mb-1" style="flex-wrap:wrap;gap:0.4rem;">
                <h4>✨ Conjuros y Espacios</h4>
                <div class="flex-row" style="gap:0.5rem;">
                  ${slotEntries.map(([lv, slot]) => {
                    const avail = Math.max(0, slot.max - slot.used);
                    return `
                      <div class="flex-row" style="gap:0.25rem;">
                        <span class="small muted"><strong>${slot.isPact ? `P${lv}` : `Nv.${lv}`}:</strong></span>
                        ${Array.from({ length: slot.max }).map((_, i) => `
                          <button class="pip ${i >= avail ? 'used' : ''}" style="width:18px;height:18px;" data-at-slot-lv="${lv}" data-at-slot-idx="${i}">${i < avail ? '✦' : ''}</button>
                        `).join('')}
                      </div>
                    `;
                  }).join('')}
                </div>
              </div>

              <div class="flex-row mb-1" style="gap:0.3rem;">
                ${cantrips.map(sp => `
                  <button class="btn btn-secondary btn-xs" data-at-cast-cantrip="${sp.id}" title="${escapeHtml(`${sp.duration || ''} · ${sp.summary}`)}">✦ ${escapeHtml(sp.name)}</button>
                `).join('')}
                ${prepared.map(sp => {
                  const slotLv = findLowestAvailableSlot(hero, sp.level);
                  return `
                    <button class="btn ${slotLv ? 'btn-primary' : 'btn-secondary'} btn-xs" data-at-cast-spell="${sp.id}" data-at-cast-lv="${slotLv || 0}" ${slotLv ? '' : 'disabled'} title="${escapeHtml(`${sp.duration || ''} · ${sp.summary}`)}">
                      ✨ ${escapeHtml(sp.name)} (Nv.${sp.level}${sp.durationRounds > 0 ? ` · ${sp.duration}` : ''})
                    </button>
                  `;
                }).join('')}
              </div>
            ` : ''}

            ${resources.length > 0 ? `
              <h4 class="${(slotEntries.length > 0 || prepared.length > 0) ? 'mt-1 ' : ''}mb-1">⚡ Recursos de Clase</h4>
              <div style="display:flex;flex-direction:column;gap:0.4rem;">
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
                              <button class="pip gold ${i >= res.current ? 'used' : ''}" data-at-res-idx="${rIdx}" data-at-res-pip="${i}">${i < res.current ? '●' : ''}</button>
                            `).join('')}
                          </div>
                        ` : `
                          <div class="flex-row" style="gap:0.25rem;">
                            <button class="btn btn-secondary btn-xs" data-at-res-idx="${rIdx}" data-at-res-delta="-1">-</button>
                            <strong class="tabular small">${res.current}/${res.max}</strong>
                            <button class="btn btn-secondary btn-xs" data-at-res-idx="${rIdx}" data-at-res-delta="1">+</button>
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
            ` : (slotEntries.length === 0 && cantrips.length === 0 && prepared.length === 0) ? `
              <p class="small muted">Sin conjuros ni recursos adicionales registrados.</p>
            ` : ''}
          </div>
        </div>
      ` : `
        <div class="active-turn-grid">
          <div class="card-subtle">
            <div class="field">
              <label for="at-enemy-note">⚔ Ficha, ataques y tácticas de ${escapeHtml(cmb.name)}</label>
              <textarea class="textarea" id="at-enemy-note" rows="2" placeholder="Ej. Cimitarra +4 (1d6+2) o Arco corto +4 (1d6+2).">${escapeHtml(cmb.note || '')}</textarea>
            </div>
          </div>
          <div class="card-subtle">
            <h4 class="mb-1">📋 Registrar acción de ${escapeHtml(cmb.name)}</h4>
            <div class="flex-row mb-1" style="gap:0.35rem;">
              <button class="btn btn-primary btn-xs" data-at-quick="Atacó cuerpo a cuerpo" data-at-econ="action">⚔ Atacó cuerpo a cuerpo</button>
              <button class="btn btn-secondary btn-xs" data-at-quick="Atacó a distancia" data-at-econ="action">🏹 Atacó a distancia</button>
              <button class="btn btn-secondary btn-xs" data-at-quick="Lanzó conjuro / habilidad" data-at-econ="action">✨ Habilidad</button>
              <button class="btn btn-secondary btn-xs" data-at-quick="Se escondió o destrabó" data-at-econ="bonus">Acc. Adicional</button>
              <button class="btn btn-secondary btn-xs" data-at-quick="Corrió / se movió" data-at-econ="action">Corrió</button>
              <button class="btn btn-secondary btn-xs" data-at-quick="Esquivó" data-at-econ="action">Esquivó</button>
            </div>
            <form id="at-custom-log-form" class="flex-row" style="flex-wrap:nowrap;gap:0.35rem;">
              <input class="input input-sm" id="at-custom-log-input" placeholder="Anotar acción concreta (ej. Atacó a Bram por 5 daño)…">
              <button class="btn btn-secondary btn-xs" type="submit">Anotar</button>
            </form>
          </div>
        </div>
      `}
    </section>
  `;
}

function findLowestAvailableSlot(hero, minLevel) {
  const entries = Object.entries(hero.spellSlots || {})
    .map(([lv, s]) => ({ lv: Number(lv), avail: Math.max(0, (s.max || 0) - (s.used || 0)) }))
    .filter(x => x.lv >= minLevel && x.avail > 0)
    .sort((a, b) => a.lv - b.lv);
  return entries[0]?.lv || null;
}

function renderCombatantRow(cmb, idx, isTurn, hero) {
  const pct = cmb.maxHp > 0 ? Math.max(0, Math.min(100, Math.round((cmb.hp / cmb.maxHp) * 100))) : 0;
  const hpState = hpHealthClass(cmb.hp, cmb.maxHp);
  const defeated = cmb.hp <= 0;
  const tagClass = cmb.type === 'hero' ? 'tag-hero' : cmb.type === 'ally' ? 'tag-ally' : 'tag-foe';
  const tagLabel = cmb.type === 'hero' ? 'Héroe' : cmb.type === 'ally' ? 'Aliado' : 'Enemigo';
  const conds = cmb.conditions || [];
  const cls = hero ? CLASS_MAP[hero.classId] : null;
  const isCaster = Boolean(hero && (cls?.casterType !== 'none' || (hero.preparedSpells?.length || 0) > 0 || (hero.cantrips?.length || 0) > 0));
  const ts = cmb.turnState || {};

  return `
    <div class="combatant-row ${isTurn ? 'is-turn' : ''} ${defeated ? 'is-defeated' : ''}" data-cmb-id="${cmb.id}">
      <div style="text-align:center;">
        <input type="number" class="init-input" data-cmb-init value="${cmb.initiative}" title="Resultado de iniciativa (dado + bono)">
        <div class="muted" style="font-size:0.68rem;margin-top:2px;">Inic.${cmb.type === 'hero' ? ` (${formatMod(cmb.initBonus)})` : ''}</div>
      </div>

      <div>
        <div class="flex-row" style="gap:0.4rem;">
          <strong style="font-family:var(--font-display);font-size:1.05rem;">${escapeHtml(cmb.name)}</strong>
          <span class="tag ${tagClass}">${tagLabel}</span>
          <span class="tag">CA ${cmb.ac}</span>
          ${isTurn ? `<span class="tag tag-gold">▶ Turno</span>` : ''}
          ${defeated && cmb.type === 'foe' ? `<span class="tag tag-foe">Derrotado</span>` : ''}
          ${ts.reaction ? `<span class="tag" title="Ya gastó su Reacción esta ronda">Reac. usada</span>` : ''}
        </div>

        ${(!hero && cmb.note) ? `<p class="small muted mt-1">${escapeHtml(cmb.note)}</p>` : ''}

        <div class="conditions-row mt-1">
          ${conds.map(cid => {
            const found = CONDITIONS_2024.find(x => x.id === cid);
            const lbl = cid === 'concentrando' && hero?.concentratingSpell
              ? `Conc.: ${hero.concentratingSpell}`
              : (found?.name || cid);
            return `<span class="condition-pill">${escapeHtml(lbl)} <button data-cmb-rm-cond="${cid}">×</button></span>`;
          }).join('')}
          <select class="select input-sm" style="width:auto;padding:0.12rem 0.4rem;font-size:0.72rem;" data-cmb-add-cond aria-label="Añadir condición">
            <option value="">+ Estado</option>
            ${CONDITIONS_2024.filter(x => !conds.includes(x.id)).map(x => `<option value="${x.id}">${escapeHtml(x.name)}</option>`).join('')}
          </select>
        </div>
      </div>

      <div>
        <div class="flex-between small mb-1">
          <strong class="tabular">${cmb.hp} / ${cmb.maxHp} PG</strong>
          <div class="hp-btn-group">
            <button class="hp-btn dmg" data-cmb-hp="-5">-5</button>
            <button class="hp-btn dmg" data-cmb-hp="-1">-1</button>
            <button class="hp-btn heal" data-cmb-hp="1">+1</button>
            <button class="hp-btn heal" data-cmb-hp="5">+5</button>
          </div>
        </div>
        <div class="hp-bar-track" style="margin-bottom:0.35rem;">
          <div class="hp-bar-fill ${hpState}" style="width:${pct}%;"></div>
        </div>
        <form class="cmb-hp-form flex-row" style="gap:0.25rem;">
          <input type="number" min="1" max="999" class="hp-custom-input" placeholder="±" style="height:25px;">
          <button type="submit" class="hp-btn dmg" data-mode="dmg" style="height:25px;">Daño</button>
          <button type="submit" class="hp-btn heal" data-mode="heal" style="height:25px;">Curar</button>
        </form>
      </div>

      <div class="flex-row" style="gap:0.2rem;justify-content:flex-end;">
        ${!isTurn ? `<button class="btn btn-ghost btn-xs" data-cmb-focus="${idx}" title="Pasar el turno activo aquí">▶</button>` : ''}
        ${isCaster ? `<button class="btn btn-secondary btn-xs" data-cmb-spells="${hero.id}" title="Abrir Grimorio de ${escapeHtml(hero.name)}">✨</button>` : ''}
        ${hero ? `<button class="btn btn-secondary btn-xs" data-cmb-sheet="${hero.id}" title="Abrir Hoja de ${escapeHtml(hero.name)}">📄</button>` : ''}
        <button class="btn btn-ghost btn-xs" data-cmb-del title="Quitar del combate">✕</button>
      </div>
    </div>
  `;
}

/* ==========================================================================
   Eventos de Toolbar, Rondas Exactas y Turnos
   ========================================================================== */

function bindCombatToolbarEvents(container, camp, ctx) {
  container.querySelector('#btn-goto-dm-from-combat')?.addEventListener('click', () => ctx.navigate('dmguide'));

  const loadParty = () => {
    if (camp.characters.length === 0) {
      ctx.showToast('Primero crea algún personaje en la pestaña Grupo y Mesa.');
      return;
    }
    let added = 0;
    store.mutateActiveCampaign(c => {
      const existing = c.combat.combatants;
      const wasEmpty = existing.length === 0;
      c.characters.forEach(hero => {
        const found = existing.find(x => x.characterId === hero.id);
        if (found) {
          found.name = hero.name;
          found.hp = hero.hp.current;
          found.maxHp = hero.hp.max;
          found.ac = hero.ac;
          found.initBonus = calcInitiative(hero);
          found.conditions = [...(hero.conditions || [])];
        } else {
          existing.push({
            id: uid('cmb'),
            characterId: hero.id,
            name: hero.name,
            type: 'hero',
            initiative: '',
            initBonus: calcInitiative(hero),
            hp: hero.hp.current,
            maxHp: hero.hp.max,
            ac: hero.ac,
            conditions: [...(hero.conditions || [])],
            turnState: { action: false, bonus: false, reaction: false, move: false },
            movedFeetThisTurn: 0,
            note: hero.playerName || ''
          });
          added++;
        }
      });
      if (wasEmpty) c.combat.phase = 'setup';
      autoPlaceCombatantsOnGrid(c.combat, false);
    });
    ctx.showToast(added > 0 ? `${added} héroe(s) cargados. Introduce sus iniciativas.` : 'Datos del grupo actualizados en combate.');
  };

  container.querySelector('#btn-load-party')?.addEventListener('click', loadParty);
  container.querySelector('#btn-empty-load-party')?.addEventListener('click', loadParty);

  container.querySelector('#btn-reopen-setup')?.addEventListener('click', () => {
    store.mutateActiveCampaign(c => {
      c.combat.phase = 'setup';
    });
  });

  container.querySelector('#btn-sort-init')?.addEventListener('click', () => {
    store.mutateActiveCampaign(c => {
      c.combat.combatants.sort((a, b) => {
        const diff = (Number(b.initiative) || 0) - (Number(a.initiative) || 0);
        if (diff !== 0) return diff;
        return (Number(b.initBonus) || 0) - (Number(a.initBonus) || 0);
      });
      c.combat.activeIndex = 0;
      const first = c.combat.combatants[0];
      if (first) setSelectedGridToken(first.id);
    });
    ctx.showToast('Orden de iniciativa actualizado.');
  });

  // Siguiente Turno (salta enemigos derrotados + incrementa ronda + descuenta 1 ronda de efectos activos)
  container.querySelector('#btn-next-turn')?.addEventListener('click', () => {
    let newRoundToast = '';
    let expiredToast = '';
    store.mutateActiveCampaign(c => {
      const list = c.combat.combatants;
      const len = list.length;
      if (len === 0) return;

      let nextIdx = c.combat.activeIndex;
      let wrapped = false;

      for (let step = 0; step < len; step++) {
        nextIdx += 1;
        if (nextIdx >= len) {
          nextIdx = 0;
          wrapped = true;
        }
        if (!isSkippedCombatant(list[nextIdx])) break;
      }

      c.combat.activeIndex = nextIdx;

      if (wrapped) {
        c.combat.round = (Number(c.combat.round) || 1) + 1;
        const expired = advanceCampaignEffects(c, 1);
        newRoundToast = `🔔 ¡Comienza la Ronda ${c.combat.round}!`;
        pushCombatLog(c, `— Comienza la Ronda ${c.combat.round} —`);
        if (expired.length > 0) {
          const names = expired.map(e => e.name).join(', ');
          expiredToast = `⏱ Expiró: ${names}`;
          pushCombatLog(c, `Expiraron efectos: ${names}.`);
        }
      }

      const current = list[nextIdx];
      if (current) {
        current.turnState = { action: false, bonus: false, reaction: false, move: false };
        current.movedFeetThisTurn = 0;
        setSelectedGridToken(current.id);
      }
      resetGridMeasurement();
    });

    if (expiredToast) ctx.showToast(expiredToast);
    else if (newRoundToast) ctx.showToast(newRoundToast);
  });

  container.querySelector('#btn-prev-turn')?.addEventListener('click', () => {
    store.mutateActiveCampaign(c => {
      const list = c.combat.combatants;
      const len = list.length;
      if (len === 0) return;
      let prevIdx = c.combat.activeIndex;
      for (let step = 0; step < len; step++) {
        prevIdx -= 1;
        if (prevIdx < 0) {
          prevIdx = len - 1;
          c.combat.round = Math.max(1, (Number(c.combat.round) || 1) - 1);
        }
        if (!isSkippedCombatant(list[prevIdx])) break;
      }
      c.combat.activeIndex = prevIdx;
      const current = list[prevIdx];
      if (current) setSelectedGridToken(current.id);
    });
  });

  container.querySelector('#btn-clear-foes')?.addEventListener('click', () => {
    if (!confirm('¿Terminar este combate? Se limpiarán los enemigos y el orden de iniciativa (tus héroes mantienen su PG y conjuros).')) return;
    store.mutateActiveCampaign(c => {
      c.combat.combatants = c.combat.combatants.filter(x => x.type === 'hero');
      c.combat.phase = 'setup';
      c.combat.round = 1;
      c.combat.activeIndex = 0;
      c.combat.log = [];
      c.combat.pendingConcentration = null;
      c.combat.combatants.forEach(x => {
        x.initiative = '';
        x.turnState = { action: false, bonus: false, reaction: false, move: false };
        x.movedFeetThisTurn = 0;
      });
    });
    ctx.showToast('Combate terminado. ¡Listo para el próximo encuentro!');
  });

  container.querySelector('#btn-clear-log')?.addEventListener('click', () => {
    store.mutateActiveCampaign(c => { c.combat.log = []; });
  });

  container.querySelector('#add-combatant-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const baseName = container.querySelector('#cmb-name').value.trim();
    if (!baseName) return;
    const count = Math.max(1, Math.min(12, parseInt(container.querySelector('#cmb-count').value, 10) || 1));
    const init = parseInt(container.querySelector('#cmb-init').value, 10) || 0;
    const hp = Math.max(1, parseInt(container.querySelector('#cmb-hp').value, 10) || 10);
    const ac = Math.max(1, parseInt(container.querySelector('#cmb-ac').value, 10) || 12);
    const type = container.querySelector('#cmb-type').value;
    const note = container.querySelector('#cmb-note').value.trim();

    store.mutateActiveCampaign(c => {
      const wasEmpty = c.combat.combatants.length === 0;
      for (let i = 1; i <= count; i++) {
        c.combat.combatants.push({
          id: uid('cmb'),
          characterId: null,
          name: count > 1 ? `${baseName} ${i}` : baseName,
          type,
          initiative: init,
          initBonus: 0,
          hp,
          maxHp: hp,
          ac,
          conditions: [],
          turnState: { action: false, bonus: false, reaction: false, move: false },
          movedFeetThisTurn: 0,
          note
        });
      }
      if (wasEmpty) c.combat.phase = 'setup';
      autoPlaceCombatantsOnGrid(c.combat, false);
    });
    container.querySelector('#cmb-name').value = '';
    container.querySelector('#cmb-note').value = '';
    ctx.showToast(`${count > 1 ? `${count}× ` : ''}${baseName} añadido al combate.`);
  });
}

function bindActiveTurnPanelEvents(container, activeCmb, activeHero, ctx) {
  const panel = container.querySelector('.active-turn-panel');
  if (!panel) return;

  panel.querySelectorAll('[data-turn-econ]').forEach(btn => {
    btn.addEventListener('click', () => {
      const k = btn.dataset.turnEcon;
      store.mutateActiveCampaign(c => {
        const t = c.combat.combatants.find(x => x.id === activeCmb.id);
        if (!t) return;
        const ts = ensureTurnState(t);
        ts[k] = !ts[k];
      });
    });
  });

  panel.querySelector('#btn-at-open-sheet')?.addEventListener('click', () => {
    if (activeHero) openCharacterSheetModal(activeHero.id, ctx, 'stats');
  });
  panel.querySelector('#btn-at-open-spells')?.addEventListener('click', () => {
    if (activeHero) openCharacterSheetModal(activeHero.id, ctx, 'magic');
  });

  panel.querySelector('#btn-at-insp')?.addEventListener('click', () => {
    if (!activeHero) return;
    store.mutateActiveCampaign(c => {
      const h = c.characters.find(x => x.id === activeHero.id);
      if (h) h.heroicInspiration = !h.heroicInspiration;
    });
  });

  panel.querySelectorAll('[data-at-attack]').forEach(btn => {
    btn.addEventListener('click', () => {
      if (!activeHero) return;
      const idx = Number(btn.dataset.atAttack);
      const atk = activeHero.attacks?.[idx];
      if (!atk) return;
      const toHit = calcAttackBonus(activeHero, atk);
      store.mutateActiveCampaign(c => {
        const t = c.combat.combatants.find(x => x.id === activeCmb.id);
        if (t) ensureTurnState(t).action = true;
        pushCombatLog(c, `${activeHero.name} ataca con ${atk.name} (${formatMod(toHit)}, ${atk.damage}${atk.mastery ? ` · ${atk.mastery}` : ''}).`);
      });
      ctx.showToast(`${activeHero.name}: ${atk.name} (${formatMod(toHit)} · ${atk.damage})`);
    });
  });

  panel.querySelectorAll('[data-at-quick]').forEach(btn => {
    btn.addEventListener('click', () => {
      const label = btn.dataset.atQuick;
      const econ = btn.dataset.atEcon || 'action';
      store.mutateActiveCampaign(c => {
        const t = c.combat.combatants.find(x => x.id === activeCmb.id);
        if (t) ensureTurnState(t)[econ] = true;
        pushCombatLog(c, `${activeCmb.name}: ${label}.`);
      });
      ctx.showToast(`${activeCmb.name}: ${label}.`);
    });
  });

  panel.querySelectorAll('[data-at-slot-lv]').forEach(pip => {
    pip.addEventListener('click', () => {
      if (!activeHero) return;
      const lv = pip.dataset.atSlotLv;
      const idx = Number(pip.dataset.atSlotIdx);
      store.mutateActiveCampaign(c => {
        const h = c.characters.find(x => x.id === activeHero.id);
        const slot = h?.spellSlots?.[lv];
        if (!slot) return;
        const avail = slot.max - slot.used;
        if (idx < avail) slot.used = Math.min(slot.max, slot.used + 1);
        else slot.used = Math.max(0, slot.used - 1);
      });
    });
  });

  panel.querySelectorAll('[data-at-cast-cantrip]').forEach(btn => {
    btn.addEventListener('click', () => {
      if (!activeHero) return;
      const id = btn.dataset.atCastCantrip;
      let msg = '';
      store.mutateActiveCampaign(c => {
        const h = c.characters.find(x => x.id === activeHero.id);
        const t = c.combat.combatants.find(x => x.id === activeCmb.id);
        if (!h) return;
        const sp = getAllSpellsMap(h)[id];
        if (!sp) return;
        const econ = sp.castingTime.toLowerCase().includes('adicional') ? 'bonus' : sp.castingTime.toLowerCase().includes('reacción') ? 'reaction' : 'action';
        if (t) ensureTurnState(t)[econ] = true;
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
          if (t) {
            t.conditions = t.conditions || [];
            if (!t.conditions.includes('concentrando')) t.conditions.push('concentrando');
          }
        }
        pushCombatLog(c, `${h.name} lanza el truco ${sp.name}.`);
        msg = `${h.name} lanza ${sp.name}${sp.durationRounds > 0 ? ` (${sp.duration})` : ''}.`;
      });
      if (msg) ctx.showToast(msg);
    });
  });

  panel.querySelectorAll('[data-at-cast-spell]').forEach(btn => {
    btn.addEventListener('click', () => {
      if (!activeHero) return;
      const id = btn.dataset.atCastSpell;
      const lv = Number(btn.dataset.atCastLv);
      if (!lv) return;
      let msg = '';
      store.mutateActiveCampaign(c => {
        const h = c.characters.find(x => x.id === activeHero.id);
        const t = c.combat.combatants.find(x => x.id === activeCmb.id);
        if (!h) return;
        const sp = getAllSpellsMap(h)[id];
        const slot = h.spellSlots?.[lv];
        if (!sp || !slot || slot.used >= slot.max) return;

        slot.used += 1;
        const econ = sp.castingTime.toLowerCase().includes('adicional') ? 'bonus' : sp.castingTime.toLowerCase().includes('reacción') ? 'reaction' : 'action';
        if (t) ensureTurnState(t)[econ] = true;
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
        if (sp.concentration) {
          h.concentratingSpell = sp.name;
          h.conditions = h.conditions || [];
          if (!h.conditions.includes('concentrando')) h.conditions.push('concentrando');
          if (t) {
            t.conditions = t.conditions || [];
            if (!t.conditions.includes('concentrando')) t.conditions.push('concentrando');
          }
        }
        const rem = slot.max - slot.used;
        pushCombatLog(c, `${h.name} lanza ${sp.name} (Nv.${lv}${sp.durationRounds > 0 ? `, ${sp.duration}` : ''}).`);
        msg = `${h.name} lanza ${sp.name} (Nv.${lv}) · Quedan ${rem}/${slot.max}${endedPrev.length ? ` · Terminó ${endedPrev.join(', ')}` : ''}.`;
      });
      if (msg) ctx.showToast(msg);
    });
  });

  panel.querySelectorAll('[data-at-res-pip]').forEach(pip => {
    pip.addEventListener('click', () => {
      if (!activeHero) return;
      const rIdx = Number(pip.dataset.atResIdx);
      const idx = Number(pip.dataset.atResPip);
      store.mutateActiveCampaign(c => {
        const h = c.characters.find(x => x.id === activeHero.id);
        const r = h?.resources?.[rIdx];
        if (!r) return;
        const wasSpending = idx < r.current;
        r.current = wasSpending ? idx : idx + 1;
        // Si gasta Hechicería Innata o Furia, registrar duración de 1 minuto (10 rondas) automáticamente
        if (wasSpending) {
          const low = r.name.toLowerCase();
          if (low.includes('hechicería innata')) {
            addActiveEffectToCampaign(c, { name: 'Hechicería Innata (+1 CD y Ventaja)', casterId: h.id, casterName: h.name, remainingRounds: 10, totalRounds: 10, concentration: false });
            pushCombatLog(c, `${h.name} activa Hechicería Innata (10 rondas).`);
          } else if (low.includes('furia')) {
            addActiveEffectToCampaign(c, { name: 'Furia (+2 daño y Resistencia)', casterId: h.id, casterName: h.name, remainingRounds: 10, totalRounds: 10, concentration: false });
            pushCombatLog(c, `${h.name} entra en Furia (10 rondas).`);
          }
        }
      });
    });
  });

  panel.querySelectorAll('[data-at-res-delta]').forEach(btn => {
    btn.addEventListener('click', () => {
      if (!activeHero) return;
      const rIdx = Number(btn.dataset.atResIdx);
      const delta = Number(btn.dataset.atResDelta);
      store.mutateActiveCampaign(c => {
        const h = c.characters.find(x => x.id === activeHero.id);
        const r = h?.resources?.[rIdx];
        if (!r) return;
        r.current = Math.max(0, Math.min(r.max, r.current + delta));
      });
    });
  });

  panel.querySelectorAll('[data-toggle-res-help]').forEach(btn => {
    btn.addEventListener('click', () => {
      const box = btn.closest('.resource-item')?.querySelector('.resource-help-box');
      if (!box) return;
      const willShow = box.hidden;
      box.hidden = !willShow;
      btn.setAttribute('aria-expanded', String(willShow));
    });
  });

  panel.querySelector('#at-enemy-note')?.addEventListener('change', (e) => {
    const val = e.target.value;
    store.mutateActiveCampaign(c => {
      const t = c.combat.combatants.find(x => x.id === activeCmb.id);
      if (t) t.note = val;
    });
  });

  panel.querySelector('#at-custom-log-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const inp = panel.querySelector('#at-custom-log-input');
    const txt = inp.value.trim();
    if (!txt) return;
    store.mutateActiveCampaign(c => {
      const t = c.combat.combatants.find(x => x.id === activeCmb.id);
      if (t) ensureTurnState(t).action = true;
      pushCombatLog(c, `${activeCmb.name}: ${txt}`);
    });
    inp.value = '';
  });
}

function bindCombatantRowEvents(container, ctx) {
  container.querySelectorAll('[data-cmb-id]').forEach(row => {
    const cmbId = row.dataset.cmbId;

    row.querySelector('[data-cmb-init]')?.addEventListener('change', (e) => {
      const val = parseInt(e.target.value, 10) || 0;
      store.mutateActiveCampaign(c => {
        const target = c.combat.combatants.find(x => x.id === cmbId);
        if (target) target.initiative = val;
      });
    });

    row.querySelector('[data-cmb-focus]')?.addEventListener('click', (e) => {
      const idx = Number(e.currentTarget.dataset.cmbFocus);
      store.mutateActiveCampaign(c => {
        c.combat.activeIndex = idx;
        const target = c.combat.combatants[idx];
        if (target) setSelectedGridToken(target.id);
      });
    });

    row.querySelector('[data-cmb-sheet]')?.addEventListener('click', (e) => {
      openCharacterSheetModal(e.currentTarget.dataset.cmbSheet, ctx, 'stats');
    });

    row.querySelector('[data-cmb-spells]')?.addEventListener('click', (e) => {
      openCharacterSheetModal(e.currentTarget.dataset.cmbSpells, ctx, 'magic');
    });

    row.querySelectorAll('[data-cmb-hp]').forEach(btn => {
      btn.addEventListener('click', () => {
        const delta = Number(btn.dataset.cmbHp);
        applyCombatantHpDelta(cmbId, delta, ctx);
      });
    });

    row.querySelector('.cmb-hp-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const inp = e.target.querySelector('input');
      const val = Math.abs(parseInt(inp.value, 10) || 0);
      if (!val) return;
      const mode = e.submitter?.dataset.mode || 'dmg';
      applyCombatantHpDelta(cmbId, mode === 'heal' ? val : -val, ctx);
      inp.value = '';
    });

    row.querySelector('[data-cmb-add-cond]')?.addEventListener('change', (e) => {
      const cid = e.target.value;
      if (!cid) return;
      let droppedToast = '';
      store.mutateActiveCampaign(c => {
        const t = c.combat.combatants.find(x => x.id === cmbId);
        if (!t) return;
        t.conditions = t.conditions || [];
        if (!t.conditions.includes(cid)) t.conditions.push(cid);
        if (t.characterId) {
          const h = c.characters.find(x => x.id === t.characterId);
          if (h) {
            h.conditions = h.conditions || [];
            if (!h.conditions.includes(cid)) h.conditions.push(cid);
            // Condiciones incapacitantes rompen la concentración automáticamente en D&D 2024
            if (CONCENTRATION_BREAKING_CONDS.includes(cid) && (h.concentratingSpell || h.conditions.includes('concentrando'))) {
              const dropped = dropHeroConcentration(c, h.id) || 'su conjuro';
              pushCombatLog(c, `${h.name} quedó ${cid} y perdió automáticamente la concentración en ${dropped}.`);
              droppedToast = `⚠ ${h.name} perdió la concentración en ${dropped} (estado incapacitante).`;
            }
          }
        }
      });
      if (droppedToast) ctx.showToast(droppedToast);
    });

    row.querySelectorAll('[data-cmb-rm-cond]').forEach(btn => {
      btn.addEventListener('click', () => {
        const cid = btn.dataset.cmbRmCond;
        store.mutateActiveCampaign(c => {
          const t = c.combat.combatants.find(x => x.id === cmbId);
          if (!t) return;
          t.conditions = (t.conditions || []).filter(x => x !== cid);
          if (t.characterId) {
            if (cid === 'concentrando') {
              dropHeroConcentration(c, t.characterId);
            } else {
              const h = c.characters.find(x => x.id === t.characterId);
              if (h) h.conditions = (h.conditions || []).filter(x => x !== cid);
            }
          }
        });
      });
    });

    row.querySelector('[data-cmb-del]')?.addEventListener('click', () => {
      store.mutateActiveCampaign(c => {
        c.combat.combatants = c.combat.combatants.filter(x => x.id !== cmbId);
        if (c.combat.activeIndex >= c.combat.combatants.length) {
          c.combat.activeIndex = 0;
        }
      });
    });
  });
}

function applyCombatantHpDelta(cmbId, delta, ctx) {
  let alertToast = '';
  store.mutateActiveCampaign(c => {
    const t = c.combat.combatants.find(x => x.id === cmbId);
    if (!t) return;
    const rawDamage = delta < 0 ? Math.abs(delta) : 0;

    t.hp = Math.max(0, Math.min(t.maxHp, t.hp + delta));
    if (t.characterId) {
      const hero = c.characters.find(x => x.id === t.characterId);
      if (hero) {
        if (delta < 0) {
          let dmg = rawDamage;
          if ((hero.hp.temp || 0) > 0) {
            const abs = Math.min(hero.hp.temp, dmg);
            hero.hp.temp -= abs;
            dmg -= abs;
          }
          hero.hp.current = Math.max(0, hero.hp.current - dmg);

          // Comprobar Concentración si recibió daño
          const isConc = Boolean(hero.concentratingSpell || (hero.conditions || []).includes('concentrando'));
          if (isConc && rawDamage > 0) {
            const spName = hero.concentratingSpell || 'su conjuro';
            if (hero.hp.current <= 0) {
              dropHeroConcentration(c, hero.id);
              pushCombatLog(c, `${hero.name} cayó a 0 PG y perdió la concentración en ${spName}.`);
              alertToast = `⚠ ${hero.name} cayó a 0 PG y perdió ${spName}.`;
            } else {
              const dc = calcConcentrationDC(rawDamage);
              c.combat.pendingConcentration = {
                heroId: hero.id,
                heroName: hero.name,
                spellName: spName,
                damage: rawDamage,
                dc
              };
              alertToast = `⚠ ¡${hero.name} debe tirar Salvación de CON CD ${dc} para mantener ${spName}!`;
            }
          }
        } else {
          hero.hp.current = Math.min(hero.hp.max, hero.hp.current + delta);
        }
        t.hp = hero.hp.current;
      }
    }
    pushCombatLog(c, `${t.name} ${delta < 0 ? `recibe ${rawDamage} de daño` : `recupera ${delta} PG`} (${t.hp}/${t.maxHp} PG).`);
  });

  if (alertToast && ctx?.showToast) ctx.showToast(alertToast);
}
