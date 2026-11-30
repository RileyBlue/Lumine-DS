---
name: create-documentation
description: Crea la página de documentación de un componente de Lumine-DS en el sitio docs-site/, a partir de la plantilla y con bloques que leen sus datos del repositorio (contrato, historias, tokens, ADR y métricas), sin inventar nada. Úsala cuando pidan documentar un componente, crear o revisar su página de documentación, o justo después de crear un componente. No crea componentes, contratos ni tokens, y no rehace una página que ya existe.
---

# Crear la documentación de un componente

## Alcance

Crea `docs-site/paginas/componentes/<nombre>.mdx`, la página de un componente en el sitio de documentación ([ADR-013](../../../docs/adr/013-sitio-de-documentacion.md)). `<nombre>` es el del componente en minúsculas, como `button`.

- **Entrada:** el nombre del componente. Si no lo dan y en la rama se acaba de crear uno, es ese: su contrato es el que aparece como nuevo en `git diff --name-only --diff-filter=A main -- contracts/`. Si no se puede saber, pregunta.
- **No se inventa nada.** Cada dato sale de un archivo y lo pinta un bloque que lo lee al compilar el sitio: nunca se copia en la página. Lo que no está en el sistema se marca como pendiente, con `<Pendiente>` o con el aviso del propio bloque.
- **Solo se escribe texto** donde hay que explicar algo que no está en un solo archivo: por qué usa cada grupo de tokens y en qué le afectan los ADR que no lo nombran.
- **Si la página ya existe, no se reescribe.** Los bloques ya la mantienen al día y el texto que alguien añadió a mano se respeta. Solo se avisa si le falta una sección o un bloque de la plantilla.
- No cambia componentes, historias, contratos, tokens ni ADR. Si falta un dato, se dice qué falta y quién lo añade (cambiar un contrato lo decide una persona, [ADR-012](../../../docs/adr/012-autorreparacion.md)).

## Archivos que lee

- `docs-site/plantillas/componente.mdx`: la plantilla.
- `docs-site/bloques/README.md`: qué hace cada bloque y de dónde lee.
- `contracts/<componente>.json` y su código, `src/components/<Componente>.tsx`, con sus historias.
- `docs/prop-map.md`, `docs/accesibilidad.md`, `docs/tokens.md`, `docs/relaciones.json` y `docs/adr/`.
- `tokens/README.md` (sus «Reglas de uso») y `AGENTS.md` («Errores típicos»).

## Pasos

### 1. Preparar

1. Trabaja en una rama nueva desde `main` al día. Si vienes de `ds-component-creator`, en la rama y la PR del componente.
2. Confirma el componente: tiene que tener contrato en `contracts/`. Si no lo tiene, para: primero va `ds-component-creator`.
3. Mira si existe `docs-site/paginas/componentes/<nombre>.mdx`.

### 2. Si la página ya existe

Compárala con la plantilla y no cambies nada. En la respuesta, di qué secciones o bloques le faltan, en qué orden deberían ir y si algún bloque marca algo como pendiente. Ahí termina la skill.

### 3. Si no existe, crearla

1. Copia la plantilla en `docs-site/paginas/componentes/<nombre>.mdx`, quita el comentario de arriba y cambia `[Componente]` por el nombre del componente, como `Button`.
2. **Ejemplo en vivo:** comprueba que `src/components/<Componente>.stories.tsx` exporta la historia `Default`. Si no la exporta, deja el bloque tal cual: él mismo la marca como pendiente. No elijas otra historia.
3. **Tokens que usa y por qué:** debajo de `<TokensDelComponente>`, escribe un párrafo corto por cada grupo de tokens del contrato (fondo, texto, borde, foco, letra, espaciado, radio…), con la regla de `tokens/README.md` que explica por qué ese token y no otro. Por ejemplo, por qué un borde de control usa `border.neutral.strong`. No repitas nombres ni valores: ya están en la tabla.
4. **Decisiones:** el bloque ya enseña los ADR que nombran al componente. En `tambien`, añade los que le afectan sin nombrarlo, cada uno con una frase de en qué: `{ adr: '003', enQue: 'Sus estilos usan solo clases de sus tokens.' }`. Léelos en `docs/adr/` antes de escribir la frase.
5. No añadas datos que ya lean los bloques ni quites un bloque porque marque algo como pendiente.

### 4. Comprobar

1. Abre la web y Storybook a la vez con `npm run docs:dev` (un Storybook que lleva horas abierto puede fallar dentro del marco: ciérralo antes). Abre `http://localhost:4000/#/componentes/<nombre>`.
2. Mira cada sección: que el ejemplo en vivo carga y se puede tocar, y que lo pendiente dice qué falta.
3. Pasa `npm run docs`, `npm run lint`, `npm test` y `npm run checks`.
4. Abre una PR con la lista de lo pendiente y quién lo puede resolver.

### Cómo es cada bloque

Todo usa los componentes y los tokens de Lumine-DS, con esquinas redondeadas, y los tokens del tema de `docs-site/tema/`. Cada sección es una `Card` con su título. Donde Lumine-DS no tiene un componente, se usa el de shadcn/ui de `docs-site/ui/` ([ADR-014](../../../docs/adr/014-shadcn-en-la-documentacion.md)).

| Sección | Bloque | Cómo se ve | De dónde lee |
| --- | --- | --- | --- |
| Qué es | `DelContrato` (`purpose`) | Arriba del todo, sobre un fondo suave de marca, el nombre del componente y debajo su definición | `purpose` del contrato |
| Ejemplo en vivo | `EjemploEnVivo` | Un marco con la historia en Storybook, en vivo y que se puede tocar, con el panel de controles abajo y sin el menú lateral. Debajo, «Abrir en Storybook» | La historia `Default` de `src/components/<Componente>.stories.tsx`, por su id (`componentes-button--default`). Sin `Default`, pendiente |
| Cuándo usarlo y cuándo no | `DelContrato` (`usar`) | Dos listas: «Úsalo para» y «Nunca lo uses para» | `purpose` y `neverUseFor` del contrato |
| Anatomía | `DelContrato` (`anatomy`) | El componente en vivo con un número sobre cada parte, y una tabla con el número (círculo oscuro con borde claro), la parte y su descripción | Las partes, de `anatomy` del contrato. Los números sobre el componente necesitan que su código marque cada parte con `data-part`: si no, pendiente |
| Props y variantes | `DelContrato` (`props`) | Una tabla con la cabecera gris: primero las props del código y al final las propiedades de Figma, con el archivo de cada una | `props` del contrato; `docs/figma-map.md` y `figma/components.json` |
| Tokens que usa y por qué | `TokensDelComponente` | Una tabla: token de componente (con su clase), semántico y primitivo con su valor y una muestra. Debajo, el texto de la skill | `tokens` del contrato, `docs/tokens.md` y `tokens/tokens.json`; el porqué, de `tokens/README.md` |
| Do's and don'ts | `DelContrato` (`guidelines`) | Una tarjeta por pauta, con el ejemplo visual arriba y «Do» sobre `color.background.success.subtle`. Los «Don't» irían sobre `color.background.error.subtle` | `guidelines.do` del contrato. El esquema no tiene «don't» ni ejemplos visuales: los dos salen como pendientes |
| Buenas prácticas | `DelContrato` (`buenasPracticas`) | Dos listas: con otros componentes y errores típicos que le aplican | `guidelines.combinations` del contrato y «Errores típicos» de `AGENTS.md` |
| Cómo se escribe | `DelContrato` (`content`) | Cada regla con «Así sí» y «Así no». Con más de dos reglas, en tres columnas | `content` del contrato |
| Accesibilidad | `DelContrato` (`a11y`) | Una tabla con las cuatro reglas (contraste, teclado, nombre accesible y lector de pantalla) y lo que dice el contrato de cada una; lo demás, en «Otras notas» | `a11y` del contrato, con enlaces a `docs/accesibilidad.md` |
| Decisiones | `Decisiones` | Una lista: cada ADR con su estado en un `Badge` y en qué le afecta | `docs/adr/`; los que no lo nombran, del texto de la skill |
| Ficha técnica | `FichaTecnica` | Una tarjeta con el estado, los enlaces a Figma, al código y a Storybook y el import; un desplegable «Más detalles del estado» y una tabla de relaciones | `metrics/metrics.json`, `figma/components.json` y `docs/relaciones.json` |

`TablaDeTokens`, `Metrica` y `GaleriaDeComponentes` no van en la página de un componente: son para las páginas de tokens, de métricas y de todos los componentes, con sus plantillas `docs-site/plantillas/tokens.mdx` y `docs-site/plantillas/metricas.mdx`.

## Resultado

- `docs-site/paginas/componentes/<nombre>.mdx`, con las doce secciones de la plantilla en su orden y el texto de la skill solo donde hace falta.
- Si la página ya existía, ningún cambio: la lista de lo que le falta.
- Una PR con la lista de lo pendiente.

## Checklist

- [ ] El componente tiene contrato y la página no existía, o existía y no se tocó.
- [ ] La página tiene las doce secciones de la plantilla, en su orden.
- [ ] Ningún dato está copiado: lo pintan los bloques.
- [ ] El único texto escrito es el porqué de los tokens y en qué le afectan los ADR que no lo nombran, y sale de `tokens/README.md` y de `docs/adr/`.
- [ ] `EjemploEnVivo` usa la historia `Default`, o la marca como pendiente.
- [ ] Lo que falta está marcado como pendiente y la PR dice quién lo resuelve.
- [ ] Se vio en el navegador y pasan `npm run docs`, `npm run lint`, `npm test` y `npm run checks`.
- [ ] No cambió ningún componente, contrato, token ni ADR.
