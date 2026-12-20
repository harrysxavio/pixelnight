# Dirección visual · Guardianes

![Referencias aprobadas](Canon.png)

Las cinco referencias del propietario del 20 de diciembre inspiran estos criterios. El reloj, los controles del teléfono y las vistas múltiples pertenecen a la presentación de las referencias.

- Sendero lunar. Divide el entorno en cielo y arcos de bajo contraste, troncos y ruinas en plano medio, suelo definido y vegetación en los extremos. La silueta del compañero se distingue del héroe incluso al cruzar un tronco oscuro.
- Puerta de raíces. Cuenta la acción en tres momentos: mirada o acercamiento, respuesta del compañero y propagación de la luz hasta el sello. Mantén la cámara y la posición del objetivo durante la transición.
- Brasa. Perfil de viajero de pelo oscuro con reflejos violetas, broche turquesa, capa ciruela y granate, lino crema, mochila y farol en la mano lejana. Reserva el amarillo más claro para la llama. En pantalla 80×80 conserva primero silueta, manos y apoyo.
- Exploración. Índigo #10152F para superficies, marfil #FFF0CD para lectura, latón #D5A265 para bordes, turquesa #65E3D4 para selección y coral #FA6559 para salud. Una llamada principal por contexto. Señala selección con forma y color. Mantén valores reales de salud y compañeros del motor.
- Colección. Destaca una criatura y su habilidad. Distingue selección, reserva y bloqueo mediante marca, símbolo y texto. Rescate: mostrar el gesto y su efecto sobre el entorno antes de la siguiente decisión.

La referencia visual del personaje y [contrato de movimiento](BRASA.md) son específicos. El resto orienta nuevas escenas. No sustituyas fondos ni cambies estadísticas para imitar un mockup.

## Comparación previa al lote

Aplica [Estilo](../.agents/skills/pixel-night-estilo/SKILL.md) a toda petición visual. Rúmbar, Tizara, Velaria y el Brasa Ámbar aprobado son referencias positivas. El resto del elenco aporta contexto y escala. Los objetos y los escenarios tienen sus propios criterios en la misma guía.

Desde la raíz, con Node y @napi-rs/canvas disponible, elige el modo apropiado. Cada ejecución requiere un nombre de salida nuevo para evitar sobrescrituras.

```sh
# Actor u objeto en tira horizontal de celdas 80 × 80. Índice desde cero.
node tools/animation/style-review.cjs actor web/assets/rumbar.png revision-actor.png 0
node tools/animation/style-review.cjs object web/assets/flower.png revision-objeto.png 0
# Fondo de 410 × 502. Comprueba composición con los mismos actores.
node tools/animation/style-review.cjs scene web/assets/ruins.png revision-fondo.png
```

Sustituye la entrada por la propuesta. Si falta la herramienta, crea el mismo montaje con un editor disponible conservando escala y transparencia. Abre y evalúa la imagen. El comando comprueba dimensiones y transparencia básicas, no gusto ni integración. Para interfaz y efectos usa el lienzo y los controles reales. Guarda en la ficha del recurso referencias, diferencia observada, corrección y resultado a escala de juego.

## Acabado de personajes y criaturas

![Muestra de personajes](Elenco.png)

Cada actor debe conservar una silueta reconocible, un foco expresivo, materiales distinguibles y un rasgo de identidad legible en su tamaño real. Mantener luz fría superior, sombras de contacto en los solapes y acentos cálidos junto a fuentes emisivas. Diferenciar pelo por mechones, cuero por bordes gastados, piedra por placas, alas por nervaduras y metal por reflejos breves. Evitar ruido de un píxel que parpadee entre poses.

- Revisar la celda de 80×80 sobre terreno claro y oscuro. Comparar con Brasa, Rúmbar y Tizara usando idéntica escala. En criaturas pequeñas preservar ojos, orejas y gesto antes de detallar accesorios.
- Desde la raíz con Node y @napi-rs/canvas, ejecutar `node tools/animation/build-ember.cjs`. Copiar ambas salidas revisadas a web/assets. Con `--portrait` se dibujan las mismas 48 poses mediante trazados a 240×240 en Brasa-240.png (8×6). Uso de acercamiento opcional, fuera del cargador normal.
- Regenera con `node tools/animation/build-nocturnos.cjs` desde art-source/nocturnos.png, atlas ilustrado creado para estos encuentros. El juego carga directamente los PNG sin sufijo. Las variantes -lit quedan obsoletas.
- Referencias aprobadas. Rúmbar concentra peso bajo placas de piedra con grietas ámbar. Tizara combina patas finas, cornamenta clara y fuego en la cola. Velaria distingue alas translúcidas y cara oscura con ojos luminosos. Mantén sus originales.
- Propuestas. Luma tiene garganta crema, cola larga y astas de río. Alterna cuatro poses de carrera sostenidas en 16 posiciones y usa otra tira para protegerse los oídos. Mora abre plumas de musgo en abanico y recoge las alas. El guardián enmarca su campana con pinzas que se abren y cierran. En web/habitat.mjs el aviso y el impacto tienen prioridad sobre el gesto.
- Para repetir la muestra ejecuta `node tools/animation/gallery.cjs` en una carpeta de trabajo del proyecto y `convert -delay 5 -loop 0 guild1??.png -dither None -layers Optimize Guardianes.gif`. Es un montaje con tiempos de exhibición. Verifica aparte la escena en el simulador.
- `node tools/animation/compare-cast.cjs` crea Elenco.png en la raíz con las tiras de ocho poses disponibles y Brasa. Revisar selección y nombres antes de actualizar docs/Elenco.png. El montaje muestra una pose por actor y no acredita animación.
- Reproducir ciclo, cambio de sentido, reposo y reacción. Revisar luz, estabilidad de silueta, marcas y contacto. Registrar diferencias observadas y controles pendientes. En primeros planos producir un maestro de mayor resolución específico si el sprite no alcanza el detalle deseado.

Para todo actor nuevo aplica [movimiento e interacción](MOVIMIENTO_Y_ENTORNO.md). El perfil de Brasa proviene de art-source/brasa.png. La comparación de elenco muestra la propuesta vigente.
