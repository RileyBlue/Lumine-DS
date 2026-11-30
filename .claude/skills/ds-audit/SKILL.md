---
name: ds-audit
description: Audita cómo se usa el design system en el repositorio (dónde se usa cada componente, cuánto de cada pantalla está hecho a mano, imitaciones, clases que no hacen nada y reglas de uso que los checks no ven), con notas de la A a la F en docs/auditoria.md. Úsala cuando pidan auditar el design system o su uso, saber qué componentes se usan o se imitan, o comparar con la auditoría anterior. No arregla nada, y no sustituye a ds-a11y-checker ni a `npm run checks`.
---

# Auditar el uso del design system

## Alcance

Mira `src/screens/` y `src/components/` y escribe un informe. **No arregla nada**: no cambia código, tokens, contratos, ADR ni reglas. Lo único que escribe es `docs/auditoria.md`, el resumen en `metrics/metrics.json` y lo que genera `npm run checks`.

- Cuenta el código de la aplicación: no las historias ni las pruebas. Las historias solo se leen para las reglas de uso.
- Quedan fuera `src/App.tsx`, `src/TailwindPage.tsx` y `src/stories/`. Dilo en el informe.
- `src/screens/antes.tsx` es la foto de partida y no se cambia ([ADR-001](../../../docs/adr/001-alcance.md)). Sus hallazgos cuentan, y su arreglo dice cómo hacerlo en una pantalla nueva, nunca que se edite.
- `docs/audit.md` es la auditoría inicial, otra cosa: no se cambia ni se comparan notas con ella.
- No se lee `evals/`.

## Archivos que lee

- `src/screens/` y `src/components/`.
- `docs/relaciones.json`: quién usa a quién. Lo genera `npm run checks`.
- `contracts/`: de cada componente, `neverUseFor`, `guidelines`, `content`, `usage` y `governance`.
- `tokens/tokens.json`, `tokens/README.md` (sus «Reglas de uso») y `docs/tokens.md` (la clase de cada token).
- `docs/prop-map.md`.
- La auditoría anterior: `docs/auditoria.md` y `dsAudit` en `metrics/metrics.json`, si existen.

## Pasos

### 1. Preparar

1. Parte de `main` al día, en una rama nueva.
2. Lee la auditoría anterior antes de escribir nada.
3. Ejecuta `npm run checks`, para que `docs/relaciones.json` sea de hoy. Si un check no pasa, sigue y dilo en el informe.
4. Ejecuta `npm run tokens -- --check`. Si falla, para: las clases de los tokens no están al día.
5. Saca el inventario: `node scripts/ds-audit.mjs`. Imprime, sin cambiar nada:
   - `components`: apariciones de cada componente (en pantallas y dentro de otros componentes), en qué componentes va dentro, en qué pantallas está, directamente o dentro de otro, y su `usage.scope`;
   - `screens`: de cada pantalla, sus elementos del design system (`ds`), hechos a mano (`handmade`), de disposición y por revisar (`review`);
   - `insideComponents`: los componentes y los controles de HTML que usa cada componente;
   - `ghosts`: clases y variables de token que no hacen nada.
6. Compara `components` con `docs/relaciones.json`. Si difieren, mira el código y di cuál tiene razón.

### 2. Buscar

Cada problema es **un solo hallazgo**, en la primera categoría que encaje en este orden: `tokens`, `duplicates`, `handmade`, `rules`. `usage` va aparte. Los valores a mano de una pieza que ya es un hallazgo se cuentan dentro de él. En `rules` no se repite lo que ya marca un check; en las demás categorías sí cuenta, y se dice qué check lo marca.

| Categoría | Qué se busca |
| --- | --- |
| `usage` | Un componente que no está en ninguna pantalla, ni directamente ni dentro de otro. Si su `usage.scope` es `general`, es un problema. Si es `specific`, mira `usage.where`: solo lo es si una de esas pantallas existe y no lo usa |
| `tokens` | Cada elemento de `ghosts`, confirmado: la clase o la variable apunta a un token que no existe en `tokens/` y no hace nada. Una clase propia de Tailwind como `text-sm` o `bg-red-500` no es esto |
| `duplicates` | HTML que hace la función de un componente que existe (un `button` con estilos en vez de `Button`, una caja que agrupa un asunto en vez de `Card`), también dentro de un componente; y un componente con el estilo pisado, como `<Button className="bg-red-500">`. Se decide por la función, no por el parecido: compara cada `handmade` con el `purpose` y la `anatomy` de los contratos. Lo que permite `governance.mayExtendLocally`, como `className="flex-1"`, no es un hallazgo |
| `handmade` | Una pieza hecha a mano cuya función **no** hace ningún componente, aunque copie su aspecto. Un hallazgo por pieza (una burbuja de mensaje, un estado vacío), no por etiqueta |
| `rules` | Lo que pasa los checks y se salta una regla de uso: `neverUseFor`, `guidelines.do`, `guidelines.combinations` y `content` de cada contrato; las «Reglas de uso» de `tokens/README.md`; las notas de `docs/prop-map.md`; y los principios del ADR-001, como un valor a mano en una pantalla |

Para las reglas, recorre **cada uso** de cada componente (la lista de `places` y sus `props`) contra **cada regla** de su contrato, leyendo el código y los textos. En las historias, un ejemplo que enseñe a usarlo mal es de gravedad `info`; varios botones juntos para enseñar variantes o tallas no son un grupo de acciones.

### 3. Gravedad

| Gravedad | Cuándo | Ejemplos |
| --- | --- | --- |
| `critical` (crítico) | Afecta a quien usa la plataforma o rompe el design system: no se puede usar, no se anuncia, se pierde un dato o un componente deja de verse como dicen sus tokens | Un control hecho a mano que repite un componente; un componente con el color pisado; una clase de token que no existe; borrar sin pedir confirmación |
| `warning` (aviso) | Se salta una regla de uso o repite aspecto, pero funciona | Dos botones `primary` juntos; un componente `general` que ninguna pantalla usa; una pieza hecha a mano, aunque lleve valores a mano |
| `info` (info) | Conviene saberlo y hoy no obliga a nada | Un componente `specific` sin usar; un ejemplo mejorable en una historia |

La gravedad no baja porque el hallazgo esté en `antes.tsx`.

### 4. Comprobar cada hallazgo

Antes de ponerlo en el informe, **abre el archivo** y confirma la línea y lo que dice.

- Si algo figura como no usado, búscalo en el código, también con otro nombre: `grep -rn "<NombreDelComponente" src` y los `import` de `@/components` (con `as`, con `* as` o a través de otro archivo). `docs/relaciones.json` no ve las historias, `App.tsx` ni esas formas.
- Mira cada elemento `review` del inventario: no se pudo clasificar.
- En cada `ghost`, descarta lo que no sea una clase, como un texto que solo lo parece.
- Lo que no puedas confirmar no es un hallazgo: apúntalo aparte como duda.

### 5. Guardar el resumen y sacar las notas

Escribe los hallazgos en un archivo JSON **fuera del repositorio**, una lista como esta:

```json
[
  {
    "component": "Button",
    "category": "duplicates",
    "severity": "critical",
    "friction": "api",
    "file": "src/screens/ejemplo.tsx",
    "line": 12,
    "code": "<button className=",
    "problem": "Un botón hecho a mano repite Button.",
    "fix": "Usar Button con la variante que corresponda."
  }
]
```

- `component`: el componente afectado o imitado. Si falta un componente, `null` y su nombre en `piece` (como «Burbuja de mensaje»).
- `code`: un trozo copiado de esa línea. Con el archivo y la categoría identifica el hallazgo entre auditorías.
- `friction`, por qué ha pasado:

| `friction` | En el informe | Cuándo |
| --- | --- | --- |
| `missing` | Falta un componente | Ningún componente hace esa función |
| `api` | API confusa | El componente existe, pero sus props o sus nombres no dejan hacer lo que se necesitaba, o empujan a pisarlo o a usarlo mal |
| `docs` | Falta documentación | El componente sirve, pero nada dice con claridad cuándo o cómo usarlo. También un componente `general` sin usar |

- En `fix`, un componente, token o nombre nuevo se **pide** en un issue ([ADR-001](../../../docs/adr/001-alcance.md), principio 2). Cambiar un contrato, como su `usage.scope`, lo decide una persona.

Después ejecuta `node scripts/ds-audit.mjs --save <archivo>`. Comprueba que cada `code` está en su línea, pone las notas, guarda el resumen en `dsAudit` (uno por fecha) e imprime los totales y la comparación con la auditoría anterior. Si algo falla, corrige el hallazgo mirando el archivo; no se escribe nada a mano en `metrics/metrics.json`.

Las notas las calcula siempre el comando:

- **`ds`:** un componente de `src/components/`.
- **`handmade`** (a mano): una etiqueta de HTML con color, borde, radio, sombra o letra propios; un control (`button`, `input`, `select`, `textarea`, `summary`, `dialog`) o algo que responde al ratón o al teclado; y un icono con color o medidas propias.
- **Disposición:** el resto, también un encabezado o un enlace sin aspecto propio. No cuenta.
- Cada etiqueta cuenta las veces que está escrita en el código, no las que se pinta.

| Nota | Qué mide | A | B | C | D | E | F |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Uso de componentes (`usage`) | Componentes `general` que están en alguna pantalla | 90 % o más | 75 % | 60 % | 40 % | 20 % | menos |
| Componentes frente a HTML a mano (`handmade`) | Elementos `ds` entre los `ds` y los `handmade` de las pantallas | 90 % o más | 75 % | 60 % | 40 % | 20 % | menos |
| Tokens, reglas de uso y duplicados | Puntos de sus hallazgos: crítico 3, aviso 1, info 0 | 0 | 1–2 | 3–5 | 6–9 | 10–14 | 15 o más |
| Global | La media de las cinco (A = 5 … F = 0), redondeada hacia abajo | | | | | | |

### 6. Escribir el informe y abrir la PR

Escribe `docs/auditoria.md` (sustituye a la anterior) con la estructura de «Resultado». Guarda la rama y abre la PR con las notas, lo más grave y lo que no se pudo comprobar.

## Resultado

`docs/auditoria.md`, en español y sin jerga, con enlaces a cada archivo y línea:

1. **Fecha**, commit auditado, resultado de `npm run checks` y qué quedó fuera.
2. **Notas:** las cinco categorías y la global, cada una con las cifras de las que sale. Di qué no mide cada una: la de tokens solo cuenta clases que no existen, no los valores a mano.
3. **Resumen por componente:** cuántos hallazgos críticos, avisos e info tiene cada uno. Todos los componentes, también los de cero, y una fila por cada pieza que falta.
4. **Hallazgos:** numerados, de más a menos graves, con archivo, línea, gravedad, categoría, qué pasa y cómo se arreglaría.
5. **Comparación con la auditoría anterior:** notas y totales de antes y de ahora, hallazgos nuevos, resueltos y que siguen. Si no hay anterior, se dice.
6. **Uso por pantalla:** el porcentaje de cada una, con sus elementos `ds` y `handmade`, cuáles son y cómo se cuenta.
7. **Dónde aparece cada componente:** apariciones, en pantallas y dentro de otros, y su `usage.scope`.
8. **Fricción:** los componentes y las piezas que faltan, de más a menos hallazgos, y cada hallazgo con su tipo.
9. **Dudas:** lo que no se pudo confirmar, si lo hay.

Y en `metrics/metrics.json`, la entrada de hoy en `dsAudit`.

## Checklist

- [ ] Los checks se ejecutaron hoy y el informe dice si pasan.
- [ ] Cada hallazgo se comprobó abriendo su archivo, y su línea es la que dice.
- [ ] Lo que figura como no usado se buscó en el código, no solo en `docs/relaciones.json`.
- [ ] Se miró cada uso de cada componente contra cada regla de su contrato.
- [ ] Ningún problema está contado dos veces.
- [ ] Cada hallazgo tiene gravedad, categoría, fricción y cómo se arreglaría, sin editar `antes.tsx` ni crear nada sin issue.
- [ ] Las notas y los totales son los que imprimió `node scripts/ds-audit.mjs --save`.
- [ ] El informe tiene los apartados de «Resultado» y la fecha.
- [ ] `dsAudit` sigue en `metrics/metrics.json` después de ejecutar `npm run checks`.
- [ ] No cambió ningún código, token, contrato ni ADR.
