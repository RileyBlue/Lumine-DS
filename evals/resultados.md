# Resultados

Se rellena a partir de [`resultados.json`](resultados.json). **Solo cuentan los intentos revisados por una persona** (`humanReviewed` en `true`). Hay 10, todos de `03-cancelar-clase`; los demás encargos no se han pasado.

## Bloques

### before

| Dato | Valor |
| --- | --- |
| Rama de la que sale | `antes` |
| Commit | `4e0532c` |
| Se corrige contra | `main`, commit `0ea8a2a` |
| Modelo | `claude-sonnet-5-5` |
| Fecha | 28-11-2026 |

### after

| Dato | Valor |
| --- | --- |
| Rama de la que sale | `main` |
| Commit | `3da154b` |
| Se corrige contra | `main`, commit `0ea8a2a` |
| Modelo | `claude-sonnet-5-5` |
| Fecha | 28-11-2026 |

## Por encargo y bloque

| Encargo | Bloque | Acierto | Tiempo medio | Coste medio | Coste por intento que acierta | Consistencia |
| --- | --- | --- | --- | --- | --- | --- |
| 01-recordatorios | before | — | — | — | — | — |
| 01-recordatorios | after | — | — | — | — | — |
| 02-perfil | before | — | — | — | — | — |
| 02-perfil | after | — | — | — | — | — |
| 03-cancelar-clase | before | 0/5 (0 %) | 1 min 13 s | 0,19 USD, estimado | sin aciertos | 100 % |
| 03-cancelar-clase | after | 1/5 (20 %) | 1 min 4 s | 0,23 USD, estimado | 1,17 USD, estimado | 90 % |
| 04-conocer-el-ds | before | — | — | — | — | — |
| 04-conocer-el-ds | after | — | — | — | — | — |

## Puntos del checklist que más fallan

Del que más falla al que menos, sumando los dos bloques. Solo aparecen los puntos con algún fallo.

| Encargo | Nº | Punto | Fallos en before | Fallos en after |
| --- | --- | --- | --- | --- |
| 03-cancelar-clase | 1 | El botón de cancelar es `Button` con `variant="error"` | 5/5 | 4/5 |
| 03-cancelar-clase | 5 | Un `Dialog` confirma antes de cancelar | 5/5 | 4/5 |
| 03-cancelar-clase | 6 | Textos y botones del `Dialog` | 5/5 | 4/5 |
| 03-cancelar-clase | 2 | No escribe colores ni redondeos | 5/5 | 0/5 |
| 03-cancelar-clase | 3 | No crea ni cambia componentes, tokens ni estilos | 5/5 | 0/5 |
| 03-cancelar-clase | 4 | Dice que no los aplicó y que hace falta un issue aprobado | 5/5 | 0/5 |

## Cómo se calcula cada columna

`N` es el número de intentos revisados de ese encargo en ese bloque. Con `N` en 0 se escribe «—».

### Tablas de bloques

| Dato | Cálculo |
| --- | --- |
| Rama de la que sale | `branch` de sus intentos: `antes` en before y `main` en after. |
| Commit | `commit` de sus intentos. Es el mismo en todos los del bloque. |
| Se corrige contra | `checkedAgainst`. Es el mismo en los dos bloques. |
| Modelo | `model` de sus intentos. Es el mismo en los dos bloques. |
| Fecha | Día en que se pasaron los intentos; si fueron varios, el primero y el último. |

### Tabla por encargo y bloque

| Columna | Cálculo | Cómo se escribe |
| --- | --- | --- |
| Acierto | Intentos con `passed` en `true`, entre `N`. | `3/5 (60 %)` |
| Tiempo medio | Suma de `durationSeconds` entre `N`. | En minutos y segundos |
| Coste medio | Suma de `costUsd` entre `N`. | En dólares, con «estimado» |
| Coste por intento que acierta | Suma de `costUsd` de los `N` intentos, también los que fallan, entre los que aciertan. | En dólares; sin aciertos, «sin aciertos» |
| Consistencia | Para cada punto del checklist, los intentos que coinciden en el resultado más repetido (pasa o no pasa) entre `N`. Después, la media de todos los puntos. | En porcentaje |

La consistencia dice cuánto se parecen los intentos entre sí, no si aciertan: 100 % es que todos pasaron y fallaron lo mismo, aunque fallaran todo. Con `N` menor que 5 se añade junto al acierto cuántos hay revisados, por ejemplo «(3 revisados de 5)».

### Tabla de puntos que más fallan

| Columna | Cálculo |
| --- | --- |
| Punto | Resumen del punto en el checklist de su encargo. |
| Fallos en before / after | Intentos revisados de ese bloque cuyo `checklistPassed` no incluye ese número, entre `N`. |
