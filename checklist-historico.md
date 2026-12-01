# Checklist histórico (obsoleto)

Rondas anteriores que Kitso ya revisó y **funcionan**. Se conservan solo como registro; no hay nada que verificar aquí. La ronda vigente está en `checklist-korestock.md`.

## Ronda 1 — v3.0.29 (revisada: funciona) ✅ OBSOLETO

### Doble toque al guardar
- [x] Entrada de 1 producto: tocar Guardar varias veces deja un solo ticket.
- [x] Entrada de varios productos o con costo $0: popup de confirmación, un solo ticket.
- [x] Venta con «Cobrar» y con el popup de «vendes por debajo del costo».
- [x] Guardar con el teclado bajando.
- [x] Capa «Guardando…» inmediata, con texto que cambia si tarda.
- [x] Sin conexión: aviso claro, sin pantalla congelada.
- [x] Resumen y «Deshacer» después de guardar (enfriamiento de 1.2 s).
- [x] Otros botones que escriben (anular, editar en Stock, gastos, combustible, clientes).

### Títulos deslizables (Stock y Dashboard)
- [x] Una línea con degradado, arrastre, regreso suave a los 1.5 s.
- [x] Tarjeta expandida del Dashboard sin desbordarse y con «Anular» visible.
- [x] Modo oscuro, y gesto contra scroll vertical.

### Producto nuevo y Bodega
- [x] Banner azul con «digitar», «unidad mínima al vender» explicada, costo y precio con placeholder.
- [x] Bonificadas: texto «piezas sueltas, no cajas».
- [x] «Marcar obsoleto» en rojo llamativo.

### Que no se haya roto nada
- [x] Cifras iguales a producción, solo lectura sin conexión, PWA, modos Bodega/Tienda/Pro, «Actualizar base de datos».

### Extra de esa ronda
- [x] Dar de alta el origen del preview en Google Cloud (`origin_mismatch`) y la cuenta de prueba.
