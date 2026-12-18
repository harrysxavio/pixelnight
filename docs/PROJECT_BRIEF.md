# Guardianes del Umbral — brief de la primera escena

## Visión
Una aventura nocturna breve y acogedora sobre explorar, ayudar a criaturas y descubrir que cada nueva amistad permite percibir el mundo de otra manera. El tono combina misterio, ternura y humor. La referencia emocional es descubrir y encariñarse con compañeros; el universo, criaturas, nombres y arte deben ser propios.

## Formato
- Dispositivo final previsto: Waveshare ESP32-S3-Touch-AMOLED-2.06.
- Marco de juego: 410 × 502, vertical.
- Primera entrega: simulador interactivo para navegador, adaptable a móvil y computador.
- El simulador sirve para revisar juego y arte. El firmware físico será una etapa posterior y deberá medirse en el dispositivo real.

## Experiencia principal
El jugador elige un compañero visible que camina a su lado. Las criaturas rescatadas aportan capacidades conocidas. Si una escena coincide con una capacidad disponible, la criatura apropiada ayuda automáticamente y el juego muestra qué hizo. El jugador no debe invocarla mediante un menú.

### Primera escena jugable
1. El jugador entra al Sendero de las Raíces durante la noche.
2. Puede avanzar, detenerse e inspeccionar el entorno.
3. Una entrada oculta bloqueada por raíces sugiere que hay algo detrás.
4. Rúmbar detecta vibraciones y revela la puerta sin que el jugador cambie de compañero.
5. Al otro lado, una criatura está atrapada entre lianas luminosas.
6. El jugador decide cómo acercarse: ofrecer luz, liberar una liana con cuidado o esperar en silencio.
7. La escena muestra la reacción de la criatura y guarda el resultado localmente.

La primera escena debe cerrar este ciclo de principio a fin; no basta con tener sus pantallas o componentes aislados.

## Personajes
### Avatar
Aventurero adulto joven, silueta legible, ropa de viaje oscura y una bufanda/capa corta color terracota. El avatar debe sentirse vivo mediante postura, pasos, giros de cabeza, inspección y reacciones. Mantener el diseño consistente entre todas las animaciones.

### Rúmbar
Criatura pequeña y robusta, de placas pétreas azul-violeta, tres grietas ámbar en el lomo, ojos dorados y orejas anchas que perciben vibraciones. Expresivo, curioso y confiable; no debe parecer una tortuga ni un personaje de otra franquicia.

Capacidad: **Latido subterráneo**. Rúmbar apoya las orejas, detecta el hueco, concentra un brillo ámbar y produce ondas por el suelo. Las raíces reaccionan y revelan la puerta. La secuencia debe mostrar causa y efecto.

### Criatura rescatable
Nombre provisional: **Velaria**. Ser flotante pequeño, de cuerpo ciruela y alas asimétricas translúcidas con una luz creciente en el lomo. Está asustada, no agresiva. La interacción debe permitir que el jugador se acerque con cuidado y mostrar una reacción diferente según la decisión.

## Dirección artística
- Pixel art detallado con sensación 2.5D: personajes y objetos en sprites; escenarios con capas de profundidad.
- Paleta: índigo y azul noche, sombras verde azulado, acentos ámbar y pequeñas luces turquesa.
- Escenario: sendero estrecho, raíces grandes, ruinas de piedra, plantas luminosas y bruma. Mantener la escena enfocada para que avatar, compañero y hallazgo siempre se lean.
- El arte conceptual puede ser más pictórico; los assets del juego deben reconstruirse como piezas coherentes y animables, no recortar la imagen completa para usarla como fondo.
- Mantener escala de pixel, grosor de contorno, iluminación, proporciones y paleta comunes en todos los elementos.

## Movimiento y efectos requeridos
Crear spritesheets separados y documentados para el avatar y Rúmbar. Como mínimo:
- Avatar: idle, caminar, detenerse/mirar, inspeccionar y reaccionar.
- Rúmbar: idle, caminar, escuchar el suelo, activar Latido subterráneo, caminar con el jugador y celebrar.
- Velaria: flotar en reposo, asustarse, observar al jugador y reaccionar a cada decisión.

El escenario necesita movimiento ambiental visible pero sutil (por ejemplo, luciérnagas, bruma, hojas y pulsación de las plantas). Latido subterráneo requiere anticipación, destello en el lomo, ondas expansivas, reacción de raíces y transición de la puerta. La animación debe funcionar en bucle solo donde corresponda; acciones narrativas deben reproducirse una vez y volver a un estado estable.

## Interacción y legibilidad
- Acciones principales accesibles con toques grandes y claros.
- En computador, admitir ratón y teclado para probar el mismo juego.
- No depender de gestos físicos; si más adelante se simula un gesto del reloj, incluir acción táctil equivalente.
- Usar iconos reconocibles y texto breve; evitar párrafos sobre el escenario.
- Los menús nunca deben tapar la relación visual entre avatar y compañero durante la exploración.
- Incluir pausa/reanudación y una forma sencilla de repetir la escena durante las pruebas.

## Criterios de aceptación de la primera escena
La escena está lista para revisión de producto cuando:
1. Abre desde el servidor en un navegador móvil y de escritorio con composición vertical 410 × 502.
2. El avatar y Rúmbar se mueven mediante frames; no se ven como imágenes quietas con botones.
3. El jugador puede explorar e inspeccionar una zona y entiende dónde actuar.
4. Rúmbar activa Latido subterráneo automáticamente, con animación y efecto legibles.
5. La puerta cambia visiblemente de estado y el jugador puede cruzarla.
6. Velaria muestra una reacción visible y distinta según la decisión.
7. La partida se puede repetir y el resultado se guarda localmente.
8. No se requieren red ni servicios externos para completar el ciclo.
9. Se entrega una captura o grabación de la escena corriendo, junto con instrucciones de inicio y una lista honesta de limitaciones.

## Fuera de este primer corte
Combate, mundo abierto, catálogo grande, editor libre de criaturas, sincronización entre hermanos, IA generativa en tiempo de juego y firmware final. Se podrán evaluar después de validar el ciclo de exploración y rescate.
