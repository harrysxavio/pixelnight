# Brasa · marcha del explorador

El usuario descartó el montaje de recortes. Este clip sustituye las botas fotográficas de referencia por formas originales. Conserva la alternancia. Es una propuesta pendiente de evaluación artística. La hoja histórica de pies ilustra el ritmo, no obliga a reutilizar píxeles para este rediseño.

## Reproducir
Desde la raíz con Node y @napi-rs/canvas disponible, ejecutar `node tools/animation/build-ember.cjs`. Comparar hero-ember.png con web/assets/hero-ember.png antes de copiar. El juego solo consume PNG. Celdas de 80×80, ancla (40,80), tira de 48 cuadros y dos de reposo. Las acciones especiales mantienen el arte previo.

## Construcción reutilizable
1. Fijar primero tamaño y velocidad en pantalla. Identificar la capa bajo los pies. En el sendero el terreno se dibuja con -pan, por eso la ubicación del héroe sobre la pintura es player + pan. La cámara de los objetos usa otra escala.
2. Dibujar un apoyo. Mantener el talón o la punta en el mismo punto del terreno mientras se mueve el cuerpo. El contacto derecho ocurre en 0, el izquierdo en 24. Los cuadros 0–2 ruedan sobre talón, 3–14 apoyan planta, 15–28 levantan talón, 29–47 recuperan el pie por delante. Para una lámina 4×4 tomar un cuadro cada tres. La tira completa añade intermedios. No invertir el tiempo al girar.
3. Para un ciclo de L píxeles y N cuadros sumar abs(delta sobre terreno) × N / L. En Brasa L=N=48. Con SPEED=15, fuera del paneo se recorren 60 px/s y durante el paneo unos 34,2. La cadencia varía; si parece lenta en el centro, diseñar una variante con paso corto. Mantener quieta la fase al parar. Reiniciar ante teletransporte o cambio de sala.
4. Dibujar volúmenes continuos en cada muestra, con el codo en contrafase, la cabeza amortiguada, el broche fijo y el borde de la capa retrasado. Personalizar estos parámetros. Para cuadrúpedos definir cuatro fases de apoyo según especie. No heredar los 24 cuadros de desfase del bípedo.
5. Revisar por separado en ambos sentidos. Medir posición de contacto sobre la pintura y registrar desvío, inspeccionar cruce y cierre durante tres ciclos, además de arrancar, parar y girar. No aprobar por cantidad de cuadros.

## Evidencia y límites
Se renderizaron 240 muestras con createWorld, estado aislado de exploración y canvas de Node a 410×502. Se inspeccionaron imágenes de ambas direcciones. Pendientes reproducción humana, medición de deriva subpíxel, transiciones a acciones, navegador y hardware. Los GIF de demostración no son dependencias del juego.

Referencias de construcción y pliegues: https://animation.monmouth.edu/instruct/animation/walk-cycle/ y https://www.slynyrd.com/blog/2024/5/24/pixelblog-50-human-walk-cycle