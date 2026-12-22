/* TOUCHLINE — service worker: juego offline y carga rápida en móvil.
 * La versión la sustituye el workflow de GitHub Pages por el commit (si publica con Actions).
 * Publicando desde la rama no cambia sola: por eso los datos y los escudos se comprueban siempre con el servidor. */
const VERSION = 'touchline-v15-__BUILD__';
const CORE = [
  './', 'index.html', 'manifest.webmanifest', 'css/styles.css', 'css/identidad.css', 'css/prensa.css', 'assets/fonts/asap-c-600-ext.woff2', 'assets/fonts/asap-c-600.woff2', 'assets/fonts/asap-c-800-ext.woff2', 'assets/fonts/asap-c-800.woff2', 'assets/fonts/asap-ext.woff2', 'assets/fonts/asap.woff2', 'assets/fonts/changa-one-i.woff2', 'assets/fonts/changa-one.woff2',
  'js/icons.js', 'js/pantalla.js', 'js/foul-icons.js', 'js/i18n.js', 'data/i18n/ui.js', 'data/i18n/ui2.js', 'data/i18n/prensa1.js', 'data/i18n/prensa2.js', 'data/i18n/prensa3.js', 'data/i18n/prensa4.js', 'data/i18n/prensa5.js', 'data/i18n/panel.js', 'data/i18n/movil.js', 'data/i18n/ligas.js', 'data/i18n/club.js', 'data/i18n/match.js', 'data/i18n/reglas.js', 'data/i18n/social.js', 'data/i18n/news.js', 'data/i18n/profe.js', 'data/i18n/school.js', 'data/i18n/fem.js', 'data/i18n/lower.js', 'data/i18n/manage.js', 'data/i18n/vestuario.js', 'data/i18n/mercado.js', 'data/i18n/copas.js', 'data/i18n/cara.js', 'data/i18n/eventos.js', 'data/i18n/cantera.js', 'data/i18n/feel.js', 'js/formulas.js', 'js/util.js', 'js/events-data.js', 'js/manager.js', 'js/staff.js', 'js/world.js', 'js/weather.js', 'js/special.js', 'js/engine.js', 'js/coach.js',
  'js/season.js', 'js/market.js', 'js/commerce.js', 'js/news.js', 'js/game.js', 'js/charts.js', 'js/diorama.js', 'js/ui.js', 'js/training.js', 'js/plan.js', 'js/rivales.js', 'js/oficio.js', 'js/eco.js', 'js/unlock.js', 'js/skilltree.js', 'js/matchview.js', 'js/preload.js', 'js/main.js',
  'js/sfx.js', 'js/fx.js', 'js/gel.js', 'js/splash.js', 'js/brain2d.js', 'js/radio.js', 'data/i18n/radio.js', 'js/balls.js', 'assets/balones.png', 'js/stadiumgl.js', 'js/pitch.js', 'js/live.js', 'js/expr.js', 'js/grada.js', 'js/ballfx.js', 'data/game/prensa-frases-1.js', 'data/game/prensa-frases-2.js', 'data/game/prensa-frases-3.js', 'data/game/prensa-frases-4.js', 'data/game/prensa-frases-5.js', 'data/game/prensa/personalidades-1.js', 'data/game/prensa/personalidades-2.js', 'data/game/prensa/imagen.js', 'data/game/prensa/sociedad.js', 'data/game/prensa/garrido.js', 'data/game/prensa/partido.js', 'data/game/prensa/eventos-personalidad.js', 'data/game/prensa/previa.js', 'data/game/prensa/temporada.js', 'data/game/prensa/formas-partido.js', 'data/game/prensa/formas-partido-2.js', 'data/game/prensa/formas-previa.js', 'data/game/prensa/formas-personas.js', 'data/game/prensa/formas-partido-3.js', 'data/game/prensa/formas-extra.js', 'data/game/prensa/estilos.js', 'data/game/prensa/carisma.js', 'data/game/prensa/portada.js', 'data/game/prensa/testimonios.js', 'data/game/prensa/videoclub.js', 'data/game/prensa/comedia-absurdo.js', 'data/game/prensa/comedia-culto.js', 'data/game/prensa/comedia-fijos.js', 'data/game/prensa/comedia-portada.js', 'data/game/prensa/comedia-memorables.js', 'data/game/prensa/oidos.js', 'js/persona.js', 'js/garrido.js', 'js/prensa.js', 'data/game/mapa.js', 'js/tiendas.js', 'js/marcas.js', 'js/sponsors.js', 'js/setup.js', 'js/deleg.js', 'js/reunion.js', 'js/presion.js', 'data/game/operaciones.js', 'js/intel.js', 'data/game/cloacas.js', 'js/cloacas.js', 'js/tecnicas.js', 'js/panel.js', 'js/hud.js', 'js/movil.js', 'assets/almas/atlas_almas.png', 'assets/prensa/sala.webp', 'assets/prensa/mesa.webp', 'assets/prensa/normales.webp', 'assets/estadio/color-top.webp', 'assets/estadio/normal-top.webp', 'assets/estadio/mascara-top.webp', 'assets/estadio/altura-top.webp', 'assets/estadio/porterias-top.webp', 'assets/estadio/nieve-top.webp', 'assets/estadio/luz-noche-top.webp', 'js/tutorial.js', 'js/career.js', 'js/feel.js', 'js/locker.js', 'js/academy.js', 'js/face.js', 'js/social.js', 'js/events.js', 'js/cine.js', 'js/cups.js', 'js/tournament.js', 'js/mentor.js', 'data/game/caras.js', 'data/game/gente.js', 'js/cara.js', 'js/gente.js', 'js/school.js',
  'assets/mentor/neutral-talk.png', 'assets/mentor/neutral-idle.png', 'data/game/pyramid.js', 'data/game/escudos.js', 'data/game/colores-escudo.js', 'data/game/eventos.js', 'data/game/eventos-humor.js', 'data/game/eventos-vida.js', 'data/game/chismes.js',
  'assets/icon.svg', 'assets/icon-192.png', 'assets/icon-512.png',
  'assets/carrera/firma.webp', 'assets/carrera/cantera.webp', 'assets/carrera/ascenso.webp', 'assets/carrera/destitucion.webp', 'assets/carrera/banquillos.webp', 'assets/carrera/banquillos-f.webp', 'assets/carrera/cloacas.webp',
  'assets/carrera/cloacas/contactos.webp', 'assets/carrera/cloacas/sobres.webp', 'assets/carrera/cloacas/palcos.webp', 'assets/carrera/cloacas/grandes-tratos.webp', 'assets/carrera/cloacas/expediente.webp'
];

self.addEventListener('install', e => {
  // cache: 'reload' evita guardar copias viejas del caché HTTP del navegador
  e.waitUntil(caches.open(VERSION)
    .then(c => c.addAll(CORE.map(u => new Request(u, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('touchline-') && k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // La música usa peticiones por rangos: mejor no cachearla aquí
  if (url.pathname.endsWith('.mp3')) return;
  const sameOrigin = url.origin === self.location.origin;
  const isCrest = url.hostname === 'cdn.jsdelivr.net' && url.pathname.includes('football-logos');
  if (!sameOrigin && !isCrest) return;
  // Primero caché solo lo que no cambia nunca (fuentes, banderas, la base de datos antigua).
  // Resto, datos y escudos incluidos: red primero (con ETag, sin coste si no ha cambiado) y caché sin conexión
  const cacheFirst = url.pathname.includes('/assets/fonts/') || isCrest || url.pathname.includes('/data/legacy/') || url.pathname.includes('/assets/flags/');
  e.respondWith((async () => {
    const cache = await caches.open(VERSION);
    if (cacheFirst) {
      const hit = await cache.match(req);
      if (hit) return hit;
      const res = await fetch(req);
      if (res.ok || res.type === 'opaque') cache.put(req, res.clone());
      return res;
    }
    try {
      // Siempre se comprueba con el servidor (ETag/304): las nuevas versiones llegan al instante
      const res = req.mode === 'navigate'
        ? await fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' })
        : await fetch(req, { cache: 'no-cache' });
      if (res.ok) cache.put(req, res.clone());
      return res;
    } catch (err) {
      const hit = await cache.match(req, { ignoreSearch: true });
      if (hit) return hit;
      throw err;
    }
  })());
});
