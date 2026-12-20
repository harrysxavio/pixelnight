# Un latido de cobre · contrato de implementación pendiente

Decisiones por defecto para el encargo del droide. Se pueden sustituir por instrucciones explícitas. Brasa es el avatar del protagonista Nixon. Mantener el héroe y su marcha. El taller está pedido, su posición queda a diseño.

## Recorrido

- Tras liberar a Brizna (groveDone), un cable entre los hongos da pulsos hasta una puerta de cobre. Registrar la pista en el diario también para partidas antiguas que ya pasaron por allí.
- En grove, probar una entrada lateral alrededor de x=78 con acción propia «Entrar al taller». Verificar alcance real y ajustar la posición para separar a Brizna, el eco y la salida a la calzada (90). Conservar el camino principal en ambos sentidos.
- Crear un interior transitable con banco, bobina, droide averiado y salida siempre accesible. Volver al mismo lado del bosque sin reentrada automática. Inspeccionar el banco ofrece «¿Dejás que Velaria cargue el núcleo?» con «Reparar» y «Ahora no». Al posponer queda la pista y se puede volver.
- Capacidad de campo nueva propuesta: energia, «Pulso lunar» de Velaria, disponible desde su rescate (rescued), incluso en reserva. No sustituye sus tres técnicas ni consume turno, recurso o enfriamiento. Limitar esta regla de reserva a la reparación. Sin proveedor, indicar «Rescatá a Velaria en las ruinas» y ofrecer salida. Este caso defensivo se prueba de forma aislada porque el recorrido normal ya exige rescate.
- Al aceptar, sin otro menú, Velaria se acerca, carga la bobina y la luz recorre el cable. Brasa ajusta el núcleo. El visor despierta, las patas buscan apoyo y el droide se incorpora y saluda. El banco queda vacío y la lámpara encendida. Al volver, conservar el cambio y retirar la acción.
- Guardar una sola vez el vínculo. Derivar de él la misión resuelta y la disponibilidad en colección. Si hay hueco incorporarlo al equipo, con tres activos dejarlo en reserva y mostrar cómo equiparlo. Nunca reemplazar automáticamente a otro compañero.

## Arte y juego

Crear identidad e ID nuevos. Descartar la silueta frontal de Nimbo. Propuesta libre de guardián escarabajo lateral con placas de cobre envejecido, juntas índigo y mirada luminosa. Comparar a 1× con [el elenco](Canon.png) y sobre el taller a 410 × 502. Mostrar peso, apoyo, giro, frenada ante obstáculos, reposo atento, avería, despertar y seguimiento. Reservar partículas para contactos reales.

Aplicar creación completa. Tres técnicas con efectos distintos, por ejemplo golpe de pinza, cobertura y contraataque. Ajustar valores al combate existente. Mostrar anticipación, impacto y recuperación de cada una. Probar selección y resultado real.

## Integración y aceptación

- Revisar web/adventure.mjs (PARTY, equipamiento, acciones, límites, guardado y restauración), web/quests.mjs (diario y progreso), web/skills.mjs y consumidores de IDs, efectos, atlas, controles y render. Dar al taller límites y fondo propios. Conservar carga offline y partidas anteriores sin el indicador nuevo. Rechazar equipo con droide sin vínculo.
- Automatizar los casos de [cooperación](../.agents/skills/pixel-night-cooperacion/SKILL.md). Probar además guardado dentro del taller, rechazo y retorno, banco tras recargar, equipo lleno y combate posterior. Confirmar que siguen accesibles el eco de Brizna, la calzada y el santuario.
- Entregar GIF o vídeo del trayecto y reparación desde la partida, seguimiento y tres habilidades, captura de colección tras recargar y resultados PASS, FAIL o NOT_VERIFIED. Una galería aislada no acredita integración.
