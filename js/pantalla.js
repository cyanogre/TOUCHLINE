/*
 * TOUCHLINE — pantalla completa en el móvil.
 * - Instalada en la pantalla de inicio: el manifiesto ya la abre a pantalla completa.
 * - En el navegador: al primer toque se pide la pantalla completa, y otra vez si se sale (gesto de atrás, etc.).
 * - En el iPhone, Safari no deja ponerla a pantalla completa: hay que añadirla a la pantalla de inicio.
 */
(function () {
  'use strict';
  const d = document, el = d.documentElement;
  const req = el.requestFullscreen || el.webkitRequestFullscreen;
  const on = () => d.fullscreenElement || d.webkitFullscreenElement;
  const installed = () => navigator.standalone || matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches;
  if (!req || !matchMedia('(pointer: coarse)').matches || installed()) return;
  d.addEventListener('pointerup', e => {
    if (on() || !e.isTrusted || e.pointerType === 'mouse') return;
    try { const p = req.call(el, { navigationUI: 'hide' }); if (p && p.catch) p.catch(() => {}); } catch (_) { /* sin permiso: se sigue igual */ }
  }, true);
})();
