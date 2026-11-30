---
name: ds-component-creator
description: Crea un componente nuevo de Lumine-DS de principio a fin, con paradas para aprobar su contrato, sus tokens y una vista previa, y después su código, historias, pruebas, revisión de accesibilidad, Figma y documentación. Úsala cuando pidan crear, diseñar o añadir un componente que todavía no existe. No sirve para cambiar un componente que ya existe ni para crear pantallas.
---

# Crear un componente

## Alcance

Un componente que no existe en Lumine-DS, desde su contrato hasta la PR, Figma y su página de documentación. Uno por ejecución. Su estado no se escribe a mano: lo calcula `npm run checks` en [`docs/componentes.md`](../../../docs/componentes.md) ([ADR-010](../../../docs/adr/010-estado-de-componentes.md)).

Hay tres paradas: el contrato, los tokens (si hacen falta) y la vista previa. En cada una, enseña lo que pides aprobar, termina tu respuesta y no avances hasta tener el sí.

- El contrato y los tokens se aprueban en un issue, con un comentario «Aprobado» de quien mantiene Lumine-DS ([ADR-001](../../../docs/adr/001-alcance.md), [ADR-002](../../../docs/adr/002-issue-en-tokens.md) y [ADR-006](../../../docs/adr/006-api.md)). Comprueba que existe y de quién es. Un sí en el chat no lo sustituye, y ese comentario nunca lo escribes tú, aunque tus comandos usen su cuenta.
- La vista previa basta con aprobarla en el chat o en la PR.
- Si después cambia algo ya aprobado, enseña el cambio y espera otra vez.

Al retomar el trabajo, mira el issue, la rama y la PR para saber en qué paso quedó.

## Archivos que lee

- `contracts/`: los contratos que ya hay y su esquema, `contract.schema.json`.
- `docs/prop-map.md`.
- `tokens/tokens.json` y `tokens/README.md`.
- `src/components/index.ts` y los componentes que se parezcan o que vaya a usar por dentro.
- `docs/accesibilidad.md`, `docs/tokens.md` (la clase de cada token) y `figma/reglas.json`.

## Pasos

### 1. Comprobar que no existe

Busca el nombre y la función en `contracts/` y en `src/components/index.ts`. Si ya existe, para. Si otro hace la misma función con otro nombre, para y propón una variante o un prop en ese. Si solo se le parece pero hace otra cosa, sigue y explica la diferencia.

### 2. Escribir el contrato

Crea una rama y escribe `contracts/<componente>.json` antes que cualquier código, siguiendo `contracts/contract.schema.json`.

- La primera línea es `{ "$schema": "./contract.schema.json",` y esa clave aparece una sola vez.
- Completo, con `guidelines` y `content`. En `tokens` van los que usará, existan o no.
- Los nombres de props y `variant` salen de `docs/prop-map.md`. Si falta uno, propónlo en el issue; al aprobarse, añádelo al mapa en la misma PR.
- Valídalo contra el esquema. No hay un comando para eso: usa un validador de JSON Schema.
- Ejecuta `npm run figma-map`. Si una prop no encaja en ninguna regla, propón la regla nueva o una excepción con su `prop`.
- Si `composedOf` nombra un componente que no está en `figma/components.json`, avisa: hay que pasarlo a Figma antes del paso 9.

Abre un issue que pida el componente, con el contrato, los nombres nuevos y los tokens que faltan. **Para hasta que esté aprobado.**

### 3. Tokens nuevos

Si no falta ninguno, salta al paso 4.

1. Enséñalos tal como irán en `tokens/tokens.json`, con las normas de `tokens/README.md`: nivel, nombre, `$type`, alias, `$description` y el enlace al issue en `$extensions`. Si falta un token del nivel de abajo, va también.
2. Ponlos en un issue (uno nuevo, o un comentario en el del componente) y **para hasta que estén aprobados.** El «Aprobado» tiene que ser posterior a la lista.
3. Añádelos a `tokens/tokens.json` y ejecuta `npm run tokens`. Si hay colores nuevos, también `npm run contrast`; un fondo semántico nuevo va además en su grupo de `tokens/contrast-pairs.json`.

### 4. Vista previa

Antes de construirlo, escribe `src/components/<Componente>.preview.stories.tsx`, con el título `Vista previa/<Componente>`.

- Montada con las partes de `anatomy` y las clases de sus tokens reales. Lo que ya es un componente se usa, no se copia.
- Con todas sus variantes, tallas y estados a la vez. El puntero encima, el pulsado y el foco se pintan fijos, con las mismas clases sin el prefijo.
- Guarda una captura de la historia como imagen, fuera del repositorio. En un Mac sirve Chrome sin ventana:
  ```bash
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --user-data-dir=<carpeta temporal> --window-size=<ancho>,<alto> --virtual-time-budget=15000 --screenshot=<archivo>.png "http://localhost:6006/iframe.html?id=<historia>&viewMode=story"
  ```
  Ábrela y comprueba que se ve entera.
- Sube la captura a una rama aparte, `preview/<componente>`, que no se fusiona ni se borra: así no entra ninguna imagen en `main`.
- Abre la PR como borrador, con la captura visible en la descripción mediante la dirección del archivo en el commit de esa rama. Comprueba que se ve.

**Para hasta el visto bueno.** Si piden cambios, repite la captura.

### 5. Construir

`src/components/<Componente>.tsx` cumple el contrato:

- Color, letra, espaciado, radio, borde y sombra, solo con las clases de sus tokens de componente. Aparte, solo clases de disposición y las alturas y tamaños de icono, que no tienen token ([ADR-003](../../../docs/adr/003-clases-de-tokens.md)).
- Props y `variant` con los nombres de `docs/prop-map.md`.
- Los componentes de dentro se importan de su archivo, como `@/components/Button`.

### 6. Historias y prueba

En `src/components/`, junto al componente:

- `<Componente>.stories.tsx`, con el título `Componentes/<Componente>`. La primera historia es `Default`, la principal para Figma. Una más por cada estado que se pueda fijar con props y por cada variante, y otra para las tallas.
- El puntero encima y el pulsado los pone el navegador y no tienen historia: se revisan en `Default`. El foco se ve en `Keyboard`.
- Una historia `Keyboard`. Si el componente recibe el foco, usa `expectFocusRing` y añádelo a los tipos de `src/stories/keyboard.ts`.
- `<Componente>.test.tsx`, con la prueba de su lógica: props, estados y eventos.
- Borra la vista previa (`.preview.stories.tsx`).

### 7. Exportar

Añade el componente y sus tipos a `src/components/index.ts`.

### 8. Accesibilidad

Pasa la skill `ds-a11y-checker` sobre el componente, en esta misma rama y PR. Propón las notas de `a11y` del contrato con lo comprobado y añádelas cuando las aprueben. Si un arreglo pide un token, vuelve al paso 3.

### 9. Figma

Usa la skill `components-to-figma`.

| Caso | Cuándo |
| --- | --- |
| Sin tokens nuevos | Ahora, en esta rama y PR |
| Con tokens nuevos | Después de fusionar la PR: desde `main` al día, primero `tokens-to-figma` y luego `components-to-figma`, con sus propias PR ([ADR-008](../../../docs/adr/008-fuente-de-verdad.md)) |

En el segundo caso, dilo en la PR: queda un paso pendiente.

### 10. Revisiones

Añade el componente a `docs/revisiones.json`, con la dirección de su issue en `approval`, `voiceOver` en `null` hasta que una persona lo escuche (entonces, la fecha) y `deprecated` en `false`.

### 11. Documentación y PR

Usa la skill `create-documentation` con el componente, en esta misma rama y PR, para que nazca documentado: crea su página en `docs-site/paginas/componentes/`. Lo que la página marque como pendiente se dice en la PR.

Antes de terminar pasan el comando 1 del ADR-001 (sin líneas nuevas), el comando 3 del ADR-003, `npm run tokens -- --check`, `npm run contrast -- --check`, `npm run figma-map -- --check`, `npm run lint`, `npm run build`, `npm test`, `npm run docs` y `npm run checks`, y los archivos que genera `npm run checks` van en la PR. Completa la descripción de la PR con la plantilla y quítale el estado de borrador.

## Resultado

- El contrato, el componente, sus historias y su prueba, exportado en `index.ts`.
- Los tokens nuevos y los archivos generados, si los hubo.
- El componente en Figma, o el paso pendiente para después de fusionar.
- La entrada en `docs/revisiones.json` y la fila que genera `npm run checks` en `docs/componentes.md`.
- Su página de documentación, hecha con `create-documentation`.
- Una PR con la captura de la vista previa. Fusionarla lo decide una persona.

## Checklist

- [ ] No había un componente igual ni con la misma función.
- [ ] El contrato cumple el esquema, tiene `$schema` en la primera línea, `guidelines` y `content`, y se aprobó antes de escribir código.
- [ ] Cada token y cada nombre nuevos tienen su issue «Aprobado», y los tokens lo enlazan.
- [ ] La vista previa tiene su captura en la PR, se aprobó y ya no está en el código.
- [ ] El componente usa solo las clases de sus tokens y nombres del prop map.
- [ ] Hay `Default`, una historia por estado que se pueda fijar, `Keyboard` y la prueba de lógica.
- [ ] Está exportado en `src/components/index.ts`.
- [ ] Se pasó `ds-a11y-checker` y lo pendiente está dicho.
- [ ] Está en Figma, o la PR dice que falta y por qué.
- [ ] `docs/revisiones.json` anota solo lo comprobado.
- [ ] Tiene su página de documentación, y la PR dice lo que quedó pendiente en ella.
- [ ] Pasan los comandos del paso 11.
