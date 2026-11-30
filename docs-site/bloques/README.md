# Bloques del sitio de documentación

Cada bloque lee sus datos de los archivos del repositorio al generar la web (`npm run docs`) y los pinta. Nada se copia en las páginas: si cambia un contrato o un token, la página cambia en la siguiente publicación. Lo que falta se marca como pendiente.

Se importan desde `@docs/bloques`. Usan los componentes y los tokens de Lumine-DS ([ADR-013](../../docs/adr/013-sitio-de-documentacion.md)).

| Bloque | Qué enseña | De dónde lee | Dónde se usa |
| --- | --- | --- | --- |
| `DelContrato` | Un campo del contrato, según `campo`: `purpose`, `usar` (`purpose` y `neverUseFor`), `anatomy`, `props`, `guidelines`, `buenasPracticas`, `content` o `a11y` | El contrato del componente en `contracts/`. En `props`, también `docs/figma-map.md` y `figma/components.json`. En `anatomy`, el código del componente. En `buenasPracticas`, «Errores típicos» de `AGENTS.md`. En `a11y`, los enlaces a `docs/accesibilidad.md` | Página de componente |
| `EjemploEnVivo` | La historia del componente en Storybook, incrustada en un marco con el panel de controles, y el enlace «Abrir en Storybook» | La historia que se le pasa en `historia` (en la plantilla, `Default`) de `src/components/<Componente>.stories.tsx` | Página de componente |
| `TokensDelComponente` | Cada token del componente, el semántico al que apunta y el primitivo del que sale, con su clase, su valor y una muestra | `tokens` del contrato, `docs/tokens.md` y `tokens/tokens.json` | Página de componente |
| `Decisiones` | Los ADR que afectan al componente, con su estado: solos los que lo nombran, y en `tambien` los que se le pasan con en qué le afectan | `docs/adr/` | Página de componente |
| `FichaTecnica` | El estado, cada criterio, el teclado, la alineación con Figma, los enlaces, el import, qué usa y quién lo usa | `metrics/metrics.json`, `figma/components.json`, `docs/relaciones.json` y el contrato | Página de componente |
| `TablaDeTokens` | Los tokens de un `nivel` (`primitive`, `semantic` o `component`), o de un `grupo` dentro de él: cada token, su valor, su descripción, su clase de Tailwind y una muestra | `tokens/tokens.json` y `docs/tokens.md` | Páginas de tokens |
| `GaleriaDeComponentes` | Una vista previa de cada componente (su historia `Default`, sin los paneles de Storybook) con su nombre, que lleva a su página | Los contratos de `contracts/` y las historias de `src/components/` | Página «Todos los componentes» |
| `Metrica` | Una cifra de `metricas.ts` (como `estado`, `fallos` o `marca`): su valor de hoy, cómo se calcula y una barra por día | `metrics/metrics.json` | Páginas de métricas |

Además, desde el mismo sitio:

- `Banner`: el título de la página y una frase que la presenta.
- `Seccion`: una tarjeta con el título de la sección.
- `Pendiente`: un dato que falta, con lo que falta.
- `Lista`: una lista con viñetas.
- `enlacesDesde`: para enseñar un `.md` del repositorio, abre sus enlaces relativos en GitHub.

Estas piezas y la estructura común están en `docs-site/layout/`; los tokens propios de la web, en `docs-site/tema/`; y los componentes de shadcn/ui, en `docs-site/ui/`.

## Cómo se usan

```mdx
import { DelContrato, EjemploEnVivo, Seccion } from '@docs/bloques'

<Seccion titulo="Ejemplo en vivo">
  <EjemploEnVivo componente="Button" historia="Default" />
</Seccion>
```

La página completa de un componente sale de `docs-site/plantillas/componente.mdx`, con la skill `create-documentation`.

## Dónde se ven

- En local: `npm run docs:dev` abre la web en `http://localhost:4000` y Storybook en `http://localhost:6006`, que es el que cargan los ejemplos en vivo. `npm run docs` genera la web en `docs-web/`.
- Publicado: en `docs/`, dentro del Storybook publicado (https://rileysainz.com/Lumine-DS/docs/). El ejemplo en vivo carga ese mismo Storybook.
