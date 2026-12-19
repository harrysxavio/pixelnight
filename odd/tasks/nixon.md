# Nixon · La llamada del Umbral
Base cf51b38. Reference: project brief and official supplied v1.2 assets. No MCP.
## Specs
S1: “aun el movimiento de los personajes no es fluido, revisalo parece cortado, falla un poco el modo combate porque no hay control de saber si va bien o mal o si las habilidades son las mas adecuadas, es algo mecánico, falta agregarle mas criaturas y carece un poco de historia o suspenso, siento que todo pasa muy rapido, faltan mas escenarios y que temgan sentido entre ellos que cambien poco a poco para dar sentido de coherencia. principalmente hay que mejorar la mecánica de combate y las animaciones de movimientos, quizas mas frames, y faltan mas escenarios y bestias para el juego, al inicio hay que agregarle una especie de intro al juego, como decirle "bienvenido nixon a este mundo creado para ti" o algo asi mas místico y mejor dicho”
S2: “Tiempo real con pausa táctica (recomendado)” — “El rival anuncia su intención. Al elegir una habilidad se frena la acción para comparar efectos y decidir sin apuro.”
S3: “Conectar las zonas actuales (recomendado)” — “Tres tramos nuevos entre los cuatro escenarios actuales, con cambios graduales del paisaje, pistas y una bestia propia en cada tramo.”
S4: “un híbrido entre las 3 opciones” — “Entenderlas y ganarse su confianza”, “Reclutarlas a todas”, “Rivales y guardianes”.
S5: “por favor recuerda dejar en el repositorio github todo el proyecto y la documentación para asegurar que cualquier agente con modelo mas bajo, como luna high, pueda seguir el desarrollo sin fallar, creando todos los entregables necesarios coherentes y consistentes con el proyecto actualmente”
## Tasks
T1 · S1/S3/S4 · parent: connected adventure, saves, companion and story · 370c2ff
T2 · S1/S2/S4 · parent: tactical battle simulation · 370c2ff
T3 · S1/S3/S4 · parent: painted connective zones and bestiary sprites · ec43f70
T4 · S1 · parent: higher density walk cycles · ec43f70
T5 · S1–S4 · parent: runtime integration, onboarding, UI and render · c469a07
T6 · S1–S4 · parent: playtests, capture and docs · c469a07
T7 · S5 · parent: continuity guide, clean checkout checks and GitHub branch · handoff commit; verify remote separately
## Contract
Read odd/tasks/nixon-contract.md. Isolated storage only. No MCP or commits by workers.
## Log
L1: aun el movimiento de los personajes no es fluido, revisalo parece cortado, falla un poco el modo combate porque no hay control de saber si va bien o mal o si las habilidades son las mas adecuadas, es algo mecánico, falta agregarle mas criaturas y carece un poco de historia o suspenso, siento que todo pasa muy rapido, faltan mas escenarios y que temgan sentido entre ellos que cambien poco a poco para dar sentido de coherencia. principalmente hay que mejorar la mecánica de combate y las animaciones de movimientos, quizas mas frames, y faltan mas escenarios y bestias para el juego, al inicio hay que agregarle una especie de intro al juego, como decirle "bienvenido nixon a este mundo creado para ti" o algo asi mas místico y mejor dicho
L2: Tiempo real con pausa táctica (recomendado); Conectar las zonas actuales (recomendado); un híbrido entre las 3 opciones
L3: Reproduced 2.30 s attack-only first victory with 3 HP. Sixteen runtime samples use just four source frames.
L4: All four workers hit quota before writing. Parent implemented inline. Discarded optical flow artifacts for articulated rendering from a stable source pose. 54/54 engine and presentation checks.
L5: por favor recuerda dejar en el repositorio github todo el proyecto y la documentación para asegurar que cualquier agente con modelo mas bajo, como luna high, pueda seguir el desarrollo sin fallar, creando todos los entregables necesarios coherentes y consistentes con el proyecto actualmente
L6: All seven locations and four encounters passed offline after HTTPS load. Original legacy fixture resumed Confianza, all five actors requested all 16 columns. See docs/NIXON.md. Publication requires an authenticated GitHub writer; never overwrite main.
