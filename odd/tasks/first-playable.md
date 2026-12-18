# First playable scene
Branch: `feature/first-playable`.
Source of acceptance: `AGENTS.md`, `docs/PROJECT_BRIEF.md`, and the request below.

## Specs
- S1: “Construir un simulador web jugable de la primera escena descrita en docs/PROJECT_BRIEF.md, adaptado al marco vertical 410 × 502 y usable desde el navegador del teléfono y del computador.”
- S2: “No uses las ilustraciones completas generadas como fondo aplanado. Crea o integra assets separados que puedan animarse: avatar, Rúmbar, Velaria, escenario, elementos ambientales y efectos. Usa spritesheets reales para las acciones. Documenta en un manifiesto el nombre de cada animación, tamaño de cuadro, orden de frames, velocidad, duración y si se repite.”
- S3: “La habilidad debe activarse por la lógica del juego, sin que el jugador tenga que abrir un menú o invocar a Rúmbar.” “La escena debe funcionar sin conexión al servidor durante la partida.”
- S4: “Elegir cómo acercarse y ver una reacción distinta según la decisión.” “Guardar el resultado localmente y poder repetir la escena.”
- S5: “Investiga el alojamiento actual de Studio de forma de solo lectura antes de proponer una ruta. Mantén este juego separado de Studio, sus archivos, datos y configuración.”
- S6: “Revisa la escena corriendo en un navegador.” “capturas o una grabación de la escena jugable;” “qué verificaste en teléfono y computador;”
- S7: “Antes de crear o elegir los sprites, abre ambas URL y confirma qué imágenes puedes ver. Guarda los enlaces y una breve descripción de cada referencia en docs/references/README.md. Si puedes descargar las imágenes, guárdalas en docs/references/ sin modificarlas.” “Si no puedes abrirlas o ver las imágenes, dímelo claramente y continúa solo con las tareas que no dependan de ellas. No afirmes que el arte coincide con las referencias ni sustituyas las imágenes por arte genérico sin avisarme.”
- S8: “Primero revisa y conserva cualquier cambio local, actualiza el repositorio sin sobrescribir trabajo y lee AGENTS.md, docs/PROJECT_BRIEF.md, docs/GAMEDEV_SKILLS_AND_AGENTS.md, docs/SKILL_DECISION.md, docs/ART_PIPELINE_SPRITECOOK.md, agents/guardianes-game-director.md.”
- S9: “Evalúa la integración oficial de SpriteCook: Skills: https://github.com/SpriteCook/skills; MCP y guía para agentes: https://www.spritecook.ai/agents. Comprueba si Gentle Shell/Pi puede cargar las skills y conectarse al MCP de SpriteCook. Inspecciona los archivos y comandos exactos antes de instalar o configurar algo. No asumas que porque funciona en Codex funcionará también en Gentle Shell.”
- S10: “Evalúa primero solo las skills pertinentes: spritecook-workflow-essentials; spritecook-generate-sprites; spritecook-animate-assets; spritecook-polish-sprites. Usa solo las que puedas cargar y que aporten algo concreto. No instales todo el repositorio ni uses instaladores sin revisar.”
- S11: “No me pidas que escriba contraseñas, tokens ni claves en el chat, en el prompt o en GitHub. Si hace falta iniciar sesión, usa el flujo oficial de la aplicación y deja que complete la autenticación allí.”
- S12: “Antes de generar arte, abre las URL compartidas que puse en el mensaje anterior y confirma si realmente puedes ver las imágenes. Si no puedes acceder a ellas, dilo claramente y no afirmes que las usaste como referencia. No sustituyas las referencias por arte genérico sin informarme.”
- S13: “Antes de generar un catálogo o una escena completa: 1. Propón la perspectiva del juego. Recomiendo empezar por la vista lateral de la referencia de caminata. Confirma cómo encaja con el escenario y anota la decisión en el repositorio antes de animar. 2. Revisa el saldo y el costo estimado que muestra mi cuenta. Haz solo una prueba pequeña del avatar y Rúmbar. No inicies una generación que implique pago adicional sin mostrarme primero el costo. 3. Mantén personajes originales y coherentes con el brief. Usa las referencias como guía de paleta, forma, ambiente y relación entre avatar y acompañante. 4. Genera bases con fondo transparente y fija escala de pixel, paleta, contorno, iluminación, proporciones y ancla de pies. 5. Anima una selección pequeña: avatar idle/caminar/inspeccionar; Rúmbar idle/caminar/escuchar/Latido subterráneo/celebrar. 6. Inspecciona cada cuadro a tamaño real y dentro del marco 410 × 502. Corrige deriva de contorno, cambios de silueta, píxeles sueltos, transparencia defectuosa, parpadeo y movimiento de ancla. 7. Integra el piloto en la escena jugable. Continúa con Velaria, ambiente y más efectos solo después de comprobar que el piloto conserva la identidad y se ve bien al reproducirse.”
- S14: “Quiero movimiento visible y coherente en todo el juego: avatar, Rúmbar, Velaria, plantas, luces, bruma, partículas y habilidades. No basta con desplazar una imagen completa ni con animar solo el botón o el HUD. Para Latido subterráneo muestra una acción completa: Rúmbar se prepara y escucha, sus grietas se iluminan, las ondas recorren el suelo, las raíces responden y la puerta se abre. Mantén el efecto separado del personaje para poder ajustar ritmo, tamaño, color y posición sin rehacer el sprite. Usa SpriteCook para personajes, sprites, cuadros de animación y assets ambientales cuando sea útil. Implementa en el runtime los tiempos, partículas, parallax, reacciones y transiciones que deban responder al juego. No dependas de enlaces temporales de SpriteCook durante la partida: exporta los archivos y guárdalos en el repositorio.”
- S15: “Registra los asset_id de SpriteCook, archivos exportados, dimensiones, cuadros, FPS, orden, bucle, ancla, referencia de estilo, costo y estado de aprobación en assets/manifest.json o un formato documentado equivalente. Nunca guardes credenciales. No declares aprobado el estilo solo porque el generador produjo una imagen. La prueba de aprobación es ver el sprite animado y funcionando en la escena del simulador, con el mismo estilo entre personajes, ambiente y efectos.”
- S16: “Aclaración: el mensaje anterior era un complemento sobre SpriteCook, skills y calidad artística. El objetivo principal sigue siendo construir el simulador jugable de la primera escena de Guardianes del Umbral, según docs/PROJECT_BRIEF.md.” “Después implementa el ciclo jugable completo: explorar el Sendero de las Raíces, mover al avatar junto a Rúmbar, mostrar su ayuda automática y animada para abrir la puerta, cruzarla, encontrar a Velaria, elegir cómo ayudarla y guardar el resultado.”
- S17: “Lee la versión actual de main en harrysxavio/pixelnight, especialmente AGENTS.md, docs/SPRITECOOK_REFERENCE_PLAYBOOK.md y docs/ART_PIPELINE_SPRITECOOK.md.

Continúa el trabajo del simulador aplicando esas referencias públicas de SpriteCook. No inicies ni reintentes autorización MCP para investigar, implementar o probar el juego. Si aparece una solicitud de autorización, detén ese intento, registra el bloqueo una sola vez y sigue con las guías, el arte local disponible y el simulador offline.

Usa referencias visuales aprobadas del proyecto y demuestra las animaciones y efectos dentro de la escena jugable. No presentes enlaces o imágenes de referencia como recursos ya integrados al juego.”

## Tasks
- T1 · S1/S3/S4 · inline: game rules and public state checks · commit `2a7a0e4`
- T2 · S1–S4/S7 · inline: playable interface and non-illustrative scene shell; reference access documented · commit `11923c1`
- T3 · S5/S6/S16 · inline: private hosting proof, playtest screenshots and run instructions · commit `25181e1`
- T4 · S2/S7/S12–S15 · blocked: production sprites/animation pilot pending image access and cost/account gate · no commit
- T5 · S8/S9/S16 · inline: preserve implementation and selectively adopt current upstream project instructions without pulling upstream code deletions · commit `cfe028f`
- T6 · S9/S10/S11 · parent: inspect official setup, vendor only the four named skills, configure the project-scoped OAuth endpoint with paid tools hidden, and test Pi’s native connection/auth flow · Risk: item 5 (external MCP/OAuth integration; tools remain hidden and no generation is authorized) · commit pending
- T7 · S12/S13/S16 · parent: reopen the two references, record image availability, and document the lateral camera decision · commit `534365f`
- T8 · S13–S15 · blocked until account/auth and budget are verified/approved: generate and approve the two-character pilot, export and integrate it in-game · no commit
- T9 · S13 · blocked on T6 OAuth: check the connected account balance and model cost estimate; do not run paid generation until the user approves the shown cost · no commit
- T10 · S17 · explorer: read current public `main` instructions and map project-approved local art/assets; read-only and no MCP authorization · no commit
- T11 · S14/S17 · parent after T10: reproject the existing game coordinates into a lateral scene; animate only clearly labeled schematic markers and separate pause-aware Latido/ambient effect layers. Preserve game rules and the provisional-art notice; do not invent or claim production character sprites without approved frames. Verify the offline playthrough in-browser; no MCP authorization or paid generation · commit pending

## Log

### L1
https://chatgpt.com/s/m_6b24d789f5c88191b9c0add8d81533ce https://chatgpt.com/s/m_6b24d7e0126c8191b09f73281775bfb8   Lee primero AGENTS.md y docs/PROJECT_BRIEF.md. Esos archivos definen el producto y sus criterios de aceptación. Revisa también las imágenes de referencia adjuntas antes de elegir la dirección visual.

Quiero avanzar Guardianes del Umbral hasta tener una primera escena que pueda jugar desde el navegador del servidor. No me entregues una presentación, un conjunto de pantallas estáticas ni un menú con botones sin juego detrás.

OBJETIVO DE ESTA ENTREGA
Construir un simulador web jugable de la primera escena descrita en docs/PROJECT_BRIEF.md, adaptado al marco vertical 410 × 502 y usable desde el navegador del teléfono y del computador.

DIRECCIÓN VISUAL
Mantén la estética de las referencias: aventura nocturna acogedora, pixel art detallado con sensación 2.5D, profundidad en los escenarios, sombras índigo y verde azulado, iluminación ámbar y personajes expresivos. La escala, paleta, contornos, proporciones e iluminación deben verse coherentes entre avatar, criaturas, escenario, interfaz y efectos.

No uses las ilustraciones completas generadas como fondo aplanado. Crea o integra assets separados que puedan animarse: avatar, Rúmbar, Velaria, escenario, elementos ambientales y efectos. Usa spritesheets reales para las acciones. Documenta en un manifiesto el nombre de cada animación, tamaño de cuadro, orden de frames, velocidad, duración y si se repite.

MOVIMIENTO Y EFECTOS
Implementa animaciones visibles para:
- Avatar: reposo, caminar, detenerse y mirar, inspeccionar y reaccionar.
- Rúmbar: reposo, caminar, escuchar el suelo, activar Latido subterráneo y celebrar.
- Velaria: flotar, asustarse, observar y reaccionar de forma distinta a las decisiones.

El ambiente debe tener movimiento sutil y perceptible —por ejemplo luciérnagas, bruma, hojas, plantas luminosas o agua— sin ocultar la acción. Latido subterráneo debe mostrar una secuencia clara: Rúmbar se prepara, brillan las grietas de su lomo, aparecen ondas, reaccionan las raíces y cambia visiblemente la puerta. La habilidad debe tener principio y final; no basta con mostrar un destello estático.

PRIMER CICLO JUGABLE
1. Entrar al Sendero de las Raíces.
2. Avanzar e inspeccionar el entorno.
3. Rúmbar detecta automáticamente el espacio hueco y revela la puerta.
4. Cruzar la puerta.
5. Encontrar a Velaria atrapada.
6. Elegir cómo acercarse y ver una reacción distinta según la decisión.
7. Guardar el resultado localmente y poder repetir la escena.

REQUISITOS DE IMPLEMENTACIÓN
- Reutiliza el stack presente si es adecuado; si no, selecciona una solución web ligera y explica brevemente la decisión. No añadas dependencias o servicios globales sin necesidad.
- Mantén la composición vertical 410 × 502 y haz que escale bien en móvil y computador.
- Incluye controles táctiles y una alternativa de teclado o ratón para probar desde escritorio.
- La habilidad debe activarse por la lógica del juego, sin que el jugador tenga que abrir un menú o invocar a Rúmbar.
- La escena debe funcionar sin conexión al servidor durante la partida.
- Investiga el alojamiento actual de Studio de forma de solo lectura antes de proponer una ruta. Mantén este juego separado de Studio, sus archivos, datos y configuración.
- Usa una rama de trabajo nueva en Git. No sobrescribas archivos ajenos al proyecto.
- No afirmes que hay sprites, animaciones, pruebas o despliegue terminados si no están implementados y comprobados.

ALOJAMIENTO
Prepara una carpeta aislada de proyecto en ~/games/guardianes-del-umbral. Revisa el servidor y el método de alojamiento que ya existe antes de publicar. No cambies el proxy, TLS, firewall ni rutas de Studio sin presentar la configuración necesaria y su impacto. Si puedes desplegar sin afectar servicios existentes, deja la prueba bajo el acceso privado actual y documenta la URL exacta. Si no puedes hacerlo de forma aislada, deja el simulador ejecutable localmente y explica el bloqueo concreto.

ANTES DE TERMINAR
Revisa la escena corriendo en un navegador. Entrega:
- cómo iniciar y detener el simulador;
- URL privada, si quedó alojado;
- capturas o una grabación de la escena jugable;
- qué animaciones y efectos están realmente implementados;
- qué verificaste en teléfono y computador;
- limitaciones conocidas y siguiente tarea concreta.

Primero lee el brief y realiza la entrega completa de este primer ciclo jugable. Si encuentras una limitación real, descríbela con evidencia y completa lo que sí puede quedar funcionando en esta sesión.

### L2
Las dos URL que puse antes del encargo llevan a las referencias visuales: una muestra la caminata del avatar con Rúmbar y la otra la habilidad de Rúmbar revelando la puerta.

Antes de crear o elegir los sprites, abre ambas URL y confirma qué imágenes puedes ver. Guarda los enlaces y una breve descripción de cada referencia en docs/references/README.md. Si puedes descargar las imágenes, guárdalas en docs/references/ sin modificarlas.

Si no puedes abrirlas o ver las imágenes, dímelo claramente y continúa solo con las tareas que no dependan de ellas. No afirmes que el arte coincide con las referencias ni sustituyas las imágenes por arte genérico sin avisarme.

### L3
La lógica del juego se verificó con 7 pruebas, 7 pasaron. En Chromium se completó el recorrido 410×502 (teclado, pausa, liberación de movimiento, Latido automático, puerta, decisión, guardado y recarga); la interfaz táctil tuvo una comprobación de puntería sin red a 390×844. También se comprobó ausencia de overflow a anchos 320, 360, 390 y 410 CSS px y controles principales de al menos 44 px. Son emulaciones Chromium, no pruebas en un teléfono físico. El HTML y la hoja visual siguen rotulados como esquema provisional y usan contornos neutrales, no arte final.
Risk: none — los módulos de juego solo los consume esta escena solicitada; no se alteraron parsers, opciones, helpers ni contratos compartidos ajenos a ella. L1–L3.

### L4
INTEGRACIÓN DE SPRITECOOK, SKILLS Y CALIDAD DE ARTE

Antes de implementar, revisa los cambios más recientes del repositorio y lee:
- AGENTS.md
- docs/PROJECT_BRIEF.md
- docs/GAMEDEV_SKILLS_AND_AGENTS.md
- docs/SKILL_DECISION.md
- docs/ART_PIPELINE_SPRITECOOK.md
- agents/guardianes-game-director.md

Primero inspecciona el estado de Git y conserva cualquier cambio local. Si la copia está limpia, actualízala desde origin con avance rápido para recibir las instrucciones recientes. No uses reset ni descartes archivos locales.

SPRITECOOK
Evalúa la integración oficial de SpriteCook:
- Skills: https://github.com/SpriteCook/skills
- MCP y guía para agentes: https://www.spritecook.ai/agents

Comprueba si Gentle Shell/Pi puede cargar las skills y conectarse al MCP de SpriteCook. Inspecciona los archivos y comandos exactos antes de instalar o configurar algo. No asumas que porque funciona en Codex funcionará también en Gentle Shell.

Evalúa primero solo las skills pertinentes:
- spritecook-workflow-essentials
- spritecook-generate-sprites
- spritecook-animate-assets
- spritecook-polish-sprites

Usa solo las que puedas cargar y que aporten algo concreto. No instales todo el repositorio ni uses instaladores sin revisar. Si la conexión MCP no es compatible, informa el bloqueo y considera el editor web de SpriteCook o el perfil local agents/guardianes-game-director.md.

No me pidas que escriba contraseñas, tokens ni claves en el chat, en el prompt o en GitHub. Si hace falta iniciar sesión, usa el flujo oficial de la aplicación y deja que complete la autenticación allí.

Antes de generar arte, abre las URL compartidas que puse en el mensaje anterior y confirma si realmente puedes ver las imágenes. Si no puedes acceder a ellas, dilo claramente y no afirmes que las usaste como referencia. No sustituyas las referencias por arte genérico sin informarme.

PILOTO DE ARTE
Antes de generar un catálogo o una escena completa:
1. Propón la perspectiva del juego. Recomiendo empezar por la vista lateral de la referencia de caminata. Confirma cómo encaja con el escenario y anota la decisión en el repositorio antes de animar.
2. Revisa el saldo y el costo estimado que muestra mi cuenta. Haz solo una prueba pequeña del avatar y Rúmbar. No inicies una generación que implique pago adicional sin mostrarme primero el costo.
3. Mantén personajes originales y coherentes con el brief. Usa las referencias como guía de paleta, forma, ambiente y relación entre avatar y acompañante.
4. Genera bases con fondo transparente y fija escala de pixel, paleta, contorno, iluminación, proporciones y ancla de pies.
5. Anima una selección pequeña: avatar idle/caminar/inspeccionar; Rúmbar idle/caminar/escuchar/Latido subterráneo/celebrar.
6. Inspecciona cada cuadro a tamaño real y dentro del marco 410 × 502. Corrige deriva de contorno, cambios de silueta, píxeles sueltos, transparencia defectuosa, parpadeo y movimiento de ancla.
7. Integra el piloto en la escena jugable. Continúa con Velaria, ambiente y más efectos solo después de comprobar que el piloto conserva la identidad y se ve bien al reproducirse.

MOVIMIENTO Y EFECTOS
Quiero movimiento visible y coherente en todo el juego: avatar, Rúmbar, Velaria, plantas, luces, bruma, partículas y habilidades. No basta con desplazar una imagen completa ni con animar solo el botón o el HUD.

Para Latido subterráneo muestra una acción completa: Rúmbar se prepara y escucha, sus grietas se iluminan, las ondas recorren el suelo, las raíces responden y la puerta se abre. Mantén el efecto separado del personaje para poder ajustar ritmo, tamaño, color y posición sin rehacer el sprite.

Usa SpriteCook para personajes, sprites, cuadros de animación y assets ambientales cuando sea útil. Implementa en el runtime los tiempos, partículas, parallax, reacciones y transiciones que deban responder al juego. No dependas de enlaces temporales de SpriteCook durante la partida: exporta los archivos y guárdalos en el repositorio.

Registra los asset_id de SpriteCook, archivos exportados, dimensiones, cuadros, FPS, orden, bucle, ancla, referencia de estilo, costo y estado de aprobación en assets/manifest.json o un formato documentado equivalente. Nunca guardes credenciales.

No declares aprobado el estilo solo porque el generador produjo una imagen. La prueba de aprobación es ver el sprite animado y funcionando en la escena del simulador, con el mismo estilo entre personajes, ambiente y efectos.

### L5
Aclaración: el mensaje anterior era un complemento sobre SpriteCook, skills y calidad artística. El objetivo principal sigue siendo construir el simulador jugable de la primera escena de Guardianes del Umbral, según docs/PROJECT_BRIEF.md.

Integra ambas instrucciones. Primero revisa y conserva cualquier cambio local, actualiza el repositorio sin sobrescribir trabajo y lee AGENTS.md, docs/PROJECT_BRIEF.md, docs/ART_PIPELINE_SPRITECOOK.md, docs/SKILL_DECISION.md y agents/guardianes-game-director.md.

Después implementa el ciclo jugable completo: explorar el Sendero de las Raíces, mover al avatar junto a Rúmbar, mostrar su ayuda automática y animada para abrir la puerta, cruzarla, encontrar a Velaria, elegir cómo ayudarla y guardar el resultado. El simulador debe abrirse en el navegador con composición 410 × 502 y tener movimiento y efectos visibles, no ser una presentación de pantallas.

Evalúa SpriteCook y las skills como parte del flujo de arte, pero no dejes el proyecto solo en una auditoría: entrega la escena jugable y reporta qué assets y animaciones quedaron realmente implementados, cómo se inicia y qué pudiste verificar.

### L6
La copia estaba en `feature/first-playable`, con commits locales T1/T2 y trabajo untracked de documentación/evidencia. `origin/main` avanzó a `79b97a8` y diverge del branch: el cambio remoto incluye instrucciones nuevas y elimina `web/` y `test/`, que contienen la escena local. No hice `pull`, `reset` ni checkout de código; actualicé de forma selectiva solamente `AGENTS.md`, los cuatro documentos SpriteCook/GameDev y `agents/guardianes-game-director.md`, cuya ausencia y estado sin cambios se verificaron antes de agregarlos. Los archivos del juego y las capturas permanecen intactos.

### L7
Reabrí ambas URL de referencia con solicitudes HTTP de solo lectura el 2026-12-18. Las dos respondieron 200 y titulaban `Mira esta imagen`, pero el HTML recibido tenía cero etiquetas `<img>`; la inspección Chromium anterior también registró `Loading image…`, `src` vacío y dimensiones naturales 0 × 0. No vi ni descargué las ilustraciones. `docs/references/README.md` conserva las descripciones como aportadas por el usuario, no como observaciones visuales.

Anoté para el piloto una cámara lateral sobre plano de suelo, con profundidad 2.5D mediante capas separadas de fondo/primer plano y parallax moderado. La vista hace legible al dúo y la propagación del pulso en el marco 410 × 502; sigue la recomendación textual del usuario, no una comparación visual. La decisión está en `docs/ART_PIPELINE_SPRITECOOK.md`. El saldo/costo no se verificó y pasa a T9, bloqueado por OAuth incompleto; no hubo generación ni cargo.

### L8
Pi reconoció el endpoint `https://mcp.spritecook.ai/mcp/oauth` como Streamable HTTP `needs-auth`; `.pi/mcp.json` mantiene `exposure: hidden`. El login oficial inicial agotó 300 segundos. Después de mostrar que el siguiente consentimiento solicita `generate` junto a `read_assets` y `read_credits` y otros scopes, el usuario autorizó un nuevo intento oficial; `job-8` sigue pendiente. Ningún tool de SpriteCook se ha invocado. No se consultó el auth store privado ni se guardaron credenciales en el repositorio.

Risk: item 5 — se configura un servidor MCP OAuth externo para preflight de cuenta; la exposición de tools permanece oculta, sin llamada de cuenta ni generación. Requiere verificación independiente y revisión nativa antes de cerrar T6.

### L9
La verificación independiente del commit `7ff5366` reportó S9 y S11 cumplidos estáticamente, OAuth sin verificar y S10 incumplido en el commit porque `.agents/` aún no estaba trackeado, aunque sí existía en el árbol de trabajo. La corrección es incorporar los cuatro SKILL.md, el helper y la licencia en dos slices revisables y pedir una re-verificación limitada a S10. `git diff --check` y el parseo/validación de `.pi/mcp.json` pasaron; no se ejecutó prueba de proyecto ni llamada de red.

El segundo OAuth autorizado (`job-8`) también agotó 300 segundos sin completarse. No hay sesión, saldo ni cotización confirmados; no se consultó el auth store. No se intentará otro login sin nueva decisión del usuario.

### L10
Lee la versión actual de main en harrysxavio/pixelnight, especialmente AGENTS.md, docs/SPRITECOOK_REFERENCE_PLAYBOOK.md y docs/ART_PIPELINE_SPRITECOOK.md.

Continúa el trabajo del simulador aplicando esas referencias públicas de SpriteCook. No inicies ni reintentes autorización MCP para investigar, implementar o probar el juego. Si aparece una solicitud de autorización, detén ese intento, registra el bloqueo una sola vez y sigue con las guías, el arte local disponible y el simulador offline.

Usa referencias visuales aprobadas del proyecto y demuestra las animaciones y efectos dentro de la escena jugable. No presentes enlaces o imágenes de referencia como recursos ya integrados al juego.

### L11
Consulta anónima de GitHub API/raw identificó la versión pública `main` de `harrysxavio/pixelnight` como `7cb5743c23c243667c2bd47d3ca3f1322d21e8f1`; el explorer leyó los tres archivos solicitados completos. `AGENTS.md:4–19,28–32` exige ciclo 410 × 502 offline, controles y arte/efectos separados; `docs/SPRITECOOK_REFERENCE_PLAYBOOK.md:16–25,29–43,65–67` y `docs/ART_PIPELINE_SPRITECOOK.md:18–39,41–66` instruyen piloto pequeño, vista lateral, anclas estables, revisión en juego y no usar galerías/tutoriales como assets. No se inició MCP ni apareció prompt de autorización.

El inventario local no tiene cuadros aprobados: las seis imágenes de `docs/evidence/` son capturas del esquema (`docs/PLAYTEST.md:27–38,51–55`), y las referencias compartidas no proporcionan bytes (`docs/references/README.md:3–10`). La escena actual usa marcadores SVG (`web/index.html:18–55`) y ya tiene reloj/beat de juego (`web/main.mjs:202–218`, `web/game.mjs:46–69`). Para esta tarea voy a mantener los marcadores claramente provisionales, pasar la proyección visual a lateral y mostrar movimiento/efectos separados y pausables dentro del juego; no voy a inventar ni afirmar sprites aprobados. La animación real de personajes con cuadros sigue bloqueada hasta recibir archivos aprobados.

### L12
Implementé la proyección lateral sólo en el renderer, el mapeo de flechas correspondiente, movimiento CSS por acción para marcadores provisionales, luciérnagas pausables, el anillo de carga, la onda sobre el suelo y la respuesta de raíces/puerta. La lógica de juego, colisiones, triggers, guardado y opciones no se modificaron. Prueba focal: `node --test test/scene-rendering.test.mjs` 3/3; suite: `node --test test/*.test.mjs` 10/10; `node --check` de ambos módulos; SVG XML válido, 28 IDs únicos y 20 referencias DOM resueltas; CSS balanceado; cuatro rutas actualizadas responden HTTP 200; `git diff --check` pasó. Un borde del eco fue reproducido en RED (aparecía antes del inicio de onda) y corregido antes de volver a correr la suite.

`Risk: none` — cambios en la capa visual y controles de esta misma escena solicitada; sin datos, APIs públicas, red nueva, credenciales ni cambios de lógica de juego. El control lateral lo requiere la cámara lateral; los tests cubren el mapeo y el renderizador.

El pase visual/E2E en navegador sigue pendiente: no hay ejecutable, proceso ni puerto de depuración de navegador en esta sesión. No instalaré uno ni declararé la escena visualmente verificada. Las capturas anteriores no muestran esta versión; la aprobación de sprites también sigue bloqueada por falta de archivos aprobados.

### L13
El commit autorizado como slice ODD (`feat: add provisional lateral scene motion`) no se pudo crear: `git commit` terminó con código 128 porque este checkout no tiene `user.name`/`user.email`. No voy a inventarlos ni configurar identidad global/local sin autorización. Restauré el índice únicamente para los siete paths de este slice; los cambios de trabajo siguen intactos y sin staged files.

El ASSESS de Gentle AI no pudo valorar el árbol de trabajo porque contenía dos archivos nuevos no declarados. El intento de pasar esos paths directamente a ASSESS fue rechazado; el inspect posterior seleccionó exactamente `test/scene-rendering.test.mjs` y `web/scene-rendering.mjs`, y ofreció una ruta de inicio, pero no inicié una review porque ASSESS nunca devolvió `reviewDue`. Hace falta un work-unit commit antes de reintentar ASSESS del rango comprometido. No se pidió ni inició autorización MCP.

### L14
Revisé el preview privado actual: HTTPS devolvió HTTP 200 en `/`, `/main.mjs` y `/scene-rendering.mjs`; la página contiene `viewBox="0 0 400 180"` y el módulo cargado contiene el helper lateral. Esto confirma que el servidor entrega los archivos actualizados, no que un navegador haya mostrado/animado la escena.
