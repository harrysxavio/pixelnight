---
name: pixel-night-cooperacion
description: "Trigger: misión o interacción que necesita la habilidad de otra criatura, activación automática al aceptar o reclutamiento condicionado."
---

# Cooperación en el mundo

Usa [eventos](../pixel-night-eventos/SKILL.md) para el acceso y [habilidades](../pixel-night-abilities/SKILL.md) para el repertorio. Caso de referencia [taller](../../../docs/TALLER_DROIDE.md).

1. Separa destino y ubicación en el mapa. Si se pide un lugar concreto pero queda abierta su ubicación, conéctalo al recorrido. Traza desde una partida nueva cómo se consigue el aliado antes del bloqueo. Descarta ciclos donde la recompensa sea su propio requisito.
2. Declara en datos la capacidad, condición de desbloqueo, alcance (equipo o colección), coste, objetivo, efecto y repetibilidad. Distingue habilidad de campo y técnica equipada. Busca por capacidad explícita, nunca por color o nombre del ataque. Si hay varios candidatos, prioriza activos y luego reserva por orden estable de catálogo. Muestra quién actuará.
3. Comparte la misma comprobación entre interfaz y ejecución. Sin candidato explica cómo obtenerlo y permite salir. Aceptar vuelve a validar ubicación, objetivo, disponibilidad y estado. Si cambia el proveedor anunciado, renueva la oferta. Cancelar, entrar y recargar no equivalen a aceptar.
4. Bloquea la doble pulsación. Representa preparación, contacto, reacción del entorno y recuperación. La lógica decide el efecto incluso con animación reducida. Aplica coste, progreso, mundo y recompensa en una única transición persistente por ID. Si falla el guardado conserva el estado anterior y ofrece reintento. Tras interrupción restaura pendiente o completo según el último guardado válido.
5. Prueba las dos ramas desde la aventura, reserva, sin proveedor, dos proveedores, equipo lleno, repetición, salida y recarga. Verifica que las demás misiones conservan sus requisitos. Entrega evidencia del cambio de estado y del efecto visual en el juego.
