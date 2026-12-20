---
name: pixel-night-motion
description: Movimiento, cámara, colisiones, apoyos y velocidad de personajes en Pixel Night.
---

# Movimiento, cámara, colisiones, apoyos y velocidad de personajes en Pixel Night.

1. Localiza el cambio de posición en web/adventure.mjs y la transformación a pantalla en web/world.mjs. Anota tiempo en segundos, distancia en mundo, posición en pantalla y desplazamiento de la superficie. Identifica antes el tipo de locomoción.
2. Separa física e imagen. Resuelve límites y obstáculos antes de medir distancia. Un personaje bloqueado no suma recorrido. Para acciones rápidas comprueba el cruce del límite entre posición anterior y actual, incluso con tiempo variable.
3. Brasa usa trackFootfall y player + pan. En el centro, 4 − 2,15 + 0,43 = 2,28 píxeles por unidad. En el borde son 4. No reutilices el ciclo genérico de motion.mjs para este héroe. Conserva 48 muestras, 48 px, giro por espejo y pivote (40,80).
4. Al cambiar vestuario compara las posiciones de cadera, rodilla, tobillo y contacto en las dos versiones. Para inspeccionar deriva suma x local del punto de apoyo con el signo de orientación, x del actor y pan. Divide la medición entre talón y punta. Investiga saltos mayores a un píxel con el mismo contacto. No deduzcas estabilidad a partir de la altura.
5. Revisa arranque, parada, inversión, cámara fija y móvil, pausa, cambio de sala y movimiento reducido. Registra qué observaste y qué falta. Para otros cuerpos aplica su propia guía de anatomía.
Para compañeros revisa [GDD](../../../docs/GDD_CRIATURAS.md). Ejecuta node tools/animation/inspect-walk.mjs web/assets/ID-walk.png 79 desde la raíz para apoyo continuo en la fila 79. Cambia la fila si corresponde y omítela en vuelo o salto. Verifica además manualmente la posición del pie contra el suelo en el motor.
