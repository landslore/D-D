/**
 * Crónicas de Mesa — D&D 5e (2024)
 * Controlador principal: navegación, sincronización, exportación JSON, modales y tema.
 */
import { store } from './store.js';
import { escapeHtml, formatDateTime, todayISO } from './utils.js';
import { renderPartyView } from './views/party.js';
import { renderDmGuideView } from './views/dmguide.js';
import { renderGeneratorView } from './views/generator.js';
import { renderCombatView } from './views/combat.js';
import { renderJournalView } from './views/journal.js';
import { renderCampaignsView } from './views/campaigns.js';
import { renderReferenceView } from './views/reference.js';

const THEME_KEY = 'dd2024_theme';
let currentRoute = 'party';
let modalCleanup = null;

const ROUTES = [
  { id: 'party', label: 'Grupo y Mesa' },
  { id: 'dmguide', label: 'Guía del Máster' },
  { id: 'combat', label: 'Combate' },
  { id: 'journal', label: 'Diario y Misiones' },
  { id: 'generator', label: 'Crear Personaje' },
  { id: 'campaigns', label: 'Partidas' },
  { id: 'reference', label: 'Reglas 2024' }
];

/* ==========================================================================
   Notificaciones (Toast) y Modales
   ========================================================================== */

export function showToast(message) {
  const container = document.getElementById('toast-container');
  if (!container) return;
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = message;
  container.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transition = 'opacity 0.25s ease';
    setTimeout(() => el.remove(), 260);
  }, 3200);
}

export function closeModal() {
  const root = document.getElementById('modal-root');
  if (root) root.innerHTML = '';
  if (modalCleanup) {
    modalCleanup();
    modalCleanup = null;
  }
}

export function openModal({ title, bodyHtml, footerHtml = '', size = '', onMount }) {
  closeModal();
  const root = document.getElementById('modal-root');
  if (!root) return;

  root.innerHTML = `
    <div class="modal-backdrop" id="modal-backdrop">
      <div class="modal-panel ${size}" role="dialog" aria-modal="true" aria-label="${escapeHtml(title)}">
        <div class="modal-header">
          <h2>${escapeHtml(title)}</h2>
          <button class="btn btn-ghost btn-icon" data-close-modal aria-label="Cerrar">✕</button>
        </div>
        <div class="modal-body">${bodyHtml}</div>
        ${footerHtml ? `<div class="modal-footer">${footerHtml}</div>` : ''}
      </div>
    </div>
  `;

  const backdrop = root.querySelector('#modal-backdrop');
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) closeModal();
  });

  root.querySelectorAll('[data-close-modal]').forEach(btn => {
    btn.addEventListener('click', closeModal);
  });

  const onKeyDown = (e) => {
    if (e.key === 'Escape') closeModal();
  };
  window.addEventListener('keydown', onKeyDown);
  modalCleanup = () => window.removeEventListener('keydown', onKeyDown);

  if (onMount) onMount(root.querySelector('.modal-panel'));
}

/* ==========================================================================
   Tema (Pergamino Día / Luz de Vela Noche)
   ========================================================================== */

function initTheme() {
  const saved = localStorage.getItem(THEME_KEY);
  if (saved === 'dark') {
    document.documentElement.setAttribute('data-theme', 'dark');
  }
  updateThemeButton();
}

function toggleTheme() {
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  if (isDark) {
    document.documentElement.removeAttribute('data-theme');
    localStorage.setItem(THEME_KEY, 'light');
  } else {
    document.documentElement.setAttribute('data-theme', 'dark');
    localStorage.setItem(THEME_KEY, 'dark');
  }
  updateThemeButton();
}

function updateThemeButton() {
  const btn = document.getElementById('btn-theme-toggle');
  if (!btn) return;
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  btn.textContent = isDark ? '☀' : '☾';
  btn.title = isDark ? 'Cambiar a modo pergamino claro' : 'Cambiar a modo luz de vela (oscuro)';
}

/* ==========================================================================
   Modal de Exportar / Importar / Sincronizar JSON
   ========================================================================== */

function openSyncModal() {
  const meta = store.meta;
  const repoDate = store.repoState?.consolidatedAt ? formatDateTime(store.repoState.consolidatedAt) : 'No disponible';
  const localSave = formatDateTime(meta.lastSavedAt);
  const lastExport = formatDateTime(meta.lastExportedAt);

  openModal({
    title: 'Guardar, Exportar e Importar Partidas (JSON)',
    size: 'modal-md',
    bodyHtml: `
      <div class="card-subtle mb-2">
        <div class="flex-between mb-1">
          <strong>Estado del navegador</strong>
          <span class="tag ${meta.hasUnsavedExport ? 'tag-gold' : 'tag-hero'}">
            ${meta.hasUnsavedExport ? 'Hay cambios sin exportar' : 'Sin cambios pendientes'}
          </span>
        </div>
        <p class="small muted">Todos los cambios se guardan automáticamente en este navegador al instante (puedes pulsar F5 con tranquilidad).</p>
        <p class="small muted mt-1">
          Último guardado local: <strong>${localSave}</strong> · Última exportación: <strong>${lastExport}</strong> · Consolidado en repositorio: <strong>${repoDate}</strong>
        </p>
      </div>

      <div class="card-subtle mb-2">
        <h3 class="mb-1">1. Exportar al terminar la sesión</h3>
        <p class="small muted mb-2">Descarga el archivo JSON o cópialo para enviármelo y consolidarlo en <code>data/state.json</code> del repositorio. Así tendrás la partida actualizada en cualquier navegador.</p>
        <div class="flex-row">
          <button class="btn btn-primary" id="btn-do-export-file">⬇ Descargar JSON de partidas</button>
          <button class="btn btn-secondary" id="btn-do-copy-json">📋 Copiar JSON al portapapeles</button>
        </div>
      </div>

      <div class="card-subtle mb-2">
        <h3 class="mb-1">2. Importar JSON manualmente</h3>
        <p class="small muted mb-2">Carga una copia de seguridad <code>.json</code> descargada desde otro dispositivo o pega el JSON directamente.</p>
        <div class="flex-row mb-1">
          <input type="file" id="input-import-file" accept=".json,application/json" style="font-size:0.84rem;">
        </div>
        <details class="mt-1">
          <summary class="small" style="cursor:pointer;font-weight:600;">O pegar JSON manualmente</summary>
          <textarea class="textarea mt-1" id="textarea-import-json" rows="4" placeholder='{"schemaVersion": 1, "campaigns": [...]}'></textarea>
          <button class="btn btn-secondary btn-sm mt-1" id="btn-do-import-text">Cargar JSON pegado</button>
        </details>
      </div>

      ${store.repoState ? `
        <div class="card-subtle">
          <h3 class="mb-1">3. Sincronizar con el repositorio</h3>
          <p class="small muted mb-2">Recarga la última versión consolidada en GitHub (<code>data/state.json</code>). Esto sustituirá los cambios locales de este navegador.</p>
          <button class="btn btn-danger btn-sm" id="btn-reload-repo">↻ Cargar versión del repositorio</button>
        </div>
      ` : ''}
    `,
    footerHtml: `<button class="btn btn-secondary" data-close-modal>Cerrar</button>`,
    onMount: (modalEl) => {
      modalEl.querySelector('#btn-do-export-file')?.addEventListener('click', () => {
        const json = store.exportPayload();
        const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `dd-cronicas-${todayISO()}.json`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
        showToast('Archivo JSON descargado. ¡Listo para consolidar!');
        closeModal();
      });

      modalEl.querySelector('#btn-do-copy-json')?.addEventListener('click', async () => {
        const json = store.exportPayload();
        try {
          await navigator.clipboard.writeText(json);
          showToast('JSON copiado al portapapeles.');
        } catch {
          showToast('No se pudo copiar automáticamente; usa el botón Descargar.');
        }
      });

      modalEl.querySelector('#input-import-file')?.addEventListener('change', async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        try {
          const text = await file.text();
          const parsed = JSON.parse(text);
          const count = parsed.campaigns?.length || 0;
          if (!confirm(`Se importarán ${count} partida(s) y sustituirán el estado actual de este navegador. ¿Continuar?`)) return;
          store.importPayload(text);
          showToast(`Importadas ${count} partida(s) correctamente.`);
          closeModal();
        } catch (err) {
          alert(`Error al importar JSON: ${err.message}`);
        }
      });

      modalEl.querySelector('#btn-do-import-text')?.addEventListener('click', () => {
        const text = modalEl.querySelector('#textarea-import-json')?.value.trim();
        if (!text) return;
        try {
          const parsed = JSON.parse(text);
          const count = parsed.campaigns?.length || 0;
          if (!confirm(`Se importarán ${count} partida(s). ¿Continuar?`)) return;
          store.importPayload(text);
          showToast(`Importadas ${count} partida(s) correctamente.`);
          closeModal();
        } catch (err) {
          alert(`JSON inválido: ${err.message}`);
        }
      });

      modalEl.querySelector('#btn-reload-repo')?.addEventListener('click', () => {
        if (!confirm('¿Descartar los cambios locales de este navegador y cargar la última versión consolidada del repositorio?')) return;
        store.applyRepoState();
        showToast('Datos restaurados desde el repositorio.');
        closeModal();
      });
    }
  });
}

/* ==========================================================================
   Renderizado Principal
   ========================================================================== */

function navigate(routeId) {
  if (!ROUTES.some(r => r.id === routeId)) routeId = 'party';
  currentRoute = routeId;
  window.location.hash = routeId;
  renderApp();
  window.scrollTo({ top: 0, behavior: 'instant' });
}

function renderHeader() {
  const state = store.state;
  const meta = store.meta;
  const camp = store.getActiveCampaign();

  // Selector de campañas en cabecera
  const select = document.getElementById('header-campaign-select');
  if (select && state) {
    select.innerHTML = state.campaigns.map(c => `
      <option value="${c.id}" ${c.id === state.activeCampaignId ? 'selected' : ''}>${escapeHtml(c.name)}</option>
    `).join('');
  }

  // Indicador de estado de guardado / exportación
  const syncBtn = document.getElementById('btn-sync-status');
  if (syncBtn) {
    syncBtn.classList.toggle('is-dirty', Boolean(meta.hasUnsavedExport));
    syncBtn.innerHTML = `
      <span class="sync-dot"></span>
      <span>${meta.hasUnsavedExport ? 'Cambios sin exportar' : 'Guardado y al día'}</span>
    `;
  }

  // Barra de pestañas
  const navBar = document.getElementById('app-nav');
  if (navBar && camp) {
    const badges = {
      party: camp.characters?.length || 0,
      combat: camp.combat?.combatants?.length || 0,
      journal: camp.sessions?.length || 0,
      campaigns: state.campaigns?.length || 0
    };

    navBar.innerHTML = ROUTES.map(r => `
      <button class="nav-tab ${currentRoute === r.id ? 'active' : ''}" data-route="${r.id}">
        <span>${r.label}</span>
        ${badges[r.id] !== undefined ? `<span class="nav-badge">${badges[r.id]}</span>` : ''}
      </button>
    `).join('');

    navBar.querySelectorAll('[data-route]').forEach(btn => {
      btn.addEventListener('click', () => navigate(btn.dataset.route));
    });
  }
}

function renderRepoBanner() {
  const bannerRoot = document.getElementById('repo-banner-root');
  if (!bannerRoot) return;
  if (!store.repoUpdateAvailable) {
    bannerRoot.innerHTML = '';
    return;
  }

  bannerRoot.innerHTML = `
    <div class="repo-update-banner">
      <p>
        <strong>Hay una versión más reciente en el repositorio</strong> (consolidada el ${formatDateTime(store.repoState?.consolidatedAt)}), pero este navegador tiene cambios locales sin exportar.
      </p>
      <div class="flex-row">
        <button class="btn btn-secondary btn-sm" id="btn-banner-export">Exportar copia local primero</button>
        <button class="btn btn-primary btn-sm" id="btn-banner-apply">Cargar versión del repositorio</button>
      </div>
    </div>
  `;

  bannerRoot.querySelector('#btn-banner-export')?.addEventListener('click', openSyncModal);
  bannerRoot.querySelector('#btn-banner-apply')?.addEventListener('click', () => {
    if (!confirm('¿Sustituir los cambios locales por la versión más reciente del repositorio?')) return;
    store.applyRepoState();
    showToast('Partida actualizada desde el repositorio.');
  });
}

function renderApp() {
  if (!store.state) return;
  renderHeader();
  renderRepoBanner();

  const mainEl = document.getElementById('app-view');
  if (!mainEl) return;

  const ctx = { openModal, closeModal, showToast, navigate };

  switch (currentRoute) {
    case 'party':
      renderPartyView(mainEl, ctx);
      break;
    case 'dmguide':
      renderDmGuideView(mainEl, ctx);
      break;
    case 'generator':
      renderGeneratorView(mainEl, ctx);
      break;
    case 'combat':
      renderCombatView(mainEl, ctx);
      break;
    case 'journal':
      renderJournalView(mainEl, ctx);
      break;
    case 'campaigns':
      renderCampaignsView(mainEl, ctx);
      break;
    case 'reference':
      renderReferenceView(mainEl, ctx);
      break;
    default:
      renderPartyView(mainEl, ctx);
  }
}

/* ==========================================================================
   Inicialización
   ========================================================================== */

async function bootstrap() {
  initTheme();

  const initialHash = window.location.hash.replace('#', '');
  if (ROUTES.some(r => r.id === initialHash)) {
    currentRoute = initialHash;
  }

  // Botones fijos de cabecera
  document.getElementById('header-campaign-select')?.addEventListener('change', (e) => {
    store.setActiveCampaign(e.target.value);
    showToast('Partida cambiada.');
  });

  document.getElementById('btn-sync-status')?.addEventListener('click', openSyncModal);
  document.getElementById('btn-export-top')?.addEventListener('click', openSyncModal);
  document.getElementById('btn-theme-toggle')?.addEventListener('click', toggleTheme);

  window.addEventListener('hashchange', () => {
    const h = window.location.hash.replace('#', '');
    if (ROUTES.some(r => r.id === h) && h !== currentRoute) {
      currentRoute = h;
      renderApp();
    }
  });

  store.subscribe(() => {
    renderApp();
  });

  const info = await store.init();
  renderApp();

  if (info.autoUpdated) {
    showToast('Partida actualizada automáticamente desde el repositorio.');
  }
}

bootstrap();
