/**
 * Guía del Máster paso a paso: El Golpe de los Dragones (Aguas Profundas · Niveles 1–5)
 * Estructura original de acompañamiento para dirigir la campaña urbana en mesa con familia.
 */
export const DRAGON_HEIST_ADVENTURE = {
  id: 'dragon-heist',
  title: 'El Golpe de los Dragones',
  subtitle: 'Guía del Máster paso a paso · Aguas Profundas (Niveles 1–5)',
  levels: 'Niveles 1–5',
  sessionsEstimate: '8–14 sesiones',
  setting: 'Aguas Profundas (Costa de la Espada)',
  tone: 'Misterio urbano, investigación, humor y búsqueda del tesoro',
  dmNotice: 'Guía práctica original para el Máster que estructura los 4 capítulos, escenas, pistas, PNJs y combates de la campaña en Aguas Profundas. Acompaña al módulo oficial y te guía escena a escena sin tener que memorizarlo.',
  dmOverview: [
    'Premisa: El antiguo Señor Abierto de Aguas Profundas ocultó 500.000 monedas de oro ("dragones") en una bóveda secreta bajo la ciudad. Para abrirla hace falta la Piedra de Golorr y tres llaves.',
    'Ritmo por niveles: Capítulo 1 (Nivel 1) → suben a Nivel 2 al rescatar a Floon → Capítulo 2 (Nivel 2, la taberna y facciones) → suben a Nivel 3 tras sus primeras misiones → Capítulo 3 (Nivel 3, la Bola de Fuego) → suben a Nivel 4 al iniciar la persecución → Capítulo 4 y Bóveda (Nivel 4 → 5).',
    'Elección de Villano / Estación: Antes del Capítulo 3 elige tu villano principal según el tono que prefieras para tu familia: Otoño (Jarlaxle — el más divertido y estilo capa y espada), Primavera (Xanathar — un contemplador excéntrico con su pez dorado), Verano (Los Cassalanter — drama noble y misterioso) o Invierno (Manshoon — mago siniestro).',
    'Consejo para jugar en familia: Aguas Profundas tiene leyes estrictas (El Código Legal). Recuerda a los jugadores que la Guardia Urbana ayuda a los ciudadanos honestos y que hablar, investigar o engañar suele funcionar mejor que empezar peleas en mitad de la calle.'
  ],
  initialNpcs: [
    { id: 'dh-npc-durnan', name: 'Durnan', attitude: 'ally', location: 'Posada El Portal Bostezante', notes: 'Dueño veterano y exaventurero. Sirve jarras y defiende su taberna con un espadón si sube algún monstruo del pozo.' },
    { id: 'dh-npc-volo', name: 'Volothamp "Volo" Geddarm', attitude: 'ally', location: 'El Portal Bostezante', notes: 'Escritor famoso y algo distraído. Contrata al grupo para encontrar a su amigo Floon.' },
    { id: 'dh-npc-renaer', name: 'Renaer Neverember', attitude: 'ally', location: 'Aguas Profundas', notes: 'Hijo del anterior Señor Abierto. Noble amable y buen aliado; los secuestradores lo confundieron con Floon.' },
    { id: 'dh-npc-floon', name: 'Floon Blagmaar', attitude: 'ally', location: 'Aguas Profundas', notes: 'Amigo carismático de Volo. Secuestrado por error debido a su parecido con Renaer.' },
    { id: 'dh-npc-lif', name: 'Lif (el fantasma)', attitude: 'neutral', location: 'Mansión Cráneo de Troll', notes: 'Antiguo tabernero espectral de la mansión. Si reparan y reabren la taberna con cariño, se vuelve un ayudante silencioso.' },
    { id: 'dh-npc-guardia', name: 'Guardia Urbana de Aguas Profundas', attitude: 'neutral', location: 'Patrullas por toda la ciudad', notes: 'Visten de verde y oro. Acuden rápido si hay gritos o explosiones; respetan a quienes colaboran.' }
  ],
  initialQuests: [
    { id: 'dh-q1', title: 'Cap. 1: Encontrar a Floon Blagmaar por encargo de Volo', notes: 'Volo ofrece 100 monedas de oro a cada aventurero (aunque al final pagará con algo mucho mejor: ¡una mansión!).', status: 'active' },
    { id: 'dh-q2', title: 'Recordatorio: Respetar el Código Legal de Aguas Profundas', notes: 'No atacar ciudadanos ni a la Guardia; entregar a los malhechores a la justicia da buena fama.', status: 'active' }
  ],
  chapters: [
    {
      id: 'dh-ch1',
      title: 'Capítulo 1: Un amigo en apuros (Nivel 1)',
      scenes: [
        {
          id: 'dh-s1',
          title: '1.1 La Posada del Portal Bostezante',
          milestone: 'Inicio · Nivel 1',
          readAloud: '«La enorme sala común de El Portal Bostezante bulle de música, risas y olor a estofado especiado. En el mismísimo centro de la taberna se abre un pozo de piedra de doce metros de ancho con una polea y una cesta de cuerda que desciende hacia la oscuridad de Bajomontaña. Mientras disfrutáis de vuestra bebida, una pelea estalla en una mesa cercana… ¡y al mismo tiempo algo enorme y rugiente empieza a trepar por el borde del pozo!»',
          dmGuide: [
            'Deja que cada miembro de la familia presente a su personaje en la taberna antes de que estalle el jaleo.',
            'Primero se desata una trifulca menor entre una humana de los Zhentarim (Yagra) y unos matones del Gremio de Xanathar. Si los héroes ayudan a calmarla, se ganan el respeto de Durnan y de Yagra.',
            'Justo después, un trol herido (y unos pocos stirges / estriges voladores) trepa desde el pozo. ¡Tranquilo! Durnan salta por encima de la barra con su espadón y se encarga del trol: los personajes solo deben encargarse de los 3 estriges que revolotean hacia las mesas para brillar sin peligro mortal.',
            'Cuando todo se calma, un hombre elegante con boina y libreta en mano —Volothamp Geddarm— se acerca impresionado por su valentía y les ofrece un trabajo urgente: su amigo Floon desapareció anoche tras salir de la taberna El Dragón Ensartado.'
          ],
          checks: [
            { skill: 'Perspicacia CD 11', detail: 'Notan que Volo está realmente preocupado y que aunque habla con grandilocuencia, probablemente no tiene tanto oro encima como dice.' },
            { skill: 'Percepción CD 12', detail: 'Advierten los tatuajes de un ojo redondo (Gremio de Xanathar) en los matones de la pelea.' },
            { skill: 'Persuasión CD 13', detail: 'Volo acepta pagar un pequeño adelanto de 10 PO por personaje para gastos de investigación.' }
          ],
          encounters: [
            { name: 'Estrige (Stirge)', count: 3, hp: 4, ac: 14, init: 14, type: 'foe', stats: 'CA 14 · PG 4 · Vel. 40p vuelo · Ataque: +5, 1d4+3 perforante (se engancha; quitarlo cuesta una acción). Durnan se ocupa del trol en el fondo.' }
          ],
          cluesAndLoot: 'Pista clave: Floon fue visto por última vez en la taberna «El Dragón Ensartado» en el Barrio del Puerto, tomando copas con un joven noble pelirrojo (Renaer Neverember). Adelanto de Volo: 10 PO por héroe.',
          nextTip: 'Cuando salgan hacia el Barrio del Puerto, pasa a la escena 1.2.'
        },
        {
          id: 'dh-s2',
          title: '1.2 Pistas en el Barrio del Puerto y el Almacén Zhentarim',
          milestone: 'Investigación · Nivel 1',
          readAloud: '«La niebla del puerto envuelve los muelles y las farolas de aceite. En la taberna El Dragón Ensartado —un barco destartalado encallado entre edificios— el ambiente es rudo pero los marineros hablan rápido si alguien invita a una ronda. Poco después seguís el rastro por la estrecha Calle de la Vela hasta un almacén silencioso con el símbolo de una serpiente alada pintado discretamente junto a la puerta.»',
          dmGuide: [
            'En El Dragón Ensartado descubren que Floon y Renaer salieron juntos y cinco hombres de negro (Zhentarim) los siguieron callejón abajo.',
            'Antes de llegar al almacén pueden ver un callejón donde la Guardia Urbana investiga una reciente escaramuza entre bandas (sirve para explicar cómo actúa la Guardia).',
            'En el almacén Zhentarim la puerta lateral está entreabierta. Dentro hay 4 kenku (hombres-cuervo que solo hablan imitando voces que han oído) vigilando entre cajas de madera.',
            'Si los niños prefieren el sigilo o una trampa creativa, prémialo: pueden sorprender a los kenku fácilmente. Al vencerlos o ahuyentarlos, oyen golpes en un armario cercano: ¡dentro está Renaer Neverember, vivo y agradecido!'
          ],
          checks: [
            { skill: 'Persuasión o Intimidación CD 11', detail: 'En El Dragón Ensartado les indican exactamente hacia dónde se llevaron a Floon y Renaer (la Calle de la Vela).' },
            { skill: 'Sigilo CD 11', detail: 'Entran al almacén sin alertar a los kenku y ganan sorpresa en el primer turno.' },
            { skill: 'Investigación CD 12', detail: 'Encuentran unas estatuillas de papel pintado y una nota que menciona «entregar al prisionero en las cloacas bajo la marca amarilla».' }
          ],
          encounters: [
            { name: 'Kenku Emboscador', count: 4, hp: 11, ac: 13, init: 13, type: 'foe', stats: 'CA 13 · PG 11 · Vel. 30p · Espada corta +5 (1d6+3) o Arco corto +5 (1d6+3). Si caen dos, los demás intentan rendirse imitando "¡Piedad, piedad!".' }
          ],
          cluesAndLoot: 'Renaer explica el malentendido: los secuestradores lo buscaban a él por un rumor sobre el oro escondido de su padre, pero los del Gremio de Xanathar irrumpieron y se llevaron a Floon pensando que era Renaer. Renaer se ofrece a guiarles hacia la entrada de las cloacas. Tesoro en el almacén: 4 pinturas/objetos de valor (50 PO en total) y 2 pociones de curación si buscan bien.',
          nextTip: 'Tras un Descanso Corto si lo necesitan, bajan a las cloacas en la escena 1.3.'
        },
        {
          id: 'dh-s3',
          title: '1.3 Las Cloacas de Xanathar y el Rescate de Floon',
          milestone: 'Clímax Cap. 1 → ¡Suben a Nivel 2!',
          readAloud: '«El olor a humedad y musgo os envuelve al descender por la alcantarilla. En las paredes de ladrillo aparecen flechas pintadas con tiza amarilla que muestran un círculo con diez puntitos alrededor: la marca del Gremio de Xanathar. Más adelante, una pasarela estrecha lleva a una galería iluminada por antorchas donde se oyen carcajadas ásperas y una voz que suplica ayuda.»',
          dmGuide: [
            'Recorrido rápido y claro en 3 salas para que no se haga largo: 1) Puesto de guardia con 2 trasgos distraídos mirando por unas aspilleras; 2) Pasillo inundado con un cieno gris lento que pueden esquivar bordeando la pasarela; 3) Sala de interrogatorio donde un semiorco matón (Grum’shar) y un goblin/bandido están interrogando al pobre Floon.',
            'Para una partida familiar: sustituye al azotamentes (demasiado letal en nivel 1) por un jefe menor que se retira por un pasadizo secreto dejando a Grum’shar y 2 esbirros, o haz que el misterioso personaje encapuchado escape al ver entrar a los héroes para crear intriga futura.',
            '¡Al rescatar a Floon, todo el grupo sube a NIVEL 2! Recuérdales usar el botón "▲ Subir Nivel" en su Hoja de Personaje.'
          ],
          checks: [
            { skill: 'Supervivencia o Percepción CD 11', detail: 'Siguen sin perderse los símbolos amarillos de Xanathar por los túneles.' },
            { skill: 'Atletismo o Acrobacias CD 10', detail: 'Cruzan la cornisa seca evitando al cieno del canal central.' },
            { skill: 'Medicina CD 10 (o curación mágica)', detail: 'Estabilizan y reaniman a Floon para que pueda caminar de vuelta.' }
          ],
          encounters: [
            { name: 'Trasgo Vigía', count: 2, hp: 7, ac: 13, init: 12, type: 'foe', stats: 'CA 13 · PG 7 · Cimitarra +4 (1d6+2) o Arco +4 (1d6+2). Acción Astuta: Esconderse o Destrabarse.' },
            { name: 'Grum’shar (Aprendiz Brujo)', count: 1, hp: 22, ac: 12, init: 11, type: 'foe', stats: 'CA 12 · PG 22 · Daga +3 (1d4+1) o Descarga de Fuego +4 (1d10 fuego). Lanza Manos Ardientes 1 vez (CD 12 DES, 2d6 fuego).' },
            { name: 'Esbirro de Xanathar', count: 2, hp: 11, ac: 12, init: 10, type: 'foe', stats: 'CA 12 · PG 11 · Maza +3 (1d6+1). Se rinde si cae Grum’shar.' }
          ],
          cluesAndLoot: 'Recompensa: Volo confiesa avergonzado que no tiene 400 PO en metálico… ¡pero les entrega las escrituras legales de una enorme casa-taberna en el Callejón Cráneo de Troll! Renaer además les regala 25 PO a cada uno por salvar a su amigo. HITO: Nivel 2.',
          nextTip: '¡Ahora tienen su propia base en Aguas Profundas! Pasa al Capítulo 2.'
        }
      ]
    },
    {
      id: 'dh-ch2',
      title: 'Capítulo 2: El Callejón Cráneo de Troll (Nivel 2)',
      scenes: [
        {
          id: 'dh-s4',
          title: '2.1 La Mansión Cráneo de Troll y su Fantasma',
          milestone: 'Base del Grupo · Nivel 2',
          readAloud: '«El Callejón Cráneo de Troll es un rincón pintoresco y acogedor del Barrio Norte, rodeado de tiendas peculiares: una herrería regentada por genasi de fuego, una librería mágica con un dragón de latón dormido en la estantería y una herboristería con olor a lavanda. Al final se alza vuestra nueva propiedad: una casa de cuatro plantas con torrecilla, polvorienta y algo inclinada… ¡de cuya barra salen volando dos vasos solos cuando abrís la puerta!»',
          dmGuide: [
            'Esta escena es oro puro para jugar con tu mujer y tus hijos: ¡pueden bautizar su propia taberna, elegir qué habitación es de cada uno y decorarla!',
            'Lif, el fantasma del antiguo tabernero, golpea platos o escribe «¡FUERA!» en el polvo con tiza. NO quiere dañarlos: solo teme que destruyan su amada taberna.',
            'Si los personajes le hablan con respeto, limpian la barra y prometen reabrir la taberna con cariño, Lif se calma y pasa a ser un simpático fantasma ayudante que limpia vasos y enciende velas.',
            'Presenta a 2 o 3 vecinos simpáticos del callejón (el detective felino Vincent Trench, la herborista Fala, el librero Rishal o los niños pilluelos del callejón: Nat, Jenks y Squiddly, ¡que encantan a los hijos en la mesa!).'
          ],
          checks: [
            { skill: 'Persuasión o Interpretación CD 12', detail: 'Calman a Lif y le convencen de que cuidarán de la taberna tanto como él.' },
            { skill: 'Investigación CD 12', detail: 'Descubren un compartimento secreto bajo la barra con 3 botellas de vino antiguo élfico (valen 50 PO en total) y una carta del antiguo dueño.' }
          ],
          encounters: [],
          cluesAndLoot: 'Reformas de la taberna: arreglarla cuesta dinero, lo que motiva a aceptar misiones de facciones (escena 2.2). También pueden pedir un pequeño préstamo amistoso a Renaer o al gremio.',
          nextTip: 'A los pocos días de instalarse, mensajeros de varias facciones llaman a su puerta (escena 2.2).'
        },
        {
          id: 'dh-s5',
          title: '2.2 Misiones de Facciones en Aguas Profundas',
          milestone: 'Aventuras urbanas · Nivel 2 → Nivel 3',
          readAloud: '«La fama de vuestro rescate en las cloacas corre rápido por Aguas Profundas. Al amanecer encontráis cartas selladas con lacre bajo la puerta y un gato callejero que os mira fijamente con un mensaje atado al collar: varias organizaciones de la ciudad quieren poneros a prueba con encargos bien pagados.»',
          dmGuide: [
            'Elige 2 mini-misiones rápidas de esta lista (1 sesión en total) para que conozcan la ciudad, ganen oro para su taberna y suban a Nivel 3:',
            '• Misión A (Los Arpistas — Espionaje divertido): Ir a la ópera o a una posada para hablar con una yegua parlante (¡sí, una yegua que habla!) que ha oído planes de contrabandistas.',
            '• Misión B (Enclave Esmeralda — Granja con problemas): En las afueras de la ciudad, 3 espantapájaros mágicos cobran vida por la noche y asustan a las ovejas de una granja familiar.',
            '• Misión C (Alianza de los Lores — Basureros en apuros): Un monstruo de alcantarilla (un carroñero o 3 ratas gigantes) ataca a los recogedores nocturnos en el Barrio del Puerto.',
            'Tras completar 2 misiones y celebrar la inauguración (o avance) de su taberna, ¡el grupo sube a NIVEL 3!'
          ],
          checks: [
            { skill: 'Trato con Animales o Persuasión CD 11', detail: 'Se ganan la confianza de la yegua parlante o de los granjeros locales.' },
            { skill: 'Percepción CD 13', detail: 'Detectan a los espantapájaros moviéndose entre los campos de trigo antes de que ataquen.' }
          ],
          encounters: [
            { name: 'Espantapájaros Animado', count: 2, hp: 24, ac: 11, init: 11, type: 'foe', stats: 'CA 11 · PG 24 · Garras +3 (1d6+1 cortante) y Mirada Aterradora (Salv. SAB CD 11 o Asustado 1 turno). Vulnerable al fuego.' },
            { name: 'Rata Gigante de Cloaca', count: 3, hp: 7, ac: 12, init: 13, type: 'foe', stats: 'CA 12 · PG 7 · Mordisco +4 (1d4+2). Tácticas de Manada (ventaja si otro aliado está a 5 pies).' }
          ],
          cluesAndLoot: 'Recompensa por misión: 60–100 PO, amistad con la facción elegida y suministros para la taberna. HITO: Al inaugurar o avanzar la taberna, suben a Nivel 3.',
          nextTip: '¡Hora de que arranque la gran trama principal! Pasa al Capítulo 3: Bola de Fuego.'
        }
      ]
    },
    {
      id: 'dh-ch3',
      title: 'Capítulo 3: Bola de Fuego (Nivel 3)',
      scenes: [
        {
          id: 'dh-s6',
          title: '3.1 Explosión en el Callejón Cráneo de Troll',
          milestone: 'Incidente detonante · Nivel 3',
          readAloud: '«Una mañana tranquila, mientras desayunáis en vuestra taberna, un estruendo ensordecedor sacude todas las ventanas del Callejón Cráneo de Troll. Una bola de fuego anaranjada ilumina la calle durante un segundo y luego solo queda humo acre, gritos de vecinos y el sonido lejano de los silbatos de la Guardia Urbana.»',
          dmGuide: [
            'Al salir, ven que un mensajero gnomo que corría hacia su taberna (Dalakhar, que llevaba la Piedra de Golorr para entregársela a Renaer) ha sido atacado con un collar de bolas de fuego.',
            'Antes de que llegue la Guardia, los testigos cuentan detalles cruciales: un vecino vio a «un hombre alto con sombrero y capa que caminaba de forma muy rígida, casi metálica» (un autómata/nimblewright) lanzar algo brillante y huir; otro vio a un tipo con un collar de cuentas salir corriendo con un objeto verde en la mano.',
            'Si los jugadores ayudan a atender a los heridos y cooperan con la inspectora de la Guardia (Saeth Cromley y el mago Barnibus Blastwind), los investigadores les dejan en paz aunque les piden no entrometerse… lo cual es la invitación perfecta para investigar por su cuenta.',
            'Pista de oro: Renaer aparece y reconoce al mensajero gnomo: trabajaba para su padre y llevaba la «Piedra de Golorr», la llave para hallar los 500.000 dragones de oro.'
          ],
          checks: [
            { skill: 'Investigación CD 12', detail: 'Entre los restos encuentran una cuenta metálica chamuscada y huellas de pisadas inusualmente pesadas y mecánicas.' },
            { skill: 'Medicina CD 11', detail: 'Ayudan a los vecinos heridos del callejón y ganan prestigio inmediato ante la Guardia.' },
            { skill: 'Perspicacia CD 12', detail: 'Los niños del callejón (Nat, Jenks y Squiddly) vieron al «hombre de madera y metal» huir hacia el Templo de Gond (Casa de las Manos Inspiradas).' }
          ],
          encounters: [],
          cluesAndLoot: 'Pista principal: El autómata fue construido o reparado en el Templo de Gond (La Casa de las Manos Inspiradas). Allí pueden conseguir un detector de autómatas que les llevará directamente a la Mansión Gralhund.',
          nextTip: 'Sigue la pista del autómata hasta el Templo de Gond y la Mansión Gralhund (escena 3.2).'
        },
        {
          id: 'dh-s7',
          title: '3.2 El Detector de Gond y la Mansión Gralhund',
          milestone: 'Infiltración · Nivel 3 → Nivel 4',
          readAloud: '«En el Templo de Gond —lleno de engranajes, pájaros mecánicos y olor a aceite— la inventora Valetta os presta un pequeño aparato de latón que hace "clic-clic" más rápido cuanto más cerca está otro autómata. Siguiendo sus chasquidos a través del Barrio Norte, la aguja se vuelve loca frente a la verja de hierro de la elegante Villa Gralhund… de cuyo interior llegan ahora ruidos de espadas chocando.»',
          dmGuide: [
            'Al llegar a Villa Gralhund, un asalto está ocurriendo justo en ese instante: matones de una banda rival (Zhentarim) han irrumpido para robar la Piedra de Golorr a los nobles Gralhund.',
            'Los héroes pueden trepar el muro del jardín (Atletismo CD 11), colarse por la puerta de servicio (Herramientas de ladrón CD 12) o llamar a la Guardia y entrar para salvar a los inocentes.',
            'Dentro encuentran a los guardias de la casa luchando contra 3 matones Zhentarim y a Lady Yalah Gralhund intentando enviar al autómata por la ventana trasera con un mapa hacia donde ha escondido la Piedra de Golorr.',
            'Al impedir el caos o interrogar al autómata / revisar el escritorio, descubren el destino de la Piedra (por ejemplo, el cementerio, un molino o un teatro según tu villano elegido). ¡El grupo sube a NIVEL 4!'
          ],
          checks: [
            { skill: 'Atletismo o Sigilo CD 11', detail: 'Se cuelan en el patio trasero de Villa Gralhund sin ser vistos desde la calle.' },
            { skill: 'Percepción CD 13', detail: 'Ven al autómata escabullirse por el balcón del segundo piso con un paquete envuelto en tela.' },
            { skill: 'Persuasión o Intimidación CD 13', detail: 'Lady Gralhund (o su guardaespaldas) revela hacia dónde envió la Piedra para evitar ir a prisión.' }
          ],
          encounters: [
            { name: 'Matón Zhentarim', count: 3, hp: 22, ac: 13, init: 12, type: 'foe', stats: 'CA 13 · PG 22 · Ataque múltiple (2 mazas +4, 1d6+2) o Ballesta +3 (1d8+1). Tácticas de Manada.' },
            { name: 'Autómata Mensajero (Nimblewright)', count: 1, hp: 36, ac: 16, init: 15, type: 'foe', stats: 'CA 16 · PG 36 · Vel. 30p · Estoque +6 (1d8+3) o Daga +6 (1d4+3). Reacción: Parada (+2 CA). Prefiere huir antes que luchar a muerte.' }
          ],
          cluesAndLoot: 'Pista definitiva: Un mapa con tres ubicaciones señaladas en Aguas Profundas que marca la ruta de entrega de la Piedra de Golorr. Tesoro: 80 PO en monedas/joyas recuperadas o recompensa por colaborar con la Guardia. HITO: Nivel 4.',
          nextTip: '¡Empieza la gran persecución del Capítulo 4!'
        }
      ]
    },
    {
      id: 'dh-ch4',
      title: 'Capítulo 4: Temporada de Dragones y la Bóveda (Niveles 4–5)',
      scenes: [
        {
          id: 'dh-s8',
          title: '4.1 La Persecución por la Piedra de Golorr',
          milestone: 'Acción trepidante · Nivel 4',
          readAloud: '«La campana del mediodía resuena sobre los tejados empinados de Aguas Profundas. Frente a vosotros, dos agentes de vuestro villano rival salen corriendo con la brillante piedra verde de tres ojos en la mano, saltando entre carros de fruta, callejones estrechos y tejados de pizarra. ¡Si escapan, los 500.000 dragones de oro caerán en manos equivocadas!»',
          dmGuide: [
            'En lugar de encadenar 8 escenas largas, condensa la persecución en 3 momentos cinematográficos súper dinámicos para la familia:',
            '1) El Mercado / Callejón: esquivar un carro de manzanas desbocado (Acrobacias CD 12 o Atletismo CD 12) mientras persiguen a los corredores.',
            '2) Los Tejados o el Molino Viejo: un breve combate contra los escoltas mientras un mensajero intenta pasar la piedra a una carroza o a unos imp/gázers.',
            '3) ¡Recuperación de la Piedra de Golorr! Cuando un personaje la toca y se sintoniza con ella, la Piedra le susurra telepáticamente (¡haz una voz misteriosa y un poco gruñona para divertir a los niños!): revela dónde está la entrada oculta de la Bóveda de los Dragones… y las 3 llaves curiosas necesarias para abrirla.'
          ],
          checks: [
            { skill: 'Atletismo o Acrobacias CD 12', detail: 'Recortan distancia por los tejados o saltan el carro de fruta sin perder ritmo.' },
            { skill: 'Percepción CD 12', detail: 'No pierden de vista al portador de la Piedra entre la multitud del mercado.' }
          ],
          encounters: [
            { name: 'Espía del Villano', count: 2, hp: 27, ac: 14, init: 14, type: 'foe', stats: 'CA 14 · PG 27 · 2 ataques de Espada corta +5 (1d6+3) + Ataque Furtivo (+2d6 si tiene ventaja/aliado). Acción Astuta.' },
            { name: 'Observador Menor (Gazer) o Diablillo', count: 2, hp: 13, ac: 13, init: 13, type: 'foe', stats: 'CA 13 · PG 13 · Vuelo 30p · Rayo helado o de empuje (CD 12, 2d6 frío o empujar 10 pies).' }
          ],
          cluesAndLoot: '¡Obtienen la Piedra de Golorr! La Piedra les revela las 3 llaves necesarias para abrir la Bóveda (elige 3 divertidas para tu familia, por ejemplo: 1. Una canción cantada a coro, 2. Un unicornio de peluche o estatuilla de unicornio, 3. Un trozo de queso de Aguas Profundas o una moneda de bronce enana).',
          nextTip: 'Una vez reúnan las 3 llaves (pueden comprarlas o conseguirlas con una escena divertida por el mercado), dirígete a la Bóveda (escena 4.2).'
        },
        {
          id: 'dh-s9',
          title: '4.2 La Bóveda de los Dragones y Aurinax',
          milestone: 'Gran Final · Nivel 4 → Nivel 5',
          readAloud: '«Al presentar las tres llaves ante la antigua puerta enana oculta bajo la ciudad, los engranajes de piedra giran con un rumor profundo y revelan un puente dorado suspendido sobre una sala descomunal. Al fondo brilla una montaña imposible de medio millón de monedas de oro… y un enano anciano de barba dorada y ojos amables pero intensos os observa apoyado en un bastón tallado con forma de dragón.»',
          dmGuide: [
            '¡El gran giro! El anciano enano es en realidad Aurinax, un dragón de oro antiguo disfrazado que juró proteger el oro de manos egoístas y corruptas.',
            'IMPORTANTE: Aurinax NO debe ser derrotado a golpes (un dragón de oro aplastaría a nivel 4). Es un encuentro de interpretación épico perfecto para jugar en familia: si los héroes son sinceros, explican que quieren devolver el tesoro a la ciudad de Aguas Profundas (y quedarse una recompensa justa) y demuestran buen corazón, ¡Aurinax acepta confiar en ellos!',
            'Al salir de la Bóveda (o justo en las escaleras de entrada), aparece la última emboscada de los lugartenientes de tu Villano Principal (o el propio villano con unos guardias) intentando arrebatarles el triunfo.',
            'Si los aliados que hicieron en los Capítulos 1–3 (Renaer, la Guardia Urbana, los Arpistas o Durnan) aparecen en el momento justo para respaldarlos, el final será inolvidable.'
          ],
          checks: [
            { skill: 'Persuasión CD 13 (con ventaja si dicen la verdad)', detail: 'Aurinax reconoce su nobleza y accede a entregar el tesoro a Aguas Profundas a cambio de que el grupo reciba una generosa recompensa.' },
            { skill: 'Perspicacia CD 12', detail: 'Notan un destello dorado en los ojos del anciano y perciben que es una criatura inmensamente poderosa y justa.' }
          ],
          encounters: [
            { name: 'Capitán del Villano', count: 1, hp: 52, ac: 16, init: 14, type: 'foe', stats: 'CA 16 · PG 52 · 2 ataques de Espada larga +6 (1d8+3) o Ballesta pesada +5 (1d10+2). Reacción: Parada (+2 CA).' },
            { name: 'Guardia de Élite Rival', count: 3, hp: 22, ac: 14, init: 12, type: 'foe', stats: 'CA 14 · PG 22 · Cimitarra +4 (1d6+2) y Escudo. Si cae su capitán, huyen ante la llegada de la Guardia Urbana.' }
          ],
          cluesAndLoot: '¡VICTORIA DE CAMPAÑA! Si devuelven el tesoro a Aguas Profundas, la Señora Abierta Laeral Manoplata recompensa al grupo con 5.000 PO (o el 10% simbólico), fama de héroes de la ciudad, su taberna totalmente reformada y el respeto de toda Aguas Profundas. ¡Suben a NIVEL 5!',
          nextTip: '¡Campaña completada! Podéis seguir usando vuestra taberna del Callejón Cráneo de Troll como base para nuevas aventuras.'
        }
      ]
    }
  ]
};
