---
name: pixel-night-estilo
description: "Trigger: toda creación, sustitución o edición visible en Pixel Night, incluso con una frase breve, un adjunto o una tarea de juego que implique arte. Aplica a personajes, enemigos, criaturas, objetos, fondos, escenarios, efectos e interfaz."
---

# Dirección de arte antes de producir

Trabaja desde la raíz. No dependas de memoria de chats, nombres de modelos ni de que el usuario conozca esta guía. Conserva las instrucciones explícitas del usuario. Aplica el estilo del juego a lo que quede sin especificar. Una referencia de tema o anatomía por sí sola no cambia la dirección de arte.

Para nuevas criaturas o personajes aplica además [creación completa](../pixel-night-criatura/SKILL.md). El piloto visual es solo una etapa cuando la solicitud requiere una creación completa.

## 1. Convertir el pedido en un encargo visual

Extrae sujeto, función, emoción, rasgos pedidos y restricciones. Decide la vista, escala relativa, material dominante, rasgo distintivo, luz y entorno de prueba. Una ubicación sin definir admite un montaje temporal. No inventes misiones, estadísticas ni un lugar definitivo. Si el usuario solo pide ideas o revisión, detente en ese alcance. Si pide producción, sigue autónomamente hasta el nivel solicitado.

## 2. Ver las imágenes antes de dibujar

Lee docs/ARTE.md. Abre como imágenes docs/Canon.png y los recursos de la fila aplicable. No sustituir esta observación por nombres, hashes o descripciones. Si generas con imágenes, adjunta los referentes positivos reales al generador. Describe por separado qué tomar de cada uno. Conserva el encuadre lateral y los rasgos individuales. No uses la comparación negativa como entrada positiva.

| Encargo | Fuente adicional | Decisión que debe verse |
|---|---|---|
| Héroe, NPC, criatura o enemigo | Celda 48 de web/assets/hero-ember.png y el modelo del canon más próximo en volumen | Perfil para marcha lateral, peso apoyado, mirada legible y silueta propia. Compara masas y densidad del detalle, sin igualar alturas por fuerza. |
| Objeto, mecanismo o edificio | web/assets/flower.png, web/assets/altar.png y el escenario de destino | Escala relativa a la mano o cuerpo de Brasa, base apoyada, material identificable y estado usado distinguible. |
| Escenario | web/assets/trail.png y web/assets/ruins.png, más la zona vecina si existe | Fondo frío de menor contraste, plano medio narrativo, sendero continuo, primer plano lateral. Deja libres rostros, HUD y suelo jugable a y=355 en el lienzo 410×502. |
| Interfaz o efectos | web/index.html, web/watch.css y una captura del estado aplicable | Jerarquía, acción y estado legibles sin depender solo del color. Conservar la escena visible y separar controles y efectos del fondo. |

Si las imágenes no se pueden abrir, intenta recuperar los originales del mismo repositorio. Si sigue faltando una comparación, indica qué no pudiste verificar. No presentes una coincidencia visual como probada.

## 3. Diseñar una muestra maestra

Trabaja primero una pose o fragmento representativo. Para un diseño nuevo explora dos siluetas que cambien la distribución del peso y la función, no solo el color. Elige la que mejor se integre. Si ya hay un diseño aprobado, respétalo. Prioriza ilustración pixel art detallada con referencia visual. Conserva la fuente artística, después automatiza recorte, alineación, exportación y movimiento. La reproducibilidad empieza en el maestro guardado. Un exportador determinista no exige construir el dibujo desde primitivas. Si solo hay código, trabaja contornos, planos de luz y píxeles de transición de forma individual. Un prototipo geométrico sigue siendo un prototipo.

Usa contorno fino ciruela con variación local, sombra en solapes, luz lunar superior y rebote de fuentes próximas. Construye volúmenes con grupos de píxeles que siguen la forma. Reserva brillos intensos para ojos, fuego o magia. Elimina textura suelta que desaparezca a 1×. En metal separa borde iluminado, plano medio, junta oscura y reflejo del entorno. En tela pliega desde el punto de tensión. En piedra diferencia caras y fracturas. En alas conserva nervaduras y transparencia localizada.

**Ejemplo de entrada mínima** «Un droide de batalla tierno». Resuelve primero cómo protege y cómo transmite ternura. Ejemplo posible: autómata de una antigua puerta, peso bajo, una placa lateral plegable que cubre a un compañero, mirada inclinada y juntas de bronce con pátina. El mecanismo modifica la silueta. Conserva libertad para otra interpretación. No son obligatorios el bronce ni los adornos mágicos.

## 4. Rechazar a tiempo

Genera y abre el montaje de docs/ARTE.md. Observa primero 1× y luego 3×. Evalúa cada fila con evidencia visible. Marca CUMPLE, CORREGIR o SIN VERIFICAR. No sumes puntos para compensar un fallo.

- **Identidad y vista.** ¿Se entiende la dirección sin una flecha? En un cuerpo lateral deben diferenciarse planos cercano y lejano. Una cara frontal simétrica y dos pies paralelos fallan para marcha de perfil.
- **Forma y función.** ¿Se reconoce el oficio o comportamiento al ocultar el color? Si al quitar luces y ojos queda una caja genérica, rediseña masas y articulaciones.
- **Acabado.** ¿El mismo tamaño de píxel describe volumen y materiales tan bien como los vecinos? Si solo hay bandas planas, biseles mecánicos repetidos o ruido, corrige la ilustración.
- **Luz y contexto.** ¿Parece recibir la luz del lugar? Comprueba suelo, sombras de contacto, objetos superpuestos y contraste en dos fondos. En mapas prueba a Brasa y dos criaturas sobre la ruta y con HUD real.
- **Continuidad.** ¿Pueden mantenerse marcas, materiales, expresión, escala y apoyos al moverse o cambiar de estado? Para objetos prueba antes y después. Para escenas comprueba extremos de cámara.

Ante CORREGIR vuelve al maestro, cambia la causa y compara de nuevo sin pedir al usuario que redacte otro prompt. No pases a lote, animación completa o sustitución en el juego con una incompatibilidad visible. Si existe una limitación real, conserva la alternativa como borrador identificado y explica la limitación. El ejemplo de docs/NIMBO.md es un caso rechazado. No copiar su anatomía, acabado ni paleta como plantilla de producción.

## 5. Entrega y continuidad

Usa guardianes-pixel-art para exportar. Aplica docs/MOVIMIENTO_Y_ENTORNO.md y docs/ESTADOS_DEL_MUNDO.md según corresponda. Adjunta la muestra comparativa, referencias consultadas, decisión visual y límites de validación. Si hay movimiento entrega además la acción real. Diferencia propuesta, verificación técnica, aprobación del propietario e integración. Un agente no puede promover su propia propuesta a canon.

Para criaturas conserva la comparación a 1× y aplica [aceptación](../pixel-night-aceptacion/SKILL.md). Nimbo falla por diseño aun cuando su atlas contiene 16 siluetas. No deduzcas el estilo a partir de recuentos. Revisa la pieza junto a los sprites aprobados y dentro del mundo.
