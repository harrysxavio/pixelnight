# Guardianes del Umbral · El eco del Umbral

Aventura de pixel art para navegador, con encuadre vertical de 410 × 502. [Jugar en la red privada de Tailscale](https://don-server.tail33bdb5.ts.net:8443/).

## Correr en tu equipo

Desde la raíz del proyecto, con Python 3:

```sh
python3 -m http.server 8765 --bind 127.0.0.1 --directory web
```

Abrí <http://127.0.0.1:8765/>. No hace falta instalar paquetes para jugar. Una vez cargada la partida no necesita Drive, SpriteCook ni un backend. Para volver a cargar la página necesitás el servidor. Este proyecto web no es firmware para el reloj.

## Cómo jugar

- Tocá o mantené las flechas para caminar. En teclado, usá ←/→ o A/D. El botón central o E inspecciona lo que tenés cerca.
- Acercate a la flor, avanzá hacia las raíces con Rúmbar y cruzá el arco. En las ruinas, usá **Inclinar** o T frente al brasero con Tizara. Es una simulación del giro; también se admiten eventos de orientación si el navegador ya los proporciona.
- En combate, mirá el aviso antes de la embestida. Usá los botones o 1 para esquivar, 2 para defender, 3 para atacar y 4, 5 o 6 para llamar a las criaturas en el orden de sus retratos. Huir permite reintentar.
- Tocá la brújula para consultar el diario. En **Pausa** (P o Esc) podés cambiar el grupo, reducir el movimiento o iniciar otra partida. Volvé al sendero con Velaria para descubrir algo nuevo.

El progreso se guarda en este navegador y origen. La URL local y la privada no comparten partidas. Si el almacenamiento está bloqueado, podés jugar pero no recuperar el progreso después de recargar.

## Preparar el combate

El enemigo espera mientras elegís. Tocá el retrato de cada criatura activa, seleccioná una técnica disponible y confirmá con **Combatir**. La marca ✓ indica lo equipado. Durante la pelea, tocá el retrato de la criatura que querés llamar. Las habilidades comparten recarga; mientras vuelve la energía podés atacar o defenderte. Si preferís cambiar el grupo, retirate y abrí **Pausa → Criaturas**.

| Criatura | Nivel 1 | Nivel 2 | Nivel 3 |
|---|---|---|---|
| Rúmbar | Latido subterráneo: demora un golpe | Eco de piedra: interrumpe el aviso | Sismo de raíces: daño fuerte |
| Tizara | Llamarada: daño directo | Brasa viva: golpe y curación | Estallido solar: más daño y recarga más larga |
| Velaria | Manto lunar: bloquea | Polvo de luna: protege y golpea | Reflejo de luna: devuelve daño |

## Después del rescate

En **Seguir explorando**, avanzá al extremo derecho de las ruinas e inspeccioná la salida. Si ya guardaste el rescate, no hace falta empezar de cero. Tocá la brújula y elegí **Nuevas misiones** para ver qué falta en cada zona.

1. En el bosque, buscá los hongos luminosos con Rúmbar. Investigá el extremo del camino tras la pelea.
2. En el santuario inundado, llevá a Tizara y Velaria. Inspeccioná el altar y completá la misión al otro lado.
3. Regresá al bosque con Velaria y examiná los hongos para completar la secundaria. Podés probar tus últimas técnicas en un **Duelo amistoso** en el santuario. Repetirlo no da niveles extra.

## Evidencia y fuentes

`node --test test/*.test.mjs` ejecuta las pruebas de lógica sin navegador. Consultá el [informe de pruebas](docs/PLAYTEST_REPORT.md) y el [manifiesto de arte](docs/ASSET_MANIFEST.md). `docs/PLAYTEST.md` corresponde a la versión anterior.

[Expansión: guía, pruebas y grabación de habilidades](docs/ECHOES.md)
