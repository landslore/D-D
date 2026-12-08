/**
 * Aventura completa de exploración: La Cueva de los Cristales Cantores (Niveles 2–3 · 2–3 sesiones)
 * Caverna mágica, diplomacia con criaturas pacíficas, puzle musical y jefe excavador.
 */
export const CUEVA_CRISTALES_ADVENTURE = {
  id: 'cueva-cristales',
  title: 'La Cueva de los Cristales Cantores',
  subtitle: 'Aventura completa de exploración y mazmorra · Niveles 2–3 (2–3 sesiones)',
  levels: 'Niveles 2–3',
  sessionsEstimate: '2–3 sesiones (3–5 horas)',
  setting: 'Vallehondo (Montañas del Norte)',
  tone: 'Exploración evocadora, maravilla natural, diplomacia y combate táctico',
  dmNotice: 'Aventura completa diseñada para personajes de nivel 2 o 3. Perfecta como aventura intermedia o secundaria para ganar experiencia y tesoros.',
  dmOverview: [
    'Premisa: El arroyo curativo que riega los huertos de Vallehondo se ha secado de golpe y de la Gruta de los Cristales sale un zumbido desafinado que asusta al ganado.',
    'Qué ocurre realmente: Una banda de mineros codiciosos (un osgo y sus goblins) está picando los cristales armónicos de la caverna subterránea, bloqueando el conducto de agua y aterrorizando a una pequeña tribu pacífica de seres fúngicos luminosos (micónidos).',
    'Ritmo: 6 escenas con un cruce emocionante en puente colgante, un encuentro diplomático memorable, un puzle sonoro y un gran combate final.'
  ],
  initialNpcs: [
    { id: 'cc-npc-elena', name: 'Elena, la Curandera', attitude: 'ally', location: 'Vallehondo', notes: 'Cuida el manantial del pueblo. Ofrece 120 PO y pociones de curación si restauran el agua.' },
    { id: 'cc-npc-espora', name: 'Lumen, Anciano Micónido', attitude: 'ally', location: 'Gruta de los Hongos Luminosos', notes: 'Criatura-seta luminosa y pacífica que se comunica mediante imágenes mentales llenas de colores.' },
    { id: 'cc-npc-krag', name: 'Krag "Rompepiedras" (Osgo)', attitude: 'enemy', location: 'Cámara del Cristal Mayor', notes: 'Osgo avaricioso que quiere arrancar el Cristal Corazón para venderlo.' }
  ],
  initialQuests: [
    { id: 'cc-q1', title: 'Averiguar por qué se secó el manantial de Vallehondo', notes: 'Seguir el cauce seco hacia la Gruta de los Cristales al norte del valle.', status: 'active' }
  ],
  chapters: [
    {
      id: 'cc-ch1',
      title: 'Parte I: El Cauce Seco y la Entrada',
      scenes: [
        {
          id: 'cc-s1',
          title: '1. El Manantial Seco de Vallehondo',
          milestone: 'Inicio · Niveles 2–3',
          readAloud: '«En la plaza de Vallehondo, la fuente de piedra donde siempre brotaba agua cristalina apenas deja caer una gota. Elena, la curandera de la aldea, os muestra un fragmento de cuarzo azulado que vibra suavemente en su palma: "El agua nace en la Cueva de los Cristales Cantores, a una hora al norte. Desde anoche solo sale un ruido metálico y desafinado de su interior. Si nos devolvéis el agua, la aldea reunirá 120 monedas de oro para vosotros."»',
          dmGuide: [
            'Elena explica que la cueva es segura normalmente y famosa porque el viento hace sonar sus cristales como una melodía.',
            'Si los personajes preguntan por peligros, un pastor cuenta que hace dos días vio a "un gigante peludo con un pico enorme" (el osgo Krag) y varios goblins subiendo hacia las rocas con carretillas.',
            'Elena entrega al grupo 1 Poción de Curación y una linterna con aceite.'
          ],
          checks: [
            { skill: 'Naturaleza o Arcano CD 11', detail: 'Comprenden que los cristales canalizan la corriente subterránea mediante vibraciones mágicas suaves.' },
            { skill: 'Supervivencia CD 11', detail: 'Encuentran marcas recientes de ruedas de carretilla subiendo junto al cauce seco.' }
          ],
          encounters: [],
          cluesAndLoot: '1 Poción de Curación y un pequeño cristal de cuarzo que brilla suavemente en la oscuridad (como una vela).',
          nextTip: 'Llegan a la boca de la cueva y se topan con el barranco subterráneo (Escena 2).'
        },
        {
          id: 'cc-s2',
          title: '2. El Puente Colgante del Barranco',
          milestone: 'Obstáculo y Combate · Nivel 2',
          readAloud: '«A pocos metros dentro de la caverna, el suelo se abre en una grieta profunda atravesada por un puente de tablones y cuerda. Cristales violetas iluminan el techo abovedado… donde tres sombras aladas se despegan de las estalactitas al oír vuestros pasos.»',
          dmGuide: [
            'El puente mide 30 pies de largo y es estable salvo por dos tablas flojas en el centro (Percepción CD 11 para verlas y evitarlas sin problema).',
            'Cuando el primero llega a la mitad del puente, 3 murciélagos gigantes (o 2 estriges y 1 murciélago gigante) bajan en picado atraídos por la luz.',
            'Si alguien falla una salvación o resbala en una tabla rota (Acrobacias CD 10), queda agarrado de la cuerda sin caer al vacío: un compañero puede ayudarle a subir en su turno.'
          ],
          checks: [
            { skill: 'Percepción CD 11', detail: 'Detectan las dos tablas rotas del puente antes de pisarlas.' },
            { skill: 'Trato con Animales CD 13', detail: 'Si apagan una antorcha o lanzan fruta/comida, uno de los murciélagos se distrae y no ataca.' }
          ],
          encounters: [
            { name: 'Murciélago Gigante de Caverna', count: 2, hp: 18, ac: 13, init: 14, type: 'foe', stats: 'CA 13 · PG 18 · Vel. 60p vuelo · Mordisco +4 (1d6+2 perforante). Ecolocalización.' },
            { name: 'Estrige de Cristal', count: 2, hp: 5, ac: 14, init: 13, type: 'foe', stats: 'CA 14 · PG 5 · Vel. 40p vuelo · Picotazo +5 (1d4+2).' }
          ],
          cluesAndLoot: 'Al otro lado del puente encuentran un pico roto y una bolsa caída con 15 PO.',
          nextTip: 'El túnel desciende hacia un resplandor verde azulado (Escena 3).'
        }
      ]
    },
    {
      id: 'cc-ch2',
      title: 'Parte II: Los Micónidos, el Puzle y el Cristal Mayor',
      scenes: [
        {
          id: 'cc-s3',
          title: '3. La Gruta de los Hongos Luminosos',
          milestone: 'Encuentro Diplomático',
          readAloud: '«El túnel desemboca en un jardín subterráneo asombroso lleno de setas gigantes que brillan en tonos turquesa y dorado. Detrás de los tallos asoman cinco pequeñas criaturas con sombrero de hongo y ojos curiosos que os observan en silencio. La mayor da un paso adelante y libera una nubecita de esporas doradas: de pronto escucháis en vuestra mente una voz cálida acompañada de imágenes de agua fluyendo.»',
          dmGuide: [
            '¡Escena 100% amistosa y mágica! Los micónidos son pacíficos y quieren ayudar a los héroes.',
            'Lumen, su anciano, les explica mediante imágenes mentales que "el gigante peludo con pico" rompió las piedras de la presa y está golpeando el Gran Cristal del fondo.',
            'Si los personajes son amables y prometen echar a los invasores, Lumen les ofrece un regalo maravilloso: un "Bálsamo de Esporas" (funciona como un Descanso Corto instantáneo o cura 1d8+2 PG a cada miembro del grupo) y les revela la rima para abrir el Pasillo de los Ecos.'
          ],
          checks: [
            { skill: 'Persuasión o Naturaleza CD 10', detail: 'Lumen les muestra también un atajo seguro y les advierte de que el osgo es fuerte pero poco atento a su espalda.' }
          ],
          encounters: [],
          cluesAndLoot: 'Lumen les recita la clave de la siguiente puerta: "Primero la nota grave de la piedra (Rojo), luego la voz del agua (Azul) y al final el canto del viento (Blanco)". Además les cura 1d8+2 PG a cada uno.',
          nextTip: 'Siguen hacia el Pasillo de los Ecos (Escena 4).'
        },
        {
          id: 'cc-s4',
          title: '4. El Pasillo de los Ecos (Puzle Musical)',
          milestone: 'Acertijo Sonoro',
          readAloud: '«Una cortina de estalactitas transparentes bloquea el paso hacia la gran caverna del fondo, vibrando con un zumbido grave. Frente a ella se alzan tres pilares de cristal del tamaño de una persona: uno Rojo, uno Azul y uno Blanco. Al rozar cualquiera, emite una nota musical pura que reverbera por toda la cueva.»',
          dmGuide: [
            'SOLUCIÓN DEL PUZLE (para ti, DM): Tocar los pilares en el orden de la pista de Lumen: 1º ROJO (piedra), 2º AZUL (agua), 3º BLANCO (viento).',
            'Si no hablaron con Lumen, una tirada de Investigación o Interpretación CD 12 revela marcas de desgaste en el orden correcto (del sonido más grave al más agudo).',
            'Si fallan el orden, la vibración emite un eco agudo inofensivo (o 1d4 de daño de trueno si fallan dos veces) y les da una pista auditiva para corregirlo. Al acertar, las estalactitas se elevan dejando el paso libre.'
          ],
          checks: [
            { skill: 'Interpretación o Investigación CD 12', detail: 'Deducen el orden musical (grave → medio → agudo = Rojo → Azul → Blanco).' }
          ],
          encounters: [],
          cluesAndLoot: 'Paso despejado hacia la Cámara del Cristal Mayor; pueden asomarse primero en sigilo.',
          nextTip: 'Se preparan para el combate final en la Escena 5.'
        },
        {
          id: 'cc-s5',
          title: '5. La Cámara del Cristal Mayor (Jefe Final)',
          milestone: 'Combate Clímax · Niveles 2–3',
          readAloud: '«Ante vosotros se abre una sala majestuosa dominada por un cristal colosal de color aguamarina del que antes brotaba el manantial, ahora taponado con rocas y tablones. Un enorme osgo de pelaje marrón golpea la base del cristal con un pico pesado mientras dos goblins cargan trozos brillantes en una carretilla. "¡Más rápido, holgazanes! ¡Este cristal nos hará ricos!", ruge el osgo.»',
          dmGuide: [
            '¡Gran combate táctico en mesa! Coloca el Gran Cristal en el centro y la carretilla a un lado como cobertura.',
            'Mecánica divertida de entorno: si un personaje golpea el Gran Cristal con un ataque o conjuro sónico/mágico (o quita las rocas que taponan el agua con Atletismo CD 12), un chorro de agua a presión sale disparado empujando a un enemigo 10 pies y dejándolo Derribado.',
            'Cuando Krag cae por debajo de la mitad de sus PG, se enfada y ataca con más imprudencia (dando oportunidades de lucirse al grupo). Al derrotarlo, los goblins tiran los picos y salen corriendo.'
          ],
          checks: [
            { skill: 'Atletismo CD 12', detail: 'Retiran las rocas que taponan el manantial en pleno combate, lanzando un chorro de agua que derriba a un enemigo.' },
            { skill: 'Sigilo CD 12', detail: 'Pueden posicionarse antes de empezar el combate y ganar sorpresa en el primer asalto.' }
          ],
          encounters: [
            { name: 'Krag "Rompepiedras" (Osgo)', count: 1, hp: 38, ac: 15, init: 12, type: 'foe', stats: 'CA 15 · PG 38 · Vel. 30p · Pico pesado +5 (2d6+3 perforante; Maestría Empujar 10p) o Jabalina +5 (1d6+3). Fuerte pero fácil de flanquear.' },
            { name: 'Goblin Minero', count: 2, hp: 9, ac: 13, init: 14, type: 'foe', stats: 'CA 13 · PG 9 · Pico pequeño +4 (1d6+2) o Piedra lanzada +4 (1d4+2). Acción Astuta.' }
          ],
          cluesAndLoot: 'En la carretilla de Krag hay 45 PO en monedas y gemas menores + 1 Poción de Curación Mayor (4d4+4 PG).',
          nextTip: 'El agua vuelve a brotar en la Escena 6.'
        },
        {
          id: 'cc-s6',
          title: '6. El Regreso del Agua y Celebración',
          milestone: 'Final y Recompensa → Nivel 3',
          readAloud: '«Al apartar los últimos escombros, un chorro cristalino vuelve a brotar de la base del Gran Cristal. Toda la caverna comienza a vibrar con una melodía cálida y armoniosa mientras el arroyo corre de nuevo hacia el valle. Lumen y los micónidos aplauden haciendo brillar sus esporas doradas como luciérnagas.»',
          dmGuide: [
            'De vuelta en Vallehondo, las fuentes rebosan agua pura y los aldeanos organizan una cena de agradecimiento.',
            'Elena entrega las 120 PO prometidas y un pequeño amuleto tallado con el cuarzo cantor.',
            'Si estaban en Nivel 2, ¡es el momento perfecto para subir a Nivel 3 y elegir su Subclase D&D 2024!'
          ],
          checks: [],
          encounters: [],
          cluesAndLoot: 'Recompensas: 120 PO + 45 PO de la carretilla + Amuleto del Eco (1/Descanso Largo puedes lanzar Onda Atronadora de nivel 1 o dar Ventaja a una tirada de Percepción/Interpretación). ¡HITO: Suben a Nivel 3!',
          nextTip: '¡Aventura completada! Registra la sesión en el Diario y exporta tu JSON.'
        }
      ]
    }
  ]
};
