# ADR-011 · Cifras de salud del design system

- **Estado:** Aceptado
- **Fecha:** 2026-11-30
- **Creado por:** Riley Sainz (RileyBlue)

## Contexto

Hace falta ver en Storybook cómo está el design system y hacia dónde va: estado de componentes, accesibilidad, Figma, evals y si un agente puede leerlo. Para dibujar la evolución hay que guardar cada cifra por fecha. Parte de ellas sale de `evals/`, y hasta ahora solo se podía leer para corregir, para la página `Datos/Evals` ([ADR-009](009-datos-en-storybook.md)) y para el estado de los componentes ([ADR-010](010-estado-de-componentes.md)).

## Decisión

- `npm run checks` guarda en [`metrics/metrics.json`](../../metrics/metrics.json), una entrada por fecha, las cifras que enseñan las páginas `Datos/`. Las fórmulas están en [`scripts/checks/health.mjs`](../../scripts/checks/health.mjs) y cada página explica las suyas.
- Para esas cifras se puede leer [`evals/resultados.json`](../../evals/resultados.json). Solo se guardan recuentos por encargo (intentos revisados y que aciertan), nunca el texto de los encargos ni de sus checklists. Al construir, `evals/` sigue sin leerse.
- Cada nota va de 0 a 10 y es una parte cumplida. El número de componentes no es una medida de éxito. Lo que no se ha comprobado no cuenta como cumplido, y un día sin dato no se dibuja como cero.
- Los hallazgos de la auditoría se cuentan en el código: las líneas que devuelve el comando 1 del [ADR-001](001-alcance.md). El primer dato es el del día de la auditoría, recontado en el historial.
- Estas cifras no son un check: no hacen fallar `npm run checks`.

## Consecuencias

- `metrics/metrics.json` va en el repositorio, así que las copias que reciben las sesiones de eval llevan esos recuentos, como ya llevaban los del estado de los componentes.
- El recuento de la auditoría no cubre las piezas copiadas ni los nombres. Las líneas de `src/screens/antes.tsx` no bajan, porque esa pantalla no se cambia.
- «Al día», en la preparación para IA, quiere decir que lo que nombran los documentos existe, no que lo que explican sea cierto.
- Cambiar una fórmula cambia las cifras a partir de ese día; las entradas anteriores no se recalculan.
