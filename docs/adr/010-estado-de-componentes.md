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
- Si el código cambia y Figma no, vuelve a `beta`. Pasa también entre la fusión de un cambio de tokens que usa y la sincronización de Figma.
- Si deja de cumplir alguno de los cinco criterios, es `draft`, esté o no en Figma.

## Cómo se comprueba

`npm run checks` ejecuta cinco checks (`raw-values`, `prop-map`, `contracts`, `accessibility` y `drift`), calcula el estado y genera [`docs/componentes.md`](../componentes.md). Que un componente sea `draft` no hace fallar el comando; que un check no pase, sí.

| Qué | De dónde sale |
| --- | --- |
| 1. Contrato | El check `contracts`: esquema, props y valores iguales a los del código, tokens que existen, exportado y con prueba |
| 2. Historias y prueba | Cada valor de `variant` y `size` y cada estado del contrato aparecen en alguna historia, hay historia `Keyboard` y prueba. El puntero encima y el pulsado los pone el navegador: se revisan en la historia principal |
| 3. Solo tokens | El check `raw-values` |
| 4. Accesibilidad | El check `accessibility` (contraste, historias `Keyboard` y complemento de accesibilidad) y la fecha de la escucha con VoiceOver en [`docs/revisiones.json`](../revisiones.json) |
| 5. Evals | Los intentos desde `main`, revisados, de `evals/resultados.json` |
| Figma | Está en `figma/components.json`, el check `drift` no le encuentra diferencias y ni su código ni su contrato han cambiado desde el commit en que se guardó así |

Lo que sigue siendo de una persona: la escucha con VoiceOver, el resto de [`docs/accesibilidad.md`](../accesibilidad.md) que no se automatiza y la lectura del archivo de Figma con la skill [`components-to-figma`](../../.claude/skills/components-to-figma/SKILL.md). La escucha y `deprecated` se anotan en `docs/revisiones.json`, junto al issue que aprobó cada componente.

## Consecuencias

- `docs/componentes.md` se genera: no se edita a mano.
- El check `drift` compara con lo guardado en la última sincronización, no con el archivo de Figma. Un cambio hecho solo en Figma no se detecta.
- Cualquier cambio en el código o el contrato de un componente que está en Figma lo deja en `beta` hasta que se vuelve a pasar, aunque no cambie su aspecto.
- La fecha de VoiceOver no caduca sola si el componente cambia.
- Este ADR no dice cuándo caduca el resultado de un eval si el componente cambia después.
- Al escribir este ADR, `Button`, `Dialog`, `Input`, `Switch` y `Toast` son `draft` por el criterio 5: [`03-cancelar-clase`](../../evals/prompts/03-cancelar-clase.md) acierta 1 de 5 y los demás encargos que los usan no se han pasado. `Button` y `Switch`, los únicos en Figma, no pueden ser `stable` todavía.
