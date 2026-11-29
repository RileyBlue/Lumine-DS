# ADR-010 · Estado de los componentes

- **Estado:** Aceptado
- **Fecha:** 2026-11-29
- **Creado por:** Riley Sainz (RileyBlue)

## Contexto

[`docs/componentes.md`](../componentes.md) marca a mano lo que cumple cada componente. No dice si está listo para usarse, y una marca puede quedarse antigua cuando el componente cambia.

## Decisión

El estado de cada componente se calcula a partir de lo comprobado. Nunca se elige ni se edita a mano. La única excepción es `deprecated`.

| Estado | Cuándo |
| --- | --- |
| `draft` | El componente existe, pero falla algún criterio |
| `beta` | Cumple los cinco criterios |
| `stable` | Es `beta` y además está en Figma, alineado con el código |
| `deprecated` | Lo pone a mano una persona. Prevalece sobre el estado calculado |

### Los cinco criterios

1. **Contrato:** está completo, cumple [`contracts/contract.schema.json`](../../contracts/contract.schema.json) y el código coincide con él.
2. **Historias y prueba:** hay historias de Storybook de todas sus variantes y estados, y un test de su lógica.
3. **Solo tokens:** no tiene valores escritos a mano.
4. **Accesibilidad:** cumple [`docs/accesibilidad.md`](../accesibilidad.md).
5. **Evals:** si algún encargo de `evals/prompts/` lo usa, ese eval acierta. Si ninguno lo usa, este criterio no cuenta.

Lo que no se ha comprobado no cuenta como cumplido.

### El criterio 5

- Un encargo **usa** un componente cuando algún punto de su checklist se comprueba contra su contrato, `contracts/<componente>.json`. Un punto que se comprueba contra la carpeta `contracts/` entera no cuenta.
- Su eval **acierta** cuando al menos **4 de sus 5 intentos desde `main`**, revisados por una persona, aciertan según las reglas de [`evals/README.md`](../../evals/README.md). Los intentos desde `antes` no cuentan.
- Mientras no haya 5 intentos revisados, el componente no cumple el criterio.
- Si lo usan varios encargos, tienen que acertar todos.

Para calcular el estado se pueden leer los resultados y los checklists de `evals/`. Al construir sigue sin leerse. Es una excepción, como la del [ADR-009](009-datos-en-storybook.md).

### Figma

- Un componente está **alineado** cuando lo que hay en Figma coincide con lo que hoy dicen su código, su contrato y sus tokens ([ADR-008](008-fuente-de-verdad.md)).
- Si el código cambia en algo que Figma muestra y Figma no se actualiza, vuelve a `beta`. Pasa también entre la fusión de un cambio de tokens que usa y la sincronización de Figma.
- Si deja de cumplir alguno de los cinco criterios, es `draft`, esté o no en Figma.

## Cómo se comprueba

Hoy no hay un comando que calcule el estado: cada criterio se comprueba así.

| Qué | Cómo |
| --- | --- |
| 1. Contrato | Validar el contrato contra el esquema y comparar con él las props, las variantes y los estados del código |
| 2. Historias y prueba | Leer las historias y la prueba, y ejecutar `npm test`. El puntero encima y el pulsado los pone el navegador: se revisan en la historia `Default`, y el foco, en `Keyboard` |
| 3. Solo tokens | El comando 1 del [ADR-001](001-alcance.md) y el comando 3 del [ADR-003](003-clases-de-tokens.md) no devuelven líneas en sus archivos |
| 4. Accesibilidad | Los checklists de [`docs/accesibilidad.md`](../accesibilidad.md), incluida la escucha con VoiceOver de una persona |
| 5. Evals | Contar en `evals/resultados.json` los intentos desde `main`, revisados, de cada encargo que lo usa |
| Figma | El checklist de la skill [`components-to-figma`](../../.claude/skills/components-to-figma/SKILL.md), leyendo el archivo de Figma |

## Consecuencias

- Mientras no exista un comando que lo calcule, el estado no se anota en ningún archivo.
- Las marcas de `docs/componentes.md` siguen escribiéndose a mano y no son el estado. Adaptar esa tabla y las skills que la rellenan queda para otro cambio.
- No está decidido dónde se marca `deprecated`. El esquema de los contratos no tiene un campo para ello.
- `figma/components.json` no guarda de qué versión del código salió cada componente, así que ver si sigue alineado es una revisión manual.
- Este ADR no dice cuándo caduca el resultado de un eval si el componente cambia después.
- Al escribir este ADR, `Button`, `Dialog`, `Input`, `Switch` y `Toast` son `draft` por el criterio 5: [`03-cancelar-clase`](../../evals/prompts/03-cancelar-clase.md) acierta 1 de 5 y los demás encargos que los usan no se han pasado. `Button` y `Switch`, los únicos en Figma, no pueden ser `stable` todavía.
