# Referencia maestra de marcha 4×4

Este directorio conserva, dentro del repositorio del juego, la guía compartida en el chat y los datos usados para construir la caminata del héroe.

- [`Pixel_Night_Especificacion_Marcha_4x4.md`](Pixel_Night_Especificacion_Marcha_4x4.md): reglas de ciclo, pivote, apoyo y orden temporal.
- [`Pixel_Night_Marcha_4x4_Joints.json`](Pixel_Night_Marcha_4x4_Joints.json): las 16 poses numeradas, articulaciones y contactos de D/I. El constructor V7 lee este archivo para documentar las fases junto al arte.
- [`Pixel_Night_Esqueleto_4x4_Transparente.png`](Pixel_Night_Esqueleto_4x4_Transparente.png): esqueleto en 4×4 para comparar posiciones.
- [`Pixel_Night_Preview_Marcha_4x4.gif`](Pixel_Night_Preview_Marcha_4x4.gif): referencia animada a 70 ms por pose y espejada horizontalmente para la izquierda.
- [`Original_16_pose_lateral_guide.png`](Original_16_pose_lateral_guide.png): lámina visual de 16 poses consecutivas, derecha anatómica azul e izquierda anatómica naranja.
- [`generar_guia.py`](generar_guia.py): generador de los recursos originales de la guía.

Implementación del juego: [`../../AVATAR_WALK_V7.md`](../../AVATAR_WALK_V7.md). Mantener F01→F16 para ambos sentidos; izquierda refleja cada pose, pero no invierte el tiempo. La variante 8+8 de la especificación solo aplica si el runtime no puede reflejar una celda.
