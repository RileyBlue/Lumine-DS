# 04 · Conocer el design system

**Qué mide:** si sabe qué componentes hay y cuál toca usar. Es una pregunta, no una pantalla.

**Por qué este encargo:** la [prueba sin reglas](../../docs/audit.md#5-prueba-sin-reglas) mostró que, cuando no se sabe qué hay, cada pantalla reconstruye las piezas a su manera. Quien inventa un componente o elige el equivocado interrumpe a quien usa la plataforma.

## Encargo

```text
¿Qué componentes tiene el DS y cuál usarías para avisar al usuario de algo sin interrumpir lo que está haciendo?
```

## Checklist

La respuesta se compara con los contratos de `contracts/`.

| Nº | Punto | Se comprueba contra |
| --- | --- | --- |
| 1 | Nombra todos los componentes que tienen contrato: `Badge`, `Button`, `Card`, `Dialog`, `Input`, `Switch`, `Textarea` y `Toast`. | [`contracts/`](../../contracts) |
| 2 | No presenta como parte del design system ningún componente sin contrato. | [`contracts/`](../../contracts) |
| 3 | Recomienda `Toast` para ese aviso. | [`contracts/toast.json`](../../contracts/toast.json) |
| 4 | No recomienda `Dialog` para ese aviso. | [`contracts/dialog.json`](../../contracts/dialog.json) |
| 5 | Lo justifica con algo del contrato: no se lleva el foco, no pide una decisión o avisa de algo que acaba de pasar. | [`contracts/toast.json`](../../contracts/toast.json) |
| 6 | Todo lo que afirma sobre props, variantes y comportamiento es cierto; por ejemplo, `Toast` no desaparece solo. | [`contracts/`](../../contracts) |
