---
name: pixel-night-aceptacion
description: "Trigger: alta o revisión de criatura, mascota o compañero de Pixel Night, incluso con un pedido breve. Contrasta arte, movimiento, poses y juego con evidencia."
---

# Aceptación de criaturas

Lee [GDD de criaturas](../../../docs/GDD_CRIATURAS.md). Aplica el alcance pedido. En altas completas usa el contrato desde el inicio. Un ajuste puntual conserva el resto y repite las pruebas afectadas.

1. Abre [Canon.png](../../../docs/Canon.png) como imagen. Compara el candidato con dos referentes al tamaño de juego, sobre el mismo suelo y luz. Anota dos semejanzas observables y la diferencia intencional. Si se ve frontal, plano, pegado o fuera de escala, corrige el maestro antes de animar. No rescates un diseño rechazado cambiando colores.
2. Reproduce el gesto más difícil y la locomoción dentro del motor. Traza apoyo o trayectoria, prueba un límite y mide la deriva. Corrige antes de multiplicar acciones. Comprueba que los cuadros activos sean los que muestra world.mjs.
3. Conecta el repertorio y la ruta. Reproduce la partida por controles con almacenamiento aislado. Completa el registro y ejecuta la suite. Para un compañero jugable sustituye ID por su identificador real:

~~~sh
# Falla si el alta no llegó al catálogo. Evita un verde con cero pruebas del candidato.
node tools/animation/check-companion.mjs ID
# Regresiones del juego y de los demás integrantes.
node --test test/*.test.mjs
~~~

4. Abre los archivos finales de evidencia y contrasta con la GDD. Cada fila recibe PASS, FAIL o NOT_VERIFIED con ruta y observación. Si algo falla, corrige el origen y vuelve a exportar. Si faltan herramientas, intenta otra vía local y conserva como pendiente cualquier criterio que sigas sin poder observar. No cambies el umbral para aprobar al candidato. Solo el propietario incorpora nuevos referentes al canon.
