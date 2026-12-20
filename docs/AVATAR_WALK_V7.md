# Marcha lateral del héroe V7

## Contrato del ciclo

La guía maestra está archivada en [`animation/walk-guide/`](animation/walk-guide/). Se implementa el formato principal de esa guía: **un atlas de 4×4 con 16 poses seguidas, todas de perfil hacia la derecha y ordenadas en el tiempo de izquierda a derecha y de arriba abajo**. Las filas no representan direcciones.

Para caminar hacia la izquierda, el motor usa el mismo índice de cuadro y refleja horizontalmente la celda completa. **No invierte el orden del tiempo ni crea filas separadas para izquierda.** Así se conservan el orden F01→F16, la fase de apoyo y la unión F16→F01. El personaje solo camina por el plano horizontal; no hay poses frontales, dorsales ni giro de cámara. El espejo cambia el lado visible de objetos asimétricos, incluido el farol, mientras conserva su mano anatómica.

Un bucle de 16 poses contiene dos pasos completos: comienza cuando el pie D contacta y termina preparando el siguiente contacto de D. No son 16 pasos ni una marcha de cuatro direcciones.

| Cuadro | Fase | Contacto D | Contacto I |
|---:|---|---|---|
| F01 | Contacto D | talón | punta |
| F02 | Carga D | planta | punta |
| F03 | Apoyo D / despegue I | planta | aire |
| F04 | Cruce temprano | planta | aire |
| F05 | Cruce D | planta | aire |
| F06 | Elevación D | punta | aire |
| F07 | Impulso D | punta | aire |
| F08 | Preparar contacto I | punta | aire |
| F09 | Contacto I | punta | talón |
| F10 | Carga I | punta | planta |
| F11 | Apoyo I / despegue D | aire | planta |
| F12 | Cruce temprano | aire | planta |
| F13 | Cruce I | aire | planta |
| F14 | Elevación I | aire | punta |
| F15 | Impulso I | aire | punta |
| F16 | Preparar contacto D | aire | punta |

D identifica la pierna derecha anatómica (la cercana a cámara cuando mira a la derecha); I, la izquierda anatómica (la lejana). Los brazos acompañan en sentido contrario a las piernas. El farol queda sujeto a la misma mano y se mueve poco. Cada cuadro mantiene al menos un pie en contacto con el suelo.

## Integración en el juego

- Hoja fuente editable por cuadros: `art-source/hero-walk-v7-generated-grid.png`, 4×4 cronológico, derecha.
- Atlas de runtime: `web/assets/hero-walk-v7.png`, 512×512 RGBA; 16 celdas de 128×128, índice `fila × 4 + columna`.
- Registro: origen horizontal común en el centro de celda; pivote de suelo `(64, 119)`. El motor aplica un desplazamiento de 6,75 px al dibujar la celda de 96×96 para apoyar ese pivote sobre el suelo de juego `y=355`. No recentra el personaje en cada cuadro.
- Marcha: 70 ms por pose (14,29 cuadros/s), bucle de 1,12 s a velocidad máxima. La fase sigue la distancia real recorrida por `state.x`; al detenerse se congela el cuadro actual.
- Velocidad: el contrato del juego recorre 16,8 unidades de mundo por ciclo a 15 unidades/s. Las 104 unidades de viaje del JSON de la guía son unidades normalizadas de su dibujo, no unidades de `state.x`; el motor usa su propia escala del mundo.
- Recorte: se limpia el alfa con umbral 128, se usa una paleta común de hasta 32 colores sin dithering y se escala con vecino más cercano.
- Exploración a izquierda y derecha usa el mismo ciclo maestro. Los cuadros de inspección/reacción existentes siguen usando `hero-pose-v3` hasta que haya poses de esos estados con esta identidad.

El formato 8+8 de la sección 11 de la especificación es una alternativa para motores que exigen almacenar las dos direcciones. Este juego sí puede reflejar el sprite al dibujarlo; por eso se conserva el atlas maestro de 16 cuadros y no se aplica la alternativa.

## Regeneración y revisión

Desde la raíz del repositorio:

```sh
python3 tools/animation/build_hero_walk_v7.py
python3 tools/animation/build_hero_walk_v7.py --check
```

El constructor lee `Pixel_Night_Marcha_4x4_Joints.json`, exige 16 fases numeradas en orden, confirma izquierda como espejo con el mismo orden, comprueba celdas distintas, alfa binario, pivote compartido, paleta, contacto de suelo y continuidad del bucle, y genera el atlas, la hoja de contacto, dos GIF de 16 cuadros y un reporte JSON.

- `docs/art/hero-walk-v7-contact.png`: F01–F16 en una cuadrícula, cada cuadro con la fase indicada en la guía.
- `docs/art/hero-walk-v7-right-preview.gif` y `docs/art/hero-walk-v7-left-preview.gif`: ciclo completo de 16 cuadros a 70 ms, en bucle infinito.
- `docs/art/hero-walk-v7-qa.json`: contrato de fases, dimensiones, pivote, contactos, tiempos y métricas del ciclo.

La comprobación automática valida estructura y continuidad de silueta, pero no demuestra deslizamiento de la bota en cada píxel de mundo ni sustituye la revisión visual en el juego y en el reloj Waveshare. No se afirma una prueba del dispositivo físico.
