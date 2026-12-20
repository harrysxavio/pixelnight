# Rúmbar, Tizara y Velaria en escena

Arte de Pixel Night generado a partir de docs/Canon.png para uso del proyecto. Los originales aprobados siguen disponibles. Los maestros de poses están en art-source/trio.png y art-source/pasos.png. El primero contiene cuatro dibujos por especie. El segundo contiene ocho dibujos de marcha por cuadrúpedo. Las tiras derivadas tienen celdas de 80 × 80 con origen central inferior. Brasa conserva sus texturas y su reloj.

- Rúmbar escucha, se incorpora y golpea al comenzar la onda. El arco responde al evento de apertura.
- Tizara baja el cuello, carga, se alza y exhala. La llama sale al 40 % de la acción y llega al brasero al 70 %.
- Velaria alterna cuatro posiciones en seis fases. En el regreso a la flor, desciende al cáliz, desprende polen y vuelve. El secreto sigue bajo control de adventure.mjs.

La marcha usa distancia de cada compañero respecto al suelo y toma 48 y 64 px por ciclo respectivamente. El aleteo usa tiempo del juego. La opción de movimiento reducido mantiene las poses estáticas. Los recursos previos cubren errores de carga.

## Reproducir desde la raíz

Con Node y @napi-rs/canvas, ejecuta en orden.

1. `node tools/animation/build-trio.cjs` genera web/assets/trio-actions.png y las dos tiras -stride.
2. `node tools/animation/loops-trio.cjs` produce la comparación con cadencia de exhibición.
3. `node tools/animation/proof-trio.mjs` recorre el juego con una partida aislada, deja un compañero en cuadro por demostración y comprueba puerta, brasero y secreto. Escribe recortes del lienzo en trio/. Los clips reinician la escena al repetirse.
4. `node --test test/*.test.mjs` comprueba la lógica. Para ver los archivos, usa FFmpeg a 20 fps con patrones Latido, Brasero, Flor o Paso. Ejemplo: `ffmpeg -framerate 20 -start_number 100 -i trio/Flor%03d.png -loop 0 Flor.gif`.

La reproducción en Canvas de Node no verifica el dispositivo físico ni los controles del navegador.
