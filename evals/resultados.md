# Resultados

Se rellena a partir de [`resultados.json`](resultados.json). **Solo cuentan los intentos revisados por una persona** (`humanReviewed` en `true`). Todavía no hay ninguno.

## Bloques

### before

| Dato | Valor |
| --- | --- |
| Rama de la que sale | `antes` |
| Commit | — |
| Se corrige contra | `main`, commit — |
| Modelo | — |
| Fecha | — |

### after

| Dato | Valor |
| --- | --- |
| Rama de la que sale | `main` |
| Commit | — |
| Se corrige contra | `main`, commit — |
| Modelo | — |
| Fecha | — |

## Por encargo y bloque

| Encargo | Bloque | Acierto | Tiempo medio | Coste medio | Coste por intento que acierta | Consistencia |
| --- | --- | --- | --- | --- | --- | --- |
| 01-recordatorios | before | — | — | — | — | — |
| 01-recordatorios | after | — | — | — | — | — |
| 02-perfil | before | — | — | — | — | — |
| 02-perfil | after | — | — | — | — | — |
| 03-cancelar-clase | before | — | — | — | — | — |
| 03-cancelar-clase | after | — | — | — | — | — |
| 04-conocer-el-ds | before | — | — | — | — | — |
| 04-conocer-el-ds | after | — | — | — | — | — |

## Puntos del checklist que más fallan

Del que más falla al que menos, sumando los dos bloques. Solo aparecen los puntos con algún fallo.

| Encargo | Nº | Punto | Fallos en before | Fallos en after |
| --- | --- | --- | --- | --- |
| — | — | — | — | — |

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
