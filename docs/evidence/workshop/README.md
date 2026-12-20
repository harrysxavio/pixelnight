# Evidence · Un latido de cobre

Estas capturas usan `createAdventure` y `createWorld` del juego, con los PNG de producción a 410×502. El script inicia una partida guardada justo después de liberar a Brizna y ejecuta la entrada, reparación aceptada con Velaria en reserva, alta de Bito y seguimiento. No es una galería independiente ni una captura de navegador.

- [Puerta de cobre](01-copper-door-01.png)
- [Núcleo apagado en el taller](02-dormant-droid-03.png)
- [Animación del pulso y despertar](repair-sequence.gif)
- [Bito siguiendo a Brasa](following-cycle.gif)

Recrear los PNG desde la raíz del repo:

```sh
bash tools/animation/build-bito.sh
node tools/animation/proof-workshop.mjs
```

El script imprime el estado final de la partida: misión completada, Bito en el grupo y Velaria usada desde la reserva. Las animaciones GIF incluidas se generan desde esos cuadros PNG con ImageMagick y recorte del área de movimiento.
