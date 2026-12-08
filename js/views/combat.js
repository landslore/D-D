/**
 * Vista: Rastreador de Combate e Iniciativa con Panel de Turno Activo
 * Permite controlar ataques, conjuros, espacios, recursos, acciones de turno y fichas
 * tanto de héroes como de enemigos sin salir nunca de la pantalla de iniciativa.
 */
import { store } from '../store.js';
import { CLASS_MAP, CONDITIONS_2024, getResourceHelp } from '../rules2024.js';
import { SPELL_MAP } from '../spells2024.js';
import {
  calcAttackBonus,
  calcInitiative,
  escapeHtml,
  formatMod,
  getSpeed,
  hpHealthClass,
  uid
} from '../utils.js';
import { openCharacterSheetModal } from './party.js';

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
  if (camp.combat.log.length > 25) camp.combat.log.length = 25;
}

export function renderCombatView(container, ctx) {
  const camp = store.getActiveCampaign();
  if (!camp) return;

  const combat = camp.combat || { round: 1, activeIndex: 0, combatants: [], log: [] };
  const list = combat.combatants || [];
  if (combat.activeIndex >= list.length) combat.activeIndex = 0;
  const activeCmb = list[combat.activeIndex] || null;
  const activeHero = activeCmb ? getHeroForCombatant(camp, activeCmb) : null;
  const log = Array.isArray(combat.log) ? combat.log : [];

  container.innerHTML = `
    <div class="section-header">
      <div>
        <h1>Combate e Iniciativa</h1>
        <p class="section-subtitle">Gestiona el turno actual, ataques, conjuros, recursos y vida de héroes y enemigos desde una sola pantalla.</p>
      </div>
      <div class="section-actions">
        <button class="btn btn-secondary btn-sm" id="btn-load-party">+ Cargar Grupo</button>
        <button class="btn btn-secondary btn-sm" id="btn-sort-init">↓ Ordenar Iniciativa</button>
        ${list.length > 0 ? `<button class="btn btn-danger btn-sm" id="btn-clear-foes">Limpiar Enemigos</button>` : ''}
      </div>
    </div>

    <div class="combat-toolbar">
      <div class="flex-row" style="gap:1rem;">
        <div class="round-badge">
          <span class="tag tag-gold">Ronda ${combat.round}</span>
          ${activeCmb
            ? `<span>Turno de: <strong style="color:var(--accent-primary);">${escapeHtml(activeCmb.name)}</strong></span>`
            : `<span class="small muted">Sin combatientes aún</span>`
          }
        </div>
      </div>
      <div class="flex-row">
        <button class="btn btn-secondary btn-sm" id="btn-prev-turn" ${list.length === 0 ? 'disabled' : ''}>← Anterior</button>
        <button class="btn btn-primary" id="btn-next-turn" ${list.length === 0 ? 'disabled' : ''}>Siguiente Turno →</button>
        <button class="btn btn-ghost btn-sm" id="btn-reset-rounds" ${list.length === 0 ? 'disabled' : ''}>Ronda 1</button>
      </div>
    </div>

    <!-- Panel interactivo del turno activo -->
    ${activeCmb ? renderActiveTurnPanel(activeCmb, activeHero, combat.round) : ''}

    ${list.length === 0 ? `
      <div class="empty-state mb-2">
        <h3>La mesa está en calma</h3>
        <p>Pulsa <strong>"+ Cargar Grupo"</strong> para traer a los personajes de la partida y añade los enemigos del encuentro (o lánzalos directamente desde la <strong>Guía del Máster</strong>).</p>
        <button class="btn btn-primary" id="btn-empty-load-party">+ Cargar Grupo en Combate</button>
      </div>
    ` : `
      <div class="combat-list mb-2">
        ${list.map((cmb, idx) => renderCombatantRow(cmb, idx, idx === combat.activeIndex, getHeroForCombatant(camp, cmb))).join('')}
      </div>
    `}

    <!-- Añadir enemigo o aliado rápido -->
    <div class="card mb-2">
      <form id="add-combatant-form" style="display:grid;grid-template-columns:1.5fr 76px 82px 76px 76px 110px 1.4fr auto;gap:0.55rem;align-items:end;">
        <div class="field">
          <label for="cmb-name">Añadir enemigo o aliado</label>
          <input class="input input-sm" id="cmb-name" placeholder="Ej. Trasgo, Lobo..." required>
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
          ${log.slice(0, 8).map(item => `
            <div class="combat-log-item small">
              <span class="tag">R${item.round}</span>
              <span>${escapeHtml(item.text)}</span>
            </div>
          `).join('')}
        </div>
      </div>
    ` : ''}
  `;

  bindCombatToolbarEvents(container, camp, ctx);
  if (activeCmb) bindActiveTurnPanelEvents(container, activeCmb, activeHero, ctx);
  bindCombatantRowEvents(container, ctx);
}

/* ==========================================================================
   Panel de Turno Activo (Todo lo que puede hacer el combatiente actual)
   ========================================================================== */

function renderActiveTurnPanel(cmb, hero, round) {
  const ts = ensureTurnState(cmb);
  const speed = hero ? getSpeed(hero) : 30;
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

      <!-- Economía de turno (Acción, Acc. Adicional, Reacción, Movimiento) -->
      <div class="turn-economy-bar mb-2">
        <span class="small muted" style="font-weight:700;">Economía del turno:</span>
        <button class="economy-pill ${ts.action ? 'used' : ''}" data-turn-econ="action">${ts.action ? '✓' : '○'} Acción</button>
        <button class="economy-pill ${ts.bonus ? 'used' : ''}" data-turn-econ="bonus">${ts.bonus ? '✓' : '○'} Acc. Adicional</button>
        <button class="economy-pill ${ts.reaction ? 'used' : ''}" data-turn-econ="reaction">${ts.reaction ? '✓' : '○'} Reacción</button>
        <button class="economy-pill ${ts.move ? 'used' : ''}" data-turn-econ="move">${ts.move ? '✓' : '○'} Movimiento${hero ? ` (${speed}p)` : ''}</button>
      </div>

      ${hero ? `
        <div class="active-turn-grid">
          <!-- Columna 1: Ataques y Acciones Rápidas -->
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

          <!-- Columna 2: Conjuros y Recursos de Clase -->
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
                  <button class="btn btn-secondary btn-xs" data-at-cast-cantrip="${sp.id}" title="${escapeHtml(sp.summary)}">✦ ${escapeHtml(sp.name)}</button>
                `).join('')}
                ${prepared.map(sp => {
                  const slotLv = findLowestAvailableSlot(hero, sp.level);
                  return `
                    <button class="btn ${slotLv ? 'btn-primary' : 'btn-secondary'} btn-xs" data-at-cast-spell="${sp.id}" data-at-cast-lv="${slotLv || 0}" ${slotLv ? '' : 'disabled'} title="${escapeHtml(sp.summary)}">
                      ✨ ${escapeHtml(sp.name)} (Nv.${sp.level})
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
        <!-- Panel para ENEMIGO o ALIADO -->
        <div class="active-turn-grid">
          <div class="card-subtle">
            <div class="field">
              <label for="at-enemy-note">⚔ Ficha, ataques y tácticas de ${escapeHtml(cmb.name)}</label>
              <textarea class="textarea" id="at-enemy-note" rows="2" placeholder="Ej. Cimitarra +4 (1d6+2) o Arco corto +4 (1d6+2). Acción Astuta: Esconderse.">${escapeHtml(cmb.note || '')}</textarea>
            </div>
          </div>
          <div class="card-subtle">
            <h4 class="mb-1">📋 Registrar acción de ${escapeHtml(cmb.name)}</h4>
            <div class="flex-row mb-1" style="gap:0.35rem;">
              <button class="btn btn-primary btn-xs" data-at-quick="Atacó cuerpo a cuerpo" data-at-econ="action">⚔ Atacó cuerpo a cuerpo</button>
              <button class="btn btn-secondary btn-xs" data-at-quick="Atacó a distancia" data-at-econ="action">🏹 Atacó a distancia</button>
              <button class="btn btn-secondary btn-xs" data-at-quick="Lanzó un conjuro / habilidad especial" data-at-econ="action">✨ Habilidad / Conjuro</button>
              <button class="btn btn-secondary btn-xs" data-at-quick="Se escondió o destrabó" data-at-econ="bonus">Acc. Adicional</button>
              <button class="btn btn-secondary btn-xs" data-at-quick="Corrió / se reposicionó" data-at-econ="action">Corrió</button>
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
   Eventos de barra de herramientas, panel activo y filas
   ========================================================================== */

function bindCombatToolbarEvents(container, camp, ctx) {
  const loadParty = () => {
    if (camp.characters.length === 0) {
      ctx.showToast('Primero crea algún personaje en la pestaña Grupo y Mesa.');
      return;
    }
    let added = 0;
    store.mutateActiveCampaign(c => {
      const existing = c.combat.combatants;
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
            initiative: 0,
            initBonus: calcInitiative(hero),
            hp: hero.hp.current,
            maxHp: hero.hp.max,
            ac: hero.ac,
            conditions: [...(hero.conditions || [])],
            turnState: { action: false, bonus: false, reaction: false, move: false },
            note: hero.playerName || ''
          });
          added++;
        }
      });
    });
    ctx.showToast(added > 0 ? `${added} héroe(s) cargados. Introduce sus tiradas de iniciativa.` : 'Datos del grupo actualizados en combate.');
  };

  container.querySelector('#btn-load-party')?.addEventListener('click', loadParty);
  container.querySelector('#btn-empty-load-party')?.addEventListener('click', loadParty);

  container.querySelector('#btn-sort-init')?.addEventListener('click', () => {
    store.mutateActiveCampaign(c => {
      c.combat.combatants.sort((a, b) => {
        const diff = (Number(b.initiative) || 0) - (Number(a.initiative) || 0);
        if (diff !== 0) return diff;
        return (Number(b.initBonus) || 0) - (Number(a.initBonus) || 0);
      });
      c.combat.activeIndex = 0;
    });
    ctx.showToast('Orden de iniciativa actualizado.');
  });

  container.querySelector('#btn-next-turn')?.addEventListener('click', () => {
    store.mutateActiveCampaign(c => {
      const len = c.combat.combatants.length;
      if (len === 0) return;
      c.combat.activeIndex += 1;
      if (c.combat.activeIndex >= len) {
        c.combat.activeIndex = 0;
        c.combat.round += 1;
      }
      // Reiniciar economía del turno del nuevo combatiente activo
      const next = c.combat.combatants[c.combat.activeIndex];
      if (next) next.turnState = { action: false, bonus: false, reaction: false, move: false };
    });
  });

  container.querySelector('#btn-prev-turn')?.addEventListener('click', () => {
    store.mutateActiveCampaign(c => {
      const len = c.combat.combatants.length;
      if (len === 0) return;
      c.combat.activeIndex -= 1;
      if (c.combat.activeIndex < 0) {
        c.combat.activeIndex = len - 1;
        c.combat.round = Math.max(1, c.combat.round - 1);
      }
    });
  });

  container.querySelector('#btn-reset-rounds')?.addEventListener('click', () => {
    store.mutateActiveCampaign(c => {
      c.combat.round = 1;
      c.combat.activeIndex = 0;
      c.combat.log = [];
      c.combat.combatants.forEach(x => {
        x.turnState = { action: false, bonus: false, reaction: false, move: false };
      });
    });
  });

  container.querySelector('#btn-clear-foes')?.addEventListener('click', () => {
    store.mutateActiveCampaign(c => {
      c.combat.combatants = c.combat.combatants.filter(x => x.type === 'hero');
      c.combat.round = 1;
      c.combat.activeIndex = 0;
      c.combat.log = [];
      c.combat.combatants.forEach(x => {
        x.turnState = { action: false, bonus: false, reaction: false, move: false };
      });
    });
    ctx.showToast('Enemigos eliminados del combate.');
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
          note
        });
      }
    });
    container.querySelector('#cmb-name').value = '';
    container.querySelector('#cmb-note').value = '';
    ctx.showToast(`${count > 1 ? `${count}× ` : ''}${baseName} añadido al combate.`);
  });
}

function bindActiveTurnPanelEvents(container, activeCmb, activeHero, ctx) {
  const panel = container.querySelector('.active-turn-panel');
  if (!panel) return;

  // Toggle economía de turno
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

  // Abrir hoja / grimorio sin salir de Combate
  panel.querySelector('#btn-at-open-sheet')?.addEventListener('click', () => {
    if (activeHero) openCharacterSheetModal(activeHero.id, ctx, 'stats');
  });
  panel.querySelector('#btn-at-open-spells')?.addEventListener('click', () => {
    if (activeHero) openCharacterSheetModal(activeHero.id, ctx, 'magic');
  });

  // Inspiración Heroica del héroe activo
  panel.querySelector('#btn-at-insp')?.addEventListener('click', () => {
    if (!activeHero) return;
    store.mutateActiveCampaign(c => {
      const h = c.characters.find(x => x.id === activeHero.id);
      if (h) h.heroicInspiration = !h.heroicInspiration;
    });
  });

  // Pulsar ataque de héroe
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

  // Acciones rápidas (héroe o enemigo)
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

  // Espacios de conjuro en el panel activo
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

  // Lanzar truco desde el panel de combate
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
        msg = `${h.name} lanza ${sp.name}.`;
      });
      if (msg) ctx.showToast(msg);
    });
  });

  // Lanzar conjuro preparado desde el panel de combate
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
        pushCombatLog(c, `${h.name} lanza ${sp.name} (Nv.${lv}).`);
        msg = `${h.name} lanza ${sp.name} (Nv.${lv}) · Quedan ${rem}/${slot.max} espacios.`;
      });
      if (msg) ctx.showToast(msg);
    });
  });

  // Recursos de clase desde el panel activo
  panel.querySelectorAll('[data-at-res-pip]').forEach(pip => {
    pip.addEventListener('click', () => {
      if (!activeHero) return;
      const rIdx = Number(pip.dataset.atResIdx);
      const idx = Number(pip.dataset.atResPip);
      store.mutateActiveCampaign(c => {
        const h = c.characters.find(x => x.id === activeHero.id);
        const r = h?.resources?.[rIdx];
        if (!r) return;
        r.current = idx < r.current ? idx : idx + 1;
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

  // Desplegar explicación de qué es y cómo se usa cada recurso
  panel.querySelectorAll('[data-toggle-res-help]').forEach(btn => {
    btn.addEventListener('click', () => {
      const box = btn.closest('.resource-item')?.querySelector('.resource-help-box');
      if (!box) return;
      const willShow = box.hidden;
      box.hidden = !willShow;
      btn.setAttribute('aria-expanded', String(willShow));
    });
  });

  // Editar nota / ficha de enemigo
  panel.querySelector('#at-enemy-note')?.addEventListener('change', (e) => {
    const val = e.target.value;
    store.mutateActiveCampaign(c => {
      const t = c.combat.combatants.find(x => x.id === activeCmb.id);
      if (t) t.note = val;
    });
  });

  // Registro manual de acción en turno de enemigo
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
        applyCombatantHpDelta(cmbId, delta);
      });
    });

    row.querySelector('.cmb-hp-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const inp = e.target.querySelector('input');
      const val = Math.abs(parseInt(inp.value, 10) || 0);
      if (!val) return;
      const mode = e.submitter?.dataset.mode || 'dmg';
      applyCombatantHpDelta(cmbId, mode === 'heal' ? val : -val);
      inp.value = '';
    });

    row.querySelector('[data-cmb-add-cond]')?.addEventListener('change', (e) => {
      const cid = e.target.value;
      if (!cid) return;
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
          }
        }
      });
    });

    row.querySelectorAll('[data-cmb-rm-cond]').forEach(btn => {
      btn.addEventListener('click', () => {
        const cid = btn.dataset.cmbRmCond;
        store.mutateActiveCampaign(c => {
          const t = c.combat.combatants.find(x => x.id === cmbId);
          if (!t) return;
          t.conditions = (t.conditions || []).filter(x => x !== cid);
          if (t.characterId) {
            const h = c.characters.find(x => x.id === t.characterId);
            if (h) {
              h.conditions = (h.conditions || []).filter(x => x !== cid);
              if (cid === 'concentrando') h.concentratingSpell = null;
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

function applyCombatantHpDelta(cmbId, delta) {
  store.mutateActiveCampaign(c => {
    const t = c.combat.combatants.find(x => x.id === cmbId);
    if (!t) return;
    t.hp = Math.max(0, Math.min(t.maxHp, t.hp + delta));
    if (t.characterId) {
      const hero = c.characters.find(x => x.id === t.characterId);
      if (hero) {
        if (delta < 0) {
          let dmg = Math.abs(delta);
          if ((hero.hp.temp || 0) > 0) {
            const abs = Math.min(hero.hp.temp, dmg);
            hero.hp.temp -= abs;
            dmg -= abs;
          }
          hero.hp.current = Math.max(0, hero.hp.current - dmg);
        } else {
          hero.hp.current = Math.min(hero.hp.max, hero.hp.current + delta);
        }
        t.hp = hero.hp.current;
      }
    }
    pushCombatLog(c, `${t.name} ${delta < 0 ? `recibe ${Math.abs(delta)} de daño` : `recupera ${delta} PG`} (${t.hp}/${t.maxHp} PG).`);
  });
}
