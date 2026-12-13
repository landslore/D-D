/**
 * Aventura completa familiar: El Misterio de la Torre de la Lechuza (Niveles 1–2 · 2 sesiones)
 * Edición narrativa atmosférica con lecturas ampliadas, sentidos, diálogos y detalles de entorno.
 */
export const TORRE_LECHUZA_ADVENTURE = {
  id: 'torre-lechuza',
  title: 'El Misterio de la Torre de la Lechuza',
  subtitle: 'Aventura completa de fantasía y puzles · Niveles 1–2 (2 sesiones)',
  levels: 'Niveles 1–2',
  sessionsEstimate: '2 sesiones (3–4 horas)',
  setting: 'Puerto Brisa (Costa de la Espada)',
  tone: 'Mágico, divertido, lleno de ingenio y acertijos para toda la familia',
  dmNotice: 'Aventura 100% completa lista para dirigir sin preparación previa: textos evocadores para leer en voz alta, sentidos, diálogos con notas de voz, soluciones a todos los puzles, opciones pacíficas y mapas tácticos precargados.',
  dmOverview: [
    'Premisa: El bondadoso y despistado mago Barnaby lleva dos días sin bajar de su torre blanca en el acantilado. Esta mañana sus libros voladores escaparon por la ventana para robar bollos de canela y las campanas del pueblo suenan a destiempo.',
    'Qué ocurrió en realidad (solo para el Máster): Cuatro kóbolds bromistas se colaron por el sótano de la torre, encontraron una Varita de Burbujas y Desorden, encerraron sin querer a Barnaby en su propia despensa y descontrolaron todos los encantamientos domésticos de la torre.',
    'Ritmo: 6 escenas rebosantes de fantasía luminosa (al estilo estudio de animación mágica) que mezclan humor, acertijos visuales, diplomacia y un enfrentamiento muy divertido entre burbujas.'
  ],
  initialNpcs: [
    { id: 'tl-npc-alcaldesa', name: 'Alcaldesa Clara', attitude: 'ally', location: 'Plaza de Puerto Brisa', notes: 'Mujer energética y muy querida en el pueblo. Ofrece 75 PO y pastel de manzana gratis si comprueban que Barnaby está bien.' },
    { id: 'tl-npc-barnaby', name: 'Mago Barnaby', attitude: 'ally', location: 'Despensa de la Torre de la Lechuza', notes: 'Mago anciano adorable con barba blanca manchada de migas y sombrero azul lleno de estrellas; se ha quedado encerrado comiendo galletas.' },
    { id: 'tl-npc-chispa', name: 'Chispa (Líder Kóbold)', attitude: 'enemy', location: 'Sótano de la Torre', notes: 'Kóbold dramático y presumido con una corona de cartón torcida que agita la varita de burbujas mágicas.' }
  ],
  initialQuests: [
    { id: 'tl-q1', title: 'Investigar la Torre de la Lechuza y rescatar al mago Barnaby', notes: 'La torre blanca corona el acantilado verde, a 15 minutos a pie desde la plaza de Puerto Brisa.', status: 'active' }
  ],
  chapters: [
    {
      id: 'tl-ch1',
      title: 'Parte I: Rumbo a la Torre Encantada',
      scenes: [
        {
          id: 'tl-s1',
          title: '1. Las Campanas Locas de Puerto Brisa',
          milestone: 'Inicio · Niveles 1–2',
          readAloud: [
            'Puerto Brisa es un pueblo costero pintado de blanco y azul que huele a mar limpio, flores de balcón y pan recién horneado. El sol brilla sobre los barcos pesqueros y los vecinos charlan en la plaza empedrada… hasta que el campanario del ayuntamiento enloquece de golpe.',
            '«¡DONG! ¡DONG! ¡DONG!» La gran campana de bronce da trece campanadas seguidas cuando apenas es mediodía, asustando a una bandada de gaviotas. Y antes de que nadie pueda decir una palabra, tres gruesos libros encuadernados en cuero pasan aleteando con sus tapas sobre vuestras cabezas como si fueran pájaros regordetes… ¡y uno de ellos baja en picado sobre el mostrador de la panadería y se lleva volando un bollo de canela humeante!',
            'Entre risas nerviosas de los vecinos, la alcaldesa Clara cruza la plaza corriendo hacia vosotros con la banda oficial torcida y un manojo de llaves tintineando en la mano.'
          ],
          atmosphere: {
            light: 'Mañana radiante de costa con reflejos dorados sobre el mar azul y casas encaladas.',
            sounds: 'Campanadas descompasadas resonando por toda la plaza, aleteo de páginas de papel, gritos divertidos del panadero y gaviotas riendo en el cielo.',
            smells: 'Brisa marina, bollos de canela recién salidos del horno y margaritas de las jardineras.',
            mood: 'Luminoso, mágico y lleno de humor de cuento de fantasía (música sugerida: aldea costera alegre).'
          },
          dialogues: [
            {
              speaker: 'Alcaldesa Clara',
              voice: '[resoplando y señalando hacia la torre blanca en lo alto del acantilado verde]',
              line: '¡Son los libros del viejo mago Barnaby! Nunca hacen estas trastadas cuando él está despierto, y lleva dos días sin bajar a comprar su té ni sus galletas. ¡Os ruego que subáis a la Torre de la Lechuza a comprobar que esté bien! El pueblo os pagará setenta y cinco monedas de oro… y todo el pastel de manzana que podáis comer.'
            },
            {
              speaker: 'El Panadero (agitando una pala de madera hacia el cielo)',
              voice: '[medio enfadado, medio muerto de risa]',
              line: '¡Eh, diccionario ladrón, vuelve aquí con mi bollo! ¡Si me traéis la receta mágica de vuelta os regalo otro recién hecho!'
            }
          ],
          details: [
            {
              title: 'Si atrapan uno de los libros voladores',
              text: 'Al sostenerlo con cuidado, el libro deja de agitar las tapas, ronronea como un gato satisfecho y se abre solo por una página donde alguien escribió con tinta temblorosa: «¡Socorro! ¡Pequeños intrusos con escamas en el sótano! ¡Tienen mi varita!».'
            },
            {
              title: 'El sendero hacia el acantilado',
              text: 'Un camino zigzagueante entre margaritas y romero sube hacia la esbelta torre de piedra blanca rematada por una veleta de latón con forma de lechuza.'
            }
          ],
          dmGuide: [
            'Invita a la mesa a intentar atrapar uno de los libros traviesos (Acrobacias o Atletismo CD 11): ¡es una escena inicial divertidísima para romper el hielo!',
            'Si nadie atrapa el libro, un niño del pueblo señala con entusiasmo unas pequeñas huellas de garras reptilianas que suben por las rocas hacia el jardín trasero de la torre.',
            'La alcaldesa entrega la llave de hierro de la verja del jardín y el panadero regala un bollo de canela extra «por si Barnaby tiene hambre» (¡que resultará oro puro con los kóbolds!).'
          ],
          checks: [
            { skill: 'Atletismo o Acrobacias CD 11', detail: 'Atrapan un libro volador al vuelo y leen la nota de auxilio garabateada por Barnaby.' },
            { skill: 'Conocimiento Arcano CD 10', detail: 'Advierten que los encantamientos domésticos de la torre han perdido la supervisión de su creador.' }
          ],
          encounters: [],
          cluesAndLoot: 'Llave de la verja del jardín y 1 bollo de canela recién horneado (un soborno irresistible para los kóbolds del sótano).',
          nextTip: 'Suben la colina bañada por el sol hasta la verja de la Torre de la Lechuza (Escena 2).'
        },
        {
          id: 'tl-s2',
          title: '2. El Jardín de las Escobas Traviesas',
          milestone: 'Entrada y Primer Reto',
          readAloud: [
            'Al girar la llave en la verja de hierro forjado, se despliega ante vosotros un jardín encantador rodeado de setos aromáticos, un estanque pequeño con nenúfares y bancos de madera tallados con búhos. Al fondo se eleva la Torre de la Lechuza, de piedra blanca impecable, mientras su veleta gira suavemente con la brisa del mar.',
            'Pero algo curioso ocurre sobre el caminito de guijarros blancos: dos escobas de madera y paja flotan erguidas a un palmo del suelo, barriendo de un lado a otro con un entusiasmo frenético y levantando nubecitas de polvo brillante.',
            'En cuanto vuestra primera bota pisa los guijarros impecables, las dos escobas se congelan en seco. Giran lentamente sus mangos hacia vosotros como dos perros guardianes indignados, inclinan sus cerdas hacia delante… ¡y se lanzan volando a escobazos para expulsaros del jardín!'
          ],
          atmosphere: {
            light: 'Sol brillante de media tarde sobre piedra blanca, flores vivas y reflejos azules en el estanque del jardín.',
            sounds: 'El "fush-fush" frenético de paja barriendo piedras, zumbido de abejas, el murmullo del agua y una melodía de caja de música escapándose de la puerta de la torre.',
            smells: 'Hierba recién cortada, romero, jazmín y un levísimo olor a ozono chispeante de magia doméstica.',
            mood: 'Juguetón y de cuento clásico (estilo aprendiz de brujo) (música sugerida: fantasía pícara y ligera).'
          },
          dialogues: [
            {
              speaker: 'El Felpudo Encantado (bordado con hilos dorados frente a la puerta)',
              voice: '[cuando alguien se fija en el umbral de piedra]',
              line: 'Límpiate bien las botas antes de pasar… ¡o las escobas te barrerán hasta el mar!'
            }
          ],
          details: [
            {
              title: 'El estanque y los bancos del jardín',
              text: 'En el estanque nadan tres peces dorados que hacen burbujas en forma de estrellitas cada vez que alguien se acerca a mirar.'
            },
            {
              title: 'Cómo calmar a las escobas sin luchar',
              text: 'Si un jugador se limpia ostentosamente los pies en el felpudo, se quita las botas o les ordena con autoridad «¡Barred hacia la verja!», la escoba inclina el mango educadamente y deja de molestarle.'
            }
          ],
          dmGuide: [
            'El tablero precargado del Jardín ya incluye los setos de maleza, el estanque, los bancos de madera y la puerta de entrada de la torre.',
            'Premia el ingenio: cualquier solución divertida (limpiarse los pies, flotar, distraerlas tirando hojas secas a otro lado) funciona de maravilla.',
            'Si hay combate, mantén un tono cómico y ligero: al llegar a 0 PG, las escobas simplemente se deshacen en un remolino inofensivo de ramitas, lazos azules y purpurina mágica.'
          ],
          checks: [
            { skill: 'Conocimiento Arcano CD 11', detail: 'Pronuncian una palabra de mando de descanso doméstico y apagan una de las escobas al instante.' },
            { skill: 'Percepción CD 11', detail: 'Ven el bordado dorado del felpudo: limpiarse los pies detiene al momento el ataque de las escobas.' }
          ],
          encounters: [
            { name: 'Escoba Animada Traviesa', count: 2, hp: 14, ac: 13, init: 13, type: 'foe', stats: 'CA 13 · PG 14 · Vel. 30p vuelo · 2 escobazos +4 (1d4+2 contundente). Si alguien se limpia los pies en el felpudo, deja de atacarle.' }
          ],
          cluesAndLoot: 'Superado el jardín, la pesada puerta de roble de la torre está entornada y del interior llega la música cálida de una caja de música.',
          nextTip: 'Cruzan el umbral hacia la planta baja: La Biblioteca Flotante (Escena 3).'
        }
      ]
    },
    {
      id: 'tl-ch2',
      title: 'Parte II: Los Pisos de la Torre y el Sótano',
      scenes: [
        {
          id: 'tl-s3',
          title: '3. La Biblioteca Flotante (Acertijo de los Tres Tomos)',
          milestone: 'Puzle · Niveles 1–2',
          readAloud: [
            'La planta baja de la torre es una biblioteca circular sacada de un sueño. Estanterías de nogal suben en espiral hasta una cúpula de cristal pintado de azul, y una docena de libros de colores aletea perezosamente cerca del techo dejando caer diminutas chispas de luz como luciérnagas.',
            'En el centro hay una mesita de té con tazas de porcelana que aún conservan calor y un pequeño gatito de cerámica azul que parpadea y mueve la cola como si estuviera vivo, abrazando con sus patitas un libro de tapas verdes.',
            'A un lado, la escalera de caracol que desciende al sótano está sellada por una cortina mágica de luz azul transparente que vibra con un suave zumbido. Justo delante se alza un elegante atril de latón con tres huecos vacíos y una placa grabada en letras doradas: «Coloca primero el color del sol, después el color del cielo y al final el color del bosque».'
          ],
          atmosphere: {
            light: 'Luz suave teñida de azul y dorado filtrándose por la cúpula de cristal y reflejándose en la barrera arcana.',
            sounds: 'Melodía dulce de una caja de música, suave revoloteo de páginas en lo alto y el ronroneo diminuto de porcelana del gatito encantado.',
            smells: 'Papel antiguo, té de manzanilla y miel, madera encerada y canela.',
            mood: 'Mágico, sereno y estimulante para resolver en familia (música sugerida: biblioteca encantada).'
          },
          dialogues: [
            {
              speaker: 'El Atril Parlante (cuando colocan un libro en orden equivocado)',
              voice: '[soltando una nubecita inofensiva de purpurina dorada y un estornudo cómico]',
              line: '¡ATCHÍS! Perdón… ese color no toca todavía. Recordad: ¡primero el Sol, luego el Cielo y al final el Bosque!'
            }
          ],
          details: [
            {
              title: 'El Tomo Amarillo (El Sol)',
              text: 'Reposa tranquilo sobre la mesita de té junto a una tetera con forma de búho; tiene un sol sonriente repujado en la portada y está tibio al tacto.'
            },
            {
              title: 'El Tomo Azul (El Cielo)',
              text: 'Vuela en círculos perezosos a la altura de la cabeza dejando una estela de nubecitas diminutas; se puede atrapar fácilmente con destreza o ofreciéndole una miga de bollo.'
            },
            {
              title: 'El Tomo Verde (El Bosque)',
              text: 'El gatito de cerámica no está enfadado: solo quiere mimos. En cuanto alguien le rasca detrás de las orejas o le habla con voz dulce, ronronea feliz y suelta el libro.'
            }
          ],
          dmGuide: [
            'SOLUCIÓN DEL PUZLE: Colocar los 3 libros en el atril en orden exacto: 1º Amarillo (Sol), 2º Azul (Cielo), 3º Verde (Bosque).',
            'Deja que cada miembro de la familia consiga uno de los tres libros (¡así todos participan y resuelven juntos el acertijo!).',
            'Al colocar el tercero, el atril toca un acorde de arpa precioso y la cortina azul se disuelve en chispas de estrellas, dejando paso a la escalera del taller.'
          ],
          checks: [
            { skill: 'Investigación CD 10', detail: 'Localizan de inmediato los tres tomos especiales repartidos por la biblioteca.' },
            { skill: 'Trato con Animales o Interpretación CD 10', detail: 'El gatito de cerámica se derrite en ronroneos y entrega el libro Verde con una reverencia.' }
          ],
          encounters: [],
          cluesAndLoot: 'Sobre la mesa de té aguardan un Pergamino de Bendición (1 uso) y 1 Poción de Curación con una etiqueta a mano que dice «Para dolores de cabeza mágicos».',
          nextTip: 'Descienden la escalera de caracol hacia el taller intermedio donde se oyen chirridos metálicos (Escena 4).'
        },
        {
          id: 'tl-s4',
          title: '4. El Taller del Golem de Madera Averiado',
          milestone: 'Diplomacia o Combate',
          readAloud: [
            'Al bajar al taller intermedio os recibe el olor agradable a serrín de pino, barniz fresco y aceite de lavanda. Las mesas de trabajo están cubiertas de engranajes de latón, cristales azules diminutos y planos de juguetes mecánicos dibujados por Barnaby.',
            'Pero justo frente a la pesada puerta del sótano se interpone una figura enorme y entrañable: un golem tallado en madera de roble del tamaño de un oso, con una pajarita pintada en el pecho, grandes ojos de botón brillantes… y una rueda dentada torcida en su espalda que chirría y suelta chispitas cada vez que gira.',
            'Da un paso pesado y torpe hacia delante alzando una tetera vacía en una mano y un cucharón gigante en la otra, mientras su boca articulada se abre y cierra repitiendo con voz metálica desajustada.'
          ],
          atmosphere: {
            light: 'Lámparas de cristal azulado colgando sobre bancos de trabajo llenos de herramientas de relojería.',
            sounds: 'Chirrido rítmico «ñiic-ñiic» de un engranaje suelto, pisadas huecas de madera pesada y risitas amortiguadas subiendo desde el sótano.',
            smells: 'Virutas de madera de cedro, aceite de relojero, cera de abeja y lavanda.',
            mood: 'Curioso, cómico y con encanto mecánico (música sugerida: taller de relojería mágico).'
          },
          dialogues: [
            {
              speaker: 'Tito, el Golem de Madera Averiado',
              voice: '[voz robótica simpática que cambia de tono por el engranaje suelto]',
              line: '¡BEEP! ALERTA DE INTRUSO. HORA DEL TÉ. NO PASAR AL SÓTANO. ¿QUIERE AZÚCAR O UN CUCHARAZO? ¡BEEP-CLANC!'
            },
            {
              speaker: 'Tito (si lo reparan o juegan a la hora del té)',
              voice: '[con un suspiro mecánico de alivio y una reverencia muy educada]',
              line: '¡Clinc! Engranaje alineado. Gracias, distinguidos invitados. Unos lagartos con sombreros robaron la varita y encerraron al maestro Barnaby abajo. Tomad la llave de la despensa, por favor.'
            }
          ],
          details: [
            {
              title: 'El engranaje de la espalda',
              text: 'Sobresale claramente entre sus omóplatos de madera: basta con deslizarse detrás y encajarlo con un giro firme para devolverle la cordura.'
            },
            {
              title: 'El servicio de té sobre el banco',
              text: 'Hay tazas de latón y un plato de galletas de madera pintada: si alguien se sienta y le sigue la corriente diciendo «¡Sí, dos terrones, por favor!», Tito se distrae encantado.'
            }
          ],
          dmGuide: [
            'El mapa precargado del Taller Arcano ya trae los bancos de trabajo, cristales, columnas y la puerta del sótano.',
            'Anima a probar la solución pacífica o cómica: reparar su espalda (Juego de Manos o Arcano CD 12) o jugar a la "hora del té" (Interpretación CD 11).',
            'Si pelean, cuando Tito llegue a 0 PG simplemente se sienta en el suelo como un juguete sin cuerda diciendo «Batería baja… dulces sueños…» sin romperse.'
          ],
          checks: [
            { skill: 'Juego de Manos o Conocimiento Arcano CD 12', detail: 'Encajan el engranaje suelto de la espalda de Tito y vuelve a ser el mayordomo más amable del mundo.' },
            { skill: 'Interpretación o Persuasión CD 11', detail: 'Aceptan una taza imaginaria de té y Tito, emocionado, desbloquea la puerta del sótano.' }
          ],
          encounters: [
            { name: 'Tito, Golem de Madera Averiado', count: 1, hp: 26, ac: 13, init: 8, type: 'foe', stats: 'CA 13 · PG 26 · Vel. 20p · Golpe de madera +4 (1d8+2 contundente). Vulnerable al fuego, pero Barnaby agradecerá si no lo queman.' }
          ],
          cluesAndLoot: 'Si lo reparan o lo calman, Tito les entrega una llave brillante de latón que abre directamente la despensa donde está encerrado Barnaby.',
          nextTip: 'Abren la puerta del sótano, de donde escapan burbujas iridiscentes y risitas escamosas (Escena 5).'
        },
        {
          id: 'tl-s5',
          title: '5. El Sótano de los Kóbolds Bromistas (Clímax)',
          milestone: 'Encuentro Final · Niveles 1–2',
          readAloud: [
            'En cuanto abrís la puerta del sótano, una cascada de burbujas de jabón gigantes que brillan con todos los colores del arcoíris sale flotando hacia el techo. ¡El sótano entero parece una fiesta descontrolada!',
            'Tres pequeños seres reptilianos de escamas rojizas —kóbolds— lucen gorros de cocinero y cacerolas a modo de casco mientras saltan sobre barriles de sidra y mesas volcadas. Encaramado a un tonel central, su líder lleva una corona de cartón torcida y agita con gran solemnidad una varita de madera brillante que dispara ráfagas de espuma encantada.',
            'Al fondo, tras la puerta de madera de la despensa, resuenan varios golpes impacientes acompañados de una voz anciana pero animosa: «¡Eh! ¿Hay alguien normal ahí fuera? ¡Sacadme, por favor, que ya me he terminado hasta las galletas de jengibre!»'
          ],
          atmosphere: {
            light: 'Antorchas y un brasero reflejando destellos de arcoíris en cientos de burbujas mágicas flotando por toda la estancia.',
            sounds: 'Explosiones suaves de burbujas («¡plop, plop!»), risitas chillonas de kóbolds, barriles rodando y golpes en la puerta de la despensa.',
            smells: 'Jabón de lavanda, sidra dulce de manzana, galletas recién comidas y polvo de sótano.',
            mood: 'Divertido, caótico y perfecto para un clímax familiar (música sugerida: combate travieso y dinámico).'
          },
          dialogues: [
            {
              speaker: 'Chispa, "Rey de las Burbujas"',
              voice: '[alzando su corona de cartón y hablando con voz teatral y chillona]',
              line: '¡Alto ahí, gigantes sin corona! ¡Estáis ante Su Majestad Chispa, Emperador de la Espuma! ¡Rendíos o probaréis la furia resbaladiza de mi cetro mágico!'
            },
            {
              speaker: 'Mago Barnaby (desde detrás de la puerta de la despensa)',
              voice: '[voz amable y un poco amortiguada por la madera]',
              line: '¡Cuidado con esa varita, amigos! Solo hace burbujas y cosquillas, ¡pero resbalan muchísimo! Y si les enseñáis algo rico de comer suelen olvidarse de pelear.'
            }
          ],
          details: [
            {
              title: 'Los barriles y trampas bromistas',
              text: 'Hay dos baldosas marcadas con espuma resbaladiza y barriles perfectos para parapetarse contra las hondas de los kóbolds.'
            },
            {
              title: 'La puerta de la despensa',
              text: 'Tiene un cerrojo exterior con llave de latón (la de Tito) o puede abrirse fácilmente con un poco de maña.'
            }
          ],
          dmGuide: [
            'El mapa precargado del Sótano ya incluye los barriles, mesas volcadas, trampas resbaladizas y la puerta cerrada de la despensa de Barnaby.',
            'Opción diplomática genial: si sacan el bollo de canela de la panadería (o comida) y negocian dejarlos marchar en paz a cambio de la varita (Persuasión o Intimidación CD 12), ¡Chispa hace un discurso dramático y acepta el trato!',
            'En combate: haz que las burbujas sean graciosas (un ¡PLOP! que hace patinar sin resultar cruel). Si caen Chispa o 2 kóbolds, los demás levantan las manitas gritando «¡Tregua, tregua!».'
          ],
          checks: [
            { skill: 'Persuasión o Intimidación CD 12', detail: 'Convencen a Chispa de entregar la varita a cambio de comida y libertad para escapar.' },
            { skill: 'Juego de Manos CD 11', detail: 'Si no trajeron la llave de Tito, abren con maña el pestillo de la despensa de Barnaby.' }
          ],
          encounters: [
            { name: 'Chispa, Líder Kóbold', count: 1, hp: 16, ac: 13, init: 14, type: 'foe', stats: 'CA 13 · PG 16 · Daga +4 (1d4+2) o Varita de Burbujas (15p: Salv. DES CD 11 o 1d4 fuerza y cae Derribado entre espuma).' },
            { name: 'Kóbold Bromista', count: 3, hp: 6, ac: 12, init: 12, type: 'foe', stats: 'CA 12 · PG 6 · Honda +4 (1d4+2) o Cuchara de madera +3 (1d4+1). Tácticas de Manada.' }
          ],
          cluesAndLoot: 'Recuperan la Varita de Burbujas y Chispas de Barnaby y liberan por fin al anciano mago.',
          nextTip: 'Celebración en la torre y regreso triunfal a Puerto Brisa (Escena 6).'
        },
        {
          id: 'tl-s6',
          title: '6. El Rescate de Barnaby y Recompensa',
          milestone: 'Final y Subida de Nivel',
          readAloud: [
            'Al abrir la puerta de la despensa emerge un anciano regordete de ojos azules chispeantes y barba blanca cubierta de migas de galleta, recolocándose su enorme sombrero puntiagudo decorado con estrellas de plata. Se sacude la túnica, mira el sótano lleno de burbujas flotantes y suelta una carcajada contagiosa.',
            'Con un elegante chasquido de dedos, la magia de la torre vuelve a obedecer a su dueño: las burbujas estallan en una lluvia suave de estrellas doradas, las escobas regresan ordenadamente al armario, los libros vuelven a posarse en sus estantes batiendo las páginas satisfechos y, allá abajo en Puerto Brisa, la campana del ayuntamiento vuelve a dar la hora exacta con un tañido cristalino.',
            'Media hora después estáis sentados en la plaza soleada ante una mesa repleta de tarta de manzana humeante mientras todo el pueblo brinda por vosotros.'
          ],
          atmosphere: {
            light: 'Atardecer dorado sobre el puerto y chispas mágicas desvaneciéndose suavemente en la brisa marina.',
            sounds: 'Carcajada cálida de Barnaby, tintineo de magia restaurada, campanas en armonía y aplausos en la plaza de Puerto Brisa.',
            smells: 'Tarta de manzana recién horneada, té de canela y brisa fresca del mar.',
            mood: 'Alegre, entrañable y mágico (música sugerida: cierre luminoso de cuento).'
          },
          dialogues: [
            {
              speaker: 'Mago Barnaby',
              voice: '[sonriendo de oreja a oreja mientras saca dos paquetes envueltos en tela azul estrellada]',
              line: '¡Benditos seáis! ¡Habéis salvado mi torre, mi reputación y el orgullo del pobre Tito! Un mago agradecido nunca despide a sus héroes con las manos vacías… y si algún día viajáis a Aguas Profundas, llevad esta carta a mi viejo amigo Volo en El Portal Bostezante.'
            }
          ],
          details: [
            {
              title: 'El destino de los kóbolds',
              text: 'Si los dejaron marchar en paz, al bajar al pueblo ven a lo lejos cuatro siluetas pequeñas marchando hacia las colinas felices con su bollo de canela… y una nota mal escrita pidiendo perdón.'
            }
          ],
          dmGuide: [
            'La alcaldesa Clara entrega la bolsa prometida de 75 PO y el panadero sirve la mejor merienda de la Costa de la Espada.',
            'Deja que los jugadores decidan quién lleva la Capa de Plumas de Lechuza y quién guarda la Varita de Chispas y Burbujas.',
            'Enlace perfecto hacia «El Golpe de los Dragones»: la carta de recomendación de Barnaby abre las puertas de El Portal Bostezante en Aguas Profundas.'
          ],
          checks: [],
          encounters: [],
          cluesAndLoot: 'Recompensas: 75 PO + Capa de Plumas de Lechuza (ventaja en 1 prueba de Percepción o Sigilo al día) + Varita de Chispas y Burbujas (3 cargas/día para crear luces, burbujas divertidas o el truco Prestidigitación). HITO: ¡Suben de nivel!',
          nextTip: '¡Aventura completada! Guarda el resumen en el Diario y exporta el JSON de la partida.'
        }
      ]
    }
  ]
};
