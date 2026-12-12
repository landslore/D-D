/**
 * Tablero Táctico de Combate Personalizable (Cuadrícula 5 pies/casilla)
 * - 8 ambientaciones visuales (Posada, Mazmorra, Bosque, Cloacas, Calle, Cueva, Torre, Mansión).
 * - Editor de escenario con muebles, puertas interactivas, pasillos, columnas, rocas, maleza, árboles, agua, pozos, braseros, altares, cristales y trampas.
 * - Mapas precargados por encuentro de la aventura + plantillas rápidas + pintado por clic o arrastre.
 * - Cálculo automático de distancia en pies y cobertura D&D 5e (2024) en vivo.
 */
import { store } from '../store.js';
import { escapeHtml, getInitials, getSpeed } from '../utils.js';
import { ADVENTURE_MAP, getAllScenes } from '../adventures/index.js';
import {
  applyBlueprintToCombatGrid,
  getEncounterBlueprint,
  getTemplateBlueprint,
  getTerrainInfo,
  isBlockingTerrain,
  isDifficultTerrain,
  MAP_THEME_MAP,
  MAP_THEMES,
  QUICK_MAP_TEMPLATES,
  TERRAIN_CATALOG,
  TERRAIN_CATEGORIES
} from './mapCatalog.js';

let gridMode = 'play'; // 'play' | 'edit'
let paintBrush = 'wall'; // terrainId | 'erase'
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
    combat.grid = {
      cols: 12,
      rows: 8,
      theme: 'dungeon',
      title: '',
      sourceSceneId: null,
      cells: {},
      heroSpawns: [],
      foeSpawns: []
    };
  }
  if (!combat.grid.cells || typeof combat.grid.cells !== 'object') {
    combat.grid.cells = {};
  }
  if (!combat.grid.theme) combat.grid.theme = 'dungeon';
  if (typeof combat.grid.title !== 'string') combat.grid.title = '';
  if (!Array.isArray(combat.grid.heroSpawns)) combat.grid.heroSpawns = [];
  if (!Array.isArray(combat.grid.foeSpawns)) combat.grid.foeSpawns = [];
  return combat.grid;
}

export function autoPlaceCombatantsOnGrid(combat, forceReset = false) {
  const grid = ensureCombatGrid(combat);
  const cols = grid.cols;
  const rows = grid.rows;
  const occupied = new Set();

  const isCellValidForSpawn = (x, y) => {
    if (!Number.isInteger(x) || !Number.isInteger(y)) return false;
    if (x < 0 || x >= cols || y < 0 || y >= rows) return false;
    const key = `${x},${y}`;
    if (occupied.has(key)) return false;
    return !isBlockingTerrain(grid.cells[key]);
  };

  if (!forceReset) {
    (combat.combatants || []).forEach(c => {
      if (isCellValidForSpawn(c.x, c.y)) {
        occupied.add(`${c.x},${c.y}`);
      }
    });
  }

  const heroSpawns = [...(grid.heroSpawns || [])];
  const foeSpawns = [...(grid.foeSpawns || [])];

  const placeFromSpawnsOrZone = (cmb, spawns, colOrder) => {
    // 1) Intentar primero las casillas de spawn diseñadas para este mapa
    for (const sp of spawns) {
      if (isCellValidForSpawn(sp.x, sp.y)) {
        cmb.x = sp.x;
        cmb.y = sp.y;
        occupied.add(`${sp.x},${sp.y}`);
        return;
      }
    }
    // 2) Si faltan spawns, buscar en la zona preferida (izquierda héroes, derecha enemigos)
    for (const cx of colOrder) {
      for (let cy = 1; cy < rows; cy++) {
        if (isCellValidForSpawn(cx, cy)) {
          cmb.x = cx;
          cmb.y = cy;
          occupied.add(`${cx},${cy}`);
          return;
        }
      }
      for (let cy = 0; cy < rows; cy++) {
        if (isCellValidForSpawn(cx, cy)) {
          cmb.x = cx;
          cmb.y = cy;
          occupied.add(`${cx},${cy}`);
          return;
        }
      }
    }
    // 3) Último recurso: cualquier casilla transitable del tablero
    for (let cy = 0; cy < rows; cy++) {
      for (let cx = 0; cx < cols; cx++) {
        if (isCellValidForSpawn(cx, cy)) {
          cmb.x = cx;
          cmb.y = cy;
          occupied.add(`${cx},${cy}`);
          return;
        }
      }
    }
    cmb.x = 0;
    cmb.y = 0;
  };

  const heroCols = [1, 2, 3, 0, 4].filter(c => c < cols);
  const foeCols = [cols - 2, cols - 3, cols - 4, cols - 1, cols - 5].filter(c => c >= 0);

  (combat.combatants || []).forEach(c => {
    const validExisting = !forceReset &&
      Number.isInteger(c.x) && Number.isInteger(c.y) &&
      c.x >= 0 && c.x < cols && c.y >= 0 && c.y < rows &&
      !isBlockingTerrain(grid.cells[`${c.x},${c.y}`]);
    if (validExisting) return;
    if (c.type === 'hero' || c.type === 'ally') {
      placeFromSpawnsOrZone(c, heroSpawns, heroCols);
    } else {
      placeFromSpawnsOrZone(c, foeSpawns, foeCols);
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
 * Respeta automáticamente todos los tipos de muebles, puertas, muros, columnas, rocas y maleza.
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

    const terrainInfo = getTerrainInfo(cells[key]);
    if (terrainInfo && terrainInfo.cover > 0) {
      bestCover = Math.max(bestCover, terrainInfo.cover);
      if (terrainInfo.coverReason) reasons.add(terrainInfo.coverReason);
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

function getAdventureEncounterOptions(camp) {
  if (!camp?.adventureId || !ADVENTURE_MAP[camp.adventureId]) return [];
  const adv = ADVENTURE_MAP[camp.adventureId];
  return getAllScenes(adv)
    .map(sc => ({ scene: sc, bp: getEncounterBlueprint(sc.id) }))
    .filter(item => Boolean(item.bp));
}

export function renderCombatGridSection(camp, activeCmb) {
  const combat = camp.combat;
  const grid = ensureCombatGrid(combat);
  const list = combat.combatants || [];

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

  const coverInfo = (gridMode === 'play' && selCmb && tgtCmb && selCmb.id !== tgtCmb.id)
    ? calcCoverBetween(combat, selCmb, tgtCmb)
    : null;

  const tokenByCell = {};
  list.forEach(c => {
    if (Number.isInteger(c.x) && Number.isInteger(c.y)) {
      tokenByCell[`${c.x},${c.y}`] = c;
    }
  });

  const cols = grid.cols;
  const rows = grid.rows;
  const themeObj = MAP_THEME_MAP[grid.theme] || MAP_THEME_MAP.dungeon;
  const advEncounters = getAdventureEncounterOptions(camp);
  const canRestoreEncounter = Boolean(grid.sourceSceneId && getEncounterBlueprint(grid.sourceSceneId));
  const activeBrushInfo = paintBrush === 'erase'
    ? { glyph: '✕', label: 'Borrar elemento', ruleHint: 'Deja la casilla con el suelo limpio de la ambientación actual.' }
    : (getTerrainInfo(paintBrush) || TERRAIN_CATALOG[0]);

  return `
    <section class="card mb-2 tactical-board-card">
      <!-- Cabecera del tablero -->
      <div class="flex-between ${gridExpanded ? 'mb-1' : ''}" style="flex-wrap:wrap;gap:0.45rem;">
        <div class="flex-row" style="gap:0.45rem;flex-wrap:wrap;">
          <h3 style="font-size:1.02rem;">
            ${themeObj.icon} ${escapeHtml(grid.title || 'Tablero Táctico')}
          </h3>
          <span class="tag tag-gold" title="${escapeHtml(themeObj.desc)}">${escapeHtml(themeObj.label)}</span>
          ${selCmb ? `<span class="tag tag-hero">Ficha: ${escapeHtml(selCmb.name)} · ${remFeet}/${selSpeed}p</span>` : ''}
        </div>
        <div class="flex-row" style="gap:0.3rem;">
          <button class="btn btn-secondary btn-xs" id="btn-grid-toggle">${gridExpanded ? 'Ocultar' : 'Mostrar'}</button>
        </div>
      </div>

      ${gridExpanded ? `
        <!-- Barra de Modo + Ambientación + Plantilla + Tamaño -->
        <div class="grid-controls-strip mb-1">
          <div class="grid-mode-switch" role="group" aria-label="Modo del tablero">
            <button type="button" class="btn btn-xs ${gridMode === 'play' ? 'btn-primary' : 'btn-secondary'}" id="btn-mode-play">
              👆 Jugar
            </button>
            <button type="button" class="btn btn-xs ${gridMode === 'edit' ? 'btn-primary' : 'btn-secondary'}" id="btn-mode-edit">
              🎨 Editar Escenario
            </button>
          </div>

          <select class="select input-sm grid-compact-select" id="sel-grid-theme" title="Ambientación visual del tablero">
            ${MAP_THEMES.map(t => `
              <option value="${t.id}" ${grid.theme === t.id ? 'selected' : ''}>${t.icon} ${escapeHtml(t.label)}</option>
            `).join('')}
          </select>

          <select class="select input-sm grid-compact-select" id="sel-grid-preset" title="Cargar escenario precargado o plantilla">
            <option value="">📂 Cargar escenario...</option>
            ${advEncounters.length > 0 ? `
              <optgroup label="Encuentros de tu aventura">
                ${advEncounters.map(({ scene, bp }) => `
                  <option value="scene:${scene.id}">${MAP_THEME_MAP[bp.theme]?.icon || '🗺'} ${escapeHtml(bp.title)}</option>
                `).join('')}
              </optgroup>
            ` : ''}
            <optgroup label="Plantillas rápidas">
              ${QUICK_MAP_TEMPLATES.map(tpl => `
                <option value="tpl:${tpl.id}">${MAP_THEME_MAP[tpl.theme]?.icon || '🗺'} ${escapeHtml(tpl.title)}</option>
              `).join('')}
            </optgroup>
          </select>

          ${canRestoreEncounter ? `
            <button type="button" class="btn btn-ghost btn-xs" id="btn-grid-restore-enc" title="Restaurar el mapa original de este encuentro">↺ Original</button>
          ` : ''}

          <select class="select input-sm grid-compact-select" id="sel-grid-size" title="Tamaño de la cuadrícula">
            <option value="10x7" ${cols === 10 && rows === 7 ? 'selected' : ''}>10×7</option>
            <option value="12x8" ${cols === 12 && rows === 8 ? 'selected' : ''}>12×8</option>
            <option value="16x10" ${cols === 16 && rows === 10 ? 'selected' : ''}>16×10</option>
          </select>

          <button type="button" class="btn btn-ghost btn-xs" id="btn-grid-autoplace" title="Recolocar todas las fichas">↺ Fichas</button>
        </div>

        <!-- PALETA DE EDICIÓN DE ESCENARIO (visible cuando el Máster pulsa Editar Escenario) -->
        ${gridMode === 'edit' ? `
          <div class="map-editor-panel mb-1">
            <div class="flex-between mb-1" style="gap:0.45rem;flex-wrap:wrap;">
              <input type="text" class="input input-sm" id="inp-grid-title" style="flex:1;min-width:180px;font-size:0.8rem;padding:0.28rem 0.55rem;"
                     value="${escapeHtml(grid.title)}" placeholder="Nombre del escenario (ej. Posada del Jabalí)...">
              <div class="flex-row" style="gap:0.3rem;">
                <button type="button" class="btn btn-xs ${paintBrush === 'erase' ? 'btn-primary' : 'btn-secondary'}" data-paint-brush="erase">✕ Borrar casilla</button>
                <button type="button" class="btn btn-ghost btn-xs" id="btn-grid-clear-cells" title="Quitar todos los objetos del tablero">🧹 Vaciar</button>
              </div>
            </div>

            <div class="palette-groups">
              ${TERRAIN_CATEGORIES.map(cat => {
                const items = TERRAIN_CATALOG.filter(t => t.category === cat.id);
                return `
                  <div class="palette-group">
                    <span class="palette-cat-label">${escapeHtml(cat.label)}:</span>
                    <div class="palette-chips">
                      ${items.map(t => `
                        <button type="button"
                          class="palette-chip ${paintBrush === t.id ? 'active' : ''}"
                          data-paint-brush="${t.id}"
                          title="${escapeHtml(t.ruleHint)}">
                          <span>${t.glyph}</span>
                          <span>${escapeHtml(t.label)}</span>
                        </button>
                      `).join('')}
                    </div>
                  </div>
                `;
              }).join('')}
            </div>

            <div class="palette-hint small">
              <strong>${activeBrushInfo.glyph} ${escapeHtml(activeBrushInfo.label)}:</strong>
              ${escapeHtml(activeBrushInfo.ruleHint)}
              <span class="muted"> · Haz clic o arrastra sobre el mapa para pintar.</span>
            </div>
          </div>
        ` : ''}

        <!-- Barra de medición / instrucciones en modo Jugar -->
        ${gridMode === 'play' ? (coverInfo ? `
          <div class="cover-measure-bar mb-1">
            <div class="flex-row" style="gap:0.45rem;flex-wrap:wrap;">
              <strong>📏 ${escapeHtml(selCmb.name)} → ${escapeHtml(tgtCmb.name)}:</strong>
              <span class="tag tag-ally">${coverInfo.distFeet} pies (${coverInfo.distFeet / 5} cas.)</span>
              <span class="tag ${coverInfo.badgeClass}">${escapeHtml(coverInfo.label)}</span>
            </div>
            <button class="btn btn-ghost btn-xs" id="btn-clear-measure">Cerrar</button>
          </div>
        ` : `
          <p class="small muted mb-1">
            Pulsa una casilla libre para mover, una <strong>🚪 puerta</strong> para abrirla (clic dcho. para cerrar), u otra ficha para fijar objetivo y cobertura.
          </p>
        `) : ''}

        <!-- CUADRÍCULA TÁCTICA TEMATIZADA -->
        <div class="tactical-grid-wrap">
          <div class="tactical-grid theme-${escapeHtml(grid.theme)} ${gridMode === 'edit' ? 'is-editing' : ''}"
               style="--grid-cols:${cols};--grid-rows:${rows};">
            ${Array.from({ length: rows }).map((_, y) =>
              Array.from({ length: cols }).map((__, x) => {
                const key = `${x},${y}`;
                const terrain = grid.cells[key] || '';
                const tInfo = getTerrainInfo(terrain);
                const tok = tokenByCell[key] || null;
                const blocked = isBlockingTerrain(terrain);
                const difficult = isDifficultTerrain(terrain);
                const isReachable = gridMode === 'play' && selCmb && !tok && !blocked &&
                  Number.isInteger(selCmb.x) &&
                  (calcGridDistanceFeet(selCmb, { x, y }) + (difficult ? 5 : 0)) <= remFeet &&
                  remFeet > 0;
                const isSelectedTok = tok && tok.id === selCmb?.id;
                const isActiveTurnTok = tok && tok.id === activeCmb?.id;
                const isTargetTok = tok && tok.id === tgtCmb?.id;

                const heroForTok = tok?.characterId ? (camp.characters || []).find(h => h.id === tok.characterId) : null;
                const bgColor = heroForTok?.color || (tok?.type === 'ally' ? '#2e548a' : '#a63a2b');

                const titleParts = [`(${x + 1}, ${y + 1})`];
                if (tInfo) titleParts.push(`${tInfo.label}: ${tInfo.ruleHint}`);
                if (tok) titleParts.push(`${tok.name} (${tok.hp}/${tok.maxHp} PG · CA ${tok.ac})`);

                return `
                  <button type="button"
                    class="grid-cell ${terrain ? `terrain-${terrain}` : ''} ${isReachable ? 'is-reachable' : ''}"
                    data-cell-x="${x}" data-cell-y="${y}"
                    title="${escapeHtml(titleParts.join(' · '))}">
                    ${tInfo && !tok ? `<span class="terrain-glyph" aria-hidden="true">${tInfo.glyph}</span>` : ''}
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

export function bindCombatGridEvents(container, camp, activeCmb, ctx, onLog) {
  container.querySelector('#btn-grid-toggle')?.addEventListener('click', () => {
    gridExpanded = !gridExpanded;
    store.notify();
  });

  container.querySelector('#btn-mode-play')?.addEventListener('click', () => {
    gridMode = 'play';
    store.notify();
  });

  container.querySelector('#btn-mode-edit')?.addEventListener('click', () => {
    gridMode = 'edit';
    targetTokenId = null;
    store.notify();
  });

  // Cambio de ambientación visual
  container.querySelector('#sel-grid-theme')?.addEventListener('change', (e) => {
    const newTheme = e.target.value;
    store.mutateActiveCampaign(c => {
      ensureCombatGrid(c.combat).theme = newTheme;
    });
    const tObj = MAP_THEME_MAP[newTheme];
    if (tObj) ctx.showToast(`Ambientación cambiada a ${tObj.icon} ${tObj.label}.`);
  });

  // Cargar escenario precargado o plantilla rápida
  container.querySelector('#sel-grid-preset')?.addEventListener('change', (e) => {
    const val = e.target.value;
    if (!val) return;
    let bp = null;
    if (val.startsWith('scene:')) {
      bp = getEncounterBlueprint(val.slice(6));
    } else if (val.startsWith('tpl:')) {
      bp = getTemplateBlueprint(val.slice(4));
    }
    if (!bp) return;

    store.mutateActiveCampaign(c => {
      applyBlueprintToCombatGrid(c.combat, bp);
      autoPlaceCombatantsOnGrid(c.combat, true);
    });
    targetTokenId = null;
    ctx.showToast(`Escenario cargado: ${bp.title}.`);
  });

  // Restaurar mapa original del encuentro
  container.querySelector('#btn-grid-restore-enc')?.addEventListener('click', () => {
    const sceneId = camp.combat?.grid?.sourceSceneId;
    const bp = getEncounterBlueprint(sceneId);
    if (!bp) return;
    store.mutateActiveCampaign(c => {
      applyBlueprintToCombatGrid(c.combat, bp);
      autoPlaceCombatantsOnGrid(c.combat, false);
    });
    targetTokenId = null;
    ctx.showToast(`Mapa original restaurado: ${bp.title}.`);
  });

  // Nombre personalizado del escenario
  container.querySelector('#inp-grid-title')?.addEventListener('change', (e) => {
    const val = e.target.value.trim();
    store.mutateActiveCampaign(c => {
      ensureCombatGrid(c.combat).title = val;
    });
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
    ctx.showToast('Elementos del escenario borrados.');
  });

  container.querySelector('#btn-clear-measure')?.addEventListener('click', () => {
    targetTokenId = null;
    store.notify();
  });

  // Selección de pincel en modo edición
  container.querySelectorAll('[data-paint-brush]').forEach(btn => {
    btn.addEventListener('click', () => {
      paintBrush = btn.dataset.paintBrush;
      store.notify();
    });
  });

  // Pintado suave por clic o arrastre en modo Editar Escenario
  if (gridMode === 'edit') {
    let isDragging = false;
    let dragValue = null; // null = borrar, string = terrainId
    const pendingEdits = new Map();

    const applyCellPreview = (cellEl, key, val) => {
      pendingEdits.set(key, val);
      // Actualizar clases terrain-* en vivo para feedback instantáneo sin parpadeo
      Array.from(cellEl.classList).forEach(cls => {
        if (cls.startsWith('terrain-')) cellEl.classList.remove(cls);
      });
      if (val) cellEl.classList.add(`terrain-${val}`);
      const hasToken = Boolean(cellEl.querySelector('.grid-token'));
      let glyphEl = cellEl.querySelector('.terrain-glyph');
      if (!val || hasToken) {
        if (glyphEl) glyphEl.remove();
      } else {
        const info = getTerrainInfo(val);
        if (!glyphEl) {
          glyphEl = document.createElement('span');
          glyphEl.className = 'terrain-glyph';
          glyphEl.setAttribute('aria-hidden', 'true');
          cellEl.prepend(glyphEl);
        }
        glyphEl.textContent = info?.glyph || '';
      }
    };

    const commitPaint = () => {
      if (!isDragging) return;
      isDragging = false;
      if (pendingEdits.size === 0) return;
      const edits = Array.from(pendingEdits.entries());
      pendingEdits.clear();
      store.mutateActiveCampaign(c => {
        const g = ensureCombatGrid(c.combat);
        edits.forEach(([k, v]) => {
          if (!v) delete g.cells[k];
          else g.cells[k] = v;
        });
      });
    };

    container.querySelectorAll('.grid-cell').forEach(cell => {
      cell.addEventListener('pointerdown', (e) => {
        if (e.button !== 0) return;
        e.preventDefault();
        const x = Number(cell.dataset.cellX);
        const y = Number(cell.dataset.cellY);
        const key = `${x},${y}`;
        const current = camp.combat.grid?.cells?.[key] || '';
        dragValue = (paintBrush === 'erase' || current === paintBrush) ? null : paintBrush;
        isDragging = true;
        applyCellPreview(cell, key, dragValue);
      });

      cell.addEventListener('pointerenter', () => {
        if (!isDragging) return;
        const x = Number(cell.dataset.cellX);
        const y = Number(cell.dataset.cellY);
        const key = `${x},${y}`;
        applyCellPreview(cell, key, dragValue);
      });
    });

    const onWinUp = () => {
      if (isDragging) commitPaint();
      window.removeEventListener('pointerup', onWinUp);
    };
    container.querySelector('.tactical-grid')?.addEventListener('pointerdown', () => {
      window.addEventListener('pointerup', onWinUp, { once: true });
    });
    return;
  }

  // Modo JUGAR: Mover fichas, abrir/cerrar puertas y medir objetivo/cobertura
  container.querySelectorAll('.grid-cell').forEach(cell => {
    // Clic derecho sobre puerta abierta vacía -> cerrarla
    cell.addEventListener('contextmenu', (e) => {
      const x = Number(cell.dataset.cellX);
      const y = Number(cell.dataset.cellY);
      const key = `${x},${y}`;
      const terrain = camp.combat.grid?.cells?.[key];
      const hasTok = (camp.combat.combatants || []).some(c => c.x === x && c.y === y);
      if (terrain === 'door_open' && !hasTok) {
        e.preventDefault();
        store.mutateActiveCampaign(c => {
          ensureCombatGrid(c.combat).cells[key] = 'door';
          if (onLog) onLog(c, '🚪 Se cierra una puerta en el tablero.');
        });
        ctx.showToast('🚪 Puerta cerrada.');
      }
    });

    cell.addEventListener('click', () => {
      const x = Number(cell.dataset.cellX);
      const y = Number(cell.dataset.cellY);
      const key = `${x},${y}`;
      const list = camp.combat.combatants || [];
      const clickedTok = list.find(c => c.x === x && c.y === y);

      if (clickedTok) {
        if (!selectedTokenId || selectedTokenId === clickedTok.id) {
          selectedTokenId = clickedTok.id;
          targetTokenId = null;
        } else if (targetTokenId === clickedTok.id) {
          selectedTokenId = clickedTok.id;
          targetTokenId = null;
        } else {
          targetTokenId = clickedTok.id;
        }
        store.notify();
        return;
      }

      const terrain = camp.combat.grid?.cells?.[key];

      // Puerta cerrada -> abrirla con 1 clic en modo Jugar
      if (terrain === 'door') {
        store.mutateActiveCampaign(c => {
          ensureCombatGrid(c.combat).cells[key] = 'door_open';
          if (onLog) onLog(c, '🔓 Se abre una puerta en el tablero.');
        });
        ctx.showToast('🔓 Puerta abierta (clic derecho cuando esté libre para cerrarla).');
        return;
      }

      // Casilla vacía: mover ficha seleccionada si no bloquea paso
      const selCmb = list.find(c => c.id === selectedTokenId);
      if (!selCmb) return;
      if (isBlockingTerrain(terrain)) {
        const info = getTerrainInfo(terrain);
        ctx.showToast(`No puedes entrar ahí: ${info?.label || 'obstáculo sólido'}.`);
        return;
      }

      const difficult = isDifficultTerrain(terrain);
      const dist = calcGridDistanceFeet(selCmb, { x, y });
      const moveCost = dist + (difficult ? 5 : 0);
      store.mutateActiveCampaign(c => {
        const target = c.combat.combatants.find(t => t.id === selCmb.id);
        if (!target) return;
        target.x = x;
        target.y = y;
        target.movedFeetThisTurn = (Number(target.movedFeetThisTurn) || 0) + moveCost;
        target.turnState = target.turnState || { action: false, bonus: false, reaction: false, move: false };
        target.turnState.move = true;
        const tInfo = getTerrainInfo(terrain);
        if (onLog) {
          onLog(c, `${target.name} se mueve ${moveCost} pies${difficult && tInfo ? ` (${tInfo.label.toLowerCase()}, terreno difícil)` : ''}.`);
        }
      });
      targetTokenId = null;
    });
  });
}
