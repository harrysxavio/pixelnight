# Avatar — marcha v2 (candidato de revisión)

El archivo `web/assets/hero-walk-v2.png` contiene 12 celdas RGBA de 80×80, dibujadas como secuencia nueva, no interpoladas desde una única pose. Alineación por línea de suelo, escala fija, mirando a la derecha. El ciclo se reproduce en orden 0–11 con fase por distancia; se refleja al caminar a la izquierda. Si no carga, se conserva la hoja anterior. No se cambia el arte ni el ritmo de los compañeros.

La hoja de origen generada mantiene el avatar de capa terracota, botas, bolso y farol. La tira fue recortada de una grilla 4×3; se comprobó que los 12 cuadros son distintos. El GIF de esta carpeta muestra el ciclo en el sitio (no es una grabación del juego). El patrón de contacto y el deslizamiento de pies requieren revisión en juego en ambas direcciones. No se afirma que se haya validado el firmware ni la fluidez percibida.

Antes de integrar a la rama de juego: revisar la marcha derecha e izquierda, arranque, frenado, cambio de dirección y velocidad respecto al suelo. El espaciado de los compañeros se evaluará en revisiones posteriores.
