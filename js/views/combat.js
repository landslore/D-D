/**
 * Vista: Rastreador de Combate e Iniciativa para la Mesa
 * Pensado para tirar los dados físicos en la mesa y anotar iniciativa, turnos y PG rápidamente.
 */
import { store } from '../store.js';
import { CONDITIONS_2024 } from '../rules2024.js';
import { calcInitiative, escapeHtml, formatMod, hpHealthClass, uid } from '../utils.js';

export function renderCombatView(container, ctx) {
  const camp = store.getActiveCampaign();
  if (!camp) return;

  const combat = camp.combat || { round: 1, activeIndex: 0, combatants: [] };
  const list = combat.combatants || [];

  container.innerHTML = `
    <div class="section-header">
      <div>
        <h1>Combate e Iniciativa</h1>
        <p class="section-subtitle">Anota las tiradas de iniciativa hechas en la mesa, pasa turnos y controla la vida de enemigos y héroes.</p>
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
          ${list.length > 0 && list[combat.activeIndex]
            ? `<span>Turno de: <strong style="color:var(--accent-primary);">${escapeHtml(list[combat.activeIndex].name)}</strong></span>`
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

    <div class="card mb-2">
      <form id="add-combatant-form" style="display:grid;grid-template-columns:1.6fr 90px 90px 90px 90px 120px auto;gap:0.6rem;align-items:end;">
        <div class="field">
          <label for="cmb-name">Añadir enemigo o aliado</label>
          <input class="input input-sm" id="cmb-name" placeholder="Ej. Goblin, Trasgo, Lobo..." required>
        </div>
        <div class="field">
          <label for="cmb-count">Cantidad</label>
          <input type="number" min="1" max="12" class="input input-sm input-number-center" id="cmb-count" value="1">
        </div>
        <div class="field">
          <label for="cmb-init">Iniciativa</label>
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
        <button class="btn btn-primary btn-sm" type="submit">+ Añadir</button>
      </form>
    </div>

    ${list.length === 0 ? `
      <div class="empty-state">
        <h3>La mesa está en calma</h3>
        <p>Pulsa <strong>"+ Cargar Grupo"</strong> para traer a los personajes de la partida y añade los enemigos del encuentro. Después introduce los resultados de los dados de iniciativa y pulsa Ordenar.</p>
        <button class="btn btn-primary" id="btn-empty-load-party">+ Cargar Grupo en Combate</button>
      </div>
    ` : `
      <div class="combat-list">
        ${list.map((cmb, idx) => renderCombatantRow(cmb, idx, idx === combat.activeIndex)).join('')}
      </div>
    `}
  `;

  // Cargar personajes del grupo en combate
  const loadParty = () => {
    if (camp.characters.length === 0) {
      ctx.showToast('Primero crea algún personaje en la pestaña Personajes.');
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

  // Ordenar por iniciativa descendente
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

  // Siguiente / Anterior turno
  container.querySelector('#btn-next-turn')?.addEventListener('click', () => {
    store.mutateActiveCampaign(c => {
      const len = c.combat.combatants.length;
      if (len === 0) return;
      c.combat.activeIndex += 1;
      if (c.combat.activeIndex >= len) {
        c.combat.activeIndex = 0;
        c.combat.round += 1;
      }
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
    });
  });

  container.querySelector('#btn-clear-foes')?.addEventListener('click', () => {
    store.mutateActiveCampaign(c => {
      c.combat.combatants = c.combat.combatants.filter(x => x.type === 'hero');
      c.combat.round = 1;
      c.combat.activeIndex = 0;
    });
    ctx.showToast('Enemigos eliminados del combate.');
  });

  // Añadir enemigo / aliado
  container.querySelector('#add-combatant-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const baseName = container.querySelector('#cmb-name').value.trim();
    if (!baseName) return;
    const count = Math.max(1, Math.min(12, parseInt(container.querySelector('#cmb-count').value, 10) || 1));
    const init = parseInt(container.querySelector('#cmb-init').value, 10) || 0;
    const hp = Math.max(1, parseInt(container.querySelector('#cmb-hp').value, 10) || 10);
    const ac = Math.max(1, parseInt(container.querySelector('#cmb-ac').value, 10) || 12);
    const type = container.querySelector('#cmb-type').value;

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
          note: ''
        });
      }
    });
    container.querySelector('#cmb-name').value = '';
    ctx.showToast(`${count > 1 ? `${count}× ` : ''}${baseName} añadido al combate.`);
  });

  // Eventos por fila de combatiente
  container.querySelectorAll('[data-cmb-id]').forEach(row => {
    const cmbId = row.dataset.cmbId;

    row.querySelector('[data-cmb-init]')?.addEventListener('change', (e) => {
      const val = parseInt(e.target.value, 10) || 0;
      store.mutateActiveCampaign(c => {
        const target = c.combat.combatants.find(x => x.id === cmbId);
        if (target) target.initiative = val;
      });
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
            if (h) h.conditions = (h.conditions || []).filter(x => x !== cid);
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
    // Sincronizar bidireccionalmente con el héroe si corresponde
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
  });
}

function renderCombatantRow(cmb, idx, isTurn) {
  const pct = cmb.maxHp > 0 ? Math.max(0, Math.min(100, Math.round((cmb.hp / cmb.maxHp) * 100))) : 0;
  const hpState = hpHealthClass(cmb.hp, cmb.maxHp);
  const defeated = cmb.hp <= 0;
  const tagClass = cmb.type === 'hero' ? 'tag-hero' : cmb.type === 'ally' ? 'tag-ally' : 'tag-foe';
  const tagLabel = cmb.type === 'hero' ? 'Héroe' : cmb.type === 'ally' ? 'Aliado' : 'Enemigo';
  const conds = cmb.conditions || [];

  return `
    <div class="combatant-row ${isTurn ? 'is-turn' : ''} ${defeated ? 'is-defeated' : ''}" data-cmb-id="${cmb.id}">
      <div style="text-align:center;">
        <input type="number" class="init-input" data-cmb-init value="${cmb.initiative}" title="Resultado de iniciativa (dado + bono)">
        <div class="muted" style="font-size:0.68rem;margin-top:2px;">Inic.${cmb.type === 'hero' ? ` (${formatMod(cmb.initBonus)})` : ''}</div>
      </div>

      <div>
        <div class="flex-row" style="gap:0.45rem;">
          <strong style="font-family:var(--font-display);font-size:1.05rem;">${escapeHtml(cmb.name)}</strong>
          <span class="tag ${tagClass}">${tagLabel}</span>
          <span class="tag">CA ${cmb.ac}</span>
          ${isTurn ? `<span class="tag tag-gold">▶ Turno actual</span>` : ''}
        </div>
        <div class="conditions-row mt-1">
          ${conds.map(cid => {
            const found = CONDITIONS_2024.find(x => x.id === cid);
            return `<span class="condition-pill">${escapeHtml(found?.name || cid)} <button data-cmb-rm-cond="${cid}">×</button></span>`;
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

      <div>
        <button class="btn btn-ghost btn-xs" data-cmb-del title="Quitar del combate">✕</button>
      </div>
    </div>
  `;
}
