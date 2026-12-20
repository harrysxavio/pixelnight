# Pixel Night — ciclo de caminata bípeda lateral 4×4

**Versión 1.0 · 19-12-2026 · Guía para personajes bípedos de perfil**

## 1. Alcance

Esta guía define un ciclo de **16 cuadros para un personaje bípedo** que camina en un plano lateral, organizado en una cuadrícula de **4 columnas × 4 filas**. «4×4» describe la distribución de los cuadros; no significa cuatro direcciones, ni cuatro cuadros por dirección.

Se aplica a humanos y personajes bípedos humanoides. **No aplicar a cuadrúpedos**: para bestias de cuatro patas está [la guía cuadrúpeda](PIXEL_NIGHT_CUADRUPEDO_4X4.md), con anatomía, apoyos y secuencia propios. Esta guía tampoco sustituye un clip o manifiesto de personaje ya aprobado: documenta cómo construir un nuevo ciclo bípede 4×4.

## 2. Cámara y reglas que no cambian

- Mantener al personaje **de perfil mirando a la derecha** durante los 16 cuadros. No alternar frente, espalda, tres cuartos ni la dirección de cámara.
- Interpretar «pierna izquierda/derecha» y «brazo izquierdo/derecho» como lados anatómicos del personaje, no como lados de la pantalla.
- Usar la misma identidad, proporciones, vestuario, paleta, iluminación, tamaño de celda, línea de suelo y pivote en toda la hoja.
- No recentrar cada cuadro según el contorno visible. La posición del pivote y el suelo debe quedar fija; el cuerpo puede subir o bajar levemente por transferencia de peso.
- El pie de apoyo queda plantado mientras el cuerpo pasa sobre él. El pie libre se despega, despeja el suelo, avanza y desciende; no se arrastra.
- Coordinar brazos y piernas de forma contralateral: **cuando avanza la pierna izquierda, avanza el brazo derecho; cuando avanza la derecha, avanza el brazo izquierdo**.
- Es una caminata, no marcha militar ni carrera: flexionar la rodilla lo suficiente para pasar el pie, sin levantarla exageradamente ni introducir un salto involuntario.
- Para una variante que mire a la izquierda, reflejar el ciclo entero solo si vestuario, arma, cicatrices, luz y demás rasgos asimétricos admiten espejo. Nunca invertir el orden temporal para cambiar de dirección.

## 3. Pose inicial y lectura del atlas

F01 empieza con el **pie derecho adelante y el izquierdo atrás**. El brazo izquierdo está adelante y el brazo derecho atrás. El pie derecho recibe el peso mientras la pierna izquierda inicia su avance.

Leer por filas, de izquierda a derecha y de arriba abajo:

| Fila | Cuadros |
|---|---|
| 1 | F01, F02, F03, F04 |
| 2 | F05, F06, F07, F08 |
| 3 | F09, F10, F11, F12 |
| 4 | F13, F14, F15, F16 |

Los primeros ocho cuadros llevan la pierna izquierda desde atrás hasta el contacto delantero. Los siguientes ocho hacen lo mismo con la pierna derecha. F16 vuelve a la fase del pie derecho adelante y conduce al siguiente F01. No agregar un cuadro 17 que duplique F01: esa copia puede producir una pausa en cada vuelta.

## 4. Secuencia cuadro por cuadro

| Cuadro | Piernas, pies y peso | Brazos y torso |
|---|---|---|
| **F01** | Postura de partida: pie derecho adelante en contacto; pie izquierdo atrás, descargándose. | Brazo izquierdo adelante; derecho atrás. Torso estable, con inclinación natural. |
| **F02** | El pie derecho recibe peso y permanece plantado. El izquierdo comienza a despegar. | El brazo derecho avanza desde atrás; el izquierdo retrocede. Leve compresión del cuerpo. |
| **F03** | La rodilla izquierda se flexiona; el pie izquierdo se recoge y despeja el suelo. La pierna derecha sostiene el peso. | Ambos brazos se aproximan al centro en direcciones opuestas. |
| **F04** | La pierna izquierda alcanza el punto más alto de su oscilación, con flexión natural y el pie libre del suelo; no exagerar la altura de la rodilla. | El brazo derecho pasa por el centro hacia delante; el izquierdo pasa por el centro hacia atrás. |
| **F05** | El muslo izquierdo continúa hacia delante con la rodilla flexionada. La pierna derecha empieza el impulso desde el talón hacia la punta. | Continúa el braceo opuesto. El torso empieza a pasar sobre el apoyo derecho. |
| **F06** | La pierna izquierda avanza; la rodilla empieza a extenderse gradualmente. El pie derecho empuja sin patinar. | El brazo derecho sigue hacia delante; el izquierdo hacia atrás. |
| **F07** | El pie izquierdo desciende y prepara el contacto, sin atravesar el suelo. La derecha todavía sostiene parte del peso. | Brazos cerca de sus extremos: derecho delante, izquierdo atrás. El cuerpo no salta. |
| **F08** | El talón izquierdo toca el suelo delante. Comienza la transferencia de peso hacia la izquierda; la pierna derecha queda atrás. | Brazo derecho delante y brazo izquierdo atrás. El contacto se absorbe con suavidad. |
| **F09** | La pierna izquierda acepta el peso y su pie queda plantado. La derecha se descarga y prepara el despegue. | Los brazos empiezan a invertir su recorrido de forma gradual; no cambian de extremo en un solo cuadro. |
| **F10** | El pie derecho se libera del suelo; la rodilla empieza a flexionarse y avanzar. La izquierda sostiene el cuerpo. | El brazo izquierdo avanza desde atrás; el derecho retrocede desde delante. |
| **F11** | La pierna derecha pasa bajo el cuerpo, flexionada y despejando el suelo. El pie izquierdo permanece estable. | Los brazos se aproximan al centro. Leve paso del torso sobre la pierna izquierda. |
| **F12** | La pierna derecha llega al punto más alto de su oscilación, con flexión natural; no levantarla como marcha militar. | El brazo izquierdo pasa por el centro hacia delante; el derecho hacia atrás. |
| **F13** | El muslo derecho sigue hacia delante; la rodilla permanece algo flexionada. La pierna izquierda inicia el impulso desde el talón hacia la punta. | Continúa el braceo contralateral; el cuerpo no se inclina bruscamente. |
| **F14** | La pierna derecha comienza a extenderse y a descender. El pie izquierdo termina el impulso sin deslizarse. | El brazo izquierdo continúa hacia delante y el derecho hacia atrás. |
| **F15** | El pie derecho se acerca al suelo delante; preparar el contacto y conservar la longitud de la pierna. La izquierda queda atrás. | Brazos cerca de sus extremos: izquierdo delante, derecho atrás. |
| **F16** | El talón derecho contacta delante o queda en la fase inmediata previa al contacto, según el timing del clip. La izquierda queda atrás y lista para descargarse. | Brazo izquierdo delante y derecho atrás. Debe enlazar con F01 sin pausa; no duplicar exactamente los mismos píxeles de F01. |

Las poses de máximo avance y contacto son claves, no excusas para saltar entre posiciones. Los cuadros intermedios deben mostrar desplazamiento continuo de las articulaciones. En el contacto puede haber un momento breve de doble apoyo; durante la oscilación debe quedar claro qué pie sostiene el peso.

## 5. Brazos, manos y silueta en perfil

- El brazo que avanza es siempre el contrario a la pierna que avanza. Los dos brazos recorren arcos opuestos y pasan gradualmente por el centro.
- Mover el brazo desde el hombro; articular el codo y la muñeca con continuidad. No desplazar solo la mano ni alargar o acortar el brazo entre cuadros.
- En perfil, separar visualmente los brazos cercano y lejano lo justo para que se entienda cuál está delante. La oclusión puede ocultar partes, pero no debe crear manos duplicadas, manos que saltan de lado ni cambios de vestuario.
- Si el personaje lleva un objeto, conservarlo en la misma mano y mantener el agarre. Reducir el braceo de ese brazo si corresponde; no intercambiar el objeto durante el ciclo.

## 6. Flujo de creación

1. Recuperar el sprite maestro autorizado y fijar identidad, vista, tamaño, pivote y línea de suelo. Si falta la referencia aprobada, no inventar otro diseño.
2. Crear una guía de 16 celdas y marcar F01–F16 temporalmente para que cada cuadro se pueda revisar sin confusión.
3. Bloquear primero las poses de contacto F01/F08/F16 y los puntos altos F04/F12. Después crear las transiciones, manteniendo continuidad con el cuadro anterior y el siguiente.
4. Dibujar o corregir las poses usando el mismo maestro. No pedirle al generador 16 ilustraciones independientes y asumir que forman una animación. Si una generación de la hoja completa deriva en anatomía, identidad o alineación, corregir los cuadros defectuosos antes de exportar.
5. Revisar primero la lámina numerada, luego exportar la hoja limpia. Los números de revisión no quedan horneados en el arte final.
6. Generar un GIF real a partir de las 16 celdas y sus duraciones. Registrar el tiempo por cuadro; elegirlo con la velocidad del personaje y la distancia de zancada en mente. No acelerar el GIF para esconder contactos deficientes.
7. Probar el ciclo en la escena del juego a tamaño real, con el personaje desplazándose. El pie apoyado debe permanecer estable respecto al suelo; sincronizar el movimiento del sprite con la velocidad del juego.

## 7. Criterios de aceptación

- [ ] Hay exactamente 16 celdas válidas en orden row-major, sin cuadros vacíos, duplicados por error ni texto incrustado en la exportación final.
- [ ] La cámara permanece de perfil y el personaje conserva identidad, escala, vestuario, paleta, luz, pivote y línea de suelo.
- [ ] La pierna izquierda avanza en F01–F08; la derecha en F09–F16. No se intercambian los lados anatómicos.
- [ ] Los brazos se coordinan en contrafase con las piernas y pasan por el centro de forma gradual.
- [ ] Se distingue el pie de apoyo del pie oscilante. No hay patinaje de apoyo, pie que atraviesa el piso, piernas fusionadas o salto accidental.
- [ ] Rodillas, codos y muñecas articulan sin cortes; las longitudes y volúmenes se mantienen reconocibles.
- [ ] F16→F01 cierra el ciclo sin salto ni pausa. No se usa un duplicado idéntico al final para simular cierre.
- [ ] Se inspecciona cada cuadro a escala nativa y el GIF a velocidad normal y lenta durante al menos tres vueltas.
- [ ] Cuando corresponde, se prueba también en la escena de 410×502, con avance real y ambos sentidos de desplazamiento.
- [ ] Los controles se marcan PASS, FAIL o NOT_VERIFIED. Si el GIF no se reprodujo, la continuidad temporal queda NOT_VERIFIED; no se afirma que fue revisada.

## 8. Entrega

Entregar:

- Hoja PNG transparente de 4×4, sin numeración de revisión.
- Lámina de revisión numerada F01–F16.
- GIF reproducible con 16 cuadros y duraciones verificadas.
- Metadatos del atlas: ancho y alto de celda, filas, columnas, orden, pivote, duración por cuadro, modo de bucle, dirección y política de espejo.
- Resultado de QA por control; separar la inspección estática de la validación del GIF y de la prueba dentro del juego.

**Importante:** la guía especifica cómo crear y revisar el movimiento; no aprueba por sí sola un arte, un personaje ni una animación. Para cuadrúpedos, seguir la [guía cuadrúpeda](PIXEL_NIGHT_CUADRUPEDO_4X4.md), no esta secuencia.
