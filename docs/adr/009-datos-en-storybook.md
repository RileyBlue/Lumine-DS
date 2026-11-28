# ADR-009 · Datos en Storybook

- **Estado:** Aceptado
- **Fecha:** 2026-11-28
- **Creado por:** Riley Sainz (RileyBlue)

## Contexto

El [ADR-001](001-alcance.md) deja fuera las gráficas y los paneles de datos, y pide un ADR nuevo antes de construirlos. Hace falta ver en Storybook los resultados de los [evals](../../evals/README.md), y la regla era que `evals/` solo se lee para corregir.

## Decisión

- Las páginas `Datos/` de Storybook son documentación, no parte del design system. Pueden mostrar datos con barras dibujadas en la propia página, con tokens.
- Esas barras no son un componente ni se usan en pantallas de la plataforma.
- `Datos/Evals` puede leer `evals/` para mostrar los resultados, sin copiar su texto en `src/`.

## Consecuencias

- Lo que el ADR-001 deja fuera sigue fuera del design system y de la plataforma. Para cambiarlo hará falta otro ADR.
