---
name: pixel-night-criatura
description: "Trigger: crear, incorporar o adaptar cualquier criatura, compañero, personaje, rival o NPC de Pixel Night, incluso si el pedido solo menciona una idea o un evento. Coordina arte, poses, conducta, tres capacidades, progresión y pruebas."
---

# De la idea al encuentro jugable

Antes del piloto lee [aceptación](../pixel-night-aceptacion/SKILL.md) y [movimiento](../pixel-night-motion/SKILL.md). Para todo compañero nuevo sigue el registro de [GDD](../../../docs/GDD_CRIATURAS.md).

Aplica desde AGENTS.md junto a pixel-night-estilo, guardianes-pixel-art y guardianes-gameplay. La instrucción expresa del usuario prevalece. Si solo solicita boceto, explicación o un ajuste puntual, respeta ese alcance. Para una creación completa ejecuta todos los pasos. No exijas al solicitante un formulario.

Para poderes, patrones y capacidades de entorno aplica [pixel-night-abilities](../pixel-night-abilities/SKILL.md). Usa la matriz de combate para los compañeros registrados y pruebas del controlador correspondiente para NPC o enemigos. Comprueba también el gesto corporal, que la matriz no evalúa.

## 1. Interpretar y situar

- Extrae concepto, emoción, papel, condición del evento y resultado esperado. Completa de manera autónoma los detalles compatibles con la historia. Registra decisiones inferidas. No conviertas una propuesta en referencia aprobada.
- Si se indica un evento, localiza el punto de entrada real y su condición en la aventura. Integra ahí la aparición, interacción, resolución y salida. Si es un evento nuevo, implementa un disparador alcanzable, no una pantalla desconectada. No reemplaces encuentros existentes por accidente.
- Si hay evento o lugar definido, aplica [eventos](../pixel-night-eventos/SKILL.md). Una ubicación mencionada que aún no existe se construye con su acceso y salida, salvo límite explícito del encargo.
- Sin ubicación ni evento definidos usa un encuentro reproducible aislado con los mismos sistemas de movimiento y habilidades. Prueba las tres capacidades y la interacción sin modificar el progreso principal. Declara pendiente la ubicación definitiva. Una vista con botones que solo cambia poses no basta.
- Asigna ID estable, función, ancla, tamaño, material, superficie, orientación, reacción al jugador, condición de retirada, persistencia y reaparición. Consulta docs/ESTADOS_DEL_MUNDO.md. Evita duplicar un actor rescatado en el mapa y el grupo.

## 2. Arte y repertorio

Abre los referentes y compara el maestro según docs/ARTE.md. Corrige discrepancias antes de animar. Conserva fuente, tiras transparentes, icono o retrato para la interfaz, anclas y manifiesto. Usa docs/MOVIMIENTO_Y_ENTORNO.md y el contrato específico de anatomía. No copies la marcha humana en un vuelo o una serpiente.

| Familia de poses | Entrega funcional |
|---|---|
| Presencia | Aparición, reposo vivo, atención y gesto emocional característico |
| Desplazamiento | Arranque, ciclo, detención y cambio de sentido. Si es inmóvil, anclaje y reacción localizada |
| Entorno | Aproximación o detección, interacción propia, cambio visible del entorno y recuperación |
| Tres capacidades | Para cada una, anticipación, ejecución, contacto o resolución y vuelta al reposo, con gesto y efecto distinguibles |
| Respuesta | Reacción a impacto, defensa o evasión pertinente, éxito, agotamiento o derrota y salida |
| Evento | Poses de las ramas reales, como cautiverio, liberación, rechazo, vínculo y reunión |

Completa todas las filas pertinentes. Documenta exclusiones físicas o narrativas. No impongas una cantidad universal de cuadros. Se pueden reutilizar transiciones naturales. No cuentes tres recolores como habilidades distintas. Valida tres vueltas, unión final, ambos sentidos, apoyos, pausa, movimiento reducido y silueta a escala real.

## 3. Tres capacidades reales por alta

Diseña exactamente tres capacidades con funciones complementarias y resultados observables. Para cada una registra nombre, uso, objetivo, alcance, requisito, coste o recarga, resultado cuantificado o cambio de estado, señal visual, contacto, cancelación y desbloqueo. Evita tres intensidades de la misma acción.

- Compañero jugable: tres habilidades en web/skills.mjs, entradas correspondientes en SKILLS y MOVES, una equipada según el sistema vigente. Define cómo se aprende cada una y comprueba que las tres sean alcanzables. No confundas el máximo de tres integrantes con las habilidades por integrante.
- Rival: tres acciones o patrones reales con intención, anticipación, contramedida y recuperación. Si luego se recluta, también requiere su repertorio de compañero.
- NPC no combatiente: tres capacidades útiles coherentes con su función, por ejemplo revelar un camino, reparar un mecanismo y guiar al jugador. Implementa consecuencias, sin forzar un menú de combate.
- Si amplías un personaje ya existente conserva acciones aprobadas, progresión y compatibilidad. No alteres la marcha de Brasa.

## 4. Implementar y probar

1. Revisa registro, grupo, niveles y guardado en web/adventure.mjs y web/quests.mjs. Verifica listas cerradas, validadores de ID y equipamiento, estados iniciales y carga de partidas anteriores. El guardado almacena datos y no código.
2. Conecta imágenes y poses en web/world.mjs, desplazamiento en web/motion.mjs y respuesta del entorno en web/habitat.mjs o web/scenery.mjs según el caso. Integra mecánicas en web/tactics.mjs y efectos en web/effects.mjs. La animación no aplica daño ni recompensa por sí misma.
3. Comprueba colección, retrato, textos, selección y límites en web/watch.mjs y web/loadout.mjs. Valida la composición a 410 × 502. Mantén recursos locales sin dependencia de IA en tiempo de juego.
4. Ejecuta node --test test/companion-contract.test.mjs y la suite completa. La prueba común solo cubre compañeros registrados. Añade pruebas específicas para entrada al evento, tres resultados, acciones inválidas, pausa, reintento, interrupción, salida, reentrada y carga. En rivales y NPC usa sus controladores reales. Verifica que repetir el evento no duplique recompensa.
5. Entrega una comparación visual, hoja de poses, GIF de locomoción, evidencia de las tres capacidades en acción y secuencia del encuentro con su consecuencia. Para altas jugables conserva también los tres clips por separado según la GDD. Explica cómo reproducirlo y qué no se probó. No llames integrado a un prototipo aislado ni aprobado a un candidato.

## Ejemplo de interpretación

«Una criatura que aparezca al encender el brasero». Vincula la entrada a la transición de apagado a encendido. Si una partida previa ya tiene el brasero activo, define una ruta alternativa de primer encuentro. Diferencia evento visto de criatura reclutada. Prueba salir antes de resolver y regresar después de guardar. Ejemplo de capacidades: interrumpir un ataque anunciado, crear una barrera para el siguiente impacto y disipar una trampa del camino. Si se ofrecen en combate las tres requieren una aplicación válida en combate. Es un ejemplo, no un evento instalado.
