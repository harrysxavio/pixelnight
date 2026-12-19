# Ecos del bosque · Misiones, marcha y habilidades

[Controles y acceso](../README.md) · [Movimiento y habilidades](evidence/echoes/skills.webp) · [Preparación](evidence/echoes/e-duel-prepare.png) · [Diario al recargar](evidence/echoes/e-saved.png)

## Cómo se progresa

No hay que repetir combates para subir de nivel. Los hitos quedan guardados en el navegador y determinan las técnicas disponibles; no hay experiencia acumulable por derrotar al mismo rival.

| Misión | Acciones que abren el paso | Recompensa |
|---|---|---|
| La luz del micelio | En el [bosque](evidence/echoes/e-grove.png), inspeccionar los hongos con Rúmbar, vencer a la Polilla del Velo y liberar a Brizna | Rúmbar aprende [Eco de piedra](evidence/echoes/e-grove-cast.png) y Sismo de raíces |
| El altar bajo el agua | Activar el sello con Tizara en el [santuario](evidence/echoes/e-shrine.png), vencer a la Campana de Limo y leer el altar con Tizara y Velaria | Tizara aprende [Brasa viva](evidence/echoes/e-shrine-cast.png) y Estallido solar. Velaria aprende Polvo de luna |
| Un eco para Brizna | Volver a los hongos con Velaria después de leer el altar | Velaria aprende [Reflejo de luna](evidence/echoes/e-duel-cast.png) |

Las técnicas de exploración no se pierden al cambiar el equipo de batalla. La nueva clave de progreso dentro del guardado es opcional; los puntos guardados anteriores a esta expansión se leen sin reescribirlos al cargarlos. En preparación no corre el ataque del enemigo. Guardar durante un encuentro lleva de vuelta a una posición segura para preparar el equipo otra vez.

## Movimiento y efectos

Se conservan las celdas de 80 × 80 de las hojas del [manifiesto original](ASSET_MANIFEST.md). `web/motion.mjs` subdivide las cuatro poses de marcha originales (2, 3, 4 y 5) en 16 fases calculadas por distancia recorrida. No son 16 dibujos nuevos. El ancho de la zancada cambia gradualmente por debajo de la cadera; el apoyo sigue en y=355. La marcha, el desfase de los compañeros y la recuperación al frenar dependen del reloj del juego. El modo de movimiento reducido evita esas interpolaciones y conserva la señal de impacto.

`web/effects.mjs` produce partículas y luz local en cuatro etapas, sin destellos de pantalla completa. El impacto no depende de que la pose de la criatura siga activa: si un ataque normal interrumpe el gesto, la capa de efecto termina por separado. Las paletas y formas distinguen ataque, interrupción, curación y escudo.

## Comprobaciones

- Chromium con entrada táctil emulada y teclado. Carga inicial conectada y luego juego sin red, con el reloj de animación controlado. Se reconectó para recargar. El recorrido nuevo rescata a Velaria, continúa a las dos zonas, completa las tres misiones, recarga el diario y juega un duelo con el equipo de nivel 3. Una primera ejecución intentó cruzar antes del arco; la ejecución corregida comprueba la posición y la sala de destino.
- Segunda entrada: se generó un checkpoint real con el motor de `4045e36` en memoria, se cargó en un perfil aislado y se verificó el vínculo Confianza antes de seguir. Sin tocar el progreso de los jugadores.
- Preparación con tres criaturas a [320](evidence/echoes/e-prep320.png), 390 y 410 px de ancho: los botones y el panel caben sin desbordamiento. No se probó hardware físico.
- La grabación WebP reúne 99 muestras del canvas en Chromium a intervalos de 40 ms: caminata y tres lanzamientos en encuentros separados. No incluye la interfaz DOM ni mide FPS reales. Una comparación de regiones móviles a 60 muestras/s sirve para encontrar saltos, pero incluye píxeles del fondo y no demuestra una mejora de rendimiento.

Las dos rutas también se probaron en el HTTPS privado de Tailscale. Tras revisar una tira de marcha se limitó el ancho máximo de las botas interpoladas al 115 % y se volvió a grabar la marcha. `node --test test/*.test.mjs` pasó 46/46. Los seis archivos del [manifiesto de la expansión](EXPANSION_ART.md) pasaron la comprobación por regeneración. La revisión automática externa del exportador no pudo ejecutarse por falta de modelo `review-risk`.
