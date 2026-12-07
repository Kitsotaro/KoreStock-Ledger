# Changelog — KoreStock Ledger

## v3.0.30 — 2026-12-07

Corrección crítica: el ajuste por conteo físico (Stock → Editar producto) no se grababa. **No se tocó ningún cálculo.**

- **Causa:** el candado anti doble toque de v3.0.29 seguía tomado 1,2 s tras guardar el producto, así que el ajuste, que corre justo después, caía en «Sigo con lo anterior, dame un momentito» y se descartaba sin grabar. Lo mismo ocurría al quitar un sabor.
- **Arreglo:** las operaciones encadenadas de un mismo flujo toman el candado una sola vez (`ejecutarOperaciones`).
- **Verificación:** un ajuste solo se da por registrado si su folio AJ- aparece al leer LOG_TRANS de vuelta. Si no, el aviso es «Hay un problema al registrar con Google», el stock local no cambia y se puede reintentar sin duplicar.
- Prueba nueva de regresión (98 pruebas correctas).

## v3.0.29 — 2026-12-01

Tanda de correcciones de interfaz y de protección contra doble toque. **No se tocó ningún cálculo** (dinero, costos, stock, márgenes): las 97 pruebas de cálculo siguen pasando igual.

### Guardar sin duplicados
- Entrada, venta y el resto de las escrituras (anular, editar en Stock, gastos, combustible, clientes, presentaciones): al tocar «Guardar» o «Cobrar» aparece al instante una pantalla de «Guardando…» que bloquea todo, con un texto que cuenta qué pasa y que cambia si tarda más de 4 segundos.
- Candado desde el primer toque, con un enfriamiento de 1.2 s: un segundo toque (por ejemplo al bajar el teclado) ya no duplica el ticket. Si algo falla, se ofrece reintentar sin perder nada; sin conexión, aviso claro y sin pantalla congelada.

### Venta y Entrada en lote
- Con la lista armada y otro producto a medias, el botón verde pasa a «Agregar al ticket» (en Entrada, «Agregar a la factura»), con «Cancelar este producto» debajo. «Cobrar» / «Guardar entrada» vuelve cuando no hay producto a medias y toma solo lo que está en la lista. La venta rápida de un solo producto sigue igual.

### Campos
- El cero se muestra como placeholder gris en todos los campos: al tocarlo no hay nada que borrar, si se escribe algo y se vuelve a tocar no se limpia, y al borrar todo vuelve el cero. Un campo vacío se lee como 0, igual que antes.
- Producto nuevo: el aviso azul invita a digitar los datos dentro de cada recuadro; «¿Cuál es la unidad mínima al vender?» explica que va la pieza suelta (huevo, lata, botella) y no la caja; costo y precio salen vacíos con placeholder en vez de «0.00».
- Bonificadas: el texto aclara que van piezas sueltas, no cajas.

### Textos largos
- Nuevo título deslizable (`js/ui/titulo-deslizable.js`): una sola línea que se arrastra con el dedo para leer todo, con degradado donde hay más texto y regreso suave al inicio a los 1.5 s. Inspirado en el componente de títulos de Zeghi.
- Aplicado en Stock, Dashboard (incluida la línea de datos de cada movimiento), selector de producto, tickets de Venta y Entrada, Gastos, Combustible, Clientes y Panorama.
- Dashboard: la tarjeta expandida ya no se ensancha ni esconde botones como «Anular» con conceptos muy largos.

### Bodega
- «Marcar obsoleto» en rojo llamativo; «Reactivar» en naranja.
- «Quitar empaque» se explica mejor: el botón dice «Quitar solo el empaque», y el aviso aclara que el producto no se borra y que, para que deje de aparecer, lo indicado es «Marcar obsoleto».

### Pendiente (no incluido a propósito)
- Bonificaciones en cajas o unidades, precio por caja al cambiar precio, huevos en cartones de 30 e identificador único por ticket: tocan cálculos o el guardado y esperan auditoría y confirmación. Quedaron en `ideas.md`.
- Documentos de revisión: `checklist-korestock.md` (ronda vigente) y `checklist-historico.md`.

## v3.0.28 — 2026-11-04

- «Actualizar base de datos»: ahora pide confirmación con un mensaje claro (Aceptar / Cancelar), muestra una notificación con animación mientras trabaja y otra al terminar (o si algo falla). La nube de la barra superior también gira mientras se actualiza.
- Antes de reemplazar la copia local, crea en tu carpeta KoreStock de Drive un respaldo previo del archivo más actual. Solo crea una copia nueva: el archivo original no se modifica y no se borra nada. Si el respaldo falla, no se actualiza.
- Los respaldos previos no cuentan como el respaldo diario ni los descarta la rotación automática.

## v3.0.27 — 2026-11-04

- Dashboard: la tarjeta «Hoy» ya no se sale de sus márgenes; la ganancia queda alineada a la derecha, también con cifras largas, y el botón «Stock» deja de cortarse.
- Panel lateral: nueva opción «Actualizar base de datos» (debajo de «Último respaldo»). Relee todo desde Drive, reemplaza la copia guardada en el dispositivo y recalcula. Es solo lectura: no modifica tu archivo en Drive, y si algo falla conserva la copia anterior.

## v3.0 — 2026-10-24

Versión nueva, reconstruida desde cero.
- Tickets con varios productos, unidades y mayoreo, bonificaciones que salen primero, sabores y clientes.
- Stock con valor neto y real, total por mayoreo y por unidad, gráfico por niveles y ajuste por conteo físico.
- Dashboard con buscador que suma lo filtrado, anular y revertir, resumen y unidades del período.
- Panorama con ROI, punto de equilibrio, agotamiento, costo promedio y combustible.
- Respaldos diarios, copia en Excel, archivo histórico y consulta sin conexión.
- Asistente para actualizar los datos de la versión 2 (queda intacta) con verificación completa.
- La versión 2 sigue un tiempo en `/v2/`.

## v2.3 — 2026-09-26

### 🔐 Login y sesión
- Nuevo botón "🚪 Cerrar sesión" (agrupado junto al de tema en una sola cinta) — permite salir y elegir otra cuenta de Google sin perder el autologin normal al recargar.
- El botón "Iniciar Sesión" ahora abre el selector de cuentas de Google (antes reutilizaba en silencio la última cuenta usada).
- Verificación de acceso más rápida en recargas seguidas: un acceso ya verificado se recuerda por 5 minutos antes de volver a consultar la lista blanca — evita la espera de 15+ segundos del Apps Script en cada recarga de la página.
- Mensaje de estado más claro mientras se verifica el acceso.

### 🎨 Diseño
- Tema y Cerrar Sesión ahora comparten una sola "cinta" de acciones en el nav, en vez de dos botones sueltos.
- Campos de fecha más compactos en toda la app.

### ➕ Registrar
- La Cantidad Bonificada ya no depende de ingresar Cantidad — se puede registrar una bonificación sola, sin cajas/unidades compradas.
- Cambiar el precio de un producto ya existente al reabastecerlo resalta ahora la caja de Tarifas en naranja y pide confirmación explícita antes de guardar (actualiza el precio base del producto para todas las operaciones futuras).

### 📊 Dashboard
- Las Entradas con bonificación muestran una etiqueta "+Bonif." junto al monto.

### 📦 Stock
- La Presentación (Botella, Lata, Caja, etc.) se movió al título del producto, justo después de Contenido/Volumen.

## v2.2 — 2026-09-23

### 🔐 Login y verificación de acceso
- Corregido: una falla temporal de red al consultar la lista de correos autorizados se mostraba como "Sin autorización" en vez de distinguirse de un problema de conexión — ahora reintenta una vez antes de avisar, y el mensaje indica si es un problema de conexión o si de verdad no está autorizado.
- El ícono de tema (☀️/🌙) ahora se sincroniza también en el botón del nuevo login (antes solo se actualizaba el del nav de la app).

### 🎨 Landing / pantalla de inicio de sesión
- Rediseño completo de la pantalla de login: encabezado fijo, carrusel semi-automático de funciones (autoavance, swipe y puntos), sección de cómo se usa Google Drive, y FAQ tipo acordeón.
- Ícono del manifest actualizado a `./assets/logo.png`.

### 📄 Legal
- `TERMS.md`: tono unificado a "tú"; agregada cláusula sobre cuentas de Google compartidas.
- `PRIVACY.md`: nombre del archivo de datos (`StockCentral_DB`) explicitado en las secciones de almacenamiento y borrado.

## v2.1 — 2026-09-21

### 🔐 Login y permisos de Google
- Permisos reducidos a solo lo necesario (`drive.file`): antes la app también pedía acceso completo a TODAS las hojas de cálculo de la cuenta, sin necesitarlo. Menos permisos, menos advertencias raras de Google.
- Selector de archivo de Google agregado para cuando la app no encuentra la base de datos sola (por ejemplo, la primera vez con el permiso reducido) — deja elegir el archivo correcto y revisa que tenga las hojas necesarias antes de aceptarlo.
- Control de acceso por lista de correos autorizados.
- Agregado LICENSE (todos los derechos reservados) y PRIVACY.md.
- Términos de Servicio y Política de Privacidad ahora se ven con formato dentro de la app (antes abrían el archivo en texto plano, sin estilo).

### 💵 Costos Operativos
- Pestaña nueva completa: Costos Fijos (Mantenimiento, Alquiler, Seguro, Luz, Agua, Viáticos, categorías libres) y Combustible (vehículos, carga por odómetro/galones/monto, rendimiento km/galón calculado solo).
- El Historial ahora se filtra por período (mismo selector que Panorama) en vez de mostrar todo sin límite — aplica tanto a Costos Fijos como a Combustible, cada uno con su propio filtro independiente.

### 📈 Panorama
- Punto de Equilibrio agregado.
- Presets Quincenal y Semanal en los selectores de período.
- Arreglado: en celular, los números grandes de ROI/Equilibrio/Combustible se salían de su tarjeta y se veían cortados.

### 📦 Stock
- Separado "Valor Total de Bodega" de "Valor Invertido" (con y sin bonificaciones).
- Arreglado: en celular, la tarjeta "Total en Bodega" quedaba más alta que "Valor Total" y se veían desalineadas.

### 🎨 Diseño
- Nav, estado de conexión y botón de tema agrupados en una sola barra fija al fondo (antes arriba) — más cómodo para usar con el pulgar en celular.
- Infobox (ⓘ) agregado a cada campo del formulario de Entrada (Producto/Línea, Empaque, Presentación, Contenido/Vol., Variante, Cant. Bonificada) explicando qué va en cada uno.

### 🐛 Datos
- Arreglado bug de decimales: con la hoja de Sheets en español, los números con coma ("8,5") se truncaban en toda la app.
- Arreglado bug de fechas relacionado con el fix anterior.

## v2.0

### 🏗️ Arquitectura
- `app.js` monolítico dividido en 11 módulos: `core.js`, `sku.js`, `tema.js`, `registro.js`, `stock.js`, `dashboard.js`, `graficos.js`, `ventas.js`, `analitica.js`, `costos.js`, `combustible.js`.
- `style.css` dividido en `base.css` + `tema-claro.css` + `tema-oscuro.css` — antes el tema oscuro estaba fijo/hardcodeado.
- `sw.js` reescrito: estrategia red-primero-caché-como-respaldo (antes cache-first, solo 2 archivos cacheados) — ya no depende de recordar subir un número de versión para ver cambios reflejados.

### 🐛 Corrección de datos críticos
- **Bug de coma decimal**: el Google Sheet, en configuración regional española, devolvía números con coma ("8,5"); `parseFloat()` los truncaba en toda la app (Bodega, Dashboard, CPP, ROI, Combustible). Corregido centralizando toda lectura en `leerRango()` (pide valores sin formatear) + `parsearNumero()` (interpreta coma o punto).
- **Bug de fechas** (efecto secundario del fix anterior): Sheets entrega las fechas como número de serie al pedir valores sin formatear, rompiendo los filtros de fecha. Corregido con `normalizarFechaCelda()` / `leerRangoConFechas()`, aplicado a `LOG_TRANS`, `COSTOS_OPERATIVOS`, `COSTOS_COMBUSTIBLE` y `CATALOGO`.
- Ambos confirmados matemáticamente contra un Excel de prueba y contra el Sheet real (antes/después).
- **Seguridad XSS**: `escaparHTML()` aplicado a todo texto libre de catálogo/historial (marca, línea, descripción, categoría, etc.) antes de insertarse en el DOM.
- Eliminada la columna `CANT_EMPAQUE` (obsoleta) de `LOG_TRANS`.

### 📦 Stock & Catálogo
- Semáforo de stock con umbrales configurables por tipo de empaque (antes fijo para todos).
- Valorización de Bodega (CPP × stock) por producto.
- Tarjetas "Valor Total" y "Valor Invertido en Bodega" fusionadas en una sola con toggle (antes 2 tarjetas separadas) — números agrandados por ser los datos más consultados.
- Modal de edición de catálogo, con confirmación explícita al cambiar datos sensibles (Marca/Producto/Presentación/Volumen/Variante/Tipo de Empaque) porque regeneran el SKU.

### 📊 Dashboard
- Filtro por rango de fechas (antes solo un día a la vez).
- Buscador (omnibox oculto, activado con botón).
- Tooltip de detalle por movimiento.
- Anulación de movimientos — ledger de auditoría: nunca se borra una fila, solo se marca `ANULADA`.

### 📈 Panorama (pestaña nueva — llamada "Analítica" durante el desarrollo)
- **Costo Promedio Ponderado (CPP)** por SKU, recalculado automáticamente con cada compra.
- **ROI del Negocio** + **ROI y Rotación por Producto**, con selector de período (Semana / Quincena / Mes / Trimestre / Semestre / Año / Personalizado).
- **Proyección de Agotamiento** — días estimados de stock restante según ritmo de venta reciente.
- **Resumen de Combustible** — rendimiento (km/galón) por vehículo.
- **Punto de Equilibrio** — Gastos Fijos del período ÷ Margen de Contribución (%), con comparación contra ventas reales y semáforo de avance.
- Los 3 selectores de período (ROI, Combustible, Equilibrio) comparten una sola lista fuente de presets (`PRESETS_PERIODO`) en vez de opciones repetidas en el HTML.

### 💵 Costos Operativos (pestaña nueva)
- Registro de costos fijos (Mantenimiento vehicular, Alquiler, Seguro, Luz, Agua, Viáticos...) — Categoría es texto libre con autocompletado, no una lista cerrada: se puede escribir una categoría nueva en cualquier momento.
- El botón Guardar cambia a naranja mientras la categoría escrita sea nueva (mismo lenguaje visual que "esto vas a crear/es delicado" del resto de la app).
- Sub-pestaña Combustible: carga por vehículo, odómetro, precio por galón, teórico vs. real.
- Misma filosofía append-only que `LOG_TRANS`: nunca se borra un costo, solo se anula.

### 🎨 Diseño / UI-UX
- Tema Claro añadido (antes solo existía el oscuro).
- Formulario de Entrada reordenado: Buscador + Cantidad, Marca + Producto, Tipo de Empaque + Presentación + Contenido, Variante + Cantidad Bonificada.
- Tab (⇥) corregido en Venta: los campos de solo lectura ya no interceptan la tabulación.
- Nav con scroll horizontal + flechas funcionales: clicleables, desaparecen por completo al llegar a cada extremo (antes eran solo decorativas y la derecha nunca desaparecía del todo).
- Botón de tema reubicado: de un botón de texto en su propia fila, a un ícono fijo al final de la cinta de pestañas.
- Contraste corregido en botones verdes activos (texto blanco + verde más intenso, en vez de texto oscuro casi ilegible).
- Autocompletado propio (reemplaza `<datalist>`, no estilizable) para Marca, Producto, Presentación, Variante, Tipo de Empaque, Categoría de Costo.
- SKU inteligente autogenerado a partir de Marca + Producto + correlativo.
- Corrección de un texto con escape roto (`\u00f3` literal en vez de "ó") en un tooltip.

### 🔒 Robustez
- Bloqueo de doble-envío en formularios (Entrada, Venta, Costos).
- Confirmación explícita antes de anular movimientos de días anteriores al actual (pueden afectar reportes ya revisados).
