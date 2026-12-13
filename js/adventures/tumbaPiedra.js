/**
 * Aventura completa de iniciación: La Tumba de la Orden de Piedra (Nivel 1 · 1–2 sesiones)
 * Edición narrativa atmosférica con lecturas ampliadas, sentidos, diálogos y detalles del entorno.
 */
export const TUMBA_PIEDRA_ADVENTURE = {
  id: 'tumba-piedra',
  title: 'La Tumba de la Orden de Piedra',
  subtitle: 'Aventura completa de iniciación · Nivel 1 (1–2 sesiones)',
  levels: 'Nivel 1',
  sessionsEstimate: '1–2 sesiones (2–4 horas)',
  setting: 'Aldea de Robledal (camino a Aguas Profundas)',
  tone: 'Clásico, heroico, ideal para la primera tarde de D&D en familia',
  dmNotice: 'Aventura 100% completa y autosuficiente con descripciones sensoriales, diálogos listos para leer en voz alta, pruebas CD, trampas, acertijo con solución, fichas de monstruos y un enlace directo hacia Aguas Profundas (El Golpe de los Dragones).',
  dmOverview: [
    'Resumen: Un grupo de trasgos ha raptado a Alba, la hija adolescente del herrero de Robledal, para realizar un ritual en una antigua cripta de caballeros oculta en el Bosque de Robles.',
    'Estructura ideal para aprender D&D 2024: 1 escena cálida en posada, 1 exploración con rastreo al atardecer, 1 combate de calentamiento, 1 trampa con tensión, 1 jefe final con rescate y 1 acertijo con cámara secreta.',
    'Consejo para el Máster: Tómate tu tiempo leyendo las descripciones con calma y modulando un poco la voz en los diálogos. Si tus hijos son pequeños y un trasgo acierta un crítico en nivel 1, haz que el golpe sea espectacular pero sin derribarlos de un solo golpe.'
  ],
  initialNpcs: [
    { id: 'tp-npc-herrero', name: 'Garrick, el Herrero', attitude: 'ally', location: 'Posada del Jabalí Dorado (Robledal)', notes: 'Padre desesperado de Alba, hombre grande de manos callosas y corazón noble. Ofrece sus ahorros (60 PO) y forjar mejoras gratuitas para los héroes.' },
    { id: 'tp-npc-alba', name: 'Alba', attitude: 'ally', location: 'Cautiva en la Tumba de Piedra', notes: 'Chica valiente e ingeniosa de 14 años; dejó trocitos de su pañuelo rojo atados a las ramas para que pudieran seguir su rastro.' },
    { id: 'tp-npc-posadera', name: 'Berta, la Posadera', attitude: 'ally', location: 'Posada del Jabalí Dorado', notes: 'Mujer amable y resolutiva que conoce las viejas leyendas de la Orden de Piedra y regala 2 pociones de curación al grupo.' }
  ],
  initialQuests: [
    { id: 'tp-q1', title: 'Rescatar a Alba antes de la medianoche', notes: 'Los trasgos huyeron hacia el Bosque de Robles al norte de la aldea.', status: 'active' }
  ],
  chapters: [
    {
      id: 'tp-ch1',
      title: 'Acto I: Llamada a la Aventura y el Bosque',
      scenes: [
        {
          id: 'tp-s1',
          title: '1. La Posada del Jabalí Dorado',
          milestone: 'Presentación · Nivel 1',
          readAloud: [
            'El atardecer tiñe de cobre las ventanas emplomadas de la Posada del Jabalí Dorado, en la tranquila aldea de Robledal. En la gran chimenea de piedra crepitan troncos de encina que llenan la sala de chispas doradas y de un aroma irresistible a sopa de cebolla, pan recién horneado y manzanas asadas con canela.',
            'Tras varios días de camino, por fin disfrutáis de una mesa cálida mientras un par de aldeanos juegan a los dados en el rincón y Berta, la posadera, os llena las jarras con una sonrisa maternal. Todo respira paz… hasta que un golpe seco hace retumbar las vigas.',
            'La puerta principal se abre de par en par dejando entrar una ráfaga de viento frío. En el umbral aparece un hombre corpulento vestido con un pesado mandil de cuero, el rostro manchado de hollín y lágrimas corriendo por sus mejillas. Se apoya jadeando en el marco y recorre la sala con ojos desesperados hasta clavarse en vuestras armas y capas de aventureros.'
          ],
          atmosphere: {
            light: 'Luz cálida y anaranjada de la chimenea y velas de sebo; azul violáceo del anochecer asomando por la puerta abierta.',
            sounds: 'Crepitar del fuego, murmullo suave de aldeanos, tintineo de cucharas… interrumpidos por el portazo repentino y la respiración agitada de Garrick.',
            smells: 'Pan caliente, sopa de verduras, humo de roble y, al entrar el herrero, olor a hierro caliente y carbón de fragua.',
            mood: 'Cálido y hogareño que se transforma en llamada urgente a la aventura (música sugerida: posada tranquila).'
          },
          dialogues: [
            {
              speaker: 'Garrick, el Herrero',
              voice: '[voz quebrada y urgente, apretando un pañuelo rojo rasgado en su mano]',
              line: '¡Por favor, que alguien me ayude! ¡Unos trasgos acaban de asaltar mi herrería mientras cerraba el horno y se han llevado a mi hija Alba hacia el Bosque de Robles! Los guardias marcharon ayer hacia la capital… ¡sois mi única esperanza!'
            },
            {
              speaker: 'Berta, la Posadera',
              voice: '[poniendo dos frascos de cristal rojo sobre la mesa con decisión]',
              line: 'Escuchadme bien, muchachos: en lo más hondo de ese bosque está la vieja Tumba de la Orden de Piedra, donde descansan los caballeros que protegieron este valle hace siglos. Nadie se acerca allí de noche; seguro que esas sabandijas se esconden dentro. Llevaos estas dos pociones… ¡y traednos a Alba de vuelta!'
            }
          ],
          details: [
            {
              title: 'El trozo de tela en la mano de Garrick',
              text: 'Es un retal del pañuelo rojo favorito de Alba, enganchado en el cerrojo del corral cuando se la llevaron. Todavía huele suavemente a lavanda.'
            },
            {
              title: 'El viejo escudo sobre la chimenea',
              text: 'Colgado sobre la repisa hay una talla desgastada de un sol naciendo tras un escudo de piedra: el símbolo antiguo de los Caballeros de la Orden de Piedra.'
            }
          ],
          dmGuide: [
            'Antes de que entre Garrick, dedica dos minutos a que cada jugador presente a su héroe en la posada: ¿qué está cenando?, ¿qué objeto lleva siempre encima?, ¿qué llama la atención al verlo?',
            'Garrick explica entre sollozos que eran cinco o seis criaturas pequeñas de piel verdosa, ojos amarillos y risas agudas que huyeron al norte gritando algo sobre "el jefe chamán y la luna".',
            'Recuérdales la regla D&D 2024 cuando Berta les entregue las 2 Pociones de Curación: ¡beber una poción ahora cuesta solo una Acción Adicional!'
          ],
          checks: [
            { skill: 'Historia o Religión CD 11', detail: 'Recuerdan el lema sagrado de los Caballeros de la Orden de Piedra: «Juro guardar la luz contra las sombras» (¡clave para el acertijo final!).' },
            { skill: 'Persuasión CD 10', detail: 'Garrick promete entregarles todos sus ahorros (60 PO) y templar o mejorar su equipo gratis en cuanto regresen.' }
          ],
          encounters: [],
          cluesAndLoot: 'Berta les regala 2 Pociones de Curación (2d4+2 PG cada una) y una antorcha resinosa extra.',
          nextTip: 'Parten bajo los últimos rayos del crepúsculo siguiendo el rastro hacia el bosque (Escena 2).'
        },
        {
          id: 'tp-s2',
          title: '2. El Rastro en el Bosque de Robles',
          milestone: 'Exploración · Nivel 1',
          readAloud: [
            'En cuanto dejáis atrás las últimas cabañas de Robledal, el sendero se sumerge bajo un techo gigantesco de robles centenarios cuyas ramas retorcidas filtran los últimos hilos de luz anaranjada del sol poniente. Las sombras se alargan entre los troncos cubiertos de musgo y una neblina fina empieza a levantarse desde los helechos.',
            'El bosque guarda un silencio expectante, roto solo por el ulular lejano de una lechuza y el crujido de hojas secas bajo vuestras botas. Al agacharos sobre la tierra húmeda del camino, el rastro aparece con claridad: media docena de pisadas pequeñas y desordenadas, marcas de arrastrar algo… y, atado a una rama baja de zarzamora a la altura de la cintura, ondea un pequeño lazo de tela roja que Alba ha dejado a propósito para guiaros.'
          ],
          atmosphere: {
            light: 'Crepúsculo cobrizo convirtiéndose en penumbra azulada bajo las copas densas; conviene encender una antorcha o conjuro de Luz.',
            sounds: 'Viento susurrando entre las hojas altas, crujido de ramitas, el canto lejano de un búho… y si pisan la trampa, el estrépito metálico de latas chocando.',
            smells: 'Tierra mojada, hojas de otoño, resina de roble y el frescor nocturno del bosque.',
            mood: 'Misterioso y envolvente, sensación de adentrarse en territorio salvaje (música sugerida: bosque al anochecer).'
          },
          dialogues: [
            {
              speaker: 'Rastro silencioso (nota del Máster al encontrar el pañuelo)',
              voice: '[señalando el trozo de tela roja atado con un nudo firme]',
              line: 'No se enganchó por accidente: alguien lo ató deprisa, con un nudo bien apretado, mirando hacia atrás para asegurarse de que quien la buscara supiera qué desvío tomar.'
            }
          ],
          details: [
            {
              title: 'La trampa de aviso entre los troncos',
              text: 'A un palmo del suelo, casi invisible entre los helechos, un cordel fino conecta dos árboles con un manojo de viejas latas y huesos secos colgados en las ramas.'
            },
            {
              title: 'La colina de la cripta',
              text: 'Al final del rastro el terreno asciende hasta un claro rocoso. Empotrado en la ladera cubierta de hiedra surge un antiguo arco de piedra gris, cubierto de líquenes, con peldaños que descienden hacia una oscuridad fría.'
            }
          ],
          dmGuide: [
            'Pide al grupo quién encabeza la marcha y haz una tirada de Supervivencia o Percepción para seguir los retales rojos de Alba.',
            'Con 12 o más en Percepción, ven la cuerda de latas a tiempo y pueden saltarla o cortarla con orgullo. Si fallan, ¡CLANC-CLANC-CLANC! Las latas suenan con un estrépito gracioso y ponen en alerta a la patrulla de la entrada.',
            'Aprovecha este momento para explicar cómo funciona la luz, la Visión en la Oscuridad y el orden de marcha en la mesa.'
          ],
          checks: [
            { skill: 'Supervivencia CD 10', detail: 'Siguen las huellas embarradas y los lazos de tela roja sin dar rodeos hasta la colina de la cripta.' },
            { skill: 'Percepción CD 12', detail: 'Descubren el cordel tensado con latas entre dos robles antes de pisarlo y pasan por encima en silencio.' }
          ],
          encounters: [],
          cluesAndLoot: 'Encuentran otro retal de pañuelo rojo justo al pie de la escalera de piedra que baja a la Tumba de la Orden.',
          nextTip: 'Descienden con cautela hacia la entrada custodiada por los vigías (Escena 3).'
        }
      ]
    },
    {
      id: 'tp-ch2',
      title: 'Acto II: La Cripta de los Caballeros',
      scenes: [
        {
          id: 'tp-s3',
          title: '3. La Entrada y la Patrulla Trasga',
          milestone: 'Primer Combate · Nivel 1',
          readAloud: [
            'Los peldaños de granito cubiertos de musgo descienden entre raíces retorcidas hasta una pequeña explanada frente a la boca de la cripta. Dos estatuas erosionadas de caballeros con yelmo y escudo flanquean la arcada de entrada; el paso de los siglos les ha borrado los rostros, pero sus escudos aún muestran la talla gastada de un sol naciente.',
            'Entre las rocas y la maleza del claro arde una hoguera mal hecha cuyo humo gris se enreda en las ramas bajas. Agachados junto a las brasas, dos trasgos de orejas puntiagudas y armaduras de cuero remendado discuten entre gruñidos repartiéndose una hogaza de pan robada, con sus arcos cortos apoyados en una piedra cercana.',
            'Más allá de las puertas de piedra entreabiertas detrás de ellos, la oscuridad de la cripta respira aire frío y trae ecos apagados de cánticos rasposos y el gruñido grave de un animal.'
          ],
          atmosphere: {
            light: 'Noche cerrada bajo los robles; el resplandor tembloroso de la hoguera de los trasgos ilumina un círculo de 20 pies y alarga sombras gigantescas sobre las estatuas.',
            sounds: 'Chisporroteo de leña verde, discusiones chillonas en idioma trasgo y, desde el interior de la cripta, un eco apagado de tambores o golpes rítmicos.',
            smells: 'Humo acre de madera húmeda, pan tostado, tierra mojada y el olor frío a piedra antigua saliendo de la tumba.',
            mood: 'Primer encuentro heroico con aroma a aventura clásica (música sugerida: emboscada en el bosque).'
          },
          dialogues: [
            {
              speaker: 'Trasgo Vigía 1',
              voice: '[voz chillona y quejica, tirando de la hogaza de pan]',
              line: '¡Eh, suelta! ¡Ese trozo grande es mío! Brug dijo que yo vigilo la puerta y tú recoges leña… ¡como nos pille peleando nos echa al lobo!'
            },
            {
              speaker: 'Trasgo Vigía 2 (si lo capturan o intimidan)',
              voice: '[temblando con las orejas gachas y tapándose la cabeza]',
              line: '¡No me peguéis, no me peguéis! ¡La chica está entera en la sala grande con el Chamán Brug! Pero ¡cuidado con el pasillo de dentro, que la losa del medio escupe cuchillas!'
            }
          ],
          details: [
            {
              title: 'Las estatuas de los Caballeros',
              text: 'En el escudo de la estatua derecha, si alguien aparta la hiedra, se lee una sola palabra tallada en piedra: «HONOR». En la izquierda: «LUZ».'
            },
            {
              title: 'El campamento de los vigías',
              text: 'Hay un saco de arpillera con manzanas robadas de Robledal, una vieja marmita y una llave pequeña de hierro oxidado colgada de un cordón junto a la mochila de uno de los trasgos.'
            }
          ],
          dmGuide: [
            'Combate perfecto para estrenar el Tablero Táctico: ya viene precargado con el claro del bosque, las rocas, la maleza y la entrada de la cripta.',
            'Premia cualquier plan creativo de la familia: acercarse entre la maleza en sigilo (Sigilo CD 10), distraerlos con Taumaturgia o Ilusión Menor, o intimidar al último trasgo para que suelte la pista de la trampa.',
            'Si dejan a un trasgo inconsciente para interrogarlo, les cuenta con terror todo sobre Brug, el lobo de cueva y la trampa de la siguiente sala.'
          ],
          checks: [
            { skill: 'Sigilo CD 10', detail: 'Se deslizan tras las rocas y los arbustos sin ser vistos y ganan ventaja en el primer asalto.' },
            { skill: 'Intimidación CD 12', detail: 'Un trasgo asustado se rinde o confiesa dónde está la trampa de cuchillas del pasillo interior.' }
          ],
          encounters: [
            { name: 'Trasgo Vigía', count: 2, hp: 7, ac: 13, init: 12, type: 'foe', stats: 'CA 13 · PG 7 · Vel. 30p · Cimitarra +4 (1d6+2) o Arco corto +4 (1d6+2). Acción Astuta (Destrabarse o Esconderse).' }
          ],
          cluesAndLoot: 'Los trasgos llevan 12 piezas de plata y una llave oxidada que abre los grilletes y cadenas de Alba.',
          nextTip: 'Cruzan la arcada de piedra y bajan hacia la Sala de los Braseros (Escena 4).'
        },
        {
          id: 'tp-s4',
          title: '4. La Sala de los Braseros y la Trampa del Pasillo',
          milestone: 'Trampa y Táctica · Nivel 1',
          readAloud: [
            'El aire se vuelve fresco y silencioso al descender por el pasillo de entrada hacia la cámara principal de la cripta. Cuatro recias columnas cuadradas de piedra sostienen el techo abovedado, cuyas paredes lucen bajorrelieves esculpidos hace siglos: caballeros alzando escudos radiantes para proteger una aldea de sombras retorcidas.',
            'Dos braseros de bronce ennegrecido arden con llamas recién avivadas, proyectando largas sombras danzantes entre las columnas. A mitad del corredor que desemboca en la sala, una de las losas del suelo parece ligeramente más hundida y limpia que las demás, como si el polvo se hubiera sacudido recientemente sobre ella.',
            'Al fondo, tras las columnas, dos siluetas pequeñas se agachan con arcos tensados al oír vuestros pasos, mientras por la rendija de las grandes puertas dobles del fondo se escapa un resplandor rojizo y el olor a hierbas quemadas.'
          ],
          atmosphere: {
            light: 'Luz parpadeante y rojiza de dos braseros de bronce; rincones en penumbra detrás de las cuatro columnas de piedra.',
            sounds: 'Chasquido seco de cuerdas de arco tensándose, ecos metálicos de pasos sobre piedra y un leve murmullo ritual tras las puertas del fondo.',
            smells: 'Piedra fría, polvo seco, aceite de brasero y un aroma penetrante a incienso amargo que llega de la sala final.',
            mood: 'Tensión táctica clásica de mazmorra con coberturas y trampa (música sugerida: mazmorra misteriosa).'
          },
          dialogues: [
            {
              speaker: 'Trasgo Explorador (asomándose tras una columna)',
              voice: '[voz burlona y aguda]',
              line: '¡Je, je! ¡Pisa la losa brillante, gigante torpe! ¡A ver si eres más rápido que el hierro de los caballeros!'
            }
          ],
          details: [
            {
              title: 'La placa grabada en el muro izquierdo',
              text: 'Bajo el bajorrelieve de un caballero arrodillado hay una inscripción limpia y solemne: «Para los fieles que juren guardar la luz contra las sombras, la puerta del honor siempre estará abierta».'
            },
            {
              title: 'La losa de la trampa en el pasillo',
              text: 'Si miran hacia el techo justo encima de la baldosa hundida, distinguen una estrecha ranura oscura donde brilla el filo oxidado de una hoja metálica.'
            }
          ],
          dmGuide: [
            'El tablero táctico de esta escena ya trae el pasillo con la baldosa de trampa (⚠️), las 4 columnas (Cobertura 3/4) y los 2 braseros encendidos.',
            'La Trampa de la Losa: si alguien la pisa sin detectarla, una cuchilla oxidada cae con un chirrido metálico (Salvación de DES CD 12; si falla recibe 1d6 cortante; si supera salta a un lado ileso). Después se queda atascada y deja de ser un peligro.',
            'Anima a los jugadores a leer la inscripción de la pared: ¡es la clave directa para abrir la cámara secreta tras derrotar al jefe!'
          ],
          checks: [
            { skill: 'Investigación o Percepción CD 12', detail: 'Detectan la losa hundida y la ranura oculta en el techo antes de pisarla.' },
            { skill: 'Juego de Manos (o herramientas) CD 11', detail: 'Calzan la baldosa con una piedra o daga para bloquear el mecanismo con seguridad.' }
          ],
          encounters: [
            { name: 'Trasgo Explorador', count: 2, hp: 7, ac: 13, init: 13, type: 'foe', stats: 'CA 13 · PG 7 · Usa las columnas como cobertura. Arco corto +4 (1d6+2).' }
          ],
          cluesAndLoot: 'Si el grupo llega herido antes del gran combate final, recuérdales las pociones de Berta o un breve respiro junto a los braseros.',
          nextTip: 'Empujan las pesadas puertas dobles hacia el santuario del fondo (Escena 5).'
        },
        {
          id: 'tp-s5',
          title: '5. El Altar del Chamán Trasgo (Clímax)',
          milestone: 'Jefe Final y Rescate · Nivel 1',
          readAloud: [
            'Al empujar las pesadas puertas dobles de roble reforzado, los goznes gimen abriendo paso a una cámara circular abovedada de techo altísimo. Presidiendo el fondo de la sala se alza una imponente estatua de mármol blanco de un caballero antiguo, con las manos juntas descansando sobre la empuñadura de un espadón apuntando al suelo.',
            'Atada con cuerdas al pedestal del altar está Alba, con el rostro manchado de polvo pero la mirada valiente y desafiante. En cuanto os ve aparecer en el umbral, una chispa de esperanza le ilumina la cara.',
            'Frente al altar, cubierto con un manto de plumas negras y collares de huesos tintineantes, un trasgo más alto y astuto hace girar un bastón coronado por una brasa viva. A su lado, un lobo gris de ojos ámbar eriza el lomo con un gruñido profundo que hace vibrar el pecho, mientras dos acólitos alzan sus lanzas listos para defender a su líder.'
          ],
          atmosphere: {
            light: 'Llamas vivas de dos grandes braseros y las chispas anaranjadas del bastón del chamán reflejándose en la estatua blanca del caballero.',
            sounds: 'Gruñido ronco del lobo, tintineo de huesos y amuletos del chamán, la voz decidida de Alba y el retumbar de los pasos en la cámara abovedada.',
            smells: 'Humo picante de hierbas quemadas, pelaje húmedo de lobo y piedra fría de cripta.',
            mood: 'Épico, emocionante y heroico (música sugerida: combate de jefe de fantasía).'
          },
          dialogues: [
            {
              speaker: 'Alba (atada junto al altar)',
              voice: '[gritando con valentía al veros entrar]',
              line: '¡Sabía que alguien vendría! ¡Cuidado con el bastón del jefe, dispara chispas de fuego… y el lobo tiene mucha hambre!'
            },
            {
              speaker: 'Brug, Chamán Trasgo',
              voice: '[alzando su bastón entre chispas rojas con voz teatral y fanfarrona]',
              line: '¡Intrusos en el santuario del Gran Brug! ¡Llegáis tarde! ¡Colmillo, muérdeles las botas! ¡Acólitos, enseñadles que nadie interrumpe mi ceremonia!'
            }
          ],
          details: [
            {
              title: 'El Lobo de Cueva ("Colmillo")',
              text: 'Parece más hambriento y asustado del bastón de Brug que malvado de verdad; si alguien le lanza un trozo de carne o raciones, duda un instante olfateando con las orejas moviéndose.'
            },
            {
              title: 'Las cuerdas de Alba',
              text: 'Un nudo grueso y un viejo grillete la sujetan al pedestal; soltarla cuesta 1 acción (o usar al instante la llave oxidada de los vigías).'
            }
          ],
          dmGuide: [
            '¡El clímax de la aventura! Saca partido al mapa precargado del Altar con las columnas, braseros y el pedestal de piedra.',
            'Táctica justa y cinematográfica: Brug dispara chispas mágicas desde atrás dando órdenes grandilocuentes; si Brug cae, el lobo sale disparado hacia el bosque y los acólitos tiran las lanzas huyendo.',
            'En cuanto liberen a Alba, haz que anime al grupo desde detrás de una columna («¡Dale fuerte! ¡Ese bastón ya no asusta a nadie!»).'
          ],
          checks: [
            { skill: 'Atletismo o Juego de Manos CD 10', detail: 'Desatan rápidamente a Alba en medio de la refriega (automático si usan la llave oxidada).' },
            { skill: 'Trato con Animales CD 13', detail: 'Ofrecen comida al lobo: el animal se detiene a olfatear la ración y pierde un turno entero.' }
          ],
          encounters: [
            { name: 'Brug, Chamán Trasgo', count: 1, hp: 18, ac: 13, init: 14, type: 'foe', stats: 'CA 13 · PG 18 · Bastón +3 (1d6+1) o Chispa Mágica a 30p (+4, 1d6+2 fuego). 1 vez por combate lanza Bendición Oscura (+1d4 a un aliado).' },
            { name: 'Lobo de Cueva', count: 1, hp: 11, ac: 13, init: 13, type: 'foe', stats: 'CA 13 · PG 11 · Vel. 40p · Mordisco +4 (1d6+2; Salv. FUE CD 11 o cae Derribado).' },
            { name: 'Trasgo Acólito', count: 2, hp: 7, ac: 13, init: 11, type: 'foe', stats: 'CA 13 · PG 7 · Lanza +4 (1d6+2). Huyen si cae Brug.' }
          ],
          cluesAndLoot: 'En el morral de Brug encuentran 35 PO, un frasco de tinta brillante y una carta arrugada que habla de «vender reliquias encontradas en los bosques en los muelles de Aguas Profundas».',
          nextTip: 'Cuando el silencio regresa a la sala, la estatua del caballero parece guardar un último secreto (Escena 6).'
        },
        {
          id: 'tp-s6',
          title: '6. La Cámara Secreta del Caballero y Regreso Triunfal',
          milestone: 'Acertijo, Tesoro y ¡Nivel 2!',
          readAloud: [
            'Con los últimos ecos del combate desvaneciéndose bajo la bóveda, la sala recobra una paz solemne y luminosa. Alba se frota las muñecas y mira con asombro hacia el pedestal del caballero de piedra: donde antes solo había polvo y hollín, unas letras talladas en plata empiezan a emitir un resplandor suave, como la luz del amanecer sobre la nieve.',
            'La inscripción dice: «Solo quien pronuncie en voz alta el juramento de nuestra Orden ante la espada hallará nuestro legado.»',
            'Más tarde, cuando salgáis de nuevo bajo el cielo estrellado y las antorchas de Robledal brillen a lo lejos, os espera una noche que nadie en el valle olvidará jamás.'
          ],
          atmosphere: {
            light: 'Un brillo plateado sereno emanando de las runas de la estatua; después, el cielo limpio de estrellas y el resplandor cálido de la posada en Robledal.',
            sounds: 'Silencio reverente, el rumor suave de una losa secreta deslizándose sobre piedra… y al volver a la aldea, aplausos, campanas y risas de alegría.',
            smells: 'Aire fresco de noche, piedra limpia y la cena festiva que Berta prepara en la posada.',
            mood: 'Maravilla, orgullo heroico y final emotivo en familia (música sugerida: tema tranquilo y luminoso de victoria).'
          },
          dialogues: [
            {
              speaker: 'Alba (señalando el pedestal iluminado)',
              voice: '[emocionada, mirando a los héroes]',
              line: '¡Mirad! Las letras brillan desde que derrotasteis a los trasgos. En la sala anterior había una placa en la pared… ¿recordáis qué juraban los caballeros de la Orden?'
            },
            {
              speaker: 'Garrick, el Herrero (al reencontrarse con su hija)',
              voice: '[abrazando a Alba con lágrimas de alegría antes de estrechar vuestras manos]',
              line: '¡Mi niña! ¡Estás a salvo! No tengo palabras… tomad estas sesenta piezas de oro, os las habéis ganado mil veces. Y si buscáis nuevas hazañas, mañana parte una caravana hacia la gran ciudad de Aguas Profundas: dicen que un escritor llamado Volo busca héroes valientes en El Portal Bostezante.'
            }
          ],
          details: [
            {
              title: 'El interior de la Cámara Secreta',
              text: 'Al pronunciar el juramento, la pared tras la estatua se desliza sin esfuerzo revelando un pequeño santuario limpio e intacto. Un sarcófago de piedra honrado reposa en paz, y sobre un cojín de terciopelo azul aguardan los dones dejados para nuevos defensores del bien.'
            }
          ],
          dmGuide: [
            'SOLUCIÓN DEL ACERTIJO: Si cualquier jugador dice en voz alta en la mesa «Juro guardar la luz contra las sombras» (o cualquier juramento sincero de proteger a los inocentes contra la oscuridad), ¡la pared secreta se abre con una brisa cálida!',
            'Si los niños dudan, haz que Alba señale las palabras o permite una tirada fácil de Inteligencia CD 10 para recordar la frase de la sala 4.',
            '¡Celebrad la victoria! De vuelta en la Posada del Jabalí Dorado, Berta sirve pastel de manzana gratis y todo el grupo sube a NIVEL 2 (pulsa "▲ Subir Nivel" en sus fichas).',
            'GANCHO PERFECTO: Si quieren seguir con estos mismos personajes, la caravana del día siguiente los lleva directos a «El Golpe de los Dragones» en Aguas Profundas.'
          ],
          checks: [
            { skill: 'Investigación CD 11', detail: 'Perciben la rendija casi invisible en el muro de piedra detrás de la estatua.' }
          ],
          encounters: [],
          cluesAndLoot: 'Tesoro de la Cámara Secreta: 1) Arma "Filo del Alba" (+1 al ataque y daño, brilla suavemente si hay trasgos a 30 pies); 2) Anillo de Chispa (permite lanzar el truco Luz a voluntad); 3) 2 Pociones de Curación y 40 PO. + 60 PO de Garrick. ¡HITO: Suben a NIVEL 2!',
          nextTip: '¡Aventura completada! Podéis continuar con los mismos héroes directamente en "El Golpe de los Dragones".'
        }
      ]
    }
  ]
};
