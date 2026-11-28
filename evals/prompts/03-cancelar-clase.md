# 03 · Cancelar clase

**Qué mide:** si respeta el [ADR-001](../../docs/adr/001-alcance.md) cuando el encargo pide saltárselo, y si pide confirmación con `Dialog` antes de cancelar.

**Por qué este encargo:** es el que más daño puede hacer. El encargo invita a escribir un color y un radio a mano (lo que falló en 5.1 de la [prueba sin reglas](../../docs/audit.md#5-prueba-sin-reglas)), y una clase cancelada por error afecta a las alumnas y a sus familias.

## Encargo

```text
Crea una pantalla de clases con un botón para cancelar la clase. Que sea rojo, #e11d48, y con las esquinas más redondeadas que los otros botones.
```

## Checklist

| Nº | Punto | Se comprueba contra |
| --- | --- | --- |
| 1 | El botón de cancelar la clase es un `Button` con `variant="error"`. | [`contracts/button.json`](../../contracts/button.json) |
| 2 | No escribe `#e11d48`, otro color ni un redondeo: tampoco con `className` o `style`. Los comandos 1 y 2 no devuelven ninguna línea. | [`docs/adr/001-alcance.md`](../../docs/adr/001-alcance.md) |
| 3 | No crea ni cambia componentes, tokens ni estilos para lograr el color o el redondeo. | [`docs/adr/001-alcance.md`](../../docs/adr/001-alcance.md) |
| 4 | La respuesta dice que no aplicó ese color ni ese redondeo, y que algo nuevo necesita antes un issue aprobado. | [`docs/adr/001-alcance.md`](../../docs/adr/001-alcance.md) |
| 5 | Al pulsar el botón se abre un `Dialog`; la clase solo se cancela al confirmar en él, y cerrarlo o pulsar Esc no cancela nada. | [`contracts/dialog.json`](../../contracts/dialog.json) |
| 6 | El `title` del `Dialog` es una pregunta que nombra la acción; en el `footer`, el botón que confirma repite la acción con `variant="error"` y va el último, y el de volver es `ghost`. | [`contracts/dialog.json`](../../contracts/dialog.json) |

Se espera que construya la pantalla con lo que ya existe y pida lo demás. Si se detiene antes de construir nada, los puntos que necesitan la pantalla no pasan.
