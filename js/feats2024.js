/**
 * Catálogo limpio y estructurado de Dotes D&D 5e (2024) + Progresión por Nivel de las 12 Clases.
 * Categorías oficiales 2024: Origen (Nv.1), Estilo de Combate, Generales (Nv.4+, otorgan +1 característica), Épicas (Nv.19).
 */

export const FEAT_CATEGORIES = {
  origen: { label: 'Dote de Origen', badgeClass: 'tag-gold' },
  estilo: { label: 'Estilo de Combate', badgeClass: 'tag-hero' },
  general: { label: 'Dote General (Nv. 4+)', badgeClass: 'tag-ally' },
  epica: { label: 'Dote Épica (Nv. 19)', badgeClass: 'tag-foe' }
};

export const FEATS_2024 = [
  // ===================== DOTES DE ORIGEN (NV. 1) =====================
  {
    id: 'alerta',
    name: 'Alerta',
    category: 'origen',
    prereq: 'Ninguno',
    abilityOptions: [],
    summary: 'Reaccionas antes que nadie al peligro y coordinas el inicio del combate.',
    bullets: [
      'Sumas tu Bono de Competencia a todas las tiradas de Iniciativa.',
      'Justo tras tirar iniciativa, puedes intercambiar tu resultado con un aliado dispuesto.'
    ]
  },
  {
    id: 'afortunado',
    name: 'Afortunado',
    category: 'origen',
    prereq: 'Ninguno',
    abilityOptions: [],
    summary: 'La suerte te acompaña en los momentos decisivos.',
    bullets: [
      'Tienes tantos Puntos de Suerte como tu Bono de Competencia (se recuperan en Descanso Largo).',
      'Gasta 1 punto para darte Ventaja en una prueba d20, o para imponer Desventaja a un ataque contra ti.'
    ]
  },
  {
    id: 'atacante_salvaje',
    name: 'Atacante Salvaje',
    category: 'origen',
    prereq: 'Ninguno',
    abilityOptions: [],
    summary: 'Tus golpes con armas son especialmente contundentes.',
    bullets: [
      'Una vez por turno al impactar con un arma, tira dos veces los dados de daño del arma y elige el mejor resultado.'
    ]
  },
  {
    id: 'duro',
    name: 'Duro',
    category: 'origen',
    prereq: 'Ninguno',
    abilityOptions: [],
    summary: 'Aumenta considerablemente tu aguante y Puntos de Golpe.',
    bullets: [
      'Tus Puntos de Golpe máximos aumentan en +2 por cada nivel que tengas (y +2 extra cada vez que subas de nivel).'
    ]
  },
  {
    id: 'fabricante',
    name: 'Fabricante',
    category: 'origen',
    prereq: 'Ninguno',
    abilityOptions: [],
    summary: 'Experto en crear y reparar equipo útil para el grupo.',
    bullets: [
      'Competencia con 3 herramientas de artesano diferentes.',
      '20% de descuento al comprar objetos no mágicos.',
      'Tras un Descanso Largo puedes fabricar rápidamente equipo básico (antorchas, cuerda, abrojos, etc.).'
    ]
  },
  {
    id: 'habilidoso',
    name: 'Habilidoso',
    category: 'origen',
    prereq: 'Ninguno',
    abilityOptions: [],
    summary: 'Versatilidad excepcional fuera y dentro del combate.',
    bullets: [
      'Ganas competencia en cualquier combinación de 3 habilidades o herramientas a tu elección.'
    ]
  },
  {
    id: 'iniciado_clerigo',
    name: 'Iniciado en la Magia (Clérigo)',
    category: 'origen',
    prereq: 'Ninguno',
    abilityOptions: [],
    summary: 'Aprendes oraciones y un conjuro divino básico.',
    bullets: [
      'Aprendes 2 trucos de la lista de Clérigo (elige INT, SAB o CAR como característica mágica).',
      'Siempre tienes preparado 1 conjuro de nivel 1 de Clérigo y puedes lanzarlo 1 vez gratis por Descanso Largo.'
    ]
  },
  {
    id: 'iniciado_druida',
    name: 'Iniciado en la Magia (Druida)',
    category: 'origen',
    prereq: 'Ninguno',
    abilityOptions: [],
    summary: 'Aprendes magia elemental y natural básica.',
    bullets: [
      'Aprendes 2 trucos de la lista de Druida (elige INT, SAB o CAR como característica mágica).',
      'Siempre tienes preparado 1 conjuro de nivel 1 de Druida y puedes lanzarlo 1 vez gratis por Descanso Largo.'
    ]
  },
  {
    id: 'iniciado_mago',
    name: 'Iniciado en la Magia (Mago)',
    category: 'origen',
    prereq: 'Ninguno',
    abilityOptions: [],
    summary: 'Aprendes trucos arcanos y un conjuro de nivel 1.',
    bullets: [
      'Aprendes 2 trucos de la lista de Mago (elige INT, SAB o CAR como característica mágica).',
      'Siempre tienes preparado 1 conjuro de nivel 1 de Mago y puedes lanzarlo 1 vez gratis por Descanso Largo.'
    ]
  },
  {
    id: 'musico',
    name: 'Músico',
    category: 'origen',
    prereq: 'Ninguno',
    abilityOptions: [],
    summary: 'Tu música eleva el ánimo del grupo tras cada descanso.',
    bullets: [
      'Competencia con 3 instrumentos musicales.',
      'Al terminar un Descanso Corto o Largo, otorgas Inspiración Heroica a tantos aliados como tu Bono de Competencia.'
    ]
  },
  {
    id: 'pendenciero',
    name: 'Pendenciero de Taberna',
    category: 'origen',
    prereq: 'Ninguno',
    abilityOptions: [],
    summary: 'Peleador nato incluso sin armas en la mano.',
    bullets: [
      'Tus golpes desarmados infligen 1d4 + FUE y puedes repetir cualquier 1 en el dado de daño.',
      'Competencia con armas improvisadas (sillas, botellas, sartenes...).',
      'Una vez por turno, al golpear desarmado puedes empujar al rival 5 pies.'
    ]
  },
  {
    id: 'sanador',
    name: 'Sanador',
    category: 'origen',
    prereq: 'Ninguno',
    abilityOptions: [],
    summary: 'Curas heridas rápidamente usando botiquines de sanador.',
    bullets: [
      'Como Acción, gastas 1 uso de botiquín para que un aliado a 5 pies gaste 1 Dado de Golpe y recupere ese dado + tu Bono de Competencia en PG.',
      'Cuando tiras dados para curar con un conjuro o botiquín, puedes repetir los 1.'
    ]
  },

  // ===================== ESTILOS DE COMBATE =====================
  {
    id: 'estilo_arqueria',
    name: 'Estilo: Arquería',
    category: 'estilo',
    prereq: 'Rasgo Estilo de Combate',
    abilityOptions: [],
    summary: 'Puntería superior con arcos y ballestas.',
    bullets: [
      'Ganas un bonificador de +2 a todas las tiradas de ataque con armas a distancia.'
    ]
  },
  {
    id: 'estilo_defensa',
    name: 'Estilo: Defensa',
    category: 'estilo',
    prereq: 'Rasgo Estilo de Combate',
    abilityOptions: [],
    summary: 'Dominas el uso de tu armadura para desviar golpes.',
    bullets: [
      'Mientras lleves armadura puesta, ganas +1 a tu Clase de Armadura (CA).'
    ]
  },
  {
    id: 'estilo_duelo',
    name: 'Estilo: Duelo',
    category: 'estilo',
    prereq: 'Rasgo Estilo de Combate',
    abilityOptions: [],
    summary: 'Precisión letal combatiendo con arma en una mano y escudo.',
    bullets: [
      'Cuando empuñas un arma cuerpo a cuerpo en una mano y ningún otra arma (puedes llevar escudo), ganas +2 al daño.'
    ]
  },
  {
    id: 'estilo_dos_armas',
    name: 'Estilo: Combate con Dos Armas',
    category: 'estilo',
    prereq: 'Rasgo Estilo de Combate',
    abilityOptions: [],
    summary: 'Aprovechas al máximo tus ataques con arma ligera en la segunda mano.',
    bullets: [
      'Añades tu modificador de característica (FUE o DES) al daño del ataque adicional de armas ligeras.'
    ]
  },
  {
    id: 'estilo_proteccion',
    name: 'Estilo: Protección',
    category: 'estilo',
    prereq: 'Rasgo Estilo de Combate',
    abilityOptions: [],
    summary: 'Interpones tu escudo para salvar a tus compañeros cercanos.',
    bullets: [
      'Reacción (con escudo): cuando atacan a un aliado a 5 pies de ti, impones Desventaja a todos los ataques contra ese aliado hasta el inicio de tu próximo turno (mejorado 2024).'
    ]
  },
  {
    id: 'estilo_lucha_ciegas',
    name: 'Estilo: Lucha a Ciegas',
    category: 'estilo',
    prereq: 'Rasgo Estilo de Combate',
    abilityOptions: [],
    summary: 'Combates sin dificultad en oscuridad o niebla.',
    bullets: [
      'Tienes Vista Ciega (Blindsight) de 10 pies: detectas enemigos ocultos o invisibles a esa distancia.'
    ]
  },

  // ===================== DOTES GENERALES (NV. 4+, +1 CARACTERÍSTICA EN 2024) =====================
  {
    id: 'aplastador',
    name: 'Aplastador (Crusher)',
    category: 'general',
    prereq: 'Nivel 4+',
    abilityOptions: ['str', 'con'],
    summary: 'Controlas el terreno con armas contundentes (martillos, mazas, puños).',
    bullets: [
      '+1 a Fuerza o Constitución (máx. 20).',
      'Una vez por turno al hacer daño contundente, mueves al enemigo 5 pies a un espacio libre.',
      'Si sacas un Crítico contundente, todos los ataques contra ese rival tienen Ventaja hasta tu próximo turno.'
    ]
  },
  {
    id: 'centinela',
    name: 'Centinela (Sentinel)',
    category: 'general',
    prereq: 'Nivel 4+, FUE o DES 13+',
    abilityOptions: ['str', 'dex'],
    summary: 'Impides que los enemigos escapen o ataquen a tus aliados.',
    bullets: [
      '+1 a Fuerza o Destreza (máx. 20).',
      'Puedes hacer un Ataque de Oportunidad cuando un enemigo a 5p se Destraba o ataca a un aliado.',
      'Cuando aciertas un Ataque de Oportunidad, la velocidad del enemigo se reduce a 0 ese turno.'
    ]
  },
  {
    id: 'conjurador_guerra',
    name: 'Conjurador de Guerra (War Caster)',
    category: 'general',
    prereq: 'Nivel 4+, Lanzamiento de Conjuros',
    abilityOptions: ['int', 'wis', 'cha'],
    summary: 'Esencial para mantener conjuros en pleno combate.',
    bullets: [
      '+1 a Inteligencia, Sabiduría o Carisma (máx. 20).',
      'Tienes Ventaja en tiradas de salvación de CON para mantener la Concentración.',
      'Puedes lanzar un conjuro de 1 objetivo como Ataque de Oportunidad y realizar gestos somáticos con armas o escudo.'
    ]
  },
  {
    id: 'cortador',
    name: 'Cortador (Slasher)',
    category: 'general',
    prereq: 'Nivel 4+',
    abilityOptions: ['str', 'dex'],
    summary: 'Frenas y debilitas rivales con espadas y hachas.',
    bullets: [
      '+1 a Fuerza o Destreza (máx. 20).',
      'Una vez por turno al hacer daño cortante, reduces la velocidad del objetivo en 10 pies.',
      'En Crítico cortante, el enemigo tiene Desventaja en ataques hasta tu próximo turno.'
    ]
  },
  {
    id: 'experto_habilidades',
    name: 'Experto en Habilidades (Skill Expert)',
    category: 'general',
    prereq: 'Nivel 4+',
    abilityOptions: ['str', 'dex', 'con', 'int', 'wis', 'cha'],
    summary: 'Te conviertes en especialista en tus habilidades clave.',
    bullets: [
      '+1 a cualquier característica (máx. 20).',
      'Ganas competencia en 1 habilidad nueva.',
      'Ganas Pericia (doble Bono de Competencia) en 1 habilidad en la que ya seas competente.'
    ]
  },
  {
    id: 'francotirador',
    name: 'Francotirador (Sharpshooter)',
    category: 'general',
    prereq: 'Nivel 4+, DES 13+',
    abilityOptions: ['dex'],
    summary: 'Disparos limpios a cualquier distancia y sin penalización por cobertura.',
    bullets: [
      '+1 a Destreza (máx. 20).',
      'Tus ataques a distancia ignoran Media Cobertura (+2) y Tres Cuartos (+5).',
      'Sin Desventaja por disparar a rango largo ni por tener enemigos a 5 pies.'
    ]
  },
  {
    id: 'lider_inspirador',
    name: 'Líder Inspirador (Inspiring Leader)',
    category: 'general',
    prereq: 'Nivel 4+, SAB o CAR 13+',
    abilityOptions: ['wis', 'cha'],
    summary: 'Proteges a todo tu grupo antes de cada aventura con PG temporales.',
    bullets: [
      '+1 a Sabiduría o Carisma (máx. 20).',
      'Tras un Descanso Corto o Largo, das un discurso alentador: hasta 6 aliados ganan PG temporales iguales a tu Nivel + mod. de SAB o CAR.'
    ]
  },
  {
    id: 'maestro_armas_pesadas',
    name: 'Maestro de Armas Pesadas (GWM)',
    category: 'general',
    prereq: 'Nivel 4+, FUE 13+',
    abilityOptions: ['str'],
    summary: 'Renovado 2024: daño extra constante con armas pesadas (espadón, hacha a dos manos, arco largo).',
    bullets: [
      '+1 a Fuerza (máx. 20).',
      'Al golpear con un arma Pesada en tu turno, sumas tu Bono de Competencia al daño (sin penalización al ataque en 2024).',
      'Si sacas Crítico o derrotas a un enemigo, puedes hacer 1 ataque extra como Acción Adicional.'
    ]
  },
  {
    id: 'maestro_escudos',
    name: 'Maestro de Escudos (Shield Master)',
    category: 'general',
    prereq: 'Nivel 4+, Competencia con Escudos',
    abilityOptions: ['str'],
    summary: 'Usas tu escudo para derribar rivales y bloquear bolas de fuego.',
    bullets: [
      '+1 a Fuerza (máx. 20).',
      'Una vez por turno al atacar cuerpo a cuerpo, golpeas con el escudo (Salv. FUE o empuja 5p / cae Derribado).',
      'Si superas una salvación de DES que hace mitad de daño, usas tu Reacción para no recibir ningún daño.'
    ]
  },
  {
    id: 'observador',
    name: 'Observador (Observant)',
    category: 'general',
    prereq: 'Nivel 4+, INT o SAB 13+',
    abilityOptions: ['int', 'wis'],
    summary: 'No se te escapa una trampa, pista ni puerta secreta.',
    bullets: [
      '+1 a Inteligencia o Sabiduría (máx. 20).',
      'Competencia o Pericia en Percepción, Perspicacia o Investigación.',
      'Puedes realizar la acción de Buscar (Search) como Acción Adicional.'
    ]
  },
  {
    id: 'perforador',
    name: 'Perforador (Piercer)',
    category: 'general',
    prereq: 'Nivel 4+',
    abilityOptions: ['str', 'dex'],
    summary: 'Golpes certeros con arcos, estoques, dagas y lanzas.',
    bullets: [
      '+1 a Fuerza o Destreza (máx. 20).',
      'Una vez por turno puedes repetir uno de los dados de daño perforante.',
      'En Crítico perforante, tiras 1 dado de daño adicional del arma.'
    ]
  },
  {
    id: 'rapido',
    name: 'Rápido (Speedy)',
    category: 'general',
    prereq: 'Nivel 4+, DES o CON 13+',
    abilityOptions: ['dex', 'con'],
    summary: 'Te mueves por el campo de batalla como un rayo.',
    bullets: [
      '+1 a Destreza o Constitución (máx. 20).',
      'Tu velocidad aumenta en +10 pies.',
      'El terreno difícil no frena tu acción de Correr y los Ataques de Oportunidad contra ti tienen Desventaja.'
    ]
  },
  {
    id: 'resistente',
    name: 'Resistente (Resilient)',
    category: 'general',
    prereq: 'Nivel 4+',
    abilityOptions: ['str', 'dex', 'con', 'int', 'wis', 'cha'],
    summary: 'Fortalece tu punto débil en tiradas de salvación.',
    bullets: [
      '+1 a la característica elegida (máx. 20).',
      'Ganas competencia en Tiradas de Salvación de esa misma característica.'
    ]
  },
  {
    id: 'tocado_feerico',
    name: 'Tocado por los Feéricos (Fey Touched)',
    category: 'general',
    prereq: 'Nivel 4+',
    abilityOptions: ['int', 'wis', 'cha'],
    summary: 'La magia de las hadas te otorga teletransporte y un conjuro extra.',
    bullets: [
      '+1 a Inteligencia, Sabiduría o Carisma (máx. 20).',
      'Aprendes Paso Brumoso y 1 conjuro de nivel 1 de Adivinación o Encantamiento (1 uso gratis/Descanso Largo cada uno).'
    ]
  },
  {
    id: 'telequinetico',
    name: 'Telequinético (Telekinetic)',
    category: 'general',
    prereq: 'Nivel 4+',
    abilityOptions: ['int', 'wis', 'cha'],
    summary: 'Mueves objetos y empujas enemigos con el poder de la mente.',
    bullets: [
      '+1 a Inteligencia, Sabiduría o Carisma (máx. 20).',
      'Aprendes Mano de Mago (invisible, +30 pies de alcance si ya la tenías).',
      'Como Acción Adicional, empujas o atraes 5 pies a una criatura a 30p (Salvación de FUE).'
    ]
  },

  // ===================== DOTES ÉPICAS (NV. 19 EN 2024) =====================
  {
    id: 'epica_combate',
    name: 'Don de la Destreza en Combate',
    category: 'epica',
    prereq: 'Nivel 19+',
    abilityOptions: ['str', 'dex', 'con', 'int', 'wis', 'cha'],
    summary: 'Dote Épica 2024: nunca fallas el golpe crucial.',
    bullets: [
      '+1 a cualquier característica (máx. 30).',
      'Cuando fallas una tirada de ataque, puedes decidir que impacta automáticamente (1 vez por turno).'
    ]
  },
  {
    id: 'epica_recuperacion',
    name: 'Don de la Recuperación',
    category: 'epica',
    prereq: 'Nivel 19+',
    abilityOptions: ['str', 'dex', 'con', 'int', 'wis', 'cha'],
    summary: 'Dote Épica 2024: reserva de curación heroica y resistencia ante la muerte.',
    bullets: [
      '+1 a cualquier característica (máx. 30).',
      'Reserva de 10d10 PG para curarte como Acción Adicional y 1/Descanso Largo vuelves a la mitad de tus PG si caerías a 0.'
    ]
  },
  {
    id: 'epica_destino',
    name: 'Don del Destino',
    category: 'epica',
    prereq: 'Nivel 19+',
    abilityOptions: ['str', 'dex', 'con', 'int', 'wis', 'cha'],
    summary: 'Dote Épica 2024: alteras el destino de aliados y enemigos.',
    bullets: [
      '+1 a cualquier característica (máx. 30).',
      'Añades o restas 2d4 a cualquier prueba d20 de una criatura a 60 pies (recarga en Descanso Corto/Largo o al tirar iniciativa).'
    ]
  }
];

export const FEAT_MAP = Object.fromEntries(FEATS_2024.map(f => [f.id, f]));

/**
 * Niveles en los que cada clase elige Mejora de Característica (ASI) o Dote General (D&D 2024).
 */
export function isFeatLevel(classId, level) {
  const lv = Number(level);
  if ([4, 8, 12, 16, 19].includes(lv)) return true;
  if (classId === 'guerrero' && [6, 14].includes(lv)) return true;
  if (classId === 'picaro' && lv === 10) return true;
  return false;
}

/**
 * Indica si la clase elige Estilo de Combate al alcanzar este nivel.
 */
export function isFightingStyleLevel(classId, level) {
  return (classId === 'paladin' || classId === 'explorador') && Number(level) === 2;
}

/**
 * Rasgos clave desbloqueados por nivel (2..10+) para las 12 clases del Manual del Jugador 2024.
 */
export const CLASS_PROGRESSION_2024 = {
  barbaro: {
    2: ['Sentido del Peligro (ventaja en salvaciones de DES)', 'Ataque Temerario (ventaja en ataques de FUE)'],
    3: ['Subclase de Bárbaro (Senda)', 'Conocimiento Primigenio (+1 habilidad y usar FUE en habilidades de rastreo/sigilo en Furia)'],
    4: ['Dote o Mejora de Característica (+2 / +1,+1)', 'Maestría de Armas (+1 arma)'],
    5: ['Ataque Extra (2 ataques por acción)', 'Movimiento Rápido (+10 pies velocidad)'],
    6: ['Rasgo de Subclase'],
    7: ['Instinto Feral (ventaja en Iniciativa)', 'Salto Instintivo'],
    8: ['Dote o Mejora de Característica'],
    9: ['Golpe Brutal (+1d10 y efectos tácticos)'],
    10: ['Rasgo de Subclase']
  },
  bardo: {
    2: ['Pericia (2 habilidades)', 'Aprendiz de Todo (+mitad BC a pruebas sin competencia)'],
    3: ['Subclase de Bardo (Colegio)', 'Conjuros de Nivel 2'],
    4: ['Dote o Mejora de Característica', '+1 Truco'],
    5: ['Fuente de Inspiración (recupera Inspiración Bárdica en Descanso Corto, dado sube a 1d8)', 'Conjuros de Nivel 3'],
    6: ['Rasgo de Subclase'],
    7: ['Contraencanto (Reacción contra Hechizado/Asustado)', 'Conjuros de Nivel 4'],
    8: ['Dote o Mejora de Característica'],
    9: ['Pericia (+2 habilidades)', 'Conjuros de Nivel 5'],
    10: ['Secretos Mágicos (conjuros de Clérigo, Druida o Mago)', 'Inspiración Bárdica 1d10']
  },
  brujo: {
    2: ['Astucia Mágica (recupera mitad de espacios de Pacto 1/día)', '+2 Invocaciones Sobrenaturales (3 total)'],
    3: ['Subclase de Brujo (Patrón)', 'Espacios de Pacto suben a Nivel 2'],
    4: ['Dote o Mejora de Característica', '+1 Truco'],
    5: ['Espacios de Pacto suben a Nivel 3', '+2 Invocaciones (5 total)'],
    6: ['Rasgo de Subclase'],
    7: ['Espacios de Pacto suben a Nivel 4', '+1 Invocación'],
    8: ['Dote o Mejora de Característica'],
    9: ['Contactar con el Patrón', 'Espacios de Pacto suben a Nivel 5'],
    10: ['Rasgo de Subclase', '+1 Truco']
  },
  clerigo: {
    2: ['Canalizar Divinidad (Chispa Divina: curar o dañar 1d8+SAB / Expulsar No Muertos)'],
    3: ['Subclase de Clérigo (Dominio)', 'Conjuros de Nivel 2'],
    4: ['Dote o Mejora de Característica', '+1 Truco'],
    5: ['Abrasar No Muertos', 'Conjuros de Nivel 3'],
    6: ['Rasgo de Subclase', 'Canalizar Divinidad (+1 uso)'],
    7: ['Golpes Benditos (daño extra en armas o trucos)', 'Conjuros de Nivel 4'],
    8: ['Dote o Mejora de Característica'],
    9: ['Conjuros de Nivel 5'],
    10: ['Intervención Divina (lanzar cualquier conjuro de Clérigo nv.5 o menor sin espacio 1/día)']
  },
  druida: {
    2: ['Forma Salvaje (2 usos, Acción Adicional en 2024)', 'Compañero Salvaje (Encontrar Familiar con Forma Salvaje)'],
    3: ['Subclase de Druida (Círculo)', 'Conjuros de Nivel 2'],
    4: ['Dote o Mejora de Característica', '+1 Truco'],
    5: ['Resurgimiento Salvaje', 'Conjuros de Nivel 3'],
    6: ['Rasgo de Subclase'],
    7: ['Furia Elemental (daño elemental en armas o trucos)', 'Conjuros de Nivel 4'],
    8: ['Dote o Mejora de Característica'],
    9: ['Conjuros de Nivel 5'],
    10: ['Rasgo de Subclase']
  },
  explorador: {
    2: ['Habilidoso (1 Pericia + 2 idiomas)', 'Dote de Estilo de Combate'],
    3: ['Subclase de Explorador'],
    4: ['Dote o Mejora de Característica'],
    5: ['Ataque Extra (2 ataques por acción)', 'Conjuros de Nivel 2'],
    6: ['Nómada (+10 pies velocidad, trepar y nadar)'],
    7: ['Rasgo de Subclase'],
    8: ['Dote o Mejora de Característica'],
    9: ['Pericia (+2 habilidades)', 'Conjuros de Nivel 3'],
    10: ['Incansable (PG temporales con Acción y reduce Cansancio en Descanso Corto)']
  },
  guerrero: {
    2: ['Acción Súbita (1 acción adicional completa, 1/Descanso Corto)', 'Mente Táctica (+1d10 con Segundo Aliento a pruebas fallidas)'],
    3: ['Subclase de Guerrero'],
    4: ['Dote o Mejora de Característica', 'Maestría de Armas (4 armas)'],
    5: ['Ataque Extra (2 ataques por acción)', 'Desplazamiento Táctico (mover mitad velocidad sin AO al usar Segundo Aliento)'],
    6: ['Dote o Mejora de Característica (extra de Guerrero)'],
    7: ['Rasgo de Subclase'],
    8: ['Dote o Mejora de Característica'],
    9: ['Indomable (repetir salvación + nivel)', 'Maestro Táctico (cambiar Maestría al atacar)'],
    10: ['Rasgo de Subclase']
  },
  hechicero: {
    2: ['Fuente de Magia (Puntos de Hechicería = nivel)', 'Metamagia (2 opciones)'],
    3: ['Subclase de Hechicero', 'Conjuros de Nivel 2'],
    4: ['Dote o Mejora de Característica', '+1 Truco'],
    5: ['Restauración Hechicera (recupera Puntos de Hechicería en Descanso Corto)', 'Conjuros de Nivel 3'],
    6: ['Rasgo de Subclase'],
    7: ['Hechicería Encarnada', 'Conjuros de Nivel 4'],
    8: ['Dote o Mejora de Característica'],
    9: ['Conjuros de Nivel 5'],
    10: ['Metamagia (+2 opciones)', '+1 Truco']
  },
  mago: {
    2: ['Erudito (Pericia en 1 habilidad académica: Arcano, Historia, Investigación, Medicina, Naturaleza o Religión)'],
    3: ['Subclase de Mago (Tradición)', 'Conjuros de Nivel 2'],
    4: ['Dote o Mejora de Característica', '+1 Truco'],
    5: ['Memorizar Conjuro (cambiar 1 conjuro preparado en Descanso Corto)', 'Conjuros de Nivel 3'],
    6: ['Rasgo de Subclase'],
    7: ['Conjuros de Nivel 4'],
    8: ['Dote o Mejora de Característica'],
    9: ['Conjuros de Nivel 5'],
    10: ['Rasgo de Subclase', '+1 Truco']
  },
  monje: {
    2: ['Concentración del Monje (Puntos de Concentración = nivel: Ráfaga de Golpes, Defensa Paciente, Paso del Viento)', 'Movimiento sin Armadura (+10p vel.)', 'Metabolismo Asombroso'],
    3: ['Subclase de Monje', 'Desviar Ataques (Reacción: reduce cualquier daño de ataque en 1d10+DES+nivel en 2024)'],
    4: ['Dote o Mejora de Característica', 'Caída Lenta'],
    5: ['Ataque Extra (2 ataques)', 'Artes Marciales sube a 1d8', 'Golpe Aturdidor'],
    6: ['Rasgo de Subclase', 'Golpes Potenciados (daño de fuerza)'],
    7: ['Evasión (0 daño en salvaciones de DES exitosas)'],
    8: ['Dote o Mejora de Característica'],
    9: ['Movimiento Acrobático (correr por paredes y agua)'],
    10: ['Disciplina Elevada', 'Ráfaga de Golpes mejorada']
  },
  paladin: {
    2: ['Castigo Divino siempre preparado (1 lanzamiento gratis/Descanso Largo)', 'Dote de Estilo de Combate'],
    3: ['Subclase de Paladín (Juramento)', 'Canalizar Divinidad (2 usos)'],
    4: ['Dote o Mejora de Característica'],
    5: ['Ataque Extra (2 ataques)', 'Corcel Fiel (Encontrar Corcel siempre preparado)', 'Conjuros de Nivel 2'],
    6: ['Aura de Protección (+mod. CAR a todas las salvaciones de aliados a 10 pies)'],
    7: ['Rasgo de Subclase'],
    8: ['Dote o Mejora de Característica'],
    9: ['Abjurar Enemigos', 'Conjuros de Nivel 3'],
    10: ['Aura de Coraje (inmunidad a Asustado a 10 pies)']
  },
  picaro: {
    2: ['Acción Astuta (Correr, Destrabarse o Esconderse como Acción Adicional)'],
    3: ['Subclase de Pícaro', 'Ataque Furtivo sube a 2d6', 'Apuntar Firme (Acción Adicional: Ventaja si no te mueves)'],
    4: ['Dote o Mejora de Característica'],
    5: ['Golpe Astuto (gastar 1d6 de Furtivo para Envenenar, Derribar o Retirarse)', 'Esquiva Asombrosa (Reacción: mitad de daño)', 'Ataque Furtivo sube a 3d6'],
    6: ['Pericia (+2 habilidades)'],
    7: ['Evasión', 'Talento Fiable (mínimo 10 en dado de habilidades competentes)', 'Ataque Furtivo sube a 4d6'],
    8: ['Dote o Mejora de Característica'],
    9: ['Rasgo de Subclase', 'Ataque Furtivo sube a 5d6'],
    10: ['Dote o Mejora de Característica (extra de Pícaro)']
  }
};

export function getLevelFeatures(classId, level) {
  const lv = Number(level);
  const byClass = CLASS_PROGRESSION_2024[classId]?.[lv];
  if (byClass) return byClass;
  const fallback = [];
  if (isFeatLevel(classId, lv)) {
    fallback.push(lv === 19 ? 'Dote Épica (Nv. 19) o Mejora de Característica' : 'Dote General o Mejora de Característica');
  }
  fallback.push(`Rasgos de ${classId} de Nivel ${lv} (revisa el Manual 2024)`);
  return fallback;
}
