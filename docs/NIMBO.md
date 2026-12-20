# Nimbo · diseño original rechazado

**Decisión del propietario.** Esta versión se conserva como registro técnico. No usar como referencia positiva, plantilla de nuevos personajes o base visual del próximo droide. No está autorizada como personaje definitivo.

[Comparación de diagnóstico](art/nimbo-revision.png). El visor frontal centrado, hombros simétricos y pies paralelos dificultan leer la dirección. Bandas uniformes de gris y bordes repetidos simplifican el volumen frente a las placas de Rúmbar. La función defensiva apenas se distingue en la silueta. Compartir el turquesa y ámbar no basta. La siguiente propuesta debe partir de otra silueta y superar [la revisión de estilo](../.agents/skills/pixel-night-estilo/SKILL.md) antes de animarse.

## Descripción histórica

Nimbo es el nombre de trabajo de un pequeño droide guardián. Tiene cabeza ancha, ojos turquesa, antena ámbar, placas redondeadas y un protector sin filo. La silueta mantiene un tono amistoso aunque sugiera una función defensiva. Su acabado usa luz fría arriba, contorno violeta y reflejos breves, junto al tamaño de celda de Rúmbar, Tizara y Velaria.

![Nimbo comparado a escala con los tres modelos aprobados](art/nimbo-canon-comparison.png)

## Alcance de integración

- El renderizador `web/world.mjs` carga el arte y puede dibujar a Nimbo cuando el grupo de la escena lo contiene.
- `web/nimbo-preview.html` usa el renderizador del juego con un estado temporal aislado. Permite caminar, explorar, proteger, saludar y activar movimiento reducido.
- El sendero de la vista es solo un banco visual. No asigna a Nimbo a una zona, rescate, misión, historia, atributos, partida guardada ni grupo inicial.
- El gesto protector y el escudo del banco visual no infligen daño ni cambian el estado de la aventura.
- `web/habitat.mjs` dibuja una señal tenue al apoyar el pie: dos granos cortos en suelo firme o una onda pequeña al pasar por el vado. Son efectos visuales y se detienen al dejar de caminar.

## Arte y movimiento

Los maestros son `web/assets/nimbo.png` (8 celdas) y `web/assets/nimbo-walk.png` (16 celdas), ambos RGBA de 80×80 por celda, ancla lógica `(40,80)`, orientación nominal hacia la derecha con lectura frontal deficiente. El juego refleja el personaje al girar; conserva el orden de marcha.

La marcha aplica a un bípedo el principio físico aprobado en Brasa: fase por distancia del suelo, incluyendo el desplazamiento del fondo. Un ciclo de Nimbo recorre 48 px; cada uno de los 16 cels se muestrea a 3 px. El pie izquierdo contacta en F08 y el derecho en F16. El apoyo se mide por separado para este actor. La hoja está hecha de poses completas, con contramovimiento corto de brazos y elevación pequeña del pie en balanceo.

La hoja quieta contiene:

| Cel | Acción |
|---:|---|
| 0–1 | Reposo y parpadeo |
| 2 | Curiosidad |
| 3 | Protección |
| 4 | Saludo |
| 5 | Sorpresa |
| 6 | Exploración |
| 7 | Alegría |

La fuente original, repetible, es `tools/animation/build-nimbo.py`; requiere Pillow. No usa imágenes, servicios externos ni material de franquicias. Las hojas de contacto son referencias visuales, no recursos cargados por el runtime.

## Revisión y límites

`test/world.test.mjs` comprueba que la marcha consume distancia, mantiene el ancla del pie, no invierte la secuencia al girar y selecciona las tres poses de prueba. `test/habitat.test.mjs` comprueba la respuesta del suelo y del vado. Las hojas comparativas y la animación se guardan en [`docs/art/`](art/).

La vista del navegador y el reloj físico 410×502 quedan pendientes de una prueba humana. No se ha asignado ni aprobado el nombre definitivo, el lugar en la historia ni un rol real de combate.
