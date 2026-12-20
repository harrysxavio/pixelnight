# Pixel Night — guía maestra de caminata cuadrúpeda lateral 4×4
**Versión 1.1 · 19-12-2026 · Referencia para bestias terrestres de cuatro patas**

## 1. Uso y alcance
Guía de planificación para crear una caminata lateral en un plano de juego para un cuadrúpedo de anatomía mamífera. Define una secuencia genérica de cuatro apoyos y 16 dibujos que pueden organizarse en atlas 4 columnas × 4 filas. La lámina asociada es un **diagrama de bloqueado**, no arte final ni modelo de anatomía específico.

Debe escogerse y anotarse primero el animal/arquetipo visual (canino/felino, ungulado, reptiliano, criatura fantástica) y el patrón de marcha. La secuencia de apoyos de esta guía corresponde a una **caminata lateral de cuatro tiempos** frecuente en mamíferos terrestres: posterior derecha (PD), anterior derecha (AD), posterior izquierda (PI), anterior izquierda (AI). El patrón cambia según especie, velocidad, terreno y estilo. Los primates y otras anatomías pueden emplear secuencia diagonal; los cuadrúpedos también pueden trotar o pacear. No mezclar sus ritmos en una animación que pretende ser una sola caminata. Fuentes biomecánicas describen la secuencia lateral como frecuente, pero señalan patrones alternativos. Fuentes: [análisis de gaits cuadrúpedos](https://pmc.ncbi.nlm.nih.gov/articles/PMC7805771/) y [estudio de locomoción cuadrúpeda](https://journals.physiology.org/doi/full/10.1152/jn.01073.2004).

## 2. Referencia visual
![Diagrama de fases y apoyos de caminata cuadrúpeda](assets/Pixel_Night_Cuadrupedo_Marcha_4x4.png)

[Ver el GIF del esqueleto caminando (16 cuadros en bucle)](assets/Pixel_Night_Cuadrupedo_Marcha_4x4.gif). El GIF declara en cada cuadro qué patas están en apoyo y cuáles oscilan; sirve para revisar el ritmo y la continuidad antes de dibujar el arte final.

Azul = lado cercano a cámara; naranja = lado lejano; verde = pata que hace contacto en ese cuadro; gris = pie en fase de apoyo. El cuerpo permanece de perfil orientado a la derecha. PD/PI son patas posteriores derecha/izquierda; AD/AI, patas anteriores derecha/izquierda. La lectura es por filas de izquierda a derecha y de arriba abajo; F16 regresa a F01.

**Cómo interpretarlo:** cada pata tiene su propia fase. Se muestran cuatro contactos escalonados, aproximadamente un cuarto de ciclo aparte, y alrededor de 10/16 cuadros de apoyo por pata como punto de partida visual. La pata en apoyo se ancla al mundo mientras el cuerpo pasa sobre ella; el resto del cuerpo y la extremidad avanzan con respecto a la cámara. La lámina reduce la geometría para enseñar fases: ajusta los ángulos de articulación al diseño aprobado. El porcentaje exacto de apoyo no es una constante universal y debe ajustarse al animal y a la velocidad.

## 3. Nombres anatómicos: no reutilizar las rodillas humanas
Usar por lado una cadena anterior **escápula/hombro → codo → carpo/muñeca → dedos/pezuña**, y una posterior **pelvis/cadera → rodilla (stifle) → corvejón (hock/tarso) → menudillo → dedos/pezuña**. Los nombres exactos varían según taxón y diseño. En un perro, la rodilla posterior flexiona hacia delante y el corvejón se proyecta hacia atrás; el codo anterior y el carpo también tienen direcciones propias. No dibujar cuatro copias de una pierna humana, ni flexionar todas las articulaciones en la misma dirección. Referencia educativa de animación enfatiza distinguir anatomía canina de humana. [Animation Mentor](https://www.animationmentor.com/blog/tutorial-how-to-animate-a-quadruped-walk-cycle/).

En sprite pequeño los segmentos pueden simplificarse, pero conserva para cada pata: articulaciones identificables, longitud de segmento estable, punto de apoyo, pata cercana/lejana y continuidad temporal. La pezuña, garra o almohadilla rota alrededor de su contacto, no se desliza sin motivo.

## 4. Ciclo de 16 cuadros
Cuatro eventos de contacto se espacian a intervalos de cuatro cuadros como **bloqueado inicial**. Para una secuencia lateral base: F01 PD, F05 AD, F09 PI y F13 AI. F16 debe conducir a F01 sin pausa. Entre contactos están las fases de carga, apoyo, paso, elevación y precontacto. Los eventos son claves de timing, no implican que todas las articulaciones golpeen el suelo simultáneamente ni que el intervalo sea universal.

| Cuadros | Enfoque / evento | Acción legible |
|---|---|---|
| 01–04 | PD establece apoyo | Contacto → carga; PD acepta peso, columna absorbe; las otras patas sostienen o avanzan coordinadas. |
| 05–08 | AD establece apoyo | Transfiere carga progresivamente; evitar que AD llegue como salto rígido. El tronco cruza sobre apoyos activos. |
| 09–12 | PI establece apoyo | Refleja el lado contrario con asimetrías naturales de la especie; PI absorbe peso mientras la pata libre avanza. |
| 13–16 | AI establece apoyo | Completa la secuencia; recuperar con claridad silueta y fase inicial en F01. |

Las cuatro patas no se mueven en espejo perfecto dentro de cada cuadro: cada una tiene su arco y su retardo. Al bloquear, comprobar primero los cuatro contactos y sus cuadros; después completar posiciones intermedias. La caminata común de cuatro tiempos conserva al menos un apoyo y suele tener varios pies en el suelo. No insertar cuadros con las cuatro patas suspendidas; sería carrera, salto o una pose estilizada deliberada, no esta caminata.

## 5. Contrato cuadro por cuadro (F01–F16)

En la tabla: PD/AD/PI/AI son posteriores derecha, anterior derecha, posterior izquierda y anterior izquierda. **A** = apoyo (pie fijo al mundo), **O** = oscilación (pie avanza y despeja suelo), **C** = contacto nuevo en ese cuadro. El reparto A/O usa 10/6 cuadros por pata; esta es una plantilla inicial determinista que evita vuelo. La fase exacta de carga/descarga se adapta al volumen de cada criatura.

| F | PD | AD | PI | AI | Regla visual del cuadro |
|---|---|---|---|---|---|
| 01 | C/A | O | A | A | PD aterriza. AD ya está oscilando y debe llegar delante de PD sin cruzar su carril. |
| 02 | A | O | A | A | PD sostiene; AD continúa su arco hacia delante. Mantener el tronco estable. |
| 03 | A | O | O | A | PI despega mientras AD avanza; separar ambos arcos en el perfil. |
| 04 | A | O | O | A | AD se acerca a plantar; no extender la pata a través de PD. |
| 05 | A | C/A | O | A | AD contacta. Mantener PD plantada y transferir carga gradualmente. |
| 06 | A | A | O | A | AD soporta. PI oscila hacia su próxima huella sin tocar otra pata. |
| 07 | A | A | O | O | PI y AI oscilan en fases distintas; no sincronizarlas. |
| 08 | A | A | O | O | AD continúa en apoyo; preparar PI para contacto, despejar el suelo. |
| 09 | A | A | C/A | O | PI contacta; sus apoyos no deben cortar visualmente la pata delantera. |
| 10 | A | A | A | O | Transferencia a PI; AI termina su arco hacia delante. |
| 11 | O | A | A | O | PD inicia oscilación. Conservar apoyo AD y PI. |
| 12 | O | A | A | O | PD/AI oscilan en carriles distintos; no colisionan ni se fusionan. |
| 13 | O | A | A | C/A | AI contacta; se completa la secuencia de cuatro apoyos. |
| 14 | O | A | A | A | Transferir el peso a AI; mantener PI en su huella. |
| 15 | O | O | A | A | AD inicia oscilación; piernas cercanas/lejos usan oclusión estable. |
| 16 | O | O | A | A | PI/AI sostienen. F16→F01: AD avanza a su contacto próximo; no cruza PD. |

**Reglas que deben cumplirse en cada cuadro:** (1) mostrar estado A/O de cada pata conforme a la tabla; (2) ningún pie marcado A se desplaza en coordenadas de mundo; (3) ninguna pata O atraviesa el suelo ni se vuelve rígida; (4) al menos una pata sostiene peso, aquí varias, por lo que no hay suspensión accidental; (5) articulaciones y longitudes se mantienen reconocibles; (6) cuerpo responde a la distribución de apoyos; (7) lado cercano/lejos y oclusión permanecen constantes; (8) accesorios y silueta no parpadean; (9) F16→F01 cierra con cadencia continua; (10) revisar el GIF a velocidad real y además dentro del juego. La marca C describe el inicio de apoyo: el siguiente cuadro es ya apoyo con transferencia de carga.

## 6. Fases de cada pata
1. **Contacto:** dedos/pezuña tocan el suelo en la posición adelantada propia del lado; rodar según anatomía (talón humano no aplica a la mayoría de cuadrúpedos).
2. **Carga:** flexión de articulaciones y asentamiento. La pata recibe peso; el hombro/cadera correspondiente responde.
3. **Apoyo medio:** el pie queda relativamente fijo en mundo mientras el tronco avanza. No animar el pie con traslación idéntica al cuerpo o patinará.
4. **Despegue:** liberar el pie con una acción clara, con extensión o flexión según el diseño y sin atravesar suelo.
5. **Oscilación inicial:** recoger la pata; elevar dedos lo suficiente para despejar el piso. El arco no debe parecer una pata rígida que se arrastra.
6. **Oscilación media/final:** avanzar hacia contacto siguiente, frenar antes de plantar. Mantener longitud y volumen del segmento.

## 7. Cuerpo, equilibrio y acciones secundarias
- **Pecho y pelvis:** trasladan el peso entre patas de apoyo, con balanceo lateral pequeño; contrarrotación sutil de cintura escapular y pelvis puede dar vida.
- **Altura:** hundimiento leve en carga y elevación durante el paso, sin “bote” de carrera. Regular amplitud por peso/tamaño; la criatura pequeña puede ser más elástica.
- **Cabeza/cuello:** mantienen la línea de visión y absorben el movimiento con retardo discreto. No hacerla rebotar independientemente en cada cuadro.
- **Cola, orejas, melena, caparazón u objetos:** siguen el cuerpo con desfase secundario corto, sin deformar su identidad ni tapar los contactos clave.
- **Oclusión:** separar patas delantera/posterior en profundidad. Dibujar normalmente lado lejano primero, torso y lado cercano encima; invertir orden local si la pose/canon lo requiere. El contraste puede diferenciar lados sin cambiar su tamaño anatómico.
- **Accesorios:** conservar anclaje, volumen y lado. Reflejar horizontalmente puede intercambiar cicatrices, cuernos asimétricos, arneses y fuentes de luz; generar variante de dirección cuando el arte no deba espejarse.

La importancia del cambio de peso, el trabajo coordinado de los pares delantero/trasero y la acción secundaria se destaca también en el material didáctico de Toon Boom. [Toon Boom Learn Portal](https://learn.toonboom.com/modules/four-legged-walk-cycle-animation/topic/four-legged-walk-basics).

## 8. Variantes de marcha: registrar antes de dibujar
| Patrón | Relación simplificada de contactos | Uso como referencia |
|---|---|---|
| Caminata lateral de cuatro tiempos | PD → AD → PI → AI (o secuencia equivalente rotada) | Base de esta guía; contactos separados y ritmo caminante. |
| Caminata de secuencia diagonal | Un posterior precede al anterior opuesto | Algunos primates y anatomías; no asumir que todos los cuadrúpedos usan lateral. |
| Trote | Pares diagonales coordinados | Gait diferente, cadencia más rápida; normalmente 2-beat y suspensión depende de estilo/velocidad. |
| Pace | Pares ipsilaterales coordinados | Patrón distinto, utilizado por algunas especies/velocidades. |

La terminología y las relaciones de fase se describen en análisis de gaits cuadrúpedos; la secuencia debe adaptarse a criatura y velocidad, no presentarse como regla única de toda bestia. [Wilson et al.](https://pmc.ncbi.nlm.nih.gov/articles/PMC7805771/).

## 9. Convención de atlas y del motor
- Cuadrícula de 4×4, 16 celdas idénticas, orden row-major. Mismo pivote de suelo, escala y encuadre en los 16 cuadros; no autocentrar cada silueta por bounding box.
- Una dirección maestra hacia la derecha. Hacia la izquierda, mantener el orden de tiempo y reflejar horizontalmente si el diseño lo permite; no reproducir cuadros al revés para cambiar dirección.
- Incluir margen para orejas, cola, melena y patas en extensión. Aumentar celda si la silueta se corta; no comprimir al animal.
- Cada asset requiere manifest con ancho/alto de celda, orientación, frame rate, pivote, número y orden de cuadros, patrón de gait, pata iniciadora, escala y política de flip.
- Especificar tiempo por cuadro en el manifest y comprobarlo en el dispositivo. 70 ms es solo punto de partida del ciclo bípede previo; no copiarlo automáticamente: una bestia más pesada puede necesitar más duración.
- Pixel art nativo, escalado nearest-neighbor; controlar grosor de contorno y tamaño de pixel. Separar cuerpo, equipo y efectos cuando el juego los anime independientemente.

## 10. Proceso de creación repetible
1. Identificar especie/arquetipo, tamaño, postura (plantígrado/digitígrado/ungulígrado), número de articulaciones y patrón de gait de la criatura.
2. Dibujar una ficha lateral quieta con puntos de hombro, codo, carpo, cadera, stifle, hock, tobillo/menudillo y pies. Acordar plano de cámara y pivote.
3. Marcar la pista temporal de 16 cuadros para cada pata con estados apoyo/oscilación y cuadros de contacto. Confirmar apoyo múltiple y ausencia de vuelo antes de refinar.
4. Bloquear los cuatro contactos, después cargar, pasar, despegar y balancear. Mantener los pies apoyados en coordenadas de mundo; no confundir traslación de cuerpo con movimiento del pie.
5. Añadir peso de pecho/pelvis, cabeza y cola. Ajustar fases delantero/trasero y asimetrías particulares de la especie.
6. Dibujar silueta y volúmenes siguiendo el esqueleto aprobado; aplicar orden de oclusión y accesorios.
7. Probar tres vueltas a velocidad real, lenta y al cambio de dirección sobre fondo con movimiento. Evaluar primero tamaño real de juego.
8. Guardar atlas, manifest y ficha de gait junto al recurso; documentar cualquier desviación para que artistas y runtime usen una misma interpretación.

## 11. Criterios de aceptación
- [ ] Se identifica qué patrón se está animando y qué pata inicia el ciclo.
- [ ] Los contactos siguen el orden documentado; F16→F01 cierra sin salto, pausa o cambio accidental de gait.
- [ ] Hay al menos una pata de apoyo en cada cuadro de caminata; no aparece suspensión de carrera involuntaria.
- [ ] Los pies permanecen quietos en coordenadas de mundo durante apoyo (tolerancia artística de 1 px en escala final salvo estilización aprobada).
- [ ] Cada pata flexiona según la anatomía; codo/carpus y stifle/hock no son articulaciones intercambiadas.
- [ ] Al caminar el cuerpo transfiere peso entre apoyos; pecho y pelvis no flotan o se balancean sin relación con patas.
- [ ] No hay patas fusionadas, cruces ambiguos, cambios de longitud, vibración de contorno o piezas cortadas.
- [ ] Cabeza, cola, orejas y equipo mantienen identidad y seguimiento continuo.
- [ ] Encadre, pivote, tamaño de celda, transparencias y timing coinciden con el manifest.
- [ ] Ambos sentidos de desplazamiento se revisan dentro del juego; simetrías/elementos laterales tienen variante adecuada.
- [ ] El GIF/preview no reemplaza la validación del ciclo en runtime y a tamaño real.

## 12. Evaluación del primer prototipo y corrección de carriles

La primera previsualización del esqueleto se rechaza como referencia anatómica: los pies se acercaban demasiado y las cadenas de patas se cruzaban en cuadros como F16. La causa era el mismo rango de avance aplicado a patas delanteras y traseras, más rodillas/corvejones puestos sin resolver el espacio que ocupan las cadenas. El orden de los contactos por sí solo no garantiza una pose legible.

En esta revisión se separan las huellas por función: las patas traseras tienen su propia zona de alcance detrás de la pelvis; las delanteras se desplazan en torno a los hombros. Cada pie mantiene su punto de apoyo durante stance, y durante swing avanza en arco hacia **su** próxima huella, sin atravesar la otra extremidad. En perfil, las patas del lado lejano se dibujan detrás y pueden ocluirse parcialmente, pero no deben parecer que chocan: mantener color/valor y orden de capas consistentes. Revisar todos los pares potencialmente cercanos (PD↔AD, PI↔AI y patas diagonales) tanto en el cuadro actual como en sus vecinos inmediato anterior y siguiente.

**Control temporal obligatorio:** para cada pata, anotar su huella de contacto, los cuadros de apoyo y despegue, trayectoria de swing y siguiente huella. Comparar F(n−1), Fn y F(n+1) en tira u onion-skin. Aprobar el loop solo si los puntos del pie, rodilla/stifle, corvejón/carpus, hombro/cadera y torso describen arcos continuos; no aceptar 16 poses aisladas que solo se vean bien individualmente. No asumir que “misma pata adelante” equivale a la misma pose si cambió el peso o fase del cuerpo.

## 13. Comparación con prácticas de videojuegos

Esto no copia sprites ni personajes concretos. Toma decisiones de producción que se pueden observar en el medio:
- En *Ori and the Blind Forest*, los materiales de GDC describen una producción de animación dibujada a mano con muchos cuadros y una tubería enfocada en expresión y lectura. Aplicación aquí: priorizar silueta y arcos legibles a escala de juego, y probar el ciclo en contexto. [GDC 2015: The Animation Process of Ori & The Blind Forest](https://www.youtube.com/watch?v=m8lOwrWNbEY).
- En *Rain World*, el método de patas procedurales descrito por “So you wanna gamedev” conserva la huella hasta que el cuerpo se desplaza lo suficiente para iniciar un paso. Aplicación aquí: durante apoyo, bloquear el pie en mundo; al despegar, darle un arco deliberado a su próxima huella. No es el mismo método técnico: Pixel Night mantiene un atlas de 16 cuadros. [So you wanna gamedev: Procedural legs](https://soyouwannagame.dev/watch/procedural-legs).
- La guía de producción de Game Developer propone estudiar referencias cuadro por cuadro, fijar patrón de apoyos y relacionar separación de huellas con longitud de zancada. Aplicación aquí: una tabla de contactos primero, dibujos después. [Game Developer: Animating Four-Legged Beasts](https://www.gamedeveloper.com/art/animating-four-legged-beasts).

## 14. Fuentes consultadas
- Animation Mentor, Don Kim, [Tutorial: How to Animate a Quadruped Walk Cycle](https://www.animationmentor.com/blog/tutorial-how-to-animate-a-quadruped-walk-cycle/), 2025. Anatomía, peso, bloqueo y acción secundaria.
- Toon Boom Learn Portal, [Four-legged Walk Basics](https://learn.toonboom.com/modules/four-legged-walk-cycle-animation/topic/four-legged-walk-basics). Coordinación por pares, fases de contacto y paso, acción de cabeza/cola.
- Wilson et al., [Linking Gait Dynamics to Mechanical Cost of Legged Locomotion](https://pmc.ncbi.nlm.nih.gov/articles/PMC7805771/). Revisión de secuencias de apoyo y distintos gaits de cuadrúpedos.
- Hildebrand et al., [Kinematic and EMG determinants in quadrupedal locomotion](https://journals.physiology.org/doi/full/10.1152/jn.01073.2004). Ejemplo de secuencia diagonal en primates y variación con la velocidad.
- Utrecht University repository, [Biomechanics of the hind limb of the horse and dog](https://objects.library.uu.nl/download/20.500.14918-33361/fulltext). Secuencia lateral de apoyo en caballo/perro y anatomía locomotora.

**Alcance y límites:** la guía define una plantilla técnica genérica de caminata lateral para cuadrúpedo mamífero y un método para adaptarla. La lámina es un esqueleto gráfico deliberadamente simplificado, no una representación validada de un animal concreto. No define canon, especie o diseño de las bestias de Pixel Night; validar cada criatura con referencias anatómicas de su tipo y con el custodio de arte antes de aprobar sus sprites.
