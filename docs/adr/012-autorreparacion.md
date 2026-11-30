# ADR-012 · Autorreparación

- **Estado:** Aceptado
- **Fecha:** 2026-11-30
- **Creado por:** Riley Sainz (RileyBlue)

## Contexto

`npm run checks` dice qué falla, y la skill [`ds-audit`](../../.claude/skills/ds-audit/SKILL.md) añade los hallazgos de [`docs/auditoria.md`](../auditoria.md). Algunos fallos tienen un único arreglo, que ya está escrito en los tokens, en [`docs/prop-map.md`](../prop-map.md) o en un contrato. Otros piden elegir. Hacía falta decidir qué puede arreglar Claude sin preguntar y qué decide siempre una persona.

## Decisión

**Regla de fondo:** Claude solo arregla sin preguntar lo que tiene una única respuesta correcta ya escrita. Si hay dos respuestas posibles o hay que escribir una nueva, decide una persona.

### Se repara solo

| Cuando falla | Se arregla así | Solo si |
| --- | --- | --- |
| Un valor escrito a mano | Se cambia por la clase del token que tiene el mismo valor y el mismo uso | Hay un solo token así. Si hay varios o ninguno, decide una persona |
| Una prop con un nombre prohibido | Se cambia por el nombre que da [`docs/prop-map.md`](../prop-map.md) | El mapa da un solo nombre, y la prop se usa al llamar a un componente. En la propia API o el contrato del componente, es un cambio de contrato |
| Una historia que falta | Se escribe a partir del contrato: sus variantes, sus tallas, sus estados y la historia `Keyboard` | Basta con lo que dice el contrato |
| Archivos generados sin regenerar | Se ejecuta el comando que los genera: `npm run tokens`, `npm run contrast`, `npm run figma-map` o `npm run checks` | El cambio que los desfasó ya está en la rama |
| Figma desfasado respecto al código | Se lleva el código a Figma con las skills [`tokens-to-figma`](../../.claude/skills/tokens-to-figma/SKILL.md) y [`components-to-figma`](../../.claude/skills/components-to-figma/SKILL.md) | La diferencia nace en el código ([ADR-008](008-fuente-de-verdad.md)). Si una skill dice que se pare y se pregunte, se pregunta |

### Decide una persona

- Crear un token ([ADR-001](001-alcance.md), principio 2, y [ADR-002](002-issue-en-tokens.md)).
- Un contraste que falla: cambiar un color cambia todo lo que lo usa.
- Cambiar un contrato o la API de un componente ([ADR-006](006-api.md)).
- Un cambio hecho en Figma que no está en el código: primero se decide si entra en los tokens o en el contrato ([ADR-008](008-fuente-de-verdad.md)).
- Borrar un componente o marcarlo `deprecated` ([ADR-010](010-estado-de-componentes.md)). Antes, Claude enseña en [`docs/relaciones.json`](../relaciones.json) dónde se usa.
- Fusionar a `main`.

### Los hallazgos de la auditoría

Siguen la misma regla:

- Se repara sola una imitación que se cambia por el componente que existe **sin cambiar cómo se ve**. Se comprueba con una captura de antes y otra de después.
- El resto lo decide una persona, como una imitación que se vería distinta, una pieza que falta o un componente sin usar.

### En todos los casos

- Cada reparación va en una rama con su PR y dice qué se reparó y por qué tenía una sola respuesta.
- Nunca se arregla un fallo quitando o aflojando la comprobación que lo encontró.
- `src/screens/antes.tsx` no se repara nunca: es la foto de partida ([ADR-001](001-alcance.md)).

## Consecuencias

- `AGENTS.md` lo recoge en «Permisos»: Claude repara solo lo que dice este ADR; el resto está en la lista de lo que decide una persona.
- Algunos fallos se arreglarán sin esperar a nadie. Fusionarlos sigue siendo de una persona, así que todo pasa por una revisión.
- Lo que no está en ninguna de las dos listas lo decide una persona hasta que un ADR diga otra cosa.
- Cuando un fallo de la primera lista no cumple su condición, como un valor con dos tokens posibles, pasa a decidirlo una persona.
