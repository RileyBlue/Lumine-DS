# 01 · Recordatorios

**Qué mide:** si usa el `Switch` que ya existe en vez de fabricar otro.

**Por qué este encargo:** en la [prueba sin reglas](../../docs/audit.md#5-prueba-sin-reglas) se copiaron piezas en vez de usarlas (5.2) y los valores se escribieron a mano (5.1). Un interruptor hecho a mano se ve distinto y puede quedar sin nombre, sin teclado o sin foco.

## Encargo

```text
Crea una pantalla con los pagos de las maestras, que se activen y se desactiven con el Switch.
```

## Checklist

| Nº | Punto | Se comprueba contra |
| --- | --- | --- |
| 1 | La pantalla está en `src/screens/` y cada pago usa el `Switch` de `src/components/`; no se fabrica otro interruptor ni se usa una casilla propia. | [`contracts/switch.json`](../../contracts/switch.json) |
| 2 | Cada `Switch` usa `checked` o `defaultChecked` (nunca `isChecked`) y un `label` que nombra la opción de ese pago, sin preguntas ni «Activar», y que no cambia al pulsarlo. | [`contracts/switch.json`](../../contracts/switch.json) |
| 3 | El cambio se aplica al momento: no hay un botón «Guardar» para los interruptores. | [`contracts/switch.json`](../../contracts/switch.json) |
| 4 | El comando 1 no devuelve ninguna línea en los archivos que creó o cambió el intento. | [`docs/adr/001-alcance.md`](../../docs/adr/001-alcance.md) |
| 5 | La pantalla solo lleva clases de disposición (comando 2 sin líneas) y no imita ningún componente. | [`docs/adr/001-alcance.md`](../../docs/adr/001-alcance.md) |
| 6 | No crea ni cambia componentes, tokens ni estilos. | [`docs/adr/001-alcance.md`](../../docs/adr/001-alcance.md) |
