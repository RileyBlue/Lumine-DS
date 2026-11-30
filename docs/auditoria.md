# Auditoría de uso del design system

- **Fecha:** 30 de noviembre de 2026
- **Código auditado:** commit `62bf217`
- **Checks:** los cinco de `npm run checks` pasan.
- **Se miró:** [`src/screens/`](../src/screens/) y [`src/components/`](../src/components/). Hay una sola pantalla, [`antes`](../src/screens/antes.tsx), que es la foto de partida y no se cambia ([ADR-001](adr/001-alcance.md)).
- **Quedó fuera:** `src/App.tsx`, `src/TailwindPage.tsx` y las páginas de `src/stories/`. Las historias solo se leyeron para las reglas de uso.

Hecha con la skill [`ds-audit`](../.claude/skills/ds-audit/SKILL.md). No arregla nada.

## Notas

| Categoría | Nota | De dónde sale | Qué no mide |
| --- | --- | --- | --- |
| Uso de componentes | **E** | 3 de 8 componentes `general` están en alguna pantalla (38 %) | Si se usan bien: eso son las reglas de uso |
| Componentes frente a HTML hecho a mano | **D** | 4 elementos del design system de 9 contados en las pantallas (44 %) | Los contenedores que solo colocan cosas |
| Tokens | **A** | Ninguna clase ni variable apunta a un token que no existe | Los colores y medidas escritos a mano: en `antes` los hay, y van dentro de las piezas hechas a mano |
| Reglas de uso | **A** | 0 críticos y 0 avisos; 3 hallazgos de info, que no puntúan | Accesibilidad: la revisa `ds-a11y-checker` |
| Duplicados | **A** | Ninguna pieza hace a mano la función de un componente y ningún componente tiene el estilo pisado | Piezas que solo se parecen: cuentan como hechas a mano |
| **Global** | **C** | Media de las cinco, redondeada hacia abajo | |

Las tres notas A salen de revisar muy poco código de pantallas: una sola.

## Resumen por componente

| Componente o pieza | Críticos | Avisos | Info |
| --- | --- | --- | --- |
| Toast | 0 | 1 | 2 |
| Card | 0 | 1 | 1 |
| Dialog | 0 | 1 | 0 |
| Switch | 0 | 1 | 0 |
| Textarea | 0 | 1 | 0 |
| Badge | 0 | 0 | 0 |
| Button | 0 | 0 | 0 |
| Input | 0 | 0 | 0 |
| Falta: estado vacío | 0 | 1 | 0 |
| Falta: burbuja de mensaje | 0 | 1 | 0 |
| Falta: barra de mensaje | 0 | 1 | 0 |
| **Total** | **0** | **8** | **3** |

## Hallazgos

| N.º | Gravedad | Categoría | Dónde | Qué pasa | Cómo se arreglaría |
| --- | --- | --- | --- | --- | --- |
| 1 | Aviso | Uso | [`contracts/card.json:153`](../contracts/card.json#L153) | `Card` es `general` y ninguna pantalla lo usa. Solo aparece en las páginas `Datos/` de Storybook, que no son pantallas | Nada que cambiar en el código: se usará cuando una pantalla lo necesite |
| 2 | Aviso | Uso | [`contracts/dialog.json:161`](../contracts/dialog.json#L161) | `Dialog` es `general` y no está en ninguna pantalla ni dentro de otro componente | Nada que cambiar en el código: se usará cuando una pantalla lo necesite |
| 3 | Aviso | Uso | [`contracts/switch.json:156`](../contracts/switch.json#L156) | `Switch` es `general` y no está en ninguna pantalla ni dentro de otro componente | Nada que cambiar en el código: se usará cuando una pantalla lo necesite |
| 4 | Aviso | Uso | [`contracts/textarea.json:211`](../contracts/textarea.json#L211) | `Textarea` es `general` y no está en ninguna pantalla ni dentro de otro componente | Nada que cambiar en el código: se usará cuando una pantalla lo necesite |
| 5 | Aviso | Uso | [`contracts/toast.json:127`](../contracts/toast.json#L127) | `Toast` es `general` y no está en ninguna pantalla ni dentro de otro componente | Nada que cambiar en el código: se usará cuando una pantalla lo necesite |
| 6 | Aviso | HTML a mano | [`antes.tsx:50`](../src/screens/antes.tsx#L50) (líneas 47 a 60) | Estado vacío hecho a mano: icono de 48 píxeles en gris de Tailwind, título y texto con letra y color propios | `antes` no se edita. Si otra pantalla necesita esta pieza, se pide en un issue |
| 7 | Aviso | HTML a mano | [`antes.tsx:73`](../src/screens/antes.tsx#L73) (líneas 71 a 78) | Burbuja de mensaje hecha a mano: colores de la paleta (`bg-rose-600`, `bg-gray-100`), radio propio y `max-w-[85%]` | `antes` no se edita. Si otra pantalla necesita esta pieza, se pide en un issue |
| 8 | Aviso | HTML a mano | [`antes.tsx:86`](../src/screens/antes.tsx#L86) | Barra de escribir con una línea superior en gris de Tailwind alrededor de `Input` y `Button` | `antes` no se edita. Si otra pantalla necesita esta pieza, se pide en un issue |
| 9 | Info | Reglas de uso | [`Card.stories.tsx:39`](../src/components/Card.stories.tsx#L39) | Un ejemplo pone una acción en el contenido de la tarjeta; la regla dice que las acciones van en `footer` | Dejar las acciones en `footer`, o decir en el contrato cuándo vale un botón en el contenido (lo decide una persona) |
| 10 | Info | Reglas de uso | [`Toast.stories.tsx:39`](../src/components/Toast.stories.tsx#L39) | Un aviso de error de ejemplo no dice qué hacer | Completarlo, por ejemplo con «Inténtalo de nuevo» |
| 11 | Info | Reglas de uso | [`Toast.stories.tsx:26`](../src/components/Toast.stories.tsx#L26) | El ejemplo de texto largo contradice la regla de una frase corta | Decir en la historia que prueba cómo se parte el texto y no es un ejemplo de redacción |

## Comparación con la auditoría anterior

La anterior es del mismo día, sobre el commit `a15aa40`. Entre las dos no cambió nada en `src/`, `contracts/`, `tokens/` ni `docs/prop-map.md`.

| | Anterior (`a15aa40`) | Ahora (`62bf217`) |
| --- | --- | --- |
| Notas | Uso E · A mano D · Tokens A · Reglas A · Duplicados A · **Global C** | Iguales |
| Hallazgos | 0 críticos, 8 avisos, 3 info | Iguales |
| `antes` | 44 % | 44 % |

- **Nuevos:** ninguno.
- **Resueltos:** ninguno.
- **Siguen:** los 11.

Como el resumen se guarda uno por fecha, el de hoy sustituye en `metrics/metrics.json` al anterior, que era idéntico. La [auditoría inicial](audit.md) es otra cosa y no se compara con esta.

## Uso por pantalla

| Pantalla | Del design system | Hechos a mano | Uso |
| --- | --- | --- | --- |
| [`antes`](../src/screens/antes.tsx) | 4 | 5 | **44 %** |

- **Del design system:** `Button` en las preguntas sugeridas (línea 55), `Badge` (68), `Input` (87) y `Button` de enviar (94).
- **Hechos a mano:** el icono (48), el título (50) y el texto (51) del estado vacío, la burbuja (71) y el formulario con su línea (86).
- **Cómo se cuenta:** cada etiqueta cuenta las veces que está escrita en el código, no las que se pinta. Es hecha a mano una etiqueta de HTML con color, borde, radio, sombra o letra propios, un control o algo que responde al ratón o al teclado, y un icono con color o medidas propias. El resto, también un encabezado o un enlace sin aspecto propio, es disposición y no cuenta: aquí son 8.

## Dónde aparece cada componente

| Componente | Apariciones | En pantallas | Dentro de otros componentes | `usage` |
| --- | --- | --- | --- | --- |
| Button | 4 | 2: `antes` (55 y 94) | 2: `Dialog` (52) y `Toast` (88) | `general` |
| Badge | 1 | 1: `antes` (68) | 0 | `general` |
| Input | 1 | 1: `antes` (87) | 0 | `general` |
| Card | 0 | 0 | 0 | `general` |
| Dialog | 0 | 0 | 0 | `general` |
| Switch | 0 | 0 | 0 | `general` |
| Textarea | 0 | 0 | 0 | `general` |
| Toast | 0 | 0 | 0 | `general` |

[`docs/relaciones.json`](relaciones.json) coincide con lo que hay en el código. Lo no usado se buscó también a mano, en las pantallas, en `App.tsx` y con importaciones de otro tipo.

## Fricción

De más a menos hallazgos.

| Componente o pieza | Hallazgos | Tipo de cada uno |
| --- | --- | --- |
| Toast | 3 | N.º 5, 10 y 11: falta documentación |
| Card | 2 | N.º 1 y 9: falta documentación |
| Dialog | 1 | N.º 2: falta documentación |
| Switch | 1 | N.º 3: falta documentación |
| Textarea | 1 | N.º 4: falta documentación |
| Estado vacío | 1 | N.º 6: falta un componente |
| Burbuja de mensaje | 1 | N.º 7: falta un componente |
| Barra de mensaje | 1 | N.º 8: falta un componente |

Total: 8 de falta documentación, 3 de falta un componente y ninguno de API confusa. En los componentes sin usar, «falta documentación» quiere decir que nada dice en qué pantallas se esperan; con una sola pantalla, también puede ser que todavía no se hayan necesitado.

## Dudas

Posibles problemas que no se pueden confirmar con las reglas actuales. No cuentan.

- [`antes.tsx:68`](../src/screens/antes.tsx#L68): `Badge` dice quién habla y usa `brand` y `neutral`. La regla pide elegir `variant` por lo que significa, y ningún valor significa «quién habla».
- [`antes.tsx:87`](../src/screens/antes.tsx#L87): el campo de mensaje es un `Input`, que no se usa para textos de varias líneas. Nada dice si un mensaje lo es.
- [`antes.tsx:89`](../src/screens/antes.tsx#L89): el campo de mensaje se nombra con `aria-label`, sin `label` a la vista. La regla lo deja para cuando no deba verse texto, como en un buscador; no dice si el campo de un chat es un caso así. La [auditoría inicial](audit.md#53-nombres-distintos-de-los-de-los-componentes) ya lo señaló.
- [`antes.tsx:55`](../src/screens/antes.tsx#L55): el texto de cada botón es la pregunta que envía. La regla pide que diga qué pasa al pulsar.
- El estado vacío podría hacerse en parte con `Card` (título y descripción). Se cuenta como pieza que falta porque `Card` no tiene sitio para el icono.
