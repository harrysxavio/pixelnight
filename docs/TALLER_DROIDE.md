# Un latido de cobre · implementación y aceptación

Brasa es el avatar del protagonista Nixon. El héroe y su marcha se conservan. La ubicación elegida es el Taller del Puente Viejo, un desvío opcional del Bosque de los Hongos.

**Estado:** integrado en `main`; Bito es una propuesta nueva del proyecto, pendiente de aprobación artística del propietario. El funcionamiento, acceso, animación y guardado se validan con pruebas automatizadas y capturas del renderer real del juego; no se declara prueba en navegador ni en el Waveshare físico.

## Recorrido

- Tras liberar a Brizna (`groveDone`), un cable entre los hongos pulsa hasta una puerta de cobre. El diario muestra «Un latido de cobre» incluso antes de descubrirla, por lo que también aparece para partidas antiguas.
- La entrada lateral está en `grove` cerca de x=78, antes de la salida a la calzada en x=90. «Entrar al taller» solo aparece tras liberar a Brizna. El jugador debe pulsarla; regresar al bosque en x=78 no reingresa automáticamente.
- El interior usa su propia placa 410×502, banco, bobina, lámpara, núcleo apagado y salida por ambos extremos. Inspeccionar el banco ofrece «¿Dejás que Velaria cargue el núcleo?» con «Reparar con Velaria» y «Ahora no». Posponer conserva la pista y permite volver.
- La capacidad de campo es `energia`, «Pulso lunar» de Velaria, disponible desde su rescate (`rescued`) incluso en reserva. No sustituye sus tres técnicas y no consume turno ni recarga de combate. Sin proveedor, la oferta explica cómo obtenerla y permite salir. La oferta vuelve a validar su disponibilidad al aceptar.
- Al aceptar, sin otro menú, Velaria se acerca, carga la bobina y la luz recorre el cable. Brasa ajusta el núcleo. El visor despierta, las patas buscan apoyo y el droide se incorpora y saluda. El banco queda vacío y la lámpara encendida. Al volver, conservar el cambio y retirar la acción.
- Guardar una sola vez el vínculo y la disponibilidad en colección. Si hay hueco Bito entra al grupo; con tres activos queda en reserva. Nunca reemplaza a otro. La colección explica cómo dejar un espacio y sumarlo.

## Arte y juego

Se creó una identidad y un ID nuevos; la silueta original de Nimbo quedó descartada. Bito (`bito`) es un autómata compacto de taller: coraza azul índigo redondeada, placa asimétrica, remaches cobrizos, ojo menta, antena ámbar y llave articulada. La anatomía es bípeda y el ciclo de marcha alterna el contacto de cada bota. El atlas muestra apagado, despertar, atención, saludo, tres apoyos de marcha y contacto con la bobina. Ver la tira en `web/assets/bito.png` y el ciclo en `web/assets/bito-walk.png`.

Los maestros ilustrados quedan en `art-source/characters/bito-master.webp`, `art-source/characters/bito-poses-master.webp` y `art-source/scenes/workshop-master.webp`, convertidos en WebP de alta calidad para conservar el detalle dentro del límite de archivos del repositorio. El export determinista es `tools/animation/build-bito.sh`. La placa del taller se comprime al encuadre del lienzo (410×502); el banco y el cable interactivo se dibujan como capas del mundo, no se hornean en la placa.

 Bito tiene tres técnicas reales: Golpe de llave (3 de daño), Placa plegable (anula el próximo golpe) y Carga de retorno (refleja 2 de daño). La cobertura y el reflejo son estados del combate; no son solo efectos dibujados. Se equipan en la preparación normal y comparten la recarga del grupo.

## Integración y aceptación

- Revisar web/adventure.mjs (PARTY, equipamiento, acciones, límites, guardado y restauración), web/quests.mjs (diario y progreso), web/skills.mjs y consumidores de IDs, efectos, atlas, controles y render. Dar al taller límites y fondo propios. Conservar carga offline y partidas anteriores sin el indicador nuevo. Rechazar equipo con droide sin vínculo.
- Automatizar los casos de [cooperación](../.agents/skills/pixel-night-cooperacion/SKILL.md). Probar además guardado dentro del taller, rechazo y retorno, banco tras recargar, equipo lleno y combate posterior. Confirmar que siguen accesibles el eco de Brizna, la calzada y el santuario.
- Entregar GIF o vídeo del trayecto, pulso y despertar, seguimiento y tres habilidades; captura de colección tras recargar; y resultados PASS, FAIL o NOT_VERIFIED. Una galería aislada no acredita integración.

## Registro de implementación

- **Acceso y persistencia:** `web/adventure.mjs`, `web/quests.mjs` y `web/crossings.mjs`. El checkpoint conserva el ID estable, no duplica al compañero y sigue leyendo campos de progreso opcionales que falten en guardados v1.
- **Cooperación:** `web/cooperation.mjs` define capacidad, proveedor y prioridad de equipo/reserva. La misma consulta alimenta la oferta y se repite al confirmar.
- **Arte y animación:** `web/world.mjs`, `web/scenery.mjs`, `web/assets/bito.png`, `web/assets/bito-walk.png` y `web/assets/workshop.png`. La rutina reducida mantiene el cambio de estado sin depender de partículas.
- **Combate y colección:** `web/skills.mjs`, `web/effects.mjs`, `web/watch.mjs` y `web/loadout.mjs` conectan el repertorio a la matriz y controles existentes.
- **Pruebas:** se agregan casos de llegada desde el bosque, proveedor activo/en reserva, consentimiento, cancelación, doble activación, equipo lleno, regreso, recarga y uso de las tres técnicas. La suite completa también protege el capítulo y la cueva de hielo.
- **Evidencia visual:** `docs/evidence/workshop/` se genera llamando el motor de aventura y el renderer del juego con los assets de producción; no es una maqueta separada. La evidencia automatizada no reemplaza una revisión manual del color y la lectura en el dispositivo.

### Marcha vigente
Usar tools/animation/bito-step.cjs con sharp. Exporta 16 celdas desde la postura atenta, con pistones, flexión y pies alternos. La zancada completa mide 32 píxeles antes del aumento visual. El movimiento se mide contra el suelo, nunca por reloj. Verificar suelas al cambiar de reposo a marcha, límites de pantalla, giro y una sola instancia durante reparación y regreso. El antiguo ciclo de cuatro poses queda retirado.
