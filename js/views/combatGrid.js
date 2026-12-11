/**
 * Tablero Táctico de Combate (Cuadrícula 5 pies/casilla)
 * - Coloca y mueve fichas de héroes y enemigos con alcance de movimiento en vivo.
 * - Pinta muros, media cobertura (+2 CA), cobertura 3/4 (+5 CA) y terreno difícil (×2).
 * - Calcula automáticamente distancia en pies y cobertura D&D 5e (2024) al pulsar un objetivo.
 */
import { store } from '../store.js';
import { escapeHtml, getInitials, getSpeed } from '../utils.js';

let gridTool = 'move'; // 'move' | 'wall' | 'half' | 'three_quarters' | 'difficult' | 'erase'
let selectedTokenId = null;
let targetTokenId = null;
let gridExpanded = true;

export function resetGridMeasurement() {
  targetTokenId = null;
}

export function setSelectedGridToken(cmbId) {
  selectedTokenId = cmbId;
  targetTokenId = null;
}

export function getSelectedGridTokenId() {
  return selectedTokenId;
}

export function getSelectedGridTargetId() {
  return targetTokenId;
}

export function setSelectedGridTargetId(cmbId) {
  targetTokenId = cmbId || null;
}

export function ensureCombatGrid(combat) {
  if (!combat.grid || !combat.grid.cols) {
    combat.grid = { cols: 12, rows: 8, cells: {} };
  }
  if (!combat.grid.cells || typeof combat.grid.cells !== 'object') {
    combat.grid.cells = {};
  }
  return combat.grid;
}

export function autoPlaceCombatantsOnGrid(combat, forceReset = false) {
  const grid = ensureCombatGrid(combat);
  const cols = grid.cols;
  const rows = grid.rows;
  const occupied = new Set();

  if (!forceReset) {
    (combat.combatants || []).forEach(c => {
      if (Number.isInteger(c.x) && Number.isInteger(c.y) && c.x >= 0 && c.x < cols && c.y >= 0 && c.y < rows) {
        occupied.add(`${c.x},${c.y}`);
      }
    });
  }

  const placeInZone = (cmb, colOrder) => {
    for (const cx of colOrder) {
      for (let cy = 1; cy < rows; cy++) {
        const key = `${cx},${cy}`;
        if (!occupied.has(key) && grid.cells[key] !== 'wall') {
          cmb.x = cx;
          cmb.y = cy;
          occupied.add(key);
          return;
        }
      }
      for (let cy = 0; cy < rows; cy++) {
        const key = `${cx},${cy}`;
        if (!occupied.has(key) && grid.cells[key] !== 'wall') {
          cmb.x = cx;
          cmb.y = cy;
          occupied.add(key);
          return;
        }
      }
    }
    cmb.x = 0;
    cmb.y = 0;
  };

  const heroCols = [1, 2, 0, 3].filter(c => c < cols);
  const foeCols = [cols - 2, cols - 3, cols - 1, cols - 4].filter(c => c >= 0);

  (combat.combatants || []).forEach(c => {
    const valid = !forceReset && Number.isInteger(c.x) && Number.isInteger(c.y) && c.x >= 0 && c.x < cols && c.y >= 0 && c.y < rows;
    if (valid) return;
    if (c.type === 'hero' || c.type === 'ally') {
      placeInZone(c, heroCols);
    } else {
      placeInZone(c, foeCols);
    }
  });
}

/**
 * Distancia D&D 5e en cuadrícula (5 pies por casilla en ortogonal y diagonal).
 */
export function calcGridDistanceFeet(a, b) {
  if (!a || !b || !Number.isInteger(a.x) || !Number.isInteger(b.x)) return 0;
  return Math.max(Math.abs(b.x - a.x), Math.abs(b.y - a.y)) * 5;
}

/**
 * Calcula Línea de Visión y Cobertura D&D 5e (2024) trazando el rayo entre dos fichas.
 */
export function calcCoverBetween(combat, source, target) {
  const grid = ensureCombatGrid(combat);
  const cells = grid.cells || {};
  const distFeet = calcGridDistanceFeet(source, target);

  if (distFeet <= 5) {
    return {
      distFeet,
      level: 'none',
      label: 'Sin cobertura (cuerpo a cuerpo · 5 pies)',
      badgeClass: 'tag-hero',
      reasons: []
    };
  }

  const x0 = source.x + 0.5;
  const y0 = source.y + 0.5;
  const x1 = target.x + 0.5;
  const y1 = target.y + 0.5;
  const steps = 48;
  const visited = new Set();

  let bestCover = 0; // 0=none, 1=half(+2), 2=three_quarters(+5), 3=total(blocked)
  const reasons = new Set();

  const livingOthers = (combat.combatants || []).filter(
    c => c.id !== source.id && c.id !== target.id && c.hp > 0 && Number.isInteger(c.x) && Number.isInteger(c.y)
  );

  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    const cx = Math.floor(x0 + (x1 - x0) * t);
    const cy = Math.floor(y0 + (y1 - y0) * t);
    if ((cx === source.x && cy === source.y) || (cx === target.x && cy === target.y)) continue;
    const key = `${cx},${cy}`;
    if (visited.has(key)) continue;
    visited.add(key);

    const terrain = cells[key];
    if (terrain === 'wall') {
      bestCover = Math.max(bestCover, 3);
      reasons.add('muro');
    } else if (terrain === 'three_quarters') {
      bestCover = Math.max(bestCover, 2);
      reasons.add('cobertura 3/4');
    } else if (terrain === 'half') {
      bestCover = Math.max(bestCover, 1);
      reasons.add('obstáculo bajo');
    }

    const blocker = livingOthers.find(c => c.x === cx && c.y === cy);
    if (blocker) {
      bestCover = Math.max(bestCover, 1);
      reasons.add(`criatura en medio (${blocker.name})`);
    }
  }

  const reasonText = reasons.size > 0 ? ` (${Array.from(reasons).join(', ')})` : '';
  if (bestCover === 3) {
    return { distFeet, level: 'total', label: `🧱 Cobertura Total — Bloqueado${reasonText}`, badgeClass: 'tag-foe' };
  }
  if (bestCover === 2) {
    return { distFeet, level: 'three_quarters', label: `🛡 Cobertura 3/4 (+5 CA y +5 Salv. DES)${reasonText}`, badgeClass: 'tag-gold' };
  }
  if (bestCover === 1) {
    return { distFeet, level: 'half', label: `🪨 Media Cobertura (+2 CA y +2 Salv. DES)${reasonText}`, badgeClass: 'tag-gold' };
  }
  return { distFeet, level: 'none', label: '✅ Línea despejada (Sin cobertura)', badgeClass: 'tag-hero' };
}

export function renderCombatGridSection(camp, activeCmb) {
  const combat = camp.combat;
  const grid = ensureCombatGrid(combat);
  const list = combat.combatants || [];

  // Por defecto la ficha seleccionada es el combatiente del turno activo
  if (!selectedTokenId || !list.some(c => c.id === selectedTokenId)) {
    selectedTokenId = activeCmb?.id || list[0]?.id || null;
  }
  if (targetTokenId && !list.some(c => c.id === targetTokenId)) {
    targetTokenId = null;
  }

  const selCmb = list.find(c => c.id === selectedTokenId) || null;
  const tgtCmb = list.find(c => c.id === targetTokenId) || null;
  const selHero = selCmb?.characterId ? (camp.characters || []).find(h => h.id === selCmb.characterId) : null;
  const selSpeed = selHero ? getSpeed(selHero) : 30;
  const movedAlready = Number(selCmb?.movedFeetThisTurn) || 0;
  const remFeet = Math.max(0, selSpeed - movedAlready);

  const coverInfo = (selCmb && tgtCmb && selCmb.id !== tgtCmb.id)
    ? calcCoverBetween(combat, selCmb, tgtCmb)
    : null;

  // Mapa rápido de fichas por casilla
  const tokenByCell = {};
  list.forEach(c => {
    if (Number.isInteger(c.x) && Number.isInteger(c.y)) {
      tokenByCell[`${c.x},${c.y}`] = c;
    }
  });

  const cols = grid.cols;
  const rows = grid.rows;

  return `
    <section class="card mb-2 tactical-board-card">
      <div class="flex-between ${gridExpanded ? 'mb-1' : ''}" style="flex-wrap:wrap;gap:0.5rem;">
        <div class="flex-row" style="gap:0.5rem;">
          <h3 style="font-size:1.05rem;">🗺 Tablero Táctico (1 casilla = 5 pies)</h3>
          ${selCmb ? `<span class="tag tag-hero">Ficha: ${escapeHtml(selCmb.name)} · Mov. restante: ${remFeet}/${selSpeed}p</span>` : ''}
        </div>
        <div class="flex-row" style="gap:0.35rem;">
          <select class="select input-sm" id="sel-grid-size" style="width:auto;font-size:0.76rem;" title="Tamaño del tablero">
            <option value="10x7" ${cols === 10 && rows === 7 ? 'selected' : ''}>10×7 (Pequeño)</option>
            <option value="12x8" ${cols === 12 && rows === 8 ? 'selected' : ''}>12×8 (Estándar)</option>
            <option value="16x10" ${cols === 16 && rows === 10 ? 'selected' : ''}>16×10 (Grande)</option>
          </select>
          <button class="btn btn-ghost btn-xs" id="btn-grid-autoplace" title="Recolocar todas las fichas">↺ Recolocar</button>
          <button class="btn btn-ghost btn-xs" id="btn-grid-clear-cells" title="Borrar muros y coberturas">🧹 Limpiar mapa</button>
          <button class="btn btn-secondary btn-xs" id="btn-grid-toggle">${gridExpanded ? 'Ocultar mapa' : 'Mostrar mapa'}</button>
        </div>
      </div>

      ${gridExpanded ? `
        <div class="grid-tools-bar mb-1">
          ${[
            ['move', '👆 Mover / Medir Cobertura'],
            ['wall', '🧱 Muro (Total)'],
            ['half', '🪨 Media (+2 CA)'],
            ['three_quarters', '🛡 3/4 (+5 CA)'],
            ['difficult', '🌿 Difícil (×2)'],
            ['erase', '✕ Borrar terreno']
          ].map(([k, lbl]) => `
            <button type="button" class="btn btn-xs ${gridTool === k ? 'btn-primary' : 'btn-secondary'}" data-grid-tool="${k}">${lbl}</button>
          `).join('')}
        </div>

        ${coverInfo ? `
          <div class="cover-measure-bar mb-1">
            <div class="flex-row" style="gap:0.5rem;">
              <strong>📏 ${escapeHtml(selCmb.name)} → ${escapeHtml(tgtCmb.name)}:</strong>
              <span class="tag tag-ally">${coverInfo.distFeet} pies (${coverInfo.distFeet / 5} casillas)</span>
              <span class="tag ${coverInfo.badgeClass}">${escapeHtml(coverInfo.label)}</span>
            </div>
            <button class="btn btn-ghost btn-xs" id="btn-clear-measure">Cerrar medida</button>
          </div>
        ` : `
          <p class="small muted mb-1">
            ${gridTool === 'move'
              ? 'Pulsa una casilla libre para mover la ficha seleccionada, o pulsa sobre otro combatiente para medir distancia y cobertura automáticamente.'
              : 'Pulsa cualquier casilla del tablero para pintar o borrar el tipo de obstáculo elegido.'}
          </p>
        `}

        <div class="tactical-grid-wrap">
          <div class="tactical-grid" style="--grid-cols:${cols};--grid-rows:${rows};">
            ${Array.from({ length: rows }).map((_, y) =>
              Array.from({ length: cols }).map((__, x) => {
                const key = `${x},${y}`;
                const terrain = grid.cells[key] || '';
                const tok = tokenByCell[key] || null;
                const isReachable = gridTool === 'move' && selCmb && !tok && terrain !== 'wall' &&
                  Number.isInteger(selCmb.x) &&
                  (calcGridDistanceFeet(selCmb, { x, y }) + (terrain === 'difficult' ? 5 : 0)) <= remFeet &&
                  remFeet > 0;
                const isSelectedTok = tok && tok.id === selCmb?.id;
                const isActiveTurnTok = tok && tok.id === activeCmb?.id;
                const isTargetTok = tok && tok.id === tgtCmb?.id;

                const heroForTok = tok?.characterId ? (camp.characters || []).find(h => h.id === tok.characterId) : null;
                const bgColor = heroForTok?.color || (tok?.type === 'ally' ? '#2e548a' : '#a63a2b');

                return `
                  <button type="button"
                    class="grid-cell ${terrain ? `terrain-${terrain}` : ''} ${isReachable ? 'is-reachable' : ''}"
                    data-cell-x="${x}" data-cell-y="${y}"
                    title="Casilla (${x + 1}, ${y + 1})${terrain ? ` · ${terrainLabel(terrain)}` : ''}${tok ? ` · ${tok.name} (${tok.hp}/${tok.maxHp} PG)` : ''}">
                    ${terrain && !tok ? `<span class="terrain-glyph">${terrainGlyph(terrain)}</span>` : ''}
                    ${tok ? `
                      <span class="grid-token ${tok.hp <= 0 ? 'is-down' : ''} ${isSelectedTok ? 'is-selected' : ''} ${isActiveTurnTok ? 'is-active-turn' : ''} ${isTargetTok ? 'is-target' : ''}"
                            style="background:${escapeHtml(bgColor)};"
                            data-tok-id="${tok.id}">
                        <span class="grid-token-initials">${escapeHtml(getInitials(tok.name))}</span>
                        <span class="grid-token-hp">${tok.hp}</span>
                      </span>
                    ` : ''}
                  </button>
                `;
              }).join('')
            ).join('')}

            ${(coverInfo && Number.isInteger(selCmb.x) && Number.isInteger(tgtCmb.x)) ? `
              <svg class="grid-los-svg" viewBox="0 0 ${cols * 100} ${rows * 100}" preserveAspectRatio="none" aria-hidden="true">
                <line
                  x1="${selCmb.x * 100 + 50}" y1="${selCmb.y * 100 + 50}"
                  x2="${tgtCmb.x * 100 + 50}" y2="${tgtCmb.y * 100 + 50}"
                  class="los-line los-${coverInfo.level}" />
              </svg>
            ` : ''}
          </div>
        </div>
      ` : ''}
    </section>
  `;
}

function terrainGlyph(t) {
  if (t === 'wall') return '🧱';
  if (t === 'half') return '🪨';
  if (t === 'three_quarters') return '🛡';
  if (t === 'difficult') return '🌿';
  return '';
}

function terrainLabel(t) {
  if (t === 'wall') return 'Muro (Cobertura Total)';
  if (t === 'half') return 'Media Cobertura (+2 CA)';
  if (t === 'three_quarters') return 'Cobertura 3/4 (+5 CA)';
  if (t === 'difficult') return 'Terreno Difícil (×2 mov.)';
  return '';
}

export function bindCombatGridEvents(container, camp, activeCmb, ctx, onLog) {
  container.querySelector('#btn-grid-toggle')?.addEventListener('click', () => {
    gridExpanded = !gridExpanded;
    store.notify();
  });

  container.querySelector('#sel-grid-size')?.addEventListener('change', (e) => {
    const [cols, rows] = e.target.value.split('x').map(Number);
    store.mutateActiveCampaign(c => {
      const g = ensureCombatGrid(c.combat);
      g.cols = cols;
      g.rows = rows;
      autoPlaceCombatantsOnGrid(c.combat, false);
    });
  });

  container.querySelector('#btn-grid-autoplace')?.addEventListener('click', () => {
    store.mutateActiveCampaign(c => {
      autoPlaceCombatantsOnGrid(c.combat, true);
    });
    targetTokenId = null;
    ctx.showToast('Fichas recolocadas en el tablero.');
  });

  container.querySelector('#btn-grid-clear-cells')?.addEventListener('click', () => {
    store.mutateActiveCampaign(c => {
      ensureCombatGrid(c.combat).cells = {};
    });
    ctx.showToast('Obstáculos del tablero borrados.');
  });

  container.querySelector('#btn-clear-measure')?.addEventListener('click', () => {
    targetTokenId = null;
    store.notify();
  });

  container.querySelectorAll('[data-grid-tool]').forEach(btn => {
    btn.addEventListener('click', () => {
      gridTool = btn.dataset.gridTool;
      if (gridTool !== 'move') targetTokenId = null;
      store.notify();
    });
  });

  container.querySelectorAll('.grid-cell').forEach(cell => {
    cell.addEventListener('click', () => {
      const x = Number(cell.dataset.cellX);
      const y = Number(cell.dataset.cellY);
      const key = `${x},${y}`;

      // Pintar o borrar terreno
      if (gridTool !== 'move') {
        store.mutateActiveCampaign(c => {
          const g = ensureCombatGrid(c.combat);
          if (gridTool === 'erase' || g.cells[key] === gridTool) {
            delete g.cells[key];
          } else {
            g.cells[key] = gridTool;
          }
        });
        return;
      }

      // Modo Mover / Medir Cobertura
      const list = camp.combat.combatants || [];
      const clickedTok = list.find(c => c.x === x && c.y === y);

      if (clickedTok) {
        if (!selectedTokenId || selectedTokenId === clickedTok.id) {
          selectedTokenId = clickedTok.id;
          targetTokenId = null;
        } else {
          // Si ya hay una ficha seleccionada, pulsar otra mide distancia + cobertura (y si la pulsa de nuevo, cambia la selección)
          if (targetTokenId === clickedTok.id) {
            selectedTokenId = clickedTok.id;
            targetTokenId = null;
          } else {
            targetTokenId = clickedTok.id;
          }
        }
        store.notify();
        return;
      }

      // Casilla vacía: mover ficha seleccionada si no hay muro
      const selCmb = list.find(c => c.id === selectedTokenId);
      if (!selCmb) return;
      const terrain = camp.combat.grid?.cells?.[key];
      if (terrain === 'wall') {
        ctx.showToast('Esa casilla tiene un muro.');
        return;
      }

      const dist = calcGridDistanceFeet(selCmb, { x, y });
      const moveCost = dist + (terrain === 'difficult' ? 5 : 0);
      store.mutateActiveCampaign(c => {
        const target = c.combat.combatants.find(t => t.id === selCmb.id);
        if (!target) return;
        target.x = x;
        target.y = y;
        target.movedFeetThisTurn = (Number(target.movedFeetThisTurn) || 0) + moveCost;
        target.turnState = target.turnState || { action: false, bonus: false, reaction: false, move: false };
        target.turnState.move = true;
        if (onLog) onLog(c, `${target.name} se mueve ${moveCost} pies${terrain === 'difficult' ? ' (terreno difícil)' : ''}.`);
      });
      targetTokenId = null;
    });
  });
}
