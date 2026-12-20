# Pixel Night · Guardianes del Umbral

Lee primero este archivo. Objetivo: que Nixon explore, descubra y rescate criaturas en una aventura nocturna continua. Conserva las siete zonas, el prólogo y el combate táctico. El brief de la primera escena es histórico.

**Integration policy: changes stay on `main`.** Respeta cambios ajenos. El simulador web funciona sin red después de cargar. El objetivo físico es Waveshare ESP32-S3 AMOLED 410×502. Distingue simulación, firmware y publicación. Mantén separado Don Server Studio.

## Dirección de arte obligatoria para cualquier elemento visual

**Primero abre [pixel-night-estilo](.agents/skills/pixel-night-estilo/SKILL.md) aunque el pedido sea informal, omita el estilo o solo describa una función.** Si el entorno no carga habilidades automáticamente, lee ese archivo directamente. El agente completa el encargo visual. No exijas una fórmula al usuario. Aplica también a objetos, efectos, escenarios e interfaz. Antes de producir una serie, abre el montaje a tamaño de juego, identifica discrepancias y corrige la muestra maestra. El Nimbo original está rechazado y excluido de las referencias positivas.

Abre [los tres modelos aprobados](docs/Canon.png) y [la guía](docs/ARTE.md) antes de dibujar. Conserva Rúmbar, Tizara y Velaria. El [elenco](docs/Elenco.png) muestra también candidatos en revisión. Usa sombra violeta, contorno fino de color, volumen por grupos de píxeles, luz lunar superior y acentos cálidos localizados. Evita iconos planos, filtros de relieve y halos que borren el perfil. En fondos y controles reduce el contraste detrás de las caras.
 
Antes de animar consulta [movimiento por anatomía y entorno](docs/MOVIMIENTO_Y_ENTORNO.md). Define los apoyos, la señal física y la consecuencia visible. Conserva las poses ilustradas y sincroniza los efectos con el reloj de juego o la distancia recorrida.

Produce primero una pose a escala real junto al trío. Comprueba silueta, mirada, material y gesto. Después anima con poses completas, conserva los apoyos aprobados y revisa tres ciclos con el cierre, el espejo y el modo de movimiento reducido. Entrega imagen y movimiento desde las texturas reales. Declara las comprobaciones pendientes. Una propuesta solo pasa a referencia tras aprobación expresa.

## Crear un personaje o criatura

Ante cualquier alta aplica [criatura completa](.agents/skills/pixel-night-criatura/SKILL.md) aunque solo recibas una frase. Por defecto incluye poses según anatomía, movimiento, reacción al entorno, tres capacidades funcionales y evidencia de cada una. Si hay evento, integra su disparador, encuentro, consecuencia y guardado. Sin ubicación, prueba el repertorio en un encuentro aislado y señala el alcance. Respeta las solicitudes expresas de solo diseño o de edición parcial. Verifica el contrato común y añade pruebas del caso.

## Objetos, enemigos y efectos

Antes de crear o modificar un elemento lee [Estados del mundo](docs/ESTADOS_DEL_MUNDO.md). Define ancla, requisito, contacto, resultado, persistencia y limpieza. Comprueba doble uso, pausa, salida, reentrada y carga. Un objeto consumido pierde también su bloqueo y sus avisos. Un elemento transformado conserva la consecuencia visible.

## Antes de editar

1. Identifica la acción del jugador, respuesta visible, estado que persiste y criterio de éxito. Reproduce el problema con almacenamiento aislado. Lee [arranque](docs/START_HERE.md) y solo las filas pertinentes de [especialidades](docs/GAMEDEV_SKILLS_AND_AGENTS.md). Si el agente no descubre skills, abre directamente el SKILL.md indicado.
2. Comprueba el cargador real, desde web/index.html a web/watch.mjs. El motor decide en adventure.mjs, la vista dibuja en world.mjs. Conserva controles táctiles y teclado, progreso previo y modo de movimiento reducido. No edites el prototipo anterior por error.
3. Conserva las decisiones aprobadas. [Brasa](docs/BRASA.md) usa 48 muestras de marcha, dos reposos y acciones aparte. Para bípedos nuevos aplica [marcha lateral](docs/PIXEL_NIGHT_MARCHA_4X4.md), para cuatro patas [marcha cuadrúpeda](docs/PIXEL_NIGHT_CUADRUPEDO_4X4.md). Otras anatomías requieren secuencia de apoyos propia. Prioriza el contrato específico del personaje.
4. Usa arte original, capas separadas, pivotes fijos y escala de píxel nítida. Aplica [dirección visual](docs/ARTE.md). Evita interfaces pintadas dentro del escenario. Ningún mockup sustituye la acción jugable. Documenta fuente, licencia, tamaño, ancla y regeneración.
5. Entrega primero un recorrido completo a escala real. Evalúa acción, consecuencia, salida y reentrada. Registra evidencia y límites. Usa las comprobaciones pertinentes de START_HERE y evita declarar verificaciones no ejecutadas.

Un responsable integra cada cambio. Usa las herramientas locales existentes. SpriteCook es opcional. Consulta docs/SKILL_DECISION.md y docs/ART_PIPELINE_SPRITECOOK.md si propones un servicio externo. Revisa procedencia, licencia y coste antes de importar herramientas. Acceso a cuentas y lotes pagados requieren autorización. No publiques secretos, datos de jugadores ni cambios de infraestructura ajenos a la tarea.
