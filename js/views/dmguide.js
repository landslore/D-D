/**
 * Vista: Guía del Máster (Paso a paso para dirigir aventuras completas en la mesa)
 */
import { store } from '../store.js';
import { ADVENTURES_CATALOG, ADVENTURE_MAP, getAllScenes } from '../adventures/index.js';
import { calcInitiative, escapeHtml, todayISO, uid } from '../utils.js';
import { applyBlueprintToCombatGrid, getEncounterBlueprint, MAP_THEME_MAP } from './mapCatalog.js';
import { autoPlaceCombatantsOnGrid } from './combatGrid.js';

let spoilerHidden = false;

const DRAGON_HEIST_VILLAINS = [
  { id: 'otono', label: 'Otoño — Jarlaxle (Recomendado en familia)' },
  { id: 'primavera', label: 'Primavera — Xanathar (Contemplador)' },
  { id: 'verano', label: 'Verano — Los Cassalanter (Nobles)' },
  { id: 'invierno', label: 'Invierno — Manshoon (Mago oscuro)' }
];

function ensureDmProgress(camp, adv) {
  if (!camp.dmProgress) {
    const first = adv?.chapters?.[0]?.scenes?.[0]?.id || null;
    camp.dmProgress = {
      currentSceneId: first,
      completedScenes: [],
      sceneNotes: {},
      selectedVillain: adv?.id === 'dragon-heist' ? 'otono' : '',
      customScenes: []
    };
  }
  return camp.dmProgress;
}

export function renderDmGuideView(container, ctx) {
  const camp = store.getActiveCampaign();
  if (!camp) return;

  const adv = camp.adventureId ? ADVENTURE_MAP[camp.adventureId] : null;

  // Si la campaña no tiene aventura asignada, permitir vincular una del catálogo
  if (!adv) {
    container.innerHTML = `
      <div class="section-header">
        <div>
          <h1>Guía del Máster</h1>
          <p class="section-subtitle">Esta partida aún no tiene un guión de aventura vinculado. Elige una de las aventuras completas para que la web te guíe escena a escena.</p>
        </div>
      </div>

      <div class="campaigns-grid">
        ${ADVENTURES_CATALOG.map(a => `
          <article class="campaign-card">
            <div>
              <div class="flex-between mb-1">
                <span class="tag tag-gold">${escapeHtml(a.levels)}</span>
                <span class="small muted">${escapeHtml(a.sessionsEstimate)}</span>
              </div>
              <h2 class="mt-1">${escapeHtml(a.title)}</h2>
              <p class="small muted mt-1">${escapeHtml(a.tone)}</p>
              <p class="small mt-1">${escapeHtml(a.dmNotice)}</p>
            </div>
            <div class="flex-row" style="padding-top:0.75rem;border-top:1px solid var(--border-subtle);">
              <button class="btn btn-primary btn-sm" data-attach-adv="${a.id}">Vincular a esta partida</button>
            </div>
          </article>
        `).join('')}
      </div>
    `;

    container.querySelectorAll('[data-attach-adv]').forEach(btn => {
      btn.addEventListener('click', () => {
        const chosen = ADVENTURE_MAP[btn.dataset.attachAdv];
        if (!chosen) return;
        const firstScene = chosen.chapters?.[0]?.scenes?.[0]?.id || null;
        store.mutateActiveCampaign(c => {
          c.adventureId = chosen.id;
          c.dmProgress = {
            currentSceneId: firstScene,
            completedScenes: [],
            sceneNotes: {},
            selectedVillain: chosen.id === 'dragon-heist' ? 'otono' : '',
            customScenes: []
          };
          // Añadir PNJs y misiones iniciales si la campaña estaba vacía
          if (!c.npcs || c.npcs.length === 0) {
            c.npcs = structuredClone(chosen.initialNpcs || []).map(n => ({ ...n, id: uid('npc') }));
          }
          if (!c.quests || c.quests.length === 0) {
            c.quests = structuredClone(chosen.initialQuests || []).map(q => ({ ...q, id: uid('quest') }));
          }
        });
        ctx.showToast(`Guía "${chosen.title}" vinculada a la partida.`);
      });
    });
    return;
  }

  const prog = ensureDmProgress(camp, adv);
  const allScenes = getAllScenes(adv);
  const currentIdx = Math.max(0, allScenes.findIndex(s => s.id === prog.currentSceneId));
  const scene = allScenes[currentIdx] || allScenes[0];
  const completedSet = new Set(prog.completedScenes || []);
  const doneCount = allScenes.filter(s => completedSet.has(s.id)).length;
  const pct = allScenes.length > 0 ? Math.round((doneCount / allScenes.length) * 100) : 0;

  container.innerHTML = `
    <div class="section-header">
      <div>
        <h1>Guía del Máster · ${escapeHtml(adv.title)}</h1>
        <p class="section-subtitle">${escapeHtml(adv.levels)} · ${escapeHtml(adv.sessionsEstimate)} · ${escapeHtml(adv.setting)}</p>
      </div>
      <div class="section-actions">
        <button class="btn ${spoilerHidden ? 'btn-primary' : 'btn-secondary'} btn-sm" id="btn-toggle-spoiler">
          ${spoilerHidden ? '👁 Mostrar Guía del Máster' : '🙈 Ocultar a Jugadores'}
        </button>
        <button class="btn btn-ghost btn-sm" id="btn-change-adventure">Cambiar guión</button>
      </div>
    </div>

    ${spoilerHidden ? `
      <div class="empty-state">
        <h3>Pantalla del Máster protegida</h3>
        <p>El contenido secreto, trampas, acertijos y encuentros están ocultos para que los jugadores puedan mirar la pantalla sin ver spoilers.</p>
        <button class="btn btn-primary" id="btn-unhide-spoiler">👁 Volver a mostrar la Guía</button>
      </div>
    ` : `
      <div class="card mb-2">
        <div class="flex-between mb-1" style="flex-wrap:wrap;">
          <div class="flex-row">
            <strong>Progreso de la aventura:</strong>
            <span class="tag tag-hero">${doneCount} / ${allScenes.length} escenas (${pct}%)</span>
          </div>
          ${adv.id === 'dragon-heist' ? `
            <div class="flex-row" style="gap:0.45rem;">
              <label for="sel-dh-villain" class="small muted"><strong>Villano / Estación:</strong></label>
              <select class="select input-sm" id="sel-dh-villain" style="width:auto;max-width:360px;">
                ${DRAGON_HEIST_VILLAINS.map(v => `<option value="${v.id}" ${prog.selectedVillain === v.id ? 'selected' : ''}>${escapeHtml(v.label)}</option>`).join('')}
              </select>
            </div>
          ` : ''}
        </div>
        <div class="hp-bar-track" style="margin-bottom:0.75rem;">
          <div class="hp-bar-fill" style="width:${pct}%;"></div>
        </div>
        <details>
          <summary class="small" style="cursor:pointer;font-weight:700;color:var(--accent-primary);">📖 Resumen rápido para el Máster antes de empezar (claves de la aventura)</summary>
          <div class="mt-1 small" style="color:var(--ink-secondary);line-height:1.55;">
            <p class="mb-1"><em>${escapeHtml(adv.dmNotice)}</em></p>
            <ul style="margin:0;padding-left:1.2rem;">
              ${(adv.dmOverview || []).map(item => `<li style="margin-bottom:0.35rem;">${escapeHtml(item)}</li>`).join('')}
            </ul>
          </div>
        </details>
      </div>

      <div class="dm-layout">
        <!-- Índice lateral de capítulos y escenas -->
        <aside class="dm-sidebar card">
          <h3 class="mb-1">Capítulos y Escenas</h3>
          ${adv.chapters.map(ch => `
            <div class="dm-chapter-group">
              <div class="dm-chapter-title">${escapeHtml(ch.title)}</div>
              ${ch.scenes.map(sc => {
                const isDone = completedSet.has(sc.id);
                const isCurrent = sc.id === scene.id;
                return `
                  <button class="dm-scene-nav-btn ${isCurrent ? 'active' : ''} ${isDone ? 'done' : ''}" data-select-scene="${sc.id}">
                    <span class="dm-scene-check">${isDone ? '✓' : '○'}</span>
                    <span>${escapeHtml(sc.title)}</span>
                  </button>
                `;
              }).join('')}
            </div>
          `).join('')}
        </aside>

        <!-- Panel principal de la escena seleccionada -->
        <section class="dm-scene-panel card">
          <div class="flex-between mb-1" style="flex-wrap:wrap;gap:0.6rem;">
            <div>
              <span class="tag tag-gold">${escapeHtml(scene.chapterTitle)}</span>
              ${scene.milestone ? `<span class="tag tag-hero" style="margin-left:0.35rem;">${escapeHtml(scene.milestone)}</span>` : ''}
            </div>
            <div class="flex-row">
              <button class="btn btn-sm ${completedSet.has(scene.id) ? 'btn-success' : 'btn-secondary'}" id="btn-toggle-scene-done">
                ${completedSet.has(scene.id) ? '✓ Escena completada' : 'Marcar completada'}
              </button>
              ${currentIdx < allScenes.length - 1 ? `
                <button class="btn btn-primary btn-sm" id="btn-next-scene">Siguiente escena →</button>
              ` : ''}
            </div>
          </div>

          <h2 style="font-size:1.45rem;margin:0.4rem 0 1rem;">${escapeHtml(scene.title)}</h2>

          <!-- Caja de lectura en voz alta (soporta varios párrafos narrativos) -->
          ${scene.readAloud ? `
            <div class="read-aloud-box mb-2">
              <div class="read-aloud-label">📖 Leer en voz alta a los jugadores</div>
              ${(Array.isArray(scene.readAloud) ? scene.readAloud : String(scene.readAloud).split(/\n\n+/)).map(par => `
                <p>${escapeHtml(par.trim())}</p>
              `).join('')}
            </div>
          ` : ''}

          <!-- Atmósfera y Sentidos -->
          ${scene.atmosphere ? `
            <div class="dm-block mb-2">
              <h3>🎭 Atmósfera y Sentidos</h3>
              <div class="dm-atmosphere-grid">
                ${scene.atmosphere.light ? `
                  <div class="dm-atmo-card">
                    <span class="dm-atmo-label">🕯 Iluminación</span>
                    <p>${escapeHtml(scene.atmosphere.light)}</p>
                  </div>
                ` : ''}
                ${scene.atmosphere.sounds ? `
                  <div class="dm-atmo-card">
                    <span class="dm-atmo-label">🔊 Sonidos</span>
                    <p>${escapeHtml(scene.atmosphere.sounds)}</p>
                  </div>
                ` : ''}
                ${scene.atmosphere.smells ? `
                  <div class="dm-atmo-card">
                    <span class="dm-atmo-label">🌿 Olores y Aire</span>
                    <p>${escapeHtml(scene.atmosphere.smells)}</p>
                  </div>
                ` : ''}
                ${scene.atmosphere.mood ? `
                  <div class="dm-atmo-card">
                    <span class="dm-atmo-label">🎵 Tono y Música</span>
                    <p>${escapeHtml(scene.atmosphere.mood)}</p>
                  </div>
                ` : ''}
              </div>
            </div>
          ` : ''}

          <!-- Voces y Diálogos listos para interpretar -->
          ${(scene.dialogues && scene.dialogues.length > 0) ? `
            <div class="dm-block mb-2">
              <h3>💬 Voces y Diálogos para Interpretar</h3>
              <div class="dm-dialogues-list">
                ${scene.dialogues.map(dlg => `
                  <div class="dm-dialogue-card">
                    <div class="dm-dialogue-header">
                      <strong>${escapeHtml(dlg.speaker)}</strong>
                      ${dlg.voice ? `<span class="dm-dialogue-voice">${escapeHtml(dlg.voice)}</span>` : ''}
                    </div>
                    <p class="dm-dialogue-line">«${escapeHtml(dlg.line)}»</p>
                  </div>
                `).join('')}
              </div>
            </div>
          ` : ''}

          <!-- Detalles del entorno (si investigan o preguntan) -->
          ${(scene.details && scene.details.length > 0) ? `
            <div class="dm-block mb-2">
              <h3>🔍 Si los jugadores miran más de cerca...</h3>
              <div class="dm-details-grid">
                ${scene.details.map(det => `
                  <div class="dm-detail-card">
                    <strong>${escapeHtml(det.title)}</strong>
                    <p class="small">${escapeHtml(det.text)}</p>
                  </div>
                `).join('')}
              </div>
            </div>
          ` : ''}

          <!-- Guía paso a paso del Máster -->
          <div class="dm-block mb-2">
            <h3>🧭 Cómo dirigir esta escena (Guía del Máster)</h3>
            <ul class="dm-guide-list">
              ${(scene.dmGuide || []).map(step => `<li>${escapeHtml(step)}</li>`).join('')}
            </ul>
          </div>

          <!-- Pruebas y CD -->
          ${(scene.checks && scene.checks.length > 0) ? `
            <div class="dm-block mb-2">
              <h3>🎲 Pruebas y Dificultades (CD)</h3>
              <div class="dm-checks-list">
                ${scene.checks.map(ch => `
                  <div class="dm-check-row">
                    <span class="tag tag-ally">${escapeHtml(ch.skill)}</span>
                    <span class="small">${escapeHtml(ch.detail)}</span>
                  </div>
                `).join('')}
              </div>
            </div>
          ` : ''}

          <!-- Encuentro de combate -->
          ${(scene.encounters && scene.encounters.length > 0) ? (() => {
            const encBp = getEncounterBlueprint(scene.id);
            const encTheme = encBp ? MAP_THEME_MAP[encBp.theme] : null;
            return `
            <div class="dm-block dm-encounter-box mb-2">
              <div class="flex-between mb-1" style="flex-wrap:wrap;gap:0.5rem;">
                <div class="flex-row" style="gap:0.45rem;flex-wrap:wrap;">
                  <h3>⚔ Encuentro de esta escena</h3>
                  ${encBp ? `<span class="tag tag-gold">🗺 Mapa precargado: ${encTheme ? `${encTheme.icon} ` : ''}${escapeHtml(encBp.title)}</span>` : ''}
                </div>
                <button class="btn btn-primary btn-sm" id="btn-launch-encounter">⚔ Lanzar Encuentro al Combate</button>
              </div>
              <div class="dm-monsters-grid">
                ${scene.encounters.map(mon => `
                  <div class="dm-monster-card">
                    <div class="flex-between mb-1">
                      <strong>${mon.count > 1 ? `${mon.count}× ` : ''}${escapeHtml(mon.name)}</strong>
                      <span class="tag tag-foe">CA ${mon.ac} · ${mon.hp} PG</span>
                    </div>
                    <p class="small muted">${escapeHtml(mon.stats)}</p>
                  </div>
                `).join('')}
              </div>
            </div>
            `;
          })() : ''}

          <!-- Pistas, secretos y tesoro -->
          ${scene.cluesAndLoot ? `
            <div class="dm-block dm-loot-box mb-2">
              <div class="flex-between mb-1" style="flex-wrap:wrap;">
                <h3>💎 Pistas, Secretos y Tesoro</h3>
                <button class="btn btn-secondary btn-xs" id="btn-log-scene-journal">📝 Guardar en el Diario</button>
              </div>
              <p class="small">${escapeHtml(scene.cluesAndLoot)}</p>
            </div>
          ` : ''}

          ${scene.nextTip ? `
            <p class="small mb-2" style="color:var(--accent-primary);font-weight:600;">➜ Continuación: ${escapeHtml(scene.nextTip)}</p>
          ` : ''}

          <div class="divider"></div>

          <!-- Notas privadas del Máster -->
          <div class="field">
            <label for="dm-scene-note">✏ Tus notas del Máster para esta escena (se guardan automáticamente)</label>
            <textarea class="textarea" id="dm-scene-note" rows="3" placeholder="Anota aquí decisiones de tu familia, nombres improvisados o recordatorios para la próxima sesión...">${escapeHtml(prog.sceneNotes?.[scene.id] || '')}</textarea>
          </div>
        </section>
      </div>
    `}
  `;

  // Eventos
  container.querySelector('#btn-toggle-spoiler')?.addEventListener('click', () => {
    spoilerHidden = !spoilerHidden;
    renderDmGuideView(container, ctx);
  });
  container.querySelector('#btn-unhide-spoiler')?.addEventListener('click', () => {
    spoilerHidden = false;
    renderDmGuideView(container, ctx);
  });

  container.querySelector('#btn-change-adventure')?.addEventListener('click', () => {
    if (!confirm('¿Desvincular este guión para elegir otro? (Tus personajes, diario y combate NO se borran).')) return;
    store.mutateActiveCampaign(c => {
      c.adventureId = null;
    });
  });

  container.querySelector('#sel-dh-villain')?.addEventListener('change', (e) => {
    store.mutateActiveCampaign(c => {
      ensureDmProgress(c, adv).selectedVillain = e.target.value;
    });
    ctx.showToast('Villano / Estación de Aguas Profundas actualizado.');
  });

  container.querySelectorAll('[data-select-scene]').forEach(btn => {
    btn.addEventListener('click', () => {
      const sid = btn.dataset.selectScene;
      store.mutateActiveCampaign(c => {
        ensureDmProgress(c, adv).currentSceneId = sid;
      });
    });
  });

  container.querySelector('#btn-toggle-scene-done')?.addEventListener('click', () => {
    store.mutateActiveCampaign(c => {
      const p = ensureDmProgress(c, adv);
      p.completedScenes = p.completedScenes || [];
      if (p.completedScenes.includes(scene.id)) {
        p.completedScenes = p.completedScenes.filter(x => x !== scene.id);
      } else {
        p.completedScenes.push(scene.id);
      }
    });
  });

  container.querySelector('#btn-next-scene')?.addEventListener('click', () => {
    const nextScene = allScenes[currentIdx + 1];
    if (!nextScene) return;
    store.mutateActiveCampaign(c => {
      const p = ensureDmProgress(c, adv);
      p.completedScenes = p.completedScenes || [];
      if (!p.completedScenes.includes(scene.id)) p.completedScenes.push(scene.id);
      p.currentSceneId = nextScene.id;
    });
  });

  // Lanzar encuentro directamente al rastreador de combate (en fase Pedir Iniciativas)
  container.querySelector('#btn-launch-encounter')?.addEventListener('click', () => {
    store.mutateActiveCampaign(c => {
      // Conservar héroes y limpiar enemigos de encuentros anteriores
      const heroesOnly = (c.combat.combatants || []).filter(x => x.type === 'hero');
      c.characters.forEach(hero => {
        const found = heroesOnly.find(x => x.characterId === hero.id);
        if (found) {
          found.hp = hero.hp.current;
          found.maxHp = hero.hp.max;
          found.ac = hero.ac;
          found.initiative = '';
          found.initBonus = calcInitiative(hero);
          found.conditions = [...(hero.conditions || [])];
          found.turnState = { action: false, bonus: false, reaction: false, move: false };
          found.movedFeetThisTurn = 0;
        } else {
          heroesOnly.push({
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
        }
      });

      // Añadir enemigos del encuentro
      (scene.encounters || []).forEach(mon => {
        const count = Math.max(1, mon.count || 1);
        for (let i = 1; i <= count; i++) {
          heroesOnly.push({
            id: uid('cmb'),
            characterId: null,
            name: count > 1 ? `${mon.name} ${i}` : mon.name,
            type: mon.type || 'foe',
            initiative: mon.init || 10,
            initBonus: 0,
            hp: mon.hp,
            maxHp: mon.hp,
            ac: mon.ac,
            conditions: [],
            turnState: { action: false, bonus: false, reaction: false, move: false },
            movedFeetThisTurn: 0,
            note: mon.stats || ''
          });
        }
      });

      // Limpiar posiciones anteriores para colocarlos en el nuevo escenario del encuentro
      heroesOnly.forEach(cmb => {
        delete cmb.x;
        delete cmb.y;
      });

      c.combat.combatants = heroesOnly;
      c.combat.phase = 'setup';
      c.combat.round = 1;
      c.combat.activeIndex = 0;
      c.combat.pendingConcentration = null;

      // Precargar automáticamente el mapa ambientado del encuentro (si existe para esta escena)
      const encBp = getEncounterBlueprint(scene.id);
      if (encBp) {
        applyBlueprintToCombatGrid(c.combat, encBp);
      }
      autoPlaceCombatantsOnGrid(c.combat, true);
    });
    const encBp = getEncounterBlueprint(scene.id);
    ctx.showToast(encBp
      ? `Encuentro y mapa "${encBp.title}" cargados. ¡Pide las iniciativas para empezar!`
      : 'Encuentro cargado. ¡Pide las iniciativas en la mesa para empezar la Ronda 1!');
    ctx.navigate('combat');
  });

  // Enviar escena al diario de sesiones
  container.querySelector('#btn-log-scene-journal')?.addEventListener('click', () => {
    store.mutateActiveCampaign(c => {
      const nextNum = (c.sessions || []).reduce((m, s) => Math.max(m, s.number || 0), 0) + 1;
      c.sessions.push({
        id: uid('ses'),
        number: nextNum,
        date: todayISO(),
        title: scene.title,
        summary: prog.sceneNotes?.[scene.id]?.trim() || `Jugamos la escena "${scene.title}" (${scene.chapterTitle}).`,
        loot: scene.cluesAndLoot || '',
        nextHook: scene.nextTip || ''
      });
    });
    ctx.showToast('Entrada creada en el Diario de Sesiones.');
  });

  // Notas privadas del DM
  container.querySelector('#dm-scene-note')?.addEventListener('change', (e) => {
    const val = e.target.value;
    store.mutateActiveCampaign(c => {
      const p = ensureDmProgress(c, adv);
      p.sceneNotes = p.sceneNotes || {};
      p.sceneNotes[scene.id] = val;
    });
  });
}
