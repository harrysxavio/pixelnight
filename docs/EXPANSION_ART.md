# Ecos del bosque — arte de la expansión

## Placas y celdas

| Archivo en `web/assets/` | Tamaño | Composición y origen |
|---|---|---|
| `grove.png` | 410 × 502 RGB | Bosque nocturno: fragmentos de copas, troncos, suelo y vegetación de `04_sendero_raices_fondo_pixelart.png`, recompuestos en distintos planos. Sendero, bosque lejano, hongos de tres paletas, bruma, esporas y rocas musgosas dibujados sobre la cuadrícula de píxeles. |
| `shrine.png` | 410 × 502 RGB | Santuario inundado: fragmentos de piedra y follaje de `05_ruinas_cascada_fondo_pixelart.png` enmarcan el edificio nuevo. Arcos de dovelas, rosetón, escalinata sumergida, reflejos cian y calzada de losas dibujados para esta zona. |
| `mushroom.png` | 80 × 80 RGBA | Hito interactivo: manojo de hongos con láminas luminosas; dibujo original. |
| `altar.png` | 80 × 80 RGBA | Hito interactivo: atril de piedra, runa y cristal iluminado; dibujo original. |
| `moth.png` | 80 × 80 RGBA | Enemigo del bosque: segunda criatura de `08_bestiario_original_referencia.png`, recortada, limpiada y alineada; mira a la izquierda. |
| `bell.png` | 80 × 80 RGBA | Enemigo del santuario: cuarta criatura del mismo bestiario, con el rostro ladeado a la izquierda sin desplazar los colgantes. |

Las dos placas dejan libre una banda de suelo a **y = 355** para la exploración lateral. No incluyen HUD, enemigos ni hitos interactivos. Cada sprite es una sola celda estática, sin FPS ni bucle; el anclaje está en el centro inferior `(40, 80)` de la celda. Conservar las capas del juego separadas y usar vecino más próximo al ampliar.

## Regeneración local

Con Python 3, Pillow (preparado y comprobado con 13.0.0) y los tres PNG originales del paquete oficial de arte extraídos en la misma carpeta:

```sh
python3 -B tools/prepare_expansion.py /ruta/al/arte/oficial
python3 -B tools/prepare_expansion.py /ruta/al/arte/oficial --check
```

`tools/prepare_expansion.py` es la fuente editable del dibujo y referencia de los recortes. La receta usa semillas fijas, disuelve los bordes de los recortes sin desenfocar sus píxeles y escribe solo los seis PNG de esta página. `--check` valida tamaños, canales, la luminancia de la banda caminable, anclajes y coincidencia de píxeles con los PNG exportados. Los originales conceptuales pertenecen al paquete del proyecto. No se usó arte remoto ni SpriteCook; ni el paquete de referencias ni Pillow son dependencias del simulador.

## Revisión

Inspección visual de los seis PNG a su tamaño nativo. Se corrigieron los recortes que dejaban franjas abruptas, se sustituyeron los planos oscuros vacíos por follaje o arquitectura, y se suavizaron los trazos del suelo frontal con agrupaciones de musgo, helechos y roca. Los hongos tienen láminas y halos esmeralda, cian y ámbar; el agua del santuario separa las bases sumergidas de la calzada. La lectura con personajes, HUD y efectos superpuestos queda para la revisión de integración en el navegador.
