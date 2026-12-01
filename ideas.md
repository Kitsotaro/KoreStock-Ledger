# Ideas pendientes

Cosas que salieron en la revisión y que **no se tocaron a propósito** porque rozan cálculos o la capa de guardado. Cada una necesita auditoría y pruebas precisas, y la doble confirmación de Kitso, antes de empezar.

## Rozan matemática (no se tocan sin doble confirmación)

1. **Precio por caja al cambiar precio (panel de venta).** Hoy el panel muestra solo el precio por unidad. Idea: mostrar y editar el precio por caja y por unidad a la vez, sin cambiar cómo se guarda (siempre por unidad base). Pensar el redondeo con cuidado: precio de la caja ÷ unidades puede dar más decimales de los que se ven.
2. **Huevos en cartones de 30.** Se compran siempre en cartones de 30, pero al guardarse queda en unidades y cuesta digitar cuántos huevos entraron. Idea: recordar «cartón = 30 huevos» por producto y dejar escribir directo «6 cartones». Ya existe la equivalencia por producto; falta que el flujo la use sin pasos extra.
3. **Bonificaciones como caja.** Hoy el campo recibe piezas sueltas (por eso dice «botella»). Idea: un selector «piezas / cajas» al lado, que convierta antes de guardar. Es conversión de cantidades, así que va con pruebas nuevas en `casos-operaciones.js`.
4. **Chip de bonificaciones.** Revisar con datos reales que el chip «+Bonif.» del Dashboard y el «≈ N cajas» salgan iguales a lo guardado (solo lectura, pero conviene compararlo con la base real).

## Rozan la capa de guardado

5. **Identificador único por ticket para rechazar un segundo envío.** Hoy la protección es de pantalla (capa de «Guardando…» y candado con enfriamiento). Como respaldo extra, cada ticket podría llevar una huella única, de modo que si por red lenta o reintento llegara el mismo ticket dos veces, el segundo se descarte en `operaciones-movimientos.js`. Toca el guardado, así que espera el OK.

## Mejoras de experiencia

6. **Aplicar el título deslizable a más listas** (Clientes, Gastos, Combustible, Panorama, selector de producto) si el resultado gusta en Stock y Dashboard.
7. **Mensajes de la app, en tono conversacional.** Hacer un repaso de textos imperativos («No hagas…», «Debes…») y reescribirlos en el tono de la capa de guardado.
8. **Base de pruebas dentro del repo.** La base demo vive en `_privado/` (no se sube), por eso en la nube no existe. Una base sintética pequeña, generada con las mismas operaciones de la app, permitiría revisar la interfaz en cualquier equipo.
9. **Chequeo automático de móvil.** Un script de Playwright (412 px de ancho) que abra Stock, Dashboard y Entrada con nombres larguísimos y confirme que nada se sale de la pantalla.
