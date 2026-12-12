/**
 * Utilidades de cálculo D&D 5e (2024) y helpers de interfaz.
 */
import {
  CLASS_MAP,
  SPECIES_MAP,
  SKILL_MAP,
  FULL_CASTER_SLOTS,
  HALF_CASTER_SLOTS,
  PACT_SLOTS
} from './rules2024.js';

export function escapeHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function uid(prefix = 'id') {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${Date.now().toString(36)}-${rand}`;
}

export function abilityMod(score) {
  const n = Number(score);
  if (Number.isNaN(n)) return 0;
  return Math.floor((n - 10) / 2);
}

export function formatMod(mod) {
  const n = Number(mod) || 0;
  return n >= 0 ? `+${n}` : `${n}`;
}

export function profBonus(level) {
  const lv = Math.max(1, Math.min(20, Number(level) || 1));
  return Math.ceil(lv / 4) + 1;
}

export function getSkillMod(char, skillKey) {
  const skill = SKILL_MAP[skillKey];
  if (!skill) return 0;
  const base = abilityMod(char.abilities?.[skill.ability] ?? 10);
  const pb = profBonus(char.level);
  const levelProf = char.skills?.[skillKey] || 0; // 0 = nada, 1 = competente, 2 = pericia
  return base + pb * levelProf;
}

export function getSaveMod(char, abilityKey) {
  const base = abilityMod(char.abilities?.[abilityKey] ?? 10);
  const pb = profBonus(char.level);
  const isProf = Boolean(char.savingThrows?.[abilityKey]);
  return base + (isProf ? pb : 0);
}

export function hasOriginFeat(char, featId) {
  return Array.isArray(char.originFeats) && char.originFeats.includes(featId);
}

export function calcInitiative(char) {
  const dexMod = abilityMod(char.abilities?.dex ?? 10);
  const alertBonus = hasOriginFeat(char, 'alerta') ? profBonus(char.level) : 0;
  const extra = Number(char.initiativeBonus) || 0;
  return dexMod + alertBonus + extra;
}

export function calcPassivePerception(char) {
  return 10 + getSkillMod(char, 'perception');
}

export function calcSuggestedMaxHp(classId, speciesId, originFeats, level, conScore) {
  const cls = CLASS_MAP[classId];
  const hitDie = cls ? cls.hitDie : 8;
  const lv = Math.max(1, Math.min(20, Number(level) || 1));
  const conMod = abilityMod(conScore);

  const lvl1 = Math.max(1, hitDie + conMod);
  const avgPerLevel = Math.max(1, Math.floor(hitDie / 2) + 1 + conMod);
  let total = lvl1 + (lv - 1) * avgPerLevel;

  if (speciesId === 'enano') total += lv; // Fortaleza Enana (+1/nivel)
  if (Array.isArray(originFeats) && originFeats.includes('duro')) total += lv * 2; // Dote Duro (+2/nivel)

  return Math.max(1, total);
}

export function buildSpellSlotsForClass(classId, level, existingSlots = null) {
  const cls = CLASS_MAP[classId];
  const lv = Math.max(1, Math.min(20, Number(level) || 1));
  if (!cls || cls.casterType === 'none') return {};

  const slots = {};
  if (cls.casterType === 'pact') {
    const p = PACT_SLOTS[lv];
    if (p) {
      const prevUsed = existingSlots?.[p.slotLevel]?.used || 0;
      slots[p.slotLevel] = {
        max: p.count,
        used: Math.min(prevUsed, p.count),
        isPact: true
      };
    }
    return slots;
  }

  const table = cls.casterType === 'full' ? FULL_CASTER_SLOTS : HALF_CASTER_SLOTS;
  const row = table[lv] || [];
  row.forEach((max, idx) => {
    const slotLv = idx + 1;
    const prevUsed = existingSlots?.[slotLv]?.used || 0;
    slots[slotLv] = {
      max,
      used: Math.min(prevUsed, max)
    };
  });
  return slots;
}

export function calcSpellStats(char) {
  const cls = CLASS_MAP[char.classId];
  const spellAbility = char.spellAbility || cls?.spellAbility || null;
  if (!spellAbility) return null;
  const mod = abilityMod(char.abilities?.[spellAbility] ?? 10);
  const pb = profBonus(char.level);
  return {
    ability: spellAbility,
    dc: 8 + pb + mod,
    attackBonus: pb + mod
  };
}

export function calcAttackBonus(char, attack) {
  const mod = abilityMod(char.abilities?.[attack.ability || 'str'] ?? 10);
  const pb = attack.proficient === false ? 0 : profBonus(char.level);
  const extra = Number(attack.bonus) || 0;
  return mod + pb + extra;
}

export function getSpeed(char) {
  const base = Number(char.speed) || SPECIES_MAP[char.speciesId]?.speed || 30;
  // Penalización de Cansancio 2024: -5 pies por nivel
  const conds = char.conditions || [];
  let exhaust = 0;
  if (conds.includes('cansancio_3')) exhaust = 3;
  else if (conds.includes('cansancio_2')) exhaust = 2;
  else if (conds.includes('cansancio_1')) exhaust = 1;
  return Math.max(0, base - exhaust * 5);
}

export function getInitials(name) {
  const clean = (name || '?').trim();
  const parts = clean
    .split(/\s+/)
    .map(w => w.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, ''))
    .filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

export function formatDateShort(isoOrDate) {
  if (!isoOrDate) return '';
  try {
    const d = new Date(isoOrDate);
    if (Number.isNaN(d.getTime())) return String(isoOrDate);
    return new Intl.DateTimeFormat('es-ES', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    }).format(d);
  } catch {
    return String(isoOrDate);
  }
}

export function formatDateTime(iso) {
  if (!iso) return '—';
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return String(iso);
    return new Intl.DateTimeFormat('es-ES', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit'
    }).format(d);
  } catch {
    return String(iso);
  }
}

export function todayISO() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function hpHealthClass(current, max) {
  if (!max || max <= 0) return '';
  const ratio = current / max;
  if (ratio <= 0.25) return 'is-low';
  if (ratio <= 0.55) return 'is-mid';
  return '';
}

/**
 * Formatea una duración en rondas de 6 segundos a texto claro para la mesa.
 */
export function formatDurationRounds(rounds) {
  const r = Math.max(0, Math.round(Number(rounds) || 0));
  if (r <= 0) return 'Expirado';
  if (r === 1) return '1 ronda (6 s)';
  if (r < 10) return `${r} rondas (${r * 6} s)`;
  const totalSec = r * 6;
  const totalMin = Math.floor(totalSec / 60);
  const remSec = totalSec % 60;
  if (totalMin < 60) {
    if (r <= 20) return `${r} rondas (${totalMin}m${remSec ? ` ${remSec}s` : ''})`;
    return `${totalMin} min${remSec ? ` ${remSec}s` : ''} (${r} r)`;
  }
  const hours = Math.floor(totalMin / 60);
  const mins = totalMin % 60;
  return mins > 0 ? `${hours} h ${mins} min` : `${hours} h`;
}

/**
 * CD de Salvación de Constitución para mantener la Concentración (Reglas D&D 2024: máx. 30).
 */
export function calcConcentrationDC(damage) {
  const dmg = Math.max(0, Number(damage) || 0);
  return Math.min(30, Math.max(10, Math.floor(dmg / 2)));
}

/**
 * Registra un conjuro o efecto con duración en la campaña (reemplazando cualquier efecto de concentración anterior del mismo lanzador).
 */
export function addActiveEffectToCampaign(camp, {
  name,
  casterId = null,
  casterName = '',
  targetName = '',
  remainingRounds = 10,
  totalRounds = 10,
  concentration = false,
  note = ''
}) {
  if (!camp || remainingRounds <= 0) return [];
  camp.activeEffects = Array.isArray(camp.activeEffects) ? camp.activeEffects : [];
  const ended = [];

  if (concentration && casterId) {
    const prevConc = camp.activeEffects.filter(e => e.casterId === casterId && e.concentration);
    prevConc.forEach(e => ended.push(e.name));
    camp.activeEffects = camp.activeEffects.filter(e => !(e.casterId === casterId && e.concentration));
  }

  // Evitar duplicar exactamente el mismo efecto no-concentración del mismo lanzador (ej. relanzar Armadura de Mago renueva duración)
  camp.activeEffects = camp.activeEffects.filter(e => !(e.casterId === casterId && e.name === name && !concentration));

  camp.activeEffects.push({
    id: uid('eff'),
    name,
    casterId,
    casterName,
    targetName,
    remainingRounds,
    totalRounds: totalRounds || remainingRounds,
    concentration: Boolean(concentration),
    note
  });

  return ended;
}

/**
 * Avanza el tiempo en la campaña en N rondas (1 ronda = 6 s) y devuelve los nombres de los efectos que expiraron.
 */
export function advanceCampaignEffects(camp, roundsDelta) {
  if (!camp || !Array.isArray(camp.activeEffects) || roundsDelta <= 0) return [];
  const expired = [];
  const kept = [];

  camp.activeEffects.forEach(eff => {
    const next = (Number(eff.remainingRounds) || 0) - roundsDelta;
    if (next <= 0) {
      expired.push(eff);
      // Si era concentración, limpiar estado en el héroe y combatiente
      if (eff.concentration && eff.casterId) {
        const hero = (camp.characters || []).find(h => h.id === eff.casterId);
        if (hero && hero.concentratingSpell === eff.name) {
          hero.concentratingSpell = null;
          hero.conditions = (hero.conditions || []).filter(c => c !== 'concentrando');
        }
        const cmb = (camp.combat?.combatants || []).find(x => x.characterId === eff.casterId);
        if (cmb) {
          cmb.conditions = (cmb.conditions || []).filter(c => c !== 'concentrando');
        }
      }
    } else {
      eff.remainingRounds = next;
      kept.push(eff);
    }
  });

  camp.activeEffects = kept;
  return expired;
}

/**
 * Elimina la concentración activa de un héroe (y borra su efecto de activeEffects).
 */
export function dropHeroConcentration(camp, heroId) {
  if (!camp || !heroId) return null;
  const hero = (camp.characters || []).find(h => h.id === heroId);
  const droppedName = hero?.concentratingSpell || null;
  if (hero) {
    hero.concentratingSpell = null;
    hero.conditions = (hero.conditions || []).filter(c => c !== 'concentrando');
  }
  const cmb = (camp.combat?.combatants || []).find(x => x.characterId === heroId);
  if (cmb) {
    cmb.conditions = (cmb.conditions || []).filter(c => c !== 'concentrando');
  }
  if (Array.isArray(camp.activeEffects)) {
    camp.activeEffects = camp.activeEffects.filter(e => !(e.casterId === heroId && e.concentration));
  }
  return droppedName;
}

