/**
 * Catálogo de Ambientaciones, Elementos de Escenario y Mapas Precargados
 * para el Tablero Táctico de Combate D&D 5e (2024).
 */

export const MAP_THEMES = [
  { id: 'dungeon', label: 'Mazmorra / Cripta', icon: '🏰', desc: 'Losas de piedra antigua, pasillos y salas subterráneas.' },
  { id: 'tavern', label: 'Posada / Taberna', icon: '🍺', desc: 'Suelo de madera cálida, mesas, barriles y salón común.' },
  { id: 'forest', label: 'Bosque / Claro', icon: '🌲', desc: 'Hierba musgosa, senderos, árboles, rocas y maleza.' },
  { id: 'sewer', label: 'Cloacas / Subterráneo', icon: '🌊', desc: 'Piedra húmeda, pasarelas y canales de agua.' },
  { id: 'street', label: 'Calle / Callejón', icon: '🏘', desc: 'Adoquines urbanos entre fachadas, carros y puertas.' },
  { id: 'cave', label: 'Cueva / Gruta', icon: '⛰', desc: 'Caverna de roca natural, desfiladeros y cristales.' },
  { id: 'tower', label: 'Torre / Taller Mágico', icon: '🔮', desc: 'Baldosas arcanas, mesas de alquimia y columnas.' },
  { id: 'manor', label: 'Mansión / Salón Noble', icon: '🕯', desc: 'Parqué elegante, alfombras, columnas y mobiliario.' }
];

export const MAP_THEME_MAP = Object.fromEntries(MAP_THEMES.map(t => [t.id, t]));

export const TERRAIN_CATEGORIES = [
  { id: 'structure', label: 'Estructura' },
  { id: 'furniture', label: 'Mobiliario' },
  { id: 'nature', label: 'Naturaleza' },
  { id: 'special', label: 'Especial' }
];

/**
 * Cada elemento define sus propiedades reales de D&D 5e (2024):
 * - blocksMove: impide entrar/pararse en la casilla
 * - difficult: cuesta movimiento adicional (terreno difícil ×2)
 * - cover: 0 = ninguna, 1 = media (+2 CA), 2 = tres cuartos (+5 CA), 3 = total (bloquea LdV)
 */
export const TERRAIN_CATALOG = [
  // Estructura
  {
    id: 'wall',
    label: 'Muro',
    category: 'structure',
    glyph: '🧱',
    blocksMove: true,
    difficult: false,
    cover: 3,
    coverReason: 'muro',
    ruleHint: 'Bloquea el paso y da Cobertura Total (corta línea de visión).'
  },
  {
    id: 'corridor',
    label: 'Pasillo',
    category: 'structure',
    glyph: '▫️',
    blocksMove: false,
    difficult: false,
    cover: 0,
    coverReason: '',
    ruleHint: 'Suelo despejado, sendero, pasarela o puente (paso libre).'
  },
  {
    id: 'door',
    label: 'Puerta cerrada',
    category: 'structure',
    glyph: '🚪',
    blocksMove: true,
    difficult: false,
    cover: 3,
    coverReason: 'puerta cerrada',
    ruleHint: 'Bloquea paso y visión. En modo Jugar, pulsa sobre ella para abrirla.'
  },
  {
    id: 'door_open',
    label: 'Puerta abierta',
    category: 'structure',
    glyph: '🔓',
    blocksMove: false,
    difficult: false,
    cover: 0,
    coverReason: '',
    ruleHint: 'Paso y visión despejados. Clic derecho en modo Jugar para cerrarla.'
  },
  {
    id: 'pillar',
    label: 'Columna',
    category: 'structure',
    glyph: '🏛',
    blocksMove: true,
    difficult: false,
    cover: 2,
    coverReason: 'columna',
    ruleHint: 'Bloquea la casilla y ofrece Cobertura 3/4 (+5 CA y +5 Salv. DES).'
  },

  // Mobiliario
  {
    id: 'table',
    label: 'Mesa / Mueble',
    category: 'furniture',
    glyph: '🪑',
    blocksMove: false,
    difficult: true,
    cover: 1,
    coverReason: 'mesa/mueble',
    ruleHint: 'Media cobertura (+2 CA). Subir o cruzarla cuenta como terreno difícil.'
  },
  {
    id: 'barrel',
    label: 'Barriles / Cajas',
    category: 'furniture',
    glyph: '🛢',
    blocksMove: false,
    difficult: true,
    cover: 1,
    coverReason: 'barriles/cajas',
    ruleHint: 'Media cobertura (+2 CA) y terreno difícil al trepar sobre ellos.'
  },
  {
    id: 'altar',
    label: 'Altar / Trono',
    category: 'furniture',
    glyph: '⛩',
    blocksMove: true,
    difficult: false,
    cover: 1,
    coverReason: 'altar',
    ruleHint: 'Bloquea la casilla y otorga Media cobertura (+2 CA) detrás.'
  },
  {
    id: 'brazier',
    label: 'Brasero / Fuego',
    category: 'furniture',
    glyph: '🔥',
    blocksMove: true,
    difficult: false,
    cover: 1,
    coverReason: 'brasero',
    ruleHint: 'Fuente de luz; bloquea la casilla y da Media cobertura (+2 CA).'
  },

  // Naturaleza
  {
    id: 'rock',
    label: 'Roca',
    category: 'nature',
    glyph: '🪨',
    blocksMove: true,
    difficult: false,
    cover: 1,
    coverReason: 'roca',
    ruleHint: 'Peñasco sólido: bloquea la casilla y da Media cobertura (+2 CA).'
  },
  {
    id: 'bush',
    label: 'Maleza',
    category: 'nature',
    glyph: '🌿',
    blocksMove: false,
    difficult: true,
    cover: 1,
    coverReason: 'maleza',
    ruleHint: 'Terreno difícil (×2 mov.) y Media cobertura (+2 CA) entre el follaje.'
  },
  {
    id: 'tree',
    label: 'Árbol',
    category: 'nature',
    glyph: '🌳',
    blocksMove: true,
    difficult: false,
    cover: 2,
    coverReason: 'árbol',
    ruleHint: 'Tronco grueso: bloquea la casilla y da Cobertura 3/4 (+5 CA).'
  },
  {
    id: 'water',
    label: 'Agua / Canal',
    category: 'nature',
    glyph: '💧',
    blocksMove: false,
    difficult: true,
    cover: 0,
    coverReason: '',
    ruleHint: 'Agua poco profunda o canal: terreno difícil (×2 mov.), sin cobertura.'
  },

  // Especial
  {
    id: 'pit',
    label: 'Pozo / Foso',
    category: 'special',
    glyph: '🕳',
    blocksMove: true,
    difficult: false,
    cover: 0,
    coverReason: '',
    ruleHint: 'Abismo o pozo: impide caminar, pero se puede disparar por encima.'
  },
  {
    id: 'crystal',
    label: 'Cristal / Estatua',
    category: 'special',
    glyph: '💎',
    blocksMove: true,
    difficult: false,
    cover: 2,
    coverReason: 'cristal/estatua',
    ruleHint: 'Bloquea la casilla y da Cobertura 3/4 (+5 CA).'
  },
  {
    id: 'trap',
    label: 'Trampa (DM)',
    category: 'special',
    glyph: '⚠️',
    blocksMove: false,
    difficult: false,
    cover: 0,
    coverReason: '',
    ruleHint: 'Marca visual para el Máster: suelo transitable con trampa oculta.'
  }
];

// Alias de compatibilidad para partidas guardadas con el formato anterior
const LEGACY_TERRAIN = {
  half: {
    id: 'half',
    label: 'Obstáculo bajo',
    category: 'nature',
    glyph: '🪨',
    blocksMove: false,
    difficult: false,
    cover: 1,
    coverReason: 'obstáculo bajo',
    ruleHint: 'Media cobertura (+2 CA).'
  },
  three_quarters: {
    id: 'three_quarters',
    label: 'Cobertura 3/4',
    category: 'structure',
    glyph: '🛡',
    blocksMove: false,
    difficult: false,
    cover: 2,
    coverReason: 'cobertura 3/4',
    ruleHint: 'Cobertura 3/4 (+5 CA).'
  },
  difficult: {
    id: 'difficult',
    label: 'Terreno difícil',
    category: 'nature',
    glyph: '🌿',
    blocksMove: false,
    difficult: true,
    cover: 0,
    coverReason: '',
    ruleHint: 'Terreno difícil (×2 mov.).'
  }
};

export const TERRAIN_MAP = {
  ...LEGACY_TERRAIN,
  ...Object.fromEntries(TERRAIN_CATALOG.map(t => [t.id, t]))
};

export function getTerrainInfo(terrainId) {
  if (!terrainId) return null;
  return TERRAIN_MAP[terrainId] || null;
}

export function isBlockingTerrain(terrainId) {
  return Boolean(getTerrainInfo(terrainId)?.blocksMove);
}

export function isDifficultTerrain(terrainId) {
  return Boolean(getTerrainInfo(terrainId)?.difficult);
}

/* ==========================================================================
   Parser de planos ASCII (12×8) -> Datos de cuadrícula + spawns sugeridos
   ========================================================================== */
const CHAR_TO_TERRAIN = {
  '#': 'wall',
  '=': 'corridor',
  'D': 'door',
  'd': 'door_open',
  'P': 'pillar',
  'T': 'table',
  'B': 'barrel',
  'A': 'altar',
  'F': 'brazier',
  'O': 'pit',
  'R': 'rock',
  'M': 'bush',
  'Y': 'tree',
  '~': 'water',
  'C': 'crystal',
  '^': 'trap'
};

export function buildGridFromBlueprint(bp) {
  const layout = bp.layout || [];
  const rows = layout.length || bp.rows || 8;
  const cols = (layout[0] ? layout[0].length : bp.cols) || 12;
  const cells = {};
  const heroSpawns = [];
  const foeSpawns = [];

  layout.forEach((rowStr, y) => {
    for (let x = 0; x < rowStr.length; x++) {
      const ch = rowStr[x];
      if (ch === 'H') {
        heroSpawns.push({ x, y });
      } else if (ch === 'h') {
        cells[`${x},${y}`] = 'corridor';
        heroSpawns.push({ x, y });
      } else if (ch === 'E') {
        foeSpawns.push({ x, y });
      } else if (ch === 'e') {
        cells[`${x},${y}`] = 'corridor';
        foeSpawns.push({ x, y });
      } else if (CHAR_TO_TERRAIN[ch]) {
        cells[`${x},${y}`] = CHAR_TO_TERRAIN[ch];
      }
    }
  });

  return {
    cols,
    rows,
    theme: bp.theme || 'dungeon',
    title: bp.title || '',
    sourceSceneId: bp.sceneId || null,
    cells,
    heroSpawns,
    foeSpawns
  };
}

/* ==========================================================================
   Mapas precargados por escena para las 4 aventuras completas
   ========================================================================== */
export const ENCOUNTER_BLUEPRINTS = {
  // --- LA TUMBA DE LA ORDEN DE PIEDRA ---
  'tp-s3': {
    sceneId: 'tp-s3',
    title: 'Entrada de la Cripta y Patrulla Trasga',
    theme: 'forest',
    layout: [
      'Y.M....R.###',
      '.h..M....#.#',
      'h==...R.E#.#',
      '.h===...==d#',
      '.h===..R==d#',
      'h..M....E#.#',
      '.Y...M...#.#',
      'Y.M..R...###'
    ]
  },
  'tp-s4': {
    sceneId: 'tp-s4',
    title: 'Sala de los Braseros y Trampa del Pasillo',
    theme: 'dungeon',
    layout: [
      '############',
      '####..F...P#',
      '#h=d..P..E.#',
      '#h=^==.....#',
      '#h====....E#',
      '#h=#..P..F.#',
      '####..B...P#',
      '############'
    ]
  },
  'tp-s5': {
    sceneId: 'tp-s5',
    title: 'El Altar del Chamán Trasgo',
    theme: 'dungeon',
    layout: [
      '############',
      '#R...P..F.B#',
      '#H..===..E.#',
      '#H=d====E.A#',
      '#H=d====E.A#',
      '#H..===..E.#',
      '#B...P..F.R#',
      '############'
    ]
  },

  // --- EL GOLPE DE LOS DRAGONES (WATERDEEP) ---
  'dh-s1': {
    sceneId: 'dh-s1',
    title: 'Posada del Portal Bostezante (Pozo Central)',
    theme: 'tavern',
    layout: [
      '############',
      '#B.T..T...B#',
      '#H..====.E.#',
      '#H.=OO=.E..#',
      '#H.=OO=..T.#',
      '#H..====.E.#',
      '#..T..T...B#',
      '#####d######'
    ]
  },
  'dh-s2': {
    sceneId: 'dh-s2',
    title: 'Almacén Zhentarim (Barrio del Puerto)',
    theme: 'tavern',
    layout: [
      '############',
      '#B.B...B#T.#',
      '#H==..E.D..#',
      '#H==.B..#..#',
      '#H==..E.#B.#',
      '#H..B.E.####',
      '#..T..E..B.#',
      '###d########'
    ]
  },
  'dh-s3': {
    sceneId: 'dh-s3',
    title: 'Cloacas de Xanathar y Sala del Ritual',
    theme: 'sewer',
    layout: [
      '############',
      '#H.~~#..F.B#',
      '#H.~~#.E..E#',
      '#H===d...E.#',
      '#H===d...EA#',
      '#..~~#.E.F.#',
      '#B.~~#..T.B#',
      '############'
    ]
  },
  'dh-s5': {
    sceneId: 'dh-s5',
    title: 'Campos a las Afueras de Aguas Profundas',
    theme: 'forest',
    layout: [
      'Y..M....M..Y',
      '.H..B....E..',
      'H==....M..E.',
      '.H====..R..E',
      '.H====.M..E.',
      'H...~~...E..',
      '..M.~~..B.M.',
      'Y..R....R..Y'
    ]
  },
  'dh-s7': {
    sceneId: 'dh-s7',
    title: 'Salón de la Mansión Gralhund',
    theme: 'manor',
    layout: [
      '############',
      '#T..P..F..T#',
      '#H=.===..E.#',
      '#H=d====..E#',
      '#H=d====.E.#',
      '#H=.===..E.#',
      '#T..P..B..T#',
      '#####D######'
    ]
  },
  'dh-s8': {
    sceneId: 'dh-s8',
    title: 'Persecución por el Callejón de Aguas Profundas',
    theme: 'street',
    layout: [
      '###D####D###',
      '#..B....B..#',
      'h====..===E.',
      'h==.B..~~.E.',
      'h==..T.~~.E.',
      'h====..===E.',
      '#..B....B..#',
      '###D####D###'
    ]
  },
  'dh-s9': {
    sceneId: 'dh-s9',
    title: 'La Bóveda de los Dragones',
    theme: 'dungeon',
    layout: [
      '############',
      '#C..P..F..C#',
      '#H..====.E.#',
      '#H=d====E.A#',
      '#H=d====E.C#',
      '#H..====.E.#',
      '#C..P..F..C#',
      '############'
    ]
  },

  // --- EL MISTERIO DE LA TORRE DE LA LECHUZA ---
  'tl-s2': {
    sceneId: 'tl-s2',
    title: 'El Jardín de las Escobas Traviesas',
    theme: 'forest',
    layout: [
      'Y.M..~~..###',
      '.H...~~.E#.#',
      'H==.M..T.#.#',
      '.H=====..D.#',
      '.H=====.E#.#',
      'H..M..T..#.#',
      '.Y...M..E#.#',
      'Y..R....####'
    ]
  },
  'tl-s4': {
    sceneId: 'tl-s4',
    title: 'Taller Arcano del Golem de Madera',
    theme: 'tower',
    layout: [
      '############',
      '#C..T..B..C#',
      '#H..P....E.#',
      '#H=d===.E..#',
      '#H=d===..T.#',
      '#H..P....B.#',
      '#C..T..F..C#',
      '############'
    ]
  },
  'tl-s5': {
    sceneId: 'tl-s5',
    title: 'Sótano de los Kóbolds Bromistas',
    theme: 'dungeon',
    layout: [
      '############',
      '#B..B..T#..#',
      '#H==.^.E.D.#',
      '#H=d===.E#.#',
      '#H=d===.E#.#',
      '#H..T.^.E#.#',
      '#B..B..F####',
      '############'
    ]
  },

  // --- LA CUEVA DE LOS CRISTALES CANTORES ---
  'cc-s2': {
    sceneId: 'cc-s2',
    title: 'El Puente Colgante del Barranco',
    theme: 'cave',
    layout: [
      'R..M.OO.R..R',
      '.H...OO..E.M',
      'H..R.OO.R...',
      '.H========E.',
      '.H========E.',
      '..R..OO.M...',
      'M....OO...R.',
      'R.M..OO..R.R'
    ]
  },
  'cc-s5': {
    sceneId: 'cc-s5',
    title: 'La Cámara del Cristal Mayor',
    theme: 'cave',
    layout: [
      '############',
      '#R..~~..C.R#',
      '#H..~~.E..C#',
      '#H====..E.C#',
      '#H====..E.A#',
      '#H..~~.E..C#',
      '#R..~~..C.R#',
      '############'
    ]
  }
};

/* ==========================================================================
   Plantillas rápidas reutilizables para combates improvisados del Máster
   ========================================================================== */
export const QUICK_MAP_TEMPLATES = [
  {
    id: 'tpl-tavern',
    title: 'Posada / Taberna Clásica',
    theme: 'tavern',
    layout: [
      '############',
      '#B.B..F...T#',
      '#H..T....E.#',
      '#H=d====..E#',
      '#H=d====.E.#',
      '#H..T...T..#',
      '#B..B.....T#',
      '#####D######'
    ]
  },
  {
    id: 'tpl-dungeon',
    title: 'Mazmorra con Pasillo y Columnas',
    theme: 'dungeon',
    layout: [
      '############',
      '####..P...F#',
      '#h=D.....E.#',
      '#h===..P..E#',
      '#h===..P..E#',
      '#h=#.....E.#',
      '####..P...F#',
      '############'
    ]
  },
  {
    id: 'tpl-forest',
    title: 'Claro del Bosque con Rocas y Maleza',
    theme: 'forest',
    layout: [
      'Y..M..R...YY',
      '.H...M...E..',
      'H==..R..M.E.',
      '.H========..',
      '.H====..R.E.',
      'H..M...~~.E.',
      '.Y..R..~~..Y',
      'Y.M......M.Y'
    ]
  },
  {
    id: 'tpl-sewer',
    title: 'Cloacas con Canal Central',
    theme: 'sewer',
    layout: [
      '############',
      '#..~~~~~~..#',
      '#H.~~~~~~E.#',
      '#H========E#',
      '#H========E#',
      '#H.~~~~~~E.#',
      '#B.~~~~~~.B#',
      '############'
    ]
  },
  {
    id: 'tpl-street',
    title: 'Callejón Urbano con Puertas',
    theme: 'street',
    layout: [
      '###D####D###',
      '#..B....B..#',
      'h==========E',
      'h==.B..T.=E.',
      'h==......=E.',
      'h==========E',
      '#..T....B..#',
      '####D##D####'
    ]
  },
  {
    id: 'tpl-cave',
    title: 'Gruta Subterránea con Cristales',
    theme: 'cave',
    layout: [
      '############',
      '#R..R..C..R#',
      '#H....~~.E.#',
      '#H===.~~..E#',
      '#H===....E.#',
      '#H..R.~~..C#',
      '#R..C.~~..R#',
      '############'
    ]
  },
  {
    id: 'tpl-blank',
    title: 'Tablero en Blanco (Personalizable)',
    theme: 'dungeon',
    layout: [
      '............',
      '............',
      '............',
      '............',
      '............',
      '............',
      '............',
      '............'
    ]
  }
];

export function getEncounterBlueprint(sceneId) {
  if (!sceneId) return null;
  return ENCOUNTER_BLUEPRINTS[sceneId] || null;
}

export function getTemplateBlueprint(templateId) {
  return QUICK_MAP_TEMPLATES.find(t => t.id === templateId) || null;
}

/**
 * Aplica un plano (de encuentro o plantilla) al combate actual.
 * Coloca opcionalmente a héroes y enemigos en las casillas sugeridas.
 */
export function applyBlueprintToCombatGrid(combat, bp) {
  if (!combat || !bp) return null;
  const built = buildGridFromBlueprint(bp);
  combat.grid = {
    cols: built.cols,
    rows: built.rows,
    theme: built.theme,
    title: built.title,
    sourceSceneId: built.sourceSceneId,
    cells: built.cells,
    heroSpawns: built.heroSpawns,
    foeSpawns: built.foeSpawns
  };
  return combat.grid;
}
