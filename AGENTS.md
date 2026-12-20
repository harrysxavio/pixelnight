# Pixel Night · Guardianes del Umbral

**Integration policy: changes stay on `main`.**

Trabaja en harrysxavio/pixelnight, rama `main`. Verifica el estado y conserva cambios ajenos. Objetivo: aventura nocturna continua de Nixon, con prólogo, siete zonas, rescates y combate por turnos. Simulador web offline tras cargar, destino Waveshare AMOLED 410 × 502. Mantén separado Don Server Studio. El brief de una sola escena es histórico.

## Elegir el camino más corto

Lee [arranque](docs/START_HERE.md). Usa solo las filas pertinentes del [índice](docs/GAMEDEV_SKILLS_AND_AGENTS.md). Si no hay descubrimiento automático, abre los SKILL.md enlazados. Lee cada guía una vez. Respeta el alcance explícito. Completa detalles menores con el canon sin exigir un prompt especial.

- **Cualquier cambio visual** empieza por [estilo](.agents/skills/pixel-night-estilo/SKILL.md), [canon](docs/Canon.png) y [arte](docs/ARTE.md). Compara la muestra a 1× antes de animar. Conserva Brasa Ámbar, Rúmbar, Tizara y Velaria. El Nimbo original está rechazado. Solo el propietario aprueba nuevas referencias.
- **Alta o revisión de criatura** abre [GDD de criaturas](docs/GDD_CRIATURAS.md) y [aceptación](.agents/skills/pixel-night-aceptacion/SKILL.md) aunque el encargo sea breve. Para cada compañero nuevo ejecuta node tools/animation/check-companion.mjs con su ID y revisa visualmente los archivos entregados.
- **Personaje o criatura** aplica [creación completa](.agents/skills/pixel-night-criatura/SKILL.md) y [habilidades](.agents/skills/pixel-night-abilities/SKILL.md). Alta completa incluye repertorio por anatomía, interacción y tres capacidades reales. Si no se define evento ni lugar, prueba el encuentro aislado. Respeta pedidos parciales.
- **Acción que requiere otro compañero** aplica [cooperación](.agents/skills/pixel-night-cooperacion/SKILL.md) junto con eventos. Para el droide consulta [taller y reparación](docs/TALLER_DROIDE.md).
- **Lugar, misión o evento** aplica [eventos](.agents/skills/pixel-night-eventos/SKILL.md). Si se pide crear contenido en un lugar que falta, construye también el escenario necesario, acceso, pista, encuentro y regreso. Conserva la ruta base. Usa misión opcional para descubrimientos con varios pasos. Respeta encargos solo conceptuales.
- **UX/UI** aplica [experiencia e interfaz](.agents/skills/pixel-night-ux-ui/SKILL.md) cuando cambien recorridos, controles, HUD, menús, diálogos o mensajes. Prueba cada acción y su salida.
- **Poder, ataque o balance** usa [habilidades](.agents/skills/pixel-night-abilities/SKILL.md) aunque cambie solo una técnica. Comprueba por separado regla, actuación corporal y efecto.
- **Objetos, enemigos, escenarios y efectos** consulta [estados del mundo](docs/ESTADOS_DEL_MUNDO.md). Define ancla, activación, persistencia y limpieza. Para todo tipo de elemento usa la [revisión de calidad](docs/CALIDAD_DE_ELEMENTOS.md).
- **Movimiento** consulta [anatomía](docs/MOVIMIENTO_Y_ENTORNO.md). El contrato de [Brasa](docs/BRASA.md) conserva 48 muestras, dos reposos y acciones separadas. Para altas nuevas aplica [bípedos](docs/PIXEL_NIGHT_MARCHA_4X4.md), [cuadrúpedos](docs/PIXEL_NIGHT_CUADRUPEDO_4X4.md) u otros apoyos según la especie.

## Ejecutar y comprobar

En la web de reloj usa el modo por turnos de web/watch.mjs. El rival espera la orden sin límite y solo responde una vez. Para vistas previas reproduce escala 1,16 y velocidad 20. Valida comandos y cambios de equipo en 410 × 502, incluyendo Bito con tres compañeros activos.

Para cualquier encuentro con criatura aplica la [revisión de encuentros](docs/REVISION_ENCUENTROS.md) antes de cerrar. Exige evidencia del juego con interfaz y comprueba el reclutamiento desde los controles.

1. Identifica acción, resultado y prueba. Reproduce fallos con almacenamiento aislado. Entrada real `web/index.html → web/watch.mjs`. Aventura en adventure.mjs, combate en tactics.mjs, dibujo en world.mjs. Protege guardados, teclado, tacto y movimiento reducido.
2. Implementa un caso de extremo a extremo. Corrige lo que falle antes de multiplicar variantes. Conserva fuentes, licencia, anclas y exportación. No pintes controles ni objetivos interactivos dentro del fondo.
3. Ejecuta pruebas enfocadas y la suite de [arranque](docs/START_HERE.md). Entrega evidencia real, decisiones inferidas, límites y commit. Distingue simulación, navegador, firmware y hardware. Una prueba lógica no aprueba el arte.

Un responsable integra. Usa herramientas locales existentes. Antes de proponer servicios externos revisa [decisión](docs/SKILL_DECISION.md) y [SpriteCook opcional](docs/ART_PIPELINE_SPRITECOOK.md). Acceso a cuentas y lotes pagados requieren autorización. No publiques secretos, datos de jugadores ni cambios de infraestructura ajenos.
