---
name: ds-a11y-checker
description: Revisa la accesibilidad de un componente o de una pantalla de Lumine-DS con las cinco reglas de docs/accesibilidad.md (contraste, teclado y foco visible, nombre accesible, encabezados y texto alternativo, y zona táctil), da un informe por regla y arregla lo que falle. Úsala cuando pidan revisar, comprobar o arreglar la accesibilidad, o antes de dar por terminado un componente o una pantalla. No cubre otros criterios de WCAG.
---

# Revisar la accesibilidad

## Alcance

Revisa un componente de `src/components/` o una pantalla de `src/screens/` con las cinco reglas de [docs/accesibilidad.md](../../../docs/accesibilidad.md) ([ADR-005](../../../docs/adr/005-accesibilidad.md)): contraste, teclado y foco visible, nombre accesible, lectura con lector de pantalla (encabezados en orden y texto alternativo) y zona táctil.

Las reglas, sus ejemplos y sus checklists están en ese documento y mandan sobre esta skill: léelo cada vez. Lo de su tabla «Lo que no se cubre» queda fuera; si ves ahí algo grave, menciónalo aparte, sin arreglarlo. Pasar esta revisión no significa cumplir WCAG 2.2 AA completo.

Si piden solo revisar, se entrega el informe y no se cambia nada.

## Archivos que lee

- `docs/accesibilidad.md`.
- De un componente: `src/components/<Componente>.tsx`, sus historias y pruebas, y su contrato en `contracts/` (`a11y`, `variants`, `states` y `composedOf`).
- De una pantalla: `src/screens/<pantalla>.tsx`, sus historias y los contratos de los componentes que usa. Toda pantalla tiene historias, con una `Keyboard`.
- Para el contraste: `docs/tokens.md` (la clase de cada token), `tokens/tokens.json`, `tokens/contrast-pairs.json` y `docs/contraste.md`.
- Para el teclado: `src/stories/keyboard.ts`.

## Pasos

### 1. Preparar

1. Confirma qué se revisa. Si no está claro, pregunta.
2. Ejecuta `npm run contrast -- --check`. Si falla, anótalo para el informe y sigue.
3. Ábrelo en un navegador:
   - **Componente:** Storybook recién arrancado (`npm run storybook`; si el puerto 6006 está ocupado, `npx storybook dev -p <puerto> --ci --no-open`). Se revisan todas sus historias.
   - **Pantalla:** `npm run dev`, en `http://localhost:3000/#/<nombre del archivo>`. Se revisa en todos sus estados: vacía, con contenido, con errores y con lo que se abra.

Si un componente lleva otros dentro (`composedOf`), se revisa el conjunto tal como se ve.

### 2. Revisar las cinco reglas

Revisa las cinco antes de cambiar nada, y pasa el checklist de cada una en la guía.

**1. Contraste**

- Anota cada pareja que se ve (texto, icono, borde de campo o anillo de foco, y su fondo) en cada variante y estado, también con el puntero encima, pulsado, con foco y con error.
- Pasa cada clase a su token semántico y busca la pareja en `docs/contraste.md`, en «Todas las parejas que se exigen».
- Que el comando pase no basta: solo revisa tokens, no cómo se usan. Un color exento vale únicamente para lo que dice su motivo: `border.neutral.default` sirve en un divisor, no como borde de un campo.
- Lo que no tiene fondo propio, como el texto de un botón `ghost`, se compara con el fondo sobre el que está puesto.
- Si una pareja no está en el informe o un color no sale de un token, mídela en el navegador.

**2. Teclado y foco visible**

- **Componente:** abre su historia `Keyboard` y mira el panel Interactions: todos los pasos tienen que pasar. Que la historia cargue no basta. Si avisa de que la ventana no tiene el foco, haz clic en la página y repite. Lee también la prueba: lo que no recorre no está comprobado. Si falta la historia, es un fallo.
- **Pantalla:** recórrela con Tab, Mayús + Tab, Enter, Espacio y Esc. Todo lo que se hace con el ratón se puede hacer, en el orden de lectura, con el anillo doble entero y sin quedar atrapado. Si al pulsar algo desaparece el control que tenía el foco, mira adónde va.
- En `Dialog`, Esc y que Tab no salga de la ventana se comprueban con teclas de verdad: la historia no puede imitarlas.
- En el código: nada que solo responda al ratón (`onClick` en un `div`), ningún foco quitado y ningún `tabIndex` mayor que 0.

**3. Nombre accesible**

- Abre el panel Accessibility en cada historia. Avisa, pero no hace fallar nada: hay que mirarlo. Una pantalla no tiene panel: revisa el código y el árbol de accesibilidad del navegador.
- A mano: cada control tiene texto visible, `label` o `aria-label`, y el nombre dice qué hace. El `placeholder` no cuenta. En un control con texto, el `aria-label` incluye ese texto.

**4. Lectura con lector de pantalla: encabezados y texto alternativo**

- **Pantalla:** un solo `h1` y niveles sin saltos, contando todo lo que se ve en la página. El nivel de `Card` se cambia con `headingLevel`.
- **Componente:** no pone un `h1`, y su encabezado encaja bajo el de la pantalla.
- Cada icono o imagen con significado tiene texto alternativo (`role="img"` y `aria-label` en un icono, `alt` en una imagen). Los decorativos van ocultos (`aria-hidden="true"` o `alt=""`).
- El panel no detecta todos estos fallos: revisa cada icono e imagen.
- La escucha con VoiceOver la hace una persona. Dile qué historias o estados abrir y qué debería oír.

**5. Zona táctil**

- Mide en el navegador todo lo que se pulsa, en la talla más pequeña y en cada variante que cambie la medida: al menos 24 por 24 píxeles.

### 3. Informe

Una fila por regla, siempre las cinco:

| Regla | Resultado | Cómo se comprobó |
| --- | --- | --- |

El resultado es uno de estos:

- **Pasa:** se comprobó todo su checklist.
- **No pasa:** hay al menos un fallo.
- **No aplica:** no hay nada que revisar, y se dice por qué.
- **Pendiente:** no hay fallos en lo revisado, pero falta algo, como VoiceOver. Se dice qué falta y quién lo hace.

Debajo, cada fallo: qué pasa, dónde (`archivo:línea` o historia), la medida si la hay y cómo se arregla.

### 4. Arreglar

Trabaja en una rama. Cada fallo se arregla donde nace: si está en un componente, en el componente y no en cada pantalla.

| Lo haces tú | Lo propones y esperas |
| --- | --- |
| Código, historias y pruebas que respeten el contrato | Un token, un componente o un nombre de prop o `variant` nuevos: necesitan un issue «Aprobado» |
| Documentación | Cambiar el valor de un token, que afecta a todo lo que lo usa |
| Usar en una pantalla un componente que ya existe en vez de una pieza hecha a mano | Cambiar un contrato, también sus notas de `a11y`, o un ADR |

- Un fallo no se arregla quitando o aflojando la comprobación: ni reglas del panel, ni excepciones de contraste, ni pasos de una prueba, ni cambios en la guía.
- `src/screens/antes.tsx` no se cambia, porque es la foto de partida ([ADR-001](../../../docs/adr/001-alcance.md)): solo se informa.
- Si se puede, deja una prueba o un paso en la historia que falle si el problema vuelve.
- Vuelve a revisar las reglas que el cambio pueda afectar y actualiza el informe.
- Si queda algo sin arreglar en un componente con fecha en `voiceOver` en `docs/revisiones.json` y los checks no lo detectan, ponla en `null` y di por qué.
- Con cambios, pasan `npm run tokens -- --check`, `npm run contrast -- --check`, `npm run lint`, `npm run build`, `npm test` y `npm run checks`, y se abre una PR con el informe.

## Resultado

- El informe por regla, en la respuesta.
- Los arreglos en una rama, con su PR. Si no hubo cambios, no hay PR.
- Aparte, lo que queda pendiente de una persona y lo que espera su aprobación.

## Checklist

- [ ] El informe tiene las cinco reglas, cada una con su resultado y cómo se comprobó.
- [ ] Se revisaron todas las historias del componente o todos los estados de la pantalla.
- [ ] El contraste se comprobó pareja a pareja, no solo con el comando.
- [ ] El resultado de `Keyboard` se leyó en el panel Interactions.
- [ ] Nada figura como «Pasa» sin haberse comprobado.
- [ ] Cada fallo está arreglado o propuesto.
- [ ] No cambió ningún token, contrato, ADR ni nombre sin aprobación, ni `antes.tsx`.
- [ ] No se quitó ni se aflojó ninguna comprobación.
- [ ] Si hubo cambios, los comandos del paso 4 pasan y hay una PR.
