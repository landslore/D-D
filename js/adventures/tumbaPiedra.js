/**
 * Aventura completa de iniciación: La Tumba de la Orden de Piedra (Nivel 1 · 1–2 sesiones)
 * Inspirada en la estructura clásica de mazmorra de 5 salas para debutar en mesa.
 */
export const TUMBA_PIEDRA_ADVENTURE = {
  id: 'tumba-piedra',
  title: 'La Tumba de la Orden de Piedra',
  subtitle: 'Aventura completa de iniciación · Nivel 1 (1–2 sesiones)',
  levels: 'Nivel 1',
  sessionsEstimate: '1–2 sesiones (2–4 horas)',
  setting: 'Aldea de Robledal (camino a Aguas Profundas)',
  tone: 'Clásico, heroico, ideal para la primera tarde de D&D en familia',
  dmNotice: 'Aventura 100% completa y autosuficiente. Contiene todos los textos para leer en voz alta, pruebas CD, trampas, acertijo con solución, fichas de monstruos y un enlace directo para continuar hacia Aguas Profundas (El Golpe de los Dragones).',
  dmOverview: [
    'Resumen: Un grupo de trasgos ha raptado a Alba, la hija adolescente del herrero de Robledal, para realizar un ritual en una antigua cripta de caballeros en el bosque.',
    'Estructura ideal para aprender D&D 2024: 1 escena social en taberna, 1 exploración con rastreo, 1 combate de calentamiento, 1 trampa, 1 jefe final con rescate y 1 acertijo con cámara secreta.',
    'Consejo para el Máster: Si tus hijos son pequeños y un trasgo acierta un golpe crítico en nivel 1, reduce el daño al mínimo o haz que el golpe los empuje sin derribarlos de un solo golpe. ¡Que se sientan héroes!'
  ],
  initialNpcs: [
    { id: 'tp-npc-herrero', name: 'Garrick, el Herrero', attitude: 'ally', location: 'Posada del Jabalí Dorado (Robledal)', notes: 'Padre desesperado de Alba. Ofrece su bolsa de ahorros (60 PO) y forjar mejoras gratuitas para los héroes.' },
    { id: 'tp-npc-alba', name: 'Alba', attitude: 'ally', location: 'Cautiva en la Tumba de Piedra', notes: 'Chica valiente de 14 años; dejó un pañuelo rojo atado a una rama para ayudar a que la rastrearan.' },
    { id: 'tp-npc-posadera', name: 'Berta, la Posadera', attitude: 'ally', location: 'Posada del Jabalí Dorado', notes: 'Mujer amable que conoce la leyenda de la antigua Orden de Piedra y regala 2 pociones de curación al grupo.' }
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
          readAloud: '«El fuego de la chimenea crepita en la Posada del Jabalí Dorado mientras cenáis tras un largo viaje. De pronto, la puerta se abre de golpe y entra un hombre corpulento con mandil de cuero y el rostro lleno de hollín y lágrimas. "¡Por favor, que alguien me ayude!", grita. "¡Unos trasgos acaban de asaltar mi herrería y se han llevado a mi hija Alba hacia el Bosque de Robles! La guardia está en la capital... ¡vosotros lleváis armas y magia, ayudadme!"»',
          dmGuide: [
            'Antes de que entre Garrick, pide a cada jugador que describa qué está haciendo su personaje en la posada (comiendo, afinando un laúd, afilando su espada...).',
            'Garrick explica que eran 5 o 6 trasgos pequeños de piel verdosa que se llevaron a Alba hacia las viejas ruinas del norte.',
            'Berta la posadera añade: «En ese bosque está la vieja Tumba de la Orden de Piedra, unos caballeros de hace siglos. Nadie entra allí, así que es el escondite perfecto».',
            'Antes de que salgan, Berta les entrega 2 Pociones de Curación (recuerda la regla 2024: ¡beberlas cuesta solo una Acción Adicional!).'
          ],
          checks: [
            { skill: 'Historia o Religión CD 11', detail: 'Recuerdan el lema de la antigua Orden de Piedra: "Juro guardar la luz contra las sombras". (¡Les servirá para el acertijo final!).' },
            { skill: 'Persuasión CD 10', detail: 'Garrick les promete 60 PO entre todos y reparar o afilar sus armas gratis al volver.' }
          ],
          encounters: [],
          cluesAndLoot: 'Berta les regala 2 Pociones de Curación (curan 2d4+2 PG cada una) y una antorcha extra.',
          nextTip: 'Salen al anochecer siguiendo las huellas hacia el bosque (Escena 2).'
        },
        {
          id: 'tp-s2',
          title: '2. El Rastro en el Bosque de Robles',
          milestone: 'Exploración · Nivel 1',
          readAloud: '«Los robles centenarios filtran la luz anaranjada del atardecer. En la tierra húmeda del sendero se distinguen pequeñas pisadas desordenadas de botas embarradas y, colgado de un arbusto de zarzas, ondea un pequeño trozo de tela roja que Alba debió soltar a propósito para marcar el camino.»',
          dmGuide: [
            'Pide una tirada de Supervivencia o Percepción al grupo para seguir el rastro sin problemas.',
            'Si sacan 11 o más, llegan rápido y detectan una pequeña trampa de cuerda tensada entre dos árboles (si la pisan, suena un manojo de latas avisando a los guardias de la entrada; desactivarla es facilísimo).',
            'Si fallan, tardan un poco más y pisan las latas, haciendo ruido (un momento divertido de tensión antes de ver la entrada de la cripta).'
          ],
          checks: [
            { skill: 'Supervivencia CD 10', detail: 'Siguen las huellas y los trocitos de tela roja directamente hasta la colina donde se abre la cripta.' },
            { skill: 'Percepción CD 12', detail: 'Descubren el cordel con latas entre dos troncos antes de pisarlo y pueden pasar por encima.' }
          ],
          encounters: [],
          cluesAndLoot: 'Al seguir el rastro llegan a una colina cubierta de hiedra con un arco de piedra tallado y escaleras descendentes.',
          nextTip: 'Avanzan hacia la entrada custodiada de la cripta (Escena 3).'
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
          readAloud: '«Unos escalones cubiertos de musgo descienden hacia una arcada de piedra flanqueada por dos estatuas desgastadas de caballeros con escudo. Junto a una pequeña hoguera, dos trasgos con lanzas discuten en voz baja repartiéndose una hogaza de pan robada, mientras de la oscuridad del interior llegan murmullos lejanos.»',
          dmGuide: [
            'Combate muy accesible para que la familia practique iniciativa, ataques, conjuros y Maestrías de Armas 2024.',
            'Opciones creativas: pueden acercarse en sigilo (Sigilo CD 10) para sorprenderlos, lanzar un truco de distracción (Taumaturgia, Ilusión Menor) o incluso asustarlos con Intimidación CD 12 para que uno salga huyendo.',
            'Un trasgo derrotado puede ser interrogado si lo dejan inconsciente (confiesa que el Chamán está en la sala grande con la chica y que "en el pasillo del caballero las cuchillas muerden").'
          ],
          checks: [
            { skill: 'Sigilo CD 10', detail: 'Sorprenden a los trasgos en la entrada (ventaja en iniciativa o primer ataque).' },
            { skill: 'Intimidación CD 12', detail: 'Si atrapan a un trasgo, revela la existencia de la trampa en el pasillo siguiente.' }
          ],
          encounters: [
            { name: 'Trasgo Vigía', count: 2, hp: 7, ac: 13, init: 12, type: 'foe', stats: 'CA 13 · PG 7 · Vel. 30p · Cimitarra +4 (1d6+2) o Arco corto +4 (1d6+2). Acción Astuta (Destrabarse o Esconderse).' }
          ],
          cluesAndLoot: 'Los trasgos llevan 12 PP y una llave oxidada que abre los grilletes de Alba.',
          nextTip: 'Bajan las escaleras hacia la Sala de los Braseros (Escena 4).'
        },
        {
          id: 'tp-s4',
          title: '4. La Sala de los Braseros y la Trampa del Pasillo',
          milestone: 'Trampa y Táctica · Nivel 1',
          readAloud: '«La cámara principal está sostenida por cuatro columnas cuadradas. Dos braseros de bronce arden con fuego reciente y en las paredes se ven relieves de caballeros protegiendo una aldea. Al frente se abre un pasillo estrecho con losas ligeramente distintas en el suelo, y al fondo dos puertas dobles entreabiertas dejan escapar un resplandor rojizo.»',
          dmGuide: [
            'Aquí hay 2 trasgos de guardia descansando tras una mesa volcada y una trampa en el pasillo que lleva a las puertas dobles.',
            'La Trampa de la Losa: si alguien pisa la baldosa del centro sin detectarla, una cuchilla oxidada cae del techo (Salvación de DES CD 12; si falla recibe 1d6 cortante; si la supera la esquiva por completo). Luego se atasca y no vuelve a dispararse.',
            'En la pared izquierda hay una placa de piedra grabada: «Para los fieles que juren guardar la luz contra las sombras, la puerta del honor siempre estará abierta» (pista para la cámara secreta tras el jefe).'
          ],
          checks: [
            { skill: 'Investigación o Percepción CD 12', detail: 'Detectan la losa hundida y la ranura en el techo antes de pisarla.' },
            { skill: 'Juego de Manos (o herramientas) CD 11', detail: 'Calzan la losa con una piedra o daga para desactivar la trampa con seguridad.' }
          ],
          encounters: [
            { name: 'Trasgo Explorador', count: 2, hp: 7, ac: 13, init: 13, type: 'foe', stats: 'CA 13 · PG 7 · Usa las columnas como Media Cobertura (+2 CA). Arco corto +4 (1d6+2).' }
          ],
          cluesAndLoot: 'Si necesitan recuperar aliento antes del jefe final, pueden tomar un pequeño respiro o usar una poción de curación.',
          nextTip: 'Abren las puertas dobles hacia el Altar del Chamán (Escena 5).'
        },
        {
          id: 'tp-s5',
          title: '5. El Altar del Chamán Trasgo (Clímax)',
          milestone: 'Jefe Final y Rescate · Nivel 1',
          readAloud: '«Al abrir las puertas veis una cámara abovedada presidida por una estatua imponente de un caballero de piedra sosteniendo una espada hacia abajo. Atada con cuerdas junto al pedestal está Alba, asustada pero ilesa. Frente a ella, un trasgo más alto cubierto de plumas y huesos agita un bastón humeante mientras un lobo gris gruñe a su lado y otros dos trasgos levantan sus armas al veros entrar.»',
          dmGuide: [
            '¡El momento estelar de la sesión! Alba grita "¡Por aquí! ¡Cuidado con el bastón del jefe!"',
            'Táctica justa para el DM: el Chamán prefiere quedarse atrás lanzando chispas mágicas (1d6 fuego) y dando órdenes; si cae el Chamán, el lobo y los trasgos restantes intentan huir despavoridos.',
            'Desatar a Alba cuesta 1 acción (o usar la llave oxidada de la entrada). En cuanto esté libre, corre a ponerse a cubierto detrás del grupo.',
            '¡Tras rescatar a Alba, el grupo gana la experiencia suficiente para subir a NIVEL 2 al volver al pueblo!'
          ],
          checks: [
            { skill: 'Atletismo o Juego de Manos CD 10', detail: 'Sueltan las cuerdas de Alba rápidamente en pleno combate.' },
            { skill: 'Trato con Animales CD 13', detail: 'Si un personaje ofrece raciones de comida al lobo, este duda y pierde un turno olfateando la carne.' }
          ],
          encounters: [
            { name: 'Brug, Chamán Trasgo', count: 1, hp: 18, ac: 13, init: 14, type: 'foe', stats: 'CA 13 · PG 18 · Bastón +3 (1d6+1) o Chispa Mágica a 30p (+4, 1d6+2 fuego). 1 vez por combate lanza Bendición Oscura (+1d4 a un aliado).' },
            { name: 'Lobo de Cueva', count: 1, hp: 11, ac: 13, init: 13, type: 'foe', stats: 'CA 13 · PG 11 · Vel. 40p · Mordisco +4 (1d6+2; Salv. FUE CD 11 o cae Derribado).' },
            { name: 'Trasgo Acólito', count: 2, hp: 7, ac: 13, init: 11, type: 'foe', stats: 'CA 13 · PG 7 · Lanza +4 (1d6+2). Huyen si cae Brug.' }
          ],
          cluesAndLoot: 'En el morral de Brug hay 35 PO, un frasco de tinta brillante y una carta arrugada que habla de «vender reliquias en Aguas Profundas».',
          nextTip: 'Antes de salir, invítales a examinar la estatua del caballero (Escena 6).'
        },
        {
          id: 'tp-s6',
          title: '6. La Cámara Secreta del Caballero y Regreso Triunfal',
          milestone: 'Acertijo, Tesoro y ¡Nivel 2!',
          readAloud: '«Con la sala en silencio, notáis una inscripción brillante en el pedestal de la estatua del caballero de piedra: "Solo quien pronuncie el juramento de nuestra Orden ante la espada hallará nuestro legado."»',
          dmGuide: [
            'SOLUCIÓN DEL ACERTIJO (para ti, DM): Si cualquier jugador dice en voz alta en la mesa algo parecido a «Juro guardar la luz contra las sombras» (la frase de la placa de la sala 4, o cualquier juramento sincero de proteger a los inocentes), la pared detrás de la estatua se desliza suavemente.',
            'Si los niños no recuerdan la frase exacta, haz que Alba señale las letras talladas o permite una tirada de Inteligencia CD 10 para recordarla.',
            'Dentro de la pequeña cámara secreta reposa un sarcófago honrado (¡no hay enemigos si respetan la tumba!) con un cofre abierto que ofrece sus dones a los nuevos defensores del bien.',
            'GANCHO HACIA EL GOLPE DE LOS DRAGONES: De vuelta en Robledal, Garrick los abraza entre lágrimas, paga las 60 PO y les cuenta que una caravana sale mañana hacia la gran ciudad de Aguas Profundas, donde un famoso escritor llamado Volo busca aventureros valientes en El Portal Bostezante.'
          ],
          checks: [
            { skill: 'Investigación CD 11', detail: 'Encuentran la rendija oculta en la pared detrás de la estatua del caballero.' }
          ],
          encounters: [],
          cluesAndLoot: 'Tesoro de la Cámara Secreta: 1) Espada (o arma favorita del grupo) "Filo del Alba" (+1 al ataque y daño, brilla suavemente si hay trasgos a 30 pies); 2) Anillo de Chispa (permite lanzar el truco Luz a voluntad); 3) 2 Pociones de Curación y 40 PO. + 60 PO del herrero. ¡HITO: Suben a Nivel 2!',
          nextTip: '¡Aventura completada! Podéis llevar a estos mismos héroes directamente a "El Golpe de los Dragones".'
        }
      ]
    }
  ]
};
