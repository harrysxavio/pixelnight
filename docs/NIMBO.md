# Nimbo · escarabajo guardián

Diseño de escarabajo aprobado por el propietario. Mantener separado de Bito, el compañero del taller. Nimbo sigue en la [vista de prueba](../web/nimbo-preview.html) y no modifica la aventura, la colección ni los guardados.

![Protección, reposo y apertura](art/nimbo-shell.png)

Un ojo turquesa, juntas de bronce, cuatro patas y placas lilas superpuestas. La bisagra levanta la coraza al explorar y baja la visera hasta proteger la lente. La silueta de perfil y las sombras violetas lo acercan a Rúmbar, mientras que la lente y los remaches distinguen el mecanismo.

## Movimiento y revisión

- La tira de estados contiene reposo, atención, apertura, protección, mirada baja, repliegue, exploración y saludo. Los gestos se reproducen con preparación y regreso. La reducción de movimiento selecciona el momento principal.
- La [marcha](art/nimbo-steps.gif) usa parejas diagonales, 16 muestras y una zancada de 24 píxeles fuente. El paso avanza según la distancia al suelo. Las suelas llegan a la fila 79. La vista utiliza la escala 1,16 y velocidad 20 del reloj.
- En la vista, flechas para caminar, E para explorar, Q para cerrar la coraza, espacio para saludar y M para movimiento reducido. Estos gestos son independientes de las tres técnicas del ensayo.
- El maestro ilustrado se generó a partir del adjunto. El exportador usa la primera postura para conservar la identidad al construir apoyos mecánicos, independientemente de los bocetos de marcha de la mitad inferior.

~~~sh
# Exportar con sharp y verificar el recurso.
node tools/animation/build-nimbo.cjs
node tools/animation/inspect-walk.mjs web/assets/nimbo-walk.png 79
# Renderizar el sendero con @napi-rs/canvas.
node tools/animation/proof-nimbo.mjs /tmp/nimbo
node --test test/*.test.mjs
~~~

## Archivo · diseño original rechazado

El [bípedo original](art/nimbo-original.png) y la [comparación histórica](art/nimbo-revision.png) son ejemplos negativos. La aprobación se limita al escarabajo y su marcha.

## Técnicas en evaluación

En la vista aislada, cada botón arranca un turno independiente de prueba contra el lobo (Brasa 3 de 5, rival 10 de 10). Se usa createRounds con catálogo local. El jugador puede repetir cada ensayo sin modificar su partida.

- Rayo de prisma concentra la luz de la lente y quita 3. El lobo responde. Descansa un turno.
- Coraza espejo cierra la visera, bloquea el golpe y devuelve 2 al atacante. Descansa dos turnos.
- Pulso de ámbar abre el caparazón y cura hasta 2 de vida de Brasa antes de la réplica. Descansa dos turnos.

Generar los fotogramas con node tools/animation/proof-nimbo-duel.mjs. La propuesta aún no incorpora a Nimbo a la campaña.

![Tres turnos de prueba](art/nimbo-powers.gif)
