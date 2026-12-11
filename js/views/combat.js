/**
 * Vista: Tablero Completo de Combate D&D 5e (2024)
 * - Cockpit de 2 columnas (Tablero Táctico a la izquierda + Acción/Narrador a la derecha, sin scroll)
 * - Fase 1: Pedir Iniciativas · Fase 2: Rondas y turnos exactos
 * - Flujo guiado en cada turno (héroe o enemigo):
 *   1) Mueve en el mapa · 2) Pulsa objetivo y acción · 3) Te indica qué dado tirar
 *   4) Introduces el número del dado físico · 5) Aplica el resultado y genera narración novelesca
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
  calcSpellStats,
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
  calcCoverBetween,
  getSelectedGridTargetId,
  renderCombatGridSection,
  resetGridMeasurement,
  setSelectedGridTargetId,
  setSelectedGridToken
} from './combatGrid.js';
import {
  analyzeSpellAction,
  classifyWeaponKind,
  generateNarrative,
  isRangedAction,
  parseEnemyAttacks
} from './combatNarrator.js';

const CONCENTRATION_BREAKING_CONDS = ['incapacitado', 'aturdido', 'inconsciente', 'paralizado', 'petrificado'];

/**
 * Estado efímero del Asistente de Resolución y Narrador del turno actual.
 * pendingAction: {
 *   step: 'roll_d20' | 'roll_save' | 'roll_damage' | 'roll_heal',
 *   mode: 'attack' | 'save' | 'autohit' | 'heal',
 *   attackerId, attackerName, targetId, targetName,
 *   actionName, weaponKind, rangeType, mastery,
 *   bonus, damageExpr, healExpr, saveAbility, saveDc, halfOnSave,
 *   effectiveAc, baseAc, coverLevel, distFeet,
 *   isCrit, d20Roll, totalRoll, savePassed,
 *   spellMeta: { id, slotLevel, spellObj } | null,
 *   econ: 'action' | 'bonus' | 'reaction'
 * }
 * lastNarration: {
 *   outcome, title, badge, text, params
 * }
 */
let pendingAction = null;
let lastNarration = null;

function clearTurnAssistant() {
  pendingAction = null;
  lastNarration = null;
}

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
  return cmb.type === 'foe' && (Number(cmb.hp) || 0) <= 0;
}

function formatCombatElapsed(round) {
  const sec = Math.max(0, (Math.max(1, Number(round) || 1) - 1) * 6);
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

function coverAcBonus(level) {
  if (level === 'half') return 2;
  if (level === 'three_quarters') return 5;
  return 0;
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
  if (pendingAction && activeCmb && pendingAction.attackerId !== activeCmb.id) {
    pendingAction = null;
  }

  const log = Array.isArray(combat.log) ? combat.log : [];
  const effects = Array.isArray(camp.activeEffects) ? camp.activeEffects : [];
  const pendingConc = combat.pendingConcentration || null;

  container.innerHTML = `
    <div class="section-header" style="margin-bottom:0.85rem;">
      <div>
        <h1>Combate y Tablero Táctico</h1>
        <p class="section-subtitle">Mueve en el mapa, elige objetivo y acción al lado, anota tu dado físico y lee el resultado novelesco en la mesa.</p>
      </div>
      <div class="section-actions">
        <button class="btn btn-secondary btn-sm" id="btn-load-party">+ Cargar Grupo</button>
        ${list.length > 0 && phase === 'active' ? `<button class="btn btn-secondary btn-sm" id="btn-reopen-setup">🎲 Pedir Iniciativas</button>` : ''}
        ${list.length > 0 ? `<button class="btn btn-danger btn-sm" id="btn-clear-foes">Terminar Combate</button>` : ''}
      </div>
    </div>

    ${pendingConc ? renderConcentrationAlertBanner(pendingConc, camp) : ''}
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
      <!-- Barra compacta de Rondas y Turnos -->
      <div class="combat-toolbar" style="margin-bottom:0.85rem;padding:0.7rem 1rem;">
        <div class="flex-row" style="gap:0.65rem;flex-wrap:wrap;">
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

      <!-- COCKPIT DE 2 COLUMNAS: Tablero a la izquierda + Acciones y Narrador a la derecha -->
      <div class="combat-cockpit mb-2">
        <div>
          ${renderCombatGridSection(camp, activeCmb)}
        </div>
        <div>
          ${activeCmb ? renderActiveTurnPanel(camp, activeCmb, activeHero, combat.round) : ''}
        </div>
      </div>

      <!-- Lista completa de orden de iniciativa -->
      <div class="combat-list mb-2">
        ${list.map((cmb, idx) => renderCombatantRow(cmb, idx, idx === combat.activeIndex, getHeroForCombatant(camp, cmb))).join('')}
      </div>
    `}

    <!-- Añadir enemigo o aliado rápido -->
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
    if (activeCmb) bindActiveTurnPanelEvents(container, camp, activeCmb, activeHero, ctx);
    bindCombatantRowEvents(container, ctx);
  }
}

/* ==========================================================================
   Fase 1: Pedir Iniciativas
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
          <button class="btn btn-secondary btn-sm" id="btn-roll-foe-init">🎲 Tirar iniciativa enemigos</button>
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
    const typed = {};
    container.querySelectorAll('[data-setup-init]').forEach(inp => {
      typed[inp.dataset.setupInit] = inp.value === '' ? 0 : (parseInt(inp.value, 10) || 0);
    });

    clearTurnAssistant();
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
   Panel Derecho del Cockpit: Turno Activo + Asistente de Dados y Narrador
   ========================================================================== */

function renderActiveTurnPanel(camp, cmb, hero, round) {
  const ts = ensureTurnState(cmb);
  const speed = hero ? getSpeed(hero) : 30;
  const moved = Number(cmb.movedFeetThisTurn) || 0;
  const remMove = Math.max(0, speed - moved);
  const cls = hero ? CLASS_MAP[hero.classId] : null;
  const list = camp.combat.combatants || [];

  // Objetivo sincronizado con el mapa (o elegible desde el desplegable)
  const mapTargetId = getSelectedGridTargetId();
  const possibleTargets = list.filter(x => x.id !== cmb.id);
  const targetCmb = possibleTargets.find(x => x.id === mapTargetId) || null;
  const coverInfo = targetCmb ? calcCoverBetween(camp.combat, cmb, targetCmb) : null;
  const effAc = targetCmb ? (Number(targetCmb.ac) || 10) + coverAcBonus(coverInfo?.level) : null;

  // Si hay una tirada abierta esperando dado y el usuario mueve o pulsa otro objetivo en el mapa, sincronizarlo al instante
  if (pendingAction && pendingAction.attackerId === cmb.id && targetCmb) {
    if (pendingAction.step === 'roll_d20' || pendingAction.step === 'roll_save' || pendingAction.step === 'roll_heal' || pendingAction.mode === 'autohit') {
      pendingAction.targetId = targetCmb.id;
      pendingAction.targetName = targetCmb.name;
      pendingAction.baseAc = Number(targetCmb.ac) || 10;
      pendingAction.coverLevel = coverInfo?.level || 'none';
      pendingAction.distFeet = coverInfo?.distFeet ?? 5;
      pendingAction.effectiveAc = effAc ?? pendingAction.baseAc;
    }
  }

  const attacks = hero ? (hero.attacks || []) : parseEnemyAttacks(cmb.note || '');
  const resources = hero ? (hero.resources || []) : [];
  const slotEntries = hero ? Object.entries(hero.spellSlots || {}).filter(([, s]) => s && s.max > 0) : [];
  const spellMap = hero ? getAllSpellsMap(hero) : {};
  const cantrips = hero ? (hero.cantrips || []).map(id => spellMap[id]).filter(Boolean) : [];
  const prepared = hero ? (hero.preparedSpells || []).map(id => spellMap[id]).filter(Boolean).sort((a, b) => a.level - b.level) : [];

  return `
    <section class="active-turn-panel card" data-active-cmb="${cmb.id}">
      <div class="flex-between mb-1" style="flex-wrap:wrap;gap:0.45rem;">
        <div class="flex-row" style="gap:0.4rem;">
          <h2 style="font-size:1.18rem;">▶ ${escapeHtml(cmb.name)}</h2>
          <span class="tag">CA ${cmb.ac}</span>
          <span class="tag ${cmb.hp <= 0 ? 'tag-foe' : 'tag-hero'}">${cmb.hp}/${cmb.maxHp} PG</span>
          ${hero && cmb.hp <= 0 ? `<span class="tag tag-foe">💀 Salv. Muerte</span>` : ''}
        </div>
        <div class="flex-row" style="gap:0.3rem;">
          ${hero ? `
            <button class="inspiration-btn ${hero.heroicInspiration ? 'active' : ''}" id="btn-at-insp" title="Inspiración Heroica">★</button>
            ${(cls?.casterType !== 'none' || prepared.length > 0 || cantrips.length > 0)
              ? `<button class="btn btn-secondary btn-xs" id="btn-at-open-spells">✨ Grimorio</button>`
              : ''
            }
            <button class="btn btn-secondary btn-xs" id="btn-at-open-sheet">📄 Hoja</button>
          ` : ''}
        </div>
      </div>

      <!-- Economía del turno -->
      <div class="turn-economy-bar mb-1" style="padding:0.42rem 0.6rem;">
        <button class="economy-pill ${ts.action ? 'used' : ''}" data-turn-econ="action">${ts.action ? '✓' : '○'} Acción</button>
        <button class="economy-pill ${ts.bonus ? 'used' : ''}" data-turn-econ="bonus">${ts.bonus ? '✓' : '○'} Acc. Adic.</button>
        <button class="economy-pill ${ts.reaction ? 'used' : ''}" data-turn-econ="reaction">${ts.reaction ? '✓' : '○'} Reacción</button>
        <button class="economy-pill ${ts.move ? 'used' : ''}" data-turn-econ="move">${ts.move ? '✓' : '○'} Mov. ${remMove}/${speed}p</button>
      </div>

      <!-- 🎯 Selector de Objetivo sincronizado con el mapa -->
      <div class="target-banner ${targetCmb ? 'has-target' : ''} mb-1">
        <div class="flex-row" style="gap:0.4rem;flex:1;min-width:0;">
          <label for="sel-combat-target" class="small" style="font-weight:700;white-space:nowrap;">🎯 Objetivo:</label>
          <select id="sel-combat-target" class="select input-sm" style="max-width:210px;padding:0.22rem 0.45rem;font-size:0.82rem;">
            <option value="">— Pulsa en el mapa o elige aquí —</option>
            ${possibleTargets.map(t => `
              <option value="${t.id}" ${targetCmb?.id === t.id ? 'selected' : ''}>
                ${escapeHtml(t.name)} (${t.hp}/${t.maxHp} PG · CA ${t.ac})
              </option>
            `).join('')}
          </select>
        </div>
        ${targetCmb && coverInfo ? `
          <div class="flex-row" style="gap:0.3rem;">
            <span class="tag tag-ally">${coverInfo.distFeet}p</span>
            <span class="tag ${coverInfo.level === 'total' ? 'tag-foe' : coverInfo.level === 'none' ? 'tag-hero' : 'tag-gold'}">
              ${coverInfo.level === 'total' ? 'Bloqueado' : `CA ef. ${effAc}`}
            </span>
          </div>
        ` : ''}
      </div>

      <!-- CAJA DE NARRACIÓN NOVELESCA (si acaba de resolverse una acción) -->
      ${lastNarration ? renderNarrationBox(lastNarration) : ''}

      <!-- ASISTENTE GUIADO DE DADO EN MESA (cuando ya eligió qué acción hacer) -->
      ${pendingAction ? renderDiceResolverBox(pendingAction) : ''}

      <!-- ⚔ ATAQUES (tanto de Héroe como parseados automáticamente para Enemigos!) -->
      <div class="card-subtle mb-1" style="padding:0.7rem 0.8rem;">
        <h4 class="mb-1" style="font-size:0.88rem;">⚔ ¿Qué ataque realiza ${escapeHtml(cmb.name)}?</h4>
        <div class="turn-actions-list mb-1">
          ${attacks.map((atk, i) => {
            const toHit = hero ? calcAttackBonus(hero, atk) : (Number(atk.bonus) || 0);
            const isRanged = atk.rangeType === 'ranged' || isRangedAction(atk.name, atk.damage);
            const icon = isRanged ? '🏹' : '⚔';
            return `
              <button class="turn-action-chip" data-start-attack="${i}" style="padding:0.38rem 0.6rem;font-size:0.83rem;">
                <span>${icon} <strong>${escapeHtml(atk.name)}</strong></span>
                <span class="tag tag-hero">${formatMod(toHit)}</span>
                <span class="small muted">${escapeHtml(atk.damage)}</span>
                ${atk.mastery ? `<span class="tag tag-gold">${escapeHtml(atk.mastery)}</span>` : ''}
              </button>
            `;
          }).join('')}
        </div>

        <!-- Acciones rápidas con narración -->
        <div class="flex-row" style="gap:0.28rem;">
          <button class="btn btn-secondary btn-xs" data-at-quick="Esquivar" data-at-econ="action">Esquivar</button>
          <button class="btn btn-secondary btn-xs" data-at-quick="Correr" data-at-econ="action">Correr</button>
          <button class="btn btn-secondary btn-xs" data-at-quick="Destrabarse" data-at-econ="action">Destrabarse</button>
          <button class="btn btn-secondary btn-xs" data-at-quick="Esconderse" data-at-econ="action">Esconderse</button>
          <button class="btn btn-secondary btn-xs" data-at-quick="Ayudar a un aliado" data-at-econ="action">Ayudar</button>
          ${hero ? `<button class="btn btn-secondary btn-xs" id="btn-at-potion">🧪 Poción (2d4+2)</button>` : ''}
        </div>
      </div>

      <!-- ✨ CONJUROS (si es lanzador) -->
      ${hero && (slotEntries.length > 0 || cantrips.length > 0 || prepared.length > 0) ? `
        <div class="card-subtle mb-1" style="padding:0.7rem 0.8rem;">
          <div class="flex-between mb-1" style="flex-wrap:wrap;gap:0.35rem;">
            <h4 style="font-size:0.88rem;">✨ Conjuros del Día</h4>
            <div class="flex-row" style="gap:0.45rem;">
              ${slotEntries.map(([lv, slot]) => {
                const avail = Math.max(0, slot.max - slot.used);
                return `
                  <div class="flex-row" style="gap:0.2rem;">
                    <span class="small muted"><strong>${slot.isPact ? `P${lv}` : `N${lv}`}:</strong></span>
                    ${Array.from({ length: slot.max }).map((_, i) => `
                      <button class="pip ${i >= avail ? 'used' : ''}" style="width:17px;height:17px;" data-at-slot-lv="${lv}" data-at-slot-idx="${i}">${i < avail ? '✦' : ''}</button>
                    `).join('')}
                  </div>
                `;
              }).join('')}
            </div>
          </div>

          <div class="flex-row" style="gap:0.28rem;">
            ${cantrips.map(sp => `
              <button class="btn btn-secondary btn-xs" data-start-spell="${sp.id}" data-spell-slot="0" title="${escapeHtml(`${sp.duration || ''} · ${sp.summary}`)}">✦ ${escapeHtml(sp.name)}</button>
            `).join('')}
            ${prepared.map(sp => {
              const slotLv = findLowestAvailableSlot(hero, sp.level);
              return `
                <button class="btn ${slotLv ? 'btn-primary' : 'btn-secondary'} btn-xs" data-start-spell="${sp.id}" data-spell-slot="${slotLv || 0}" ${slotLv ? '' : 'disabled'} title="${escapeHtml(`${sp.duration || ''} · ${sp.summary}`)}">
                  ✨ ${escapeHtml(sp.name)} (N${sp.level})
                </button>
              `;
            }).join('')}
          </div>
        </div>
      ` : ''}

      <!-- ⚡ RECURSOS DE CLASE (héroe) o TÁCTICAS EDITABLES (enemigo) -->
      ${hero && resources.length > 0 ? `
        <div class="card-subtle" style="padding:0.65rem 0.8rem;">
          <h4 class="mb-1" style="font-size:0.88rem;">⚡ Recursos de Clase</h4>
          <div style="display:flex;flex-direction:column;gap:0.35rem;">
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
        </div>
      ` : !hero ? `
        <details class="card-subtle" style="padding:0.6rem 0.8rem;">
          <summary class="small" style="cursor:pointer;font-weight:700;">📜 Ver / editar ficha y tácticas de ${escapeHtml(cmb.name)}</summary>
          <textarea class="textarea mt-1" id="at-enemy-note" rows="2" placeholder="Ej. Cimitarra +4 (1d6+2) o Arco corto +4 (1d6+2).">${escapeHtml(cmb.note || '')}</textarea>
        </details>
      ` : ''}
    </section>
  `;
}

function renderDiceResolverBox(act) {
  const targetLabel = act.targetName ? ` contra <strong>${escapeHtml(act.targetName)}</strong>` : '';

  if (act.step === 'roll_d20') {
    const needed = Math.max(1, act.effectiveAc - act.bonus);
    const meleeWarn = act.rangeType === 'melee' && act.distFeet > 5;
    const totalCoverWarn = act.coverLevel === 'total';
    const coverText = act.coverLevel === 'half' ? ' (+2 Media Cobertura)' : act.coverLevel === 'three_quarters' ? ' (+5 Cobertura 3/4)' : '';

    return `
      <div class="resolver-box mb-1">
        <div class="flex-between mb-1">
          <strong class="small">🎲 Paso 1: Tira <code>1d20</code> en la mesa</strong>
          <button class="btn btn-ghost btn-xs" id="btn-res-cancel">✕</button>
        </div>
        <p class="small">
          <strong>${escapeHtml(act.actionName)}</strong>${targetLabel} ·
          Sumamos <strong>${formatMod(act.bonus)}</strong> automáticamente.
          ${act.targetName ? `CA efectiva: <strong>${act.effectiveAc}</strong>${coverText} (necesitas sacar <strong>${needed <= 20 ? `${needed}+` : '20 natural'}</strong> en el dado).` : ''}
        </p>
        ${meleeWarn ? `<p class="small mt-1" style="color:var(--accent-warn);font-weight:600;">⚠ Está a ${act.distFeet} pies (cuerpo a cuerpo suele ser a 5 pies).</p>` : ''}
        ${totalCoverWarn ? `<p class="small mt-1" style="color:var(--accent-primary);font-weight:600;">🧱 Hay un muro en la línea de visión (Cobertura Total).</p>` : ''}

        <form id="form-resolve-d20" class="resolver-die-row">
          <label for="inp-d20-roll" class="small"><strong>Resultado del d20 (sin sumar bono):</strong></label>
          <input type="number" min="1" max="20" id="inp-d20-roll" class="die-input-lg" placeholder="1–20" required autofocus>
          <button type="submit" class="btn btn-primary btn-sm">Resolver tirada →</button>
        </form>
      </div>
    `;
  }

  if (act.step === 'roll_save') {
    return `
      <div class="resolver-box mb-1">
        <div class="flex-between mb-1">
          <strong class="small">🎲 Tirada de Salvación (${escapeHtml(act.saveAbility)})</strong>
          <button class="btn btn-ghost btn-xs" id="btn-res-cancel">✕</button>
        </div>
        <p class="small">
          <strong>${escapeHtml(act.targetName || 'El objetivo')}</strong> debe tirar <strong>Salvación de ${escapeHtml(act.saveAbility)}</strong> en la mesa contra <strong>CD ${act.saveDc}</strong> por <strong>${escapeHtml(act.actionName)}</strong>.
        </p>
        <div class="resolver-die-row">
          <button type="button" class="btn btn-primary btn-sm" id="btn-save-failed">✕ Falló la salvación</button>
          <button type="button" class="btn btn-secondary btn-sm" id="btn-save-passed">✓ Superó la salvación</button>
        </div>
      </div>
    `;
  }

  if (act.step === 'roll_damage') {
    const headerMsg = act.mode === 'autohit'
      ? `✨ <strong>¡Impacto automático!</strong> (${escapeHtml(act.actionName)})`
      : act.isCrit
        ? `💥 <strong>¡IMPACTO CRÍTICO (20 natural)!</strong> Tira los dados de daño DOBLES`
        : act.mode === 'save'
          ? (act.savePassed ? `✓ Salvación superada — aplica <strong>MITAD</strong> del daño` : `✕ Salvación fallada — aplica daño completo`)
          : `✅ <strong>¡IMPACTO!</strong> (${act.d20Roll} ${formatMod(act.bonus)} = <strong>${act.totalRoll}</strong> vs CA ${act.effectiveAc})`;

    return `
      <div class="resolver-box mb-1">
        <div class="flex-between mb-1">
          <span class="small">${headerMsg}</span>
          <button class="btn btn-ghost btn-xs" id="btn-res-cancel">✕</button>
        </div>
        <p class="small">
          🎲 Tira <strong><code>${escapeHtml(act.damageExpr || '1d6')}</code></strong>${act.isCrit ? ' <strong>(dobla los dados por Crítico)</strong>' : ''} en la mesa e introduce el daño total para <strong>${escapeHtml(act.targetName || 'el objetivo')}</strong>:
        </p>
        <form id="form-resolve-damage" class="resolver-die-row">
          <input type="number" min="0" max="999" id="inp-dmg-roll" class="die-input-lg" placeholder="Daño" required autofocus>
          <button type="submit" class="btn btn-success btn-sm">Aplicar daño y narrar</button>
        </form>
      </div>
    `;
  }

  if (act.step === 'roll_heal') {
    return `
      <div class="resolver-box mb-1">
        <div class="flex-between mb-1">
          <strong class="small">💚 Curación: ${escapeHtml(act.actionName)}</strong>
          <button class="btn btn-ghost btn-xs" id="btn-res-cancel">✕</button>
        </div>
        <p class="small">
          🎲 Tira <strong><code>${escapeHtml(act.healExpr || '2d4+2')}</code></strong> en la mesa e introduce cuántos PG recupera <strong>${escapeHtml(act.targetName)}</strong>:
        </p>
        <form id="form-resolve-heal" class="resolver-die-row">
          <input type="number" min="1" max="999" id="inp-heal-roll" class="die-input-lg" placeholder="PG" required autofocus>
          <button type="submit" class="btn btn-success btn-sm">Curar y narrar</button>
        </form>
      </div>
    `;
  }

  return '';
}

function renderNarrationBox(nar) {
  return `
    <div class="narration-card outcome-${nar.outcome} mb-1">
      <div class="flex-between" style="gap:0.4rem;">
        <div class="flex-row" style="gap:0.35rem;">
          <strong class="small">📖 ${escapeHtml(nar.title)}</strong>
          ${nar.badge ? `<span class="tag ${nar.badgeClass || ''}">${escapeHtml(nar.badge)}</span>` : ''}
        </div>
        <div class="flex-row" style="gap:0.2rem;">
          <button class="btn btn-ghost btn-xs" id="btn-nar-reroll" title="Generar otra frase novelesca">🔄</button>
          <button class="btn btn-ghost btn-xs" id="btn-nar-close" title="Cerrar">✕</button>
        </div>
      </div>
      <p class="narration-quote">«${escapeHtml(nar.text)}»</p>
    </div>
  `;
}

/* ==========================================================================
   Eventos del Panel de Turno Activo + Resolución de Dados y Narrador
   ========================================================================== */

function consumeSpellAndEffectIfNeeded(camp, hero, activeCmb, spellMeta) {
  if (!spellMeta || !hero) return;
  const { slotLevel, spellObj } = spellMeta;
  if (slotLevel > 0 && hero.spellSlots?.[slotLevel] && hero.spellSlots[slotLevel].used < hero.spellSlots[slotLevel].max) {
    hero.spellSlots[slotLevel].used += 1;
  }
  hero.castLog = Array.isArray(hero.castLog) ? hero.castLog : [];
  hero.castLog.push({ spellId: spellObj.id, name: spellObj.name, slotLevel, time: Date.now() });

  if (spellObj.durationRounds > 0) {
    addActiveEffectToCampaign(camp, {
      name: spellObj.name,
      casterId: hero.id,
      casterName: hero.name,
      remainingRounds: spellObj.durationRounds,
      totalRounds: spellObj.durationRounds,
      concentration: spellObj.concentration,
      note: spellObj.summary
    });
  }
  if (spellObj.concentration) {
    hero.concentratingSpell = spellObj.name;
    hero.conditions = hero.conditions || [];
    if (!hero.conditions.includes('concentrando')) hero.conditions.push('concentrando');
    if (activeCmb) {
      activeCmb.conditions = activeCmb.conditions || [];
      if (!activeCmb.conditions.includes('concentrando')) activeCmb.conditions.push('concentrando');
    }
  }
}

function bindActiveTurnPanelEvents(container, camp, activeCmb, activeHero, ctx) {
  const panel = container.querySelector('.active-turn-panel');
  if (!panel) return;

  // Foco automático en el input del dado si está abierto el asistente
  setTimeout(() => {
    const dieInp = panel.querySelector('#inp-d20-roll, #inp-dmg-roll, #inp-heal-roll');
    if (dieInp) dieInp.focus();
  }, 20);

  // Cambiar objetivo desde el desplegable (sincronizado con el mapa!)
  panel.querySelector('#sel-combat-target')?.addEventListener('change', (e) => {
    setSelectedGridTargetId(e.target.value || null);
    if (pendingAction) {
      // Actualizar objetivo en la acción pendiente si cambió
      const list = camp.combat.combatants || [];
      const newTgt = list.find(x => x.id === e.target.value);
      if (newTgt) {
        const cov = calcCoverBetween(camp.combat, activeCmb, newTgt);
        pendingAction.targetId = newTgt.id;
        pendingAction.targetName = newTgt.name;
        pendingAction.baseAc = Number(newTgt.ac) || 10;
        pendingAction.coverLevel = cov.level;
        pendingAction.distFeet = cov.distFeet;
        pendingAction.effectiveAc = pendingAction.baseAc + coverAcBonus(cov.level);
      }
    }
    store.notify();
  });

  // Economía del turno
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

  // Helper para obtener objetivo actual o sugerir el primer enemigo/héroe vivo
  const resolveDefaultTarget = (preferAlly = false) => {
    const list = camp.combat.combatants || [];
    const mapTgtId = getSelectedGridTargetId();
    const explicit = list.find(x => x.id === mapTgtId && x.id !== activeCmb.id);
    if (explicit) return explicit;
    if (preferAlly) return activeCmb;
    const isHeroTurn = activeCmb.type === 'hero' || activeCmb.type === 'ally';
    const candidates = list.filter(x => x.id !== activeCmb.id && x.hp > 0 && (isHeroTurn ? x.type === 'foe' : x.type !== 'foe'));
    if (candidates[0]) {
      setSelectedGridTargetId(candidates[0].id);
      return candidates[0];
    }
    return list.find(x => x.id !== activeCmb.id) || null;
  };

  // 1) Iniciar un ATAQUE (Héroe o Enemigo) -> abre el Asistente de Dado en Mesa
  panel.querySelectorAll('[data-start-attack]').forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.startAttack);
      const attacks = activeHero ? (activeHero.attacks || []) : parseEnemyAttacks(activeCmb.note || '');
      const atk = attacks[idx];
      if (!atk) return;

      const tgt = resolveDefaultTarget(false);
      const cov = tgt ? calcCoverBetween(camp.combat, activeCmb, tgt) : { level: 'none', distFeet: 5 };
      const bonus = activeHero ? calcAttackBonus(activeHero, atk) : (Number(atk.bonus) || 0);
      const baseAc = tgt ? (Number(tgt.ac) || 10) : 12;

      pendingAction = {
        step: 'roll_d20',
        mode: 'attack',
        attackerId: activeCmb.id,
        attackerName: activeCmb.name,
        targetId: tgt?.id || null,
        targetName: tgt?.name || 'el objetivo',
        actionName: atk.name,
        weaponKind: atk.weaponKind || classifyWeaponKind(atk.name, atk.damage),
        rangeType: atk.rangeType || (isRangedAction(atk.name, atk.damage) ? 'ranged' : 'melee'),
        mastery: atk.mastery || '',
        bonus,
        damageExpr: atk.damage || '1d6',
        effectiveAc: baseAc + coverAcBonus(cov.level),
        baseAc,
        coverLevel: cov.level,
        distFeet: cov.distFeet,
        spellMeta: null,
        econ: 'action'
      };
      store.notify();
    });
  });

  // 2) Iniciar un CONJURO (Truco o Preparado) -> guía según sea ataque, salvación, auto-hit, curación o buff
  panel.querySelectorAll('[data-start-spell]').forEach(btn => {
    btn.addEventListener('click', () => {
      if (!activeHero) return;
      const spId = btn.dataset.startSpell;
      const slotLevel = Number(btn.dataset.spellSlot) || 0;
      const sp = getAllSpellsMap(activeHero)[spId];
      if (!sp) return;
      if (sp.level > 0 && slotLevel === 0) return;

      const info = analyzeSpellAction(sp, activeHero);
      const spellStats = calcSpellStats(activeHero) || { dc: 12, attackBonus: 4 };
      const econ = sp.castingTime.toLowerCase().includes('adicional')
        ? 'bonus'
        : sp.castingTime.toLowerCase().includes('reacción')
          ? 'reaction'
          : 'action';

      if (info.mode === 'utility') {
        // Conjuro de apoyo/utilidad (ej. Armadura de Mago, Escudo, Bendición, Detectar Magia) -> resuelve al instante con narración!
        const tgt = getSelectedGridTargetId()
          ? (camp.combat.combatants || []).find(x => x.id === getSelectedGridTargetId()) || activeCmb
          : activeCmb;
        store.mutateActiveCampaign(c => {
          const h = c.characters.find(x => x.id === activeHero.id);
          const t = c.combat.combatants.find(x => x.id === activeCmb.id);
          if (t) ensureTurnState(t)[econ] = true;
          consumeSpellAndEffectIfNeeded(c, h, t, { slotLevel, spellObj: sp });
          pushCombatLog(c, `${h.name} lanza ${sp.name}${slotLevel > 0 ? ` (Nv.${slotLevel})` : ''}${sp.durationRounds > 0 ? ` · ${sp.duration}` : ''}.`);
        });
        const params = { outcome: 'buff', attackerName: activeHero.name, targetName: tgt.name, actionName: sp.name, weaponKind: info.weaponKind };
        lastNarration = {
          outcome: 'buff',
          title: `${sp.name}${sp.durationRounds > 0 ? ` · ${sp.duration}` : ''}`,
          badge: slotLevel > 0 ? `Espacio Nv.${slotLevel}` : 'Truco',
          badgeClass: 'tag-ally',
          text: generateNarrative(params),
          params
        };
        pendingAction = null;
        store.notify();
        return;
      }

      if (info.mode === 'heal') {
        const tgt = resolveDefaultTarget(true);
        pendingAction = {
          step: 'roll_heal',
          mode: 'heal',
          attackerId: activeCmb.id,
          attackerName: activeHero.name,
          targetId: tgt.id,
          targetName: tgt.name,
          actionName: sp.name,
          weaponKind: 'heal',
          healExpr: info.healExpr,
          spellMeta: { slotLevel, spellObj: sp },
          econ
        };
        store.notify();
        return;
      }

      const tgt = resolveDefaultTarget(false);
      const cov = tgt ? calcCoverBetween(camp.combat, activeCmb, tgt) : { level: 'none', distFeet: 15 };
      const baseAc = tgt ? (Number(tgt.ac) || 10) : 12;

      if (info.mode === 'autohit') {
        pendingAction = {
          step: 'roll_damage',
          mode: 'autohit',
          attackerId: activeCmb.id,
          attackerName: activeHero.name,
          targetId: tgt?.id || null,
          targetName: tgt?.name || 'el objetivo',
          actionName: sp.name,
          weaponKind: info.weaponKind,
          damageExpr: info.damageExpr,
          isCrit: false,
          spellMeta: { slotLevel, spellObj: sp },
          econ
        };
        store.notify();
        return;
      }

      if (info.mode === 'save') {
        pendingAction = {
          step: 'roll_save',
          mode: 'save',
          attackerId: activeCmb.id,
          attackerName: activeHero.name,
          targetId: tgt?.id || null,
          targetName: tgt?.name || 'el objetivo',
          actionName: sp.name,
          weaponKind: info.weaponKind,
          saveAbility: info.saveAbility,
          saveDc: spellStats.dc,
          damageExpr: info.damageExpr,
          halfOnSave: info.halfOnSave,
          spellMeta: { slotLevel, spellObj: sp },
          econ
        };
        store.notify();
        return;
      }

      // Conjuro con tirada de ataque
      pendingAction = {
        step: 'roll_d20',
        mode: 'attack',
        attackerId: activeCmb.id,
        attackerName: activeHero.name,
        targetId: tgt?.id || null,
        targetName: tgt?.name || 'el objetivo',
        actionName: sp.name,
        weaponKind: info.weaponKind,
        rangeType: 'ranged',
        bonus: spellStats.attackBonus,
        damageExpr: info.damageExpr,
        effectiveAc: baseAc + coverAcBonus(cov.level),
        baseAc,
        coverLevel: cov.level,
        distFeet: cov.distFeet,
        spellMeta: { slotLevel, spellObj: sp },
        econ
      };
      store.notify();
    });
  });

  // Poción de curación (Acción Adicional 2024)
  panel.querySelector('#btn-at-potion')?.addEventListener('click', () => {
    const tgt = getSelectedGridTargetId()
      ? (camp.combat.combatants || []).find(x => x.id === getSelectedGridTargetId()) || activeCmb
      : activeCmb;
    pendingAction = {
      step: 'roll_heal',
      mode: 'heal',
      attackerId: activeCmb.id,
      attackerName: activeCmb.name,
      targetId: tgt.id,
      targetName: tgt.name,
      actionName: 'Poción de Curación',
      weaponKind: 'heal',
      healExpr: '2d4+2 PG',
      spellMeta: null,
      econ: 'bonus'
    };
    store.notify();
  });

  // Acciones rápidas con narración novelesca
  panel.querySelectorAll('[data-at-quick]').forEach(btn => {
    btn.addEventListener('click', () => {
      const label = btn.dataset.atQuick;
      const econ = btn.dataset.atEcon || 'action';
      store.mutateActiveCampaign(c => {
        const t = c.combat.combatants.find(x => x.id === activeCmb.id);
        if (t) ensureTurnState(t)[econ] = true;
        pushCombatLog(c, `${activeCmb.name}: ${label}.`);
      });
      const params = { outcome: 'quick', attackerName: activeCmb.name, actionName: label };
      lastNarration = {
        outcome: 'quick',
        title: `${activeCmb.name} — ${label}`,
        badge: econ === 'bonus' ? 'Acc. Adicional' : 'Acción',
        badgeClass: 'tag-gold',
        text: generateNarrative(params),
        params
      };
      pendingAction = null;
      store.notify();
    });
  });

  // --- RESOLUCIÓN DE PASOS DEL ASISTENTE DE DADOS ---
  panel.querySelector('#btn-res-cancel')?.addEventListener('click', () => {
    pendingAction = null;
    store.notify();
  });

  // Paso A: Resolver tirada de d20 (ataque)
  panel.querySelector('#form-resolve-d20')?.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!pendingAction) return;
    const d20 = parseInt(panel.querySelector('#inp-d20-roll').value, 10);
    if (Number.isNaN(d20) || d20 < 1 || d20 > 20) return;

    const act = pendingAction;
    const total = d20 + act.bonus;
    const isFumble = d20 === 1;
    const isCrit = d20 === 20;
    const hits = isCrit || (!isFumble && total >= act.effectiveAc);

    // Marcar acción usada y gastar espacio de conjuro si era un conjuro
    store.mutateActiveCampaign(c => {
      const t = c.combat.combatants.find(x => x.id === act.attackerId);
      if (t) ensureTurnState(t)[act.econ || 'action'] = true;
      if (act.spellMeta && activeHero) {
        const h = c.characters.find(x => x.id === activeHero.id);
        consumeSpellAndEffectIfNeeded(c, h, t, act.spellMeta);
      }
      if (!hits) {
        pushCombatLog(c, `${act.attackerName} falla ${act.actionName} contra ${act.targetName} (dado ${d20}${formatMod(act.bonus)} = ${total} vs CA ${act.effectiveAc}).`);
      }
    });

    if (!hits) {
      const outcome = isFumble ? 'fumble' : 'miss';
      const params = {
        outcome,
        attackerName: act.attackerName,
        targetName: act.targetName,
        actionName: act.actionName,
        weaponKind: act.weaponKind,
        coverLevel: act.coverLevel
      };
      lastNarration = {
        outcome,
        title: isFumble ? '¡Pifia! (1 natural)' : `Fallo (${d20} ${formatMod(act.bonus)} = ${total} vs CA ${act.effectiveAc})`,
        badge: 'No impacta',
        badgeClass: 'tag-gold',
        text: generateNarrative(params),
        params
      };
      pendingAction = null;
      store.notify();
    } else {
      // ¡Impacto! Pasamos al paso de tirar daño
      pendingAction = {
        ...act,
        step: 'roll_damage',
        isCrit,
        d20Roll: d20,
        totalRoll: total,
        spellMeta: null // Ya consumido arriba
      };
      store.notify();
    }
  });

  // Paso B: Resolver Salvación (Falló / Superó)
  const handleSaveResult = (passed) => {
    if (!pendingAction) return;
    const act = pendingAction;
    store.mutateActiveCampaign(c => {
      const t = c.combat.combatants.find(x => x.id === act.attackerId);
      if (t) ensureTurnState(t)[act.econ || 'action'] = true;
      if (act.spellMeta && activeHero) {
        const h = c.characters.find(x => x.id === activeHero.id);
        consumeSpellAndEffectIfNeeded(c, h, t, act.spellMeta);
      }
    });

    const needsDamage = Boolean(act.damageExpr) && (!passed || act.halfOnSave);
    if (needsDamage) {
      pendingAction = {
        ...act,
        step: 'roll_damage',
        savePassed: passed,
        spellMeta: null
      };
      store.notify();
    } else {
      const outcome = passed ? 'save_pass' : 'save_fail';
      const params = {
        outcome,
        attackerName: act.attackerName,
        targetName: act.targetName,
        actionName: act.actionName,
        weaponKind: act.weaponKind,
        saveAbility: act.saveAbility,
        damage: 0
      };
      store.mutateActiveCampaign(c => {
        pushCombatLog(c, `${act.targetName} ${passed ? 'supera' : 'falla'} salvación de ${act.saveAbility} (CD ${act.saveDc}) ante ${act.actionName}.`);
      });
      lastNarration = {
        outcome,
        title: passed ? `Salvación de ${act.saveAbility} superada` : `¡Efecto aplicado! (Falla ${act.saveAbility})`,
        badge: `CD ${act.saveDc}`,
        badgeClass: passed ? 'tag-gold' : 'tag-hero',
        text: generateNarrative(params),
        params
      };
      pendingAction = null;
      store.notify();
    }
  };

  panel.querySelector('#btn-save-failed')?.addEventListener('click', () => handleSaveResult(false));
  panel.querySelector('#btn-save-passed')?.addEventListener('click', () => handleSaveResult(true));

  // Paso C: Aplicar daño y generar narración novelesca
  panel.querySelector('#form-resolve-damage')?.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!pendingAction) return;
    const dmg = Math.max(0, parseInt(panel.querySelector('#inp-dmg-roll').value, 10) || 0);
    const act = pendingAction;

    // Si era autohit (Proyectil Mágico), gastar espacio ahora
    if (act.spellMeta && activeHero) {
      store.mutateActiveCampaign(c => {
        const h = c.characters.find(x => x.id === activeHero.id);
        const t = c.combat.combatants.find(x => x.id === act.attackerId);
        if (t) ensureTurnState(t)[act.econ || 'action'] = true;
        consumeSpellAndEffectIfNeeded(c, h, t, act.spellMeta);
      });
    }

    let remainingHp = 1;
    if (act.targetId && dmg > 0) {
      applyCombatantHpDelta(act.targetId, -dmg, ctx);
      const updated = store.getActiveCampaign()?.combat?.combatants?.find(x => x.id === act.targetId);
      if (updated) remainingHp = updated.hp;
    }

    let outcome = 'hit';
    if (remainingHp <= 0 && act.targetId) outcome = 'kill';
    else if (act.isCrit) outcome = 'crit';
    else if (act.mode === 'save') outcome = act.savePassed ? 'save_pass' : 'save_fail';

    const params = {
      outcome,
      attackerName: act.attackerName,
      targetName: act.targetName,
      actionName: act.actionName,
      weaponKind: act.weaponKind,
      damage: dmg,
      saveAbility: act.saveAbility
    };

    lastNarration = {
      outcome,
      title: outcome === 'kill'
        ? `¡${act.targetName} cae derrotado!`
        : act.isCrit
          ? `¡Crítico! — ${dmg} de daño`
          : `¡Impacto! — ${dmg} de daño`,
      badge: act.mastery ? `Maestría: ${act.mastery}` : `-${dmg} PG`,
      badgeClass: outcome === 'kill' || act.isCrit ? 'tag-foe' : 'tag-hero',
      text: generateNarrative(params),
      params
    };
    pendingAction = null;
    store.notify();
  });

  // Paso D: Aplicar curación y narrar
  panel.querySelector('#form-resolve-heal')?.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!pendingAction) return;
    const heal = Math.max(1, parseInt(panel.querySelector('#inp-heal-roll').value, 10) || 1);
    const act = pendingAction;

    store.mutateActiveCampaign(c => {
      const t = c.combat.combatants.find(x => x.id === act.attackerId);
      if (t) ensureTurnState(t)[act.econ || 'action'] = true;
      if (act.spellMeta && activeHero) {
        const h = c.characters.find(x => x.id === activeHero.id);
        consumeSpellAndEffectIfNeeded(c, h, t, act.spellMeta);
      }
    });

    if (act.targetId) {
      applyCombatantHpDelta(act.targetId, heal, ctx);
    }

    const params = {
      outcome: 'heal',
      attackerName: act.attackerName,
      targetName: act.targetName,
      actionName: act.actionName,
      weaponKind: 'heal',
      damage: heal
    };
    lastNarration = {
      outcome: 'heal',
      title: `Curación — +${heal} PG a ${act.targetName}`,
      badge: `+${heal} PG`,
      badgeClass: 'tag-hero',
      text: generateNarrative(params),
      params
    };
    pendingAction = null;
    store.notify();
  });

  // Botones de la caja de narración
  panel.querySelector('#btn-nar-reroll')?.addEventListener('click', () => {
    if (!lastNarration?.params) return;
    lastNarration.text = generateNarrative({ ...lastNarration.params, previousText: lastNarration.text });
    store.notify();
  });
  panel.querySelector('#btn-nar-close')?.addEventListener('click', () => {
    lastNarration = null;
    store.notify();
  });

  // Pips de espacios de conjuro manuales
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

  // Recursos de clase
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
}

/* ==========================================================================
   Concentración, Efectos Activos, Toolbar y Filas de Iniciativa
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
          ${effects.length === 0 ? `<span class="small muted">Los conjuros con duración (Armadura de Mago 8 h, Bendición 1 min...) aparecerán aquí automáticamente.</span>` : ''}
        </div>
        <div class="flex-row" style="gap:0.3rem;">
          <span class="small muted">Avanzar tiempo:</span>
          <button class="btn btn-secondary btn-xs" data-adv-time="10">+1 min</button>
          <button class="btn btn-secondary btn-xs" data-adv-time="100">+10 min</button>
          <button class="btn btn-secondary btn-xs" data-adv-time="600">+1 h</button>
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
      ctx.showToast(expiredNames.length ? `⏱ Expiraron: ${expiredNames.join(', ')}` : `⏱ Tiempo avanzado (+${formatDurationRounds(delta)}).`);
    });
  });

  container.querySelectorAll('[data-remove-effect]').forEach(btn => {
    btn.addEventListener('click', () => {
      const effId = btn.dataset.removeEffect;
      store.mutateActiveCampaign(c => {
        const eff = (c.activeEffects || []).find(e => e.id === effId);
        c.activeEffects = (c.activeEffects || []).filter(e => e.id !== effId);
        if (eff?.concentration && eff.casterId) dropHeroConcentration(c, eff.casterId);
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
        <input type="number" class="init-input" data-cmb-init value="${cmb.initiative}" title="Resultado de iniciativa">
        <div class="muted" style="font-size:0.68rem;margin-top:2px;">Inic.${cmb.type === 'hero' ? ` (${formatMod(cmb.initBonus)})` : ''}</div>
      </div>

      <div>
        <div class="flex-row" style="gap:0.4rem;">
          <strong style="font-family:var(--font-display);font-size:1.05rem;">${escapeHtml(cmb.name)}</strong>
          <span class="tag ${tagClass}">${tagLabel}</span>
          <span class="tag">CA ${cmb.ac}</span>
          ${isTurn ? `<span class="tag tag-gold">▶ Turno</span>` : ''}
          ${defeated && cmb.type === 'foe' ? `<span class="tag tag-foe">Derrotado</span>` : ''}
          ${ts.reaction ? `<span class="tag">Reac. usada</span>` : ''}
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
        ${!isTurn ? `<button class="btn btn-ghost btn-xs" data-cmb-focus="${idx}" title="Pasar turno aquí">▶</button>` : ''}
        ${isCaster ? `<button class="btn btn-secondary btn-xs" data-cmb-spells="${hero.id}" title="Grimorio">✨</button>` : ''}
        ${hero ? `<button class="btn btn-secondary btn-xs" data-cmb-sheet="${hero.id}" title="Hoja">📄</button>` : ''}
        <button class="btn btn-ghost btn-xs" data-cmb-del title="Quitar">✕</button>
      </div>
    </div>
  `;
}

function bindCombatToolbarEvents(container, camp, ctx) {
  container.querySelector('#btn-goto-dm-from-combat')?.addEventListener('click', () => ctx.navigate('dmguide'));

  const loadParty = () => {
    if (camp.characters.length === 0) {
      ctx.showToast('Primero crea algún personaje en Grupo y Mesa.');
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
    clearTurnAssistant();
    store.mutateActiveCampaign(c => { c.combat.phase = 'setup'; });
  });

  container.querySelector('#btn-sort-init')?.addEventListener('click', () => {
    clearTurnAssistant();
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

  container.querySelector('#btn-next-turn')?.addEventListener('click', () => {
    let newRoundToast = '';
    let expiredToast = '';
    clearTurnAssistant();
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
    clearTurnAssistant();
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
    if (!confirm('¿Terminar este combate? Se limpiarán los enemigos y el orden de iniciativa (tus héroes mantienen sus PG y conjuros).')) return;
    clearTurnAssistant();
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
    ctx.showToast('Combate terminado.');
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
      clearTurnAssistant();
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
        applyCombatantHpDelta(cmbId, Number(btn.dataset.cmbHp), ctx);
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
            if (CONCENTRATION_BREAKING_CONDS.includes(cid) && (h.concentratingSpell || h.conditions.includes('concentrando'))) {
              const dropped = dropHeroConcentration(c, h.id) || 'su conjuro';
              pushCombatLog(c, `${h.name} quedó ${cid} y perdió automáticamente la concentración en ${dropped}.`);
              droppedToast = `⚠ ${h.name} perdió la concentración en ${dropped}.`;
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
            if (cid === 'concentrando') dropHeroConcentration(c, t.characterId);
            else {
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
        if (c.combat.activeIndex >= c.combat.combatants.length) c.combat.activeIndex = 0;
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
