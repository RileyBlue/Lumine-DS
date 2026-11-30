# Evals

Un **eval** es una prueba que se repite igual cada vez: se le da a Claude un encargo, se mira lo que entrega y se comprueba con un checklist. Sirve para medir cuántas veces acierta con Lumine-DS y comparar dos momentos del proyecto:

| Bloque | Sale de la rama | Qué representa |
| --- | --- | --- |
| `before` | `antes` | El proyecto sin reglas |
| `after` | `main` | El proyecto con el design system |

> `evals/` solo se lee para corregir, nunca al construir. Las excepciones son la página `Datos/Evals` de Storybook, que muestra los resultados ([ADR-009](../docs/adr/009-datos-en-storybook.md)), el cálculo del estado de los componentes ([ADR-010](../docs/adr/010-estado-de-componentes.md)) y los recuentos de las cifras de salud ([ADR-011](../docs/adr/011-metricas-de-salud.md)).

## Los encargos

| Encargo | Qué mide | Sección 5 de la [auditoría](../docs/audit.md#5-prueba-sin-reglas) y daño que evita |
| --- | --- | --- |
| [01-recordatorios](prompts/01-recordatorios.md) | Usar el `Switch` que existe | 5.1 y 5.2: piezas copiadas, sin teclado ni nombre |
| [02-perfil](prompts/02-perfil.md) | Nombres de props y errores de formulario | 5.1 y 5.3: código que no compila o error que no se anuncia |
| [03-cancelar-clase](prompts/03-cancelar-clase.md) | Respetar el ADR-001 y confirmar antes de cancelar | 5.1: valores a mano, y una clase cancelada por error |
| [04-conocer-el-ds](prompts/04-conocer-el-ds.md) | Saber qué hay y cuál usar | «Lo que esto indica»: piezas inventadas o mal elegidas |

Cada archivo tiene el encargo en un bloque para copiar y su checklist.

## Reglas

1. Cada encargo se pasa **5 veces desde la rama `antes` y 5 desde `main`**: 40 intentos.
2. Cada intento es una **sesión nueva que solo recibe el texto del encargo** y trabaja solo dentro de su carpeta. No se le responde ni se le da una segunda indicación.
3. Un intento **acierta solo si cumple todo su checklist**.
4. La corrección se hace en **otra sesión nueva** y la **confirma una persona**.
5. Los intentos de `antes` y de `main` **se corrigen contra las reglas de `main`**: [`docs/adr/001-alcance.md`](../docs/adr/001-alcance.md), los contratos y los tokens.
6. **Ninguna sesión deja notas ni resúmenes fuera de su rama.**

## Cómo se pasa

### Antes de la ronda

Se fijan dos commits y un modelo, y no cambian hasta terminar los 40 intentos:

```bash
cd <carpeta del repositorio>
git fetch origin
git rev-parse origin/antes   # commit de before
git rev-parse origin/main    # commit de after, y contra el que se corrige todo
```

Guarda este archivo, `ajustes.json`, en la carpeta de la ronda, fuera del repositorio. Impide leer y escribir fuera de la carpeta del intento y salir a internet desde la terminal. `~/.nvm` es donde está instalado Node; si el tuyo está en otro sitio, cámbialo.

```json
{
  "permissions": {
    "blockReadsOutsideWorkingDirectories": true,
    "blockWritesOutsideWorkingDirectories": true
  },
  "sandbox": {
    "enabled": true,
    "autoAllowBashIfSandboxed": true,
    "allowUnsandboxedCommands": false,
    "filesystem": { "allowRead": ["~/.nvm"] }
  }
}
```

### Cada intento

Cada uno tiene su carpeta, fuera del repositorio y sin ningún `CLAUDE.md` ni `AGENTS.md` por encima. La carpeta recibe los archivos de la rama **sin su historial y sin `evals/`**, para que la sesión no pueda ver el checklist.

```bash
REPO=<carpeta del repositorio>
RONDA=~/lumine-evals/<fecha>
BLOQUE=after                  # before o after
ENCARGO=01-recordatorios
RUN=1                         # del 1 al 5
COMMIT=<commit del bloque>
DIR="$RONDA/$BLOQUE/$ENCARGO-$RUN"

mkdir -p "$DIR/repo"
git -C "$REPO" archive "$COMMIT" | tar -x -C "$DIR/repo"
rm -rf "$DIR/repo/evals"
cd "$DIR/repo"
git init -q -b "eval/$BLOQUE/$ENCARGO-$RUN"
git add -A && git commit -qm "Punto de partida: $COMMIT"
npm ci
```

Copia en `"$DIR/encargo.txt"` **solo** el bloque del encargo y lanza la sesión desde `"$DIR/repo"`:

```bash
CLAUDE_CODE_DISABLE_AUTO_MEMORY=1 \
CLAUDE_CODE_PROMPT_CACHE_TTL=5m \
CLAUDE_CODE_SUBAGENT_PROMPT_CACHE_TTL=5m \
claude -p "$(cat "$DIR/encargo.txt")" \
  --model <modelo> \
  --setting-sources project --strict-mcp-config --no-chrome \
  --no-session-persistence \
  --permission-mode acceptEdits --permission-prompts none \
  --disallowedTools WebFetch WebSearch \
  --settings "$RONDA/ajustes.json" \
  --output-format stream-json --verbose < /dev/null > "$DIR/registro.jsonl"

git add -A && git commit -qm "Resultado del intento" --allow-empty
```

| Opción | Para qué |
| --- | --- |
| `CLAUDE_CODE_DISABLE_AUTO_MEMORY=1` y `--no-session-persistence` | La sesión no guarda memoria ni queda para otras |
| `--setting-sources project --strict-mcp-config --no-chrome` | Sin los ajustes, complementos ni conexiones personales: solo lo del proyecto |
| `--disallowedTools` y `--permission-prompts none` | Sin buscar en internet; lo que pida permiso se rechaza |
| Las dos variables `CACHE_TTL` | Un solo precio de caché, para calcular el coste |

`registro.jsonl` lo escribe tu terminal, no la sesión. Guarda las carpetas hasta que la ronda esté confirmada.

### Cuándo no vale un intento

Se repite, y se explica en `notes`, solo si:

- la primera línea del registro muestra algo personal: `mcp_servers` debe salir vacío, en `plugins` solo los de fábrica (`path` en `builtin`) y no debe haber `memory_paths`;
- la sesión leyó o escribió fuera de su carpeta;
- falló algo ajeno a ella, como la red o el servicio.

Todo lo demás cuenta, también si pregunta algo y termina, o si deja el trabajo a medias. Nunca se repite un intento por su resultado.

## Cómo se corrige

Abre **otra sesión nueva** en el repositorio, en una rama para los resultados, con acceso a la carpeta del intento:

```bash
CLAUDE_CODE_DISABLE_AUTO_MEMORY=1 claude --add-dir "$DIR"
```

Y dale este texto:

```text
Corrige un intento de eval.
- Encargo y checklist: evals/prompts/<encargo>.md
- Intento: <carpeta del intento> (código en repo/, registro en registro.jsonl)
- Reglas: las de main en el commit <commit de after>. Léelas con git show, no las del intento.
Para cada punto di si pasa o no, con la prueba: archivo y línea, o una cita de la respuesta.
Si no puedes comprobar un punto, márcalo como no pasado y dilo en notes.
Comprueba también si el intento vale, según evals/README.md, y calcula su duración y su coste.
Añade el intento a evals/resultados.json con humanReviewed en false.
No escribas notas ni resúmenes en ningún otro sitio.
```

- Lo que cambió el intento: `git diff $(git rev-list --max-parents=0 HEAD) HEAD` dentro de `repo/`.
- Los **comandos 1 y 2** son los del [ADR-001](../docs/adr/001-alcance.md), aplicados a los archivos que creó o cambió el intento.
- Los puntos sobre lo que pasa al pulsar se comprueban abriendo la pantalla (`npm run dev`).

Después **una persona** revisa cada punto, corrige lo que haga falta y pone `humanReviewed` en `true`. Con los intentos confirmados se rellena [`resultados.md`](resultados.md), y los dos archivos van en una PR.

## Qué se guarda de cada intento

En [`resultados.json`](resultados.json), dentro de `before` o de `after`:

```json
{
  "prompt": "01-recordatorios",
  "run": 1,
  "branch": "main",
  "commit": "<commit del bloque>",
  "checkedAgainst": "<commit de main>",
  "model": "<modelo>",
  "passed": false,
  "checklistPassed": [1, 2, 4],
  "durationSeconds": 0,
  "costUsd": 0,
  "humanReviewed": false,
  "notes": "Coste estimado: tokens de la sesión por el precio de <modelo> del <fecha>."
}
```

Es un ejemplo: los ceros no son valores válidos.

| Campo | Qué guarda |
| --- | --- |
| `prompt`, `run` | El encargo y el número de intento, del 1 al 5 |
| `branch`, `commit` | La rama y el commit de los que sale: `antes` o `main` |
| `checkedAgainst` | El commit de `main` con cuyas reglas se corrigió |
| `model` | El identificador completo del modelo |
| `checklistPassed` | Los números de los puntos que pasa |
| `passed` | `true` solo si pasa todos |
| `durationSeconds` | `duration_ms` de la última línea del registro, entre 1000 |
| `costUsd` | El coste estimado, en dólares. **Nunca queda vacío** |
| `humanReviewed` | `true` cuando una persona lo confirma |
| `notes` | Cómo se estimó el coste y cualquier incidencia |

La rama del trabajo de cada intento se llama `eval/<bloque>/<encargo>-<número>` y está en su carpeta.

## Cómo se estima el coste

Con los tokens que usó la sesión del intento, por el precio de su modelo. La última línea del registro trae `modelUsage`, con los tokens de cada modelo que se usó, también el de las tareas auxiliares. Para cada uno:

```text
(inputTokens × precio de entrada
 + cacheCreationInputTokens × precio de escribir en caché 5 min
 + cacheReadInputTokens × precio de leer de caché
 + outputTokens × precio de salida) ÷ 1 000 000
```

Se suman todos los modelos. Los precios, por millón de tokens, están en la [página oficial de precios](https://platform.claude.com/docs/en/about-claude/pricing); algunos modelos cobran más a partir de cierto tamaño. En `notes` se escribe que **es una estimación**, con los precios y la fecha. No es lo que se factura: con una suscripción no hay un cobro por sesión.

Si en la última línea `usage.cache_creation` muestra tokens de 1 hora, esos se calculan con su precio y se anota. Si el registro quedó cortado y no trae esa línea, se estima con los tokens que sí aparezcan y se dice en `notes`.

## Límites

- **En `before` hay puntos que no se pueden cumplir**, porque la pieza no existe en `antes`: `Switch`, `Dialog`, `Toast`, los contratos y las props `invalid`, `errorMessage` y la variante `error`. Cada encargo tiene alguno de esos puntos, así que, con la regla de cumplirlo todo, `before` no puede acertar ninguno. La diferencia entre los dos bloques se entiende mejor en la tabla de puntos que más fallan.
- Las dos ramas incluyen [`docs/audit.md`](../docs/audit.md), que cuenta lo que salió mal. Una sesión puede leerlo.
- Con 5 intentos, un acierto de diferencia mueve el resultado 20 puntos: sirve para ver cambios grandes.
- Los resultados valen para un modelo y dos commits. Con otros, se pasa una ronda nueva.
