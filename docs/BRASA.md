# Brasa · marcha del explorador

Marcha aprobada. Cobre cambia vestuario y silueta. Se conserva el movimiento de Brasa. La hoja histórica de pies sirve para estudiar alternancia. El maestro actual es web/assets/hero-ember.png.

## Reproducir
Desde la raíz con Node y @napi-rs/canvas disponible, ejecutar `node tools/animation/build-ember.cjs`. Comparar hero-ember.png con web/assets/hero-ember.png antes de copiar. El juego solo consume PNG. Celdas de 80×80, ancla (40,80), tira de 48 cuadros y dos de reposo. El mismo comando genera ember-actions.png (160×80, inspección y reacción, índices 0 y 1). Copiar ambas salidas a web/assets tras revisar.

## Construcción reutilizable
1. Fijar primero tamaño y velocidad en pantalla. Identificar la capa bajo los pies. En el sendero el terreno se dibuja con -pan, por eso la ubicación del héroe sobre la pintura es player + pan. La cámara de los objetos usa otra escala.
2. Dibujar un apoyo. Mantener el talón o la punta en el mismo punto del terreno mientras se mueve el cuerpo. El contacto derecho ocurre en 0, el izquierdo en 24. Los cuadros 0–2 ruedan sobre talón, 3–14 apoyan planta, 15–28 levantan talón, 29–47 recuperan el pie por delante. Para una lámina 4×4 tomar los índices 3,6,…,45,0 para que los contactos queden en F08 y F16. La tira completa añade intermedios. No invertir el tiempo al girar.
3. Para un ciclo de L píxeles y N cuadros sumar abs(delta sobre terreno) × N / L. En Brasa L=N=48. Con SPEED=15, fuera del paneo se recorren 60 px/s y durante el paneo unos 34,2. La cadencia varía; si parece lenta en el centro, diseñar una variante con paso corto. Mantener quieta la fase al parar. Reiniciar ante teletransporte o cambio de sala.
4. Dibujar volúmenes continuos en cada muestra, con el codo en contrafase, la cabeza amortiguada, el broche fijo y el borde de la capa retrasado. Personalizar estos parámetros. Para cuadrúpedos definir cuatro fases de apoyo según especie. No heredar los 24 cuadros de desfase del bípedo.
5. Revisar por separado en ambos sentidos. Medir posición de contacto sobre la pintura y registrar desvío, inspeccionar cruce y cierre durante tres ciclos, además de arrancar, parar y girar. No aprobar por cantidad de cuadros.

## Evidencia y límites de la versión inicial
Se renderizaron 240 muestras con createWorld, estado aislado de exploración y canvas de Node a 410×502. Se inspeccionaron imágenes de ambas direcciones. Pendientes reproducción humana, medición de deriva subpíxel, transiciones a acciones, navegador y hardware. Los GIF de demostración no son dependencias del juego.

Referencias de construcción y pliegues: https://animation.monmouth.edu/instruct/animation/walk-cycle/ y https://www.slynyrd.com/blog/2024/5/24/pixelblog-50-human-walk-cycle

## Cobre · 20 de diciembre de 2026

Se actualizan pelo, capa bordada, lino y bufanda. Se mantienen trackFootfall, cámara y amplitud de las piernas durante la marcha. Las dos acciones usan una tira separada. La [hoja de poses](Cobre-4x4.png) es de consulta.

Se compararon las filas locales 68–79 de las 50 celdas RGBA contra el maestro anterior y coincidieron. Las filas superiores incluyen la nueva tela. Se renderizaron 240 muestras en Canvas de Node, con desplazamiento a ambos lados. Pendientes la evaluación visual de Cobre por el propietario, la interacción en navegador y el reloj físico.
## Ámbar

El generador ahora necesita art-source/brasa.png. Integra el perfil ilustrado y detalles de tela, bolso y latón. Las filas 65 a 79 de las 50 celdas coinciden con la versión bb240a4. Para revisar usa [movimiento y entorno](MOVIMIENTO_Y_ENTORNO.md).
