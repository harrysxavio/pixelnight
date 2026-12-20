# Guardianes del Umbral — manifiesto de arte Waveshare

Para el héroe actual prevalece [Brasa](BRASA.md). Las tiras originales de este documento sirven de respaldo.

**Fuente y derechos:** paquete de referencias v1.2 [entregado para el proyecto](https://drive.google.com/file/d/1L798TiHhqwu9ydrYlmahvvnJR4p6x1by/view) y archivado en [`docs/references/Guardianes_del_Umbral_Arte_y_Prompt_v1.2_FINAL.zip`](references/Guardianes_del_Umbral_Arte_y_Prompt_v1.2_FINAL.zip). SHA-256 del archivo: `54c67640d59213c4e12596ef2ca9fc57cfcea65ca0e474a5966fe9ea74aae604`. La biblia visual identifica las imágenes como arte conceptual original generado para Guardianes del Umbral. No consta una licencia pública adicional: estos derivados se tratan como arte del proyecto, no como material de libre redistribución independiente. No se usaron franquicias externas, MCP ni créditos de generación. Se adoptó el flujo local del perfil `agents/guardianes-game-director.md` y de `docs/ART_PIPELINE_SPRITECOOK.md` (fijar la identidad, revisar poses, limpiar alfa, alinear y verificar exportaciones); no se importaron habilidades externas en este corte.

Los assets de producción están en `web/assets/`. Las claves numéricas remiten a los PNG originales del paquete; `tools/prepare_art.py` contiene sus nombres exactos y los recortes editables. Los estados siguientes describen el arte exportado, no una aprobación en firmware ni una prueba de juego completa.

| Archivo | Tamaño PNG | Fuente / tratamiento | Uso y estado |
| --- | --- | --- | --- |
| `nimbo.png` | 640×80 RGBA | Diseño original trazado en píxeles con Pillow; ocho celdas de 80×80 | Nimbo, nombre de trabajo. Reposo, parpadeo, curiosidad, defensa, saludo, sorpresa, exploración y alegría. Aún sin zona, misión, estadísticas ni alta en partida. |
| `nimbo-walk.png` | 1280×80 RGBA | Dieciséis poses bípedas originales; muestreadas cada 3 px de suelo | Marcha de Nimbo por distancia, celdas de 80×80 y ancla (40,80). Contactos en F08 y F16, ciclo de suelo de 48 px. |
| `trail.png` | 410×502 RGB | 04, placa conceptual reencuadrada | Fondo del Sendero de las Raíces; suelo anclado a `y=355`, puerta cerrada pintada en la placa. Exportado y revisado en composición. |
| `ruins.png` | 410×502 RGB | 05, placa conceptual reencuadrada | Fondo de las Ruinas de la Cascada; suelo anclado a `y=355`. Exportado y revisado en composición. |
| `hero.png` | 640×80 RGBA | 01 (identidad 00); poses recortadas, 76 px de alto | Avatar con capa terracota y farol; reposo, paso, inspección agachada y reacción. Revisado por cuadro. |
| `rumbar.png` | 640×80 RGBA | 02 (identidad 00); poses reordenadas y recortadas, 48 px | Compañero pétreo; reposo, paso, escucha baja y pulso/festejo. Revisado por cuadro. |
| `tizara.png` | 640×80 RGBA | 00, figura maestra; 61 px, poses derivadas localmente | Compañera de astas y cola de brasa. No se recibió una hoja utilizable: el ciclo cambia el apoyo alternando patas y desplaza el peso, sin sustituir la identidad por otra imagen. Revisado por cuadro. |
| `velaria.png` | 640×80 RGBA | 03 (identidad 00); poses recortadas y reordenadas, 42 px | Compañera flotante; aleteo, repliegue y revelación luminosa. Revisado por cuadro. |
| `wolf.png` | 640×80 RGBA | 08, tercera criatura reflejada hacia la izquierda; 76 px, poses derivadas localmente | Amenaza de las ruinas; la pose base sostiene el ciclo local, la guardia y el ataque. Revisado por cuadro. |
| `friend.png` | 640×80 RGBA | 08, primera criatura; 50 px, poses derivadas localmente | Habitante del rescate; pose base y variantes de reacción separadas. Revisado por cuadro. |
| `flower.png` | 80×80 RGBA | 11, flor dorada aislada mediante máscara trazada; 40 px | Hito inspeccionable. No contiene texto, interfaz ni el reloj del mockup. Revisado en composición. |
| `fire.png` | 80×80 RGBA | 06, llama superior derecha recortada; 70 px | Brasero y habilidad de Tizara. Alfa limpio, un cuadro. |
| `shield.png` | 80×80 RGBA | 06, escudo de la segunda fila recortado y limpiado del halo verde del atlas; 70 px | Protección de Velaria/guardia. Alfa limpio, un cuadro. |
| `pulse.png` | 80×80 RGBA | 06, segundo anillo de la segunda fila; 70 px | Latido de Rúmbar, separado de personaje y terreno. Alfa limpio, un cuadro. |
| `frost.png` | 640×80 RGBA | Hoja de estados de Nival | Respaldo compacto para sus poses de vínculo, defensa y aliento. |
| `frost-dragon.png` | 640×80 RGBA | Hoja principal de Nival, ocho cuadros | Dragón pequeño: miedo, calma, vínculo y práctica de habilidades. |
| `frost-walk.png` | 1280×80 RGBA | Ocho dibujos, dos muestras de distancia por pose | Nival se desplaza con contacto alternado de patas y cola estable. |
| `icecave.png` | 410×502 indexado | Placa de la cueva bajo las ruinas | Escenario opcional de hielo; cristales, dragón y efectos se dibujan en capas. |
| `bito.png` | 640×80 RGBA | `art-source/characters/bito-poses-master.webp`; 8 poses recortadas con nearest-neighbor | Bito (`bito`): apagado, despertar, atención, saludo, apoyos de marcha y contacto con bobina. Maestro alternativo conservado en `bito-master.webp`. Propuesta, no canon aprobado. |
| `bito-walk.png` | 1280×80 RGBA | Poses 4–6 del maestro organizadas como ciclo bípede | 16 celdas de 80×80; pie cercano → paso → pie lejano → paso. La secuencia se repite cuatro veces para muestreo por distancia. Ancla `(40,80)`, orientación derecha; el motor refleja para el otro sentido. |
| `workshop.png` | 410×502 RGB | `art-source/scenes/workshop-master.png`, reencuadrado al canvas | Placa del Taller del Puente Viejo. Bito, bobina, cable, lámpara, efectos y HUD se dibujan por capas en runtime. |

## Celdas y reproducción

- Celdas **80×80** de izquierda a derecha, una fila sin huecos. Ancla lógica `(40, 80)` en coordenadas de borde de celda; la última fila visible es `y=79`. Velaria usa la misma ancla de dibujo pero flota sobre el suelo en el motor. Todas las figuras miran a la derecha salvo `wolf`, que mira a la izquierda.
- Diccionario de cuadros: **0–1** = reposo, 2 FPS en bucle; **2–5** = paso, 9 FPS en bucle; **6** = inspección/escucha/guardia; **7** = reacción/apoyo. Los cuadros 6 y 7 no se repiten como animación: cada estado los sostiene durante su intervalo. El vuelo de Velaria usa el mismo contrato de cuadros que el paso. `flower`, `fire`, `shield` y `pulse` usan solo el cuadro 0; el desplazamiento del efecto y las partículas se resuelven aparte.
- Orden de recorte conceptual (índices de origen 0–7 por filas): avatar `0,1,2,3,4,5,6,7`; Rúmbar `0,2,4,1,5,3,6,7`; Velaria `0,1,2,0,3,1,4,5`. Se elimina ruido de alfa y se aíslan las siluetas antes de redimensionar; no se usa interpolación suave.
- 07, 09 y 10 son solo guías visuales de composición, menús y secuencia de estados; no se exportan como pantallas. 11 también se usa como guía de composición, además del recorte puntual de la flor. 04 y 05 son fondos ambientales sin personajes ni HUD; actores, efectos y HUD no forman parte de estas placas.

### Nimbo

`tools/animation/build-nimbo.py` regenera ambos PNG y las hojas de revisión bajo `docs/art/`. Usa dibujo entero en Pillow, sin suavizado ni recursos externos. `python3 tools/animation/build-nimbo.py --check` reconstruye en memoria y comprueba dimensiones, celdas únicas y coincidencia exacta de píxeles.

La vista real consume los dos PNG desde `web/world.mjs`; `web/nimbo-preview.html` expone controles temporales de caminar, explorar, proteger y saludar. La escena sirve solo para inspeccionar la criatura: no introduce una zona narrativa, una misión ni una persistencia nueva. La defensa del banco visual tampoco aplica daño ni concede progreso. El diseño anterior está rechazado y no se usa como referencia para Bito.

### Bito y el Taller del Puente Viejo

`tools/animation/build-bito.sh` reconstruye las tiras y la placa desde maestros WebP de alta calidad. `bito.png` conserva una pose por celda y el runtime elige la pose según apagado, reparación, combate, saludo o reposo. `bito-walk.png` es una marcha bípeda de cuatro apoyos con contacto alternado de las botas. La bobina es un objeto de mundo separado; el último cuadro se usa en la reparación. La puerta y su cable se muestran en el bosque como capas del mundo y no bloquean el paso principal.

## Regeneración y verificación

Con Python 3 y Pillow disponibles (verificado con Pillow 13.0.0), usar los originales extraídos del paquete, no las miniaturas. Desde la raíz del repositorio:

```sh
python3 tools/prepare_art.py /ruta/a/los/PNG/originales
python3 tools/prepare_art.py /ruta/a/los/PNG/originales --check
```

La segunda orden no escribe: reconstruye las imágenes en memoria, comprueba formato, dimensiones, alto, ancla y la presencia de cuadros de reposo y paso distintos, y compara los píxeles resultantes con los PNG del repositorio. Los originales se conservan en el paquete de referencia archivado en `docs/references/`, no duplicados en `web/assets/`. Se revisaron la hoja de contacto con todas las poses y una composición a 410×502 por nivel para comprobar siluetas, encuadre y apoyo. La integración en movimiento, la visibilidad del HUD y el ritmo final pertenecen a las pruebas del juego.

## Interfaz original

`tools/watch_icons.py` genera los PNG propios del proyecto en `web/ui/` con Pillow. `lens.png`, `book.png` y `paw.png` son iconos RGBA de 16×16 para la acción contextual, el diario y la colección. `map.png` es un mapa RGB de 64×96, con indicador de progreso independiente en CSS. No contienen recortes del reloj ni texto incrustado; son recursos estáticos de la interfaz, sin animación ni asset_id externo.
