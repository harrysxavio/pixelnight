# Publicación del simulador privado

## Instalación actual

- Checkout: `/home/harrys/games/guardianes-del-umbral`, rama `main`.
- Servidor estático: `python3 -m http.server 8765 --bind 127.0.0.1 --directory /home/harrys/games/guardianes-del-umbral/web`.
- Tailscale Serve: `https://don-server.tail33bdb5.ts.net:8443/` → `http://127.0.0.1:8765/`, tailnet only. No cambies la ruta global del puerto 443, `/studio`, Nexus Studio ni Ovis.
- Actualizador: `guardianes-preview-sync.timer` de systemd de usuario, que ejecuta `tools/private-preview-sync.sh` cada minuto. Solo permite fast-forward de `origin/main` en este checkout y se detiene ante rama incorrecta, divergencia, borrados remotos o cambios locales en `web/`.

## Actualización manual y copia de seguridad

El timer publica commits nuevos automáticamente. Para una actualización manual o revisión de urgencia:

```sh
cd /home/harrys/games/guardianes-del-umbral
git status -sb
git fetch origin main
git rev-parse origin/main
git rev-parse HEAD
```

Revisá primero cualquier cambio local. No uses `reset --hard`, `clean`, `pull` con merge automático ni cambies de rama para ocultarlo. Antes de sustituir `web/`, guarda una copia fechada de la versión activa y de la configuración:

```sh
install -d -m 700 /home/harrys/don-server/backups/pixelnight
tar -czf /home/harrys/don-server/backups/pixelnight/web-before-main-SHA-FECHA.tar.gz \
  -C /home/harrys/games/guardianes-del-umbral web \
  -C /home/harrys/games/guardianes-del-umbral/.git guardianes-preview-sync.sh \
  -C /home/harrys/.config/systemd/user guardianes-preview-sync.service guardianes-preview-sync.timer
```

Comprueba que `git status --porcelain -- web/` está vacío y que `origin/main` es descendiente de `HEAD`. El temporizador hará el fast-forward y actualizará la fecha; también se puede disparar a mano:

```sh
systemctl --user start guardianes-preview-sync.service
systemctl --user status guardianes-preview-sync.service --no-pager
```

## Verificación de publicación

La entrada vigente es `web/index.html` → `web/watch.mjs`. El sincronizador actualiza `web/deploy-meta.json` con el SHA y fecha ISO en `America/Santiago`. El juego solicita ese dato con `cache: no-store` y lo muestra discretamente en **Pausa**. Al hacer fast-forward, el sincronizador toca cada archivo modificado bajo `web/`, forzando una fecha `Last-Modified` nueva para que el navegador revalide scripts, estilos e imágenes al recargar.

Verifica que el SHA de `git rev-parse HEAD` coincide con `git rev-parse origin/main` y con `web/deploy-meta.json`. Comprueba la raíz local con `curl -I http://127.0.0.1:8765/` y la URL privada con `curl -k -I https://don-server.tail33bdb5.ts.net:8443/`. Confirma Tailscale Serve con `tailscale serve status`; debe seguir indicando `tailnet only`. Ejecuta `node --test test/*.test.mjs` y acepta el recorrido desde un perfil de navegador aislado, sin tocar guardados personales.

## Reversión

Si falla la verificación, detén el temporizador antes de restaurar:

```sh
systemctl --user stop guardianes-preview-sync.timer
```

Extrae el respaldo en un directorio temporal, mueve la carpeta `web/` fallida a `backups/pixelnight/` y coloca en su lugar la carpeta `web/` archivada. No borres la copia fallida. El servicio estático y la ruta Tailscale pueden seguir activos porque la ruta no cambia. La web restaurada aparecerá como cambio local respecto a `main`, por lo que el sincronizador se negará a sobrescribirla hasta que un operador revise y cierre la reversión. Vuelve a habilitar el temporizador solo después de resolver ese estado:

```sh
systemctl --user start guardianes-preview-sync.timer
```

La copia previa a la publicación del 20 de diciembre de 2026 está en `/home/harrys/don-server/backups/pixelnight/web-before-main-d4aea60-20261220-1007.tar.gz`.
