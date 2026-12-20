# Movimiento e interacción por anatomía

Antes de producir, abre [el canon](Canon.png), [el elenco](Elenco.png) y [Arte](ARTE.md). Usa una referencia aprobada para el acabado y otra de anatomía compatible para los apoyos. El agente debe poder repetir el resultado aunque cambie el modelo. Conserva fuentes, parámetros y una muestra reproducible en Git.

## Qué se dibuja y qué calcula el juego

El dibujo define silueta, articulaciones, materiales, expresión y deformaciones. La vista elige la pose por distancia o tiempo y dibuja efectos de contacto. El motor de aventura decide daño, rescate y persistencia. Una chispa nunca concede progreso. No estires recortes para fingir pasos. Una pose sostenida ocupa tiempo sin añadir poses únicas.

| Familia | Referencia | Reloj y apoyos | Reacción observable |
|---|---|---|---|
| Bípedo cargado | Brasa | 48 muestras por 48 px de suelo, talón, planta y punta | Tela retrasada y farol estable |
| Droid bípedo compacto | Nimbo (nombre de trabajo) | 16 poses completas por 48 px de suelo; contactos alternos F08/F16; solo el espejo cambia al girar | Granos breves en suelo firme y onda tenue al pisar el vado |
| Cuadrúpedo pesado | Rúmbar | Fase por distancia y centro bajo | Polvo bajo el cuerpo y onda rasante al usar Latido |
| Cuadrúpedo ligero | Tizara | Contactos breves y cola libre | Ascua detrás de la cola y fuego en el objetivo |
| Insecto volador | Velaria | Aleteo temporal en espera y por distancia en viaje | Estela en vuelo y escudo alrededor del héroe |
| Mustélido | Luma | Cuatro poses únicas en 16 posiciones, reposo sentado aparte | Ondas y reflejo en el vado, salpicaduras al viajar |
| Ave posada | Mora | Patas ancladas, dos aperturas por 2 s | Polen en dos pulsos, pausa y alas recogidas al calmarse |
| Crustáceo | Guardián | Base fija, apertura, cierre y recuperación | Sal despedida durante el cierre, reposo al vencerlo |

Para criaturas nuevas anota especie, tamaño, eje, puntos de apoyo, superficie, impulso, duración, gesto en reposo, anticipación, impacto, recuperación y estado final. Si nada, usa ondulación de columna y cola antes de la estela. Para un serpentino, conserva longitud y desplaza una onda entre puntos de contacto. Son pautas para familias futuras.

Nimbo es bípedo y toma de Brasa la relación entre distancia recorrida y fase, con 48 px de suelo por ciclo. Sus 16 celdas representan muestras a intervalos de 3 px; F08 apoya el pie izquierdo y F16 cierra con apoyo derecho. El pie de apoyo se mantiene registrado contra el suelo con el paneo de la escena. Al cambiar de dirección se refleja la figura, no se invierte el orden de poses. Sus señales de contacto son cosméticas y se congelan cuando el juego entra en movimiento reducido.

## Flujo reproducible

1. Dibuja una pose y su opuesta en celdas transparentes de 80 × 80 con ancla inferior central. Revisa al lado del trío aprobado. Conserva una fuente maestra y registra autoría y derechos. Brasa usa un perfil original generado para Pixel Night en art-source/brasa.png. El generador lo integra en cada celda conservando cuello, escala y piernas. No requiere un servicio de imágenes para reproducirlo.
2. Define el orden de apoyos antes de detallar. Compara anterior, actual y siguiente incluyendo el cierre. Registra todas las poses realmente distintas. Para contacto terrestre mide la deriva del pie contra el fondo en ambas direcciones. Corrige deslizamiento antes de añadir partículas.
3. Conecta las tiras en web/world.mjs. Usa web/habitat.mjs para respuestas cosméticas. Sin temporizadores independientes, azar por cuadro ni efectos al pausar. La dirección modifica el espejo, nunca el orden. En movimiento reducido conserva señales de peligro y elimina oscilación.
4. Desde la raíz con Node y @napi-rs/canvas ejecuta `node tools/animation/proof-habitat.mjs`. Produce 80 muestras por vista en proof/ a 20 Hz. Para cada nombre Rumbar, Tizara, Velaria, Luma, LumaViaje, Mora y Guardian usa `ffmpeg -framerate 20 -start_number 100 -i proof/Mora%03d.png -loop 0 Mora.gif` sustituyendo Mora en ambos lugares. Son escenas dirigidas de createWorld, con recorte de 370 × 174. El corte entre fin e inicio reinicia la demostración. Evalúa los ciclos de locomoción por separado.
5. Ejecuta `node --test test/habitat.test.mjs test/world.test.mjs test/crossings.test.mjs` y después la suite completa. Revisa tres vueltas, pausa, espejo, superposición con compañeros, cambio de zona y modo reducido. Diferencia pruebas automáticas, observación visual, partida en navegador y dispositivo. Si falta una comprobación, marca pendiente.

## Criterio de aceptación

La criatura se identifica sin texto y conserva los rasgos al girar. El apoyo tiene superficie visible. La respuesta aparece al contacto, no anticipadamente. La pose de salida devuelve el control sin parpadeo. El fondo deja leer caras y manos. Entrega la muestra a escala del juego y registra defectos. No apruebes por conteo de celdas.
