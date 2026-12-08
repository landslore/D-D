# Crónicas de Mesa — D&D 5e (Reglas 2024)

Aplicación web estática pensada para **GitHub Pages** que sirve de apoyo en la mesa para partidas familiares de *Dungeons & Dragons 5ª Edición (2024)* jugando con figuras, papel y dados físicos.

## Qué incluye

- **Múltiples partidas / campañas**: crea, edita, duplica y alterna entre distintas campañas independientes.
- **Mesa de juego y seguimiento del grupo**: puntos de golpe (PG y temporales), CA, iniciativa, velocidad, percepción pasiva, Inspiración Heroica (2024), espacios de conjuro, recursos de clase, condiciones (incluyendo Cansancio 2024) y descansos cortos/largos.
- **Hoja completa de personaje editable**: características, tiradas de salvación, 18 habilidades con competencia y pericia, ataques con **Maestrías de Armas (2024)**, conjuros, dotes de origen, equipo, monedas, subida de nivel y notas.
- **Generador de personajes D&D 2024 paso a paso**: 12 clases, 16 trasfondos 2024 (con bonos de característica y Dote de Origen), 10 especies, Matriz Estándar, Compra de Puntos o introducción directa de tiradas hechas con dados en la mesa.
- **Rastreador de combate e iniciativa**: carga el grupo con un clic, añade enemigos en bloque, anota la iniciativa tirada en mesa, controla rondas/turnos y sincroniza el daño automáticamente con la ficha de cada héroe.
- **Diario de sesiones, misiones y cuaderno de PNJs/lugares**.
- **Referencia rápida D&D 2024**: acciones, maestrías de armas, condiciones y novedades clave.
- **Modo Pergamino (claro)** y **Modo Luz de Vela (oscuro cálido)**.

## Persistencia y consolidación entre sesiones

1. **Durante la partida**: cada cambio se guarda automáticamente en `localStorage` del navegador. Si pulsas `F5` o se cierra el navegador por accidente, no se pierde nada.
2. **Al terminar la sesión**: pulsa **Exportar / Importar JSON** en la cabecera y descarga el archivo `.json` (o cópialo al portapapeles).
3. **Consolidación en el repositorio**: sustituye el contenido de [`data/state.json`](data/state.json) con ese JSON y haz commit/push a `main`.
4. **Siguiente sesión (incluso en otro navegador o tablet)**: al abrir la web en GitHub Pages, detecta automáticamente la nueva versión en `data/state.json` y carga la partida actualizada (sin sobrescribir nunca cambios locales pendientes sin preguntar primero).