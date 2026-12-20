# La cueva del Aliento Azul

Ruta opcional para Brasa, disponible al inspeccionar las huellas de escarcha junto a la cascada de las ruinas. La entrada queda guardada cuando se descubre y se puede volver a visitar desde el mismo punto.

## Recorrido

1. Examinar las huellas en las ruinas y entrar por la grieta bajo la cascada.
2. En la cueva, inspeccionar al pequeño dragón Nival. El juego deja acercarse con calma o hacerlo de golpe; la opción brusca lo asusta y no suma progreso.
3. Esperar en silencio y dejar que observe a Brasa. Después bajar el farol y ofrecer calor desde una distancia segura.
4. Cuando Nival ya confía, invitarlo a viajar juntos o dejarlo descansar. La relación no depende de derrotarlo.
5. Volver a inspeccionar el lugar para practicar sus dos técnicas restantes.

La cueva queda abierta desde las ruinas y persiste entre cargas. Si el grupo de tres ya está completo, Nival se guarda como compañero disponible en **Pausa → Criaturas**; nadie es desplazado automáticamente.

## Compañero y habilidades

Nival comienza con **Aliento de escarcha**: causa poco daño y retrasa la siguiente acción enemiga. La primera práctica en la cueva enseña **Manto glacial**, postura defensiva; la segunda enseña **Agujas de hielo**, ataque más fuerte. Las tres habilidades se pueden equipar desde **Pausa → Preparar** y usan señales visuales propias en combate.

## Recursos

| Recurso | Contenido |
|---|---|
| `web/assets/frost-dragon.png` | Ocho poses de Nival en celdas 80×80: reposo, observación, miedo, confianza y apoyo. |
| `web/assets/frost-walk.png` | Marcha de 16 cuadros, celdas 80×80, ancla `(40,80)`. |
| `web/assets/frost.png` | Tira para la interfaz de criaturas. |
| `web/assets/icecave.png` | Fondo 410×502, suelo en `y=355`, cristales y repisa de hielo. |
| `tools/animation/build-ice-cave.py` | Entrada heredada que delega en nival.cjs (Node y sharp). |
| `test/ice-cave.test.mjs` | Recorrido completo con guardado, rechazo de opciones apresuradas y grupo lleno. |
| `tools/animation/proof-ice-cave.mjs` | Renderiza capturas mediante el motor del juego y Canvas a 410×502. |

## Evidencia

La [animación del rescate y el vínculo](evidence/ice-cave/ice-cave-rescue.gif) recorre 59 cuadros del render real del mundo. Las capturas de momentos clave muestran [la entrada](evidence/ice-cave/02-cave-arrival-01.png), [a Nival asustado](evidence/ice-cave/03-hatchling-afraid-01.png), [la oferta de calor](evidence/ice-cave/05-lantern-offer-03.png), [el vínculo](evidence/ice-cave/06-bond-03.png), [el compañero](evidence/ice-cave/07-companion-joins-04.png) y [Agujas de hielo](evidence/ice-cave/09-ice-needles-03.png). `runtime-preview.png` documenta el atlas de marcha.

Reproducir desde la raíz:

```sh
python3 tools/animation/build-ice-cave.py
node --test test/ice-cave.test.mjs
node tools/animation/proof-ice-cave.mjs
node --test test/*.test.mjs
```

## Revisión de Nival

Fuentes originales generadas para Pixel Night y preparadas para el juego en art-source/characters/nival.png y art-source/scenes/icecave.png. El exportador tools/animation/nival.cjs separa 8 poses y 8 dibujos de marcha con dos muestras de distancia por dibujo. La ficha abre con el dragón erguido. El encuentro muestra miedo, curiosidad y confianza. El fondo se encuadra con el suelo en y=355.

La prueba Canvas requiere @napi-rs/canvas. Genera 87 imágenes, incluidas las huellas y el seguimiento. El GIF de la cueva reúne las etapas 02 a 09. La [captura con menú](evidence/ice-cave/dialog.png) procede de Chromium. Para repetir con Playwright, servir web/ en el puerto 8156 y ejecutar desde la raíz:

```sh
# QA_DIR debe existir. CHROME_PATH permite usar un navegador alternativo.
QA_DIR=/tmp node tools/animation/check-nival.cjs
```

Parte de un guardado en las ruinas con tres compañeros. Usa teclado y botones, cambia a Tizara por Nival, recarga y aprende las dos técnicas restantes. No certifica firmware ni el servidor privado.
