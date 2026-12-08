/**
 * Reglas de Dungeons & Dragons 5ª Edición (Versión 2024 / PHB 2024)
 * Datos estructurados en español para generación de personajes y referencia de mesa.
 */

export const ABILITIES = [
  { key: 'str', name: 'Fuerza', abbr: 'FUE' },
  { key: 'dex', name: 'Destreza', abbr: 'DES' },
  { key: 'con', name: 'Constitución', abbr: 'CON' },
  { key: 'int', name: 'Inteligencia', abbr: 'INT' },
  { key: 'wis', name: 'Sabiduría', abbr: 'SAB' },
  { key: 'cha', name: 'Carisma', abbr: 'CAR' }
];

export const ABILITY_MAP = Object.fromEntries(ABILITIES.map(a => [a.key, a]));

export const SKILLS = [
  { key: 'acrobatics', name: 'Acrobacias', ability: 'dex' },
  { key: 'athletics', name: 'Atletismo', ability: 'str' },
  { key: 'arcana', name: 'Conocimiento Arcano', ability: 'int' },
  { key: 'deception', name: 'Engaño', ability: 'cha' },
  { key: 'history', name: 'Historia', ability: 'int' },
  { key: 'performance', name: 'Interpretación', ability: 'cha' },
  { key: 'intimidation', name: 'Intimidación', ability: 'cha' },
  { key: 'investigation', name: 'Investigación', ability: 'int' },
  { key: 'sleight_of_hand', name: 'Juego de Manos', ability: 'dex' },
  { key: 'medicine', name: 'Medicina', ability: 'wis' },
  { key: 'nature', name: 'Naturaleza', ability: 'int' },
  { key: 'perception', name: 'Percepción', ability: 'wis' },
  { key: 'insight', name: 'Perspicacia', ability: 'wis' },
  { key: 'persuasion', name: 'Persuasión', ability: 'cha' },
  { key: 'religion', name: 'Religión', ability: 'int' },
  { key: 'stealth', name: 'Sigilo', ability: 'dex' },
  { key: 'survival', name: 'Supervivencia', ability: 'wis' },
  { key: 'animal_handling', name: 'Trato con Animales', ability: 'wis' }
];

export const SKILL_MAP = Object.fromEntries(SKILLS.map(s => [s.key, s]));

export const STANDARD_ARRAY = [15, 14, 13, 12, 10, 8];

export const POINT_BUY_COSTS = {
  8: 0, 9: 1, 10: 2, 11: 3, 12: 4, 13: 5, 14: 7, 15: 9
};

export const AVATAR_COLORS = [
  '#a63a2b', // Carmesí
  '#2f6e49', // Esmeralda
  '#2e548a', // Índigo
  '#9c6b1c', // Ocre dorado
  '#7c3f58', // Borgoña
  '#2b6c73', // Turquesa oscuro
  '#5e4b3c', // Roble
  '#b05224'  // Terracota
];

/**
 * 12 Clases del Manual del Jugador 2024
 * Nota 2024: Todas eligen subclase a nivel 3; Paladín y Explorador lanzan conjuros desde nivel 1.
 */
export const CLASSES_2024 = [
  {
    id: 'barbaro',
    name: 'Bárbaro',
    hitDie: 12,
    primary: ['str'],
    saves: ['str', 'con'],
    casterType: 'none',
    spellAbility: null,
    weaponMasteries: 2,
    armorProf: 'Ligera, Media, Escudos',
    weaponProf: 'Simples y Marciales',
    skillCount: 2,
    skillChoices: ['animal_handling', 'athletics', 'intimidation', 'nature', 'perception', 'survival'],
    subclasses: ['Senda del Berserker', 'Senda del Corazón Salvaje', 'Senda del Árbol del Mundo', 'Senda del Fanático'],
    defaultResource: { name: 'Furias', max: 2, recharge: 'long' },
    level1Features: ['Furia (daño extra y resistencia a daño contundente, perforante y cortante)', 'Defensa sin Armadura (CA = 10 + DES + CON)', 'Maestría de Armas (2)'],
    startingGear: 'Hacha a dos manos, 4 hachas de mano, paquete de explorador, 15 PO',
    defaultAttacks: [
      { name: 'Hacha a dos manos', ability: 'str', proficient: true, damage: '1d12 cortante', mastery: 'Cortar (Cleave)' },
      { name: 'Hacha de mano', ability: 'str', proficient: true, damage: '1d6 cortante', mastery: 'Hostigar (Vex)' }
    ],
    defaultAC: (mods) => 10 + mods.dex + mods.con,
    summary: 'Guerrero feroz impulsado por una furia imparable y gran resistencia física.'
  },
  {
    id: 'bardo',
    name: 'Bardo',
    hitDie: 8,
    primary: ['cha'],
    saves: ['dex', 'cha'],
    casterType: 'full',
    spellAbility: 'cha',
    weaponMasteries: 0,
    armorProf: 'Ligera',
    weaponProf: 'Simples',
    skillCount: 3,
    skillChoices: SKILLS.map(s => s.key),
    subclasses: ['Colegio de la Danza', 'Colegio del Glamour', 'Colegio del Conocimiento', 'Colegio del Valor'],
    defaultResource: { name: 'Inspiración Bárdica', max: 3, recharge: 'long' },
    level1Features: ['Inspiración Bárdica (1d6 como Acción Adicional)', 'Lanzamiento de Conjuros (2 trucos, 4 conjuros preparados)'],
    startingGear: 'Armadura de cuero, 2 dagas, instrumento musical, paquete de artista, 19 PO',
    defaultAttacks: [
      { name: 'Daga', ability: 'dex', proficient: true, damage: '1d4 perforante', mastery: '' }
    ],
    defaultAC: (mods) => 11 + mods.dex,
    summary: 'Artista y narrador mágico que inspira a sus aliados y altera el campo con conjuros.'
  },
  {
    id: 'brujo',
    name: 'Brujo',
    hitDie: 8,
    primary: ['cha'],
    saves: ['wis', 'cha'],
    casterType: 'pact',
    spellAbility: 'cha',
    weaponMasteries: 0,
    armorProf: 'Ligera',
    weaponProf: 'Simples',
    skillCount: 2,
    skillChoices: ['arcana', 'deception', 'history', 'intimidation', 'investigation', 'nature', 'religion'],
    subclasses: ['Patrón Archihada', 'Patrón Celestial', 'Patrón Infernal', 'Patrón Gran Antiguo'],
    defaultResource: { name: 'Astucia Mágica (nv.2)', max: 1, recharge: 'long' },
    level1Features: ['Invocación Sobrenatural (1 a nivel 1 en 2024)', 'Magia de Pacto (espacios se recuperan en Descanso Corto)'],
    startingGear: 'Armadura de cuero, hoz, 2 dagas, foco arcano, libro de saber, paquete de erudito, 15 PO',
    defaultAttacks: [
      { name: 'Descarga Sobrenatural (Truco)', ability: 'cha', proficient: true, damage: '1d10 fuerza', mastery: '' },
      { name: 'Daga', ability: 'dex', proficient: true, damage: '1d4 perforante', mastery: '' }
    ],
    defaultAC: (mods) => 11 + mods.dex,
    summary: 'Lanzador de conjuros que obtiene poder oculto mediante un pacto sobrenatural.'
  },
  {
    id: 'clerigo',
    name: 'Clérigo',
    hitDie: 8,
    primary: ['wis'],
    saves: ['wis', 'cha'],
    casterType: 'full',
    spellAbility: 'wis',
    weaponMasteries: 0,
    armorProf: 'Ligera, Media, Escudos (Pesada si Protector)',
    weaponProf: 'Simples (Marciales si Protector)',
    skillCount: 2,
    skillChoices: ['history', 'insight', 'medicine', 'persuasion', 'religion'],
    subclasses: ['Dominio de la Vida', 'Dominio de la Luz', 'Dominio del Engaño', 'Dominio de la Guerra'],
    defaultResource: { name: 'Canalizar Divinidad (nv.2)', max: 2, recharge: 'short' },
    level1Features: ['Orden Divina (Protector o Taumaturgo)', 'Lanzamiento de Conjuros (3 trucos, 4 conjuros preparados)'],
    startingGear: 'Cota de escamas, escudo, maza, símbolo sagrado, paquete de sacerdote, 7 PO',
    defaultAttacks: [
      { name: 'Maza', ability: 'str', proficient: true, damage: '1d6 contundente', mastery: '' },
      { name: 'Llama Sagrada (Truco)', ability: 'wis', proficient: true, damage: '1d8 radiante (Salv. DES)', mastery: '' }
    ],
    defaultAC: (mods) => 14 + Math.min(2, mods.dex) + 2,
    summary: 'Sacerdote sanador y defensor divino que canaliza milagros y protección.'
  },
  {
    id: 'druida',
    name: 'Druida',
    hitDie: 8,
    primary: ['wis'],
    saves: ['int', 'wis'],
    casterType: 'full',
    spellAbility: 'wis',
    weaponMasteries: 0,
    armorProf: 'Ligera, Escudos (Media si Guardián)',
    weaponProf: 'Simples (Marciales si Guardián)',
    skillCount: 2,
    skillChoices: ['arcana', 'animal_handling', 'insight', 'medicine', 'nature', 'perception', 'religion', 'survival'],
    subclasses: ['Círculo de la Tierra', 'Círculo de la Luna', 'Círculo del Mar', 'Círculo de las Estrellas'],
    defaultResource: { name: 'Forma Salvaje (nv.2)', max: 2, recharge: 'short' },
    level1Features: ['Druídico', 'Orden Primigenia (Mago o Guardián)', 'Lanzamiento de Conjuros (2 trucos, 4 conjuros preparados)'],
    startingGear: 'Armadura de cuero, escudo, hoz, bastón druídico, paquete de explorador, 9 PO',
    defaultAttacks: [
      { name: 'Bastón (Garrote Mágico)', ability: 'wis', proficient: true, damage: '1d8 contundente', mastery: '' },
      { name: 'Producir Llama (Truco)', ability: 'wis', proficient: true, damage: '1d8 fuego', mastery: '' }
    ],
    defaultAC: (mods) => 11 + mods.dex + 2,
    summary: 'Guardián de la naturaleza capaz de invocar fuerzas elementales y adoptar formas animales.'
  },
  {
    id: 'explorador',
    name: 'Explorador',
    hitDie: 10,
    primary: ['dex', 'wis'],
    saves: ['str', 'dex'],
    casterType: 'half',
    spellAbility: 'wis',
    weaponMasteries: 2,
    armorProf: 'Ligera, Media, Escudos',
    weaponProf: 'Simples y Marciales',
    skillCount: 3,
    skillChoices: ['animal_handling', 'athletics', 'insight', 'investigation', 'nature', 'perception', 'stealth', 'survival'],
    subclasses: ['Cazador', 'Señor de las Bestias', 'Acechador Sombrío', 'Errante Feérico'],
    defaultResource: { name: 'Marca del Cazador gratis', max: 2, recharge: 'long' },
    level1Features: ['Enemigo Predilecto (Marca del Cazador siempre preparada, 2 usos gratis)', 'Lanzamiento de Conjuros desde nivel 1 (2024)', 'Maestría de Armas (2)'],
    startingGear: 'Armadura de cuero tachonado, cimitarra, espada corta, arco largo + 20 flechas, paquete de explorador, 7 PO',
    defaultAttacks: [
      { name: 'Arco largo', ability: 'dex', proficient: true, damage: '1d8 perforante', mastery: 'Ralentizar (Slow)' },
      { name: 'Espada corta', ability: 'dex', proficient: true, damage: '1d6 perforante', mastery: 'Hostigar (Vex)' }
    ],
    defaultAC: (mods) => 12 + mods.dex,
    summary: 'Rastreador ágil y certero que combina combate marcial con magia natural.'
  },
  {
    id: 'guerrero',
    name: 'Guerrero',
    hitDie: 10,
    primary: ['str', 'dex'],
    saves: ['str', 'con'],
    casterType: 'none',
    spellAbility: null,
    weaponMasteries: 3,
    armorProf: 'Ligera, Media, Pesada, Escudos',
    weaponProf: 'Simples y Marciales',
    skillCount: 2,
    skillChoices: ['acrobatics', 'animal_handling', 'athletics', 'history', 'insight', 'intimidation', 'persuasion', 'perception', 'survival'],
    subclasses: ['Maestro de Batalla', 'Campeón', 'Caballero Arcano', 'Guerrero Psiónico'],
    defaultResource: { name: 'Segundo Aliento', max: 2, recharge: 'short' },
    level1Features: ['Estilo de Combate (Dote)', 'Segundo Aliento (2 usos en 2024, cura 1d10 + nivel)', 'Maestría de Armas (3)'],
    startingGear: 'Cota de malla, espada larga, escudo, 4 jabalinas, paquete de explorador de mazmorras, 11 PO',
    defaultAttacks: [
      { name: 'Espada larga', ability: 'str', proficient: true, damage: '1d8 cortante', mastery: 'Debilitar (Sap)' },
      { name: 'Jabalina', ability: 'str', proficient: true, damage: '1d6 perforante', mastery: 'Ralentizar (Slow)' }
    ],
    defaultAC: () => 18,
    summary: 'Maestro táctico de las armas y armaduras, versátil y fiable en cualquier combate.'
  },
  {
    id: 'hechicero',
    name: 'Hechicero',
    hitDie: 6,
    primary: ['cha'],
    saves: ['con', 'cha'],
    casterType: 'full',
    spellAbility: 'cha',
    weaponMasteries: 0,
    armorProf: 'Ninguna',
    weaponProf: 'Simples',
    skillCount: 2,
    skillChoices: ['arcana', 'deception', 'insight', 'intimidation', 'persuasion', 'religion'],
    subclasses: ['Hechicería Aberrante', 'Alma Mecánica', 'Hechicería Dracónica', 'Magia Salvaje'],
    defaultResource: { name: 'Hechicería Innata', max: 2, recharge: 'long' },
    level1Features: ['Hechicería Innata (+1 CD conjuros y ventaja en ataques de conjuro durante 1 min, 2/descanso largo)', 'Lanzamiento de Conjuros (4 trucos, 2 conjuros preparados)'],
    startingGear: 'Lanza, 2 dagas, foco arcano (cristal), paquete de explorador de mazmorras, 28 PO',
    defaultAttacks: [
      { name: 'Descarga de Fuego (Truco)', ability: 'cha', proficient: true, damage: '1d10 fuego', mastery: '' },
      { name: 'Daga', ability: 'dex', proficient: true, damage: '1d4 perforante', mastery: '' }
    ],
    defaultAC: (mods) => 10 + mods.dex,
    summary: 'Portador de magia innata capaz de moldear sus conjuros con energía pura.'
  },
  {
    id: 'mago',
    name: 'Mago',
    hitDie: 6,
    primary: ['int'],
    saves: ['int', 'wis'],
    casterType: 'full',
    spellAbility: 'int',
    weaponMasteries: 0,
    armorProf: 'Ninguna',
    weaponProf: 'Simples',
    skillCount: 2,
    skillChoices: ['arcana', 'history', 'insight', 'investigation', 'medicine', 'nature', 'religion'],
    subclasses: ['Abjurador', 'Adivino', 'Evocador', 'Ilusionista'],
    defaultResource: { name: 'Recuperación Arcana', max: 1, recharge: 'long' },
    level1Features: ['Libro de Conjuros (6 conjuros de nv.1)', 'Adepto Ritual', 'Recuperación Arcana (1/día tras Descanso Corto)'],
    startingGear: '2 dagas, foco arcano (bastón), túnica, libro de conjuros, paquete de erudito, 5 PO',
    defaultAttacks: [
      { name: 'Descarga de Fuego (Truco)', ability: 'int', proficient: true, damage: '1d10 fuego', mastery: '' },
      { name: 'Rayo de Escarcha (Truco)', ability: 'int', proficient: true, damage: '1d8 frío', mastery: '' }
    ],
    defaultAC: (mods) => 10 + mods.dex,
    summary: 'Erudito de lo arcano con el repertorio de conjuros más amplio y versátil.'
  },
  {
    id: 'monje',
    name: 'Monje',
    hitDie: 8,
    primary: ['dex', 'wis'],
    saves: ['str', 'dex'],
    casterType: 'none',
    spellAbility: null,
    weaponMasteries: 0,
    armorProf: 'Ninguna',
    weaponProf: 'Simples y Marciales ligeras',
    skillCount: 2,
    skillChoices: ['acrobatics', 'athletics', 'history', 'insight', 'religion', 'stealth'],
    subclasses: ['Guerrero de la Misericordia', 'Guerrero de la Sombra', 'Guerrero de los Elementos', 'Guerrero de la Mano Abierta'],
    defaultResource: { name: 'Puntos de Concentración (nv.2)', max: 2, recharge: 'short' },
    level1Features: ['Artes Marciales (dado 1d6 desde nivel 1 en 2024, golpe extra como Acción Adicional)', 'Defensa sin Armadura (CA = 10 + DES + SAB)'],
    startingGear: 'Lanza, 5 dagas, herramientas de artesano o instrumento, paquete de explorador, 11 PO',
    defaultAttacks: [
      { name: 'Golpe Desarmado', ability: 'dex', proficient: true, damage: '1d6 contundente', mastery: '' },
      { name: 'Lanza', ability: 'dex', proficient: true, damage: '1d6 perforante', mastery: '' }
    ],
    defaultAC: (mods) => 10 + mods.dex + mods.wis,
    summary: 'Artista marcial veloz que combate con precisión, agilidad y disciplina interior.'
  },
  {
    id: 'paladin',
    name: 'Paladín',
    hitDie: 10,
    primary: ['str', 'cha'],
    saves: ['wis', 'cha'],
    casterType: 'half',
    spellAbility: 'cha',
    weaponMasteries: 2,
    armorProf: 'Ligera, Media, Pesada, Escudos',
    weaponProf: 'Simples y Marciales',
    skillCount: 2,
    skillChoices: ['athletics', 'insight', 'intimidation', 'medicine', 'persuasion', 'religion'],
    subclasses: ['Juramento de Devoción', 'Juramento de Gloria', 'Juramento de los Antiguos', 'Juramento de Venganza'],
    defaultResource: { name: 'Imposición de Manos (PG)', max: 5, recharge: 'long' },
    level1Features: ['Imposición de Manos (5 × nivel PG, Acción Adicional en 2024)', 'Lanzamiento de Conjuros desde nivel 1 (2024)', 'Maestría de Armas (2)'],
    startingGear: 'Cota de malla, escudo, espada larga, 6 jabalinas, símbolo sagrado, paquete de sacerdote, 9 PO',
    defaultAttacks: [
      { name: 'Espada larga', ability: 'str', proficient: true, damage: '1d8 cortante', mastery: 'Debilitar (Sap)' },
      { name: 'Jabalina', ability: 'str', proficient: true, damage: '1d6 perforante', mastery: 'Ralentizar (Slow)' }
    ],
    defaultAC: () => 18,
    summary: 'Campeón sagrado que protege a sus compañeros con armadura, curación y castigos radiantes.'
  },
  {
    id: 'picaro',
    name: 'Pícaro',
    hitDie: 8,
    primary: ['dex'],
    saves: ['dex', 'int'],
    casterType: 'none',
    spellAbility: null,
    weaponMasteries: 2,
    armorProf: 'Ligera',
    weaponProf: 'Simples y Marciales sutiles/ligeras',
    skillCount: 4,
    skillChoices: ['acrobatics', 'athletics', 'deception', 'insight', 'intimidation', 'investigation', 'perception', 'persuasion', 'sleight_of_hand', 'stealth'],
    subclasses: ['Embaucador Arcano', 'Asesino', 'Cuchilla del Alma', 'Ladrón'],
    defaultResource: { name: 'Ataque Furtivo (dados d6)', max: 1, recharge: 'short' },
    level1Features: ['Pericia (2 habilidades con bono doble)', 'Ataque Furtivo (+1d6)', 'Jerga de Ladrones', 'Maestría de Armas (2)'],
    startingGear: 'Armadura de cuero, 2 dagas, espada corta, arco corto + 20 flechas, herramientas de ladrón, paquete de ladrón, 8 PO',
    defaultAttacks: [
      { name: 'Espada corta', ability: 'dex', proficient: true, damage: '1d6 perforante', mastery: 'Hostigar (Vex)' },
      { name: 'Daga (mano torpe)', ability: 'dex', proficient: true, damage: '1d4 perforante', mastery: 'Muesca (Nick)' },
      { name: 'Arco corto', ability: 'dex', proficient: true, damage: '1d6 perforante', mastery: 'Hostigar (Vex)' }
    ],
    defaultAC: (mods) => 11 + mods.dex,
    summary: 'Especialista sigiloso e ingenioso, experto en golpes precisos, trampas y habilidades.'
  }
];

export const CLASS_MAP = Object.fromEntries(CLASSES_2024.map(c => [c.id, c]));

/**
 * Dotes de Origen (Origin Feats — PHB 2024)
 */
export const ORIGIN_FEATS_2024 = [
  { id: 'alerta', name: 'Alerta', desc: 'Sumas tu Bono de Competencia a las tiradas de Iniciativa. Puedes intercambiar tu iniciativa con un aliado dispuesto.' },
  { id: 'afortunado', name: 'Afortunado', desc: 'Tienes tantos Puntos de Suerte como tu Bono de Competencia para darte Ventaja en pruebas d20 o imponer Desventaja a un ataque contra ti.' },
  { id: 'atacante_salvaje', name: 'Atacante Salvaje', desc: 'Una vez por turno al golpear con un arma, puedes tirar dos veces los dados de daño del arma y elegir el mejor resultado.' },
  { id: 'duro', name: 'Duro', desc: 'Tus Puntos de Golpe máximos aumentan en 2 por cada nivel de personaje.' },
  { id: 'fabricante', name: 'Fabricante', desc: 'Competencia en 3 herramientas de artesano, 20% de descuento en objetos no mágicos y fabricación rápida tras Descanso Largo.' },
  { id: 'habilidoso', name: 'Habilidoso', desc: 'Ganas competencia en 3 habilidades o herramientas a tu elección.' },
  { id: 'iniciado_clerigo', name: 'Iniciado en la Magia (Clérigo)', desc: 'Aprendes 2 trucos y 1 conjuro de nivel 1 de la lista de Clérigo (1 lanzamiento gratis por Descanso Largo).' },
  { id: 'iniciado_druida', name: 'Iniciado en la Magia (Druida)', desc: 'Aprendes 2 trucos y 1 conjuro de nivel 1 de la lista de Druida (1 lanzamiento gratis por Descanso Largo).' },
  { id: 'iniciado_mago', name: 'Iniciado en la Magia (Mago)', desc: 'Aprendes 2 trucos y 1 conjuro de nivel 1 de la lista de Mago (1 lanzamiento gratis por Descanso Largo).' },
  { id: 'musico', name: 'Músico', desc: 'Competencia en 3 instrumentos musicales. Al terminar un descanso, puedes otorgar Inspiración Heroica a tantos aliados como tu Bono de Competencia.' },
  { id: 'pendenciero', name: 'Pendenciero de Taberna', desc: 'Tus golpes desarmados hacen 1d4 + FUE, puedes repetir los 1 en daño y empujar 5 pies al golpear.' },
  { id: 'sanador', name: 'Sanador', desc: 'Puedes usar un botiquín de sanador para curar a una criatura usando uno de sus Dados de Golpe + tu Bono de Competencia.' }
];

export const ORIGIN_FEAT_MAP = Object.fromEntries(ORIGIN_FEATS_2024.map(f => [f.id, f]));

/**
 * 16 Trasfondos del Manual del Jugador 2024
 * En D&D 2024 el Trasfondo define las mejoras de característica (+2/+1 ó +1/+1/+1) y la Dote de Origen.
 */
export const BACKGROUNDS_2024 = [
  { id: 'acolito', name: 'Acólito', abilities: ['int', 'wis', 'cha'], featId: 'iniciado_clerigo', skills: ['insight', 'religion'], tool: 'Suministros de caligrafía', desc: 'Criado al servicio de un templo o fe.' },
  { id: 'artesano', name: 'Artesano', abilities: ['str', 'dex', 'int'], featId: 'fabricante', skills: ['investigation', 'persuasion'], tool: 'Herramientas de artesano', desc: 'Experto en forja, carpintería o gremios.' },
  { id: 'artista', name: 'Artista', abilities: ['str', 'dex', 'cha'], featId: 'musico', skills: ['acrobatics', 'performance'], tool: 'Instrumento musical', desc: 'Acostumbrado a escenarios, ferias y tabernas.' },
  { id: 'charlatan', name: 'Charlatán', abilities: ['dex', 'con', 'cha'], featId: 'habilidoso', skills: ['deception', 'sleight_of_hand'], tool: 'Kit de falsificación', desc: 'Maestro del engaño, trucos y palabrería.' },
  { id: 'criminal', name: 'Criminal', abilities: ['dex', 'con', 'int'], featId: 'alerta', skills: ['sleight_of_hand', 'stealth'], tool: 'Herramientas de ladrón', desc: 'Curtido en callejones, robos y bajos fondos.' },
  { id: 'ermitano', name: 'Ermitaño', abilities: ['con', 'wis', 'cha'], featId: 'sanador', skills: ['medicine', 'religion'], tool: 'Kit de herboristería', desc: 'Años de meditación lejos de la civilización.' },
  { id: 'escriba', name: 'Escriba', abilities: ['dex', 'int', 'wis'], featId: 'habilidoso', skills: ['investigation', 'perception'], tool: 'Suministros de caligrafía', desc: 'Copista y archivista de bibliotecas y cortes.' },
  { id: 'granjero', name: 'Granjero', abilities: ['str', 'con', 'wis'], featId: 'duro', skills: ['animal_handling', 'nature'], tool: 'Herramientas de carpintero', desc: 'Fuerte y paciente gracias al trabajo del campo.' },
  { id: 'guardia', name: 'Guardia', abilities: ['str', 'int', 'wis'], featId: 'alerta', skills: ['athletics', 'perception'], tool: 'Juego de mesa', desc: 'Vigilante de murallas, puertas y caminos.' },
  { id: 'guia', name: 'Guía', abilities: ['dex', 'con', 'wis'], featId: 'iniciado_druida', skills: ['stealth', 'survival'], tool: 'Herramientas de cartógrafo', desc: 'Conocedor de bosques, montañas y rutas salvajes.' },
  { id: 'marinero', name: 'Marinero', abilities: ['str', 'dex', 'wis'], featId: 'pendenciero', skills: ['acrobatics', 'perception'], tool: 'Herramientas de navegante', desc: 'Veterano de barcos, tormentas y puertos.' },
  { id: 'mercader', name: 'Mercader', abilities: ['con', 'int', 'cha'], featId: 'afortunado', skills: ['animal_handling', 'persuasion'], tool: 'Herramientas de navegante', desc: 'Viajero de caravanas y negociador nato.' },
  { id: 'noble', name: 'Noble', abilities: ['str', 'int', 'cha'], featId: 'habilidoso', skills: ['history', 'persuasion'], tool: 'Juego de mesa', desc: 'Educado en palacios, linajes y diplomacia.' },
  { id: 'sabio', name: 'Sabio', abilities: ['con', 'int', 'wis'], featId: 'iniciado_mago', skills: ['arcana', 'history'], tool: 'Suministros de caligrafía', desc: 'Investigador de tomos antiguos y misterios arcanos.' },
  { id: 'soldado', name: 'Soldado', abilities: ['str', 'dex', 'con'], featId: 'atacante_salvaje', skills: ['athletics', 'intimidation'], tool: 'Juego de mesa', desc: 'Entrenado en disciplina militar y batalla.' },
  { id: 'vagabundo', name: 'Vagabundo', abilities: ['dex', 'wis', 'cha'], featId: 'afortunado', skills: ['insight', 'stealth'], tool: 'Herramientas de ladrón', desc: 'Superviviente ingenioso de las calles.' }
];

export const BACKGROUND_MAP = Object.fromEntries(BACKGROUNDS_2024.map(b => [b.id, b]));

/**
 * 10 Especies del Manual del Jugador 2024
 */
export const SPECIES_2024 = [
  {
    id: 'humano',
    name: 'Humano',
    speed: 30,
    size: 'Mediano o Pequeño',
    darkvision: 0,
    traits: ['Ingenioso (ganas Inspiración Heroica tras cada Descanso Largo)', 'Habilidoso (+1 competencia en habilidad)', 'Versátil (+1 Dote de Origen adicional)'],
    desc: 'Adaptables, valientes y llenos de iniciativa.'
  },
  {
    id: 'enano',
    name: 'Enano',
    speed: 30,
    size: 'Mediano',
    darkvision: 120,
    traits: ['Visión en la Oscuridad (120 pies)', 'Resiliencia Enana (resistencia a veneno y ventaja contra envenenado)', 'Fortaleza Enana (+1 PG máximo por nivel)', 'Sentido de la Piedra (Sentido sísmico 60 pies, Acción Adicional)'],
    desc: 'Robustos, leales y forjados como la propia montaña.'
  },
  {
    id: 'elfo',
    name: 'Elfo',
    speed: 30,
    size: 'Mediano',
    darkvision: 60,
    traits: ['Visión en la Oscuridad (60 pies)', 'Linaje Élfico (Alto Elfo, Elfo del Bosque o Drow)', 'Ascendencia Feérica (ventaja contra Hechizado)', 'Sentidos Agudos (Percepción, Perspicacia o Supervivencia)', 'Trance (Descanso Largo en 4 h)'],
    desc: 'Gráciles y conectados con la magia feérica y los bosques antiguos.'
  },
  {
    id: 'mediano',
    name: 'Mediano',
    speed: 30,
    size: 'Pequeño',
    darkvision: 0,
    traits: ['Valiente (ventaja contra Asustado)', 'Agilidad de Mediano (atravesar espacio de criaturas más grandes)', 'Afortunado (repetir 1 natural en pruebas d20)', 'Sigilo Natural (esconderte tras criaturas más grandes)'],
    desc: 'Pequeños de estatura, enormes de corazón y suerte inagotable.'
  },
  {
    id: 'draconido',
    name: 'Dracónido',
    speed: 30,
    size: 'Mediano',
    darkvision: 60,
    traits: ['Visión en la Oscuridad (60 pies)', 'Ascendencia Dracónica (elige tipo de dragón)', 'Arma de Aliento (cono 15 pies o línea 30 pies, 1d10)', 'Resistencia al daño de tu elemento', 'Vuelo Dracónico (a partir de nivel 5)'],
    desc: 'Orgullosos descendientes de dragones con aliento elemental.'
  },
  {
    id: 'gnomo',
    name: 'Gnomo',
    speed: 30,
    size: 'Pequeño',
    darkvision: 60,
    traits: ['Visión en la Oscuridad (60 pies)', 'Astucia Gnoma (ventaja en salvaciones de INT, SAB y CAR)', 'Linaje Gnomo (Gnomo del Bosque o Gnomo de la Roca)'],
    desc: 'Curiosos, inventivos y amantes de los trucos y la magia sutil.'
  },
  {
    id: 'goliat',
    name: 'Goliat',
    speed: 35,
    size: 'Mediano',
    darkvision: 0,
    traits: ['Velocidad 35 pies', 'Ascendencia Gigante (Nube, Fuego, Escarcha, Colina, Piedra o Tormenta)', 'Forma Grande (crecer a Grande desde nivel 5)', 'Constitución Poderosa (ventaja para escapar de apresado y doble carga)'],
    desc: 'Altos y poderosos herederos del linaje de los gigantes.'
  },
  {
    id: 'orco',
    name: 'Orco',
    speed: 30,
    size: 'Mediano',
    darkvision: 120,
    traits: ['Visión en la Oscuridad (120 pies)', 'Subidón de Adrenalina (Correr como Acción Adicional + PG temporales)', 'Aguante Implacable (quedarte a 1 PG en lugar de caer a 0, 1/Descanso Largo)'],
    desc: 'Impetuosos, tenaces y difíciles de derribar.'
  },
  {
    id: 'tiefling',
    name: 'Tiefling',
    speed: 30,
    size: 'Mediano o Pequeño',
    darkvision: 60,
    traits: ['Visión en la Oscuridad (60 pies)', 'Legado Infernal (Abisal, Ctónico o Infernal: resistencia y conjuros)', 'Presencia Sobrenatural (truco Taumaturgia)'],
    desc: 'Marcados por linajes planares, con presencia magnética y dones mágicos.'
  },
  {
    id: 'aasimar',
    name: 'Aasimar',
    speed: 30,
    size: 'Mediano o Pequeño',
    darkvision: 60,
    traits: ['Visión en la Oscuridad (60 pies)', 'Resistencia Celestial (radiante y necrótico)', 'Manos Sanadoras (curar d4s igual al Bono de Competencia)', 'Portador de Luz (truco Luz)', 'Revelación Celestial (nv.3)'],
    desc: 'Portadores de una chispa celestial que ilumina la oscuridad.'
  }
];

export const SPECIES_MAP = Object.fromEntries(SPECIES_2024.map(s => [s.id, s]));

/**
 * Tablas de Espacios de Conjuro (D&D 2024)
 */
export const FULL_CASTER_SLOTS = [
  [],
  [2],
  [3],
  [4, 2],
  [4, 3],
  [4, 3, 2],
  [4, 3, 3],
  [4, 3, 3, 1],
  [4, 3, 3, 2],
  [4, 3, 3, 3, 1],
  [4, 3, 3, 3, 2],
  [4, 3, 3, 3, 2, 1],
  [4, 3, 3, 3, 2, 1],
  [4, 3, 3, 3, 2, 1, 1],
  [4, 3, 3, 3, 2, 1, 1],
  [4, 3, 3, 3, 2, 1, 1, 1],
  [4, 3, 3, 3, 2, 1, 1, 1],
  [4, 3, 3, 3, 2, 1, 1, 1, 1],
  [4, 3, 3, 3, 3, 1, 1, 1, 1],
  [4, 3, 3, 3, 3, 2, 1, 1, 1],
  [4, 3, 3, 3, 3, 2, 2, 1, 1]
];

// En D&D 2024 Paladín y Explorador tienen 2 espacios de nivel 1 ya desde nivel 1
export const HALF_CASTER_SLOTS = [
  [],
  [2],
  [2],
  [3],
  [3],
  [4, 2],
  [4, 2],
  [4, 3],
  [4, 3],
  [4, 3, 2],
  [4, 3, 2],
  [4, 3, 3],
  [4, 3, 3],
  [4, 3, 3, 1],
  [4, 3, 3, 1],
  [4, 3, 3, 2],
  [4, 3, 3, 2],
  [4, 3, 3, 3, 1],
  [4, 3, 3, 3, 1],
  [4, 3, 3, 3, 2],
  [4, 3, 3, 3, 2]
];

// Brujo (Magia de Pacto): { count, slotLevel }
export const PACT_SLOTS = [
  null,
  { count: 1, slotLevel: 1 },
  { count: 2, slotLevel: 1 },
  { count: 2, slotLevel: 2 },
  { count: 2, slotLevel: 2 },
  { count: 2, slotLevel: 3 },
  { count: 2, slotLevel: 3 },
  { count: 2, slotLevel: 4 },
  { count: 2, slotLevel: 4 },
  { count: 2, slotLevel: 5 },
  { count: 2, slotLevel: 5 },
  { count: 3, slotLevel: 5 },
  { count: 3, slotLevel: 5 },
  { count: 3, slotLevel: 5 },
  { count: 3, slotLevel: 5 },
  { count: 3, slotLevel: 5 },
  { count: 3, slotLevel: 5 },
  { count: 4, slotLevel: 5 },
  { count: 4, slotLevel: 5 },
  { count: 4, slotLevel: 5 },
  { count: 4, slotLevel: 5 }
];

/**
 * Condiciones (D&D 2024)
 */
export const CONDITIONS_2024 = [
  { id: 'apresado', name: 'Apresado', desc: 'Velocidad 0. Desventaja en ataques contra objetivos distintos de quien te apresa. El apresador puede arrastrarte.' },
  { id: 'asustado', name: 'Asustado', desc: 'Desventaja en pruebas de característica y ataques mientras veas la fuente del miedo. No puedes acercarte voluntariamente a ella.' },
  { id: 'aturdido', name: 'Aturdido', desc: 'Incapacitado. Fallas automáticamente salvaciones de FUE y DES. Los ataques contra ti tienen Ventaja.' },
  { id: 'cegado', name: 'Cegado', desc: 'Fallas pruebas que requieran vista. Tus ataques tienen Desventaja y los ataques contra ti tienen Ventaja.' },
  { id: 'concentrando', name: 'Concentración', desc: 'Mantienes un conjuro activo. Si recibes daño, salvación de CON (CD 10 o la mitad del daño, lo que sea mayor, máx. 30).' },
  { id: 'derribado', name: 'Derribado', desc: 'Solo puedes arrastrarte o gastar la mitad de tu velocidad para levantarte. Desventaja en tus ataques. Ataques a 5 pies contra ti tienen Ventaja; a distancia, Desventaja.' },
  { id: 'envenenado', name: 'Envenenado', desc: 'Desventaja en tiradas de ataque y pruebas de característica.' },
  { id: 'hechizado', name: 'Hechizado', desc: 'No puedes atacar ni dañar a quien te hechizó. Esa criatura tiene Ventaja en pruebas sociales contigo.' },
  { id: 'incapacitado', name: 'Incapacitado', desc: 'No puedes realizar Acciones, Acciones Adicionales ni Reacciones. Pierdes Concentración y no puedes hablar.' },
  { id: 'inconsciente', name: 'Inconsciente', desc: 'Incapacitado y Derribado, sueltas lo que llevabas. Fallas salvaciones de FUE y DES. Ataques contra ti tienen Ventaja y a 5 pies son Crítico automático.' },
  { id: 'invisible', name: 'Invisible', desc: 'Ventaja en Iniciativa (2024) y en tus ataques. Los ataques contra ti tienen Desventaja. No te afectan efectos que exijan verte.' },
  { id: 'paralizado', name: 'Paralizado', desc: 'Incapacitado. Fallas salvaciones de FUE y DES. Ataques contra ti tienen Ventaja y a 5 pies son Crítico automático.' },
  { id: 'petrificado', name: 'Petrificado', desc: 'Convertido en piedra, Incapacitado, resistencia a todo daño e inmune a veneno.' },
  { id: 'restringido', name: 'Restringido', desc: 'Velocidad 0. Desventaja en tus ataques y salvaciones de DES. Los ataques contra ti tienen Ventaja.' },
  { id: 'sordo', name: 'Sordo', desc: 'No puedes oír y fallas automáticamente pruebas que requieran oído.' },
  { id: 'cansancio_1', name: 'Cansancio 1', desc: 'Regla 2024: -2 a todas las pruebas d20 y -5 pies de velocidad.' },
  { id: 'cansancio_2', name: 'Cansancio 2', desc: 'Regla 2024: -4 a todas las pruebas d20 y -10 pies de velocidad.' },
  { id: 'cansancio_3', name: 'Cansancio 3', desc: 'Regla 2024: -6 a todas las pruebas d20 y -15 pies de velocidad.' }
];

/**
 * Maestrías de Armas (Novedad principal de D&D 2024)
 */
export const WEAPON_MASTERIES_2024 = [
  { name: 'Cortar (Cleave)', weapons: 'Hacha a dos manos, Alabarda', desc: 'Al golpear cuerpo a cuerpo, puedes hacer un segundo ataque (sin mod. de daño) contra otra criatura a 5 pies de la primera (1/turno).' },
  { name: 'Debilitar (Sap)', weapons: 'Espada larga, Maza, Lucero del alba, Lanza', desc: 'El objetivo tiene Desventaja en su próxima tirada de ataque antes del inicio de tu siguiente turno.' },
  { name: 'Derribar (Topple)', weapons: 'Hacha de batalla, Bastón, Tridente, Martillo de guerra', desc: 'Al golpear, el objetivo hace salvación de CON (CD 8 + BC + mod. ataque) o cae Derribado.' },
  { name: 'Empujar (Push)', weapons: 'Gran garrote, Pica, Ballesta pesada, Martillo', desc: 'Al golpear a una criatura Grande o menor, puedes empujarla hasta 10 pies en línea recta.' },
  { name: 'Hostigar (Vex)', weapons: 'Espada corta, Estoque, Arco corto, Dardo, Hacha de mano', desc: 'Al hacer daño, ganas Ventaja en tu próxima tirada de ataque contra ese objetivo antes del final de tu siguiente turno.' },
  { name: 'Muesca (Nick)', weapons: 'Daga, Cimitarra, Hoz, Martillo ligero', desc: 'El ataque extra de la propiedad Ligera puede hacerse como parte de la acción de Atacar en lugar de gastar tu Acción Adicional (1/turno).' },
  { name: 'Ralentizar (Slow)', weapons: 'Arco largo, Jabalina, Garrote, Látigo, Honda', desc: 'Al hacer daño, reduces la velocidad del objetivo en 10 pies hasta el inicio de tu siguiente turno.' },
  { name: 'Rozar (Graze)', weapons: 'Espadón, Guja', desc: 'Si fallas la tirada de ataque, aun así infliges un daño igual al modificador de característica usado para el ataque.' }
];

/**
 * Acciones de Combate (D&D 2024)
 */
export const ACTIONS_2024 = [
  { name: 'Atacar', desc: 'Realiza un ataque con arma o un golpe desarmado (también permite Apresar o Empujar con salvación en 2024).' },
  { name: 'Magia (Magic)', desc: 'Lanza un conjuro con tiempo de lanzamiento de 1 acción o activa un objeto mágico.' },
  { name: 'Correr (Dash)', desc: 'Ganas movimiento adicional igual a tu velocidad durante este turno.' },
  { name: 'Destrabarse (Disengage)', desc: 'Tu movimiento no provoca Ataques de Oportunidad durante el resto del turno.' },
  { name: 'Esquivar (Dodge)', desc: 'Hasta tu siguiente turno, los ataques contra ti tienen Desventaja y tienes Ventaja en salvaciones de DES.' },
  { name: 'Ayudar (Help)', desc: 'Ayudas a un aliado en una prueba de característica o le das Ventaja en su próximo ataque contra un enemigo a 5 pies de ti.' },
  { name: 'Esconderse (Hide)', desc: 'Prueba de DES (Sigilo) CD 15 (regla 2024) con cobertura o oscuridad para ganar la condición Invisible hasta ser descubierto.' },
  { name: 'Influir (Influence)', desc: 'Intentas cambiar la actitud de un monstruo o PNJ con Engaño, Intimidación, Interpretación, Persuasión o Trato con Animales.' },
  { name: 'Buscar (Search)', desc: 'Prueba de SAB (Medicina, Percepción, Perspicacia o Supervivencia) para notar algo oculto.' },
  { name: 'Estudiar (Study)', desc: 'Prueba de INT (Arcano, Historia, Investigación, Naturaleza o Religión) para recordar o deducir información.' },
  { name: 'Utilizar (Utilize)', desc: 'Usas un objeto no mágico (abrir una puerta trabada, beber una poción es Acción Adicional en 2024!).' },
  { name: 'Preparar (Ready)', desc: 'Defines un detonante y una acción; cuando ocurra, usas tu Reacción para ejecutarla.' }
];

/**
 * Reglas rápidas de mesa 2024
 */
export const QUICK_RULES_2024 = [
  { title: 'Pociones de Curación (2024)', desc: 'Beber una poción o dársela a un aliado adyacente ahora cuesta una Acción Adicional (Bonus Action), ¡no tu acción completa!' },
  { title: 'Inspiración Heroica', desc: 'Puedes gastarla inmediatamente después de tirar cualquier dado para repetir esa tirada (incluso tras ver el fallo). Solo puedes guardar 1 a la vez.' },
  { title: 'Descanso Corto (1 hora)', desc: 'Gasta Dados de Golpe (tira dado + CON por cada uno) para recuperar PG. Recupera rasgos de descanso corto (Brujo, Monje, Segundo Aliento, Forma Salvaje...).' },
  { title: 'Descanso Largo (8 horas)', desc: 'Recuperas TODOS tus PG, TODOS tus espacios de conjuro, TODOS tus Dados de Golpe (novedad 2024), reduces el Cansancio en 1 y los Humanos ganan Inspiración Heroica.' },
  { title: 'Cobertura', desc: 'Media cobertura: +2 a CA y salvaciones de DES. Tres cuartos: +5 a CA y salvaciones de DES. Cobertura total: no puede ser objetivo directo.' },
  { title: 'Tiradas de Salvación de Muerte', desc: 'A 0 PG, tira 1d20 al inicio de tu turno: 10+ es éxito, 9- es fallo. 3 éxitos = estable; 3 fallos = muerte. 20 natural = vuelves con 1 PG; 1 natural = 2 fallos.' },
  { title: 'Dificultad (CD) orientativa', desc: 'Muy fácil: 5 · Fácil: 10 · Media: 15 · Difícil: 20 · Muy difícil: 25 · Casi imposible: 30.' },
  { title: 'Apresar y Empujar (2024)', desc: 'Se declaran como Golpe Desarmado: el objetivo hace salvación de FUE o DES contra CD = 8 + FUE + Bono de Competencia (no es tirada enfrentada).' }
];

/**
 * Explicaciones claras en español de todos los recursos de clase y dotes (D&D 2024)
 * para mostrar en la mesa al pulsar sobre el nombre o el icono "?".
 */
export const RESOURCE_HELP_2024 = [
  {
    match: 'hechicería innata',
    timing: 'Acción Adicional · Dura 1 min · Recarga en Descanso Largo',
    desc: 'Desatas tu magia interior durante 1 minuto: la CD de salvación de tus conjuros de Hechicero sube +1 y tienes Ventaja en todas las tiradas de ataque con tus conjuros de Hechicero.'
  },
  {
    match: 'puntos de suerte',
    timing: 'Sin acción (al tirar d20) · Recarga en Descanso Largo',
    desc: 'Dote Afortunado (2024): gasta 1 punto para darte Ventaja en cualquier prueba d20 (ataque, habilidad o salvación), o para imponer Desventaja a un ataque dirigido contra ti.'
  },
  {
    match: 'segundo aliento',
    timing: 'Acción Adicional · Recarga en Descanso Corto/Largo',
    desc: 'Recuperas 1d10 + tu nivel de Guerrero en Puntos de Golpe. A partir de nivel 2 también puedes gastarlo en Mente Táctica para sumar +1d10 a una prueba de habilidad que acabes de fallar.'
  },
  {
    match: 'acción súbita',
    timing: 'En tu turno (sin acción) · Recarga en Descanso Corto/Largo',
    desc: 'Ganas una Acción extra completa en este turno (Atacar, Correr, Esquivar, Ayudar, Utilizar...). En las reglas 2024 no puede usarse para la acción Magia.'
  },
  {
    match: 'furia',
    timing: 'Acción Adicional · Dura hasta 10 min · Recarga 1 en Corto / todas en Largo',
    desc: 'Ganas Resistencia a daño contundente, perforante y cortante, +2 de daño en ataques de FUE y Ventaja en pruebas y salvaciones de FUE. Se mantiene mientras ataques, forces salvaciones o uses tu Acción Adicional.'
  },
  {
    match: 'inspiración bárdica',
    timing: 'Acción Adicional (60 pies) · Recarga en Descanso Largo (Corto en nv.5+)',
    desc: 'Das un dado de inspiración (1d6; sube a 1d8 en nv.5) a un aliado. Durante 1 hora, cuando ese aliado falle una tirada de ataque, habilidad o salvación, puede tirar este dado y sumarlo para intentar convertir el fallo en éxito.'
  },
  {
    match: 'astucia mágica',
    timing: 'Ritual de 1 minuto · Recarga en Descanso Largo',
    desc: 'Rasgo de Brujo (nv.2): realizas un breve rito de 1 minuto para recuperar hasta la mitad (redondeado arriba) de tus espacios de Magia de Pacto gastados.'
  },
  {
    match: 'canalizar divinidad',
    timing: 'Acción o Acc. Adicional · Recarga 1 en Corto / todas en Largo',
    desc: 'Clérigo: usa Chispa Divina (curas o infliges 1d8 + mod. SAB radiante/necrótico a 30p) o Expulsar No Muertos. Paladín: activa los poderes sagrados de tu Juramento.'
  },
  {
    match: 'forma salvaje',
    timing: 'Acción Adicional (2024) · Recarga 1 en Corto / todas en Largo',
    desc: 'Te transformas en una bestia conocida conservando tus estadísticas mentales y ganando PG temporales iguales a tu nivel de Druida. También puedes gastarlo para invocar un familiar (Compañero Salvaje).'
  },
  {
    match: 'marca del cazador',
    timing: 'Acción Adicional (90 pies, Conc. 1 h) · Recarga en Descanso Largo',
    desc: 'Lanzas Marca del Cazador sin gastar espacio de conjuro: infliges +1d6 de daño de fuerza adicional cada vez que aciertas a tu presa y tienes Ventaja en Percepción/Supervivencia para rastrearla.'
  },
  {
    match: 'recuperación arcana',
    timing: 'Al terminar un Descanso Corto · 1 vez por Descanso Largo',
    desc: 'Recuperas espacios de conjuro gastados cuya suma de niveles sea como máximo la mitad de tu nivel de Mago (redondeado hacia arriba; mínimo un espacio de nivel 1).'
  },
  {
    match: 'puntos de concentración',
    timing: 'Acción Adicional · Recarga en Descanso Corto/Largo',
    desc: 'Disciplina del Monje (nv.2+): gasta 1 punto para Ráfaga de Golpes (2 golpes desarmados extra), Defensa Paciente (Destrabarse + Esquivar) o Paso del Viento (Destrabarse + Correr + doble salto).'
  },
  {
    match: 'imposición de manos',
    timing: 'Acción Adicional (2024) · Toque · Recarga en Descanso Largo',
    desc: 'Tienes una reserva de 5 × nivel de Paladín PG. Como Acción Adicional tocas a una criatura y le curas los PG que quieras de tu reserva (o gastas 5 PG para eliminar el estado Envenenado).'
  },
  {
    match: 'ataque furtivo',
    timing: '1 vez por turno al golpear · Pasivo (no se gasta)',
    desc: 'Indica cuántos dados d6 de daño extra sumas cuando golpeas con un arma Sutil o a distancia teniendo Ventaja, o cuando un aliado tuyo está a 5 pies del objetivo.'
  },
  {
    match: 'puntos de hechicería',
    timing: 'Al lanzar conjuros / Acc. Adicional · Recarga en Descanso Largo',
    desc: 'Permiten activar tus opciones de Metamagia (conjuros acelerados, sutiles, dobles...) o crear espacios de conjuro adicionales.'
  }
];

export function getResourceHelp(res) {
  if (!res) return null;
  if (res.description && res.description.trim()) {
    return {
      timing: res.recharge === 'short' ? 'Recarga en Descanso Corto o Largo' : 'Recarga en Descanso Largo',
      desc: res.description.trim()
    };
  }
  const lower = (res.name || '').toLowerCase();
  const found = RESOURCE_HELP_2024.find(item => lower.includes(item.match));
  if (found) return { timing: found.timing, desc: found.desc };
  return {
    timing: res.recharge === 'short' ? 'Recarga en Descanso Corto o Largo' : 'Recarga en Descanso Largo',
    desc: 'Recurso especial del personaje. Pulsa los círculos para gastar o recuperar usos (puedes añadirle una descripción personalizada en Abrir Hoja → Combate).'
  };
}

