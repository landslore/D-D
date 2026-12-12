/**
 * Almacén de estado con persistencia automática en localStorage
 * y sincronización/exportación JSON contra ./data/state.json del repositorio.
 */
import { uid } from './utils.js';

const STORAGE_KEY = 'dd2024_chronicle_state_v1';
const META_KEY = 'dd2024_chronicle_meta_v1';
const REPO_DATA_URL = './data/state.json';

function createEmptyState() {
  const now = new Date().toISOString();
  const campId = uid('camp');
  return {
    schemaVersion: 1,
    consolidatedAt: now,
    updatedAt: now,
    activeCampaignId: campId,
    campaigns: [
      {
        id: campId,
        name: 'Nueva Aventura Familiar',
        subtitle: 'Campaña D&D 5e (2024)',
        dmName: 'Máster',
        setting: '',
        notes: '',
        createdAt: now,
        updatedAt: now,
        characters: [],
        sessions: [],
        quests: [],
        npcs: [],
        combat: { round: 1, activeIndex: 0, combatants: [] }
      }
    ]
  };
}

function normalizeCampaign(c) {
  return {
    id: c.id || uid('camp'),
    name: c.name || 'Campaña sin título',
    subtitle: c.subtitle || '',
    dmName: c.dmName || 'Máster',
    setting: c.setting || '',
    notes: c.notes || '',
    adventureId: c.adventureId || null,
    dmProgress: c.dmProgress || null,
    createdAt: c.createdAt || new Date().toISOString(),
    updatedAt: c.updatedAt || new Date().toISOString(),
    characters: Array.isArray(c.characters) ? c.characters : [],
    sessions: Array.isArray(c.sessions) ? c.sessions : [],
    quests: Array.isArray(c.quests) ? c.quests : [],
    npcs: Array.isArray(c.npcs) ? c.npcs : [],
    activeEffects: Array.isArray(c.activeEffects) ? c.activeEffects : [],
    combat: c.combat && Array.isArray(c.combat.combatants)
      ? {
          phase: c.combat.phase || (c.combat.combatants.length > 0 ? 'active' : 'setup'),
          round: Number(c.combat.round) || 1,
          activeIndex: Number(c.combat.activeIndex) || 0,
          combatants: c.combat.combatants,
          log: Array.isArray(c.combat.log) ? c.combat.log : [],
          grid: c.combat.grid && c.combat.grid.cols
            ? {
                cols: Number(c.combat.grid.cols) || 12,
                rows: Number(c.combat.grid.rows) || 8,
                theme: c.combat.grid.theme || 'dungeon',
                title: c.combat.grid.title || '',
                sourceSceneId: c.combat.grid.sourceSceneId || null,
                cells: c.combat.grid.cells && typeof c.combat.grid.cells === 'object' ? c.combat.grid.cells : {},
                heroSpawns: Array.isArray(c.combat.grid.heroSpawns) ? c.combat.grid.heroSpawns : [],
                foeSpawns: Array.isArray(c.combat.grid.foeSpawns) ? c.combat.grid.foeSpawns : []
              }
            : { cols: 12, rows: 8, theme: 'dungeon', title: '', sourceSceneId: null, cells: {}, heroSpawns: [], foeSpawns: [] },
          pendingConcentration: c.combat.pendingConcentration || null
        }
      : {
          phase: 'setup',
          round: 1,
          activeIndex: 0,
          combatants: [],
          log: [],
          grid: { cols: 12, rows: 8, theme: 'dungeon', title: '', sourceSceneId: null, cells: {}, heroSpawns: [], foeSpawns: [] },
          pendingConcentration: null
        }
  };
}

function normalizeState(raw) {
  if (!raw || typeof raw !== 'object' || !Array.isArray(raw.campaigns) || raw.campaigns.length === 0) {
    return createEmptyState();
  }
  const campaigns = raw.campaigns.map(normalizeCampaign);
  const hasActive = campaigns.some(c => c.id === raw.activeCampaignId);
  return {
    schemaVersion: 1,
    consolidatedAt: raw.consolidatedAt || raw.updatedAt || new Date().toISOString(),
    updatedAt: raw.updatedAt || new Date().toISOString(),
    activeCampaignId: hasActive ? raw.activeCampaignId : campaigns[0].id,
    campaigns
  };
}

class ChronicleStore {
  constructor() {
    this.state = null;
    this.meta = {
      baseConsolidatedAt: null,
      hasUnsavedExport: false,
      lastSavedAt: null,
      lastExportedAt: null
    };
    this.repoState = null;
    this.repoUpdateAvailable = false;
    this.listeners = new Set();
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  notify() {
    this.listeners.forEach(fn => fn(this.state, this.meta));
  }

  loadLocal() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      const savedMeta = localStorage.getItem(META_KEY);
      if (savedMeta) {
        this.meta = { ...this.meta, ...JSON.parse(savedMeta) };
      }
      if (saved) {
        this.state = normalizeState(JSON.parse(saved));
        return true;
      }
    } catch (err) {
      console.warn('No se pudo leer localStorage:', err);
    }
    return false;
  }

  saveLocal({ markDirty = true } = {}) {
    const now = new Date().toISOString();
    this.state.updatedAt = now;
    this.meta.lastSavedAt = now;
    if (markDirty) {
      this.meta.hasUnsavedExport = true;
    }
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
      localStorage.setItem(META_KEY, JSON.stringify(this.meta));
    } catch (err) {
      console.error('Error guardando en localStorage:', err);
    }
    this.notify();
  }

  async init() {
    const hadLocal = this.loadLocal();
    let repoLoaded = null;

    try {
      const res = await fetch(`${REPO_DATA_URL}?v=${Date.now()}`, { cache: 'no-store' });
      if (res.ok) {
        const json = await res.json();
        repoLoaded = normalizeState(json);
        this.repoState = repoLoaded;
      }
    } catch (err) {
      console.info('No se pudo consultar data/state.json remoto:', err.message);
    }

    if (!hadLocal) {
      if (repoLoaded) {
        this.state = structuredClone(repoLoaded);
        this.meta.baseConsolidatedAt = repoLoaded.consolidatedAt;
        this.meta.hasUnsavedExport = false;
      } else {
        this.state = createEmptyState();
        this.meta.baseConsolidatedAt = this.state.consolidatedAt;
        this.meta.hasUnsavedExport = false;
      }
      this.saveLocal({ markDirty: false });
      return { source: repoLoaded ? 'repo' : 'fresh', autoUpdated: false };
    }

    // Tenía estado local: comprobar si el repositorio tiene una consolidación más reciente
    if (repoLoaded) {
      const repoTime = Date.parse(repoLoaded.consolidatedAt || '') || 0;
      const baseTime = Date.parse(this.meta.baseConsolidatedAt || this.state.consolidatedAt || '') || 0;

      if (repoTime > baseTime) {
        if (!this.meta.hasUnsavedExport) {
          // Sin cambios locales sin exportar -> actualizar automáticamente desde el repo
          this.state = structuredClone(repoLoaded);
          this.meta.baseConsolidatedAt = repoLoaded.consolidatedAt;
          this.meta.hasUnsavedExport = false;
          this.repoUpdateAvailable = false;
          this.saveLocal({ markDirty: false });
          return { source: 'repo', autoUpdated: true };
        } else {
          // Hay cambios locales sin exportar -> avisar sin sobrescribir
          this.repoUpdateAvailable = true;
        }
      }
    }

    this.notify();
    return { source: 'local', autoUpdated: false };
  }

  applyRepoState() {
    if (!this.repoState) return false;
    this.state = structuredClone(this.repoState);
    this.meta.baseConsolidatedAt = this.repoState.consolidatedAt;
    this.meta.hasUnsavedExport = false;
    this.repoUpdateAvailable = false;
    this.saveLocal({ markDirty: false });
    return true;
  }

  getActiveCampaign() {
    if (!this.state) return null;
    return this.state.campaigns.find(c => c.id === this.state.activeCampaignId) || this.state.campaigns[0] || null;
  }

  setActiveCampaign(campaignId) {
    if (this.state.campaigns.some(c => c.id === campaignId)) {
      this.state.activeCampaignId = campaignId;
      // Cambiar de campaña vista no necesariamente requiere marcar cambios si no se modificó contenido,
      // pero sí lo persistimos para que F5 recuerde la campaña abierta.
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
      } catch { /* ignore */ }
      this.notify();
    }
  }

  mutate(fn) {
    fn(this.state);
    const active = this.getActiveCampaign();
    if (active) active.updatedAt = new Date().toISOString();
    this.saveLocal({ markDirty: true });
  }

  mutateActiveCampaign(fn) {
    const camp = this.getActiveCampaign();
    if (!camp) return;
    fn(camp);
    camp.updatedAt = new Date().toISOString();
    this.saveLocal({ markDirty: true });
  }

  exportPayload() {
    const now = new Date().toISOString();
    const payload = {
      schemaVersion: 1,
      consolidatedAt: now,
      updatedAt: now,
      exportedAt: now,
      activeCampaignId: this.state.activeCampaignId,
      campaigns: this.state.campaigns
    };
    this.meta.hasUnsavedExport = false;
    this.meta.lastExportedAt = now;
    try {
      localStorage.setItem(META_KEY, JSON.stringify(this.meta));
    } catch { /* ignore */ }
    this.notify();
    return JSON.stringify(payload, null, 2);
  }

  importPayload(jsonText) {
    const parsed = JSON.parse(jsonText);
    if (!parsed || !Array.isArray(parsed.campaigns) || parsed.campaigns.length === 0) {
      throw new Error('El archivo JSON no contiene ninguna campaña válida.');
    }
    const normalized = normalizeState(parsed);
    this.state = normalized;
    this.meta.baseConsolidatedAt = normalized.consolidatedAt;
    this.meta.hasUnsavedExport = true;
    this.repoUpdateAvailable = false;
    this.saveLocal({ markDirty: true });
    return normalized;
  }
}

export const store = new ChronicleStore();
