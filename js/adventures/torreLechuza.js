/**
 * Aventura completa familiar: El Misterio de la Torre de la Lechuza (Niveles 1–2 · 2 sesiones)
 * Fantasía luminosa, acertijos, humor y combates accesibles para jugar con niños y adultos.
 */
export const TORRE_LECHUZA_ADVENTURE = {
  id: 'torre-lechuza',
  title: 'El Misterio de la Torre de la Lechuza',
  subtitle: 'Aventura completa de fantasía y puzles · Niveles 1–2 (2 sesiones)',
  levels: 'Niveles 1–2',
  sessionsEstimate: '2 sesiones (3–4 horas)',
  setting: 'Puerto Brisa (Costa de la Espada)',
  tone: 'Mágico, divertido, lleno de ingenio y acertijos para toda la familia',
  dmNotice: 'Aventura 100% completa lista para dirigir sin preparación previa: incluye textos para leer en voz alta, soluciones a todos los puzles, opciones pacíficas y botones de combate.',
  dmOverview: [
    'Premisa: El bondadoso y despistado mago Barnaby lleva dos días sin bajar de su torre. Esta mañana sus libros voladores escaparon por la ventana para robar bollos de canela y las campanas del pueblo suenan cada cinco minutos.',
    'Qué ocurrió en realidad (solo para el Máster): Un grupo de 4 kóbolds bromistas se coló por el sótano de la torre, encontró una Varita de Burbujas y Desorden, encerró sin querer a Barnaby en su propia despensa y activó por accidente todos los objetos encantados de la torre.',
    'Ritmo: 6 escenas ágiles que mezclan humor, acertijos visuales, reparación/diplomacia y un enfrentamiento muy divertido en el sótano.'
  ],
  initialNpcs: [
    { id: 'tl-npc-alcaldesa', name: 'Alcaldesa Clara', attitude: 'ally', location: 'Plaza de Puerto Brisa', notes: 'Pide ayuda para comprobar que el mago Barnaby esté bien. Ofrece 75 PO y pastel de manzana gratis.' },
    { id: 'tl-npc-barnaby', name: 'Mago Barnaby', attitude: 'ally', location: 'Despensa de la Torre de la Lechuza', notes: 'Mago anciano con sombrero azul lleno de estrellas; se ha quedado encerrado en su despensa comiendo galletas.' },
    { id: 'tl-npc-chispa', name: 'Chispa (Líder Kóbold)', attitude: 'enemy', location: 'Sótano de la Torre', notes: 'Kóbold dramático con una corona de cartón que agita una varita de burbujas mágicas.' }
  ],
  initialQuests: [
    { id: 'tl-q1', title: 'Investigar la Torre de la Lechuza y rescatar al mago Barnaby', notes: 'La torre está en lo alto del acantilado verde, a 15 minutos a pie desde Puerto Brisa.', status: 'active' }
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
          readAloud: '«En la soleada plaza de Puerto Brisa pasa algo muy raro: la campana del ayuntamiento toca trece campanadas cuando apenas es mediodía… ¡y tres libros con tapas de cuero pasan aleteando sobre vuestras cabezas llevándose un bollo de canela de la panadería! La alcaldesa Clara corre hacia vosotros agitando los brazos: "Son los libros del mago Barnaby. Lleva dos días sin bajar de la Torre de la Lechuza. ¿Podríais subir a ver si le ha pasado algo?"»',
          dmGuide: [
            'Deja que los jugadores intenten atrapar uno de los libros voladores (Acrobacias o Atletismo CD 11): si lo agarran, el libro se calma, ronronea como un gato y muestra una página con una nota apresurada de Barnaby: "¡Ayuda! ¡Intrusos pequeños con escamas en el sótano! ¡Mi varita!"',
            'Si no atrapan el libro, un niño del pueblo les señala que vio pequeñas huellas de garras entrando por las rocas bajo la torre.',
            'La alcaldesa les ofrece 75 PO entre todos y les entrega una llave de repuesto de la verja del jardín.'
          ],
          checks: [
            { skill: 'Atletismo o Acrobacias CD 11', detail: 'Atrapan un libro volador y leen la nota de auxilio del mago Barnaby.' },
            { skill: 'Conocimiento Arcano CD 10', detail: 'Reconocen que los hechizos domésticos de la torre se han vuelto locos por falta de control de su dueño.' }
          ],
          encounters: [],
          cluesAndLoot: 'Llave de la verja del jardín y 1 bollo de canela recién horneado (si alguien lo guarda, ¡le encantará a los kóbolds del sótano!).',
          nextTip: 'Suben el sendero florido hasta la verja de la Torre de la Lechuza (Escena 2).'
        },
        {
          id: 'tl-s2',
          title: '2. El Jardín de las Escobas Traviesas',
          milestone: 'Entrada y Primer Reto',
          readAloud: '«Al abrir la verja de hierro veis la torre de piedra blanca rematada por una veleta con forma de lechuza. En el jardín delantero, dos escobas de paja flotan en el aire barriendo frenéticamente… y en cuanto dais un paso sobre los guijarros, ¡las dos escobas se giran hacia vosotros como perros guardianes intentando echaros a escobazos!»',
          dmGuide: [
            'Las escobas solo cumplen la orden descontrolada de "no dejar pisar el suelo limpio".',
            'Opciones sin pelea (premiar creatividad): si alguien se quita las botas, camina por el borde de piedra o grita «¡Barred hacia la puerta!» (Persuasión o Arcano CD 11), una escoba se confunde y les abre paso.',
            'Si estalla combate, es breve y divertido: cuando las escobas caen a 0 PG, simplemente se desarman en ramitas inofensivas y polvo brillante.'
          ],
          checks: [
            { skill: 'Conocimiento Arcano CD 11', detail: 'Pronuncian una palabra de mando de pausa y desactivan una de las dos escobas sin luchar.' },
            { skill: 'Percepción CD 11', detail: 'Ven el felpudo con un letrero bordado: "Límpiate los pies o te barrerán". (¡Si se limpian los pies en el felpudo, las escobas se detienen respetuosamente!).' }
          ],
          encounters: [
            { name: 'Escoba Animada Traviesa', count: 2, hp: 14, ac: 13, init: 13, type: 'foe', stats: 'CA 13 · PG 14 · Vel. 30p vuelo · 2 escobazos +4 (1d4+2 contundente). Si alguien se limpia los pies en el felpudo, deja de atacarle.' }
          ],
          cluesAndLoot: 'Tras pasar el jardín, la puerta principal de roble está abierta de par en par y se oye música de caja de música desde dentro.',
          nextTip: 'Entran en la planta baja: La Biblioteca Flotante (Escena 3).'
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
          readAloud: '«La planta baja es una biblioteca circular preciosa. Una docena de libros revolotea cerca del techo como pájaros perezosos. La escalera que baja al sótano está cerrada por una barrera mágica azul translúcida, junto a un atril con tres huecos vacíos y una placa dorada: "Coloca primero el color del sol, luego el color del cielo y al final el color del bosque".»',
          dmGuide: [
            'SOLUCIÓN DEL PUZLE (para ti, DM): Deben colocar en el atril 3 libros especiales repartidos por la sala en este orden: 1º Amarillo (Sol), 2º Azul (Cielo), 3º Verde (Bosque).',
            'Dónde están los 3 libros: el Amarillo reposa sobre la mesa de té; el Azul vuela en círculos bajos (cualquiera puede cogerlo con Destreza/Acrobacias CD 10 o atrayéndolo con comida); el Verde está sujeto por un pequeño gatito de cerámica encantado que solo lo suelta si le rascan la oreja o le hablan con cariño.',
            'Si colocan el orden mal, el atril suelta una nube inofensiva de purpurina dorada y un estornudo mágico (¡risas aseguradas!) hasta que ponen el orden correcto y la barrera azul desaparece.'
          ],
          checks: [
            { skill: 'Investigación CD 10', detail: 'Localizan inmediatamente los tres libros especiales (Amarillo, Azul y Verde) en la biblioteca.' },
            { skill: 'Trato con Animales o Interpretación CD 10', detail: 'El gatito de cerámica ronronea y entrega gustoso el libro Verde.' }
          ],
          encounters: [],
          cluesAndLoot: 'Sobre la mesa de té hay un Pergamino de Bendición (1 uso) y 1 Poción de Curación etiquetada "Para dolores de cabeza mágicos".',
          nextTip: 'Bajan las escaleras hacia el Taller del Golem (Escena 4).'
        },
        {
          id: 'tl-s4',
          title: '4. El Taller del Golem de Madera Averiado',
          milestone: 'Diplomacia o Combate',
          readAloud: '«En el rellano intermedio huele a serrín y aceite de lavanda. Bloqueando la puerta del sótano hay un muñeco gigante de madera tallada del tamaño de un oso, con ojos de botón brillantes y un engranaje suelto chirriando en su espalda. Da pasos torpes repitiendo con voz metálica: "INTRUSO. HORA DEL TÉ. NO PASAR. BEEP."»',
          dmGuide: [
            'Este golem de madera ("Tito") solo tiene un engranaje torcido por culpa de los kóbolds.',
            'Solución pacífica (¡genial!): si alguien se acerca por detrás para apretar el engranaje (Juego de Manos o Arcano CD 12) o le sirve una taza imaginaria diciendo "Hora del té" (Interpretación o Engaño CD 11), Tito se calma, hace una reverencia y aparta la tranca del sótano.',
            'Si deciden pelear, Tito es lento y al llegar a 0 PG simplemente se sienta diciendo "Batería baja..." sin destruirse.'
          ],
          checks: [
            { skill: 'Juego de Manos o Conocimiento Arcano CD 12', detail: 'Reajustan el engranaje suelto de la espalda de Tito y vuelve a ser amistoso.' },
            { skill: 'Interpretación o Persuasión CD 11', detail: 'Le siguen la corriente con la "hora del té" y Tito se hace a un lado educadamente.' }
          ],
          encounters: [
            { name: 'Tito, Golem de Madera Averiado', count: 1, hp: 26, ac: 13, init: 8, type: 'foe', stats: 'CA 13 · PG 26 · Vel. 20p · Golpe de madera +4 (1d8+2 contundente). Vulnerable al fuego, pero Barnaby agradecerá si no lo queman.' }
          ],
          cluesAndLoot: 'Si lo reparan, Tito les regala una pequeña llave de latón que abre la despensa donde está encerrado Barnaby.',
          nextTip: 'Abren la puerta del sótano donde se oyen risitas y burbujas (Escena 5).'
        },
        {
          id: 'tl-s5',
          title: '5. El Sótano de los Kóbolds Bromistas (Clímax)',
          milestone: 'Encuentro Final · Niveles 1–2',
          readAloud: '«El sótano parece una fiesta descontrolada: cientos de burbujas iridiscentes flotan por el aire. Tres pequeños seres reptilianos con sombreros de cocina —kóbolds— rebotan sobre barriles mientras su jefe, con una corona de cartón torcida, agita una varita brillante. Desde detrás de la puerta cerrada de la despensa se oyen golpes: "¡Sacadme de aquí, por favor, ya me he comido todas las galletas!"»',
          dmGuide: [
            'Chispa (el líder kóbold) presume de ser el "Rey de las Burbujas" pero es un cobardica simpático. Sus burbujas mágicas no hacen mucho daño: empujan 5 pies y hacen resbalar (Salvación de DES CD 11 o caer Derribado con un ¡PLOP! gracioso).',
            'Opción diplomática: si les ofrecen el bollo de canela o comida y prometen dejarles marchar en paz si devuelven la varita (Persuasión o Intimidación CD 12), los kóbolds aceptan encantados tras un poco de teatro.',
            'En combate: si cae Chispa o 2 kóbolds, los demás levantan las manitas gritando "¡Tregua, tregua!" y devuelven la varita.'
          ],
          checks: [
            { skill: 'Persuasión o Intimidación CD 12', detail: 'Convencen a Chispa de devolver la varita a cambio de comida y vía libre para marcharse.' },
            { skill: 'Juego de Manos CD 11', detail: 'Si no tienen la llave de Tito, fuerzan la cerradura de la despensa para liberar a Barnaby.' }
          ],
          encounters: [
            { name: 'Chispa, Líder Kóbold', count: 1, hp: 16, ac: 13, init: 14, type: 'foe', stats: 'CA 13 · PG 16 · Daga +4 (1d4+2) o Varita de Burbujas (15p: Salv. DES CD 11 o 1d4 fuerza y cae Derribado entre espuma).' },
            { name: 'Kóbold Bromista', count: 3, hp: 6, ac: 12, init: 12, type: 'foe', stats: 'CA 12 · PG 6 · Honda +4 (1d4+2) o Cuchara de madera +3 (1d4+1). Tácticas de Manada.' }
          ],
          cluesAndLoot: 'Recuperan la Varita de Burbujas y Chispas de Barnaby y liberan al mago de la despensa.',
          nextTip: 'Celebración y recompensas en la Escena 6.'
        },
        {
          id: 'tl-s6',
          title: '6. El Rescate de Barnaby y Recompensa',
          milestone: 'Final y Subida de Nivel',
          readAloud: '«Al abrir la despensa sale un anciano de barba blanca manchada de migas de galleta, ajustándose su enorme sombrero azul. "¡Benditos seáis! ¡Habéis salvado mi torre y mi merienda!", exclama Barnaby con una sonrisa radiante. Con un chasquido de dedos, las escobas se guardan solas, los libros regresan ordenadamente a sus estantes y la campana del pueblo vuelve a marcar la hora exacta.»',
          dmGuide: [
            'Barnaby devuelve los bollos a la panadería y la alcaldesa Clara entrega la recompensa prometida de 75 PO al grupo.',
            'Como agradecimiento personal, Barnaby les regala dos objetos mágicos divertidos y útiles para sus próximas aventuras.',
            'Enlace opcional con El Golpe de los Dragones: Barnaby les dice que su viejo amigo Volo en Aguas Profundas le escribió buscando aventureros ingeniosos y les da una carta de presentación para El Portal Bostezante.'
          ],
          checks: [],
          encounters: [],
          cluesAndLoot: 'Recompensas: 75 PO + Capa de Plumas de Lechuza (otorga ventaja en 1 prueba de Percepción o Sigilo al día) + Varita de Chispas y Burbujas (3 cargas/día para crear luces, burbujas divertidas o el truco Prestidigitación). HITO: ¡Suben de nivel!',
          nextTip: '¡Aventura completada! Anota el resumen en el Diario y exporta tu JSON al terminar la sesión.'
        }
      ]
    }
  ]
};
