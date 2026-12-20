# Dirección visual · Cobre

![Ciclo de referencia](Cobre-4x4.png)

Las cinco referencias del propietario del 20 de diciembre inspiran estos criterios. El reloj, los controles del teléfono y las vistas múltiples pertenecen a la presentación de las referencias.

- Sendero lunar. Divide el entorno en cielo y arcos de bajo contraste, troncos y ruinas en plano medio, suelo definido y vegetación en los extremos. La silueta del compañero se distingue del héroe incluso al cruzar un tronco oscuro.
- Puerta de raíces. Cuenta la acción en tres momentos: mirada o acercamiento, respuesta del compañero y propagación de la luz hasta el sello. Mantén la cámara y la posición del objetivo durante la transición.
- Brasa. Perfil de viajero de pelo oscuro con reflejos violetas, bufanda terracota, capa con puntadas ámbar, lino crema, mochila y farol en la mano lejana. Reserva el amarillo más claro para la llama. En pantalla 80×80 conserva primero silueta, manos y apoyo.
- Exploración. Índigo #10152F para superficies, marfil #FFF0CD para lectura, latón #D5A265 para bordes, turquesa #65E3D4 para selección y coral #FA6559 para salud. Una llamada principal por contexto. Señala selección con forma y color. Mantén valores reales de salud y compañeros del motor.
- Colección. Destaca una criatura y su habilidad. Distingue selección, reserva y bloqueo mediante marca, símbolo y texto. Rescate: mostrar el gesto y su efecto sobre el entorno antes de la siguiente decisión.

La referencia visual del personaje y [contrato de movimiento](BRASA.md) son específicos. El resto orienta nuevas escenas. No sustituyas fondos ni cambies estadísticas para imitar un mockup.

## Acabado de personajes y criaturas

![Muestra de personajes](Elenco.png)

Cada actor debe conservar una silueta reconocible, un foco expresivo, materiales distinguibles y un rasgo de identidad legible en su tamaño real. Mantener luz fría superior, sombras de contacto en los solapes y acentos cálidos junto a fuentes emisivas. Diferenciar pelo por mechones, cuero por bordes gastados, piedra por placas, alas por nervaduras y metal por reflejos breves. Evitar ruido de un píxel que parpadee entre poses.

- Revisar la celda de 80×80 sobre terreno claro y oscuro. Comparar con Brasa, Rúmbar y Tizara usando idéntica escala. En criaturas pequeñas preservar ojos, orejas y gesto antes de detallar accesorios.
- Desde la raíz con Node y @napi-rs/canvas, ejecutar `node tools/animation/build-ember.cjs`. Copiar ambas salidas revisadas a web/assets. Con `--portrait` se dibujan las mismas 48 poses mediante trazados a 240×240 en Brasa-240.png (8×6). Uso de acercamiento opcional, fuera del cargador normal.
- `node tools/animation/bake-relief.cjs` deriva variantes -lit de Luma, su marcha, Mora y Warden. Usa distancias al borde de cada zona de color en su celda, sin cambiar alfa ni mover píxeles. No aplicar automáticamente a arte con volumen ya pintado. Si falta una variante el cargador usa el original.
- `node tools/animation/compare-cast.cjs` crea Elenco.png en la raíz con las tiras de ocho poses disponibles y Brasa. Revisar selección y nombres antes de actualizar docs/Elenco.png. El montaje muestra una pose por actor y no acredita animación.
- Reproducir ciclo, cambio de sentido, reposo y reacción. Revisar luz, estabilidad de silueta, marcas y contacto. Registrar diferencias observadas y controles pendientes. En primeros planos producir un maestro de mayor resolución específico si el sprite no alcanza el detalle deseado.
