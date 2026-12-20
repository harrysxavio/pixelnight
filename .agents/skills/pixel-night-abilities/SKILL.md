---
name: pixel-night-abilities
description: "Trigger: crear o cambiar habilidades, poderes, técnicas, hechizos, patrones rivales, habilidades de entorno, desbloqueos, balance, señales o efectos de Pixel Night. Aplica también al crear un personaje aunque no se mencionen poderes."
---

# Diseñar habilidades de Pixel Night

Trabaja desde la raíz. Lee la petición, AGENTS.md y las filas pertinentes de docs/GAMEDEV_SKILLS_AND_AGENTS.md. Si el cambio es visual, aplica pixel-night-estilo. Para un personaje completo, coordina con pixel-night-criatura. No vuelvas a ejecutar una guía ya aplicada. Un ajuste de una técnica no obliga a reconstruir el resto.

## 1. Definir la decisión del jugador

Describe qué percibe, por qué le conviene actuar ahora, qué sacrifica y cómo comprueba el resultado. Define una limitación que haga útil otra opción. En un alta completa diseña tres capacidades complementarias. Para compañeros, una equipada por combate. Para un enemigo, tres patrones con aviso y respuesta aprendibles. Para un NPC sin combate, tres consecuencias útiles en el mundo. No añadas combate por defecto a un objeto.

Registra una fila por capacidad en el documento del personaje. Usa esta ficha compacta y completa lo que falte sin exigir vocabulario técnico al usuario.

| Campo | Decisión comprobable |
|---|---|
| Identidad | ID estable, nombre breve, dueño, acción, rango de desbloqueo y condición alcanzable |
| Uso | Fase, objetivo permitido, posición o alcance, requisito, coste y recarga individual en turnos |
| Regla | Estado anterior, cambio esperado, tope, afinidad, prioridad y respuesta ante uso inválido |
| Tiempo | Inicio, preparación, señal decisiva, instante lógico, contacto visible, duración, recuperación y cancelación |
| Arte | Gesto, origen anatómico, trayectoria, material afectado, respuesta del blanco y modo reducido |
| Entorno | Superficies válidas, persistencia, repetición, salida y limpieza. Si no aplica, explica por qué |
| Prueba | Situación de éxito, rechazo, límite, control sin habilidad y evidencia en el juego |

## 2. Verificar el motor antes de diseñar

- web/skills.mjs contiene SKILLS para texto y MOVES para reglas. Conserva el orden de las ranuras guardadas. Comprueba que el texto explique la acción real, incluso si hay bonificaciones contextuales.
- web/tactics.mjs usa createRounds en el reloj. Elegir y volver no consume turno. Tras una técnica cada aliado espera uno o dos turnos según cooldown. Probar doble toque, victoria antes de réplica y derrota. El modo temporizado createBattle es heredado.
- web/adventure.mjs y web/quests.mjs gobiernan progreso y guardado. web/loadout.mjs y web/watch.mjs exponen preparación y uso. Comprueba que cada opción desbloqueada se pueda seleccionar y ejecutar desde el control real. No basta inyectar un ID.
- web/world.mjs elige poses y anclas. web/trio.mjs contiene gestos del trío y web/effects.mjs dibuja el efecto por ID y ranura. Comprueba también web/scenery.mjs y web/habitat.mjs si la habilidad cambia el mundo.

## 3. Coreografía y legibilidad

Dibuja una preparación, ejecución, propagación cuando corresponda, contacto y recuperación. Se pueden compartir cuadros de reposo. Diferencia el gesto decisivo y la silueta de la trayectoria entre poderes. Haz una comparación sin color. Un destello diferente con el mismo movimiento no acredita tres actuaciones. Si el cuerpo no se mueve por diseño, identifica otra señal expresiva propia.

El origen sigue la garra, boca, ala o mecanismo correcto al girar. Distingue daño, bloqueo, curación, resistencia e interrupción por forma y respuesta además de color. El aviso del enemigo debe seguir visible. Una onda terrestre respeta el plano del suelo. Una barrera se centra en quien recibe protección. Evita que chispas o halos oculten ojos, terreno, texto o HUD. Con movimiento reducido mantén la información sin sacudidas o parpadeo intenso.

Distingue autorización, aplicación lógica y contacto visual. Actualmente hay técnicas que aplican cambios al aceptar la acción y posturas que se resuelven después. Si el resultado es inmediato, presenta una señal inmediata y usa la trayectoria como continuación. Si debe esperar al contacto, programa un único evento en el motor y define cancelación antes y después del impacto. Nunca cobres dos veces. No cambies tiempos aprobados para ajustar un GIF. Prueba acción rápida posterior, interrupción, victoria, retirada, cambio de zona y pausa durante la emisión. Libera efectos y objetivos caducados.

Audio y vibración son opcionales según dispositivo y preferencias. Si existen, emite una señal por evento, respeta silencio y desactivación, evita repeticiones por cuadro y conserva una alternativa visual. No inventes soporte físico.

## 4. Balance mediante comparación

Compara rival, vida, turno y resultado. Comprueba daño, curación, respuesta evitada, recarga individual y demora acumulada. En la web la espera del usuario no altera la batalla.

En Ruinas, Latido causa 1 y acumula 0,45 de demora. Al alcanzar 1 se evita una réplica. Eco interrumpe y Sismo causa 3. Solo la defensa explícita contra un golpe fuerte devuelve 1. Reflejo devuelve 2.

## 5. Evidencia antes de cerrar

Ejecuta desde la raíz:

```sh
# Comprueba registro, acciones y efecto frente a un control.
node --test test/creature-release.test.mjs test/rounds.test.mjs test/companion-contract.test.mjs test/ability-matrix.test.mjs test/tactics.test.mjs
# Confirma renderizado, regresiones e integración.
node --test test/*.test.mjs
```

Añade pruebas específicas para las nuevas condiciones. Las pruebas comunes no cubren por sí solas poses, todos los desbloqueos ni NPC. Para cambios visuales entrega un clip comparativo de las tres acciones del alta o de las afectadas en una corrección. Muestra al emisor y al blanco antes, durante y después, a escala de juego. Registra resultado mecánico y visual de forma independiente. Si falta una captura, un dispositivo o una validación, indica SIN VERIFICAR. Nunca apruebes un diseño por recuento de pruebas.
