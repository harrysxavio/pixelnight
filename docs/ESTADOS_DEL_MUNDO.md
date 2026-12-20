# Objetos, enemigos y cambios permanentes

Antes de dibujar define quién controla el elemento, en qué lugar existe, qué lo activa y qué queda al terminar. La aventura y las misiones guardan hechos. Tácticas resuelve los turnos. La vista consulta esos datos en web/scenery.mjs y web/world.mjs. Un fotograma nunca concede botín, daño, curación o progreso.

## Regla de ciclo de vida

- Fijo. La posición de pantalla se obtiene del ancla del escenario menos el desplazamiento del fondo. El jugador solo afecta distancia y elegibilidad. Un objetivo fijo no huye ni persigue. La interacción debe quedar visible al acercarse desde ambos lados.
- Consumible. Al aceptar la acción, registra un identificador estable y el resultado en una sola operación lógica. Retira dibujo, colisión, aviso, sombra y partículas. Si falla la condición o falta espacio, no consumas ni dupliques. Si falla el guardado informa que el progreso solo está en memoria.
- Transformable. Conserva la posición y la nueva apariencia. Deshabilita el disparador anterior. Otra misión puede habilitar un uso distinto con su propia bandera.
- Temporal. Define dueño, zona, instante de inicio, contacto y caducidad. Cancela al cambiar de zona, reiniciar o cargar. Usa tiempo de juego y posición local. Respeta pausa y movimiento reducido. Un último golpe puede terminar su efecto, pero nunca reaplicar daño.
- Personaje. Distingue cautivo, rescatado y miembro del grupo. Una misma identidad no puede ocupar dos lugares como si fueran dos individuos.
- Rival. Define territorio, aviso, anticipación, contacto, recuperación, derrota, retirada y excepciones de reaparición. Respeta el daño y los tiempos de web/tactics.mjs. Los ataques cercanos desplazan al rival brevemente. Los ataques distantes envían una señal hacia el objetivo. El contacto visual usa el intento resuelto, incluso si ya empezó el turno siguiente. Interrumpir cancela la acción pendiente.

## Auditoría de las siete zonas

| Zona | Elemento | Resultado y condición de retorno |
|---|---|---|
| Sendero | Flor | flower apaga la pista inicial. Sigue viva. Con Velaria rescatada puede revelar secret una vez y conservar los pétalos. |
| Sendero | Arco | Rúmbar escucha, carga, golpea y abre. door deja el paso abierto sin repetir el desbloqueo. |
| Vado | Luma | Al aceptar la luz, befriended retira la nutria del encuentro. Puede viajar equipada. Un error permite reintentar. |
| Ruinas | Brasero | lit conserva la llama. La inclinación y el proyectil son transitorios. |
| Ruinas | Lobo y Velaria | won retira al lobo. Hasta rescued se ve solo Velaria atrapada. Al liberarla desaparecen las ataduras. Brizna pertenece al bosque. |
| Hondonada | Mora | soothed conserva al búho tranquilo en su rama y detiene los dos golpes. |
| Bosque | Micelio | groveChallenge retira raíces. El hongo sigue para el eco posterior con Velaria. sideDone cancela la pista y evita otra recompensa. |
| Bosque | Polilla y Brizna | groveDefeated retira al rival y habilita el rescate. groveDone retira a Brizna y habilita el cruce. |
| Calzada | Tenaza de Sal | wardenWon retira al guardián, su sombra, las señales de ataque y las esquirlas. No bloquea de nuevo. |
| Santuario | Sello, campana y altar | shrineChallenge consume el sello. shrineDefeated retira la campana y revela el único altar al fondo. shrineDone conserva el altar y permite práctica voluntaria sin perder la victoria. |

Huir antes de vencer restaura al enemigo. Al cargar en combate se vuelve al punto seguro. La práctica se puede abandonar sin cambiar las misiones. Las hojas pertenecen a sendero, hondonada y bosque. Las ondas corresponden a vado, ruinas y santuario. Un efecto sobre agua debe coincidir además con una superficie visible.

## Familias futuras, pendientes de implementación

| Familia | Activación | Persistencia y límites |
|---|---|---|
| Cofre, llave, botín | Alcance, llave válida y capacidad | ID por instancia. Cofre abierto permanece. Botín recogido sale de escena. No repetir la entrega. |
| Arbusto, mineral | Herramienta y contacto | Agotado hasta el evento explícito de regeneración. Reentrar no repone por defecto. |
| Palanca, puerta, puente | Cambio autorizado del mecanismo | Actualizar imagen, paso y colisión juntos. Impedir cierre sobre un ocupante. |
| Placa de presión | Entrada y salida del volumen | Mantener mientras haya ocupantes. Recalcular tras carga. |
| Trampa | Entrada, aviso y disparo | Un golpe por activación. Rearme explícito con salida o tiempo de juego. |
| Patrulla | Ruta y radio de percepción | Respetar suelo, huecos y extremos. Retornar al origen al perder objetivo. Nunca caminar hacia fuera del mapa. |
| Plataforma móvil | Trayectoria y anclas | Transportar al pasajero con el delta real. Congelar en pausa. |
| Proyectil | Acción de emisor válido | Terminar en primer impacto, alcance máximo o salida de zona. Sin daño residual. |
| Invocación | Coste pagado y espacio libre | Dueño y duración explícitos. Retirar al expirar o perder dueño. |
| Punto de guardado | Activación confirmada | Conservar progreso. Distinguir éxito de escritura y fallo. |

## Ficha y verificación

Cada alta documenta ID, zona, propietario, ancla y soporte, alcance, requisito, estado inicial, evento, efecto autorizado, estado final, repetición, colisión, datos guardados, limpieza, pausa y prueba. Para datos nuevos definir valores por defecto de partidas antiguas.

Probar aproximación desde ambos lados, acción inválida, acción válida, doble pulsación, pausa, salida, regreso, carga y movimiento reducido. Revisar que no queden indicadores, daños o copias. Comparar con el suelo a escala 410 × 502. Evitar aprobar solo por pruebas de lógica.

## Reproducción

Arte derivado del elenco original de Pixel Night. Guardar dentro del proyecto. Maestro art-source/rivals.png. Tira web/assets/rivals.png con 12 celdas de 80 × 80 y pivote (40,80). Tenaza usa su atlas anterior.

Desde la raíz con Node y @napi-rs/canvas ejecutar en orden.

1. `node tools/animation/build-rivals.cjs`
2. `node --test test/*.test.mjs`
3. `node tools/animation/proof-rivals.mjs` recorre las siete zonas, carga las cuatro victorias en memoria aislada y comprueba la salida de práctica.
4. `node tools/animation/review-rivals.cjs` produce la comparación de estados y los cuadros para FFmpeg a 20 fps con patrón audit/clip%03d.png desde 100.

[Comparación de estados](evidence/Estados.png). La evidencia usa Canvas de Node sin interfaz de reloj. No certifica el hardware ni el navegador.
