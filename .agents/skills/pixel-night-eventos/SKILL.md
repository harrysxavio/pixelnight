---
name: pixel-night-eventos
description: "Trigger: crear o integrar una zona, descubrimiento, encuentro, acceso, misión o recompensa, incluso si el lugar mencionado aún no existe en Pixel Night."
---

# De un lugar mencionado a un encuentro alcanzable

Aplica a creación de contenido. Una pregunta sobre un ejemplo, un boceto o una prueba aislada no autoriza por sí sola añadir una nueva zona. Respeta los límites explícitos del encargo. Reutiliza la aventura, su almacenamiento y el diario.

## Decidir el alcance antes de producir

| Petición | Resolución predeterminada |
|---|---|
| Lugar existente | Reutiliza ID, acceso y arte. Comprueba requisitos y ocupantes. |
| Lugar o evento definido pero inexistente | Implementa en la misma entrega la parte del mundo que falta, con entrada desde una zona accesible, escenario jugable, evento, consecuencia y regreso. No esperes otra tarea ni entregues solo una vista aislada. |
| Evento definido sin lugar concreto | Reutiliza una ubicación coherente y accesible. Agrega un espacio nuevo solo si resulta necesario para la acción. Explica la elección. |
| Ni ubicación ni evento definidos, o el usuario deja la ubicación para después | Prueba el contenido completo en un encuentro aislado. No elijas una ubicación definitiva. |
| Solo concepto, solo arte, no modificar mapa u otra limitación | Mantén el alcance pedido. Si una dependencia queda fuera, entrega la parte posible e identifica qué impide integrarla. |

Busca primero equivalencias por función y nombre. Conserva las siete zonas base y su recorrido. Si se requiere un nuevo destino, prefiere un desvío opcional y reversible salvo que se solicite progreso obligatorio. No inventes una campaña, un jefe o combates adicionales para cubrir un único evento.

## Acceso y misión

1. Define el origen, una pista perceptible, el requisito, la acción de entrada, el destino y el punto de regreso. Evita que salir reactive inmediatamente la entrada. Conserva el camino original y permite declinar o volver más tarde.
2. Una aparición inmediata puede ser un evento local. Crea una misión secundaria en el diario cuando el jugador deba descubrir o desbloquear un acceso, seguir varios objetivos, regresar más tarde o cuando se solicite. Incluye condición de inicio, objetivo actual, motivo de bloqueo, resultado y cierre. Permite descubrir el destino antes de leer la pista si el diseño lo permite.
3. Distingue descubrir, entrar, resolver y reclutar. Define qué ocurre al equivocarse, retirarse o llegar con equipo lleno. No elimines un compañero para hacer sitio. Otorga consecuencias una sola vez y conserva una vía de reintento si falta un requisito.

## Integración y prueba

- Inspecciona web/crossings.mjs, web/quests.mjs y web/adventure.mjs. Revisa identificadores de zona, límites, acciones, objetivos y validación de guardados. No supongas que todo nuevo lugar pertenece al modelo de pasillo con combate. Un encuentro pacífico no necesita inventar vida enemiga.
- Integra fondo, capas, suelo, anclas, entradas, ambiente y ocupantes en web/world.mjs. Comprueba que el cargador incluya los recursos y evita heredar por omisión los objetos de otra zona. Aplica docs/ARTE.md y docs/ESTADOS_DEL_MUNDO.md. Usa [UX/UI](../pixel-night-ux-ui/SKILL.md) para pista, acceso, diario y salida.
- Revisa puntos de control antiguos y nuevos. Si el disparador ya ocurrió en una partida anterior, ofrece una ruta de recuperación al volver al origen. No reinicies ni cambies la clave de guardado por comodidad. Prevé reentrada tras guardar dentro del lugar.
- Prueba desde controles reales y con almacenamiento aislado. Cubre recorrido previo intacto, acceso bloqueado y permitido, retirada, reentrada, éxito, doble acción, recarga y regreso. Si existe un compañero nuevo, ejecuta el contrato de criatura completa. Una prueba que inyecta la zona directamente no acredita acceso.
- Entrega ruta exacta desde un lugar conocido, prueba del evento y consecuencia, imágenes de entrada/interior/regreso y límites de verificación.

## Ejemplo ilustrativo, no contenido existente

«Un dragón al descubrir una cueva congelada». Si falta la cueva, una opción es iniciar un desvío desde las Ruinas de la Cascada. Una huella de escarcha revela una grieta. Investigar abre el objetivo opcional «Sigue las huellas». Entrar carga la cueva y activa el encuentro. Salir devuelve al sendero de las ruinas fuera del disparador. Al resolver, cierra el objetivo, guarda el resultado y evita duplicar al dragón. Ninguna decisión de este ejemplo fija el canon.

Si la resolución depende de un aliado, aplica [cooperación](../pixel-night-cooperacion/SKILL.md) antes de diseñar la recompensa.
