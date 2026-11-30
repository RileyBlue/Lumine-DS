# ADR-013 · Sitio de documentación

- **Estado:** Aceptado
- **Fecha:** 2026-11-30
- **Creado por:** Riley Sainz (RileyBlue)

## Contexto

Storybook enseña cada componente y sus historias, pero no reúne en una página todo lo que hay que saber para usarlo: cuándo sí y cuándo no, sus tokens, su accesibilidad, las decisiones que le afectan y su estado. Hace falta un sitio de documentación que lo junte sin copiar los datos, que ya están en los contratos, los tokens y las métricas.

El [ADR-001](001-alcance.md) deja fuera las gráficas y los paneles de datos, y el [ADR-009](009-datos-en-storybook.md) solo permite barras en las páginas `Datos/` de Storybook. Algunos bloques del sitio enseñan cómo cambia una métrica con el tiempo.

## Decisión

- El sitio de documentación vive en `docs-site/`. Es documentación, no parte del design system: sus bloques y su menú no son componentes y no se usan en pantallas de la plataforma.
- Sus páginas son archivos `.mdx`. Los datos los pintan bloques que leen los archivos del repositorio al compilar: no se copian. Lo que falta se marca como pendiente.
- Usa los componentes y los tokens de Lumine-DS, como el resto del código: nada de valores escritos a mano.
- Como `Datos/`, puede dibujar barras con tokens para enseñar cómo cambia una métrica (bloque `Metrica`). Lee `metrics/metrics.json`, con los recuentos de evals que permite el [ADR-011](011-metricas-de-salud.md).
- Se abre con `npm run docs` y se publica junto a Storybook: Storybook sigue en la raíz y el sitio en `docs/`. Los ejemplos en vivo incrustan ese Storybook.
- Las páginas de componente las crea la skill [`create-documentation`](../../.claude/skills/create-documentation/SKILL.md) a partir de `docs-site/plantillas/componente.mdx`.

## Consecuencias

- Un cambio en un contrato, un token o una métrica llega a la documentación en la siguiente publicación, sin tocar la página.
- Lo que el sitio marca como pendiente señala lo que le falta al sistema, como un ejemplo visual o una historia `Default`. Añadirlo se hace donde nace: en el contrato, en las historias o en el código.
- Los checks no revisan `docs-site/`: sus valores se comprueban a mano y con la compilación del sitio.
- El sitio depende de `@mdx-js/rollup` para leer MDX.
