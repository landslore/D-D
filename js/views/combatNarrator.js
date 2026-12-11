/**
 * Motor de Resolución de Turno y Narrador Novelesco para la Mesa (D&D 5e 2024)
 * - Extrae automáticamente ataques de enemigos desde sus notas/bloques de estadísticas.
 * - Indica exactamente qué dado físico tirar (d20 + bono vs CA efectiva con cobertura, o Salvación vs CD).
 * - Genera narraciones vívidas, variadas y novelescas en español para leer en voz alta a la familia.
 */
import { abilityMod } from '../utils.js';

export function classifyWeaponKind(name = '', damageText = '') {
  const txt = `${name} ${damageText}`.toLowerCase();
  if (/curar|curaci[oó]n|poci[oó]n|imposici[oó]n|sanar|baya/.test(txt)) return 'heal';
  if (/arco|ballesta|flecha|virote/.test(txt)) return 'arrow';
  if (/jabalina|lanza|hacha de mano|dardo|honda|piedra|arroj/.test(txt)) return 'thrown';
  if (/fuego|llama|ardiente|abrasador|chispa|ígne/.test(txt)) return 'fire';
  if (/escarcha|fr[ií]o|hielo|helad/.test(txt)) return 'cold';
  if (/rel[aá]mpago|trueno|electriz|rayo/.test(txt)) return 'lightning';
  if (/radiante|sagrad|divin|estelar|lunar|castigo/.test(txt)) return 'radiant';
  if (/proyectil|sobrenatural|fuerza|ps[ií]quic|necr[oó]tic|[aá]cid|burbuja|burla|susurro/.test(txt)) return 'magic';
  if (/mordisco|colmillo|fauces/.test(txt)) return 'bite';
  if (/daga|estoque|espada corta|pico|picotazo|aguij/.test(txt)) return 'dagger';
  if (/martillo|maza|bast[oó]n|garrote|pu[nñ]o|desarmad|escoba|golpe|contundente/.test(txt)) return 'blunt';
  if (/espada|cimitarra|hacha|hoz|guja|alabarda|garra|cortante/.test(txt)) return 'slash';
  return 'slash';
}

export function isRangedAction(name = '', damageText = '', rangeText = '') {
  const txt = `${name} ${damageText} ${rangeText}`.toLowerCase();
  if (/arco|ballesta|jabalina|honda|dardo|piedra|distancia|descarga|rayo|saeta|proyectil|orbe|llama|varita|chispa|burla|60p|90p|120p|30p/.test(txt)) {
    return true;
  }
  return false;
}

/**
 * Extrae ataques listos para usar desde la nota/ficha de un enemigo.
 * Ej: "CA 13 · PG 7 · Cimitarra +4 (1d6+2) o Arco corto +4 (1d6+2)."
 */
export function parseEnemyAttacks(note = '') {
  const attacks = [];
  if (!note) return attacks;

  // Patrón 1: "Nombre +X (1d6+2 ...)"
  const rxParen = /([A-ZÁÉÍÓÚÑa-záéíóúñ][A-ZÁÉÍÓÚÑa-záéíóúñ\s]{1,28}?)\s*\+(\d+)\s*\(([^)]+)\)/g;
  let m;
  while ((m = rxParen.exec(note)) !== null) {
    let rawName = m[1].trim();
    // Limpiar conectores iniciales ("o ", "y ", "2 ataques de ")
    rawName = rawName.replace(/^(o|y|con|de|ataques de|ataque de)\s+/i, '').trim();
    rawName = rawName.replace(/^\d+\s+ataques?\s+de\s+/i, '').trim();
    if (!rawName || /^(CA|PG|Vel|CD)$/i.test(rawName)) continue;
    const bonus = parseInt(m[2], 10) || 0;
    const inside = m[3].trim();
    // Extraer expresión de daño ej. "1d6+2 perforante"
    const dmgMatch = inside.match(/\d+d\d+(?:\s*[+-]\s*\d+)?(?:\s+[a-záéíóúñ]+)?/i);
    const damage = dmgMatch ? dmgMatch[0].trim() : inside;
    attacks.push({
      id: `enemy-atk-${attacks.length}`,
      name: rawName.charAt(0).toUpperCase() + rawName.slice(1),
      bonus,
      damage,
      rangeType: isRangedAction(rawName, inside) ? 'ranged' : 'melee',
      weaponKind: classifyWeaponKind(rawName, inside),
      mastery: ''
    });
  }

  // Patrón 2: "Ataque: +5, 1d4+3 perforante"
  if (attacks.length === 0) {
    const m2 = note.match(/Ataque:\s*\+(\d+)[,\s]+(\d+d\d+(?:\s*[+-]\s*\d+)?(?:\s+[a-záéíóúñ]+)?)/i);
    if (m2) {
      attacks.push({
        id: 'enemy-atk-0',
        name: 'Ataque principal',
        bonus: parseInt(m2[1], 10) || 0,
        damage: m2[2].trim(),
        rangeType: 'melee',
        weaponKind: classifyWeaponKind(note, m2[2]),
        mastery: ''
      });
    }
  }

  // Fallback amigable si el enemigo fue creado manualmente sin texto de ataques
  if (attacks.length === 0) {
    attacks.push(
      { id: 'enemy-melee', name: 'Ataque cuerpo a cuerpo', bonus: 3, damage: '1d6+1', rangeType: 'melee', weaponKind: 'slash', mastery: '' },
      { id: 'enemy-ranged', name: 'Ataque a distancia', bonus: 3, damage: '1d6+1', rangeType: 'ranged', weaponKind: 'arrow', mastery: '' }
    );
  }

  return attacks;
}

/**
 * Clasifica cómo se resuelve un conjuro de D&D 2024 en mesa:
 * 'attack' (tira d20+ataque vs CA), 'save' (objetivo tira d20 vs CD), 'autohit', 'heal', o 'utility'.
 */
export function analyzeSpellAction(spell, hero) {
  const sum = spell.summary || '';
  const spellAb = hero?.spellAbility || 'int';
  const mod = hero ? abilityMod(hero.abilities?.[spellAb] ?? 10) : 2;
  const modStr = mod >= 0 ? `+${mod}` : `${mod}`;

  if (spell.id === 'proyectil-magico') {
    return {
      mode: 'autohit',
      damageExpr: '3d4+3 fuerza (3 dardos)',
      weaponKind: 'magic'
    };
  }

  if (/restaura|cura|recuperan/i.test(sum) && /curar|curaci[oó]n|vitalidad/i.test(spell.name)) {
    const dice = sum.match(/\d+d\d+/i)?.[0] || '2d8';
    const hasMod = /mod/i.test(sum);
    return {
      mode: 'heal',
      healExpr: hasMod ? `${dice}${modStr} PG` : `${dice} PG`,
      weaponKind: 'heal'
    };
  }

  if (/ataque\s+(a distancia|cuerpo a cuerpo|con arma)/i.test(sum)) {
    const dmg = sum.match(/\d+d\d+(?:\s*[+-]\s*\d+)?(?:\s+de\s+da[nñ]o\s+de\s+[a-záéíóúñ]+|\s+[a-záéíóúñ]+)?/i)?.[0] || '1d8';
    return {
      mode: 'attack',
      damageExpr: dmg.replace(/de da[nñ]o de /i, ''),
      weaponKind: classifyWeaponKind(spell.name, sum)
    };
  }

  const saveMatch = sum.match(/Salvaci[oó]n\s+de\s+(FUE|DES|CON|INT|SAB|CAR)/i);
  if (saveMatch) {
    const dmg = sum.match(/\d+d\d+(?:\s*[+-]\s*\d+)?(?:\s+de\s+da[nñ]o\s+de\s+[a-záéíóúñ]+|\s+[a-záéíóúñ]+)?/i)?.[0] || '';
    const halfOnSave = /mitad si supera/i.test(sum);
    return {
      mode: 'save',
      saveAbility: saveMatch[1].toUpperCase(),
      damageExpr: dmg ? dmg.replace(/de da[nñ]o de /i, '') : '',
      halfOnSave,
      weaponKind: classifyWeaponKind(spell.name, sum)
    };
  }

  return {
    mode: 'utility',
    damageExpr: '',
    weaponKind: classifyWeaponKind(spell.name, sum)
  };
}

function pickRandom(arr, avoidText = '') {
  if (!arr || arr.length === 0) return '';
  if (arr.length === 1) return arr[0];
  const pool = arr.filter(x => x !== avoidText);
  const chosen = pool.length > 0 ? pool : arr;
  return chosen[Math.floor(Math.random() * chosen.length)];
}

function fill(template, vars) {
  return template
    .replaceAll('{A}', vars.A || 'El atacante')
    .replaceAll('{T}', vars.T || 'el objetivo')
    .replaceAll('{W}', vars.W || 'su ataque')
    .replaceAll('{D}', String(vars.D ?? ''))
    .replaceAll('{S}', vars.S || 'DES');
}

/**
 * Genera una frase novelesca en español adaptada al arma/conjuro, resultado, cobertura y gravedad.
 */
export function generateNarrative({
  outcome, // 'fumble' | 'miss' | 'hit' | 'crit' | 'kill' | 'save_fail' | 'save_pass' | 'heal' | 'buff' | 'quick'
  attackerName,
  targetName,
  actionName,
  weaponKind = 'slash',
  damage = 0,
  coverLevel = 'none',
  saveAbility = 'DES',
  previousText = ''
}) {
  const vars = {
    A: attackerName,
    T: targetName || 'su rival',
    W: actionName,
    D: damage,
    S: saveAbility
  };

  // --- PIFIA (1 NATURAL) ---
  if (outcome === 'fumble') {
    const fumbles = {
      arrow: [
        '¡Pifia! La cuerda del arco de {A} resbala entre sus dedos y la flecha sale disparada hacia el techo, rebotando de forma cómica lejos de {T}.',
        'A {A} se le engancha la pluma de la flecha al tensar; el disparo sale torcido y se clava en el suelo a medio camino de {T}.'
      ],
      magic: [
        '¡Chispas descontroladas! {A} tropieza al pronunciar la última sílaba de {W} y el conjuro estalla en una nube inofensiva de humo colorido lejos de {T}.',
        'La magia de {W} se escapa de las manos de {A} haciendo un silbido agudo y se desvanece sin rozar siquiera a {T}.'
      ],
      default: [
        '¡Pifia! {A} calcula mal la distancia con {W}, pierde el equilibrio un instante y golpea el aire mientras {T} aprovecha para apartarse.',
        '{A} lanza un ataque demasiado precipitado con {W}; el golpe resbala aparatosamente y queda completamente abierto por un segundo.'
      ]
    };
    const pool = fumbles[weaponKind] || (['fire', 'cold', 'lightning', 'radiant'].includes(weaponKind) ? fumbles.magic : fumbles.default);
    return fill(pickRandom(pool, previousText), vars);
  }

  // --- FALLO POR COBERTURA ---
  if (outcome === 'miss' && (coverLevel === 'half' || coverLevel === 'three_quarters')) {
    const coverMisses = {
      arrow: [
        'La flecha sale silbando del arco de {A} hacia {T}, ¡pero se clava con un golpe seco justo en la cobertura que lo protegía!',
        'El disparo de {A} llevaba una puntería temible, pero {T} se agacha detrás de su cobertura y la flecha astilla el obstáculo a un palmo de su rostro.'
      ],
      default: [
        '{A} lanza {W} directo hacia {T}, pero la cobertura del terreno detiene el ataque con un impacto sonoro justo a tiempo.',
        '¡Salvado por el entorno! El ataque de {A} con {W} choca contra el obstáculo intermedio mientras {T} sonríe aliviado tras su resguardo.'
      ]
    };
    const pool = weaponKind === 'arrow' ? coverMisses.arrow : coverMisses.default;
    return fill(pickRandom(pool, previousText), vars);
  }

  // --- FALLO NORMAL ---
  if (outcome === 'miss') {
    const misses = {
      arrow: [
        'La flecha sale silbando del arco de {A} hacia {T}, pero este logra esquivarla y le pasa demasiado cerca de la cabeza como para creer que el combate va a ser sencillo.',
        '{A} suelta la cuerda con precisión, pero {T} gira el hombro en el último suspiro y el proyectil se clava temblando justo detrás de él.',
        'Un silbido agudo cruza el campo de batalla: la flecha de {A} roza la capa de {T} sin llegar a herirlo.'
      ],
      thrown: [
        '{A} arroja {W} girando por el aire hacia {T}, pero este da un paso lateral ágil y el arma pasa de largo golpeando las piedras.',
        'El lanzamiento de {A} con {W} obliga a {T} a agacharse de golpe; ¡por centímetros no le da de lleno!'
      ],
      slash: [
        '{A} traza un tajo veloz con {W}, pero {T} interpone su defensa a tiempo y las armas chocan soltando una lluvia de chispas.',
        'El filo de {W} pasa zumbando frente al pecho de {T}, que retrocede un paso con el pulso acelerado.'
      ],
      blunt: [
        '{A} descarga un golpe poderoso con {W}, pero {T} se desliza a un lado y el impacto retumba contra el suelo levantando polvo.',
        'El envite de {A} con {W} resbala sobre la armadura de {T} con un estruendo metálico sin lograr abrir brecha.'
      ],
      dagger: [
        '{A} busca un hueco rápido con {W}, pero {T} adivina la finta y desvía la hoja en el último instante.',
        'La estocada veloz de {A} con {W} rasga apenas la ropa de {T} sin llegar a alcanzar carne.'
      ],
      bite: [
        '{A} se abalanza enseñando los colmillos hacia {T}, pero este aparta el brazo justo a tiempo y las mandíbulas se cierran en el vacío.',
        'Las fauces de {A} chasquean a pocos dedos de {T}, que logra mantenerlo a raya con un movimiento rápido.'
      ],
      fire: [
        'Una lengua de fuego brota de las manos de {A} con {W}, pero {T} se lanza hacia un lado sintiendo apenas el calor abrasador en las mejillas.',
        'El destello ígneo de {W} ilumina la sala, pero pasa rozando a {T} y chamusca únicamente el suelo tras él.'
      ],
      cold: [
        'Un rayo helado de {W} cruza el aire desde {A}, pero {T} salta fuera de su trayectoria mientras una fina capa de escarcha cubre las piedras.',
        'El frío cortante de {W} silba junto a {T}, que logra esquivarlo antes de quedar entumecido.'
      ],
      lightning: [
        'Un arco eléctrico crepita desde {A} con {W}, pero se desvía a tierra con un chasquido ensordecedor a un paso de {T}.'
      ],
      radiant: [
        'Un haz de luz dorada de {W} desciende sobre {T}, pero este logra apartarse de un salto antes de que el resplandor le alcance.'
      ],
      magic: [
        'La descarga arcana de {W} cruza la distancia zumbando, pero {T} se agacha a tiempo y la energía se disipa en chispas brillantes.'
      ]
    };
    const pool = misses[weaponKind] || misses.slash;
    return fill(pickRandom(pool, previousText), vars);
  }

  // --- GOLPE FINAL QUE DERROTA AL OBJETIVO (0 PG) ---
  if (outcome === 'kill') {
    const kills = {
      arrow: [
        '¡Disparo decisivo! La flecha de {A} vuela implacable, impacta de lleno en {T} por {D} de daño y lo deja fuera de combate al instante.',
        'Con pulso de acero, {A} suelta la cuerda: la flecha alcanza a {T} ({D} de daño), que deja caer su arma y se desploma derrotado.'
      ],
      fire: [
        '¡Llamarada definitiva! {W} de {A} envuelve a {T} por {D} de daño, dejándolo humeante y completamente derrotado sobre el terreno.'
      ],
      magic: [
        'La energía pura de {W} lanzada por {A} golpea a {T} con un estallido resplandeciente ({D} de daño) y pone fin a su resistencia.'
      ],
      default: [
        '¡Golpe final! {A} descarga {W} con una determinación imparable sobre {T} ({D} de daño), que tambalea un paso y cae derrotado.',
        '¡Victoria en este duelo! Con un movimiento digno de leyenda, {A} acierta con {W} por {D} de daño y derriba definitivamente a {T}.'
      ]
    };
    const pool = kills[weaponKind] || kills.default;
    return fill(pickRandom(pool, previousText), vars);
  }

  // --- IMPACTO CRÍTICO (20 NATURAL) ---
  if (outcome === 'crit') {
    const crits = {
      arrow: [
        '¡IMPACTO CRÍTICO! La flecha de {A} silba como un rayo y acierta en el punto exacto de {T}, infligiendo {D} puntos de daño demoledor.',
        '¡Tiro perfecto! El disparo de {A} atraviesa toda defensa y sacude a {T} con {D} de daño brutal.'
      ],
      fire: [
        '¡CRÍTICO ABRASADOR! {W} de {A} estalla con furia volcánica sobre {T}, haciéndole {D} puntos de daño espectacular.'
      ],
      magic: [
        '¡CRÍTICO ARCANO! La magia de {W} lanzada por {A} brilla con intensidad cegadora e impacta a {T} por {D} de daño asombroso.'
      ],
      default: [
        '¡GOLPE CRÍTICO! {A} encuentra la brecha perfecta con {W} y asesta un golpe magistral a {T} por {D} puntos de daño.',
        '¡Asombroso! Con una precisión digna de héroes, {A} impacta de lleno con {W} sobre {T} causando {D} de daño tremendo.'
      ]
    };
    const pool = crits[weaponKind] || crits.default;
    return fill(pickRandom(pool, previousText), vars);
  }

  // --- IMPACTO NORMAL ---
  if (outcome === 'hit') {
    const hits = {
      arrow: [
        'La flecha de {A} corta el aire con un silbido limpio y se clava certera sobre {T}, infligiendo {D} puntos de daño.',
        '¡Buen disparo! El proyectil de {A} supera la guardia de {T} y le arranca {D} de daño con un golpe seco.'
      ],
      thrown: [
        '{A} lanza {W} con fuerza: gira en el aire e impacta de lleno en {T}, causándole {D} de daño.'
      ],
      slash: [
        'El acero de {A} destella en un arco rápido: {W} abre paso en la defensa de {T} y le inflige {D} puntos de daño.',
        '{A} presiona con {W} y logra conectar un tajo firme sobre {T} por {D} de daño.'
      ],
      blunt: [
        '¡Impacto contundente! {W} de {A} golpea con fuerza sorda a {T}, haciéndole retroceder con {D} de daño.',
        '{A} descarga todo su impulso con {W} y sacude a {T} con un golpe sólido de {D} de daño.'
      ],
      dagger: [
        'Con un movimiento relámpago, {A} cuela {W} por un hueco en la guardia de {T} infligiendo {D} de daño preciso.'
      ],
      bite: [
        '{A} se lanza con ferocidad y hunde los colmillos en {T}, causándole {D} puntos de daño antes de retroceder gruñendo.'
      ],
      fire: [
        'Las llamas de {W} brotan de las manos de {A} e impactan de lleno en {T} por {D} puntos de daño ardiente.'
      ],
      cold: [
        'El destello gélido de {W} golpea a {T} por {D} de daño helado, cubriendo su armadura de escarcha crujiente.'
      ],
      lightning: [
        'Un relámpago azulado de {W} sacude a {T} de pies a cabeza infligiendo {D} puntos de daño eléctrico.'
      ],
      radiant: [
        'Un estallido de luz dorada de {W} envuelve a {T}, quemando las sombras con {D} puntos de daño radiante.'
      ],
      magic: [
        'La energía mágica de {W} lanzada por {A} golpea infaliblemente a {T} por {D} puntos de daño arcano.'
      ]
    };
    const pool = hits[weaponKind] || hits.slash;
    return fill(pickRandom(pool, previousText), vars);
  }

  // --- SALVACIÓN FALLADA / SUPERADA ---
  if (outcome === 'save_fail') {
    if (damage > 0) {
      return fill(pickRandom([
        '{T} no logra resistir la salvación de {S}: {W} de {A} lo alcanza de lleno causándole {D} puntos de daño.',
        'La magia de {W} sorprende a {T} (falla salvación de {S}) y lo golpea con toda su fuerza por {D} de daño.'
      ], previousText), vars);
    }
    return fill(pickRandom([
      '{T} falla su tirada de salvación de {S} y cae de lleno bajo el efecto mágico de {W} lanzado por {A}.',
      'El conjuro {W} de {A} envuelve a {T}, que no consigue resistirlo (falla {S}) y sufre sus efectos.'
    ], previousText), vars);
  }

  if (outcome === 'save_pass') {
    if (damage > 0) {
      return fill(pickRandom([
        '{T} reacciona con reflejos rápidos (supera {S}) y esquiva lo peor de {W} de {A}, recibiendo solo {D} de daño reducido.',
        '¡Por los pelos! {T} supera la salvación de {S} ante {W}, mitigando el golpe hasta {D} puntos de daño.'
      ], previousText), vars);
    }
    return fill(pickRandom([
      '{T} aprieta los dientes y resiste el efecto de {W} lanzado por {A} (supera salvación de {S}) sin sufrir consecuencias.',
      'El conjuro {W} de {A} chispea alrededor de {T}, pero este logra sacudírselo de encima (supera {S}).'
    ], previousText), vars);
  }

  // --- CURACIÓN ---
  if (outcome === 'heal') {
    return fill(pickRandom([
      'Una cálida luz dorada brota de {A} con {W}: las heridas de {T} se cierran visiblemente y recupera {D} puntos de golpe.',
      '{A} canaliza {W} sobre {T}, devolviéndole el aliento y el vigor (+{D} PG).'
    ], previousText), vars);
  }

  // --- CONJURO DE APOYO / UTILIDAD ---
  if (outcome === 'buff') {
    return fill(pickRandom([
      '{A} traza runas brillantes en el aire y completa {W}: una aura mágica vibra alrededor de {T}.',
      'Con voz firme, {A} invoca {W}, tejiendo su magia sobre el campo de batalla.'
    ], previousText), vars);
  }

  // --- ACCIONES RÁPIDAS (ESQUIVAR, CORRER, ESCONDERSE, AYUDAR, POCIÓN) ---
  const quickMap = {
    Esquivar: '{A} adopta una postura defensiva atenta a cada movimiento rival: hasta su próximo turno los ataques contra él tendrán Desventaja.',
    Correr: '{A} toma impulso y cruza el terreno a toda velocidad duplicando su desplazamiento este turno.',
    Destrabarse: '{A} retrocede con paso medido y guardia alta, alejándose del peligro sin dar opción a Ataques de Oportunidad.',
    Esconderse: '{A} se desliza aprovechando las sombras y el terreno, buscando desaparecer de la vista enemiga.',
    'Ayudar a un aliado': '{A} distrae a los rivales y abre una brecha perfecta para dar Ventaja al próximo ataque de un compañero.',
    'Poción de Curación': '{A} destapa un frasco rubí y bebe de un trago la Poción de Curación (Acción Adicional 2024), sintiendo cómo el calor cierra sus heridas.'
  };
  return fill(quickMap[actionName] || '{A} ejecuta {W} con determinación en medio de la refriega.', vars);
}
