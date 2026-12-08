/**
 * Vista: Diario de Sesiones, Misiones y Cuaderno de PNJs / Lugares
 */
import { store } from '../store.js';
import { escapeHtml, formatDateShort, todayISO, uid } from '../utils.js';

export function renderJournalView(container, ctx) {
  const camp = store.getActiveCampaign();
  if (!camp) return;

  const sessions = [...(camp.sessions || [])].sort((a, b) => (b.number || 0) - (a.number || 0));
  const quests = camp.quests || [];
  const npcs = camp.npcs || [];

  container.innerHTML = `
    <div class="section-header">
      <div>
        <h1>Diario y Crónica</h1>
        <p class="section-subtitle">Resumen de cada sesión en la mesa, misiones en curso y personajes o lugares que habéis conocido.</p>
      </div>
      <div class="section-actions">
        <button class="btn btn-primary" id="btn-new-session">+ Registrar Sesión</button>
      </div>
    </div>

    <div class="journal-layout">
      <!-- Columna izquierda: Crónica de sesiones -->
      <section>
        <h2 class="mb-1">Crónica de Sesiones (${sessions.length})</h2>
        ${sessions.length === 0 ? `
          <div class="empty-state">
            <h3>Todavía no habéis anotado ninguna sesión</h3>
            <p>Al terminar la partida, guarda un resumen rápido de lo que pasó, el tesoro encontrado y dónde os quedasteis para retomarlo sin esfuerzo la próxima vez.</p>
            <button class="btn btn-primary btn-sm" id="btn-empty-session">+ Anotar Sesión 1</button>
          </div>
        ` : sessions.map(s => `
          <article class="session-card">
            <div class="flex-between">
              <div class="session-meta">
                <span class="tag tag-gold">Sesión ${s.number || 1}</span>
                <span>${formatDateShort(s.date)}</span>
              </div>
              <div class="flex-row" style="gap:0.25rem;">
                <button class="btn btn-ghost btn-xs" data-edit-session="${s.id}">Editar</button>
                <button class="btn btn-ghost btn-xs" data-del-session="${s.id}" title="Eliminar sesión">✕</button>
              </div>
            </div>
            <h3>${escapeHtml(s.title)}</h3>
            ${s.summary ? `<div class="session-body">${escapeHtml(s.summary)}</div>` : ''}
            ${s.loot ? `<p class="small mt-1"><strong>Tesoro / Botín:</strong> ${escapeHtml(s.loot)}</p>` : ''}
            ${s.nextHook ? `<p class="small mt-1" style="color:var(--accent-primary);"><strong>Próxima sesión:</strong> ${escapeHtml(s.nextHook)}</p>` : ''}
          </article>
        `).join('')}
      </section>

      <!-- Columna derecha: Misiones + PNJs/Lugares -->
      <aside style="display:flex;flex-direction:column;gap:1.25rem;">
        <div class="card">
          <div class="flex-between mb-1">
            <h2>Misiones</h2>
            <span class="tag">${quests.filter(q => q.status !== 'completed').length} activas</span>
          </div>

          <form id="add-quest-form" class="flex-row mb-2" style="flex-wrap:nowrap;">
            <input class="input input-sm" id="quest-title-input" placeholder="Nueva misión u objetivo..." required>
            <button class="btn btn-secondary btn-sm" type="submit">+</button>
          </form>

          ${quests.length === 0 ? `<p class="small muted">Sin misiones registradas.</p>` : quests.map(q => `
            <div class="quest-item ${q.status === 'completed' ? 'completed' : ''}">
              <div class="flex-between">
                <label class="flex-row" style="cursor:pointer;gap:0.5rem;flex:1;">
                  <input type="checkbox" data-toggle-quest="${q.id}" ${q.status === 'completed' ? 'checked' : ''}>
                  <strong class="quest-title small">${escapeHtml(q.title)}</strong>
                </label>
                <button class="btn btn-ghost btn-xs" data-del-quest="${q.id}">✕</button>
              </div>
              ${q.notes ? `<p class="small muted mt-1">${escapeHtml(q.notes)}</p>` : ''}
            </div>
          `).join('')}
        </div>

        <div class="card">
          <div class="flex-between mb-1">
            <h2>PNJs y Lugares</h2>
            <button class="btn btn-secondary btn-xs" id="btn-new-npc">+ Añadir</button>
          </div>

          ${npcs.length === 0 ? `<p class="small muted">Guarda aquí taberneros, aliados, villanos y pueblos para no olvidarlos entre sesiones.</p>` : npcs.map(n => {
            const tagCls = n.attitude === 'ally' ? 'tag-hero' : n.attitude === 'enemy' ? 'tag-foe' : n.attitude === 'place' ? 'tag-gold' : '';
            const tagLbl = n.attitude === 'ally' ? 'Aliado' : n.attitude === 'enemy' ? 'Enemigo' : n.attitude === 'place' ? 'Lugar' : 'Neutral';
            return `
              <div class="npc-item">
                <div class="flex-between">
                  <div class="flex-row" style="gap:0.4rem;">
                    <strong class="small">${escapeHtml(n.name)}</strong>
                    <span class="tag ${tagCls}">${tagLbl}</span>
                  </div>
                  <div class="flex-row" style="gap:0.2rem;">
                    <button class="btn btn-ghost btn-xs" data-edit-npc="${n.id}">Editar</button>
                    <button class="btn btn-ghost btn-xs" data-del-npc="${n.id}">✕</button>
                  </div>
                </div>
                ${n.location ? `<p class="small muted mt-1">${escapeHtml(n.location)}</p>` : ''}
                ${n.notes ? `<p class="small mt-1">${escapeHtml(n.notes)}</p>` : ''}
              </div>
            `;
          }).join('')}
        </div>
      </aside>
    </div>
  `;

  // Eventos de sesiones
  const openSession = (existing) => openSessionModal(existing, ctx);
  container.querySelector('#btn-new-session')?.addEventListener('click', () => openSession(null));
  container.querySelector('#btn-empty-session')?.addEventListener('click', () => openSession(null));

  container.querySelectorAll('[data-edit-session]').forEach(btn => {
    btn.addEventListener('click', () => {
      const s = camp.sessions.find(x => x.id === btn.dataset.editSession);
      if (s) openSession(s);
    });
  });

  container.querySelectorAll('[data-del-session]').forEach(btn => {
    btn.addEventListener('click', () => {
      if (!confirm('¿Eliminar esta entrada del diario?')) return;
      const sid = btn.dataset.delSession;
      store.mutateActiveCampaign(c => {
        c.sessions = c.sessions.filter(x => x.id !== sid);
      });
      ctx.showToast('Sesión eliminada.');
    });
  });

  // Eventos de misiones
  container.querySelector('#add-quest-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const inp = container.querySelector('#quest-title-input');
    const title = inp.value.trim();
    if (!title) return;
    store.mutateActiveCampaign(c => {
      c.quests.unshift({ id: uid('quest'), title, notes: '', status: 'active' });
    });
    inp.value = '';
  });

  container.querySelectorAll('[data-toggle-quest]').forEach(chk => {
    chk.addEventListener('change', () => {
      const qid = chk.dataset.toggleQuest;
      store.mutateActiveCampaign(c => {
        const q = c.quests.find(x => x.id === qid);
        if (q) q.status = chk.checked ? 'completed' : 'active';
      });
    });
  });

  container.querySelectorAll('[data-del-quest]').forEach(btn => {
    btn.addEventListener('click', () => {
      const qid = btn.dataset.delQuest;
      store.mutateActiveCampaign(c => {
        c.quests = c.quests.filter(x => x.id !== qid);
      });
    });
  });

  // Eventos de PNJs y Lugares
  container.querySelector('#btn-new-npc')?.addEventListener('click', () => openNpcModal(null, ctx));
  container.querySelectorAll('[data-edit-npc]').forEach(btn => {
    btn.addEventListener('click', () => {
      const n = camp.npcs.find(x => x.id === btn.dataset.editNpc);
      if (n) openNpcModal(n, ctx);
    });
  });
  container.querySelectorAll('[data-del-npc]').forEach(btn => {
    btn.addEventListener('click', () => {
      const nid = btn.dataset.delNpc;
      store.mutateActiveCampaign(c => {
        c.npcs = c.npcs.filter(x => x.id !== nid);
      });
    });
  });
}

function openSessionModal(existing, { openModal, closeModal, showToast }) {
  const camp = store.getActiveCampaign();
  const nextNum = (camp.sessions || []).reduce((m, s) => Math.max(m, s.number || 0), 0) + 1;
  const isEdit = Boolean(existing);

  openModal({
    title: isEdit ? `Editar Sesión ${existing.number}` : `Registrar Sesión ${nextNum}`,
    size: 'modal-md',
    bodyHtml: `
      <form id="session-form" class="field-grid" style="grid-template-columns:1fr;">
        <div class="field-grid">
          <div class="field">
            <label for="ses-num">Número de sesión</label>
            <input type="number" min="1" class="input" id="ses-num" value="${existing?.number || nextNum}" required>
          </div>
          <div class="field">
            <label for="ses-date">Fecha</label>
            <input type="date" class="input" id="ses-date" value="${existing?.date || todayISO()}">
          </div>
        </div>
        <div class="field">
          <label for="ses-title">Título del capítulo *</label>
          <input class="input" id="ses-title" value="${escapeHtml(existing?.title || '')}" placeholder="Ej. Emboscada en el Camino del Bosque" required>
        </div>
        <div class="field">
          <label for="ses-summary">¿Qué ocurrió en la mesa?</label>
          <textarea class="textarea" id="ses-summary" rows="5" placeholder="Decisiones del grupo, combates memorables, momentos divertidos...">${escapeHtml(existing?.summary || '')}</textarea>
        </div>
        <div class="field">
          <label for="ses-loot">Tesoro, botín o recompensas</label>
          <input class="input" id="ses-loot" value="${escapeHtml(existing?.loot || '')}" placeholder="Ej. 45 PO, 2 pociones de curación, mapa antiguo">
        </div>
        <div class="field">
          <label for="ses-next">¿Dónde nos quedamos? (Próxima sesión)</label>
          <input class="input" id="ses-next" value="${escapeHtml(existing?.nextHook || '')}" placeholder="Ej. Frente a la puerta de piedra de la cueva...">
        </div>
      </form>
    `,
    footerHtml: `
      <button class="btn btn-secondary" type="button" data-close-modal>Cancelar</button>
      <button class="btn btn-primary" type="submit" form="session-form">${isEdit ? 'Guardar cambios' : 'Guardar sesión'}</button>
    `,
    onMount: (modalEl) => {
      modalEl.querySelector('#session-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const data = {
          number: parseInt(modalEl.querySelector('#ses-num').value, 10) || nextNum,
          date: modalEl.querySelector('#ses-date').value || todayISO(),
          title: modalEl.querySelector('#ses-title').value.trim(),
          summary: modalEl.querySelector('#ses-summary').value.trim(),
          loot: modalEl.querySelector('#ses-loot').value.trim(),
          nextHook: modalEl.querySelector('#ses-next').value.trim()
        };
        if (!data.title) return;

        store.mutateActiveCampaign(c => {
          if (isEdit) {
            const target = c.sessions.find(x => x.id === existing.id);
            if (target) Object.assign(target, data);
          } else {
            c.sessions.push({ id: uid('ses'), ...data });
          }
        });
        closeModal();
        showToast(isEdit ? 'Sesión actualizada.' : 'Sesión registrada en la crónica.');
      });
    }
  });
}

function openNpcModal(existing, { openModal, closeModal, showToast }) {
  const isEdit = Boolean(existing);
  openModal({
    title: isEdit ? 'Editar PNJ o Lugar' : 'Añadir PNJ o Lugar',
    size: 'modal-sm',
    bodyHtml: `
      <form id="npc-form" class="field-grid" style="grid-template-columns:1fr;">
        <div class="field">
          <label for="npc-name">Nombre *</label>
          <input class="input" id="npc-name" value="${escapeHtml(existing?.name || '')}" placeholder="Ej. Posadera Marta / Villa Verde" required>
        </div>
        <div class="field-grid">
          <div class="field">
            <label for="npc-att">Tipo / Actitud</label>
            <select class="select" id="npc-att">
              <option value="ally" ${existing?.attitude === 'ally' ? 'selected' : ''}>Aliado</option>
              <option value="neutral" ${!existing || existing?.attitude === 'neutral' ? 'selected' : ''}>Neutral</option>
              <option value="enemy" ${existing?.attitude === 'enemy' ? 'selected' : ''}>Enemigo</option>
              <option value="place" ${existing?.attitude === 'place' ? 'selected' : ''}>Lugar</option>
            </select>
          </div>
          <div class="field">
            <label for="npc-loc">Ubicación / Rol</label>
            <input class="input" id="npc-loc" value="${escapeHtml(existing?.location || '')}" placeholder="Ej. Taberna del Roble">
          </div>
        </div>
        <div class="field">
          <label for="npc-notes">Notas</label>
          <textarea class="textarea" id="npc-notes" rows="3" placeholder="Qué sabe, qué pidió o por qué es importante...">${escapeHtml(existing?.notes || '')}</textarea>
        </div>
      </form>
    `,
    footerHtml: `
      <button class="btn btn-secondary" type="button" data-close-modal>Cancelar</button>
      <button class="btn btn-primary" type="submit" form="npc-form">Guardar</button>
    `,
    onMount: (modalEl) => {
      modalEl.querySelector('#npc-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const data = {
          name: modalEl.querySelector('#npc-name').value.trim(),
          attitude: modalEl.querySelector('#npc-att').value,
          location: modalEl.querySelector('#npc-loc').value.trim(),
          notes: modalEl.querySelector('#npc-notes').value.trim()
        };
        if (!data.name) return;

        store.mutateActiveCampaign(c => {
          if (isEdit) {
            const target = c.npcs.find(x => x.id === existing.id);
            if (target) Object.assign(target, data);
          } else {
            c.npcs.unshift({ id: uid('npc'), ...data });
          }
        });
        closeModal();
        showToast('Cuaderno actualizado.');
      });
    }
  });
}
