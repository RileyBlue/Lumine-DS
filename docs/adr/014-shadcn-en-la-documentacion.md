# ADR-014 · shadcn/ui en la documentación

- **Estado:** Aceptado
- **Fecha:** 2026-11-30
- **Creado por:** Riley Sainz (RileyBlue)

## Contexto

El [ADR-001](001-alcance.md) decide que Lumine-DS no usa ninguna librería de componentes: todos se crean desde cero. La web de documentación ([ADR-013](013-sitio-de-documentacion.md)) se maqueta con los componentes de Lumine-DS, pero necesita piezas que el design system no tiene, como una tabla. Crear un componente de Lumine-DS solo para la documentación no tiene sentido si la plataforma no lo necesita.

## Decisión

- Este ADR actualiza el ADR-001: se puede usar shadcn/ui, con Radix, que shadcn/ui usa por dentro, **solo en `docs-site/`**.
- La web usa siempre los componentes de Lumine-DS. shadcn/ui solo se usa cuando no existe ninguno que sirva.
- Sus componentes se guardan en `docs-site/ui/`, con las clases cambiadas por las del tema de la documentación y los tokens de Lumine-DS. `docs-site/ui/README.md` dice cuáles hay, dónde se usan y qué componente de Lumine-DS faltaba.
- Queda prohibido usarlo en cualquier otro sitio: ni en `src/`, ni en los componentes, ni en ninguna pantalla del producto.
- Si la plataforma llega a necesitar una de esas piezas, se pide como componente de Lumine-DS ([ADR-001](001-alcance.md), principio 2). No se trae desde `docs-site/ui/`.

## Cómo se comprueba

`npm run checks` incluye el check `docs-libraries` ([`scripts/checks/docs-libraries.mjs`](../../scripts/checks/docs-libraries.mjs)). Falla si algún archivo fuera de `docs-site/` importa Radix, el paquete de shadcn/ui o los componentes de shadcn/ui, y dice en qué archivo y en qué línea.

Es un check de todo el repositorio, no de cada componente: no cuenta para el estado de los componentes del [ADR-010](010-estado-de-componentes.md), que sigue calculándose con sus cinco checks.

## Consecuencias

- `npm run checks` pasa a tener seis checks.
- La web puede tener piezas que el design system no tiene. Son documentación: no se usan en la plataforma.
- Cada componente de shadcn/ui es código copiado en el repositorio: se mantiene a mano y no se actualiza solo.
- Con este cambio, `npm run docs` genera la web en `docs-web/`, que no se sube al repositorio, y `npm run docs:dev` la abre en el puerto 4000 junto a Storybook. Sustituye a los comandos que nombra el ADR-013.
