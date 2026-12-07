// © 2026 KoreStock Ledger — un proyecto de Kitsótaro · Código disponible, todos los derechos reservados (ver LICENSE).
// Tickets, entradas con unidades, anulaciones, cola de escritura y sesión (T09).

grupo('Tickets, entradas y anulaciones');

async function abrirBasePruebaV3(fusionar) {
  DriveDemo.persistir = false; DriveDemo.reiniciar(); Hoja.usar(MotorDemo); Sesion.modoDemo = true; Sesion.correo = 'demo@korestock.local';
  await CacheLocal.borrarTodo();
  const id = cargarBasePruebaEnDemo(leerArchivoBinario(RUTA_BASE_PRUEBA));
  let fusiones = [];
  if (fusionar) fusiones = proponerFusiones(await leerBaseV2(id)).map(x => Object.assign(x, { aceptada: true }));
  const r = await migrarBaseV2(id, fusiones);
  await abrirBase(r.idNuevo);
  return r.idNuevo;
}
const productoPor = (linea, extra) => Almacen.productosActivos().find(p => p.linea === linea && (!extra || extra(p)));

prueba('criterio §12.3: ticket de 3 productos, anular el segundo y luego el ticket completo', async () => {
  if (!hayBasePrueba()) return;
  await abrirBasePruebaV3(false);
  const a = productoPor('Pepsi', p => p.volumen === '600 ml'), b = productoPor('Pilsener', p => p.presentacion === 'Botella' && p.volumen === '355 ml'), c = productoPor('Churritos');
  const stock = [a, b, c].map(p => Almacen.stock(p.idProducto));
  const ventasAntes = calcularResumenPeriodo(Almacen.movimientos, '2026-10-21', '2026-10-21').ventas;
  const prep = prepararVenta({ fecha: '2026-10-21', lineas: [
    { idProducto: a.idProducto, cantidad: 2, totalCobrado: dinero('1.90') },
    { idProducto: b.idProducto, cantidad: 3, totalCobrado: dinero('2.70') },
    { idProducto: c.idProducto, cantidad: 1, totalCobrado: dinero('0.40') }] });
  await ColaEscritura.ejecutar(operacionGuardarTicket(prep));
  igual(formatearDinero(prep.resumen.total), '$5.00');
  igual(Almacen.movimientosDeTicket(prep.idTicket).length, 3, 'una fila por producto, mismo ticket');
  igual(Almacen.stock(b.idProducto), stock[1] - 3);
  await ColaEscritura.ejecutar(operacionAnular([prep.filas[1].folio]));
  igual(Almacen.stock(b.idProducto), stock[1], 'anular la línea devuelve el stock');
  igual(formatearDinero(calcularResumenPeriodo(Almacen.movimientos, '2026-10-21', '2026-10-21').ventas - ventasAntes), '$2.30');
  await ColaEscritura.ejecutar(operacionAnular(prep.filas.map(f => f.folio), { tipo: 'ANULACION_TICKET', alcance: prep.idTicket }));
  igual(Almacen.stock(a.idProducto), stock[0]); igual(Almacen.stock(c.idProducto), stock[2]);
  igual(Almacen.hojas.LOG_ACCIONES[Almacen.hojas.LOG_ACCIONES.length - 1].tipo, 'ANULACION_TICKET');
  await abrirBase(Almacen.baseId);
  igual(Almacen.stock(b.idProducto), stock[1], 'al releer de Drive, igual');
});

prueba('no deja vender más de lo que hay', async () => {
  if (!hayBasePrueba()) return;
  await abrirBasePruebaV3(false);
  const p = productoPor('Pepsi Black');
  await lanza(() => prepararVenta({ lineas: [{ idProducto: p.idProducto, cantidad: Almacen.stock(p.idProducto) + 1, totalCobrado: dinero(1) }] }));
});

prueba('entrada «3 cajas de 6 cartones de 30 huevos» suma 540 y recuerda la equivalencia', async () => {
  if (!hayBasePrueba()) return;
  await abrirBasePruebaV3(true);
  const huevo = productoPor('Huevo Grande');
  const antes = Almacen.stock(huevo.idProducto);
  const prep = prepararEntrada({ lineas: [{ producto: huevo.idProducto, cantEmpaques: 3, nombreEmpaque: 'caja', unidPorEmpaque: 180,
    niveles: [{ nombre: 'caja', unidades: 6, nivelInferior: 'cartón' }, { nombre: 'cartón', unidades: 30, nivelInferior: 'huevo' }],
    totalPagado: dinero('90.00') }] });
  await ColaEscritura.ejecutar(operacionGuardarTicket(prep));
  igual(Almacen.stock(huevo.idProducto), antes + 540);
  igual(formatearDinero(Almacen.producto(huevo.idProducto).costo, { decimales: 5 }), '$0.16667', 'costo por huevo');
  verdadero(Almacen.equivalenciasDe(huevo.idProducto).some(e => e.nombre === 'caja' && e.unidades === 6), 'caja = 6 cartones');
  verdadero(describirCantidad(huevo.idProducto, 41).includes('≈ 1 cartón'), describirCantidad(huevo.idProducto, 41));
});

prueba('«caja sobre caja»: 2 fardos de 4 cajas de 12 paquetes suma 96, se recuerda y se puede anular', async () => {
  if (!hayBasePrueba()) return;
  await abrirBasePruebaV3(false);
  const niveles = [{ nombre: 'fardo', unidades: 4, nivelInferior: 'caja' }, { nombre: 'caja', unidades: 12, nivelInferior: 'paquete' }];
  const nuevo = { marca: 'Prueba', linea: 'Galleta', presentacion: 'Paquete', volumen: '40 g', unidadBase: 'paquete', tipoEmpaque: 'Fardo' };
  const prep1 = prepararEntrada({ lineas: [{ nuevo, cantEmpaques: 2, nombreEmpaque: 'fardo', unidPorEmpaque: 48, niveles, totalPagado: dinero('96.00') }] });
  await ColaEscritura.ejecutar(operacionGuardarTicket(prep1));
  const g = Almacen.productos.find(p => p.marca === 'Prueba');
  igual(Almacen.stock(g.idProducto), 96, '2 fardos × 4 cajas × 12 paquetes');
  igual(formatearDinero(g.costo, { decimales: 5 }), '$1.00000', 'costo por paquete');
  const eqs = Almacen.equivalenciasDe(g.idProducto);
  verdadero(eqs.some(e => e.nombre === 'fardo' && e.unidades === 4 && e.nivelInferior === 'caja'), 'fardo = 4 cajas');
  verdadero(eqs.some(e => e.nombre === 'caja' && e.unidades === 12 && e.nivelInferior === 'paquete'), 'caja = 12 paquetes');
  igual(describirCantidad(g.idProducto, 96), '96 paquetes ≈ 8 cajas', 'Stock muestra el empaque directo (caja), no el fardo');
  // Segunda compra con el mismo anidado, a otro costo: el stock suma y el costo promedio se mueve.
  const prep2 = prepararEntrada({ lineas: [{ producto: g.idProducto, cantEmpaques: 1, nombreEmpaque: 'fardo', unidPorEmpaque: 48, niveles, totalPagado: dinero('72.00') }] });
  await ColaEscritura.ejecutar(operacionGuardarTicket(prep2));
  igual(Almacen.stock(g.idProducto), 144, 'stock 96 + 48');
  igual(formatearDinero(Almacen.producto(g.idProducto).costo, { decimales: 5 }), '$1.50000', 'último costo por paquete');
  igual(Almacen.equivalenciasDe(g.idProducto).filter(e => e.nombre === 'fardo').length, 1, 'la equivalencia no se duplica');
  // Anular la segunda compra devuelve el stock; al releer de Drive sigue igual.
  await ColaEscritura.ejecutar(operacionAnular(prep2.filas.map(f => f.folio)));
  igual(Almacen.stock(g.idProducto), 96, 'anular devuelve 48');
  await abrirBase(Almacen.baseId);
  igual(Almacen.stock(Almacen.productos.find(p => p.marca === 'Prueba').idProducto), 96, 'al releer, igual');
});

prueba('producto nuevo: SKU único, marca «nuevo» y aviso si ya existe (§13, D54)', async () => {
  if (!hayBasePrueba()) return;
  await abrirBasePruebaV3(false);
  const prep = prepararEntrada({ lineas: [{ nuevo: { marca: 'Gatorade', linea: 'Gatorade', presentacion: 'Botella', volumen: '500 ml', unidadBase: 'botella', tipoEmpaque: 'Caja' },
    cantEmpaques: 2, unidPorEmpaque: 12, nombreEmpaque: 'caja', totalPagado: dinero('18.00'), nuevoPrecio: dinero('1.25') }] });
  await ColaEscritura.ejecutar(operacionGuardarTicket(prep));
  const g = Almacen.productos.find(p => p.marca === 'Gatorade');
  igual(Almacen.stock(g.idProducto), 24);
  igual(prep.filas[0].productoNuevo, 'SI');
  igual(Almacen.productos.filter(p => p.sku === g.sku).length, 1);
  igual(g.precio, dinero('1.25'));
  await lanza(() => prepararEntrada({ lineas: [{ nuevo: { marca: 'gatorade', linea: 'GATORADE', presentacion: 'botella', volumen: '500ml' }, cantEmpaques: 1, unidPorEmpaque: 1, totalPagado: 1 }] }));
});

prueba('el SKU ya no se repite tras obsoletar (§6)', () => {
  const catalogo = [{ idProducto: 1, marca: 'CBC', linea: 'Petit', presentacion: 'Tetra', volumen: '200 ml', sku: 'CBPE-001', estado: 'ACTIVO' },
    { idProducto: 2, marca: 'CBC', linea: 'Petit', presentacion: 'Lata', volumen: '355 ml', sku: 'CBPE-003', estado: 'OBSOLETO' }];
  igual(generarSKU({ marca: 'CBC', linea: 'Petit', presentacion: 'Botella', volumen: '1 L' }, catalogo), 'CBPE-004');
  igual(generarSKU({ marca: 'cbc', linea: 'petit', presentacion: 'tetra', volumen: '200ML' }, catalogo), 'CBPE-001');
});

prueba('precio sugerido por presentaciones: 5 aguas con «2 por 0.75» = 2 + 2 + 1', async () => {
  if (!hayBasePrueba()) return;
  await abrirBasePruebaV3(false);
  const agua = productoPor('Agua', p => p.volumen === '600 ml');
  await ColaEscritura.ejecutar(operacionGuardarPresentaciones(agua.idProducto, [{ etiqueta: '2 por 0.75', cantidad: 2, precio: dinero('0.75') }]));
  const s = sugerirPrecioTotal(agua.idProducto, 5);
  igual(formatearDinero(s.total), '$2.00');
  igual(s.desglose.length, 2);
});

prueba('cambiar el precio queda en el histórico con el actor', async () => {
  if (!hayBasePrueba()) return;
  await abrirBasePruebaV3(false);
  const huevo = productoPor('Huevo Grande', p => p.volumen === '30');
  const n = Almacen.hojas.LOG_HISTORICO_PRECIOS.length;
  await ColaEscritura.ejecutar(operacionCambiarPrecio(huevo.idProducto, dinero('4.99')));
  igual(Almacen.producto(huevo.idProducto).precio, dinero('4.99'));
  const h = Almacen.hojas.LOG_HISTORICO_PRECIOS[n];
  igual(h.usuario, 'demo@korestock.local'); igual(h.precioAnt, dinero('5.25'));
});

grupo('Cola de escritura');
prueba('si falla a medias, reintentar no duplica el historial', async () => {
  if (!hayBasePrueba()) return;
  await abrirBasePruebaV3(true);
  const huevo = productoPor('Huevo Grande');
  const prep = prepararEntrada({ lineas: [{ producto: huevo.idProducto, cantEmpaques: 1, unidPorEmpaque: 30, nombreEmpaque: 'cartón', totalPagado: dinero('5.10') }] });
  const op = operacionGuardarTicket(prep);
  const original = MotorDemo.actualizar;
  let fallar = true;
  MotorDemo.actualizar = async (...a) => { if (fallar) { fallar = false; throw new Error('cuota'); } return original.apply(MotorDemo, a); };
  const filasAntes = Almacen.movimientos.length;
  try { await ColaEscritura.ejecutar(op); } catch (e) { /* el primer intento falla en el catálogo */ }
  MotorDemo.actualizar = original;
  igual(Almacen.movimientos.length, filasAntes + 1, 'el historial ya quedó escrito');
  await ColaEscritura.ejecutar(op);
  igual(Almacen.movimientos.length, filasAntes + 1, 'no se duplicó');
  await abrirBase(Almacen.baseId);
  igual(Almacen.movimientos.length, filasAntes + 1);
});
prueba('sin conexión no escribe', async () => {
  Almacen.sinConexion = true;
  try { await lanza(() => ColaEscritura.ejecutar(crearOperacion('x', [{ nombre: 'a', fn: async () => {} }]))); }
  finally { Almacen.sinConexion = false; }
});

grupo('Sesión y verificador (D63, D68)');
prueba('respuesta que no es JSON = error del servidor, no «sin autorización»', async () => {
  const fetchOriginal = globalThis.fetch;
  try {
    globalThis.fetch = async () => ({ text: async () => '<html>Error de Google</html>' });
    Sesion.modoDemo = false;
    igual(await Sesion.verificarAcceso('a@b.com', 't'), 'error-servidor');
    globalThis.fetch = async () => ({ text: async () => '{"autorizado":false}' });
    igual(await Sesion.verificarAcceso('a@b.com', 't'), 'no-autorizado');
    globalThis.fetch = async (url) => { verdadero(url.includes('token=t')); return { text: async () => '{"autorizado":true}' }; };
    igual(await Sesion.verificarAcceso('a@b.com', 't'), 'autorizado');
  } finally { globalThis.fetch = fetchOriginal; Sesion.modoDemo = true; }
});

prueba('ajuste: solo se da por registrado si su folio aparece en LOG_TRANS al leer de vuelta', async () => {
  if (!hayBasePrueba()) return;
  await abrirBasePruebaV3(false);
  const p = productoPor('Churritos');
  const antes = Almacen.stock(p.idProducto);
  // Caso feliz: se graba, se lee de vuelta y el stock cambia.
  const prep = prepararAjuste(p.idProducto, antes + 2);
  await ColaEscritura.ejecutar(operacionGuardarTicket(prep));
  igual(Almacen.stock(p.idProducto), antes + 2, 'el ajuste cambia el stock');
  const filas = await Hoja.leer(Almacen.baseId, 'LOG_TRANS!A2:' + ultimaLetra('LOG_TRANS'));
  verdadero(filas.some(f => String(f[indiceColumna('LOG_TRANS', 'folio')]) === prep.filas[0].folio), 'el folio AJ- está en la hoja');
  // Google «acepta» pero no guarda: la operación falla y el stock local NO cambia.
  const motorAgregar = MotorDemo.agregar;
  MotorDemo.agregar = async () => ({ primeraFila: 9999, ultimaFila: 9999 });
  const prep2 = prepararAjuste(p.idProducto, antes + 5);
  let error = null;
  try { await ColaEscritura.ejecutar(operacionGuardarTicket(prep2)); } catch (e) { error = e; }
  MotorDemo.agregar = motorAgregar;
  verdadero(error && /problema al registrar con Google/.test(error.message), 'avisa el problema con Google');
  igual(Almacen.stock(p.idProducto), antes + 2, 'sin movimiento grabado, el stock no cambia');
});
