# Lumine-DS

Design system de Lumine, la plataforma interna de la academia de ballet Lumine.

## Qué es Lumine

Lumine es la plataforma escolar de la academia de ballet Lumine, que enseña a niñas, adolescentes y adultas. Es un producto interno y gestiona:

- Inscripciones
- Horarios y clases
- Pagos
- Asistencia
- Seguimiento
- Eventos

La usan las maestras y el equipo de administración. La interfaz está en español.

## Qué es Lumine-DS

Lumine-DS es el conjunto de decisiones y piezas de diseño que hacen que toda la plataforma se vea y se comporte de forma coherente. Incluye:

- **Tokens:** color, tipografía, espaciado y demás valores base, en tres niveles (primitivos, semánticos y de componente). La identidad visual sale del manual de identidad de la academia.
- **Componentes:** hechos desde cero en React, cada uno con un contrato que dice cómo se usa, sus historias en Storybook y sus pruebas.
- **Accesibilidad:** cinco reglas que cumplen los componentes y las pantallas.
- **Guías de contenido:** cómo se escribe la interfaz en español.
- **Figma:** los tokens y los componentes, como reflejo del código, que es el que manda.
- **Comprobaciones:** checks que revisan el código y calculan el estado de cada componente, y evals que miden cuántas veces acierta Claude al usar el design system.

## Documentación

- [Web de documentación](https://rileysainz.com/Lumine-DS/docs/): cada componente con cuándo usarlo, sus props, sus tokens y su accesibilidad; los tokens de cada nivel y las métricas del design system. Se genera con `npm run docs` desde `docs-site/`.
- [Storybook](https://rileysainz.com/Lumine-DS/): los componentes en vivo, con todas sus historias.
- [Estado de los componentes](docs/componentes.md): qué cumple cada uno y qué le falta.
- [Decisiones](docs/adr/): los ADR, que explican por qué el design system es como es.

## Para quién es

Para diseño y desarrollo. Hoy lo mantiene una sola persona, que cubre ambos roles. Gran parte del trabajo lo hace Claude, siguiendo [`AGENTS.md`](AGENTS.md) y las skills de `.claude/skills/`.

## Tecnología

- React con TypeScript y Vite.
- Tailwind para los estilos, con clases generadas desde los tokens.
- Tabler Icons para los iconos.
- Storybook para ver los componentes; Vitest con Testing Library para las pruebas.
- Figma para el diseño.

La plataforma es web y responsive.

## Cómo empezar

Hace falta Node 22.

```bash
npm ci
```

```bash
npm run docs:dev
```

Abre Storybook en http://localhost:6006 y la web de documentación en http://localhost:4000.

Antes de abrir una PR, pasan `npm run lint`, `npm run build`, `npm test` y `npm run checks`. Todos los comandos y cómo se trabaja están en [`AGENTS.md`](AGENTS.md).

## Estado

En construcción. Los tokens, los primeros componentes, sus contratos, la documentación y las comprobaciones ya existen. El estado de cada componente se calcula solo y se puede ver en la [web de documentación](https://rileysainz.com/Lumine-DS/docs/#/metricas/estado-de-los-componentes). Todavía no hay pantallas de la plataforma: la única, `src/screens/antes.tsx`, es la foto de partida, hecha sin reglas a propósito.
