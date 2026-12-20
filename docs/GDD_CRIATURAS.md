# GDD de criaturas · contrato de entrega para el reloj

Este documento reúne los requisitos de criaturas del juego web. Complementa [arte](ARTE.md), [movimiento](MOVIMIENTO_Y_ENTORNO.md), [mundo](ESTADOS_DEL_MUNDO.md) y [revisión de encuentros](REVISION_ENCUENTROS.md). El brief de una escena es histórico. Ante conflictos de combate manda el flujo web de watch.mjs y createRounds. El pedido explícito delimita el alcance.

## Qué incluye un alta

Un compañero de evento debe poder encontrarse, responder, vincularse, viajar, equiparse, combatir y persistir. Si falta el lugar, resolver acceso, misión, alternativa y retorno. Si no hay lugar ni evento, hacer una prueba aislada con el mismo motor sin inventar ubicación definitiva. Un boceto o una auditoría no agrega personajes. Para NPC y rivales sin reclutamiento aplicar su controlador y tres acciones propias, sin forzar inventario o equipo.

| Criterio de salida | Prueba y motivo para corregir |
|---|---|
| Identidad | Abrir los originales del canon y la comparación a 1×. Verificar perfil, silueta, emoción, volumen por materiales, borde, luces frías y foco cálido cuando corresponda. Rechazar una pieza que parezca de otra interfaz aunque sea atractiva por separado. Nimbo original sigue descartado. |
| Repertorio | Nombrar archivo y celdas de aparición, reposo, atención, emoción, arranque, ciclo, frenado, giro, acción ambiental, reacción, defensa, éxito, retirada y ramas del evento. Justificar cada exclusión según anatomía o reglas. Un atlas sin conexión al motor queda pendiente. |
| Física | Comparar tres vueltas a velocidad normal, cierre y fotogramas vecinos en ambos sentidos. En marcha medir posición del mismo apoyo en mundo durante su contacto (pantalla + desplazamiento de suelo), tolerancia de redondeo de 1 px fuente. No sumar fase contra una pared. En vuelo medir altura mínima, sombra y aterrizaje. En salto registrar impulso, arco y recepción. No confundir sombra con suela. |
| Entorno | Probar suelo y agua si son accesibles, límite, pausa, cambio de sala y movimiento reducido. Una sola instancia del compañero. Efectos nacen del punto correcto, se extinguen y no entregan dos veces el premio. |
| Capacidades | Exactamente tres por compañero, con funciones distintas, desbloqueo alcanzable, señal corporal de preparación, ejecución, resolución y recuperación. Probar cada una desde la preparación hasta la respuesta rival. Comprobar valores, interrupción, recarga y que esperar o volver no consuma turno. |
| Viaje y UX | Usar la entrada web a 410 × 502, escala 1,16 y velocidad 20. Probar tacto y teclado, negativa, reintento, grupo lleno, reserva, incorporación, guardado anterior, recarga, salida y regreso. Ningún diálogo tapa el momento clave. Registrar cómo llegar desde partida nueva. |
| Entrega | Fuente y procedencia, exportador reproducible, tiras locales, ficha, manifiesto, pruebas y evidencia del mismo cambio. Solo decir completo si todos los criterios aplicables están verificados. Firmware y servidor se informan aparte. |

## Registro para nuevos compañeros jugables

Crear docs/evidence/ID/revision.json y reemplazar ID y todos los ejemplos con datos reales. Mantener las rutas relativas a la raíz y los medios en la carpeta del ID. La prueba específica debe mencionar el ID literal. Cada entrada de poses debe identificar atlas, celdas y disparador. Añadir en la misma carpeta revision.md con una revisión legible con observaciones y mediciones de las filas anteriores. La muestra de comparación incluye ficha de poses y captura del juego. Los tres clips se separan para poder auditar movimiento, historia y poderes.

~~~json
{
  "medio": "suelo",
  "base": 79,
  "comparacion": "docs/evidence/ID/canon.png",
  "movimiento": "docs/evidence/ID/marcha.gif",
  "encuentro": "docs/evidence/ID/evento.gif",
  "tecnicas": "docs/evidence/ID/acciones.gif",
  "prueba": "test/ID.test.mjs",
  "poses": {
    "presencia": "atlas y celdas de reposo y atención",
    "movimiento": "inicio, ciclo, giro y parada",
    "entorno": "contacto y consecuencia",
    "respuesta": "reacción y salida",
    "evento": "acciones y ramas",
    "tecnica1": "anticipación, ejecución, impacto y recuperación",
    "tecnica2": "anticipación, ejecución, impacto y recuperación",
    "tecnica3": "anticipación, ejecución, impacto y recuperación"
  }
}
~~~

Para vuelo, salto u otro medio usar vuelo, salto u otro y sustituir base por apoyo con descripción comprobable. La tira de viaje del reloj usa 16 celdas RGBA8 de 80 × 80 en una fila. La hoja de autor puede ser 4 × 4. El filtro de marcha exige al menos cinco siluetas distintas y rechaza bloques de hasta cuatro cuadros reciclados. Un apoyo terrestre continuo declara su última fila visible. El filtro no mide deslizamiento, intención ni calidad artística.

## Auditoría de partida

En la versión e592599 la suite de 173 pruebas aceptaba tiras por dimensiones y la matriz general usaba createBattle. El antiguo Bito tenía tres siluetas y terminaba en la fila 71. El corregido presenta 16 y alcanza la fila 79. Nival tiene ocho dibujos, Luma mantiene cuatro y Tizara varía un píxel. Las excepciones históricas no son modelos para altas nuevas. La cobertura de los seis integrantes anteriores es parcial, no acredita todas sus poses. Nimbo ilustra por qué 16 siluetas tampoco bastan para aprobar el estilo.
