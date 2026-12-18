# Guardianes del Umbral · Waveshare v1.2
Source: Google Docs and supplied ZIP. No MCP.
## Specs
S1: Las referencias y el prompt de Guardianes del Umbral están en esta carpeta de Google Drive:

Carpeta: https://drive.google.com/drive/folders/1f2YGCRqbYVgAtc2lhvUe6MHxJl4wmqX4
ZIP completo de artes y prompt v1.2: https://drive.google.com/file/d/1L798TiHhqwu9ydrYlmahvvnJR4p6x1by/view
Prompt completo: https://docs.google.com/document/d/1UQ4F0CztbC58Qj_KalJCZPssFavQDrmm/edit

Abre primero el prompt y revisa las imágenes del ZIP, en especial los mockups del reloj con exploración, menús, criaturas, diario, habilidades, combate y misión. Luego continúa la implementación del juego completo descrito allí, respetando el pixel art y el formato Waveshare 410 × 502.

No busques otro ZIP en el repositorio ni sustituyas estas referencias por las imágenes de una posada. Si Google Drive te muestra una pantalla de permisos, dime exactamente qué archivo no puedes abrir y qué acceso solicita; no afirmes que revisaste los artes si no pudiste verlos

S2: PROMPT PARA GENTLE SHELL — Guardianes del Umbral: juego completo jugable
Trabaja en el repositorio existente harrysxavio/pixelnight y en la carpeta de proyecto que ya está abierta. El paquete de arte oficial y la biblia visual están en la carpeta de Drive Guardianes del Umbral - Referencias visuales/ARTE_PRODUCCION_v1_Guardianes_del_Umbral: https://drive.google.com/drive/folders/1f2YGCRqbYVgAtc2lhvUe6MHxJl4wmqX4
Lee primero AGENTS.md, docs/PROJECT_BRIEF.md, docs/GAMEDEV_SKILLS_AND_AGENTS.md, docs/SKILL_DECISION.md, docs/ART_PIPELINE_SPRITECOOK.md y la biblia visual de esta carpeta. Inspecciona el repositorio y el runtime actual antes de cambiarlo. Utiliza las skills y herramientas disponibles que sean pertinentes; registra cuáles usaste y por qué. No intentes conectarte a un MCP externo de SpriteCook si no existe una integración configurada. Aplica su flujo de trabajo de consistencia: hoja maestra, identidad bloqueada, inspección de cuadros, alineación, recorte, prueba de animación y manifiesto de assets.
Referencias directas (abre/descarga antes de implementar)
Carpeta completa: https://drive.google.com/drive/folders/1f2YGCRqbYVgAtc2lhvUe6MHxJl4wmqX4
* Hoja maestra de personajes: https://drive.google.com/file/d/1f5VxkZomcUkh8UjQJQo1hZPJR3JUaDCf/view
* Animación referencia avatar: https://drive.google.com/file/d/1aDuDZtA0peuogZqAsDvQWLVnRPLyVilK/view
* Animación referencia Rúmbar: https://drive.google.com/file/d/1i7MCaJgnV4rm_MFNXKX7wBXIkIfB-iAz/view
* Animación referencia Velaria: https://drive.google.com/file/d/1vuTZjTs6YBMrVMUsgegya9pX9qMQ6-0f/view
* Fondo Sendero de las Raíces: https://drive.google.com/file/d/1CKE31hqBFwcOF1Gzsc3fO4MgponDiCMM/view
* Fondo Ruinas de la Cascada: https://drive.google.com/file/d/1VcfrjLuYI_rwHdMCTUxIsSoS2fcK6XB9/view
* Atlas de efectos y partículas: https://drive.google.com/file/d/1JbVDh74gHu7aqXm74PMcrlXsMYyuqZ53/view
* Escena objetivo 410×502: https://drive.google.com/file/d/1aPsv2IfHNJNUSs2uGF_coVRPkDM6cqmW/view
* Bestiario original: https://drive.google.com/file/d/16jbn7GBpgYNCaqH2qqZMuH6oW3MVyNb0/view
* Biblia visual/guía de assets: https://docs.google.com/document/d/1mGsdZ_PWRKYXV5rTsFHcxMLh-1X5PWll/edit
* Mockup de reloj con exploración, pausa, colección y diario: Drive
* Secuencia de apoyo automático, puerta secreta, combate y misión: Drive
* Vista de exploración activa en el Waveshare: Drive
Estas tres referencias nuevas definen pantallas reales dentro del dispositivo. Debes reproducir su estructura, jerarquía visual y estados como UI funcional; no entregues únicamente los personajes/fondos ni uses las imágenes de mockup como pantallas planas.
Comprueba cuáles referencias puedes abrir desde el servidor. Si Drive no te da acceso, no declares que las revisaste y no sustituyas el arte por figuras esquemáticas: informa el bloqueo al usuario, continúa la implementación con los requisitos visuales escritos y solicita que adjunte el ZIP o los PNG al chat del servidor. ZIP descargable: https://drive.google.com/file/d/1UTsKRgvOgPJ3m9-bxKxPuA_3872ql2WC/view
Encargo
Construye y deja ejecutándose un juego web real, jugable y completo como vertical slice, de Guardianes del Umbral, una aventura de exploración nocturna con criaturas compañeras. Debe poder probarse desde navegador en el servidor y conservar el encuadre vertical 410×502 del Waveshare AMOLED 2.06”. No entregues un conjunto de pantallas, una presentación, una maqueta, una escena estática con botones decorativos, una prueba con puntos/formas esquemáticas ni un menú que no lleve a juego. El jugador debe poder recorrer el escenario, descubrir, usar habilidades, enfrentarse a una amenaza, tomar decisiones, completar la misión y volver a jugar desde un estado guardado.
Barra de aceptación — todos son obligatorios
1. Al abrir el enlace aparece una escena de juego, no un tablero de depuración. El avatar y al menos dos compañeros visibles son sprites de pixel art integrados en un escenario nocturno con profundidad.
2. Se puede mover al avatar con teclado (flechas/WASD) y controles táctiles grandes. En móvil, el personaje debe responder a mantener pulsado y a toques; el juego no depende de ratón.
3. Hay movimiento visible continuo: ciclos de caminar/idle, compañeros que siguen al jugador, elementos ambientales animados y feedback de acciones. No simular animación moviendo una imagen plana completa.
4. Hay un nivel explorable con suelo/colisiones, obstáculos, objetos o señales inspeccionables y al menos una ruta que requiere volver después de conseguir una capacidad.
5. Rúmbar detecta una señal/vibración oculta y activa automáticamente su apoyo al acercarse, sin que el jugador tenga que invocarlo; si todavía no lo tiene, la zona oculta no se revela. Tizara activa un mecanismo de brasas cuando el jugador realiza el gesto de reloj indicado; Velaria puede revelar una pista o proteger. Las habilidades deben tener estados, animación, partículas y resultado visible en el mundo.
6. Incluye un encuentro completo contra una criatura original del bestiario: anticipación legible, oportunidad de esquivar/defender, acción del jugador, habilidad de compañero, respuesta del enemigo, daño/vida y victoria o retirada. Acciones con cooldown/consumo comprensible. No usar combate solo narrado.
7. Incluye una misión corta pero significativa con inicio, descubrimiento, decisión, consecuencia visible y cierre; diálogo con personaje identificable y reacción. Quick wins iniciales en los primeros 30–60 segundos, sin convertir toda la sesión en tutorial.
8. Progresión visible: al menos un hallazgo/recuerdo o vínculo que quede guardado y cambie una interacción o habilidad posterior. Recargar la página conserva checkpoint, criaturas y misión mediante persistencia local robusta. Botón continuar/nueva partida funcional.
9. UI adaptativa real: legible en ventana de escritorio y en móvil, pero diseñada primero para 410×502. HUD mínimo, contraste, botones grandes, texto corto paginado, pausa/reanudar y reinicio. La UI no tapa personajes, telegráficos ni el área de acción.
10. Audio opcional y control de silencio; si no hay audio preparado, feedback visual y háptico no requerido. Incluir ajustes de movimiento reducido/sin parpadeo intenso.
11. El botón de cada acción produce un cambio observable en el mundo. Sin botones muertos, enlaces falsos, acciones que no progresan ni marcadores como sustitutos del arte.
12. El proyecto debe arrancar con un comando documentado, servir en la configuración disponible del servidor y mostrar URL, comando, controles y estado de persistencia al final.
Dirección visual bloqueada
Usa las imágenes del paquete de Drive como referencias vinculantes de estilo e identidad. Pixel art auténtico con grupos de píxeles definidos, contornos intencionales, paleta nocturna índigo/azul, ambiente rico en bosque, raíces, agua, ruinas, faroles y motas mágicas; acentos ámbar para fuego/vínculo y cian para revelación. Mantén al avatar, Rúmbar, Tizara y Velaria reconocibles y consistentes con la hoja maestra. No sustituuyas el arte por círculos, emojis, polígonos, siluetas genéricas, gradientes, SVG esquemático o cajas con nombres. Si una hoja generada necesita limpieza, límpiala y recórtala; alinea baselines; usa sprites individuales. El arte del HUD se implementa como UI accesible superpuesta, no horneada dentro del escenario. No uses la imagen 07 como fondo plano: es guía de composición.
Diseño de experiencia
* Apertura: el jugador aparece en el Sendero de las Raíces junto a su compañero elegido; escena ya activa y con algo cercano que inspeccionar.
* Explora libremente, camina, inspecciona flores/glifos/huellas y recibe respuestas animadas.
* Rúmbar vibra/oye una raíz sellada y revela una ruta secreta al acercarse, automáticamente. Si Rúmbar no está en el grupo, mostrar pista incompleta y permitir volver.
* Tizara enciende un brasero al inclinar/girar el dispositivo cuando haya sensor disponible; en navegador usa un gesto de inclinación simulado accesible (flecha/tecla + botón táctil), descrito como simulación. El gesto debe funcionar sin sensor real.
* Una criatura hostil bloquea el paso. Leer su anticipación y elegir esquiva/defensa/ataque/skill. Las habilidades de compañeros funcionan con regla clara y respuesta visual.
* Resolver un pequeño enigma o rescatar una criatura tímida, decidir qué hacer, recibir un recuerdo/vínculo y guardar checkpoint.
* Cerrar con un desenlace de misión visible y permitir seguir explorando o reiniciar conservando/limpiando partida según elección.
Arquitectura y entrega
Primero identifica el stack actual y respétalo si sirve. Reutiliza librerías y repositorios de referencia solo tras comprobar licencia, compatibilidad y que aporten al juego; no clones sistemas completos sin necesidad. Separa motor/estado, entidades, UI, datos de criaturas/misiones y assets. Carga sprites desde archivos, usa capas de fondo/actores/efectos/UI y colisiones explícitas. Implementa fallback si algún asset no carga. Evita sobreingeniería y evita una gran reescritura sin explicación.
No te detengas después de proponer un plan o dejar una lista de tareas. Implementa el juego, ejecútalo y corrige los bloqueos que aparezcan. Si falta una referencia o hay una limitación, toma la decisión más razonable y sigue; registra la limitación exacta sin reemplazar lo solicitado por una maqueta.
Al terminar entrega en el repositorio:
* Aplicación funcional y ejecutable en el servidor.
* README breve con instalación/arranque/URL/controles.
* docs/ASSET_MANIFEST.md con nombre, origen, licencia/fuente, tamaño, uso y estado de cada asset; identifica los assets conceptuales que requirieron recorte/retrabajo.
* docs/PLAYTEST_REPORT.md con pruebas manuales ejecutadas en navegador/táctil y resultado de cada aceptación (evidencia concreta, no “se ve bien”).
* Capturas o grabación breve del juego en movimiento, combate, habilidad automática de Rúmbar, misión completada y estado tras recarga.
* Commit(s) claros en la rama de trabajo con lista de archivos y riesgos pendientes. No marques como terminado lo que no puedas ejecutar.
Prioridad absoluta: juego interactivo que se pueda jugar de principio a fin en el navegador, con arte y movimiento visibles. Si el trabajo excede una sesión, deja el juego corriendo y documenta exactamente lo que quedó implementado y lo próximo, pero no reemplaces el juego por una pantalla o simulador de botones.
S3: el simulador era una mierda, no sirve de referencia, quiero que hagas un juego bien basado en la documentación y lo que te pedi que hicieras en principio y ahora

S4: eres un creador de juegos experto adi que actua como tal y entregame un juego de buena calidad

## Tasks
T1 · S1/S2 · worker: production crops, animation and manifest · 37bb1ab
T2 · S2 · worker: adventure, battle, progress, tests · 22ba972
T3 · S1/S2 · worker: world rendering and effects · 08491e3
T4 · S1/S2/S3 · parent: playable interface and input · 909ba99
T5 · S1/S2/S4 · parent: browser verification, evidence, docs · this commit (test: record Waveshare playthrough and align encounter label)
## Log
L1: Las referencias y el prompt de Guardianes del Umbral están en esta carpeta de Google Drive:

Carpeta: https://drive.google.com/drive/folders/1f2YGCRqbYVgAtc2lhvUe6MHxJl4wmqX4
ZIP completo de artes y prompt v1.2: https://drive.google.com/file/d/1L798TiHhqwu9ydrYlmahvvnJR4p6x1by/view
Prompt completo: https://docs.google.com/document/d/1UQ4F0CztbC58Qj_KalJCZPssFavQDrmm/edit

Abre primero el prompt y revisa las imágenes del ZIP, en especial los mockups del reloj con exploración, menús, criaturas, diario, habilidades, combate y misión. Luego continúa la implementación del juego completo descrito allí, respetando el pixel art y el formato Waveshare 410 × 502.

No busques otro ZIP en el repositorio ni sustituyas estas referencias por las imágenes de una posada. Si Google Drive te muestra una pantalla de permisos, dime exactamente qué archivo no puedes abrir y qué acceso solicita; no afirmes que revisaste los artes si no pudiste verlos
L2: Prompt and ZIP accessible. Reviewed 00–11 and visual bible.
L3: el simulador era una mierda, no sirve de referencia, quiero que hagas un juego bien basado en la documentación y lo que te pedi que hicieras en principio y ahora
L4: eres un creador de juegos experto adi que actua como tal y entregame un juego de buena calidad
L5: Preserved previous work in abdbf39. Fresh UI uses 09–11, not the prior schematic scene. Chromium 158 launched from a temporary directory. Initial browser test failed as expected: old entry point had no game canvas.
L6: Los tres workers quedaron sin cuota después de escribir archivos. El coordinador verificó los 12 PNG con --check y corrigió la transformación de espejo del render. En Chromium se completó sin red la misión, la vuelta a la flor y el reinicio, con recarga conectada. La review del script de recorte está bloqueada por review-risk sin modelo (review-8705043c1c8deef7); no hubo ejecuciones.
L7: Victoria explícita, rescate, recarga, secreto y reinicio verificados en Chromium. Grabación de 87 cuadros y capturas en docs/evidence/v12. Sin prueba en hardware.
