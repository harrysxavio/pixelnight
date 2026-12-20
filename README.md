# Guardianes del Umbral · El eco del Umbral

**Empieza por [AGENTS.md](AGENTS.md)** · [guía breve para agentes y personas](docs/START_HERE.md) · [última prueba jugable](docs/NIXON.md).

Aventura de pixel art para navegador, con encuadre vertical de 410 × 502. [Jugar en la red privada de Tailscale](https://don-server.tail33bdb5.ts.net:8443/).

## Correr en tu equipo

Desde la raíz del proyecto, con Python 3:

```sh
python3 -m http.server 8765 --bind 127.0.0.1 --directory web
```

Abrí <http://127.0.0.1:8765/>. No hace falta instalar paquetes para jugar. Una vez cargada la partida no necesita Drive, SpriteCook ni un backend. Para volver a cargar la página necesitás el servidor. Este proyecto web no es firmware para el reloj.

## Cómo jugar

- Tocá o mantené las flechas para caminar. En teclado, usá ←/→ o A/D. El botón central o E inspecciona lo que tenés cerca.
- Acercate a la flor, avanzá hacia las raíces con Rúmbar y cruzá el arco. En el vado, acercate a Luma y escuchá al río. En las ruinas, usá **Inclinar** o T frente al brasero con Tizara. Es una simulación del giro; también se admiten eventos de orientación si el navegador ya los proporciona.
- En combate el rival siempre espera. Elegí Atacar (3), Defender (2), Habilidades (Q, luego tocar al compañero o usar 4–6) o Retirarse. Volver desde Habilidades no gasta turno. El golpe de Brasa quita dos puntos. Defender bloquea y devuelve un punto contra ataques fuertes.
- Tocá la brújula para consultar el diario. En **Pausa** (P o Esc) podés cambiar el grupo, reducir el movimiento o iniciar otra partida. Volvé al sendero con Velaria para descubrir algo nuevo.

El progreso se guarda en este navegador y origen. La URL local y la privada no comparten partidas. Si el almacenamiento está bloqueado, podés jugar pero no recuperar el progreso después de recargar.

## Preparar el combate

[Ver controles en 410 × 502](docs/evidence/combate-turnos.png)

Tocá cada retrato, elegí una técnica y confirmá con **Combatir**. Cada criatura descansa uno o dos turnos tras usar su técnica. La demora se acumula hasta cancelar una respuesta del enemigo. Podés retirarte y cambiar de grupo desde **Pausa → Criaturas**.

| Criatura | Nivel 1 | Nivel 2 | Nivel 3 |
|---|---|---|---|
| Rúmbar | Latido subterráneo: demora un golpe | Eco de piedra: interrumpe el aviso | Sismo de raíces: daño fuerte |
| Tizara | Llamarada: daño directo | Brasa viva: golpe y curación | Estallido solar: más daño y recarga más larga |
| Luma | Rocío: cura y demora | Marea: golpe y demora | Río espejo: cura y refleja |
| Velaria | Manto lunar: bloquea | Polvo de luna: protege y golpea | Reflejo de luna: devuelve daño |

## Después del rescate

En **Seguir explorando**, avanzá al extremo derecho de las ruinas e inspeccioná la salida. Si ya guardaste el rescate, no hace falta empezar de cero. Tocá la brújula y elegí **Nuevas misiones** para ver qué falta en cada zona.

1. Escuchá el ritmo de Mora en la Hondonada de Esporas. En el bosque, buscá los hongos luminosos con Rúmbar. Investigá el extremo del camino tras la pelea.
2. Vencé a Tenaza de Sal en la calzada. En el santuario inundado, llevá a Tizara y Velaria. Inspeccioná el altar y completá la misión al otro lado.
3. Regresá al bosque con Velaria y examiná los hongos para completar la secundaria. Podés probar tus últimas técnicas en un **Duelo amistoso** en el santuario. Repetirlo no da niveles extra.

En partidas anteriores podés ver el prólogo desde **Pausa → Volver a oír la voz** sin reiniciar. Volvé desde las ruinas hacia la izquierda para encontrar a Luma. Si ya tenés tres compañeros, dejá uno en reserva en **Criaturas → Detalles** antes de sumarla.

## Evidencia y fuentes

[Versión actual: recorrido, combate y capturas](docs/NIXON.md)

Versiones anteriores y fuentes:

`node --test test/*.test.mjs` ejecuta las pruebas de lógica sin navegador. Consultá el [informe de pruebas](docs/PLAYTEST_REPORT.md) y el [manifiesto de arte](docs/ASSET_MANIFEST.md).

[Expansión: guía, pruebas y grabación de habilidades](docs/ECHOES.md)
