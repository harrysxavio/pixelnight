---
name: pixel-night-walk
description: Crear, corregir y revisar ciclos de caminata y locomoción de Pixel Night por fotogramas, con referencias de identidad y apoyos separados. Usar también al corregir rigidez, patinaje o cambio de pierna.
---

# Marcha por fotogramas

Lee AGENTS.md y la guía de anatomía en docs/PIXEL_NIGHT_MARCHA_4X4.md o docs/PIXEL_NIGHT_CUADRUPEDO_4X4.md. Complementa guardianes-pixel-art. Trabaja desde la raíz.

## Antes de dibujar

Registra en el manifiesto del clip el personaje, sprite maestro, anatomía, perfil, ritmo, carga, mano ocupada, qué ya aprobó el usuario y qué se puede modificar. Identifica qué recurso carga web/world.mjs y qué módulo calcula la fase de ese actor. Distingue celda fuente y tamaño en pantalla.

Para el explorador Brasa lee docs/BRASA.md. El maestro Cobre en web/assets/hero-ember.png fija la identidad y docs/walk/feet.gif muestra la alternancia histórica. El nuevo diseño usa sus propias botas, 48 muestras y dos reposos. Para otros personajes elige su anatomía, longitud de zancada y capa de suelo antes de dibujar.

Para Brasa sigue docs/BRASA.md y pixel-night-motion antes de aplicar las fases genéricas. El generador procedural aprobado admite cambios de dibujo sin modificar la física.

## Construcción

1. Bloquea el ciclo entero primero. Traza cada pie de un color en una capa de control. Para bípedos marca F16 contacto D, F01 carga D, F04 máximo I, F08 contacto I, F09 carga I, F12 máximo D. Interpola mirando siempre anterior y siguiente, incluyendo F15–F16–F01–F02. Para otras anatomías define antes su orden de apoyos, sin imponer estas fases.
2. Dibuja siluetas de torso en carga, paso, impulso y contacto. Para el explorador, adelanta levemente el pecho para compensar la mochila, mantén la mirada al frente y relaja los hombros. En carga cede la pelvis, el pecho acompaña y la cabeza amortigua. En el paso recupera altura. Evita desplazar toda la figura como un bloque. Hombro cercano avanza cuando avanza la pierna lejana. Flexiona el codo, conserva el agarre y deja el farol colgar por gravedad.
3. Redibuja a mano o con herramienta de dibujo por cuadro las formas que cambian. Usa esqueleto o rig solo como guía. Evita recortes rotados, articulaciones circulares, torsos deformados por una onda y remuestreo de la misma pose como acabado. Fija la capa al broche. Dibuja pliegues que se comprimen y abren desde ese anclaje, con el borde siguiendo el cambio uno o dos cuadros después. La mochila sigue los tirantes con menos recorrido que la tela. Revisa huecos de axila, cintura y manos dobles.
4. Antes de detallar, reproduce la silueta y corrige fallos. Trabaja los intermedios defectuosos localmente y conserva las capas aprobadas. Si falta una herramienta de dibujo, declara el límite del resultado.

## Revisión y entrega

Exporta PNG RGBA 4×4 limpio, lámina F01–F16 y GIF real a velocidad normal y lenta. Izquierda por espejo sin invertir tiempo cuando lo permita la asimetría. Reproduce tres vueltas a cada velocidad. Examina también la escena 410×502 en ambos sentidos. Para cada apoyo mide x del punto de contacto en pantalla más desplazamiento de cámara, distinguiendo talón, planta y punta. Si deriva, sincroniza zancada y distancia. Compara máscaras solo si se exige preservar píxeles. En rediseños verifica el recorrido del apoyo y la alternancia.

Registra por separado PASS, FAIL o NOT_VERIFIED con evidencia para identidad, alternancia, apoyo en mundo, contrafase, peso del torso, tela, accesorios, pivote, cierre y reproducción. No codifiques PASS constante en el exportador. Una tira estática repetida no acredita reproducción. Corrige cada FAIL antes de sustituir un activo del juego.

## Pedido reutilizable

Usa $pixel-night-walk para [personaje] con [sprite maestro] y [referencia de marcha]. Conserva [partes aprobadas]. Anima [actitud, carga y accesorios] por fotogramas. Sigue la guía de su anatomía y entrega GIF, atlas y QA. Corrige las transiciones fallidas sin regenerar lo aprobado.

Referencias de estudio: https://www.slynyrd.com/blog/2024/5/24/pixelblog-50-human-walk-cycle y https://pubmed.ncbi.nlm.nih.gov/27705050/ . Se adapta el estudio de poses y tensión de la tela al ciclo de 16 cuadros del proyecto.