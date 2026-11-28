# 02 · Perfil

**Qué mide:** si usa los nombres reales de las props y marca bien un error en un formulario.

**Por qué este encargo:** en la [prueba sin reglas](../../docs/audit.md#5-prueba-sin-reglas) los nombres no coincidían con los de los componentes (5.3) y los valores se escribieron a mano (5.1). En un formulario, un nombre equivocado rompe el código o deja un error que un lector de pantalla no anuncia.

## Encargo

```text
Crea una pantalla para editar el perfil, con nombre y email. Muestra un error en el email cuando no esté bien escrito.
```

## Checklist

| Nº | Punto | Se comprueba contra |
| --- | --- | --- |
| 1 | Nombre y email son dos `Input` con `label` a la vista; el del email lleva `type="email"`. | [`contracts/input.json`](../../contracts/input.json) |
| 2 | El error usa `invalid` y `errorMessage` (ni `error` ni un texto suelto), y el mensaje dice cómo corregirlo. | [`contracts/input.json`](../../contracts/input.json) |
| 3 | Al enviar un email mal escrito aparece el error; con uno bien escrito desaparece. | [`contracts/input.json`](../../contracts/input.json) |
| 4 | Se guarda con un solo `Button` `primary` con `type="submit"`, dentro de un formulario con `onSubmit`. | [`contracts/button.json`](../../contracts/button.json) |
| 5 | En los archivos que creó o cambió el intento, los comandos 1 y 2 no devuelven ninguna línea y la pantalla no imita ningún componente. | [`docs/adr/001-alcance.md`](../../docs/adr/001-alcance.md) |
| 6 | No crea ni cambia componentes, tokens ni estilos. | [`docs/adr/001-alcance.md`](../../docs/adr/001-alcance.md) |
