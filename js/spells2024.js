/**
 * Grimorio de Conjuros D&D 5ª Edición (Reglas 2024) en español.
 * Cubre las 8 clases lanzadoras (Bardo, Brujo, Clérigo, Druida, Explorador, Hechicero, Mago, Paladín)
 * desde Trucos (Nv. 0) hasta Nivel 5, con tiempos de lanzamiento, concentración, ritual y efectos 2024.
 */

export const SPELLS_2024 = [
  // ===================== TRUCOS (NIVEL 0) =====================
  {
    id: 'agarre-electrizante',
    name: 'Agarre Electrizante',
    level: 0,
    school: 'Evocación',
    castingTime: '1 Acción',
    range: 'Toque',
    concentration: false,
    ritual: false,
    classes: ['hechicero', 'mago'],
    summary: 'Ataque cuerpo a cuerpo de conjuro: 1d8 de daño de relámpago y el objetivo no puede hacer Ataques de Oportunidad hasta su próximo turno.'
  },
  {
    id: 'burla-danina',
    name: 'Burla Dañina',
    level: 0,
    school: 'Encantamiento',
    castingTime: '1 Acción',
    range: '60 pies',
    concentration: false,
    ritual: false,
    classes: ['bardo'],
    summary: 'Regla 2024: Salvación de SAB o 1d6 psíquico (antes 1d4) y Desventaja en su próximo ataque antes del final de su siguiente turno.'
  },
  {
    id: 'descarga-fuego',
    name: 'Descarga de Fuego',
    level: 0,
    school: 'Evocación',
    castingTime: '1 Acción',
    range: '120 pies',
    concentration: false,
    ritual: false,
    classes: ['hechicero', 'mago'],
    summary: 'Ataque a distancia de conjuro: 1d10 de daño de fuego (escala a 2d10 en nv.5). Puede prender objetos inflamables.'
  },
  {
    id: 'descarga-sobrenatural',
    name: 'Descarga Sobrenatural',
    level: 0,
    school: 'Evocación',
    castingTime: '1 Acción',
    range: '120 pies',
    concentration: false,
    ritual: false,
    classes: ['brujo'],
    summary: 'Ataque a distancia de conjuro: 1d10 de daño de fuerza (dispara 2 rayos en nv.5, 3 en nv.11, 4 en nv.17).'
  },
  {
    id: 'destello-estelar',
    name: 'Destello Estelar (Starry Wisp)',
    level: 0,
    school: 'Evocación',
    castingTime: '1 Acción',
    range: '60 pies',
    concentration: false,
    ritual: false,
    classes: ['bardo', 'druida'],
    summary: 'Novedad 2024: Ataque a distancia de conjuro: 1d8 radiante y el objetivo brilla con luz tenue (no puede beneficiarse de Invisible).'
  },
  {
    id: 'garrote-magico',
    name: 'Garrote Mágico (Shillelagh)',
    level: 0,
    school: 'Transmutación',
    castingTime: '1 Acc. Adicional',
    range: 'Toque',
    concentration: false,
    ritual: false,
    classes: ['druida'],
    summary: 'Regla 2024: Durante 1 min tu garrote o bastón usa tu mod. de lanzamiento, hace 1d8 (fuerza o contundente) y escala a 1d10 en nv.5.'
  },
  {
    id: 'guia',
    name: 'Guía',
    level: 0,
    school: 'Adivinación',
    castingTime: '1 Acción',
    range: 'Toque',
    concentration: true,
    ritual: false,
    classes: ['clerigo', 'druida'],
    summary: 'Regla 2024: Elige una habilidad; durante 1 min (Concentración) el objetivo suma +1d4 a cualquier prueba de esa habilidad.'
  },
  {
    id: 'ilusion-menor',
    name: 'Ilusión Menor',
    level: 0,
    school: 'Ilusión',
    castingTime: '1 Acción',
    range: '30 pies',
    concentration: false,
    ritual: false,
    classes: ['bardo', 'brujo', 'hechicero', 'mago'],
    summary: 'Crea un sonido o la imagen inmóvil de un objeto de hasta 5 pies durante 1 minuto.'
  },
  {
    id: 'impacto-verdadero',
    name: 'Impacto Verdadero (True Strike)',
    level: 0,
    school: 'Adivinación',
    castingTime: '1 Acción',
    range: 'Personal',
    concentration: false,
    ritual: false,
    classes: ['bardo', 'brujo', 'hechicero', 'mago'],
    summary: 'Renovado 2024: Haces un ataque con arma usando tu característica de lanzamiento; el daño puede ser radiante (+1d6 extra en nv.5).'
  },
  {
    id: 'latigo-espinas',
    name: 'Látigo de Espinas',
    level: 0,
    school: 'Transmutación',
    castingTime: '1 Acción',
    range: '30 pies',
    concentration: false,
    ritual: false,
    classes: ['druida'],
    summary: 'Ataque cuerpo a cuerpo de conjuro a 30p: 1d6 perforante y atrae hasta 10 pies a una criatura Grande o menor.'
  },
  {
    id: 'llama-sagrada',
    name: 'Llama Sagrada',
    level: 0,
    school: 'Evocación',
    castingTime: '1 Acción',
    range: '60 pies',
    concentration: false,
    ritual: false,
    classes: ['clerigo'],
    summary: 'Salvación de DES (ignora cobertura) o 1d8 de daño radiante (2d8 en nv.5).'
  },
  {
    id: 'luz',
    name: 'Luz',
    level: 0,
    school: 'Evocación',
    castingTime: '1 Acción',
    range: 'Toque',
    concentration: false,
    ritual: false,
    classes: ['bardo', 'clerigo', 'hechicero', 'mago'],
    summary: 'Un objeto ilumina con luz brillante 20 pies y luz tenue 20 pies adicionales durante 1 hora.'
  },
  {
    id: 'mano-mago',
    name: 'Mano de Mago',
    level: 0,
    school: 'Conjuración',
    castingTime: '1 Acción',
    range: '30 pies',
    concentration: false,
    ritual: false,
    classes: ['bardo', 'brujo', 'hechicero', 'mago'],
    summary: 'Una mano espectral flotante manipula objetos, abre puertas sin llave o lleva hasta 10 libras durante 1 min.'
  },
  {
    id: 'mensaje',
    name: 'Mensaje',
    level: 0,
    school: 'Transmutación',
    castingTime: '1 Acción',
    range: '120 pies',
    concentration: false,
    ritual: false,
    classes: ['bardo', 'druida', 'hechicero', 'mago'],
    summary: 'Susurras un mensaje secreto a una criatura que solo ella oye y puede responderte con un susurro.'
  },
  {
    id: 'prestidigitacion',
    name: 'Prestidigitación',
    level: 0,
    school: 'Transmutación',
    castingTime: '1 Acción',
    range: '10 pies',
    concentration: false,
    ritual: false,
    classes: ['bardo', 'brujo', 'hechicero', 'mago'],
    summary: 'Trucos mágicos menores: chispas, limpiar/ensuciar, calentar comida, crear aromas o pequeñas marcas.'
  },
  {
    id: 'producir-llama',
    name: 'Producir Llama',
    level: 0,
    school: 'Conjuración',
    castingTime: '1 Acc. Adicional',
    range: 'Personal / 60p',
    concentration: false,
    ritual: false,
    classes: ['druida'],
    summary: 'Regla 2024: Crea una llama en tu mano (Acción Adicional) que da luz 20p y puedes lanzar como Acción (+ataque, 1d8 fuego).'
  },
  {
    id: 'rayo-escarcha',
    name: 'Rayo de Escarcha',
    level: 0,
    school: 'Evocación',
    castingTime: '1 Acción',
    range: '60 pies',
    concentration: false,
    ritual: false,
    classes: ['hechicero', 'mago'],
    summary: 'Ataque a distancia de conjuro: 1d8 de daño de frío y reduce la velocidad del objetivo en 10 pies hasta tu próximo turno.'
  },
  {
    id: 'reparar',
    name: 'Reparar (Mending)',
    level: 0,
    school: 'Transmutación',
    castingTime: '1 minuto',
    range: 'Toque',
    concentration: false,
    ritual: false,
    classes: ['bardo', 'clerigo', 'druida', 'hechicero', 'mago'],
    summary: 'Repara una rotura o grieta en un objeto (una llave partida, una cuerda cortada, un eslabón).'
  },
  {
    id: 'taumaturgia',
    name: 'Taumaturgia',
    level: 0,
    school: 'Transmutación',
    castingTime: '1 Acción',
    range: '30 pies',
    concentration: false,
    ritual: false,
    classes: ['clerigo'],
    summary: 'Efectos teatrales menores: voz atronadora (ventaja en Intimidación en 2024), abrir puertas de golpe, temblor o cambiar color de llamas.'
  },
  {
    id: 'toque-muertos',
    name: 'Doblar por los Muertos',
    level: 0,
    school: 'Nigromancia',
    castingTime: '1 Acción',
    range: '60 pies',
    concentration: false,
    ritual: false,
    classes: ['brujo', 'clerigo', 'mago'],
    summary: 'Salvación de SAB o 1d8 necrótico (1d12 si al objetivo ya le faltan PG).'
  },

  // ===================== NIVEL 1 =====================
  {
    id: 'armadura-agathys',
    name: 'Armadura de Agathys',
    level: 1,
    school: 'Abjuración',
    castingTime: '1 Acc. Adicional',
    range: 'Personal',
    concentration: false,
    ritual: false,
    classes: ['brujo'],
    summary: 'Regla 2024: Acción Adicional. Ganas 5 PG temporales durante 1 h; quien te golpee cuerpo a cuerpo recibe 5 de frío.'
  },
  {
    id: 'armadura-mago',
    name: 'Armadura de Mago',
    level: 1,
    school: 'Abjuración',
    castingTime: '1 Acción',
    range: 'Toque',
    concentration: false,
    ritual: false,
    classes: ['hechicero', 'mago'],
    summary: 'Durante 8 horas, la CA base de una criatura sin armadura pasa a ser 13 + modificador de DES.'
  },
  {
    id: 'bendicion',
    name: 'Bendición',
    level: 1,
    school: 'Encantamiento',
    castingTime: '1 Acción',
    range: '30 pies',
    concentration: true,
    ritual: false,
    classes: ['clerigo', 'paladin'],
    summary: 'Hasta 3 aliados suman +1d4 a todas sus tiradas de ataque y tiradas de salvación (Concentración, 1 min).'
  },
  {
    id: 'buenas-bayas',
    name: 'Buenas Bayas',
    level: 1,
    school: 'Conjuración',
    castingTime: '1 Acción',
    range: 'Personal',
    concentration: false,
    ritual: false,
    classes: ['druida', 'explorador'],
    summary: 'Crea 10 bayas mágicas (duran 24 h). Comer 1 baya (Acción Adicional en 2024) cura 1 PG y alimenta para todo el día.'
  },
  {
    id: 'caida-pluma',
    name: 'Caída de Pluma',
    level: 1,
    school: 'Transmutación',
    castingTime: '1 Reacción',
    range: '60 pies',
    concentration: false,
    ritual: false,
    classes: ['bardo', 'hechicero', 'mago'],
    summary: 'Hasta 5 criaturas que caen descienden suavemente y aterrizan de pie sin sufrir daño por caída.'
  },
  {
    id: 'castigo-divino',
    name: 'Castigo Divino (Divine Smite)',
    level: 1,
    school: 'Evocación',
    castingTime: '1 Acc. Adicional',
    range: 'Personal',
    concentration: false,
    ritual: false,
    classes: ['paladin'],
    summary: 'Regla 2024: Al golpear con arma o golpe desarmado, infliges +2d8 radiante (+1d8 adicional si es no muerto o infernal; +1d8/nivel superior).'
  },
  {
    id: 'castigo-atronador',
    name: 'Castigo Atronador',
    level: 1,
    school: 'Evocación',
    castingTime: '1 Acc. Adicional',
    range: 'Personal',
    concentration: false,
    ritual: false,
    classes: ['paladin'],
    summary: 'Al golpear cuerpo a cuerpo: +2d6 trueno y Salvación de FUE o empuja 10 pies y cae Derribado.'
  },
  {
    id: 'curar-heridas',
    name: 'Curar Heridas',
    level: 1,
    school: 'Abjuración',
    castingTime: '1 Acción',
    range: 'Toque',
    concentration: false,
    ritual: false,
    classes: ['bardo', 'clerigo', 'druida', 'explorador', 'paladin'],
    summary: 'Mejorado 2024: Restaura 2d8 + modificador de lanzamiento PG (+2d8 por cada nivel superior de espacio).'
  },
  {
    id: 'detectar-magia',
    name: 'Detectar Magia',
    level: 1,
    school: 'Adivinación',
    castingTime: '1 Acción',
    range: 'Personal (30p)',
    concentration: true,
    ritual: true,
    classes: ['bardo', 'clerigo', 'druida', 'explorador', 'hechicero', 'mago', 'paladin'],
    summary: 'Percibes auras mágicas a 30 pies y puedes conocer su escuela de magia (Ritual: lanzable en 10 min sin gastar espacio).'
  },
  {
    id: 'disfrazarse',
    name: 'Disfrazarse',
    level: 1,
    school: 'Ilusión',
    castingTime: '1 Acción',
    range: 'Personal',
    concentration: false,
    ritual: false,
    classes: ['bardo', 'hechicero', 'mago'],
    summary: 'Cambia mágicamente tu aspecto, ropa y rasgos durante 1 hora (Investigación contra tu CD para descubrirlo).'
  },
  {
    id: 'dormir',
    name: 'Dormir',
    level: 1,
    school: 'Encantamiento',
    castingTime: '1 Acción',
    range: '60 pies',
    concentration: true,
    ritual: false,
    classes: ['bardo', 'hechicero', 'mago'],
    summary: 'Renovado 2024: Esfera de 5p; Salvación de SAB o Incapacitado y si falla de nuevo cae Inconsciente (dormido) 1 min.'
  },
  {
    id: 'encontrar-familiar',
    name: 'Encontrar Familiar',
    level: 1,
    school: 'Conjuración',
    castingTime: '1 hora',
    range: '10 pies',
    concentration: false,
    ritual: true,
    classes: ['mago'],
    summary: 'Invoca un espíritu compañero (búho, gato, cuervo, sapo...) que obedece, explora y transmite conjuros de toque (Ritual).'
  },
  {
    id: 'enmaranar',
    name: 'Enmarañar',
    level: 1,
    school: 'Conjuración',
    castingTime: '1 Acción',
    range: '90 pies',
    concentration: true,
    ritual: false,
    classes: ['druida', 'explorador'],
    summary: 'Cuadrado de 20p de terreno difícil lleno de raíces; Salvación de FUE o queda Restringido (Concentración, 1 min).'
  },
  {
    id: 'entender-idiomas',
    name: 'Entender Idiomas',
    level: 1,
    school: 'Adivinación',
    castingTime: '1 Acción',
    range: 'Personal',
    concentration: false,
    ritual: true,
    classes: ['bardo', 'brujo', 'hechicero', 'mago'],
    summary: 'Comprendes el significado literal de cualquier idioma hablado o escrito durante 1 hora (Ritual).'
  },
  {
    id: 'escudo',
    name: 'Escudo',
    level: 1,
    school: 'Abjuración',
    castingTime: '1 Reacción',
    range: 'Personal',
    concentration: false,
    ritual: false,
    classes: ['hechicero', 'mago'],
    summary: 'Reacción cuando te impacta un ataque: +5 a tu CA hasta el inicio de tu próximo turno e inmunidad a Proyectil Mágico.'
  },
  {
    id: 'escudo-fe',
    name: 'Escudo de Fe',
    level: 1,
    school: 'Abjuración',
    castingTime: '1 Acc. Adicional',
    range: '60 pies',
    concentration: true,
    ritual: false,
    classes: ['clerigo', 'paladin'],
    summary: 'Un campo brillante otorga +2 a la CA de una criatura durante 10 minutos (Concentración).'
  },
  {
    id: 'fuego-feerico',
    name: 'Fuego Feérico',
    level: 1,
    school: 'Evocación',
    castingTime: '1 Acción',
    range: '60 pies',
    concentration: true,
    ritual: false,
    classes: ['bardo', 'druida'],
    summary: 'Cubo de 20p; Salvación de DES o brillan en color neón: todos los ataques contra ellos tienen Ventaja y no pueden ser Invisibles.'
  },
  {
    id: 'hablar-animales',
    name: 'Hablar con los Animales',
    level: 1,
    school: 'Adivinación',
    castingTime: '1 Acción',
    range: 'Personal',
    concentration: false,
    ritual: true,
    classes: ['bardo', 'druida', 'explorador'],
    summary: 'Puedes conversar con bestias y animales durante 10 minutos (Ritual). ¡Genial para escenas creativas!'
  },
  {
    id: 'hechizar-persona',
    name: 'Hechizar Persona',
    level: 1,
    school: 'Encantamiento',
    castingTime: '1 Acción',
    range: '30 pies',
    concentration: false,
    ritual: false,
    classes: ['bardo', 'brujo', 'druida', 'hechicero', 'mago'],
    summary: 'Salvación de SAB (con ventaja si estáis luchando) o queda Hechizado 1 h y te trata como un conocido amistoso.'
  },
  {
    id: 'heroismo',
    name: 'Heroísmo',
    level: 1,
    school: 'Encantamiento',
    castingTime: '1 Acción',
    range: 'Toque',
    concentration: true,
    ritual: false,
    classes: ['bardo', 'paladin'],
    summary: 'El objetivo es inmune a Asustado y gana PG temporales iguales a tu mod. de lanzamiento al inicio de cada turno.'
  },
  {
    id: 'identificar',
    name: 'Identificar',
    level: 1,
    school: 'Adivinación',
    castingTime: '1 minuto',
    range: 'Toque',
    concentration: false,
    ritual: true,
    classes: ['bardo', 'mago'],
    summary: 'Revela todas las propiedades mágicas, cargas y modo de uso de un objeto o poción (Ritual).'
  },
  {
    id: 'maleficio',
    name: 'Maleficio (Hex)',
    level: 1,
    school: 'Encantamiento',
    castingTime: '1 Acc. Adicional',
    range: '90 pies',
    concentration: true,
    ritual: false,
    classes: ['brujo'],
    summary: 'Infliges +1d6 necrótico adicional cuando impactas al objetivo y le impones Desventaja en pruebas de 1 característica (1 h).'
  },
  {
    id: 'manos-ardientes',
    name: 'Manos Ardientes',
    level: 1,
    school: 'Evocación',
    castingTime: '1 Acción',
    range: 'Cono 15 pies',
    concentration: false,
    ritual: false,
    classes: ['hechicero', 'mago'],
    summary: 'Cono de llamas de 15p: Salvación de DES o 3d6 fuego (mitad si supera). +1d6 por nivel superior.'
  },
  {
    id: 'marca-cazador',
    name: 'Marca del Cazador',
    level: 1,
    school: 'Adivinación',
    castingTime: '1 Acc. Adicional',
    range: '90 pies',
    concentration: true,
    ritual: false,
    classes: ['explorador'],
    summary: 'Regla 2024: Infliges +1d6 de fuerza extra al golpear a tu presa y tienes Ventaja en Percepción/Supervivencia para rastrearla.'
  },
  {
    id: 'onda-atronadora',
    name: 'Onda Atronadora',
    level: 1,
    school: 'Evocación',
    castingTime: '1 Acción',
    range: 'Cubo 15 pies',
    concentration: false,
    ritual: false,
    classes: ['bardo', 'druida', 'hechicero', 'mago'],
    summary: 'Cubo de 15p: Salvación de CON o 2d8 trueno y empujado 10 pies (mitad daño y sin empuje si supera).'
  },
  {
    id: 'orbe-cromatico',
    name: 'Orbe Cromático',
    level: 1,
    school: 'Evocación',
    castingTime: '1 Acción',
    range: '90 pies',
    concentration: false,
    ritual: false,
    classes: ['hechicero', 'mago'],
    summary: 'Regla 2024: Ataque a distancia: 3d8 de ácido, frío, fuego, relámpago, veneno o trueno; si sacas 2 dados iguales ¡rebota a otro enemigo!'
  },
  {
    id: 'palabra-curacion',
    name: 'Palabra de Curación',
    level: 1,
    school: 'Abjuración',
    castingTime: '1 Acc. Adicional',
    range: '60 pies',
    concentration: false,
    ritual: false,
    classes: ['bardo', 'clerigo', 'druida'],
    summary: 'Mejorado 2024: Acción Adicional a 60p: restaura 2d4 + modificador de lanzamiento PG (+2d4 por nivel superior).'
  },
  {
    id: 'proyectil-magico',
    name: 'Proyectil Mágico',
    level: 1,
    school: 'Evocación',
    castingTime: '1 Acción',
    range: '120 pies',
    concentration: false,
    ritual: false,
    classes: ['hechicero', 'mago'],
    summary: '3 dardos brillantes que impactan AUTOMÁTICAMENTE sin tirar ataque: 1d4+1 de daño de fuerza cada uno (+1 dardo/nivel superior).'
  },
  {
    id: 'risa-horrible',
    name: 'Risa Horrible de Tasha',
    level: 1,
    school: 'Encantamiento',
    castingTime: '1 Acción',
    range: '30 pies',
    concentration: true,
    ritual: false,
    classes: ['bardo', 'brujo', 'mago'],
    summary: 'Salvación de SAB o cae Derribado e Incapacitado de la risa (repite salvación cada turno o al recibir daño).'
  },
  {
    id: 'saeta-guia',
    name: 'Saeta Guía',
    level: 1,
    school: 'Evocación',
    castingTime: '1 Acción',
    range: '120 pies',
    concentration: false,
    ritual: false,
    classes: ['clerigo'],
    summary: 'Ataque a distancia de conjuro: 4d6 radiante y el próximo ataque contra ese objetivo tiene Ventaja.'
  },
  {
    id: 'santuario',
    name: 'Santuario',
    level: 1,
    school: 'Abjuración',
    castingTime: '1 Acc. Adicional',
    range: '30 pies',
    concentration: false,
    ritual: false,
    classes: ['clerigo'],
    summary: 'Quien quiera atacar al aliado protegido debe superar Salvación de SAB o cambiar de objetivo (dura 1 min si el aliado no ataca).'
  },
  {
    id: 'susurros-disonantes',
    name: 'Susurros Disonantes',
    level: 1,
    school: 'Encantamiento',
    castingTime: '1 Acción',
    range: '60 pies',
    concentration: false,
    ritual: false,
    classes: ['bardo'],
    summary: 'Salvación de SAB o 3d6 psíquico y debe usar su Reacción para alejarse de ti todo su movimiento.'
  },

  // ===================== NIVEL 2 =====================
  {
    id: 'arma-espiritual',
    name: 'Arma Espiritual',
    level: 2,
    school: 'Evocación',
    castingTime: '1 Acc. Adicional',
    range: '60 pies',
    concentration: true,
    ritual: false,
    classes: ['clerigo'],
    summary: 'Regla 2024: Arma flotante (Concentración 1 min) que ataca como Acción Adicional infligiendo 1d8 + mod. de daño de fuerza.'
  },
  {
    id: 'ayuda',
    name: 'Ayuda',
    level: 2,
    school: 'Abjuración',
    castingTime: '1 Acción',
    range: '30 pies',
    concentration: false,
    ritual: false,
    classes: ['bardo', 'clerigo', 'druida', 'explorador', 'paladin'],
    summary: 'Hasta 3 aliados aumentan sus PG máximos y actuales en +5 durante 8 horas (+5 por nivel superior).'
  },
  {
    id: 'calentar-metal',
    name: 'Calentar Metal',
    level: 2,
    school: 'Transmutación',
    castingTime: '1 Acción',
    range: '60 pies',
    concentration: true,
    ritual: false,
    classes: ['bardo', 'druida'],
    summary: 'Un objeto metálico arde al rojo vivo: 2d8 fuego (y cada turno con Acc. Adicional); Salv. CON o lo suelta / Desventaja.'
  },
  {
    id: 'crecimiento-espinas',
    name: 'Crecimiento de Espinas',
    level: 2,
    school: 'Transmutación',
    castingTime: '1 Acción',
    range: '150 pies',
    concentration: true,
    ritual: false,
    classes: ['druida', 'explorador'],
    summary: 'Radio de 20p de terreno difícil espinoso: cada 5 pies que alguien se mueva ahí recibe 2d4 perforante.'
  },
  {
    id: 'detectar-pensamientos',
    name: 'Detectar Pensamientos',
    level: 2,
    school: 'Adivinación',
    castingTime: '1 Acción',
    range: 'Personal (30p)',
    concentration: true,
    ritual: false,
    classes: ['bardo', 'hechicero', 'mago'],
    summary: 'Lees los pensamientos superficiales de criaturas a 30 pies durante 1 minuto (Concentración).'
  },
  {
    id: 'estallar',
    name: 'Estallar (Shatter)',
    level: 2,
    school: 'Evocación',
    castingTime: '1 Acción',
    range: '60 pies',
    concentration: false,
    ritual: false,
    classes: ['bardo', 'hechicero', 'mago'],
    summary: 'Esfera de 10p de sonido atronador: Salvación de CON o 3d8 trueno (mitad si supera).'
  },
  {
    id: 'imagen-multiple',
    name: 'Imagen Múltiple',
    level: 2,
    school: 'Ilusión',
    castingTime: '1 Acción',
    range: 'Personal',
    concentration: false,
    ritual: false,
    classes: ['bardo', 'brujo', 'hechicero', 'mago'],
    summary: 'Regla 2024: 3 dobles ilusorios durante 1 min; cuando un ataque te impacta, tira d6: con 3+ destruye un doble en tu lugar.'
  },
  {
    id: 'inmovilizar-persona',
    name: 'Inmovilizar Persona',
    level: 2,
    school: 'Encantamiento',
    castingTime: '1 Acción',
    range: '60 pies',
    concentration: true,
    ritual: false,
    classes: ['bardo', 'brujo', 'clerigo', 'druida', 'hechicero', 'mago'],
    summary: 'Un humanoide hace Salvación de SAB o queda Paralizado (repite salvación al final de cada turno).'
  },
  {
    id: 'invisibilidad',
    name: 'Invisibilidad',
    level: 2,
    school: 'Ilusión',
    castingTime: '1 Acción',
    range: 'Toque',
    concentration: true,
    ritual: false,
    classes: ['bardo', 'brujo', 'hechicero', 'mago'],
    summary: 'Una criatura queda Invisible hasta 1 hora (termina si ataca o lanza un conjuro).'
  },
  {
    id: 'pasar-sin-rastro',
    name: 'Pasar sin Rastro',
    level: 2,
    school: 'Abjuración',
    castingTime: '1 Acción',
    range: 'Personal (30p)',
    concentration: true,
    ritual: false,
    classes: ['druida', 'explorador'],
    summary: 'Tú y tus aliados a 30p ganáis +10 a todas las tiradas de Sigilo y no dejáis huellas durante 1 hora.'
  },
  {
    id: 'paso-brumoso',
    name: 'Paso Brumoso',
    level: 2,
    school: 'Conjuración',
    castingTime: '1 Acc. Adicional',
    range: 'Personal (30p)',
    concentration: false,
    ritual: false,
    classes: ['brujo', 'hechicero', 'mago'],
    summary: 'Te teletransportas instantáneamente hasta 30 pies a un espacio desocupado que puedas ver.'
  },
  {
    id: 'rayo-abrasador',
    name: 'Rayo Abrasador',
    level: 2,
    school: 'Evocación',
    castingTime: '1 Acción',
    range: '120 pies',
    concentration: false,
    ritual: false,
    classes: ['hechicero', 'mago'],
    summary: 'Disparas 3 rayos de fuego (ataque por cada uno): 2d6 de daño de fuego cada rayo.'
  },
  {
    id: 'rayo-lunar',
    name: 'Rayo Lunar (Moonbeam)',
    level: 2,
    school: 'Evocación',
    castingTime: '1 Acción',
    range: '120 pies',
    concentration: true,
    ritual: false,
    classes: ['druida'],
    summary: 'Cilindro de luz plateada (radio 5p): Salvación de CON o 2d10 radiante (mitad si supera); puedes moverlo cada turno.'
  },
  {
    id: 'restauracion-menor',
    name: 'Restauración Menor',
    level: 2,
    school: 'Abjuración',
    castingTime: '1 Acc. Adicional',
    range: 'Toque',
    concentration: false,
    ritual: false,
    classes: ['bardo', 'clerigo', 'druida', 'explorador', 'paladin'],
    summary: 'Mejorado 2024 (Acción Adicional): Elimina 1 condición entre Cegado, Sordo, Paralizado o Envenenado.'
  },
  {
    id: 'silencio',
    name: 'Silencio',
    level: 2,
    school: 'Ilusión',
    castingTime: '1 Acción',
    range: '120 pies',
    concentration: true,
    ritual: true,
    classes: ['bardo', 'clerigo', 'explorador'],
    summary: 'Esfera de 20p donde no existe ningún sonido (impide conjuros con componente verbal; Ritual).'
  },
  {
    id: 'sugestion',
    name: 'Sugestión',
    level: 2,
    school: 'Encantamiento',
    castingTime: '1 Acción',
    range: '30 pies',
    concentration: true,
    ritual: false,
    classes: ['bardo', 'brujo', 'hechicero', 'mago'],
    summary: 'Salvación de SAB o la criatura sigue una orden razonable y no dañina durante hasta 8 horas.'
  },
  {
    id: 'telarana',
    name: 'Telaraña',
    level: 2,
    school: 'Conjuración',
    castingTime: '1 Acción',
    range: '60 pies',
    concentration: true,
    ritual: false,
    classes: ['hechicero', 'mago'],
    summary: 'Cubo de 20p de telarañas pegajosas (terreno difícil): Salvación de DES o queda Restringido.'
  },

  // ===================== NIVEL 3 =====================
  {
    id: 'acelerar',
    name: 'Acelerar (Haste)',
    level: 3,
    school: 'Transmutación',
    castingTime: '1 Acción',
    range: '30 pies',
    concentration: true,
    ritual: false,
    classes: ['hechicero', 'mago'],
    summary: 'Un aliado dobla su velocidad, gana +2 CA, ventaja en salvaciones de DES y 1 acción extra por turno (1 ataque, Correr, Destrabarse...).'
  },
  {
    id: 'aura-vitalidad',
    name: 'Aura de Vitalidad',
    level: 3,
    school: 'Abjuración',
    castingTime: '1 Acción',
    range: 'Personal (30p)',
    concentration: true,
    ritual: false,
    classes: ['clerigo', 'druida', 'paladin'],
    summary: 'Durante 1 min puedes usar tu Acción Adicional cada turno para curar 2d6 PG a un aliado a 30 pies.'
  },
  {
    id: 'bola-fuego',
    name: 'Bola de Fuego',
    level: 3,
    school: 'Evocación',
    castingTime: '1 Acción',
    range: '150 pies',
    concentration: false,
    ritual: false,
    classes: ['hechicero', 'mago'],
    summary: 'Esfera de 20p de explosión ígnea: Salvación de DES o 8d6 de daño de fuego (mitad si supera).'
  },
  {
    id: 'conjurar-animales',
    name: 'Conjurar Animales',
    level: 3,
    school: 'Conjuración',
    castingTime: '1 Acción',
    range: '60 pies',
    concentration: true,
    ritual: false,
    classes: ['druida', 'explorador'],
    summary: 'Renovado 2024: Invocas una manada espectral Grande que se mueve 30p y hace Salvación de DES o 3d10 cortante a enemigos cercanos.'
  },
  {
    id: 'contrahechizo',
    name: 'Contrahechizo',
    level: 3,
    school: 'Abjuración',
    castingTime: '1 Reacción',
    range: '60 pies',
    concentration: false,
    ritual: false,
    classes: ['brujo', 'hechicero', 'mago'],
    summary: 'Renovado 2024: El lanzador enemigo hace Salvación de CON o su conjuro se cancela (pero no pierde su espacio).'
  },
  {
    id: 'disipar-magia',
    name: 'Disipar Magia',
    level: 3,
    school: 'Abjuración',
    castingTime: '1 Acción',
    range: '120 pies',
    concentration: false,
    ritual: false,
    classes: ['bardo', 'brujo', 'clerigo', 'druida', 'hechicero', 'mago', 'paladin'],
    summary: 'Termina automáticamente conjuros de nivel 3 o inferior en un objetivo (o prueba de característica CD 10 + nivel).'
  },
  {
    id: 'espiritus-guardianes',
    name: 'Espíritus Guardianes',
    level: 3,
    school: 'Conjuración',
    castingTime: '1 Acción',
    range: 'Personal (15p)',
    concentration: true,
    ritual: false,
    classes: ['clerigo'],
    summary: 'Aura de 15p alrededor de ti: los enemigos tienen mitad de velocidad y hacen Salv. SAB o 3d8 radiante/necrótico cada turno.'
  },
  {
    id: 'llamar-relampago',
    name: 'Llamar al Relámpago',
    level: 3,
    school: 'Conjuración',
    castingTime: '1 Acción',
    range: '120 pies',
    concentration: true,
    ritual: false,
    classes: ['druida'],
    summary: 'Nube tormentosa durante 10 min: cada turno puedes hacer caer un rayo (Salvación de DES o 3d10 relámpago).'
  },
  {
    id: 'palabra-curacion-masa',
    name: 'Palabra de Curación en Masa',
    level: 3,
    school: 'Abjuración',
    castingTime: '1 Acc. Adicional',
    range: '60 pies',
    concentration: false,
    ritual: false,
    classes: ['bardo', 'clerigo'],
    summary: 'Mejorado 2024: Hasta 6 aliados a 60p recuperan 2d4 + modificador de lanzamiento PG.'
  },
  {
    id: 'patron-hipnotico',
    name: 'Patrón Hipnótico',
    level: 3,
    school: 'Ilusión',
    castingTime: '1 Acción',
    range: '120 pies',
    concentration: true,
    ritual: false,
    classes: ['bardo', 'brujo', 'hechicero', 'mago'],
    summary: 'Cubo de 30p de colores hipnóticos: Salvación de SAB o Hechizado, Incapacitado y velocidad 0 hasta recibir daño o ser sacudido.'
  },
  {
    id: 'relampago',
    name: 'Relámpago',
    level: 3,
    school: 'Evocación',
    castingTime: '1 Acción',
    range: 'Línea 100 pies',
    concentration: false,
    ritual: false,
    classes: ['hechicero', 'mago'],
    summary: 'Línea de 100p × 5p: Salvación de DES o 8d6 de daño de relámpago (mitad si supera).'
  },
  {
    id: 'revivificar',
    name: 'Revivificar',
    level: 3,
    school: 'Nigromancia',
    castingTime: '1 Acción',
    range: 'Toque',
    concentration: false,
    ritual: false,
    classes: ['clerigo', 'druida', 'explorador', 'paladin'],
    summary: 'Devuelve a la vida con 1 PG a una criatura muerta hace menos de 1 minuto (consume diamantes por 300 PO).'
  },
  {
    id: 'volar',
    name: 'Volar',
    level: 3,
    school: 'Transmutación',
    castingTime: '1 Acción',
    range: 'Toque',
    concentration: true,
    ritual: false,
    classes: ['brujo', 'hechicero', 'mago'],
    summary: 'Un aliado gana velocidad de vuelo de 60 pies durante 10 minutos (Concentración).'
  },

  // ===================== NIVEL 4 Y 5 (REFERENCIA AVANZADA) =====================
  {
    id: 'custodia-muerte',
    name: 'Custodia contra la Muerte',
    level: 4,
    school: 'Abjuración',
    castingTime: '1 Acción',
    range: 'Toque',
    concentration: false,
    ritual: false,
    classes: ['clerigo', 'paladin'],
    summary: 'Durante 8 h, la primera vez que el objetivo caería a 0 PG se queda en 1 PG en su lugar.'
  },
  {
    id: 'destierro',
    name: 'Destierro',
    level: 4,
    school: 'Abjuración',
    castingTime: '1 Acción',
    range: '60 pies',
    concentration: true,
    ritual: false,
    classes: ['brujo', 'clerigo', 'hechicero', 'mago', 'paladin'],
    summary: 'Salvación de CAR o la criatura desaparece temporalmente en otro plano durante 1 min (Concentración).'
  },
  {
    id: 'muro-fuego',
    name: 'Muro de Fuego',
    level: 4,
    school: 'Evocación',
    castingTime: '1 Acción',
    range: '120 pies',
    concentration: true,
    ritual: false,
    classes: ['druida', 'hechicero', 'mago'],
    summary: 'Crea una muralla o anillo de llamas (Salvación de DES o 5d8 fuego).'
  },
  {
    id: 'polimorfar',
    name: 'Polimorfar',
    level: 4,
    school: 'Transmutación',
    castingTime: '1 Acción',
    range: '60 pies',
    concentration: true,
    ritual: false,
    classes: ['bardo', 'druida', 'hechicero', 'mago'],
    summary: 'Transforma a una criatura en una bestia (Salvación de SAB si no es voluntaria) durante 1 hora.'
  },
  {
    id: 'puerta-dimensional',
    name: 'Puerta Dimensional',
    level: 4,
    school: 'Conjuración',
    castingTime: '1 Acción',
    range: '500 pies',
    concentration: false,
    ritual: false,
    classes: ['bardo', 'brujo', 'hechicero', 'mago'],
    summary: 'Te teletransportas hasta 500 pies junto con un aliado voluntario.'
  },
  {
    id: 'cono-frio',
    name: 'Cono de Frío',
    level: 5,
    school: 'Evocación',
    castingTime: '1 Acción',
    range: 'Cono 60 pies',
    concentration: false,
    ritual: false,
    classes: ['druida', 'hechicero', 'mago'],
    summary: 'Cono helado de 60p: Salvación de CON o 8d8 de daño de frío (mitad si supera).'
  },
  {
    id: 'curar-heridas-masa',
    name: 'Curar Heridas en Masa',
    level: 5,
    school: 'Abjuración',
    castingTime: '1 Acción',
    range: '60 pies',
    concentration: false,
    ritual: false,
    classes: ['bardo', 'clerigo', 'druida'],
    summary: 'Mejorado 2024: Hasta 6 aliados recuperan 5d8 + modificador de lanzamiento PG.'
  }
];

/**
 * Duración oficial (D&D 2024) en texto legible y en rondas de combate (1 ronda = 6 segundos).
 * 0 = Instantáneo.
 */
const SPELL_DURATIONS_2024 = {
  // Trucos con duración
  'garrote-magico': ['1 minuto', 10],
  'guia': ['1 minuto', 10],
  'ilusion-menor': ['1 minuto', 10],
  'luz': ['1 hora', 600],
  'mano-mago': ['1 minuto', 10],
  'prestidigitacion': ['1 hora', 600],
  'producir-llama': ['10 minutos', 100],
  'taumaturgia': ['1 minuto', 10],
  'destello-estelar': ['1 ronda', 1],
  'rayo-escarcha': ['1 ronda', 1],
  'burla-danina': ['1 ronda', 1],

  // Nivel 1
  'armadura-agathys': ['1 hora', 600],
  'armadura-mago': ['8 horas', 4800],
  'bendicion': ['1 minuto', 10],
  'buenas-bayas': ['24 horas', 14400],
  'caida-pluma': ['1 minuto', 10],
  'detectar-magia': ['10 minutos', 100],
  'disfrazarse': ['1 hora', 600],
  'dormir': ['1 minuto', 10],
  'encontrar-familiar': ['Permanente', 0],
  'enmaranar': ['1 minuto', 10],
  'entender-idiomas': ['1 hora', 600],
  'escudo': ['1 ronda', 1],
  'escudo-fe': ['10 minutos', 100],
  'fuego-feerico': ['1 minuto', 10],
  'hablar-animales': ['10 minutos', 100],
  'hechizar-persona': ['1 hora', 600],
  'heroismo': ['1 minuto', 10],
  'maleficio': ['1 hora', 600],
  'marca-cazador': ['1 hora', 600],
  'risa-horrible': ['1 minuto', 10],
  'saeta-guia': ['1 ronda', 1],
  'santuario': ['1 minuto', 10],

  // Nivel 2
  'arma-espiritual': ['1 minuto', 10],
  'ayuda': ['8 horas', 4800],
  'calentar-metal': ['1 minuto', 10],
  'crecimiento-espinas': ['10 minutos', 100],
  'detectar-pensamientos': ['1 minuto', 10],
  'imagen-multiple': ['1 minuto', 10],
  'inmovilizar-persona': ['1 minuto', 10],
  'invisibilidad': ['1 hora', 600],
  'pasar-sin-rastro': ['1 hora', 600],
  'rayo-lunar': ['1 minuto', 10],
  'silencio': ['10 minutos', 100],
  'sugestion': ['8 horas', 4800],
  'telarana': ['1 hora', 600],

  // Nivel 3
  'acelerar': ['1 minuto', 10],
  'aura-vitalidad': ['1 minuto', 10],
  'conjurar-animales': ['10 minutos', 100],
  'espiritus-guardianes': ['10 minutos', 100],
  'llamar-relampago': ['10 minutos', 100],
  'patron-hipnotico': ['1 minuto', 10],
  'volar': ['10 minutos', 100],

  // Nivel 4 y 5
  'custodia-muerte': ['8 horas', 4800],
  'destierro': ['1 minuto', 10],
  'muro-fuego': ['1 minuto', 10],
  'polimorfar': ['1 hora', 600]
};

SPELLS_2024.forEach(sp => {
  const dur = SPELL_DURATIONS_2024[sp.id];
  sp.duration = dur ? dur[0] : 'Instantáneo';
  sp.durationRounds = dur ? dur[1] : 0;
});

export const SPELL_MAP = Object.fromEntries(SPELLS_2024.map(s => [s.id, s]));

/**
 * Límites recomendados D&D 2024 de Trucos y Conjuros Preparados por clase y nivel.
 */
export function getRecommendedSpellLimits(classId, level) {
  const lv = Math.max(1, Math.min(20, Number(level) || 1));

  // Tablas oficiales orientativas del PHB 2024 (nv. 1..20)
  const fullPrepared = [0, 4, 5, 6, 7, 9, 10, 11, 12, 14, 15, 15, 15, 16, 16, 16, 18, 19, 20, 21, 22];
  const halfPrepared = [0, 2, 3, 4, 5, 6, 6, 7, 7, 9, 9, 10, 10, 11, 11, 12, 12, 14, 14, 15, 15];
  const warlockPrepared = [0, 2, 3, 4, 5, 6, 7, 8, 9, 10, 10, 11, 11, 12, 12, 13, 13, 14, 14, 15, 15];
  const sorcPrepared = [0, 2, 4, 6, 7, 9, 10, 11, 12, 14, 15, 16, 16, 17, 17, 18, 18, 19, 20, 21, 22];

  const cantripsByClass = {
    bardo: lv < 4 ? 2 : lv < 10 ? 3 : 4,
    brujo: lv < 4 ? 2 : lv < 10 ? 3 : 4,
    clerigo: lv < 4 ? 3 : lv < 10 ? 4 : 5,
    druida: lv < 4 ? 2 : lv < 10 ? 3 : 4,
    explorador: 0,
    hechicero: lv < 4 ? 4 : lv < 10 ? 5 : 6,
    mago: lv < 4 ? 3 : lv < 10 ? 4 : 5,
    paladin: 0
  };

  if (['mago', 'clerigo', 'druida', 'bardo'].includes(classId)) {
    return { cantrips: cantripsByClass[classId], prepared: fullPrepared[lv] };
  }
  if (classId === 'hechicero') {
    return { cantrips: cantripsByClass.hechicero, prepared: sorcPrepared[lv] };
  }
  if (classId === 'brujo') {
    return { cantrips: cantripsByClass.brujo, prepared: warlockPrepared[lv] };
  }
  if (['paladin', 'explorador'].includes(classId)) {
    return { cantrips: 0, prepared: halfPrepared[lv] };
  }
  return { cantrips: 0, prepared: 0 };
}

/**
 * Conjuros iniciales sugeridos para crear personajes rápido en el generador 2024.
 */
export const STARTER_SPELLS_BY_CLASS = {
  bardo: { cantrips: ['burla-danina', 'mano-mago'], prepared: ['palabra-curacion', 'fuego-feerico', 'susurros-disonantes', 'hechizar-persona'] },
  brujo: { cantrips: ['descarga-sobrenatural', 'mano-mago'], prepared: ['maleficio', 'armadura-agathys'] },
  clerigo: { cantrips: ['llama-sagrada', 'guia', 'luz'], prepared: ['curar-heridas', 'palabra-curacion', 'bendicion', 'saeta-guia'] },
  druida: { cantrips: ['producir-llama', 'guia'], prepared: ['curar-heridas', 'enmaranar', 'buenas-bayas', 'hablar-animales'] },
  explorador: { cantrips: [], prepared: ['marca-cazador', 'curar-heridas'] },
  hechicero: { cantrips: ['descarga-fuego', 'rayo-escarcha', 'luz', 'prestidigitacion'], prepared: ['escudo', 'proyectil-magico'] },
  mago: { cantrips: ['descarga-fuego', 'rayo-escarcha', 'mano-mago'], prepared: ['armadura-mago', 'escudo', 'proyectil-magico', 'detectar-magia'] },
  paladin: { cantrips: [], prepared: ['castigo-divino', 'bendicion'] }
};
