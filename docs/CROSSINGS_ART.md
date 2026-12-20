# La llamada · mapa de arte

`python3 tools/prepare_crossings.py --check` (Pillow) compara las seis imágenes con su reconstrucción. Sin `--check` las regenera. Los fondos de 410 × 502 mezclan las dos orillas adyacentes del paquete local y suman agua, reflejos y un cruce específico: piedras en `ford`, tablones en `hollow`, sillares en `causeway`. Los personajes no están pegados al paisaje.

`luma`, `mora` y `warden`: diseños originales, RGBA, 640 × 80, ocho celdas de 80 × 80, ancla (40,80). Reposo 0–1 (bucle 2 fps), pasos fuente 2–5 (bucle por distancia), alerta 6 e impacto 7 (pose por evento). Luma usa una tira de marcha adicional.

## Marcha

`python3 tools/prepare_walk.py --check` usa Pillow, NumPy y OpenCV solo durante la preparación. Para el héroe esta exportación es de respaldo. El recurso activo se describe en [Brasa](BRASA.md). Los cinco archivos `*-walk.png` son RGBA de 1280 × 80, celdas 0–15 de 80 × 80, bucle por distancia (15 unidades/s ÷ 8,5 × 16 ≈ 28 cambios de pose/s). Son poses derivadas de un dibujo estable por personaje, no 16 ilustraciones manuales. La trayectoria separa patas, capa, cola y alas. La prueba exige 16 cuadros distintos y menor cambio máximo de silueta entre cuadros que las cuatro poses originales, incluido el cierre del bucle. No mide FPS del reloj.
