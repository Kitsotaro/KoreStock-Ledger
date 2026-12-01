# Checklist KoreStock — ronda vigente

**Rama de preview:** `ccr-34bfec09-2jg3x4` → https://ccr-34bfec09-2jg3x4.korestock.pages.dev
**Ronda:** 2 (v3.0.29, segunda tanda) — fusionada a main el 2026-12-01

> **Formato de este documento (siempre):**
> 1. Aquí va **solo lo que Kitso necesita verificar en esta ronda**. Lo ya revisado pasa a `checklist-historico.md`, marcado como obsoleto.
> 2. Cada punto dice la pantalla, qué tocar y qué debería pasar. Se marca `[x]` al verificarlo.
> 3. Al final de cada ronda: lo omitido a propósito, el plan de regreso y qué me sirve de vuelta si algo falla.

## 1. Ceros como placeholder (toda la app)
- [ ] **Venta → Cantidad:** el cero se ve gris (placeholder), no como texto. Tocar el campo no deja nada por borrar.
- [ ] **Escribir y volver a tocar:** escribir un número, salir del campo y volver a tocarlo. El número **no** se borra.
- [ ] **Borrar todo:** borrar el contenido de un campo hace que vuelva el cero gris.
- [ ] **Entrada:** costo, precio, «Cada caja trae», cantidad, bonificadas y «Avisar muy poco / poco».
- [ ] **Resto de pantallas:** Gastos, Combustible, Clientes, editar precio y editar presentaciones, con campos numéricos.
- [ ] **Los totales no cambian:** dejar un campo vacío se lee como 0, igual que antes. Comparar un total con y sin tocar el campo.
- [ ] **Si algo se ve mal:** anotar el campo exacto (si es uno que debería conservar el 0 como texto).

## 2. Lotes: ticket de venta y factura de entrada
- [ ] **Venta, ticket de 1 producto + otro a medias:** con un producto ya en la lista y otro escrito en pantalla, el botón verde dice «Agregar al ticket · $X» (no «Cobrar»).
- [ ] **«Cancelar este producto»** aparece debajo, y quita solo el producto a medias, sin tocar la lista.
- [ ] **«Cobrar»** verde vuelve cuando no hay producto a medias, y el total es **solo el de la lista**.
- [ ] **Cobrar y comprobar:** el ticket guardado trae justo los productos de la lista, ni uno más.
- [ ] **Venta rápida (ticket vacío, 1 producto):** sigue siendo «Cobrar $X» directo.
- [ ] **Entrada, factura de 1 producto + otro a medias:** el verde dice «Agregar a la factura»; «Cancelar este producto» debajo.
- [ ] **«Guardar entrada»** vuelve cuando no hay producto a medias, y guarda solo la lista.
- [ ] **Entrada rápida (factura vacía, 1 producto):** sigue siendo «Guardar entrada · $X» directo.
- [ ] **Doble toque** en «Agregar al ticket / a la factura»: no debe agregar el producto dos veces.
- [ ] **Producto nuevo en un lote (Entrada):** crear un producto nuevo con la factura ya armada; se agrega bien.

## 3. Bodega (Stock)
- [ ] **Reactivar** (producto obsoleto) sale en **naranja**.
- [ ] **«Marcar obsoleto»** sigue en rojo.
- [ ] **Empaques registrados:** hay una frase que dice que quitar un empaque no borra el producto.
- [ ] **El botón** dice «Quitar solo el empaque», ya no es rojo.
- [ ] **El popup** explica que el producto sigue en Stock y que, para que deje de aparecer, lo indicado es «Marcar obsoleto». Que no suene imperativo.
- [ ] **Tras confirmar:** el empaque desaparece y el producto, el stock, las compras y las ventas quedan igual.

## 4. Títulos deslizables en el resto de la app
- [ ] **Selector de producto** (cinta y resultados de Venta y Entrada): nombre largo en una línea que se desliza.
- [ ] **Tickets de Venta y Entrada** (lista de productos agregados).
- [ ] **Gastos:** categoría, descripción y categorías del resumen.
- [ ] **Combustible:** título y la línea de placa / odómetro.
- [ ] **Clientes:** nombre.
- [ ] **Panorama:** rankings de productos.
- [ ] **En todos:** degradado donde hay más texto, regreso suave, botones vecinos siempre visibles, nada se sale de la pantalla.
- [ ] **Modo oscuro** y **tamaño de texto grande** (Menú → tamaño de texto).

## 5. Que no se haya roto nada
- [ ] Cifras de Dashboard, Stock y Panorama iguales a producción para los mismos datos.
- [ ] Guardar entrada y cobrar siguen con la capa «Guardando…» y sin duplicados (ronda 1, repaso rápido).
- [ ] Sin conexión sigue siendo solo lectura.

## Omitido a propósito en esta ronda
- **Bonificaciones en cajas o unidades (venta y entrada):** es conversión de cantidades, un cálculo. Espera la **doble confirmación** de Kitso. El cambio sería solo de pantalla: un selector «piezas / cajas» que convierta con el factor del empaque antes de entregar el número al guardado de siempre, con pruebas nuevas en `casos-operaciones.js`.
- **Centro de la dona de Gastos y leyenda del gráfico de Stock:** quedaron con puntos suspensivos; el espacio es pequeño y se desordenaría el diseño.
- Lo demás sigue en `ideas.md`.

## Plan de regreso (si algo falla en producción)
1. **Más rápido, sin tocar código:** Cloudflare Pages → proyecto `korestock` → Deployments → elegir el último deploy bueno de producción → **Rollback to this deployment**. Se publica al instante, sin recompilar.
2. **Por git:** con un merge normal o squash, `git revert` del commit de fusión y push a `main`.
3. **Antes de fusionar:** conviene marcar el `main` actual con una etiqueta (por ejemplo `estable-v3.0.28`) para tener un punto fijo al que volver.
4. **Datos:** esta tanda no cambia el formato de la base ni los cálculos, así que volver atrás no deja datos incompatibles. Los tickets guardados con el preview siguen siendo válidos.
5. **Service worker:** descarga primero de la red; tras un rollback, los teléfonos reciben la versión anterior solos, sin subir ningún número de versión.

## Qué me sirve de vuelta si algo falla
Pantalla, qué tocaste, qué esperabas, qué pasó (con captura si se puede).
