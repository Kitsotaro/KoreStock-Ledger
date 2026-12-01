// © 2026 KoreStock Ledger — un proyecto de Kitsótaro · Código disponible, todos los derechos reservados (ver LICENSE).
// ============================================================
// TITULO-DESLIZABLE.JS — títulos de UNA sola línea que se leen completos con el dedo.
//
// Idea tomada del componente ZScrollText de Zeghi (Kitso, 2026-11-19): el texto largo
// no rompe la tarjeta ni ocupa dos o tres filas. Se arrastra con el dedo para leer el
// resto; el borde donde hay más texto se difumina (así se nota que hay más), y al soltar
// espera un momento y regresa suavemente al inicio.
//
// Uso: poner la clase «t-desliza» a cualquier elemento con texto (css/base.css).
// Este archivo solo calcula los difuminados y el regreso; no toca datos ni cálculos.
// ============================================================

const ESPERA_REGRESO_TITULO_MS = 1500;
const temporizadoresTitulo = new WeakMap();
let titulosTocados = 0;
const observadorTamano = (typeof ResizeObserver !== 'undefined') ? new ResizeObserver((entradas) => entradas.forEach(e => actualizarDifuminadoTitulo(e.target))) : null;

function actualizarDifuminadoTitulo(el) {
  const max = el.scrollWidth - el.clientWidth;
  el.style.setProperty('--fade-izq', el.scrollLeft > 1 ? '18px' : '0px');
  el.style.setProperty('--fade-der', el.scrollLeft < max - 1 ? '18px' : '0px');
}

function programarRegresoTitulo(el) {
  clearTimeout(temporizadoresTitulo.get(el));
  temporizadoresTitulo.set(el, setTimeout(() => {
    if (titulosTocados > 0) return;
    if (el.scrollLeft > 0) el.scrollTo({ left: 0, behavior: 'smooth' });
  }, ESPERA_REGRESO_TITULO_MS));
}

function prepararTitulosDeslizables(raiz) {
  (raiz || document).querySelectorAll('.t-desliza:not([data-desliza])').forEach(el => {
    el.dataset.desliza = '1';
    actualizarDifuminadoTitulo(el);
    if (observadorTamano) observadorTamano.observe(el);
  });
}

document.addEventListener('scroll', (e) => {
  const el = e.target;
  if (!el || !el.classList || !el.classList.contains('t-desliza')) return;
  actualizarDifuminadoTitulo(el);
  if (el.scrollLeft > 0) programarRegresoTitulo(el);
}, true);

document.addEventListener('touchstart', (e) => {
  const el = e.target.closest && e.target.closest('.t-desliza');
  if (!el) return;
  titulosTocados++;
  clearTimeout(temporizadoresTitulo.get(el));
}, { capture: true, passive: true });

function soltarTituloTocado(e) {
  const el = e.target.closest && e.target.closest('.t-desliza');
  if (!el) return;
  titulosTocados = Math.max(0, titulosTocados - 1);
  programarRegresoTitulo(el);
}
document.addEventListener('touchend', soltarTituloTocado, { capture: true, passive: true });
document.addEventListener('touchcancel', soltarTituloTocado, { capture: true, passive: true });

// Las pantallas se pintan con innerHTML: se revisan los títulos nuevos cuando cambia el DOM.
if (typeof MutationObserver !== 'undefined') {
  let pendiente = false;
  new MutationObserver(() => {
    if (pendiente) return; pendiente = true;
    requestAnimationFrame(() => { pendiente = false; prepararTitulosDeslizables(); });
  }).observe(document.documentElement, { childList: true, subtree: true });
}
