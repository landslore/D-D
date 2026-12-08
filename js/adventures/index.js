/**
 * Catálogo de Aventuras Completas y Guías del Máster (D&D 5e 2024)
 */
import { DRAGON_HEIST_ADVENTURE } from './dragonHeist.js';
import { TUMBA_PIEDRA_ADVENTURE } from './tumbaPiedra.js';
import { TORRE_LECHUZA_ADVENTURE } from './torreLechuza.js';
import { CUEVA_CRISTALES_ADVENTURE } from './cuevaCristales.js';
import { uid } from '../utils.js';

export const ADVENTURES_CATALOG = [
  DRAGON_HEIST_ADVENTURE,
  TUMBA_PIEDRA_ADVENTURE,
  TORRE_LECHUZA_ADVENTURE,
  CUEVA_CRISTALES_ADVENTURE
];

export const ADVENTURE_MAP = Object.fromEntries(ADVENTURES_CATALOG.map(a => [a.id, a]));

export function getAllScenes(adventure) {
  if (!adventure || !Array.isArray(adventure.chapters)) return [];
  const list = [];
  adventure.chapters.forEach(ch => {
    (ch.scenes || []).forEach(sc => {
      list.push({ ...sc, chapterId: ch.id, chapterTitle: ch.title });
    });
  });
  return list;
}

/**
 * Crea una nueva campaña completa a partir de una aventura del catálogo,
 * opcionalmente copiando los personajes de otra campaña existente.
 */
export function buildCampaignFromAdventure(adventureId, { dmName = 'Máster', customName = '', copyCharacters = [] } = {}) {
  const adv = ADVENTURE_MAP[adventureId];
  if (!adv) return null;
  const now = new Date().toISOString();
  const firstScene = adv.chapters?.[0]?.scenes?.[0]?.id || null;

  return {
    id: uid('camp'),
    name: customName.trim() || adv.title,
    subtitle: adv.subtitle,
    dmName: dmName || 'Máster',
    setting: adv.setting,
    notes: adv.dmNotice,
    adventureId: adv.id,
    dmProgress: {
      currentSceneId: firstScene,
      completedScenes: [],
      sceneNotes: {},
      selectedVillain: adv.id === 'dragon-heist' ? 'otono' : '',
      customScenes: []
    },
    createdAt: now,
    updatedAt: now,
    characters: structuredClone(copyCharacters || []),
    sessions: [],
    quests: structuredClone(adv.initialQuests || []).map(q => ({ ...q, id: uid('quest') })),
    npcs: structuredClone(adv.initialNpcs || []).map(n => ({ ...n, id: uid('npc') })),
    combat: { round: 1, activeIndex: 0, combatants: [] }
  };
}
