/**
 * Aventura completa de exploración: La Cueva de los Cristales Cantores (Niveles 2–3 · 2–3 sesiones)
 * Edición narrativa atmosférica con lecturas ampliadas, sentidos, diálogos y detalles de entorno.
 */
export const CUEVA_CRISTALES_ADVENTURE = {
  id: 'cueva-cristales',
  title: 'La Cueva de los Cristales Cantores',
  subtitle: 'Aventura completa de exploración y mazmorra · Niveles 2–3 (2–3 sesiones)',
  levels: 'Niveles 2–3',
  sessionsEstimate: '2–3 sesiones (3–5 horas)',
  setting: 'Vallehondo (Montañas del Norte)',
  tone: 'Exploración evocadora, maravilla natural, diplomacia y combate táctico',
  dmNotice: 'Aventura completa de nivel 2–3 cargada de atmósfera subterránea, descripciones sensoriales, diálogos listos para leer, puzle musical y mapas precargados.',
  dmOverview: [
    'Premisa: El arroyo cristalino que riega los huertos de Vallehondo se ha secado de la noche a la mañana, y desde la Cueva de los Cristales Cantores llega un zumbido grave y desafinado que asusta a los animales del valle.',
    'Qué ocurre realmente: Krag "Rompepiedras" (un osgo codicioso) y sus goblins mineros están picando los cristales armónicos de la cámara interior, bloqueando el conducto de agua y aterrorizando a una tribu pacífica de seres-hongo luminosos (micónidos).',
    'Ritmo: 6 escenas llenas de maravilla natural: el valle reseco, el puente sobre el barranco, la gruta bioluminiscente de los micónidos, el puzle de los pilares cantores y el gran combate final junto al Cristal Mayor.'
  ],
  initialNpcs: [
    { id: 'cc-npc-elena', name: 'Elena, la Curandera', attitude: 'ally', location: 'Vallehondo', notes: 'Cuida el manantial sagrado y los huertos del pueblo. Ofrece 120 PO y pociones de curación si devuelven el agua al valle.' },
    { id: 'cc-npc-espora', name: 'Lumen, Anciano Micónido', attitude: 'ally', location: 'Gruta de los Hongos Luminosos', notes: 'Criatura-seta luminosa, serena y sabia que se comunica mediante imágenes mentales llenas de música y colores.' },
    { id: 'cc-npc-krag', name: 'Krag "Rompepiedras" (Osgo)', attitude: 'enemy', location: 'Cámara del Cristal Mayor', notes: 'Osgo avaricioso y fanfarrón que quiere arrancar el Cristal Corazón para venderlo al mejor postor.' }
  ],
  initialQuests: [
    { id: 'cc-q1', title: 'Averiguar por qué se secó el manantial de Vallehondo', notes: 'Seguir el cauce seco de piedras hacia la Cueva de los Cristales Cantores al norte del valle.', status: 'active' }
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
          readAloud: [
            'Vallehondo es una pequeña aldea de montaña acurrucada entre prados verdes y picos nevados. Normalmente el sonido alegre del agua corriendo acompaña cada conversación, pero hoy reina un silencio inquietante: la gran fuente de piedra tallada de la plaza está casi seca, y solo un hilo diminuto cae gota a gota sobre el pilón agrietado.',
            'Los aldeanos observan preocupados los huertos que empiezan a marchitarse bajo el sol. Elena, la curandera de trenzas plateadas, se acerca sosteniendo en su palma un fragmento de cuarzo azulado del tamaño de un puño que emite una luz tenue y un leve cosquilleo vibrante.',
            'Hacia el norte, donde el lecho de guijarros secos asciende hacia las rocas grisáceas de la montaña, se escucha incluso desde aquí un rumor lejano… como una cuerda de arpa gigante desafinada vibrando bajo la tierra.'
          ],
          atmosphere: {
            light: 'Sol claro de montaña que resalta las piedras secas y blanquecinas del cauce vacío.',
            sounds: 'Silencio extraño sin rumor de río, una sola gota cayendo en la fuente cada pocos segundos y un zumbido grave lejano viniendo de la montaña.',
            smells: 'Hierba tibia de valle, polvo seco, tomillo de sierra y aire puro de altura.',
            mood: 'Misterio natural sereno y llamada a explorar (música sugerida: valle de montaña melancólico).'
          },
          dialogues: [
            {
              speaker: 'Elena, la Curandera',
              voice: '[hablando con calma preocupada mientras os muestra el cuarzo azul brillante]',
              line: 'Nuestro manantial nace en la Cueva de los Cristales Cantores, a una hora subiendo por el cauce. Siempre ha sido un lugar pacífico: cuando sopla el viento, los cristales cantan como campanas. Pero anoche la melodía se rompió de golpe… y el agua desapareció. Si restauráis el manantial, todo Vallehondo reunirá ciento veinte piezas de oro para vosotros.'
            },
            {
              speaker: 'Pastor joven de la aldea',
              voice: '[señalando las colinas con nerviosismo]',
              line: '¡Yo los vi hace dos tardes! Un gigante peludo con un pico enorme y varios bichos verdes pequeños empujando carretillas hacia la boca de la cueva… ¡mis ovejas no quisieron acercarse ni a cien pasos!'
            }
          ],
          details: [
            {
              title: 'El fragmento de cuarzo azul',
              text: 'Cuando alguien lo sostiene cerca del oído, percibe un zumbido muy suave que se vuelve más claro al apuntar hacia la entrada de la cueva en el norte.'
            },
            {
              title: 'El lecho seco del arroyo',
              text: 'Entre los guijarros todavía húmedos destacan dos surcos profundos dejados por la rueda metálica de una carretilla pesada y huellas enormes de botas claveteadas.'
            }
          ],
          dmGuide: [
            'Usa el contraste entre la paz habitual de la aldea y la fuente en silencio para crear intriga desde el primer minuto.',
            'Elena les regala 1 Poción de Curación, una linterna llena de aceite y el pequeño cristal de cuarzo que brilla suavemente como una vela mágica.',
            'Mientras caminan una hora montaña arriba, describe cómo el aire se refresca y la boca de la caverna se abre como un arco natural incrustado de vetas violetas.'
          ],
          checks: [
            { skill: 'Naturaleza o Arcano CD 11', detail: 'Comprenden que los cristales canalizan la corriente subterránea mediante vibraciones armónicas; si alguien los rompe o tapona, el flujo se detiene.' },
            { skill: 'Supervivencia CD 11', detail: 'Siguen sin problema las marcas recientes de carretilla y botas grandes hasta la entrada de la cueva.' }
          ],
          encounters: [],
          cluesAndLoot: '1 Poción de Curación, linterna con aceite y un fragmento de cuarzo luminoso (ilumina 10 pies como una vela).',
          nextTip: 'Se adentran por la boca de la caverna hacia el barranco subterráneo (Escena 2).'
        },
        {
          id: 'cc-s2',
          title: '2. El Puente Colgante del Barranco',
          milestone: 'Obstáculo y Combate · Nivel 2',
          readAloud: [
            'Apenas dais veinte pasos dentro de la montaña cuando la caverna se abre ante vosotros con un vértigo majestuoso. El techo se eleva formando una bóveda salpicada de racimos de cristales violetas que derraman una luz crepuscular sobre las estalactitas.',
            'Justo a vuestros pies, el suelo de roca se parte en un barranco profundo cuyo fondo se pierde en la sombra y el aire frío. Uniéndolo con el túnel del otro lado cuelga un viejo puente de tablones y cuerdas tensadas que se mece despacio con la corriente subterránea.',
            'Cuando vuestras luces iluminan el centro del abismo, las sombras pegadas al techo se mueven de golpe: dos pares de alas coriáceas enormes y un par de criaturas cristalinas se despegan de las estalactitas con un chillido agudo y descienden en picado sobre el puente.'
          ],
          atmosphere: {
            light: 'Resplandor violeta natural desde los cristales del techo mezclado con vuestras antorchas; oscuridad abismal bajo el puente.',
            sounds: 'Crujido tenso de cuerdas y madera vieja, el silbido del viento subiendo del abismo y chillidos agudos rebotando en la roca.',
            smells: 'Piedra húmeda, aire mineral helado y madera mojada del puente.',
            mood: 'Emocionante y vertiginoso con sensación de gran exploración subterránea (música sugerida: caverna peligrosa).'
          },
          dialogues: [
            {
              speaker: 'Eco de la caverna (aviso táctico del Máster)',
              voice: '[cuando el primer personaje pisa el puente]',
              line: 'Las cuerdas se tensan con un gemido seco y un guijarro cae al vacío… tarda tres largos segundos en sonar allá abajo. En mitad del puente hay dos tablones agrietados.'
            }
          ],
          details: [
            {
              title: 'Los tablones flojos del puente',
              text: 'A mitad de camino dos tablas están astilladas por el peso de las carretillas de Krag. Si alguien resbala (Acrobacias CD 10), queda colgado de las cuerdas laterales sin caer al abismo: un compañero puede izarlo en su turno.'
            },
            {
              title: 'Las estalactitas brillantes',
              text: 'La luz fuerte atrae a los murciélagos; apagar momentáneamente una antorcha o arrojar algo de fruta puede distraer a uno de ellos.'
            }
          ],
          dmGuide: [
            '¡El mapa precargado de esta escena ya trae el barranco profundo (🕳) atravesando el centro y el puente colgante de 2 casillas de ancho!',
            'Es un combate supermemorables en el tablero: luchar sobre un puente estrecho mientras las criaturas aladas cruzan sobre el abismo da pie a empujones, coberturas tras rocas y rescate heroico si alguien resbala.',
            'Al otro lado del puente, el suelo está salpicado de esquirlas de cristal brillante caídas de una carretilla.'
          ],
          checks: [
            { skill: 'Percepción CD 11', detail: 'Advierten las dos tablas astilladas del puente antes de pisarlas y marcan dónde apoyar el pie.' },
            { skill: 'Trato con Animales CD 13', detail: 'Bajando la luz o lanzando fruta, distraen a uno de los murciélagos gigantes para que se retire al techo.' }
          ],
          encounters: [
            { name: 'Murciélago Gigante de Caverna', count: 2, hp: 18, ac: 13, init: 14, type: 'foe', stats: 'CA 13 · PG 18 · Vel. 60p vuelo · Mordisco +4 (1d6+2 perforante). Ecolocalización.' },
            { name: 'Estrige de Cristal', count: 2, hp: 5, ac: 14, init: 13, type: 'foe', stats: 'CA 14 · PG 5 · Vel. 40p vuelo · Picotazo +5 (1d4+2).' }
          ],
          cluesAndLoot: 'Al cruzar el puente encuentran un pico minero partido y una bolsa de cuero caída de la carretilla con 15 PO.',
          nextTip: 'El túnel desciende suavemente hacia un resplandor turquesa y dorado (Escena 3).'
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
          readAloud: [
            'A medida que descendéis, la roca gris deja paso a una visión que arranca un suspiro de asombro: la galería desemboca en un jardín subterráneo de ensueño. Setas gigantes altas como árboles pequeños despliegan sus sombreros translúcidos brillando en tonos turquesa, esmeralda y ámbar cálido, mientras motas de polvo luminoso flotan despacio como nieve al revés.',
            'Entre los tallos aterciopelados asoman cinco siluetas menudas con sombreros de hongo y grandes ojos curiosos. No llevan armas; os miran con cautela y fascinación. La mayor de ellas —coronada por un sombrero azul plateado— da un paso sereno adelante y exhala una nubecita tibia de esporas doradas que os envuelve suavemente.',
            'De pronto, sin que nadie mueva los labios, una sensación de música tranquila y colores cálidos florece en vuestras mentes: veis imágenes nítidas de agua pura brotando de un cristal gigante… y luego la sombra brusca de un enorme ser peludo golpeándolo con un pico de hierro.'
          ],
          atmosphere: {
            light: 'Bioluminiscencia mágica en tonos turquesa, esmeralda y oro suave iluminando toda la gruta sin necesidad de antorchas.',
            sounds: 'Silencio pacífico, goteo lejano que suena casi musical y pensamientos cálidos resonando suavemente en la mente.',
            smells: 'Bosque después de la lluvia, musgo fresco y un aroma dulce a flores nocturnas.',
            mood: 'Asombro puro, ternura y magia pacífica (música sugerida: bosque de hadas o gruta luminosa).'
          },
          dialogues: [
            {
              speaker: 'Lumen, Anciano Micónido (vía esporas telepáticas)',
              voice: '[voz mental serena, acompañada de destellos de luz azul y notas suaves]',
              line: 'Bienvenidos, caminantes de la superficie. El canto de la piedra sufre dolor. El gigante peludo y sus pequeños ruidosos taponaron el manantial y hieren el Cristal Corazón. Si devolvéis la paz a nuestra gruta, os regalaremos el aliento sanador de las esporas y la canción que abre el Pasillo de los Ecos.'
            }
          ],
          details: [
            {
              title: 'Los pequeños micónidos',
              text: 'Dos brotes diminutos se acercan tímidos a mirar las botas, las capas brillantes o las mascotas de los personajes; si alguien les sonríe o hace un truco de luz, dan pequeños saltitos haciendo tintinear sus esporas.'
            },
            {
              title: 'El Bálsamo de Esporas',
              text: 'Una pasta luminosa de olor fresco que al aplicarse sobre rasguños y moratones desprende un cosquilleo agradable y recupera fuerzas al instante.'
            }
          ],
          dmGuide: [
            '¡Regala a la familia este remanso de paz y maravilla! Los micónidos son 100% amistosos y recuerdan que en D&D no todo lo extraño es un enemigo.',
            'Si prometen ayudar, Lumen cura al grupo (1d8+2 PG a cada uno o un Descanso Corto instantáneo) y les transmite la rima clave para el puzle de la siguiente sala.',
            'Lumen también les enseña una grieta lateral por la que pueden asomarse a observar al osgo antes de atacar.'
          ],
          checks: [
            { skill: 'Persuasión o Naturaleza CD 10', detail: 'Lumen confía plenamente en ellos y les advierte de que el osgo Krag es fortísimo pero muy distraído cuando grita a sus goblins.' }
          ],
          encounters: [],
          cluesAndLoot: 'Lumen les entrega la clave musical del Pasillo de los Ecos: «Primero la nota grave de la piedra (Rojo), luego la voz del agua (Azul) y al final el canto del viento (Blanco)». Además cura 1d8+2 PG a cada héroe.',
          nextTip: 'Avanzan reconfortados hacia el misterioso Pasillo de los Ecos (Escena 4).'
        },
        {
          id: 'cc-s4',
          title: '4. El Pasillo de los Ecos (Puzle Musical)',
          milestone: 'Acertijo Sonoro',
          readAloud: [
            'El túnel se estrecha hasta abrirse en una antecámara circular tallada en piedra pulida. Cerrando el paso hacia la gran caverna del fondo cuelga una cortina tupida de estalactitas transparentes como barrotes de vidrio, vibrando con un zumbido grave y constante que hace cosquillear las palmas de las manos.',
            'Justo delante de la barrera se alzan tres pilares de cristal translúcido de vuestra misma altura, cada uno brillando suavemente desde dentro: el de la izquierda es de un Rojo rubí profundo; el del centro, de un Azul zafiro; y el de la derecha, de un Blanco nacarado.',
            'En cuanto alguien roza ligeramente cualquiera de los pilares, una nota musical pura, cristalina y bellísima llena toda la caverna con un eco que parece esperar las dos notas siguientes.'
          ],
          atmosphere: {
            light: 'Reflejos rojos, azules y blancos danzando sobre las paredes pulidas y la cortina de estalactitas.',
            sounds: 'Zumbido armónico constante y notas musicales puras (grave, media y aguda) reverberando como copas de cristal.',
            smells: 'Aire frío, limpio y cargado de una ligera electricidad mineral.',
            mood: 'Enigmático y sensorial (música sugerida: campanas suaves o arpa etérea).'
          },
          dialogues: [
            {
              speaker: 'Resonancia de los Pilares (efecto al tocarlos)',
              voice: '[puedes tararear o dar tres golpecitos en la mesa de grave a agudo]',
              line: 'Rojo: un "DOOOOM" grave y cálido como la tierra. Azul: un "LAAA" fluido como el agua. Blanco: un "TIIIING" cristalino y alto como el viento.'
            }
          ],
          details: [
            {
              title: 'Pistas si no recordaban la rima de Lumen',
              text: 'La base del pilar Rojo tiene polvo de piedra y marcas de manos antiguas; el Azul tiene gotitas de agua condensada; el Blanco muestra una corriente fina de aire subiendo hacia el techo.'
            }
          ],
          dmGuide: [
            'SOLUCIÓN DEL PUZLE: Tocar los pilares en orden: 1º ROJO (piedra / grave), 2º AZUL (agua / medio), 3º BLANCO (viento / agudo).',
            'Si se equivocan, la cortina emite un acorde desafinado inofensivo (o 1d4 de daño sónico leve si insisten sin pensar) y devuelve un eco que sugiere ir de grave a agudo.',
            'Al completar la melodía correcta, toda la caverna canta en armonía y las estalactitas se elevan suavemente hacia el techo abriendo paso a la gran cámara final.'
          ],
          checks: [
            { skill: 'Interpretación o Investigación CD 12', detail: 'Deducen al instante el orden musical correcto (grave → medio → agudo = Rojo → Azul → Blanco).' }
          ],
          encounters: [],
          cluesAndLoot: 'La barrera de estalactitas se abre silenciosamente; desde la entrada pueden oír ya los golpes metálicos de picos y la voz ronca de Krag.',
          nextTip: 'Se asoman con cautela hacia la majestuosa Cámara del Cristal Mayor (Escena 5).'
        },
        {
          id: 'cc-s5',
          title: '5. La Cámara del Cristal Mayor (Jefe Final)',
          milestone: 'Combate Clímax · Niveles 2–3',
          readAloud: [
            'La caverna final es una catedral natural impresionante. En su corazón se alza el Cristal Mayor: una aguja colosal de cuarzo aguamarina de seis metros de altura que ilumina toda la bóveda con reflejos de mar. En su base, una grieta natural donde antes nacía el manantial está brutalmente taponada con rocas apiladas y tablones de madera, tras los cuales se oye el rugido contenido del agua buscando salida.',
            'Junto al cristal, un enorme osgo de hombros anchos, pelaje marrón enmarañado y colmillos prominentes descarga golpes furiosos con un pesado pico de acero, haciendo saltar chispas azuladas y quejidos metálicos de la gema gigante.',
            'A su alrededor, dos goblins con cascos de minero torcidos cargan trozos brillantes en una carretilla desvencijada mientras un arroyo somero divide la roca. De pronto el osgo se seca el sudor, huele el aire… y se gira hacia vosotros con una sonrisa feroz.'
          ],
          atmosphere: {
            light: 'Intenso resplandor aguamarina y destellos azules saltando cada vez que el pico golpea el Cristal Mayor.',
            sounds: 'Golpes metálicos retumbantes («¡CLANC! ¡CLANC!»), rugido del agua contenida tras las rocas, chillidos de goblins y la voz atronadora de Krag.',
            smells: 'Polvo de cuarzo recién picado, sudor de osgo, agua fresca represada y tierra mojada.',
            mood: 'Épico, táctico y lleno de interacción con el escenario (música sugerida: batalla final en caverna).'
          },
          dialogues: [
            {
              speaker: 'Krag "Rompepiedras" (Osgo)',
              voice: '[voz ronca, codiciosa y retumbante, apoyando el pico sobre el hombro]',
              line: '¡Más rápido, holgazanes, que este pedrusco nos va a hacer ricos! … ¡Eh! ¿Quién ha dejado pasar a estos enanos entrometidos? ¡Da igual: primero os aplasto a vosotros y luego sigo picando!'
            },
            {
              speaker: 'Goblin Minero (cuando Krag queda malherido)',
              voice: '[escondiéndose detrás de la carretilla con voz chillona]',
              line: '¡Jefe, estos pegan muy fuerte! ¡Yo solo venía por las piedras bonitas, no para que me chamusquen!'
            }
          ],
          details: [
            {
              title: 'La presa de rocas en la base del Cristal',
              text: 'El agua presiona con tanta fuerza tras los tablones que si alguien arranca una roca (Atletismo CD 12) o golpea el tapón con un conjuro, ¡un chorro a presión sale disparado empujando 10 pies y derribando al enemigo que esté delante!'
            },
            {
              title: 'El terreno de la cámara',
              text: 'El mapa precargado ya incluye el canal de agua (terreno difícil), las rocas de cobertura, los cristales de cobertura 3/4 y el Gran Cristal al fondo.'
            }
          ],
          dmGuide: [
            '¡Aprovecha la interacción del entorno! Describir cómo el agua a presión empapa y derriba a Krag o a un goblin hace que toda la familia aplauda.',
            'Cuando Krag baja de la mitad de sus PG, ruge furioso y descuida la guardia, dejando huecos claros para que los héroes combinen sus mejores ataques y conjuros.',
            'En cuanto cae Krag, los goblins mineros arrojan los picos y salen huyendo despavoridos por el túnel.'
          ],
          checks: [
            { skill: 'Atletismo CD 12', detail: 'Retiran las rocas que taponan el manantial en pleno combate, liberando un chorro de agua que empuja 10 pies y derriba a un enemigo.' },
            { skill: 'Sigilo CD 12', detail: 'Se posicionan alrededor del arroyo y los cristales antes de empezar para ganar ventaja táctica.' }
          ],
          encounters: [
            { name: 'Krag "Rompepiedras" (Osgo)', count: 1, hp: 38, ac: 15, init: 12, type: 'foe', stats: 'CA 15 · PG 38 · Vel. 30p · Pico pesado +5 (2d6+3 perforante; Maestría Empujar 10p) o Jabalina +5 (1d6+3). Fuerte pero fácil de flanquear.' },
            { name: 'Goblin Minero', count: 2, hp: 9, ac: 13, init: 14, type: 'foe', stats: 'CA 13 · PG 9 · Pico pequeño +4 (1d6+2) o Piedra lanzada +4 (1d4+2). Acción Astuta.' }
          ],
          cluesAndLoot: 'En la carretilla abandonada de Krag hay 45 PO en monedas y gemas menores + 1 Poción de Curación Mayor (4d4+4 PG).',
          nextTip: '¡Hora de liberar el manantial y escuchar cantar de nuevo la caverna (Escena 6)!'
        },
        {
          id: 'cc-s6',
          title: '6. El Regreso del Agua y Celebración',
          milestone: 'Final y Recompensa → Nivel 3',
          readAloud: [
            'En cuanto apartáis las últimas piedras y tablones de la base del Cristal Mayor, un chorro espléndido de agua cristalina brota con fuerza, rebosando el estanque natural y deslizándose de nuevo por el cauce subterráneo rumbo al valle.',
            'El cambio es instantáneo y mágico. El zumbido desafinado se apaga por completo y, en su lugar, cada cristal de la cueva comienza a resonar en una melodía cálida, limpia y armoniosa que envuelve el pecho como una caricia. Desde la galería aparecen Lumen y toda la tribu de micónidos, haciendo flotar nubes de esporas doradas como si celebraran con fuegos artificiales silenciosos.',
            'Al regresar a Vallehondo bajo el cielo de la tarde, la fuente de la plaza rebosa de agua cantarina, los niños chapotean riendo y los aldeanos han tendido mesas largas bajo guirnaldas de flores para celebrarlo con vosotros.'
          ],
          atmosphere: {
            light: 'Reflejos aguamarina vibrantes en la cueva seguidos de un atardecer cálido con farolillos en la plaza de Vallehondo.',
            sounds: 'Melodía coral cristalina de la gruta, agua corriendo alegremente, risas de niños y aplausos de toda la aldea.',
            smells: 'Agua limpia de manantial, hierba fresca recién regada y pan festivo con queso de montaña.',
            mood: 'Luminoso, emotivo y triunfal (música sugerida: final de aventura lleno de esperanza).'
          },
          dialogues: [
            {
              speaker: 'Elena, la Curandera',
              voice: '[estrechando vuestras manos con los ojos emocionados mientras os entrega el amuleto tallado]',
              line: 'Escuchad la fuente… ¡Vallehondo vuelve a respirar gracias a vosotros! Llevaos estas ciento veinte piezas de oro y este Amuleto del Eco: cada vez que lo miréis, recordad que siempre tendréis un hogar en nuestro valle.'
            }
          ],
          details: [
            {
              title: 'El Amuleto del Eco',
              text: 'Un colgante de cuarzo azul engarzado en plata fina que vibra suavemente cuando alguien canta o dice la verdad cerca de él.'
            }
          ],
          dmGuide: [
            'Disfruta de un cierre pausado donde cada personaje cuente cómo celebra la cena en Vallehondo.',
            'Si los personajes estaban en Nivel 2, ¡este es el gran momento para subir a NIVEL 3 y elegir su Subclase D&D 2024 usando el Asistente de Subida de Nivel!'
          ],
          checks: [],
          encounters: [],
          cluesAndLoot: 'Recompensas: 120 PO de Vallehondo + 45 PO de la carretilla + Amuleto del Eco (1/Descanso Largo puedes lanzar Onda Atronadora de nivel 1 o dar Ventaja a una tirada de Percepción/Interpretación). ¡HITO: Suben a NIVEL 3!',
          nextTip: '¡Aventura completada! Registra vuestra hazaña en el Diario y exporta el JSON para consolidarlo.'
        }
      ]
    }
  ]
};
