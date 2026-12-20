# Calidad de elementos · Pixel Night

Usa esta ficha dentro del documento o prueba existente. Para un retoque basta registrar el cambio y su evidencia. No crees un expediente por cada objeto ni obligues a rellenar campos irrelevantes.

## Ficha de creación

**ID estable · propósito · zona o evento · acción del jugador · respuesta observable · estado al volver.** Añade referencia positiva, tamaño visible, ancla, soporte y limitaciones si tiene representación. Registra qué decisión vino del usuario y qué completó el agente. Si la petición contradice el canon, aplica el cambio solicitado dentro de su alcance y no lo generalices al elenco.

1. Define un ejemplo válido y un caso en que no debe ocurrir nada. Reutiliza sistemas del juego antes de agregar otro.
2. Prueba primero el elemento con su entorno y un vecino aprobado. Si compite con la cara del héroe o es ilegible en el reloj, ajusta silueta, valores y jerarquía antes de añadir textura.
3. Conecta entrada, regla, respuesta, limpieza y persistencia. Solo el motor decide recompensas y daño. Doble toque, pausa o recarga no duplican resultados.
4. Elige las filas de abajo. Si una comprobación falla, corrige la causa y repite. Si falta una prueba real, indica qué queda sin verificar.

## Qué comprobar por tipo

| Elemento | Caso mínimo | Fallo que obliga a corregir |
|---|---|---|
| Personaje, criatura o NPC | Aparición, acción, retorno y salida. Para altas completas prueba las tres capacidades | Pose frontal en marcha lateral, pérdida de identidad o repertorio solo decorativo |
| Poder, ataque o defensa | Comparar con y sin acción frente al mismo objetivo, más un intento inválido | Cambio meramente cromático, señal de peligro oculta o efecto duplicado |
| Enemigo o jefe | Aviso, respuesta correcta e incorrecta, derrota, huida y nueva entrada | Daño sin aviso legible, patrón inevitable o rival derrotado que sigue bloqueando |
| Objeto, equipo, botín o recurso | Obtener, usar y volver a cargar. Probar inventario lleno si existe | Beneficio repetido, objeto consumido todavía activo o pérdida silenciosa |
| Mecanismo, puerta, trampa o plataforma | Aproximarse desde ambos lados, activar, interrumpir y volver | Arte y colisión discrepan, desplazamiento sin soporte o atrapamiento |
| Escenario, clima o terreno | Extremos de cámara, ida y vuelta, capas y encuentro con HUD | Agua sobre suelo seco, discontinuidad, salida invisible o foco tapado |
| Misión, diálogo o evento | Requisito ausente, éxito, reintento y partida previa al cambio | Bloqueo de progreso, recompensa duplicada o evento imposible para un guardado antiguo |
| Menú, icono o HUD | Estado disponible, activo y bloqueado, texto largo, tacto y teclado | Control inaccesible, seleccionado solo por color o acción incompatible con el estado |
| Luz, partículas, sonido o vibración | Fuente, inicio, límite, pausa, cancelación y alternativa reducida o silenciosa | Repetición por cuadro, efecto huérfano o información crítica solo sonora |
| Guardado, economía o sistema nuevo | Entrada inválida, límite, repetición y recuperación | Datos incompatibles, coste sin resultado o duplicación de inventario |
| Tipo aún no previsto | Identifica dueño, entradas, límites, efecto y retirada. Prueba el recurso análogo más próximo | No existe condición observable para determinar si funcionó |

## Evidencia proporcional

- Arte estático: maestro más montaje a escala real. Usa [Arte](ARTE.md). Para movimiento revisa tres vueltas, cierre y giro mediante [Movimiento](MOVIMIENTO_Y_ENTORNO.md).
- Comportamiento: prueba del controlador con estado inicial y final, captura del efecto y resultado tras reentrada si persiste. Sigue [Estados](ESTADOS_DEL_MUNDO.md).
- Interfaz: captura del lienzo con controles en 410 × 502 y ejecución de la acción. Una maqueta no es evidencia de entrada táctil.
- Recursos: procedencia, licencia, ruta, dimensiones y regeneración. Para cargas relevantes mide peso de archivos y memoria RGBA estimada (ancho × alto × 4 por textura decodificada). Separa estimación de medición en el reloj.
- Documentación o herramientas: verifica rutas, ejemplos y prueba enfocada. No atribuyas cambios visuales al juego por editar una guía.

Informa **PASS** solo si observaste el resultado, **FAIL** si difiere y **NOT_VERIFIED** si falta el medio para comprobarlo. La aprobación artística del propietario y la integración técnica son decisiones separadas.

## Ejemplos de alcance

- «Una puerta que se abre con el eco». Usa arte de mecanismo, señal de habilidad y estado persistente. No inventes un personaje ni exijas tres poderes a la puerta.
- «Un aliado que aparece al encender el brasero». Integra un evento de una sola aparición, ruta para guardados con el brasero encendido, poses y tres habilidades. Comprueba que el aliado no aparezca simultáneamente como cautivo y compañero.
- «Corrige el brillo del escudo». Conserva daño, progreso y coste. Compara antes y después sobre dos fondos, en movimiento reducido y durante el aviso del rival.
