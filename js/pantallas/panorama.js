// © 2026 KoreStock Ledger — un proyecto de Kitsótaro · Código disponible, todos los derechos reservados (ver LICENSE).
// ============================================================
// PANTALLA PANORAMA (T16, modo Pro) — V3 §24.3, D40:
//   - UN solo período y UN filtro de producto para todas las tarjetas,
//     abajo como en el Dashboard («Excluir» funciona igual).
//   - Tarjetas con un número grande y el detalle desplegable:
//     ROI global y rotación · Punto de equilibrio · Proyección de
//     agotamiento · Costo promedio (CPP) por producto · Combustible.
//   - Semáforos con texto; umbrales de ROI y agotamiento conservados
//     (hoja UMBRALES, claves ROI y AGOTAMIENTO); listas con «Cargar más».
//   - Las fórmulas se explican con su término exacto (D52, excepción).
//   - Equilibrio: el combustible NO suma a gastos fijos (§31 punto 7).
//
// Expone: (registra la pantalla 'panorama'), estadoPanorama.
// Depende de: shell.js, componentes.js, filtros.js, almacen.js, calculos.js,
//   operaciones-catalogo.js (operacionGuardarUmbral).
// ============================================================

const estadoPanorama = Object.assign(crearEstadoFiltros('MES'), { ventana: 30, abiertas: new Set(), buscarRoi: '', buscarCpp: '' });
const panUI = { el: null, filtros: null };

// Fórmulas completas en markdown (infobox). Los términos exactos se permiten aquí (D52).
const FORMULAS = {
  roi: '**Retorno sobre la inversión (ROI)**\n\n```formula\nROI = utilidad de las ventas ÷ inversión en entradas × 100\n```\n\n**Rotación** de cada producto:\n\n```formula\nRotación = unidades vendidas en el período ÷ stock actual\n```\n\n*Ejemplo:* invertiste $500 y ganaste $125 → 125 ÷ 500 × 100 = **25 %**.\n\nLa apertura de una base archivada no cuenta como compra.',
  equilibrio: '**Punto de equilibrio**: cuánto necesitas vender para cubrir tus gastos, sin ganar ni perder.\n\n```formula\nMargen de contribución = utilidad ÷ ventas\nPunto de equilibrio   = gastos fijos ÷ margen de contribución\n```\n\n*Ejemplo:* vendiste $1,000 y ganaste $250 (margen 25 %); con gastos fijos de $500 → 500 ÷ 0.25 = **$2,000**.\n\nNo incluye combustible.',
  proyeccion: '**Proyección de agotamiento**\n\n```formula\nRitmo diario    = unidades vendidas en los últimos N días (contando hoy) ÷ N\nDías restantes  = stock actual ÷ ritmo diario\n```\n\n*Ejemplo:* vendiste 60 en 30 días (2 por día) y te quedan 18 → **9 días**.',
  cpp: '**Costo promedio ponderado (CPP)**: cada compra pagada se mezcla con lo pagado que ya tenías.\n\n```formula\nCPP = (valor pagado en bodega + total pagado) ÷ (unidades pagadas en bodega + unidades compradas)\nAl vender: primero salen las bonificadas (costo $0); después, CPP × unidades pagadas\n```\n\n- Las unidades gratis van aparte y **siempre salen primero**: no cambian el costo promedio de lo pagado.\n- Vender **no cambia** el costo promedio.\n\n*Ejemplo:* 24 a $4.40 y 30 a $5.00 → $9.40 ÷ 54 = **$0.17407** por unidad.',
  combustible: '**Rendimiento de combustible**\n\n```formula\nKilómetros  = última lectura del período − lectura anterior\nRendimiento = kilómetros ÷ galones cargados después de esa lectura\n```\n\n*Ejemplo:* de 12,000 a 12,450 km con 15 galones → 450 ÷ 15 = **30 km/galón**.\n\nSi la primera carga del período es la primera del vehículo, sus galones no cuentan para el rendimiento (no hay lectura anterior para medir esos km), pero sí para lo gastado.'
};

registrarPantalla('panorama', {
  titulo: 'Panorama',
  montar(el) {
    panUI.el = el;
    el.innerHTML = html`<div class="columna" id="pan-cuerpo"></div><div id="pan-filtros"></div>`.texto;
    panUI.filtros = crearFiltrosAbajo({ contenedor: $('#pan-filtros', el), estado: estadoPanorama, usar: ['periodo', 'producto', 'marca', 'categoria'], alCambiar: () => pintarPanorama() });
    delegar(el, 'click', accionesPanorama);
    el.addEventListener('toggle', (e) => {
      const d = e.target.closest('details[data-tarjeta]');
      if (!d) return;
      if (d.open) {
        // Solo una tarjeta abierta a la vez: abrir una cierra la otra (Kitso, 2026-10-23).
        $$('details[data-tarjeta][open]', el).forEach(o => { if (o !== d) o.open = false; });
        estadoPanorama.abiertas.add(d.dataset.tarjeta);
      } else estadoPanorama.abiertas.delete(d.dataset.tarjeta);
    }, true);
    Almacen.suscribir(() => { if (Shell.actual === 'panorama') pintarPanorama(); });
  },
  mostrar() { panUI.filtros.pintar(); pintarPanorama(); }
});

// Meta de ROI por defecto: ≤10 % crítico, ≤20 % bajo, más de 20 % saludable
// (margen habitual de una distribuidora pequeña); «Restablecer» vuelve a esto.
const ROI_PREDETERMINADO = { min: 10, max: 20 };
function umbralRoi() { return Almacen.umbral('ROI') || ROI_PREDETERMINADO; }
function umbralAgotamiento() { return Almacen.umbral('AGOTAMIENTO') || { min: 7, max: 20 }; }

function tarjetaPanorama(clave, titulo, iconoNombre, valor, sub, cuerpo) {
  return html`<details class="tarjeta" data-tarjeta="${clave}" ${estadoPanorama.abiertas.has(clave) ? 'open' : ''}>
    <summary><span class="crece"><span class="titulo-panorama">${seguro(icono(iconoNombre, 'icono-sm'))}<span>${titulo}</span>
        <button type="button" class="boton-info" data-accion="formula" data-clave="${clave}" aria-label="Cómo se calcula">${seguro(icono('info', 'icono-sm'))}</button></span>
      <span class="cifra-grande">${valor}</span><span class="t-pequeno t-secundario">${sub}</span></span>
      ${seguro(icono('chevron-abajo', 'icono-sm icono-giro'))}</summary>
    <div class="columna">${cuerpo}</div></details>`;
}

// Menos de un día de stock se dice «Hoy» (en rojo), no «0 días».
function textoDiasRestantes(dias) {
  const d = Math.floor(dias);
  return d < 1 ? seguro('<span class="t-peligro">Hoy</span>') : `${d} ${pluralizar(d, 'día')}`;
}

function pintarPanorama() {
  const est = estadoPanorama;
  const filtro = predicadoFiltros(est);
  const hojas = PeriodosLargos.hojasPara(est.inicio);
  incluirHistoricosUI(est.inicio, pintarPanorama);
  const movs = hojas.LOG_TRANS;
  const productos = Almacen.productosActivos().filter(p => !filtro || filtro({ idProducto: p.idProducto }));
  // ROI: también los obsoletos que se movieron en el período; el ROI global ya los
  // cuenta y sin ellos la lista no sumaba el total (Kitso, 2026-10-24).
  const productosRoi = Almacen.productosVisibles().filter(p => !filtro || filtro({ idProducto: p.idProducto }));
  const ur = umbralRoi(), ua = umbralAgotamiento();

  // ROI y rotación
  const roi = calcularROI(movs, est.inicio, est.fin, filtro);
  const claseRoi = (v) => v <= ur.min ? ['critico', 'advertencia', 'Crítico'] : v <= ur.max ? ['bajo', 'info', 'Bajo la meta'] : ['bien', 'check-circulo', 'En la meta'];
  const roiFilas = productosRoi.map(p => {
    const d = roi.porProducto[p.idProducto] || { inversion: 0, ganancia: 0, unidadesVendidas: 0, unidadesCompradas: 0, roi: 0 };
    const stock = Almacen.stock(p.idProducto);
    return { p, d, rotacion: stock > 0 ? d.unidadesVendidas / stock : null };
  }).filter(x => (x.d.inversion || x.d.ganancia) && (!est.buscarRoi || coincidenPalabras(textoBuscableProducto(x.p), est.buscarRoi)))
    .sort((a, b) => b.d.roi - a.d.roi);
  const [cGlobal, iGlobal, tGlobal] = claseRoi(roi.roiGlobal);
  const roiMax = roiFilas.reduce((m, x) => Math.max(m, x.d.roi), 0);

  // Equilibrio
  const eq = calcularPuntoEquilibrio(movs, hojas.COSTOS_OPERATIVOS, est.inicio, est.fin, filtro);
  const progreso = eq.puntoEquilibrio ? Math.min(999, (eq.ventaTotal / eq.puntoEquilibrio) * 100) : 0;
  const falta = eq.puntoEquilibrio ? Math.max(0, restarDinero(eq.puntoEquilibrio, eq.ventaTotal)) : 0;

  // Proyección
  const estados = {}; productos.forEach(p => { estados[p.idProducto] = Almacen.estado(p.idProducto); });
  const proy = calcularProyeccion(movs, estados, est.ventana, obtenerFechaLocal(), filtro);
  const proyFilas = productos.map(p => ({ p, d: proy[p.idProducto] })).filter(x => x.d && x.d.diasRestantes !== null)
    .sort((a, b) => a.d.diasRestantes - b.d.diasRestantes);
  const claseProy = (dias) => dias <= ua.min ? ['critico', 'advertencia', 'Urgente'] : dias <= ua.max ? ['bajo', 'info', 'Pronto'] : ['bien', 'check-circulo', 'Cómodo'];
  const primero = proyFilas[0];

  // CPP
  const cppFilas = productos.filter(p => !est.buscarCpp || coincidenPalabras(textoBuscableProducto(p), est.buscarCpp))
    .map(p => ({ p, e: Almacen.estado(p.idProducto) })).sort((a, b) => nombreProducto(a.p).localeCompare(nombreProducto(b.p), 'es'));
  const valorCpp = sumarDinero(productos.map(p => Almacen.estado(p.idProducto).fondo));

  // Combustible
  const cargas = hojas.COSTOS_COMBUSTIBLE;
  const comb = calcularResumenCombustible(cargas, est.inicio, est.fin);
  const vehiculos = Almacen.vehiculosActivos();
  const gastoComb = sumarDinero(Object.values(comb).map(x => x.gastado));
  const galones = Object.values(comb).reduce((s, x) => s + x.galones, 0);

  $('#pan-cuerpo', panUI.el).innerHTML = html`
    ${notaHistoricosHTML(est.inicio)}
    <div class="rejilla-panorama">
    ${tarjetaPanorama('roi', 'Retorno (ROI)', 'tendencia', `${roi.roiGlobal.toFixed(1)}%`,
      html`<span class="semaforo ${cGlobal}">${seguro(icono(iGlobal))}${tGlobal}</span> · invertiste ${formatearDinero(roi.inversionGlobal)} y ganaste ${formatearDinero(roi.gananciaGlobal)}`,
      html`<div class="fila envolver t-pequeno">Meta: crítico ≤ <input class="umbral" data-umbral="ROI-min" value="${ur.min}" aria-label="ROI crítico">% · bajo ≤ <input class="umbral" data-umbral="ROI-max" value="${ur.max}" aria-label="ROI bajo">%
          ${ur.min !== ROI_PREDETERMINADO.min || ur.max !== ROI_PREDETERMINADO.max ? html`<button type="button" class="boton boton-texto boton-sm" data-accion="roi-predeterminado">${seguro(icono('deshacer', 'icono-sm'))}Restablecer ${ROI_PREDETERMINADO.min} / ${ROI_PREDETERMINADO.max}</button>` : ''}</div>
        <div class="control">${seguro(icono('buscar', 'icono-sm'))}<input type="search" data-buscar="roi" placeholder="Buscar producto" value="${est.buscarRoi}"></div>
        <div data-lista="roi"></div>`)}
    ${tarjetaPanorama('equilibrio', 'Punto de equilibrio', 'panorama', eq.puntoEquilibrio === null ? 'Sin margen' : formatearDinero(eq.puntoEquilibrio),
      eq.puntoEquilibrio === null ? 'No hubo ventas con ganancia en el período.' : (falta > 0 ? `Te faltan ${formatearDinero(falta)} en ventas para cubrir tus gastos` : 'Ya cubriste tus gastos del período'),
      html`<div class="datos-equilibrio">
          <div class="dato-equilibrio">${seguro(icono('recibo', 'icono-sm'))}<span class="etiqueta-eq">Gastos fijos</span><strong class="cifra">${formatearDinero(eq.gastosFijos)}</strong></div>
          <div class="dato-equilibrio">${seguro(icono('tendencia', 'icono-sm'))}<span class="etiqueta-eq">Margen de contribución</span><strong class="cifra">${eq.margenContribucion.toFixed(1)}%</strong></div>
          <div class="dato-equilibrio">${seguro(icono('carrito', 'icono-sm'))}<span class="etiqueta-eq">Vendido</span><strong class="cifra">${formatearDinero(eq.ventaTotal)}</strong></div>
        </div>
        <div class="avance-equilibrio">
          <div class="fila-separada t-pequeno"><span>${seguro(icono(progreso >= 100 ? 'check-circulo' : 'panorama', 'icono-sm'))}${progreso >= 100 ? 'Cubriste tus gastos' : progreso >= 50 ? 'Vas a mitad de camino' : 'Aún lejos del equilibrio'}</span><strong class="cifra">${progreso.toFixed(0)}%</strong></div>
          <div class="mini-barra" style="width:100%;height:10px"><span class="${progreso >= 100 ? 'fondo-bien' : progreso >= 50 ? 'fondo-bajo' : 'fondo-critico'}" style="width:${Math.min(100, progreso).toFixed(0)}%"></span></div>
          ${eq.puntoEquilibrio !== null ? html`<div class="fila-separada t-mini t-secundario"><span>${falta > 0 ? `Faltan ${formatearDinero(falta)}` : `Sobran ${formatearDinero(restarDinero(eq.ventaTotal, eq.puntoEquilibrio))}`}</span><span>Meta ${formatearDinero(eq.puntoEquilibrio)}</span></div>` : ''}
        </div>
        <p class="t-mini t-tenue nota-icono">${seguro(icono('combustible', 'icono-sm'))}No incluye combustible: sus cargas se ven en su propia tarjeta.</p>`)}
    ${tarjetaPanorama('proyeccion', 'Agotamiento', 'reloj', primero ? textoDiasRestantes(primero.d.diasRestantes) : 'Sin ventas',
      primero ? html`Lo primero en acabarse: ${nombreProducto(primero.p, { conVariante: false })}` : `Sin ventas en los últimos ${est.ventana} días`,
      html`<div class="fila envolver t-pequeno">Ritmo de los últimos <input class="umbral" data-ventana value="${est.ventana}" aria-label="Días de la ventana"> días · urgente ≤ <input class="umbral" data-umbral="AGOTAMIENTO-min" value="${ua.min}" aria-label="Días urgente"> · pronto ≤ <input class="umbral" data-umbral="AGOTAMIENTO-max" value="${ua.max}" aria-label="Días pronto"></div>
        <div data-lista="proyeccion"></div>`)}
    ${tarjetaPanorama('cpp', 'Costo promedio', 'billete', formatearDinero(valorCpp), 'Valor del inventario a costo promedio',
      html`<div class="control">${seguro(icono('buscar', 'icono-sm'))}<input type="search" data-buscar="cpp" placeholder="Buscar producto" value="${est.buscarCpp}"></div>
      <label class="casilla t-pequeno"><input type="checkbox" data-accion="todos-decimales" ${Shell.todosLosDecimales() ? 'checked' : ''}> Mostrar todos los decimales</label><div data-lista="cpp"></div>`)}
    ${vehiculos.length ? tarjetaPanorama('combustible', 'Combustible', 'combustible', formatearDinero(gastoComb), `${galones.toFixed(2)} galones en el período`,
      html`<div class="lista">${vehiculos.map(v => {
        const d = comb[v.placa] || { galones: 0, gastado: 0, km: null, rendimiento: null, cargas: 0 };
        const sin = diasSinCarga(cargas, v.placa);
        return html`<div class="fila-lista"><div class="crece"><div class="titulo">${v.marca} ${v.modelo} (${v.placa})</div>
          <div class="sub">${d.km === null ? 'Sin datos de kilómetros' : `${formatearNumero(d.km)} km`}${d.rendimiento ? ` · ${d.rendimiento.toFixed(1)} km/galón` : ''}${d.galones ? ` · ${formatearDinero(dividirDinero(d.gastado, d.galones))}/galón` : ''}</div>
          ${sin !== null && sin >= 15 ? html`<span class="semaforo bajo">${seguro(icono('advertencia'))}Sin cargar hace ${sin} días</span>` : ''}</div>
          <div class="lado"><div class="monto">${formatearDinero(d.gastado)}</div><div class="sub">${d.galones.toFixed(2)} gal</div></div></div>`;
      })}</div>`) : ''}
    </div>
  `.texto;

  const cuerpo = $('#pan-cuerpo', panUI.el);
  pintarPaginado({ contenedor: $('[data-lista="roi"]', cuerpo), items: roiFilas, tope: 20,
    vacio: html`<p class="t-tenue t-pequeno">Sin compras ni ventas en el período.</p>`,
    pintarItem: (x) => { const [c, i, t] = claseRoi(x.d.roi); return html`<div class="fila-roi">
      <div class="fila-separada"><span class="titulo t-desliza">${nombreProducto(x.p)}${x.p.estado === ESTADOS.OBSOLETO ? html` <span class="insignia">Obsoleto</span>` : ''}</span><strong class="cifra semaforo ${c}" title="${t}">${seguro(icono(i))}${x.d.roi.toFixed(1)} %</strong></div>
      <div class="mini-barra"><span class="fondo-${c}" style="width:${Math.max(2, Math.min(100, roiMax > 0 ? x.d.roi / roiMax * 100 : 0)).toFixed(0)}%"></span></div>
      <div class="sub">Invertiste ${formatearDinero(x.d.inversion)} · ganaste ${formatearDinero(x.d.ganancia)}</div>
      <div class="sub">${x.rotacion === null ? 'Sin stock para comparar' : `Vendió ${formatearNumero(x.d.unidadesVendidas)} · quedan ${formatearNumero(Almacen.stock(x.p.idProducto))} · rotación ${x.rotacion.toFixed(1)}×`}</div>
    </div>`; } });
  pintarPaginado({ contenedor: $('[data-lista="proyeccion"]', cuerpo), items: proyFilas, tope: 20,
    vacio: html`<p class="t-tenue t-pequeno">Sin ventas en la ventana elegida.</p>`,
    pintarItem: (x) => { const [c, i, t] = claseProy(x.d.diasRestantes); return html`<div class="fila-lista"><div class="crece"><div class="titulo t-desliza">${nombreProducto(x.p)}</div>
      <div class="sub">${describirCantidad(x.p.idProducto, Almacen.stock(x.p.idProducto))} · vende ${x.d.ritmoDiario.toFixed(1)} al día</div><span class="semaforo ${c}">${seguro(icono(i))}${t}</span></div>
      <div class="lado"><div class="monto${Math.floor(x.d.diasRestantes) < 1 ? ' t-peligro' : ''}">${Math.floor(x.d.diasRestantes) < 1 ? 'Hoy' : `${Math.floor(x.d.diasRestantes)} d`}</div></div></div>`; } });
  pintarPaginado({ contenedor: $('[data-lista="cpp"]', cuerpo), items: cppFilas, tope: 20,
    vacio: html`<p class="t-tenue t-pequeno">Sin productos.</p>`,
    pintarItem: (x) => html`<div class="fila-lista"><div class="crece"><div class="titulo t-desliza">${nombreProducto(x.p)}</div>
      <div class="sub">${describirCantidad(x.p.idProducto, x.e.stock)} · en bodega ${formatearDinero(redondearCentavo(x.e.fondo))}</div></div>
      ${(() => { const eqp = Almacen.empaqueMayor(x.p.idProducto); return eqp
        ? html`<div class="lado"><div class="monto">${formatearDinero(multiplicarDinero(x.e.cpp, eqp.unidades))}<span class="sub"> /${String(eqp.nombre).toLowerCase()}</span></div><div class="sub">${formatearDinero(x.e.cpp, { detalle: true })} /${x.p.unidadBase}</div></div>`
        : html`<div class="lado"><div class="monto">${formatearDinero(x.e.cpp, { detalle: true })}</div><div class="sub">por ${x.p.unidadBase}</div></div>`; })()}</div>` });
  $$('[data-buscar]', cuerpo).forEach(i => i.addEventListener('change', () => {
    if (i.dataset.buscar === 'roi') est.buscarRoi = i.value; else est.buscarCpp = i.value;
    pintarPanorama();
  }));
  $$('input.umbral', cuerpo).forEach(i => { prepararCampoNumerico(i, { decimales: 1 }); i.addEventListener('change', () => cambiarUmbralPanorama(i)); });
  pintarIconos(cuerpo);
}

async function cambiarUmbralPanorama(input) {
  if (input.dataset.ventana !== undefined) {
    const v = Math.max(1, Math.round(parsearNumero(input.value)) || 30);
    estadoPanorama.ventana = v; pintarPanorama(); return;
  }
  const [clave, lado] = input.dataset.umbral.split('-');
  const actual = clave === 'ROI' ? umbralRoi() : umbralAgotamiento();
  const nuevo = Object.assign({}, actual, { [lado]: parsearNumero(input.value) });
  if (nuevo.max < nuevo.min) { avisar('El segundo valor debe ser mayor o igual que el primero.'); pintarPanorama(); return; }
  const r = await ejecutarOperacion(operacionGuardarUmbral(clave, nuevo.min, nuevo.max));
  if (r !== null) avisar('Umbral guardado.');
}

const accionesPanorama = {
  'roi-predeterminado': async () => {
    const r = await ejecutarOperacion(operacionGuardarUmbral('ROI', ROI_PREDETERMINADO.min, ROI_PREDETERMINADO.max));
    if (r !== null) avisar(`Meta de ROI restablecida: ${ROI_PREDETERMINADO.min} / ${ROI_PREDETERMINADO.max} %.`);
  },
  'formula': (b, e) => { e.preventDefault(); e.stopPropagation(); mostrarInfobox(b, 'Cómo se calcula', FORMULAS[b.dataset.clave]); }
};
