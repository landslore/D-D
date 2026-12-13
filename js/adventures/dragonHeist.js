/**
 * Guía del Máster paso a paso: El Golpe de los Dragones (Aguas Profundas · Niveles 1–5)
 * Edición narrativa atmosférica con lecturas en voz alta ampliadas, sentidos, diálogos y detalles de entorno.
 */
export const DRAGON_HEIST_ADVENTURE = {
  id: 'dragon-heist',
  title: 'El Golpe de los Dragones',
  subtitle: 'Guía del Máster paso a paso · Aguas Profundas (Niveles 1–5)',
  levels: 'Niveles 1–5',
  sessionsEstimate: '8–14 sesiones',
  setting: 'Aguas Profundas (Costa de la Espada)',
  tone: 'Misterio urbano, investigación, humor y búsqueda del tesoro',
  dmNotice: 'Guía narrativa original para el Máster que estructura los 4 capítulos, descripciones sensoriales, diálogos listos para leer, pistas, PNJs y combates de la campaña en Aguas Profundas. Diseñada para crear una gran atmósfera en mesa sin tener que memorizar nada.',
  dmOverview: [
    'Premisa: El antiguo Señor Abierto de Aguas Profundas ocultó 500.000 monedas de oro ("dragones") en una bóveda secreta bajo la ciudad. Para abrirla hace falta la Piedra de Golorr y tres llaves tan peculiares como sorprendentes.',
    'Ritmo por niveles: Capítulo 1 (Nivel 1) → suben a Nivel 2 al rescatar a Floon → Capítulo 2 (Nivel 2, la taberna y facciones) → suben a Nivel 3 tras sus primeras misiones → Capítulo 3 (Nivel 3, la Bola de Fuego) → suben a Nivel 4 al iniciar la persecución → Capítulo 4 y Bóveda (Nivel 4 → 5).',
    'Elección de Villano / Estación: Antes del Capítulo 3 elige tu villano principal según el tono que prefieras para tu familia: Otoño (Jarlaxle — el más divertido y estilo capa y espada), Primavera (Xanathar — un contemplador excéntrico con su pez dorado), Verano (Los Cassalanter — drama noble y misterioso) o Invierno (Manshoon — mago siniestro).',
    'Consejo de ambientación: Aguas Profundas es una ciudad viva, ruidosa y llena de contrastes. Usa los recuadros de Atmósfera y Diálogos para cambiar el tono entre el bullicio acogedor de las tabernas, la niebla salada del puerto y el suspense húmedo de las cloacas.'
  ],
  initialNpcs: [
    { id: 'dh-npc-durnan', name: 'Durnan', attitude: 'ally', location: 'Posada El Portal Bostezante', notes: 'Dueño veterano y exaventurero de brazos curtidos y barba canosa. Habla poco, sirve jarras generosas y defiende su taberna con un espadón si sube algún monstruo del pozo.' },
    { id: 'dh-npc-volo', name: 'Volothamp "Volo" Geddarm', attitude: 'ally', location: 'El Portal Bostezante', notes: 'Escritor famoso, exuberante y algo distraído, siempre con boina emplumada y dedos manchados de tinta. Contrata al grupo para encontrar a su amigo Floon.' },
    { id: 'dh-npc-renaer', name: 'Renaer Neverember', attitude: 'ally', location: 'Aguas Profundas', notes: 'Hijo del anterior Señor Abierto. Noble cercano, pelirrojo y leal a sus amigos; los secuestradores lo confundieron con Floon.' },
    { id: 'dh-npc-floon', name: 'Floon Blagmaar', attitude: 'ally', location: 'Aguas Profundas', notes: 'Amigo simpático y algo ingenuo de Volo. Secuestrado por error debido a su gran parecido con Renaer.' },
    { id: 'dh-npc-lif', name: 'Lif (el fantasma)', attitude: 'neutral', location: 'Mansión Cráneo de Troll', notes: 'Antiguo tabernero espectral de la mansión. Gruñón al principio, pero si reparan y reabren la taberna con cariño se vuelve un ayudante silencioso y entrañable.' },
    { id: 'dh-npc-guardia', name: 'Guardia Urbana de Aguas Profundas', attitude: 'neutral', location: 'Patrullas por toda la ciudad', notes: 'Visten de verde bosque y ribetes dorados con silbatos de latón. Acuden rápido si hay gritos o explosiones; respetan a quienes colaboran.' }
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
          readAloud: [
            'Fuera cae una llovizna fina sobre los adoquines de Aguas Profundas, pero en cuanto empujáis las pesadas puertas de roble de El Portal Bostezante os envuelve una oleada de calor, música y vida. La sala es enorme, con vigas oscuras que sostienen dos balcones de madera repletos de aventureros, mercaderes y curiosos que brindan con jarras de peltre rebosantes de espuma.',
            'En el mismísimo corazón de la taberna no hay escenario ni pista de baile, sino un inmenso pozo circular de piedra de doce metros de ancho. De su borde cuelga un armazón de vigas con una polea gruesa y una cesta de mimbre atada con cuerdas gastadas: es la entrada a Bajomontaña, la mazmorra más temida de la Costa de la Espada. Del fondo asciende una corriente de aire frío que hace titilar las velas de las mesas más cercanas.',
            'Mientras el estofado humea frente a vosotros y un bardo rasguea una tonada alegre, una silla vuela por los aires en la esquina: una semiorca musculosa y varios hombres con tatuajes de un ojo redondo en el cuello se enzarzan a empujones. Y justo cuando toda la taberna se gira para mirar la pelea… un rugido cavernoso retumba desde las profundidades del pozo. Unas garras verdosas y húmedas se aferran al brocal de piedra mientras tres criaturas aladas con largas trompas salen zumbando hacia vuestra mesa.'
          ],
          atmosphere: {
            light: 'Cálida luz dorada de arañas de hierro y una chimenea chispeante, contrastada por la negrura insondable que bosteza en el centro de la sala.',
            sounds: 'Voces superpuestas, choque de jarras, el crujido rítmico de la polea del pozo… y de pronto el estruendo de sillas rotas, gritos y el zumbido agudo de alas membranosas.',
            smells: 'Estofado de cordero al romero, pan recién horneado, madera mojada de lluvia y, cuando el trol asoma del pozo, un tufo húmedo a musgo y pantano.',
            mood: 'Acogedor y bullicioso que salta de golpe a la acción heroica (música sugerida: taberna medieval animada → percusión trepidante).'
          },
          dialogues: [
            {
              speaker: 'Durnan (el tabernero)',
              voice: '[voz grave, serena, limpiando la barra sin pestañear antes de desenfundar su espadón]',
              line: '¡Todo el mundo atrás! Yo me ocupo del grandullón verde. ¡Si alguien quiere ganarse la cena gratis, que me quite esos bichos voladores de las lámparas antes de que rompan otro candelabro!'
            },
            {
              speaker: 'Volothamp "Volo" Geddarm',
              voice: '[voz entusiasta y teatral, agitando una libreta manchada de tinta mientras se ajusta la boina]',
              line: '¡Bravísimo! ¡Qué temple, qué reflejos! Perdonad mi atrevimiento, amigos, pero el destino me sonríe al poneros delante. Mi querido amigo Floon desapareció anoche en el Barrio del Puerto… y me temo que ha caído en manos de gente muy poco amistosa. Cien dragones de oro para cada uno si me lo traéis sano y salvo.'
            },
            {
              speaker: 'Yagra Puñopiedra (tras la trifulca)',
              voice: '[frotándose los nudillos con una sonrisa torcida]',
              line: 'Buen ojo tenéis. Esos idiotas con el ojo tatuado son perros del Gremio de Xanathar. Últimamente se creen dueños de cada callejón desde el puerto hasta las cloacas.'
            }
          ],
          details: [
            {
              title: 'Si se asoman al Pozo de Bajomontaña',
              text: 'La piedra está resbaladiza y llena de marcas de garras y cuerdas antiguas. Más allá de los primeros quince metros, la oscuridad se traga por completo la luz de las antorchas y sube un eco lejano, como agua goteando en una catedral subterránea.'
            },
            {
              title: 'Si observan a los parroquianos',
              text: 'En las mesas de los balcones hay veteranos con cicatrices que ni siquiera se levantan de su asiento cuando aparece el trol: simplemente hacen apuestas en voz baja sobre cuántos segundos tardará Durnan en despacharlo.'
            },
            {
              title: 'Si examinan la libreta de Volo',
              text: 'Está llena de bocetos torcidos de monstruos, manchas de salsa y una nota subrayada tres veces: «Preguntar en El Dragón Ensartado — Calle de la Malla — buscar al amigo pelirrojo de Floon».'
            }
          ],
          dmGuide: [
            'Antes de que estalle el jaleo, regala un minuto tranquilo para que cada miembro de la familia describa qué está haciendo su personaje en la posada (bebiendo chocolate especiado, afilando una daga, mirando fascinados el pozo...).',
            'Primero se desata la trifulca menor entre Yagra (Zhentarim) y los matones de Xanathar. Si los héroes ayudan a separarlos o apoyan a Yagra, se ganan el respeto inmediato de Durnan.',
            'Justo después trepa el trol herido seguido de 3 estriges voladores. Tranquiliza a la mesa narrando cómo Durnan salta limpiamente sobre la barra con un espadón enorme para encargarse del trol en el fondo: ¡los jugadores brillan combatiendo a los 3 estriges entre las mesas y el pozo!',
            'Cuando el humo se disipa y la taberna aplaude, Volo se acerca fascinado y les encarga rescatar a Floon Blagmaar, visto por última vez en la taberna El Dragón Ensartado.'
          ],
          checks: [
            { skill: 'Perspicacia CD 11', detail: 'Notan que Volo está sinceramente angustiado por su amigo… pero suda ligeramente al mencionar "cien dragones de oro", como si no tuviera todo ese dinero en el bolsillo.' },
            { skill: 'Percepción CD 12', detail: 'Advierten los tatuajes de un círculo con diez puntitos alrededor (el emblema del Gremio de Xanathar) en el cuello de los matones.' },
            { skill: 'Persuasión CD 13', detail: 'Volo rebusca en sus bolsillos y entrega un adelanto de 10 PO por personaje para gastos e invitaciones en el puerto.' }
          ],
          encounters: [
            { name: 'Estrige (Stirge)', count: 3, hp: 4, ac: 14, init: 14, type: 'foe', stats: 'CA 14 · PG 4 · Vel. 40p vuelo · Ataque: +5, 1d4+3 perforante (se engancha; quitarlo cuesta una acción). Durnan se ocupa del trol en el fondo.' }
          ],
          cluesAndLoot: 'Pista clave: Floon fue visto por última vez en «El Dragón Ensartado» (Barrio del Puerto) riendo y charlando con un joven noble pelirrojo llamado Renaer Neverember. Adelanto de Volo: 10 PO por héroe y la gratitud de Durnan.',
          nextTip: 'Cuando salgan bajo la niebla hacia el Barrio del Puerto, pasa a la escena 1.2.'
        },
        {
          id: 'dh-s2',
          title: '1.2 Pistas en el Barrio del Puerto y el Almacén Zhentarim',
          milestone: 'Investigación · Nivel 1',
          readAloud: [
            'Al descender hacia el Barrio del Puerto, la elegante Aguas Profundas cambia de rostro. Las avenidas amplias se estrechan en callejones empedrados donde la niebla marina se enreda en los faroles de aceite, pintando halos amarillentos en la penumbra. Las casas de madera crujen con la brisa salada y a lo lejos resuenan las campanas de los barcos meciéndose en el muelle.',
            'El Dragón Ensartado no podría tener un aspecto más pintoresco: es el casco destartalado de un viejo velero encallado entre dos edificios, con un enorme mástil partido atravesando el tejado y una red de pesca colgando sobre la puerta. Dentro, el suelo huele a brea y ron barato, y varios marineros os miran de reojo hasta que suena una moneda sobre la barra.',
            'Siguiendo sus indicaciones os internáis por la angosta Calle de la Vela. Allí, silencioso y a oscuras, se alza un almacén de ladrillo y tablones con las contraventanas echadas. Junto al quicio lateral, casi oculto por la humedad, alguien ha pintado con carbón una pequeña serpiente con alas… y la puerta está apenas entreabierta, dejando ver sombras de cajas apiladas y un leve crujido de plumas en el interior.'
          ],
          atmosphere: {
            light: 'Faroles de aceite envueltos en halo de bruma fuera; dentro del almacén, penumbra rota solo por rendijas de luz de luna que cruzan el polvo en suspensión.',
            sounds: 'Gaviotas lejanas, tablas que crujen bajo las botas, agua golpeando los pilotes del muelle… y dentro del almacén, pasos ligeros seguidos de un extraño eco de voces humanas repetidas como un loro.',
            smells: 'Salitre, alquitrán de barco, pescado ahumado en el puerto; madera seca, paja húmeda y tinta fresca dentro del almacén.',
            mood: 'Misterio detectivesco y tensión sigilosa (música sugerida: callejón lluvioso / sigilo suave).'
          },
          dialogues: [
            {
              speaker: 'Marinero de El Dragón Ensartado',
              voice: '[bajando la voz y mirando hacia la puerta mientras apura su jarra]',
              line: 'Sí, claro que me acuerdo de esos dos. El pelirrojo vestía demasiado bien para este barrio, y su amigo no paraba de reírse. Salieron hace unas horas… y cinco sombras vestidas de negro salieron detrás sin terminar sus bebidas. Tiraron hacia la Calle de la Vela.'
            },
            {
              speaker: 'Kenku Emboscador (desde detrás de las cajas)',
              voice: '[imitando con voz aguda y quebrada una frase que escuchó antes]',
              line: '¡Al almacén, rápido, que no os vean! … (clac-clac de pico) … ¡Cuidado, vienen los guardias!'
            },
            {
              speaker: 'Renaer Neverember (al salir del armario)',
              voice: '[saliendo despeinado y sacudiéndose el polvo, con alivio sincero]',
              line: '¡Gracias a los dioses! Pensé que habían vuelto los matones del ojo. Me confundieron con mi propio amigo… ¡no, al revés! Buscaban a un Neverember y se llevaron al pobre Floon a las cloacas creyendo que era yo. ¡No podemos perder ni un minuto!'
            }
          ],
          details: [
            {
              title: 'La escaramuza en el callejón previo',
              text: 'Antes de llegar al almacén, dos agentes de la Guardia Urbana con capas verde y oro acordonan una esquina donde se ven marcas de espadas y un sombrero caído. Preguntan educadamente a los transeúntes y recuerdan que «en Aguas Profundas la ley protege a quienes colaboran».'
            },
            {
              title: 'El interior del Almacén Zhentarim',
              text: 'Pilas de barriles de lana, cajas con sellos mercantiles falsos y una oficina trasera con la puerta cerrada. En el suelo hay plumas negras caídas cerca de las pilas de cajas: un aviso perfecto si alguien busca rastros.'
            },
            {
              title: 'La oficina oculta y el armario',
              text: 'En un armario estrecho entre sacos de harina se oyen tres golpecitos tímidos desde dentro: es Renaer, que logró esconderse cuando los matones de Xanathar irrumpieron peleando contra los Zhentarim.'
            }
          ],
          dmGuide: [
            'En El Dragón Ensartado deja que la familia juegue a ser detectives: invitar a una bebida, charlar con el tabernero desdentado o usar un truco simpático desbloquea la pista de la Calle de la Vela sin atascarse.',
            'Usa el breve encuentro con la Guardia en la calle para transmitir el ambiente de Aguas Profundas: no es una aldea sin ley, sino una metrópolis viva donde los héroes honestos tienen aliados.',
            'En el almacén, describe cómo los 4 kenku solo hablan imitando frases ajenas (sonidos de monedas, voces asustadas, chasquidos de ballesta): ¡a los niños les encanta ese detalle!',
            'Al derrotar o ahuyentar a los kenku, los golpes en el armario revelan a Renaer Neverember, que explica la confusión de identidades y se ofrece a guiarles hasta la boca de cloaca marcada.'
          ],
          checks: [
            { skill: 'Persuasión o Intimidación CD 11', detail: 'Los clientes de El Dragón Ensartado señalan sin rodeos el camino hacia la Calle de la Vela y la marca de la serpiente alada.' },
            { skill: 'Sigilo CD 11', detail: 'Se deslizan entre las pilas de cajas del almacén sin delatar su posición y sorprenden a los kenku en el primer turno.' },
            { skill: 'Investigación CD 12', detail: 'Hallan en el escritorio un albarán oculto y una nota apresurada: «Entregar al prisionero en la galería bajo la marca amarilla del ojo».' }
          ],
          encounters: [
            { name: 'Kenku Emboscador', count: 4, hp: 11, ac: 13, init: 13, type: 'foe', stats: 'CA 13 · PG 11 · Vel. 30p · Espada corta +5 (1d6+3) o Arco corto +5 (1d6+3). Si caen dos, los demás intentan rendirse imitando "¡Piedad, piedad!".' }
          ],
          cluesAndLoot: 'Renaer explica que los secuestradores lo buscaban a él por un rumor sobre medio millón de monedas escondidas por su padre, pero los de Xanathar se llevaron a Floon por error. Tesoro en el almacén: 4 estatuillas y lienzos envueltos (50 PO en total) y 2 Pociones de Curación en un cajón de la oficina.',
          nextTip: 'Si necesitan recuperar aliento pueden hacer un Descanso Corto con Renaer vigilando antes de bajar a las cloacas (Escena 1.3).'
        },
        {
          id: 'dh-s3',
          title: '1.3 Las Cloacas de Xanathar y el Rescate de Floon',
          milestone: 'Clímax Cap. 1 → ¡Suben a Nivel 2!',
          readAloud: [
            'Al levantar la pesada rejilla de hierro de la calle, una bocanada de aire fresco y húmedo os golpea el rostro. Descendéis por peldaños de metal resbaladizos hasta las entrañas de Aguas Profundas: un laberinto abovedado de ladrillo antiguo por cuyo centro discurre un canal lento de agua oscura flanqueado por estrechas pasarelas de piedra.',
            'Al acercar vuestras antorchas a las paredes cubiertas de musgo verde, distinguís una señal inconfundible pintada con tiza amarilla brillante: un círculo rodeado de diez pequeños puntos, con una flecha apuntando hacia un túnel lateral. El eco devuelve cada paso y cada gota que cae del techo como si alguien os estuviera siguiendo desde las sombras.',
            'Al doblar el último recodo, el resplandor anaranjado de dos braseros parpadea a través de una puerta entornada. Se oyen carcajadas ásperas, el sonido de algo golpeando una mesa y una voz cansada pero valiente que grita desde el interior: «¡Os juro que no sé nada de ningún tesoro! ¡Yo solo venía a tomar una copa con mi amigo!»'
          ],
          atmosphere: {
            light: 'Oscuridad subterránea rota solo por vuestras antorchas o conjuros de Luz; reflejos temblorosos sobre el agua y un resplandor rojizo bajo la puerta del fondo.',
            sounds: 'Goteo constante, rumor sordo de agua corriendo, chillidos lejanos de ratas y, al acercarse a la guarida, risotadas de trasgos y la voz suplicante de Floon.',
            smells: 'Piedra mojada, barro, moho antiguo y el humo resinoso de antorchas baratas ardiendo en un espacio cerrado.',
            mood: 'Aventura clásica de mazmorra urbana con rescate urgente (música sugerida: túneles misteriosos → combate heroico).'
          },
          dialogues: [
            {
              speaker: 'Trasgo Vigía (detrás de la aspillera)',
              voice: '[voz chillona y aburrida, mascando algo]',
              line: '¿Has oído eso? Otra vez las ratas gordas del canal… ¡eh, espera, las ratas no llevan antorchas! ¡Avisa a Grum’shar!'
            },
            {
              speaker: 'Grum’shar (Aprendiz Brujo semiorco)',
              voice: '[voz ronca, haciendo chisporrotear llamas entre sus dedos]',
              line: '¡Vaya, vaya! ¿Amigos del niño rico? Llegáis justo a tiempo para probar el fuego de mi patrón. ¡A por ellos, esbirros, que no salga ninguno seco de aquí!'
            },
            {
              speaker: 'Floon Blagmaar (al ser rescatado)',
              voice: '[abrazándoos con ojos llorosos y una sonrisa enorme]',
              line: '¡Volo me dijo una vez que los héroes de verdad siempre llegan en el último segundo, y yo me reí de él! Nunca más volveré a dudar de sus libros… ¡sacadme de este agujero, os invito a todo lo que haya en la taberna!'
            }
          ],
          details: [
            {
              title: 'Las marcas amarillas de tiza',
              text: 'Algunas flechas tienen pequeños avisos en idioma trasgo dibujados al lado (una calavera tachada junto a un túnel inundado donde vive un cieno gris perezoso).'
            },
            {
              title: 'El canal central de agua',
              text: 'El agua llega hasta las rodillas y está helada; cruzarla cuesta movimiento doble, pero los estrechos puentes de piedra permiten pasar en seco si no os empujan.'
            },
            {
              title: 'El pasadizo secreto del fondo',
              text: 'Si miran el fondo de la sala de interrogatorio tras el combate, ven una cortina pesada que todavía se balancea suavemente: alguien importante y encapuchado escapó hace segundos por un túnel sellado, dejando un misterio para más adelante.'
            }
          ],
          dmGuide: [
            'Estructura las cloacas en 3 momentos ágiles para mantener el ritmo vivo: 1) Seguir las marcas amarillas y superar el canal del cieno gris bordeando la pasarela; 2) Sorprender o cruzar el puesto de los 2 trasgos vigías; 3) El gran rescate de Floon en la sala del ritual frente a Grum’shar y sus esbirros.',
            'Para mantener el tono heroico en familia: si el personaje misterioso encapuchado del fondo se retira entre sombras al ver entrar al grupo, generas una intriga genial sin exponer a personajes de nivel 1 a un monstruo imposible.',
            '¡Al sacar a Floon de vuelta a la superficie, celebra el momento! Volo les espera nervioso en El Portal Bostezante y, al confesar que no tiene 400 PO en efectivo, les entrega con gran ceremonia las escrituras de la Mansión Cráneo de Troll. ¡Todo el grupo sube a NIVEL 2!'
          ],
          checks: [
            { skill: 'Supervivencia o Percepción CD 11', detail: 'Siguen sin vacilar los símbolos amarillos de Xanathar y evitan perderse en los ramales secundarios.' },
            { skill: 'Atletismo o Acrobacias CD 10', detail: 'Cruzan la cornisa estrecha por encima del canal sin resbalar ni despertar al cieno gris.' },
            { skill: 'Medicina CD 10 (o magia curativa)', detail: 'Atienden los rasguños de Floon para que recupere fuerzas y pueda caminar deprisa hacia la salida.' }
          ],
          encounters: [
            { name: 'Trasgo Vigía', count: 2, hp: 7, ac: 13, init: 12, type: 'foe', stats: 'CA 13 · PG 7 · Cimitarra +4 (1d6+2) o Arco +4 (1d6+2). Acción Astuta: Esconderse o Destrabarse.' },
            { name: 'Grum’shar (Aprendiz Brujo)', count: 1, hp: 22, ac: 12, init: 11, type: 'foe', stats: 'CA 12 · PG 22 · Daga +3 (1d4+1) o Descarga de Fuego +4 (1d10 fuego). Lanza Manos Ardientes 1 vez (CD 12 DES, 2d6 fuego).' },
            { name: 'Esbirro de Xanathar', count: 2, hp: 11, ac: 12, init: 10, type: 'foe', stats: 'CA 12 · PG 11 · Maza +3 (1d6+1). Se rinde si cae Grum’shar.' }
          ],
          cluesAndLoot: 'Recompensa: Las escrituras legales de la Mansión Cráneo de Troll (una casa-taberna de cuatro plantas en el Barrio Norte) + 25 PO por héroe regaladas por un Renaer agradecido. HITO: ¡Todo el grupo sube a NIVEL 2!',
          nextTip: '¡Ya tienen su propia casa y taberna en Aguas Profundas! Pasa al Capítulo 2.'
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
          readAloud: [
            'El sol de la mañana ilumina las fachadas de entramado de madera del Callejón Cráneo de Troll, uno de los rincones con más encanto del Barrio Norte. Al caminar por sus adoquines limpios pasáis frente a una herrería cuyas brasas cantan bajo el martillo de un matrimonio de genasi de fuego, una librería mágica en cuyo escaparate dormita un diminuto dragón de latón y un invernadero desbordante de lavanda y flores luminosas.',
            'Al final de la curva se levanta vuestra nueva propiedad: una casa señorial de cuatro pisos rematada por una coqueta torrecilla puntiaguda, algo torcida por los años, con las contraventanas cubiertas de hiedra y un viejo letrero de madera balanceándose con un suave chirrido. Al girar la gran llave de hierro, la puerta cede revelando una taberna polvorienta llena de telarañas, barriles vacíos y rayos de sol llenos de motas doradas.',
            'Pero no estáis solos. Justo cuando comentáis qué buena pinta tiene la barra de roble, un soplo helado recorre vuestras nucas. Dos jarras de cristal se elevan lentamente en el aire… se quedan flotando un segundo… y salen volando hacia la pared mientras una mano invisible escribe con tiza blanca sobre la pizarra del menú dos letras temblorosas: «¡FUERA!».'
          ],
          atmosphere: {
            light: 'Sol luminoso y amable en el callejón; dentro de la mansión, haces dorados colándose entre persianas polvorientas que de pronto parecen enfriarse.',
            sounds: 'Martilleo alegre de la herrería vecina, risas de niños corriendo fuera y, en el interior, crujidos de madera vieja, tintineo de vasos y un suspiro etéreo.',
            smells: 'Lavanda fresca y pan recién hecho en el callejón; polvo antiguo, madera de roble y un leve aroma a especias viejas dentro de la taberna.',
            mood: 'Hogareño, mágico y ligeramente fantasmal pero entrañable (música sugerida: pueblo pintoresco de fantasía).'
          },
          dialogues: [
            {
              speaker: 'Fala Lefaliir (la herborista vecina)',
              voice: '[voz dulce y risueña, ofreciéndoos una ramita de romero]',
              line: '¡Bienvenidos al vecindario! Qué alegría ver las ventanas abiertas otra vez. No os asustéis por los ruidos de la planta baja: es solo Lif, el antiguo tabernero. Tiene un corazón de oro, pero odia que alguien ensucie su barra.'
            },
            {
              speaker: 'Los tres pilluelos del callejón (Nat, Jenks y Squiddly)',
              voice: '[asomando la cabeza por la puerta entre risitas curiosas]',
              line: '¡Hala! ¿De verdad vais a abrir una taberna con monstruos y espadas colgadas? ¡Si nos dejáis probar las tartas de manzana, os contamos todos los secretos del barrio!'
            },
            {
              speaker: 'Lif, el Fantasma (escribiendo en el vaho de un espejo)',
              voice: '[una figura traslúcida con delantal de tabernero aparece por un instante, ceñuda y con un trapo en la mano]',
              line: '¿Vais a cuidarla… o a dejarla morir otra vez?'
            }
          ],
          details: [
            {
              title: 'Las cuatro plantas y la torrecilla',
              text: 'Planta baja: gran sala de taberna, cocina y chimenea. Segunda y tercera planta: dormitorios amplios con chimeneas propias para que cada jugador elija y decore su habitación. Cuarta planta: un desván encantador y la torrecilla con vistas a los tejados de Aguas Profundas.'
            },
            {
              title: 'Debajo de la barra de roble',
              text: 'Tras un panel suelto escondido bajo el mostrador descansan tres botellas empolvadas de vino élfico de cosecha dorada y un cuaderno con las viejas recetas de Lif.'
            },
            {
              title: 'Los vecinos del callejón',
              text: 'Además de Fala y los herreros genasi, en la esquina vive Vincent Trench, un detective privado misterioso con ojos felinos que conoce rumores de media ciudad.'
            }
          ],
          dmGuide: [
            '¡Saborea esta escena con tu familia! Es uno de los momentos más queridos de toda la campaña: deja que elijan el nombre oficial de su taberna, qué dibujo pondrán en el cartel de la puerta y qué cuarto se queda cada uno.',
            'Lif NO es un enemigo que haya que combatir: si los jugadores le hablan con amabilidad, limpian la barra o prometen devolverle la vida a su taberna, la expresión del fantasma se suaviza y empieza a encender las velas por sí solo.',
            'Haz que los niños del callejón (Nat, Jenks y Squiddly) se hagan amigos del grupo: serán sus ojos y oídos en el Capítulo 3 y añaden un toque entrañable a la campaña.'
          ],
          checks: [
            { skill: 'Persuasión o Interpretación CD 12', detail: 'Calman por completo a Lif y se ganan un ayudante espectral que mantiene la taberna reluciente.' },
            { skill: 'Investigación CD 12', detail: 'Encuentran el compartimento bajo la barra con 3 botellas de vino élfico antiguo (50 PO) y el libro de recetas de Lif.' }
          ],
          encounters: [],
          cluesAndLoot: 'Rehabilitar y reabrir la taberna requiere fondos, lo que motiva de forma natural aceptar encargos bien pagados de las facciones de Aguas Profundas (Escena 2.2).',
          nextTip: 'Al amanecer siguiente, varios mensajeros dejan cartas lacradas bajo la puerta de su nueva casa (Escena 2.2).'
        },
        {
          id: 'dh-s5',
          title: '2.2 Misiones de Facciones en Aguas Profundas',
          milestone: 'Aventuras urbanas · Nivel 2 → Nivel 3',
          readAloud: [
            'La noticia de vuestro rescate en las cloacas y de la reapertura de la vieja mansión corre como la pólvora por los mercados de Aguas Profundas. Al abrir la puerta a primera hora de la mañana, la luz rosada del alba ilumina tres sobres sellados con lacre de distintos colores sobre el felpudo… y un gato atigrado de ojos verdes que os observa sentado con mucha dignidad, con un pequeño pergamino enrollado atado a su collar.',
            'Aguas Profundas os abre sus puertas de par en par: desde los palcos dorados de la Gran Ópera hasta las granjas doradas más allá de las murallas donde el viento mueve espigas de trigo… y donde esta noche algo inquietante camina entre los surcos bajo la luna.'
          ],
          atmosphere: {
            light: 'Contraste entre mañanas luminosas de mercado en la ciudad y un anochecer plateado de luna llena sobre los campos de cultivo en las afueras.',
            sounds: 'Pregoneros vendiendo flores, herraduras sobre adoquines, violines afinándose en la ópera… o el crujido inquietante de paja seca moviéndose sin viento en la granja.',
            smells: 'Té especiado, lacre caliente y pergamino por la mañana; tierra húmeda, heno y humo de linterna por la noche.',
            mood: 'Aventurero, variado y ligero, combinando humor urbano con un toque de misterio rural.'
          },
          dialogues: [
            {
              speaker: 'Maxeene (la yegua parlante — Misión de los Arpistas)',
              voice: '[resoplando con tono elegante mientras mastica una manzana]',
              line: 'No me miréis así, que hay caballos con mejor conversación que muchos nobles. Anoche llevé a dos pasajeros que hablaban de contrabando en el puerto… pero primero, ¿habéis traído zanahorias?'
            },
            {
              speaker: 'Granjero de las afueras (Misión del Enclave Esmeralda)',
              voice: '[apretando su linterna con las manos temblorosas]',
              line: 'Sé que parece una locura, señores, pero esos espantapájaros NO estaban ahí ayer. Cuando cae el sol bajan de sus postes y sus ojos brillan como brasas entre el trigo…'
            }
          ],
          details: [
            {
              title: 'El pulso de Aguas Profundas',
              text: 'Mientras caminan entre barrios, describe los grifos de la Caballería Celeste sobrevolando las torres altas y las estatuas colosales de piedra que duermen inmóviles en las plazas.'
            },
            {
              title: 'Los campos bajo la luna',
              text: 'Si eligen la misión de la granja, la niebla baja cubre los tobillos y resulta difícil distinguir qué espantapájaros es de paja normal… hasta que uno ladea lentamente la cabeza de saco.'
            }
          ],
          dmGuide: [
            'Elige 2 mini-misiones de esta lista para jugar una sesión variada, reunir oro para la taberna y subir a Nivel 3:',
            '• Misión A (Los Arpistas — Espionaje divertido): Hablar con Maxeene, la yegua parlante de un carruaje, que oyó planes secretos de contrabandistas.',
            '• Misión B (Enclave Esmeralda — Granja encantada): Investigar y detener a 2 espantapájaros animados que asustan al ganado al caer la noche.',
            '• Misión C (Alianza de los Lores — Patrulla nocturna): Limpiar una plaga de 3 ratas gigantes que ataca a los barrenderos del Barrio del Puerto.',
            'Tras completar 2 encargos, describe una noche inolvidable inaugurando su taberna con vecinos, música y Lif sirviendo jarras flotantes. ¡El grupo sube a NIVEL 3!'
          ],
          checks: [
            { skill: 'Trato con Animales o Persuasión CD 11', detail: 'Se ganan la simpatía de Maxeene la yegua parlante o tranquilizan a los granjeros.' },
            { skill: 'Percepción CD 13', detail: 'Distinguen qué espantapájaros entre el trigo está respirando suavemente antes de que salte sobre ellos.' }
          ],
          encounters: [
            { name: 'Espantapájaros Animado', count: 2, hp: 24, ac: 11, init: 11, type: 'foe', stats: 'CA 11 · PG 24 · Garras +3 (1d6+1 cortante) y Mirada Aterradora (Salv. SAB CD 11 o Asustado 1 turno). Vulnerable al fuego.' },
            { name: 'Rata Gigante de Cloaca', count: 3, hp: 7, ac: 12, init: 13, type: 'foe', stats: 'CA 12 · PG 7 · Mordisco +4 (1d4+2). Tácticas de Manada (ventaja si otro aliado está a 5 pies).' }
          ],
          cluesAndLoot: 'Recompensa por misión: 60–100 PO, amistad con la facción elegida y barriles de suministros para su taberna. HITO: ¡Suben a NIVEL 3 y eligen su Subclase!',
          nextTip: 'Con la taberna ya en marcha y la familia encariñada con su callejón, ¡llega el giro dramático del Capítulo 3!'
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
          readAloud: [
            'Es una mañana apacible en vuestra taberna. El olor a pan tostado y té caliente llena el comedor, Lif coloca con mimo los cubiertos flotando por el aire y los rayos de sol entran por las ventanas recién limpiadas. Todo parece tan tranquilo que casi podríais olvidar que vivís en una ciudad llena de secretos.',
            'Entonces el mundo estalla. Un resplandor anaranjado ciega las ventanas y un trueno seco sacude las paredes hasta hacer caer las jarras de las estanterías. Los cristales vibran con furia y un segundo después se desata el caos fuera: columnas de humo gris suben frente a vuestra puerta, varias contraventanas arden en los bordes, los vecinos corren tosiendo y el silbido agudo de los silbatos de la Guardia Urbana empieza a acercarse desde la avenida principal.',
            'En mitad del callejón ennegrecido yace la bolsa de cuero chamuscada de un mensajero gnomo que corría desesperadamente hacia vuestra puerta… y en el silencio que sigue al estruendo, alguien susurra desde un portal: «¡Lo vi! ¡Era un hombre alto que no caminaba como una persona… sonaba a madera y metal!»'
          ],
          atmosphere: {
            light: 'Mañana clara oscurecida de repente por nubes densas de humo gris y chispas flotando como ceniza encendida.',
            sounds: 'Silencio atónito tras la explosión, cristales crujiendo bajo los zapatos, toses, voces agitadas y silbatos metálicos acercándose por las calles.',
            smells: 'Azufre ardiente, madera chamuscada, ozono mágico y polvo levantado de los adoquines.',
            mood: 'Impacto repentino y urgencia investigadora (música sugerida: suspense detectivesco tenso).'
          },
          dialogues: [
            {
              speaker: 'Squiddly (uno de los niños del callejón)',
              voice: '[tosiendo un poco y señalando hacia el norte con los ojos muy abiertos]',
              line: '¡Lo vi desde el tejado! Un hombre muy alto con sombrero de pluma y capa gris lanzó una cuenta brillante como un fuego artificial y salió corriendo dando zancadas rarísimas… ¡hacía "clac-clac" al pisar, como un juguete gigante!'
            },
            {
              speaker: 'Inspector Barnibus Blastwind (Mago de la Guardia)',
              voice: '[ajustándose sus gafas de latón mientras inspecciona una marca quemada]',
              line: 'Un Collar de Bolas de Fuego, sin duda alguna. Escuchadme bien, vecinos: agradecemos vuestra ayuda con los heridos, pero esto es asunto de la Guardia. No os metáis donde no os llaman… aunque si recordáis algún detalle, ya sabéis dónde encontrarnos.'
            },
            {
              speaker: 'Renaer Neverember (llegando sin aliento)',
              voice: '[en voz muy baja, apartándoos dentro de la taberna]',
              line: 'Ese gnomo era Dalakhar… trabajaba para mi padre. Si venía corriendo hasta vuestra puerta, es porque traía la Piedra de Golorr: el objeto que guarda el secreto de los 500.000 dragones de oro. Quien la robó hoy acaba de poner en marcha una guerra oculta.'
            }
          ],
          details: [
            {
              title: 'El rastro en los adoquines',
              text: 'Entre el hollín hay una pequeña cuenta de bronce fundida y huellas sorprendentemente profundas y regulares que se alejan hacia el distrito del Templo de Gond.'
            },
            {
              title: 'La reacción de los vecinos',
              text: 'Fala la herborista reparte ungüentos calmantes a los asustados vecinos; si los héroes curan o ayudan a apagar los pequeños fuegos, el barrio entero se vuelca con ellos.'
            }
          ],
          dmGuide: [
            'Juega con el contraste: empieza describiendo un desayuno súper acogedor para que la explosión cause un verdadero "¡OH!" en la mesa.',
            'Deja que cada personaje brille en los primeros minutos: quien tenga Medicina o conjuros de curación ayuda a los vecinos; quien tenga Investigación examina las huellas mecánicas; quien tenga Carisma habla con los testigos y los niños del callejón.',
            'Renaer une todas las piezas para que la historia avance con claridad: el gnomo traía la Piedra de Golorr, y el extraño «hombre de madera y metal» (un autómata) lleva directamente al Templo de Gond.'
          ],
          checks: [
            { skill: 'Investigación CD 12', detail: 'Hallan una cuenta metálica chamuscada del collar explosivo y huellas pesadas, mecánicas y sin desgaste de suela.' },
            { skill: 'Medicina CD 11', detail: 'Asisten a los vecinos aturdidos del callejón y se ganan el respeto directo de la Guardia Urbana.' },
            { skill: 'Perspicacia CD 12', detail: 'Los niños del callejón confirman que vieron al "hombre mecánico" escapar rumbo a la Casa de las Manos Inspiradas (Templo de Gond).' }
          ],
          encounters: [],
          cluesAndLoot: 'Pista principal: En el Templo de Gond (La Casa de las Manos Inspiradas) conocen los autómatas de la ciudad y tienen un detector que señalará exactamente dónde se esconde el culpable.',
          nextTip: 'Sigue la pista hasta el Templo de Gond y la elegante Villa Gralhund (Escena 3.2).'
        },
        {
          id: 'dh-s7',
          title: '3.2 El Detector de Gond y la Mansión Gralhund',
          milestone: 'Infiltración · Nivel 3 → Nivel 4',
          readAloud: [
            'La Casa de las Manos Inspiradas parece el taller de un inventor soñador: ruedas dentadas de bronce giran despacio en las bóvedas, pájaros mecánicos cantan las horas desde los arcos y el aire huele a aceite de oliva, virutas de cobre y chispa eléctrica. Allí, la inventora Valetta os confía un pequeño dispositivo en forma de paraguas de latón que empieza a emitir un "clic… clic… clic" cada vez más rápido al apuntar hacia el norte.',
            'Siguiendo ese latido metálico a través de avenidas flanqueadas por faroles de hierro forjado, el aparato se acelera hasta vibrar en vuestras manos frente a la alta verja negra de Villa Gralhund, una mansión noble rodeada de setos recortados y estatuas de mármol.',
            'Al acercaros al muro de piedra, el silencio elegante del barrio se rompe: desde los ventanales iluminados del salón noble llega el inconfundible entrechocar de acero, un grito apresurado y la silueta ágil de una figura con capa asomándose por un balcón del segundo piso con un bulto envuelto en seda.'
          ],
          atmosphere: {
            light: 'Destellos cálidos tras las vidrieras emplomadas de la mansión; sombras alargadas de los setos bajo faroles de gas.',
            sounds: 'El "clic-clic-clic" acelerado del detector de latón, seguido de espadas chocando, muebles volcados y pisadas rápidas sobre parqué pulido.',
            smells: 'Aceite de engranajes, setos recién cortados, cera de suelo noble y humo de velas apagadas de golpe.',
            mood: 'Intriga palaciega y acción de capa y espada (música sugerida: infiltración elegante → duelo tenso).'
          },
          dialogues: [
            {
              speaker: 'Valetta (Inventora de Gond)',
              voice: '[hablando deprisa mientras ajusta una tuerca del detector]',
              line: 'Si existe un autómata fugitivo en esta ciudad, este detector os llevará hasta él en línea recta. Cuanto más rápido suene el chasquido, más cerca está. ¡Y por favor, traédmelo de vuelta sin abolladuras!'
            },
            {
              speaker: 'Matón Zhentarim (en el salón noble)',
              voice: '[gritando mientras bloquea el paso con su maza]',
              line: '¡Eh, entrometidos! ¡Esto es un ajuste de cuentas privado con los Gralhund! ¡Soltad las armas o acabaréis decorando la alfombra!'
            },
            {
              speaker: 'Lady Yalah Gralhund',
              voice: '[altiva pero nerviosa, sujetando la barandilla de la escalera]',
              line: '¡No os acerquéis! Ese autómata ya ha cumplido su encargo y la Piedra está lejos de aquí. Si me ayudáis a sacar a estos rufianes de mi casa… quizá os diga dónde la envié.'
            }
          ],
          details: [
            {
              title: 'El patio y la puerta de servicio',
              text: 'La verja principal tiene candado, pero el muro oeste está cubierto de enredaderas resistentes y la puerta de cocinas suele quedar solo con un pestillo sencillo.'
            },
            {
              title: 'El salón noble',
              text: 'Alfombras carmesí arrugadas, un candelabro balanceándose peligrosamente y retratos solemnes de antepasados mirando el alboroto.'
            },
            {
              title: 'El escritorio de Lady Gralhund',
              text: 'Bajo un pisapapeles de plata hay un mapa doblado de Aguas Profundas con tres lugares rodeados en tinta roja: la ruta secreta por la que el autómata va a entregar la Piedra de Golorr.'
            }
          ],
          dmGuide: [
            'Ofrece total libertad de entrada: escalar el muro del jardín, colarse por el servicio o avisar a la Guardia mientras entran a impedir que los matones hagan daño a los sirvientes.',
            'El autómata (Nimblewright) es un duelista elegante y silencioso: si lo acorralan prefiere saltar por una ventana o esquivar acrobáticamente antes que luchar a muerte.',
            'Al recuperar el mapa del escritorio o lograr que Lady Gralhund confiese el destino de la Piedra, ¡el grupo celebra su subida a NIVEL 4!'
          ],
          checks: [
            { skill: 'Atletismo o Sigilo CD 11', detail: 'Cruzan el jardín de Villa Gralhund sin llamar la atención desde la calle.' },
            { skill: 'Percepción CD 13', detail: 'Distinguen al autómata escabullirse por el balcón con el paquete envuelto en tela oscura.' },
            { skill: 'Persuasión o Intimidación CD 13', detail: 'Lady Gralhund revela el punto de encuentro donde envió la Piedra para evitar que la Guardia la arreste.' }
          ],
          encounters: [
            { name: 'Matón Zhentarim', count: 3, hp: 22, ac: 13, init: 12, type: 'foe', stats: 'CA 13 · PG 22 · Ataque múltiple (2 mazas +4, 1d6+2) o Ballesta +3 (1d8+1). Tácticas de Manada.' },
            { name: 'Autómata Mensajero (Nimblewright)', count: 1, hp: 36, ac: 16, init: 15, type: 'foe', stats: 'CA 16 · PG 36 · Vel. 30p · Estoque +6 (1d8+3) o Daga +6 (1d4+3). Reacción: Parada (+2 CA). Prefiere huir antes que luchar a muerte.' }
          ],
          cluesAndLoot: 'Pista definitiva: El mapa con la ruta de entrega de la Piedra de Golorr. Tesoro: 80 PO en joyas recuperadas o recompensa por asistir a la Guardia. HITO: ¡Suben a NIVEL 4 (nuevo Dote o mejora de característica)!',
          nextTip: '¡Arranca la gran persecución por los tejados y callejones del Capítulo 4!'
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
          readAloud: [
            'Las doce campanadas del mediodía resuenan desde las torres de Aguas Profundas mientras una brisa viva hace ondear los toldos de colores del mercado. Entre la multitud de cestos de naranjas, carrozas y músicos ambulantes, distinguís al fin vuestro objetivo: dos agentes embozados de vuestro villano rival se pasan de mano en mano una piedra verde ovalada con tres ojos cerrados que brilla con un pulso húmedo y misterioso.',
            'Uno de ellos os ve. Sus ojos se abren de par en par y, sin mediar palabra, derriba de una patada un carro repleto de manzanas rojas que ruedan por todo el callejón mientras echa a correr hacia las escaleras exteriores y los tejados empinados de pizarra.',
            '¡La persecución ha comenzado! El cielo azul de Aguas Profundas se abre sobre las chimeneas humeantes, los toldos crujen bajo vuestros saltos y dos criaturas flotantes se lanzan desde los aleros para intentar frenaros mientras el portador de la Piedra intenta escapar.'
          ],
          atmosphere: {
            light: 'Sol vibrante de mediodía recortando sombras nítidas entre callejones estrechos y tejados inclinados.',
            sounds: 'Campanas de mediodía, gritos sorprendidos de vendedores, manzanas rodando sobre adoquines, tejas crujiendo bajo las botas y viento silbando en las alturas.',
            smells: 'Fruta fresca aplastada, humo dulce de chimeneas, panadería y aire salado del mar desde los tejados.',
            mood: 'Aventura trepidante de capa y espada (música sugerida: persecución rápida estilo película de aventuras).'
          },
          dialogues: [
            {
              speaker: 'Espía del Villano (corriendo por el callejón)',
              voice: '[gritando por encima del hombro con una risa burlona]',
              line: '¡Demasiado lentos, taberneros! ¡Los quinientos mil dragones ya tienen dueño! ¡Cubridme los flancos!'
            },
            {
              speaker: 'La Piedra de Golorr (al tocarla por primera vez)',
              voice: '[voz telepática profunda, antigua y ligeramente gruñona que resuena solo en la mente de quien la sostiene]',
              line: 'Mmm… al fin unas manos interesantes. Sí, sí, yo sé exactamente dónde duerme el oro de Neverember bajo la ciudad. Pero la puerta no se abre con fuerza bruta… necesitaréis tres llaves muy curiosas.'
            }
          ],
          details: [
            {
              title: 'El carro de manzanas',
              text: 'Saltar por encima del carro o deslizarse por debajo al estilo cine de aventuras mantiene el ritmo y arranca carcajadas en la mesa.'
            },
            {
              title: 'Los tejados de Aguas Profundas',
              text: 'Desde lo alto se ve toda la ciudad extendida hacia el puerto azul, con gaviotas planeando a la altura de las chimeneas y tendederos de sábanas ondeando entre balcones.'
            }
          ],
          dmGuide: [
            'Dirige la persecución en 3 escenas relámpago llenas de movimiento:',
            '1) El Callejón del Mercado: esquivar el carro de manzanas y cruzar los toldos (Acrobacias o Atletismo CD 12).',
            '2) La Emboscada del Callejón / Tejados: un combate ágil contra los 2 espías y sus 2 criaturas voladoras antes de que logren huir con la Piedra.',
            '3) ¡La voz de la Piedra de Golorr! Cuando un jugador la coja, pon voz misteriosa y teatral: la Piedra les revela la entrada oculta de la Bóveda bajo el Cementerio o el Barrio del Teatro… y las 3 llaves divertidas necesarias para abrirla.'
          ],
          checks: [
            { skill: 'Atletismo o Acrobacias CD 12', detail: 'Recortan distancia saltando toldos y carros sin perder ni un segundo.' },
            { skill: 'Percepción CD 12', detail: 'No pierden de vista el destello verde de la Piedra entre el bullicio del mercado.' }
          ],
          encounters: [
            { name: 'Espía del Villano', count: 2, hp: 27, ac: 14, init: 14, type: 'foe', stats: 'CA 14 · PG 27 · 2 ataques de Espada corta +5 (1d6+3) + Ataque Furtivo (+2d6 si tiene ventaja/aliado). Acción Astuta.' },
            { name: 'Observador Menor (Gazer) o Diablillo', count: 2, hp: 13, ac: 13, init: 13, type: 'foe', stats: 'CA 13 · PG 13 · Vuelo 30p · Rayo helado o de empuje (CD 12, 2d6 frío o empujar 10 pies).' }
          ],
          cluesAndLoot: '¡Recuperan la Piedra de Golorr! Elige 3 llaves divertidas para abrir la Bóveda (ejemplo ideal para familia: 1. Una canción cantada a coro por todo el grupo, 2. Una estatuilla o peluche de unicornio del mercado, 3. Un trozo del mejor queso de Aguas Profundas).',
          nextTip: 'Tras una breve y simpática escena consiguiendo las 3 llaves por la ciudad, bajad hacia la Bóveda de los Dragones (Escena 4.2).'
        },
        {
          id: 'dh-s9',
          title: '4.2 La Bóveda de los Dragones y Aurinax',
          milestone: 'Gran Final · Nivel 4 → Nivel 5',
          readAloud: [
            'En cuanto presentáis las tres llaves ante las colosales puertas de granito talladas con runas enanas, un zumbido profundo recorre la piedra bajo vuestros pies. Grandes engranajes ocultos giran tras los muros y las puertas se abren lentamente con un suspiro de aire antiguo y seco.',
            'El espectáculo os deja sin habla. Más allá de un puente majestuoso flanqueado por columnas ciclópeas y braseros que prenden solos con llamas doradas, se abre una catedral subterránea abovedada. Y en el centro de la cámara brilla un océano imposible: una montaña reluciente de medio millón de monedas de oro que devuelve reflejos cálidos sobre cada pared tallada.',
            'Sentado tranquilamente sobre un peldaño frente al tesoro hay un enano anciano de barba dorada trenzada, túnica pulcra y ojos amables pero de una intensidad sobrecogedora. Apoya ambas manos en un bastón de madera tallado con la forma de un dragón y os mira con serenidad antes de hablar, con una voz que resuena suavemente en toda la bóveda como el tañido de una campana de oro.'
          ],
          atmosphere: {
            light: 'Resplandor dorado reflejado desde medio millón de monedas de oro y braseros mágicos que arden sin humo.',
            sounds: 'El rumor solemne de puertas enanas de piedra, silencio reverente y el suave tintineo ocasional de una moneda deslizándose por la montaña de oro.',
            smells: 'Aire antiguo, metal limpio, piedra seca y un levísimo aroma a incienso dulce y calor de forja.',
            mood: 'Majestuoso, emotivo y épico (música sugerida: tema solemne de maravilla → fanfarria heroica final).'
          },
          dialogues: [
            {
              speaker: 'Aurinax (el guardián de la Bóveda)',
              voice: '[voz cálida, profunda y serena, con un brillo dorado fugaz en las pupilas]',
              line: 'Hacía mucho tiempo que nadie cruzaba estas puertas sin codicia en la mirada. Decidme con el corazón en la mano, pequeños aventureros: si os entregara el destino de todo este oro… ¿a quién se lo devolveríais?'
            },
            {
              speaker: 'Capitán del Villano (en la emboscada al salir)',
              voice: '[desenfundando su espada larga frente a las escaleras de salida]',
              line: '¡Excelente trabajo abriendo la puerta por nosotros! Ahora apartaos de las escaleras y entregad el paso a la Bóveda… o tendréis que pasar por encima de mi acero.'
            },
            {
              speaker: 'Laeral Manoplata (Señora Abierta de Aguas Profundas, en el epílogo)',
              voice: '[con una sonrisa noble ante los ciudadanos reunidos]',
              line: 'Aguas Profundas os debe más que su tesoro: le habéis devuelto la esperanza de que aún existen héroes íntegros en sus calles. ¡Que el nombre de vuestra taberna sea recordado durante generaciones!'
            }
          ],
          details: [
            {
              title: 'La verdadera naturaleza de Aurinax',
              text: 'Si alguien mira su sombra proyectada por los braseros sobre la pared del fondo, por un segundo parece tener enormes alas plegadas y una silueta colosal: Aurinax es un antiguo Dragón de Oro.'
            },
            {
              title: 'La montaña de 500.000 dragones',
              text: 'No son solo monedas: hay cofres sellados con el escudo de la ciudad, recuerdos de ciudadanos y el salario entero de la Guardia y los hospitales de Aguas Profundas.'
            }
          ],
          dmGuide: [
            '¡El corazón emocional del final! Aurinax NO es un jefe para atacar, sino una prueba de corazón: si los héroes son sinceros y deciden devolver el tesoro a la ciudad quedándose una recompensa honesta, el dragón sonríe, revela brevemente su majestuosa presencia dorada y confía en ellos.',
            'Justo al salir de la Bóveda (o en la antecámara de columnas), llega el clímax de acción: el Capitán de vuestro Villano Principal y 3 guardias de élite intentan robarles el triunfo.',
            'Haz que la batalla final sea inolvidable trayendo en el momento oportuno a sus aliados de toda la campaña (Renaer, Durnan, la Guardia Urbana o incluso los niños del callejón avisando a los guardias).'
          ],
          checks: [
            { skill: 'Persuasión CD 13 (con ventaja si hablan con sinceridad)', detail: 'Aurinax reconoce la nobleza del grupo y accede a entregar el tesoro a Aguas Profundas asegurando una gran recompensa para los héroes.' },
            { skill: 'Perspicacia CD 12', detail: 'Perciben el brillo dracónico en la mirada del anciano y comprenden que están hablando con un ser inmensamente poderoso y justo.' }
          ],
          encounters: [
            { name: 'Capitán del Villano', count: 1, hp: 52, ac: 16, init: 14, type: 'foe', stats: 'CA 16 · PG 52 · 2 ataques de Espada larga +6 (1d8+3) o Ballesta pesada +5 (1d10+2). Reacción: Parada (+2 CA).' },
            { name: 'Guardia de Élite Rival', count: 3, hp: 22, ac: 14, init: 12, type: 'foe', stats: 'CA 14 · PG 22 · Cimitarra +4 (1d6+2) y Escudo. Si cae su capitán, huyen ante la llegada de la Guardia Urbana.' }
          ],
          cluesAndLoot: '¡VICTORIA DE CAMPAÑA! La Señora Abierta Laeral Manoplata recompensa al grupo con 5.000 PO, el título de Héroes de Aguas Profundas, su taberna totalmente reformada y el cariño del Callejón Cráneo de Troll. ¡Suben a NIVEL 5!',
          nextTip: '¡Campaña completada! Podéis seguir usando vuestra taberna del Callejón Cráneo de Troll como cuartel general para nuevas aventuras.'
        }
      ]
    }
  ]
};
