/**
 * Vista: Gestión de Múltiples Partidas / Campañas + Biblioteca de Aventuras Listas para Dirigir
 */
import { store } from '../store.js';
import { ADVENTURES_CATALOG, ADVENTURE_MAP, buildCampaignFromAdventure, getAllScenes } from '../adventures/index.js';
import { escapeHtml, formatDateShort, uid } from '../utils.js';

export function renderCampaignsView(container, ctx) {
  const { openModal, closeModal, showToast, navigate } = ctx;
  const state = store.state;
  const campaigns = state.campaigns;
  const activeId = state.activeCampaignId;

  container.innerHTML = `
    <div class="section-header">
      <div>
        <h1>Partidas y Campañas</h1>
        <p class="section-subtitle">Gestiona varias campañas independientes o inicia una nueva desde la biblioteca de aventuras guiadas para el Máster.</p>
      </div>
      <div class="section-actions">
        <button class="btn btn-primary" id="btn-new-campaign">+ Nueva Partida en Blanco</button>
      </div>
    </div>

    <div class="campaigns-grid mb-2">
      ${campaigns.map(c => {
        const isActive = c.id === activeId;
        const activeQuests = (c.quests || []).filter(q => q.status === 'active').length;
        const adv = c.adventureId ? ADVENTURE_MAP[c.adventureId] : null;
        const totalScenes = adv ? getAllScenes(adv).length : 0;
        const doneScenes = (c.dmProgress?.completedScenes || []).length;

        return `
          <article class="campaign-card ${isActive ? 'is-active' : ''}">
            <div>
              <div class="flex-between mb-1">
                <span class="tag ${isActive ? 'tag-hero' : ''}">${isActive ? 'Partida activa' : 'Guardada'}</span>
                <span class="small muted">Actualizada: ${formatDateShort(c.updatedAt)}</span>
              </div>
              <h2 style="margin-top:0.35rem;">${escapeHtml(c.name)}</h2>
              ${c.subtitle ? `<p class="small muted mt-1">${escapeHtml(c.subtitle)}</p>` : ''}
              <p class="small mt-1"><strong>Máster:</strong> ${escapeHtml(c.dmName || 'Sin asignar')}${c.setting ? ` · <strong>Mundo:</strong> ${escapeHtml(c.setting)}` : ''}</p>
              ${adv ? `
                <p class="small mt-1" style="color:var(--accent-primary);font-weight:600;">
                  📖 Guía del Máster: ${escapeHtml(adv.levels)} (${doneScenes}/${totalScenes} escenas)
                </p>
              ` : ''}

              <div class="stat-strip mt-2">
                <div class="stat-chip">
                  <div class="stat-chip-val">${c.characters.length}</div>
                  <div class="stat-chip-lbl">Héroes</div>
                </div>
                <div class="stat-chip">
                  <div class="stat-chip-val">${c.sessions.length}</div>
                  <div class="stat-chip-lbl">Sesiones</div>
                </div>
                <div class="stat-chip">
                  <div class="stat-chip-val">${activeQuests}</div>
                  <div class="stat-chip-lbl">Misiones</div>
                </div>
                <div class="stat-chip">
                  <div class="stat-chip-val">${(c.npcs || []).length}</div>
                  <div class="stat-chip-lbl">PNJs</div>
                </div>
              </div>
            </div>

            <div class="flex-between" style="padding-top:0.75rem;border-top:1px solid var(--border-subtle);flex-wrap:wrap;gap:0.4rem;">
              <div class="flex-row">
                ${isActive
                  ? `<button class="btn btn-primary btn-sm" data-open-party="${c.id}">Abrir Mesa</button>`
                  : `<button class="btn btn-secondary btn-sm" data-select-camp="${c.id}">Activar</button>`
                }
                ${adv ? `<button class="btn btn-secondary btn-sm" data-open-guide="${c.id}">Guía DM</button>` : ''}
                <button class="btn btn-ghost btn-sm" data-edit-camp="${c.id}">Editar</button>
              </div>
              <div class="flex-row">
                <button class="btn btn-ghost btn-xs" data-dup-camp="${c.id}" title="Duplicar partida">Duplicar</button>
                ${campaigns.length > 1
                  ? `<button class="btn btn-danger btn-xs" data-del-camp="${c.id}">Eliminar</button>`
                  : ''
                }
              </div>
            </div>
          </article>
        `;
      }).join('')}
    </div>

    <div class="divider" style="margin:2rem 0 1.5rem;"></div>

    <div class="section-header">
      <div>
        <h2>📚 Biblioteca de Aventuras Completas (Guía para el Máster)</h2>
        <p class="section-subtitle">Aventuras detalladas escena a escena con textos para leer en voz alta, pruebas CD, acertijos y encuentros listos para lanzar al combate.</p>
      </div>
    </div>

    <div class="campaigns-grid">
      ${ADVENTURES_CATALOG.map(adv => {
        const sceneCount = getAllScenes(adv).length;
        return `
          <article class="campaign-card">
            <div>
              <div class="flex-between mb-1">
                <span class="tag tag-gold">${escapeHtml(adv.levels)}</span>
                <span class="small muted">${escapeHtml(adv.sessionsEstimate)} · ${sceneCount} escenas</span>
              </div>
              <h3 style="font-size:1.2rem;margin-top:0.35rem;">${escapeHtml(adv.title)}</h3>
              <p class="small muted mt-1">${escapeHtml(adv.setting)} · ${escapeHtml(adv.tone)}</p>
              <p class="small mt-1" style="line-height:1.48;">${escapeHtml(adv.dmNotice)}</p>
            </div>
            <div style="padding-top:0.75rem;border-top:1px solid var(--border-subtle);">
              <button class="btn btn-primary btn-sm" data-launch-adv="${adv.id}">+ Crear Partida con esta Aventura</button>
            </div>
          </article>
        `;
      }).join('')}
    </div>
  `;

  container.querySelector('#btn-new-campaign')?.addEventListener('click', () => {
    openCampaignFormModal(null, ctx);
  });

  container.querySelectorAll('[data-open-party]').forEach(btn => {
    btn.addEventListener('click', () => navigate('party'));
  });

  container.querySelectorAll('[data-open-guide]').forEach(btn => {
    btn.addEventListener('click', () => {
      store.setActiveCampaign(btn.dataset.openGuide);
      navigate('dmguide');
    });
  });

  container.querySelectorAll('[data-select-camp]').forEach(btn => {
    btn.addEventListener('click', () => {
      store.setActiveCampaign(btn.dataset.selectCamp);
      showToast('Partida activa cambiada.');
      navigate('party');
    });
  });

  container.querySelectorAll('[data-edit-camp]').forEach(btn => {
    btn.addEventListener('click', () => {
      const camp = store.state.campaigns.find(c => c.id === btn.dataset.editCamp);
      if (camp) openCampaignFormModal(camp, ctx);
    });
  });

  container.querySelectorAll('[data-dup-camp]').forEach(btn => {
    btn.addEventListener('click', () => {
      const orig = store.state.campaigns.find(c => c.id === btn.dataset.dupCamp);
      if (!orig) return;
      const copy = structuredClone(orig);
      copy.id = uid('camp');
      copy.name = `${orig.name} (Copia)`;
      copy.createdAt = new Date().toISOString();
      copy.updatedAt = copy.createdAt;
      store.mutate(s => {
        s.campaigns.push(copy);
        s.activeCampaignId = copy.id;
      });
      showToast('Partida duplicada.');
    });
  });

  container.querySelectorAll('[data-del-camp]').forEach(btn => {
    btn.addEventListener('click', () => {
      const camp = store.state.campaigns.find(c => c.id === btn.dataset.delCamp);
      if (!camp) return;
      if (!confirm(`¿Eliminar la partida "${camp.name}" y todos sus personajes y sesiones?`)) return;
      store.mutate(s => {
        s.campaigns = s.campaigns.filter(c => c.id !== camp.id);
        if (s.activeCampaignId === camp.id && s.campaigns.length > 0) {
          s.activeCampaignId = s.campaigns[0].id;
        }
      });
      showToast('Partida eliminada.');
    });
  });

  container.querySelectorAll('[data-launch-adv]').forEach(btn => {
    btn.addEventListener('click', () => {
      openLaunchAdventureModal(btn.dataset.launchAdv, ctx);
    });
  });
}

function openLaunchAdventureModal(adventureId, { openModal, closeModal, showToast, navigate }) {
  const adv = ADVENTURE_MAP[adventureId];
  if (!adv) return;
  const campsWithHeroes = store.state.campaigns.filter(c => (c.characters || []).length > 0);

  openModal({
    title: `Iniciar: ${adv.title}`,
    size: 'modal-md',
    bodyHtml: `
      <p class="small muted mb-2">${escapeHtml(adv.subtitle)} · ${escapeHtml(adv.sessionsEstimate)}</p>
      <form id="launch-adv-form" class="field-grid" style="grid-template-columns:1fr;">
        <div class="field">
          <label for="adv-camp-name">Nombre de la partida</label>
          <input class="input" id="adv-camp-name" value="${escapeHtml(adv.title)}" required>
        </div>
        <div class="field">
          <label for="adv-dm-name">Dungeon Master</label>
          <input class="input" id="adv-dm-name" value="Papá (DM)">
        </div>
        ${campsWithHeroes.length > 0 ? `
          <div class="field">
            <label for="adv-copy-from">¿Traer los personajes de otra partida?</label>
            <select class="select" id="adv-copy-from">
              <option value="">No, crearé los personajes desde cero</option>
              ${campsWithHeroes.map(c => `<option value="${c.id}">Sí, copiar los ${c.characters.length} héroes de "${escapeHtml(c.name)}"</option>`).join('')}
            </select>
          </div>
        ` : ''}
      </form>
    `,
    footerHtml: `
      <button class="btn btn-secondary" type="button" data-close-modal>Cancelar</button>
      <button class="btn btn-primary" type="submit" form="launch-adv-form">Crear y abrir Guía del Máster</button>
    `,
    onMount: (modalEl) => {
      modalEl.querySelector('#launch-adv-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const customName = modalEl.querySelector('#adv-camp-name').value.trim();
        const dmName = modalEl.querySelector('#adv-dm-name').value.trim();
        const copyFromId = modalEl.querySelector('#adv-copy-from')?.value || '';
        const sourceCamp = copyFromId ? store.state.campaigns.find(c => c.id === copyFromId) : null;

        const newCamp = buildCampaignFromAdventure(adventureId, {
          dmName,
          customName,
          copyCharacters: sourceCamp ? sourceCamp.characters : []
        });
        if (!newCamp) return;

        store.mutate(s => {
          s.campaigns.push(newCamp);
          s.activeCampaignId = newCamp.id;
        });
        closeModal();
        showToast(`¡Partida "${newCamp.name}" creada con su Guía del Máster!`);
        navigate('dmguide');
      });
    }
  });
}

function openCampaignFormModal(existing, { openModal, closeModal, showToast, navigate }) {
  const isEdit = Boolean(existing);
  openModal({
    title: isEdit ? 'Editar Partida' : 'Crear Nueva Partida en Blanco',
    size: 'modal-md',
    bodyHtml: `
      <form id="campaign-form" class="field-grid" style="grid-template-columns:1fr;">
        <div class="field">
          <label for="camp-name">Nombre de la partida *</label>
          <input class="input" id="camp-name" required value="${escapeHtml(existing?.name || '')}" placeholder="Ej. Aventuras en Aguas Profundas">
        </div>
        <div class="field-grid">
          <div class="field">
            <label for="camp-dm">Dungeon Master</label>
            <input class="input" id="camp-dm" value="${escapeHtml(existing?.dmName || 'Papá (DM)')}" placeholder="Ej. Papá">
          </div>
          <div class="field">
            <label for="camp-setting">Ambientación / Mundo</label>
            <input class="input" id="camp-setting" value="${escapeHtml(existing?.setting || '')}" placeholder="Ej. Aguas Profundas, Costa de la Espada...">
          </div>
        </div>
        <div class="field">
          <label for="camp-subtitle">Resumen corto</label>
          <input class="input" id="camp-subtitle" value="${escapeHtml(existing?.subtitle || '')}" placeholder="Ej. Campaña familiar D&D 2024">
        </div>
        <div class="field">
          <label for="camp-notes">Notas generales de campaña</label>
          <textarea class="textarea" id="camp-notes" placeholder="Reglas de la casa, tono de la aventura, recordatorios...">${escapeHtml(existing?.notes || '')}</textarea>
        </div>
      </form>
    `,
    footerHtml: `
      <button class="btn btn-secondary" type="button" data-close-modal>Cancelar</button>
      <button class="btn btn-primary" type="submit" form="campaign-form">${isEdit ? 'Guardar cambios' : 'Crear partida'}</button>
    `,
    onMount: (modalEl) => {
      modalEl.querySelector('#campaign-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const name = modalEl.querySelector('#camp-name').value.trim();
        if (!name) return;
        const dmName = modalEl.querySelector('#camp-dm').value.trim();
        const setting = modalEl.querySelector('#camp-setting').value.trim();
        const subtitle = modalEl.querySelector('#camp-subtitle').value.trim();
        const notes = modalEl.querySelector('#camp-notes').value.trim();

        if (isEdit) {
          store.mutate(s => {
            const target = s.campaigns.find(c => c.id === existing.id);
            if (target) {
              target.name = name;
              target.dmName = dmName;
              target.setting = setting;
              target.subtitle = subtitle;
              target.notes = notes;
              target.updatedAt = new Date().toISOString();
            }
          });
          showToast('Partida actualizada.');
        } else {
          const now = new Date().toISOString();
          const newCamp = {
            id: uid('camp'),
            name,
            dmName,
            setting,
            subtitle,
            notes,
            adventureId: null,
            dmProgress: null,
            createdAt: now,
            updatedAt: now,
            characters: [],
            sessions: [],
            quests: [],
            npcs: [],
            combat: { round: 1, activeIndex: 0, combatants: [] }
          };
          store.mutate(s => {
            s.campaigns.push(newCamp);
            s.activeCampaignId = newCamp.id;
          });
          showToast(`Partida "${name}" creada.`);
          navigate('party');
        }
        closeModal();
      });
    }
  });
}
