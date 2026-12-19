# Avatar v3 — marcha de 24 cuadros y resolución mayor

- `web/assets/hero-walk-v3.png`: 24 dibujos secuenciales, 128×128 por celda (3072×128). Orientación fuente a derecha; espejo de dibujo al caminar a izquierda. Exportación de una grilla 6×4 de arte generado para el proyecto. Recorte fijo, origen y baseline por fila, limpieza de alfa, vecino más próximo, paleta de 256 colores.
- `web/assets/hero-pose-v3.png`: ocho poses base de la referencia original, registradas en 128×128. Para reposo, inspección y reacción se usa la misma identidad y escala que la marcha.
- Tamaño de dibujo del avatar: 96×96 dentro del lienzo 410×502, mismo punto de apoyo y sin modificar las otras criaturas. El motor usa fase por distancia separada para 24 cuadros (11,5 unidades por ciclo completo). Si faltan archivos, mantiene el arte anterior.
- 24 cuadros únicos antes de exportación. Comparando las máscaras binarias de origen a 128×128, el último→primero cambia 311 píxeles, frente a una mediana de 530,5 y máximo de 1211 entre vecinos. Es una comprobación de continuidad de silueta, no una garantía de movimiento natural ni de rendimiento.
- GIF: `avatar-walk-v3-preview.gif`, exportado desde la tira cuantizada, a escala de juego de 96 px ampliada 3× y 35 ms por fotograma. Vista en sitio para inspección; no es captura del simulador.

Pendiente: prueba visual por el usuario en el simulador, avance a derecha e izquierda, arranque/frenado, cambios de dirección, relación con suelo/cámara y escala junto a compañeros. No se han probado el reloj físico ni FPS del dispositivo. La nueva resolución y el estándar de poses diferenciadas se aplicarán a cada personaje en su propia revisión.
