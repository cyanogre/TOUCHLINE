/* TOUCHLINE — iconos propios en SVG (sustituyen a los emojis)
 *
 * Un único «sprite» con todos los iconos (24×24, trazo fino y redondeado) que se inyecta en la página.
 * - TL.ic('ball') devuelve el <svg> listo para meter en el HTML.
 * - Cualquier emoji que aparezca en la interfaz (también en textos guardados de partidas antiguas)
 *   se cambia solo por su icono: un observador revisa lo que se pinta.
 * Los iconos usan el color del texto (currentColor); solo llevan color propio cuando significa algo
 * (tarjetas, oro, lesiones, sí/no, fuego…).
 */
(function () {
  'use strict';
  const TL = (window.TL = window.TL || {});

  const GOLD = '#f2c94c', RED = '#ff5a5a', GREEN = '#2fbf71', YEL = '#ffd23f', ORANGE = '#ff9a3d', PINK = '#ff7ab6';
  const STAR = 'M12 3.1l2.41 6.18 6.63.38-5.14 4.21 1.68 6.42L12 16.7l-5.58 3.59 1.68-6.42-5.14-4.21 6.63-.38z';
  const BLUE = '#5db8ff';
  const FC = inner => `<circle cx="12" cy="12" r="9"/>${inner}`;   // cara a una tinta (gestos de los mensajes)
  const E2 = '<circle cx="9" cy="10" r="1.1" fill="currentColor" stroke="none"/><circle cx="15" cy="10" r="1.1" fill="currentColor" stroke="none"/>';
  const EH = '<path d="M7.5 10.4q1.5-1.7 3 0M13.5 10.4q1.5-1.7 3 0"/>';   // ojos cerrados de felicidad
  const face = (c, mouth) => `<g stroke="${c}"><circle cx="12" cy="12" r="9"/><circle cx="9" cy="10" r="1.1" fill="${c}" stroke="none"/><circle cx="15" cy="10" r="1.1" fill="${c}" stroke="none"/>${mouth}</g>`;

  const I = {
    // ---- Partido
    // Balón de verdad: geometría de un icosaedro truncado proyectada sobre la esfera (paneles claros, pentágonos oscuros)
    ball: '<circle cx="12" cy="12" r="9.6" fill="currentColor" stroke="none"/><path d="M5.73 6.67L5.69 6.96L5.65 7.26L5.62 7.58L5.61 7.91L5.60 8.24L5.61 8.58L5.62 8.92L5.65 9.27L5.69 9.62L5.73 9.96L5.49 10.22L5.26 10.48L5.03 10.74L4.82 11.01L4.61 11.28L4.42 11.55L4.24 11.83L4.08 12.10L3.93 12.37L3.79 12.63L3.61 12.47L3.44 12.30L3.29 12.14L3.14 11.97L3.01 11.80L2.90 11.63L2.80 11.47L2.72 11.30L2.65 11.14L2.60 10.98L2.65 10.60L2.72 10.22L2.80 9.84L2.90 9.46L3.01 9.08L3.14 8.71L3.29 8.34L3.44 7.98L3.61 7.63L3.79 7.30L3.93 7.20L4.08 7.11L4.24 7.02L4.42 6.95L4.61 6.88L4.82 6.82L5.03 6.77L5.26 6.72L5.49 6.69zM13.94 20.00L14.15 19.79L14.36 19.56L14.56 19.32L14.77 19.07L14.97 18.81L15.16 18.53L15.35 18.24L15.53 17.94L15.71 17.64L15.87 17.33L16.22 17.27L16.56 17.20L16.90 17.11L17.23 17.02L17.56 16.92L17.87 16.82L18.17 16.70L18.47 16.58L18.74 16.45L19.01 16.31L19.06 16.55L19.10 16.78L19.13 17.01L19.15 17.23L19.16 17.44L19.15 17.65L19.13 17.84L19.10 18.02L19.06 18.19L19.01 18.35L18.74 18.63L18.47 18.90L18.17 19.16L17.87 19.41L17.56 19.65L17.23 19.87L16.90 20.08L16.56 20.28L16.22 20.46L15.87 20.63L15.71 20.63L15.53 20.61L15.35 20.59L15.16 20.54L14.97 20.49L14.77 20.42L14.56 20.33L14.36 20.23L14.15 20.12zM4.99 16.31L5.26 16.45L5.53 16.58L5.83 16.70L6.13 16.82L6.44 16.92L6.77 17.02L7.10 17.11L7.44 17.20L7.78 17.27L8.13 17.33L8.29 17.64L8.47 17.94L8.65 18.24L8.84 18.53L9.03 18.81L9.23 19.07L9.44 19.32L9.64 19.56L9.85 19.79L10.06 20.00L9.85 20.12L9.64 20.23L9.44 20.33L9.23 20.42L9.03 20.49L8.84 20.54L8.65 20.59L8.47 20.61L8.29 20.63L8.13 20.63L7.78 20.46L7.44 20.28L7.10 20.08L6.77 19.87L6.44 19.65L6.13 19.41L5.83 19.16L5.53 18.90L5.26 18.63L4.99 18.35L4.94 18.19L4.90 18.02L4.87 17.84L4.85 17.65L4.84 17.44L4.85 17.23L4.87 17.01L4.90 16.78L4.94 16.55zM12.00 8.70L12.32 8.91L12.64 9.12L12.96 9.34L13.28 9.57L13.60 9.80L13.92 10.03L14.23 10.27L14.54 10.51L14.84 10.74L15.13 10.98L15.04 11.35L14.93 11.71L14.82 12.09L14.71 12.46L14.59 12.84L14.46 13.22L14.34 13.59L14.21 13.95L14.07 14.31L13.94 14.67L13.56 14.69L13.18 14.70L12.79 14.71L12.40 14.72L12.00 14.72L11.60 14.72L11.21 14.71L10.82 14.70L10.44 14.69L10.06 14.67L9.93 14.31L9.79 13.95L9.66 13.59L9.54 13.22L9.41 12.84L9.29 12.46L9.18 12.09L9.07 11.71L8.96 11.35L8.87 10.98L9.16 10.74L9.46 10.51L9.77 10.27L10.08 10.03L10.40 9.80L10.72 9.57L11.04 9.34L11.36 9.12L11.68 8.91zM15.13 4.39L14.84 4.44L14.54 4.50L14.23 4.57L13.92 4.65L13.60 4.75L13.28 4.86L12.96 4.98L12.64 5.12L12.32 5.26L12.00 5.41L11.68 5.26L11.36 5.12L11.04 4.98L10.72 4.86L10.40 4.75L10.08 4.65L9.77 4.57L9.46 4.50L9.16 4.44L8.87 4.39L8.96 4.17L9.07 3.96L9.18 3.75L9.29 3.57L9.41 3.39L9.54 3.23L9.66 3.08L9.79 2.95L9.93 2.84L10.06 2.74L10.44 2.67L10.82 2.62L11.21 2.58L11.60 2.56L12.00 2.55L12.40 2.56L12.79 2.58L13.18 2.62L13.56 2.67L13.94 2.74L14.07 2.84L14.21 2.95L14.34 3.08L14.46 3.23L14.59 3.39L14.71 3.57L14.82 3.75L14.93 3.96L15.04 4.17zM20.21 12.63L20.07 12.37L19.92 12.10L19.76 11.83L19.58 11.55L19.39 11.28L19.18 11.01L18.97 10.74L18.74 10.48L18.51 10.22L18.27 9.96L18.31 9.62L18.35 9.27L18.38 8.92L18.39 8.58L18.40 8.24L18.39 7.91L18.38 7.58L18.35 7.26L18.31 6.96L18.27 6.67L18.51 6.69L18.74 6.72L18.97 6.77L19.18 6.82L19.39 6.88L19.58 6.95L19.76 7.02L19.92 7.11L20.07 7.20L20.21 7.30L20.39 7.63L20.56 7.98L20.71 8.34L20.86 8.71L20.99 9.08L21.10 9.46L21.20 9.84L21.28 10.22L21.35 10.60L21.40 10.98L21.35 11.14L21.28 11.30L21.20 11.47L21.10 11.63L20.99 11.80L20.86 11.97L20.71 12.14L20.56 12.30L20.39 12.47z" stroke="none" style="fill:var(--ic-ink,#08110d)"/><path d="M18.27 6.67L18.04 6.44L17.81 6.22L17.57 6.01L17.32 5.80L17.06 5.59L16.80 5.39L16.53 5.20L16.26 5.02L15.98 4.85L15.70 4.69L15.42 4.53L15.13 4.39M13.94 2.74L14.11 2.74L14.29 2.74L14.46 2.76L14.63 2.78L14.80 2.82M19.86 6.50L19.95 6.65L20.03 6.81L20.10 6.97L20.16 7.13L20.21 7.30M19.01 18.35L19.15 18.25L19.29 18.15L19.42 18.03L19.55 17.91L19.66 17.78M15.13 21.07L15.29 21.00L15.44 20.92L15.59 20.83L15.74 20.73L15.87 20.63M5.73 9.96L5.96 10.04L6.19 10.11L6.43 10.19L6.68 10.27L6.94 10.35L7.20 10.44L7.47 10.53L7.74 10.62L8.02 10.71L8.30 10.80L8.58 10.89L8.87 10.98M10.06 14.67L9.89 14.91L9.71 15.15L9.54 15.38L9.37 15.62L9.20 15.85L9.03 16.08L8.87 16.31L8.71 16.53L8.56 16.74L8.41 16.94L8.26 17.14L8.13 17.33M4.99 16.31L4.85 16.03L4.71 15.74L4.58 15.45L4.45 15.14L4.34 14.84L4.23 14.52L4.14 14.21L4.05 13.89L3.97 13.57L3.90 13.26L3.84 12.94L3.79 12.63M8.87 4.39L8.58 4.53L8.30 4.69L8.02 4.85L7.74 5.02L7.47 5.20L7.20 5.39L6.94 5.59L6.68 5.80L6.43 6.01L6.19 6.22L5.96 6.44L5.73 6.67M3.79 7.30L3.84 7.13L3.90 6.97L3.97 6.81L4.05 6.65L4.14 6.50M9.20 2.82L9.37 2.78L9.54 2.76L9.71 2.74L9.89 2.74L10.06 2.74M13.94 14.67L14.11 14.91L14.29 15.15L14.46 15.38L14.63 15.62L14.80 15.85L14.97 16.08L15.13 16.31L15.29 16.53L15.44 16.74L15.59 16.94L15.74 17.14L15.87 17.33M13.94 20.00L13.62 20.05L13.31 20.09L12.98 20.12L12.66 20.15L12.33 20.16L12.00 20.17L11.67 20.16L11.34 20.15L11.02 20.12L10.69 20.09L10.38 20.05L10.06 20.00M12.00 5.41L12.00 5.64L12.00 5.89L12.00 6.14L12.00 6.41L12.00 6.68L12.00 6.95L12.00 7.24L12.00 7.52L12.00 7.82L12.00 8.11L12.00 8.41L12.00 8.70M2.60 10.98L2.54 11.15L2.49 11.31L2.45 11.48L2.42 11.65L2.41 11.83M4.34 17.78L4.45 17.91L4.58 18.03L4.71 18.15L4.85 18.25L4.99 18.35M8.13 20.63L8.26 20.73L8.41 20.83L8.56 20.92L8.71 21.00L8.87 21.07M18.27 9.96L18.04 10.04L17.81 10.11L17.57 10.19L17.32 10.27L17.06 10.35L16.80 10.44L16.53 10.53L16.26 10.62L15.98 10.71L15.70 10.80L15.42 10.89L15.13 10.98M19.01 16.31L19.15 16.03L19.29 15.74L19.42 15.45L19.55 15.14L19.66 14.84L19.77 14.52L19.86 14.21L19.95 13.89L20.03 13.57L20.10 13.26L20.16 12.94L20.21 12.63M21.40 10.98L21.46 11.15L21.51 11.31L21.55 11.48L21.58 11.65L21.59 11.83" fill="none" stroke-width="0.9" style="stroke:var(--ic-ink,#08110d)"/><circle cx="12" cy="12" r="9.15" stroke-width="1.3"/>',
    glove: '<path d="M7 13.5V7.6a1.5 1.5 0 0 1 3 0v3.6M10 10.6V5.4a1.5 1.5 0 0 1 3 0v5.2M13 10.6V6.6a1.5 1.5 0 0 1 3 0v5.2M16 11.4V9.1a1.5 1.5 0 0 1 3 0v5.4a6.5 6.5 0 0 1-6.5 6.5h-1a6 6 0 0 1-4.7-2.3l-2.6-3.3a1.6 1.6 0 0 1 2.5-2.1l.3.4"/>',
    whoosh: '<path d="M3 8.5h10a3 3 0 1 0-3-3M3 12.5h15a3 3 0 1 1-3 3M3 16.5h6"/>',
    // Silbato: cuerpo redondo con boquilla y la cadenita
    whistle: '<path d="M9.5 8.5H20a1 1 0 0 1 1 1V12a1 1 0 0 1-1 1h-5.6A5.5 5.5 0 1 1 9.5 8.5z"/><circle cx="9.5" cy="14" r="1.6"/><path d="M14.5 8.5v-2M5.6 10.2L3 7.6"/>',
    'card-y': `<rect x="6.5" y="3" width="11" height="18" rx="2" transform="rotate(8 12 12)" fill="${YEL}" stroke="none"/><path d="M9.3 5.4l5.2.7" stroke="#fff" stroke-opacity=".55" transform="rotate(8 12 12)"/>`,
    'card-r': `<rect x="6.5" y="3" width="11" height="18" rx="2" transform="rotate(8 12 12)" fill="${RED}" stroke="none"/><path d="M9.3 5.4l5.2.7" stroke="#fff" stroke-opacity=".45" transform="rotate(8 12 12)"/>`,
    med: `<rect x="3.5" y="3.5" width="17" height="17" rx="4.5" fill="${RED}" stroke="none"/><path d="M12 7.8v8.4M7.8 12h8.4" stroke="#fff" stroke-width="2.6"/>`,
    sub: `<path d="M7.5 20V5M4 8.5L7.5 5 11 8.5" stroke="${GREEN}" stroke-width="2.2"/><path d="M16.5 4v15M13 15.5l3.5 3.5 3.5-3.5" stroke="${RED}" stroke-width="2.2"/>`,
    play: '<path d="M7.5 4.8v14.4L19.5 12z" fill="currentColor" stroke="currentColor" stroke-width="1.2"/>',
    pause: '<rect x="6" y="5" width="4" height="14" rx="1.2" fill="currentColor" stroke="none"/><rect x="14" y="5" width="4" height="14" rx="1.2" fill="currentColor" stroke="none"/>',
    finish: '<path d="M5 21V3.5"/><rect x="5" y="4" width="13" height="9" rx=".6"/><path d="M5 4h4.3v4.5H5zM13.7 4H18v4.5h-4.3zM9.3 8.5h4.4V13H9.3z" fill="currentColor" stroke="none"/>',
    megaphone: '<path d="M3.5 10v4a1 1 0 0 0 1 1H7l7.5 4.5v-15L7 9H4.5a1 1 0 0 0-1 1z"/><path d="M7.5 15.2l1.3 4.3h2.4l-1-3.3M18 9.3a4 4 0 0 1 0 5.4M20.3 7a7.2 7.2 0 0 1 0 10"/>',
    mic: '<rect x="9" y="2.8" width="6" height="11.2" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7"/>',
    warn: `<path d="M10.3 4.2L2.8 17.5a2 2 0 0 0 1.7 3h15a2 2 0 0 0 1.7-3L13.7 4.2a2 2 0 0 0-3.4 0z" fill="${YEL}" stroke="none"/><path d="M12 9v4.6" stroke="#1d1d1d" stroke-width="2.2"/><circle cx="12" cy="17" r="1.25" fill="#1d1d1d" stroke="none"/>`,
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.7" fill="currentColor" stroke="none"/>',
    x: `<path d="M6.5 6.5l11 11M17.5 6.5l-11 11" stroke="${RED}" stroke-width="2.6"/>`,
    check: `<path d="M4.5 12.5l4.5 4.5 10.5-10.5" stroke="${GREEN}" stroke-width="2.6"/>`,
    tv: '<rect x="2.5" y="4.5" width="19" height="13" rx="2"/><path d="M8 21h8M12 17.5V21"/><path d="M10 8.3v5.4l4.4-2.7z" fill="currentColor" stroke="none"/>',
    ban: `<g stroke="${RED}" stroke-width="2.2"><circle cx="12" cy="12" r="8.6"/><path d="M5.9 5.9l12.2 12.2"/></g>`,
    comillas: '<path d="M11 6L5.5 12l5.5 6M18.5 6L13 12l5.5 6" stroke-width="2.4"/>',
    scales: '<path d="M12 3.5V20M7.5 20.5h9M4.5 7h15M12 3.5v0"/><path d="M4.5 7L2 13a2.5 2.5 0 0 0 5 0zM19.5 7L17 13a2.5 2.5 0 0 0 5 0z"/>',
    clash: `<circle cx="5.5" cy="8.5" r="2.3"/><circle cx="18.5" cy="8.5" r="2.3"/><path d="M2.5 21c0-4 1.4-7 4.4-8.3l3.6 2.6M21.5 21c0-4-1.4-7-4.4-8.3l-3.6 2.6"/><path d="M12.6 2.5l-1.8 3.2h2.4l-1.8 3.2" stroke="${ORANGE}" stroke-width="1.7"/>`,
    speech: '<path d="M4 5h16a1.5 1.5 0 0 1 1.5 1.5v9A1.5 1.5 0 0 1 20 17h-9.5l-5 3.8V17H4a1.5 1.5 0 0 1-1.5-1.5v-9A1.5 1.5 0 0 1 4 5z"/><path d="M7 9.5h10M7 13h6"/>',
    clipboard: '<rect x="4.5" y="4.5" width="15" height="17" rx="2"/><path d="M9 4.5V3.4a.9.9 0 0 1 .9-.9h4.2a.9.9 0 0 1 .9.9v1.1"/><path d="M7.9 8.6l2.6 2.6M10.5 8.6l-2.6 2.6"/><circle cx="15.3" cy="16.4" r="1.8"/><path d="M9.4 13.4c.4 2 1.6 3 3.6 3.1"/>',
    flag: `<path d="M6 21V3.5"/><path d="M6 4h11.5l-3 3.6 3 3.6H6z" fill="${RED}" stroke="${RED}"/>`,
    fire: `<path d="M12 21.5c-4 0-7-2.8-7-6.6 0-3.4 2.3-5.4 3.8-7.6.4 1.6 1.2 2.6 2.4 3.2C11 7 12.3 4.3 14.6 2.5c.3 3 1.8 4.8 3 6.6 1 1.4 1.4 3 1.4 4.9 0 4.4-3 7.5-7 7.5z" fill="${ORANGE}" stroke="none"/><path d="M12 21.5c-1.9 0-3.3-1.4-3.3-3.3 0-2 1.6-3 2.4-4.6.8 1.4 3.9 2.6 3.9 5 0 1.7-1.2 2.9-3 2.9z" fill="${YEL}" stroke="none"/>`,
    assist: '<rect x="3.5" y="3.5" width="17" height="17" rx="4.5"/><path d="M8.6 16.8l3.4-9.6 3.4 9.6M9.8 13.4h4.4"/>',
    skip: '<path d="M4 6v12l7-6zM11 6v12l7-6z" fill="currentColor" stroke="none"/><path d="M19.8 6v12"/>',
    gear: '<path d="M18.66 9.27l2.65.38v4.7l-2.65.38 1.58 2.19-3.32 3.32-2.14-1.6-.38 2.67h-4.7l-.38-2.65-2.14 1.58-3.32-3.32 1.6-2.14-2.67-.38v-4.7l2.65-.38-1.58-2.19 3.32-3.32 2.14 1.6.38-2.67h4.7l.38 2.65 2.14-1.58 3.32 3.32-1.6 2.14z"/><circle cx="12" cy="12" r="3"/>',
    resize: '<path d="M14 20h6v-6M20 20l-6.5-6.5M10 4H4v6M4 4l6.5 6.5"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.6 3.8 5.6 3.8 9s-1.2 6.4-3.8 9c-2.6-2.6-3.8-5.6-3.8-9S9.4 5.6 12 3z"/>',
    // ---- Gloria
    trophy: `<g stroke="${GOLD}"><path d="M7 3.5h10V9a5 5 0 0 1-10 0z" fill="${GOLD}"/><path d="M7 5.5H4.3V7A3.6 3.6 0 0 0 8 10.6M17 5.5h2.7V7a3.6 3.6 0 0 1-3.7 3.6M12 14v3.5"/><path d="M8.5 20.5h7l-.8-3H9.3z" fill="${GOLD}"/></g>`,
    star: `<path d="${STAR}" fill="${GOLD}" stroke="${GOLD}" stroke-width="1.2"/>`,
    starglow: `<path d="M12 6.3l1.59 4.02 4.31.26-3.33 2.75 1.07 4.19L12 15.2l-3.64 2.32 1.07-4.19-3.33-2.75 4.31-.26z" fill="${GOLD}" stroke="${GOLD}" stroke-width="1.2"/><path d="M12 1.8v2M12 20.2v2M3.2 6.9l1.7 1M19.1 16.1l1.7 1M20.8 6.9l-1.7 1M4.9 16.1l-1.7 1" stroke="${GOLD}"/>`,
    sparkle: '<path d="M11 3l1.9 5.4L18.5 10l-5.6 1.7L11 17.2l-1.9-5.5L3.5 10l5.6-1.6z" fill="#ffe27a" stroke="none"/><path d="M18.5 14.2l.9 2.4 2.4.9-2.4.9-.9 2.4-.9-2.4-2.4-.9 2.4-.9z" fill="#ffe27a" stroke="none"/>',
    diamond: `<path d="M12 3l8.3 9L12 21 3.7 12z" fill="${ORANGE}" stroke="none"/><path d="M12 3v18M3.7 12h16.6" stroke="#fff" stroke-opacity=".3" stroke-width="1.2"/>`,
    crown: `<g stroke="${GOLD}"><path d="M3.5 8l4.3 3.6L12 5l4.2 6.6L20.5 8l-1.8 9.5H5.3z" fill="${GOLD}"/><path d="M5.3 20.5h13.4"/></g>`,
    medal: `<path d="M7.5 3l3 6.5M16.5 3l-3 6.5" stroke="#5db8ff" stroke-width="2.4"/><circle cx="12" cy="15" r="5.6" fill="${GOLD}" stroke="${GOLD}"/><path d="M12 12.2l.95 1.9 2.1.3-1.52 1.48.36 2.1L12 17l-1.89.98.36-2.1-1.52-1.48 2.1-.3z" fill="#8a6514" stroke="none"/>`,
    // ---- Jugadores y vestuario
    eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3.1"/><circle cx="12" cy="12" r="1.1" fill="currentColor" stroke="none"/>',
    swirl: '<path d="M11.4 12l-.2-.23-.1-.34.04-.4.21-.41.37-.36.53-.24.63-.06.68.15.66.38.56.61.37.8.13.94-.17 1-.48.96-.78.83-1.04.6-1.24.29-1.33-.08-1.31-.49-1.17-.87-.91-1.23-.54-1.49-.1-1.65.39-1.68.88-1.55 1.33-1.29 1.69-.88 1.95-.39 2.03.19 1.96.78 1.71 1.34 1.31 1.82.75 2.17.12 2.37-.57 2.37-1.24 2.16-1.85 1.78-2.33 1.21-2.64.53"/>',
    claw: `<path d="M6 4c3 4 4 9 3 16M11 3c3 4.5 4 10 3 17M16 4c3 4 4 9 3 16" stroke="${ORANGE}" stroke-width="2.2"/>`,
    grill: '<path d="M4 10h16a8 8 0 0 1-16 0z"/><path d="M8.6 17.3L7 21M15.4 17.3L17 21M12 18v3"/><path d="M8 3c-1 1.2 1 2.2 0 3.6M12 2.6c-1 1.2 1 2.2 0 3.6M16 3c-1 1.2 1 2.2 0 3.6"/>',
    bed: '<path d="M3 6v14M3 16h18v4M21 16v-3a3 3 0 0 0-3-3h-7v6"/><circle cx="7" cy="12.5" r="2"/><path d="M14.5 3.5h3.5l-3.5 3.6h3.5" stroke-width="1.5"/>',
    hotel: '<rect x="4" y="3.5" width="16" height="17" rx="1.5"/><path d="M9.5 20.5v-4h5v4M8 7.5h2M14 7.5h2M8 11.5h2M14 11.5h2"/>',
    chart: `<path d="M3.5 3.5v17h17"/><path d="M7 15l4-4 3 3 5.5-6M15.5 8h4v4" stroke="${GREEN}"/>`,
    door: '<path d="M3.5 20.5h17M6 20.5V3.5h12v17"/><path d="M6 3.5l6.5 2.2v15"/><circle cx="10.8" cy="12.8" r=".95" fill="currentColor" stroke="none"/>',
    bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
    dumbbell: '<path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11" stroke-width="2.3"/>',
    sprout: `<path d="M12 21v-9"/><path d="M12 12c0-4.5-3-7-7.5-7 0 4.5 3 7 7.5 7zM12 14.2c0-3.8 2.5-6 6.5-6 0 3.8-2.5 6-6.5 6z" fill="${GREEN}" stroke="${GREEN}"/>`,
    briefcase: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8.5 7V5a1.5 1.5 0 0 1 1.5-1.5h4A1.5 1.5 0 0 1 15.5 5v2M3 12.5h18M10.5 12.5V14h3v-1.5"/>',
    heart: `<path d="M12 20.5s-8-4.8-8-10.5A4.5 4.5 0 0 1 12 7.2 4.5 4.5 0 0 1 20 10c0 5.7-8 10.5-8 10.5z" fill="${PINK}" stroke="${PINK}"/>`,
    bolt: `<path d="M13 2.5L5 13.5h6l-1 8 8-11h-6z" fill="${YEL}" stroke="${YEL}"/>`,
    'face-5': face(GREEN, `<path d="M7.6 13.4a4.4 4.4 0 0 0 8.8 0z" fill="${GREEN}"/>`),
    'face-4': face('#9bd85a', '<path d="M8.5 14.3a4 4 0 0 0 7 0"/>'),
    'face-3': face(GOLD, '<path d="M8.5 15h7"/>'),
    'face-2': face(ORANGE, '<path d="M8.5 16.3a4 4 0 0 1 7 0"/>'),
    'face-1': face(RED, '<path d="M8.5 16.5a4 4 0 0 1 7 0M7.3 7.6l3 1.3M16.7 7.6l-3 1.3"/>'),
    // ---- Club y oficina
    puzzle: '<path d="M4 7.5h4a2.2 2.2 0 1 1 4.4 0h4v4a2.2 2.2 0 1 1 0 4.4v4H4v-4a2.2 2.2 0 1 0 0-4.4z"/>',
    coins: `<g stroke="${GOLD}"><ellipse cx="9" cy="7" rx="5.5" ry="2.5"/><path d="M3.5 7v4c0 1.4 2.5 2.5 5.5 2.5s5.5-1.1 5.5-2.5V7M9.5 15.3v2.2c0 1.4 2.5 2.5 5.5 2.5s5.5-1.1 5.5-2.5v-6c0-1.4-2.5-2.5-5.5-2.5l-.5.01M9.5 14.3c0 1.4 2.5 2.5 5.5 2.5s5.5-1.1 5.5-2.5"/></g>`,
    rocket: '<path d="M12 2.5c3.5 2.5 5 6.5 4.5 11.5l-2 2.5h-5l-2-2.5C7 9 8.5 5 12 2.5z"/><circle cx="12" cy="9.5" r="1.8"/><path d="M7.6 13.8l-3.1 2.6 1 3.4 3.4-1.9M16.4 13.8l3.1 2.6-1 3.4-3.4-1.9M10.5 19.5l1.5 2.5 1.5-2.5"/>',
    bandage: '<g transform="rotate(-45 12 12)"><rect x="2.5" y="8.5" width="19" height="7" rx="3.5"/><rect x="9" y="8.5" width="6" height="7"/></g><circle cx="11.2" cy="11.2" r=".7" fill="currentColor" stroke="none"/><circle cx="12.8" cy="12.8" r=".7" fill="currentColor" stroke="none"/>',
    stetho: '<path d="M5 3.5v5a4 4 0 0 0 8 0v-5M4 3.5h2M12 3.5h2M9 12.5v2a5 5 0 0 0 10 0v-2"/><circle cx="19" cy="10.5" r="2"/>',
    stopwatch: '<circle cx="12" cy="13.5" r="7.5"/><path d="M12 13.5V9.5M9.8 2.5h4.4M12 2.5V6M18.3 6.7l1.6-1.6"/>',
    binoculars: '<circle cx="6.5" cy="15.5" r="3.5"/><circle cx="17.5" cy="15.5" r="3.5"/><path d="M10 15.5h4M3.3 13.8L5.8 5.5h3l1.2 6.5M20.7 13.8l-2.5-8.3h-3L14 12"/>',
    bank: '<path d="M3 9.5L12 4l9 5.5zM3.5 20.5h17M6 10.5v7.5M10 10.5v7.5M14 10.5v7.5M18 10.5v7.5"/>',
    mail: '<rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="M3.6 7.2L12 13l8.4-5.8"/>',
    upload: '<path d="M12 15V4M7.5 8.5L12 4l4.5 4.5M4 14v4.5A1.5 1.5 0 0 0 5.5 20h13a1.5 1.5 0 0 0 1.5-1.5V14"/>',
    download: '<path d="M12 4v11M7.5 10.5L12 15l4.5-4.5M4 14v4.5A1.5 1.5 0 0 0 5.5 20h13a1.5 1.5 0 0 0 1.5-1.5V14"/>',
    news: '<path d="M4 5h13v13.5a1.5 1.5 0 0 0 1.5 1.5h-13A1.5 1.5 0 0 1 4 18.5z"/><path d="M17 9h3v9.5a1.5 1.5 0 0 1-3 0M7 8.5h7M7 12h7M7 15.5h4"/>',
    grad: '<path d="M2.5 9L12 4.5 21.5 9 12 13.5z"/><path d="M6.5 11v4.5c1.5 1.4 3.5 2 5.5 2s4-.6 5.5-2V11M21.5 9v5"/>',
    siren: `<path d="M6 18v-5a6 6 0 0 1 12 0v5z" fill="${RED}" stroke="${RED}"/><path d="M4 18h16v3H4zM12 2.5v2M4.6 5.4L6 6.8M19.4 5.4L18 6.8M2.5 12h1.5M20 12h1.5"/>`,
    syringe: '<path d="M18 2.5l3.5 3.5M19.7 4.3L16.2 7.8M17.5 9.2L9.2 17.5l-2.7-2.7 8.3-8.3zM6.5 14.8L3 18.3M8.5 16.5L5 20M10.2 10.2l1.4 1.4M12.6 7.8l1.4 1.4"/>',
    phone: '<rect x="6.5" y="2.5" width="11" height="19" rx="2.5"/><path d="M10.5 18.5h3"/>',
    cocktail: '<path d="M4 4h16l-8 9zM12 13v7M8 20.5h8M15.5 4l2.3-2"/>',
    // Estadio: grada en óvalo con el césped dentro y dos torres de focos
    stadium: `<ellipse cx="12" cy="11" rx="9.5" ry="4.2"/><ellipse cx="12" cy="11.3" rx="5.6" ry="2.1" fill="${GREEN}" fill-opacity=".55" stroke="${GREEN}" stroke-width="1.2"/><path d="M2.5 11v4.6c0 2.4 4.3 4.3 9.5 4.3s9.5-1.9 9.5-4.3V11M5.5 7.9V3.2M18.5 7.9V3.2"/><path d="M4 3.4l3-1M17 2.4l3 1" stroke-width="2.2"/>`,
    swords: '<path d="M4 4l11.5 11.5M20 4L8.5 15.5M13 17.5l4.5-4.5M6.5 13l4.5 4.5M16.4 16.4l3.1 3.1M7.6 16.4l-3.1 3.1"/>',
    battery: `<rect x="2.5" y="7" width="17" height="10" rx="2"/><path d="M21.5 10.5v3"/><rect x="5" y="9.5" width="9.5" height="5" rx="1" fill="${GREEN}" stroke="none"/>`,
    dice: '<rect x="3.5" y="3.5" width="17" height="17" rx="3.5"/><g fill="currentColor" stroke="none"><circle cx="8.3" cy="8.3" r="1.35"/><circle cx="12" cy="12" r="1.35"/><circle cx="15.7" cy="15.7" r="1.35"/><circle cx="15.7" cy="8.3" r="1.35"/><circle cx="8.3" cy="15.7" r="1.35"/></g>',
    search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.4 15.4l5.1 5.1"/>',
    save: '<path d="M5 3.5h11l4.5 4.5v11a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 19V5A1.5 1.5 0 0 1 5 3.5z"/><path d="M7.5 3.5v5h8v-5M7 20.5V14h10v6.5"/>',
    compass: '<circle cx="12" cy="12" r="9"/><path d="M15.8 8.2l-2.2 5.4-5.4 2.2 2.2-5.4z" fill="currentColor"/>',
    music: '<path d="M9 18V5.5l11-2V16"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>',
    sound: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.6 7.6 0 0 1 0 11"/>',
    // ---- Caras y gestos (mensajes del móvil, prensa, vestuario)
    'f-smirk': FC('<path d="M7.6 10h2.8M13.6 10h2.8"/><path d="M9 15.2c2 .9 4.5.6 6.5-1.6"/>'),
    'f-sweat': FC(`${EH}<path d="M7.6 13.4a4.4 4.4 0 0 0 8.8 0z" fill="currentColor"/>`) + `<path d="M19.4 3.6c1 1.6 1.6 2.6 1.6 3.4a1.6 1.6 0 0 1-3.2 0c0-.8.6-1.8 1.6-3.4z" fill="${BLUE}" stroke="${BLUE}" stroke-width="1"/>`,
    'f-cool': FC('<path d="M4.6 9.6h14.8"/><rect x="5.4" y="9" width="5.8" height="3.8" rx="1.7" fill="currentColor"/><rect x="12.8" y="9" width="5.8" height="3.8" rx="1.7" fill="currentColor"/><path d="M9 15.6c1.8 1.2 4.2 1.2 6 0"/>'),
    'f-flushed': FC(`<circle cx="9" cy="10" r="1.9"/><circle cx="15" cy="10" r="1.9"/><path d="M10.5 16.2h3"/><path d="M5.8 13.6h1.8M16.4 13.6h1.8" stroke="${PINK}" stroke-width="2.2"/>`),
    'f-salute': FC(`${E2}<path d="M9.5 15.6h5"/>`) + '<path d="M11.5 5.8l9.5-3.4M12.4 7.4l9-3.2" stroke-width="1.7"/>',
    'f-grimace': FC(`${E2}<rect x="7.4" y="13.4" width="9.2" height="3.8" rx="1.5"/><path d="M10.5 13.4v3.8M13.5 13.4v3.8M7.4 15.3h9.2" stroke-width="1.2"/>`),
    'f-kiss': FC('<circle cx="9" cy="10" r="1.1" fill="currentColor" stroke="none"/><path d="M13.6 10.3q1.4-1.3 2.8 0"/><path d="M11 13.8c1.5.4 1.5 1.3 0 1.7 1.5.4 1.5 1.3 0 1.7" stroke-width="1.6"/>') + `<path d="M19.3 18.4s-2.6-1.5-2.6-3.3a1.4 1.4 0 0 1 2.6-.8 1.4 1.4 0 0 1 2.6.8c0 1.8-2.6 3.3-2.6 3.3z" fill="${PINK}" stroke="${PINK}" stroke-width="1"/>`,
    'f-roll': FC('<circle cx="9" cy="10" r="2"/><circle cx="15" cy="10" r="2"/><circle cx="9" cy="8.7" r=".95" fill="currentColor" stroke="none"/><circle cx="15" cy="8.7" r=".95" fill="currentColor" stroke="none"/><path d="M9.5 15.8h5"/>'),
    'f-blush': FC(`${EH}<path d="M8.5 14.2a4 4 0 0 0 7 0"/><path d="M5.8 13h1.8M16.4 13h1.8" stroke="${PINK}" stroke-width="2.2"/>`),
    'f-monkey': FC('<path d="M8.5 14.8a4 4 0 0 0 7 0"/>') + '<path d="M4.6 12.4c.3-2.8 1.8-4.3 4-4.3s3.2 1.2 3.4 2.9M19.4 12.4c-.3-2.8-1.8-4.3-4-4.3s-3.2 1.2-3.4 2.9" fill="currentColor" fill-opacity=".35"/>',
    'f-joy': FC(`${EH}<path d="M7.6 13.4a4.4 4.4 0 0 0 8.8 0z" fill="currentColor"/>`) + `<path d="M4.4 11.6c-.8 1.4-1.4 2.4-1.4 3.1a1.3 1.3 0 0 0 2.6 0c0-.7-.5-1.7-1.2-3.1zM19.6 11.6c.8 1.4 1.4 2.4 1.4 3.1a1.3 1.3 0 0 1-2.6 0c0-.7.5-1.7 1.2-3.1z" fill="${BLUE}" stroke="${BLUE}" stroke-width=".8"/>`,
    'f-rofl': `<g transform="translate(12 12) rotate(-24) scale(.92) translate(-12 -12)">${FC(`${EH}<path d="M7.6 13.4a4.4 4.4 0 0 0 8.8 0z" fill="currentColor"/>`)}<path d="M19.6 11.6c.8 1.4 1.4 2.4 1.4 3.1a1.3 1.3 0 0 1-2.6 0c0-.7.5-1.7 1.2-3.1z" fill="${BLUE}" stroke="${BLUE}" stroke-width=".8"/></g>`,
    'f-huff': FC(`${E2}<path d="M7.3 7.4l3 1.3M16.7 7.4l-3 1.3M9 16.2h6"/>`) + '<path d="M2.6 19.6c1.1-.8 2.3-.4 3 .6M21.4 19.6c-1.1-.8-2.3-.4-3 .6" stroke-width="1.6"/>',
    'f-shush': FC(`${E2}<path d="M9.3 15.6h5.4"/>`) + '<path d="M12 11.8v8.4" stroke-width="2.6"/>',
    'f-think': FC('<circle cx="9" cy="10" r="1.1" fill="currentColor" stroke="none"/><circle cx="15" cy="10" r="1.1" fill="currentColor" stroke="none"/><path d="M7.3 7.6l2.8-.8M13.8 7.8h2.6M10.4 15.4h4.4"/>') + '<path d="M5.8 21c1.6-2.3 3.6-3 6-2.6l1.8.5" stroke-width="2"/>',
    'f-scream': FC('<circle cx="9" cy="9.6" r="1.8"/><circle cx="15" cy="9.6" r="1.8"/><ellipse cx="12" cy="15.6" rx="2" ry="2.8"/>') + '<path d="M2.8 13.6c.5 2.4 1.8 4.2 3.8 5M21.2 13.6c-.5 2.4-1.8 4.2-3.8 5" stroke-width="2.2"/>',
    'f-oops': FC('<circle cx="9" cy="10" r="1.8"/><circle cx="15" cy="10" r="1.8"/>') + '<rect x="7.6" y="13" width="8.8" height="5" rx="2.5" fill="currentColor" fill-opacity=".45"/>',
    'f-hot': `<g stroke="${RED}">${FC(`${E2}<path d="M8.6 14.6h6.8"/><path d="M10.6 14.6v1.6a1.4 1.4 0 0 0 2.8 0v-1.6" fill="${PINK}"/>`)}</g><path d="M3.6 8c-.7 1.2-1.1 2-1.1 2.6a1.1 1.1 0 0 0 2.2 0c0-.6-.4-1.4-1.1-2.6zM20.4 8c.7 1.2 1.1 2 1.1 2.6a1.1 1.1 0 0 1-2.2 0c0-.6.4-1.4 1.1-2.6z" fill="${BLUE}" stroke="${BLUE}" stroke-width=".8"/>`,
    'f-zip': FC(`${E2}<path d="M7.4 15.2h9.2"/><path d="M9 14v2.4M11 14v2.4M13 14v2.4M15 14v2.4" stroke-width="1.2"/>`),
    // ---- Personas y manos
    person: '<circle cx="12" cy="4.6" r="2.4"/><path d="M8.8 21v-6.5H7.6V10a2 2 0 0 1 2-2h4.8a2 2 0 0 1 2 2v4.5h-1.2V21M12 14.5V21"/>',
    // El Profe: gafas redondas y bigote
    elder: '<circle cx="12" cy="9.2" r="5.4"/><circle cx="9.8" cy="8.8" r="1.6" stroke-width="1.3"/><circle cx="14.2" cy="8.8" r="1.6" stroke-width="1.3"/><path d="M9.4 12.3c.9-.8 1.9-.8 2.6-.2.7-.6 1.7-.6 2.6.2-.9.6-1.8.7-2.6.3-.8.4-1.7.3-2.6-.3z" fill="currentColor" stroke-width="1.1"/><path d="M4 21.5c.5-3.6 3.8-5.8 8-5.8s7.5 2.2 8 5.8"/>',
    people: '<circle cx="9" cy="8" r="3.3"/><path d="M2.8 20a6.2 6.2 0 0 1 12.4 0"/><path d="M15.4 4.9a3.3 3.3 0 0 1 0 6.2M17.6 14.2a6.2 6.2 0 0 1 3.6 5.8"/>',
    couple: `<circle cx="7.5" cy="9" r="2.8"/><circle cx="16.5" cy="9" r="2.8"/><path d="M2.5 20a5 5 0 0 1 10 0M11.5 20a5 5 0 0 1 10 0"/><path d="M12 6.6s-2.2-1.3-2.2-2.8a1.2 1.2 0 0 1 2.2-.7 1.2 1.2 0 0 1 2.2.7c0 1.5-2.2 2.8-2.2 2.8z" fill="${PINK}" stroke="${PINK}" stroke-width="1"/>`,
    meditate: '<circle cx="12" cy="4.5" r="2.2"/><path d="M12 8.3v5.4M12 9.2c-1.7 0-3 1-3.8 2.7l-1.5 3.2M12 9.2c1.7 0 3 1 3.8 2.7l1.5 3.2"/><path d="M3.8 17.6c2.4-1.4 5-2.1 8.2-2.1s5.8.7 8.2 2.1c-2.4 1.6-5 2.4-8.2 2.4s-5.8-.8-8.2-2.4z"/>',
    ear: '<path d="M7 9.5a5.5 5.5 0 1 1 11 0c0 3-2 4.2-3 5.4-1.1 1.4-1 2.8-2.3 4.1a3 3 0 0 1-4.7-1"/><path d="M10 10a2.6 2.6 0 0 1 5.2 0c0 1.4-1 2-1.6 2.7"/>',
    leg: '<path d="M6.5 2.5L8 11l-1.8 6.5v2.5h12.3a1.6 1.6 0 0 0 .4-3.1L11 15.2l.8-4.7-.3-8"/><path d="M6.2 17.5h4.6"/>',
    hand: '<path d="M8 12.5V5.6a1.4 1.4 0 0 1 2.8 0V11M10.8 10.8V4a1.4 1.4 0 0 1 2.8 0v6.8M13.6 10.8V5a1.4 1.4 0 0 1 2.8 0v7M16.4 12V8.4a1.4 1.4 0 0 1 2.8 0v5.4a7 7 0 0 1-7 7h-.7a6 6 0 0 1-4.8-2.4l-2.9-3.9a1.5 1.5 0 0 1 2.3-1.9L8 14.2"/>',
    'hands-up': `<path d="M3.5 12V7.2a1.2 1.2 0 0 1 2.4 0V11M5.9 10.6V5.6a1.2 1.2 0 0 1 2.4 0v5.4M8.3 11V7a1.2 1.2 0 0 1 2.4 0v7.2a5.4 5.4 0 0 1-5.4 5.4h0A4.4 4.4 0 0 1 1.5 17v-2.2a1.2 1.2 0 0 1 2.4 0"/><path d="M20.5 12V7.2a1.2 1.2 0 0 0-2.4 0V11M18.1 10.6V5.6a1.2 1.2 0 0 0-2.4 0v5.4M15.7 11V7a1.2 1.2 0 0 0-2.4 0v7.2a5.4 5.4 0 0 0 5.4 5.4h0a4.4 4.4 0 0 0 3.8-2.6v-2.2a1.2 1.2 0 0 0-2.4 0"/><path d="M12 2v2.4M9.6 3l.8 1.6M14.4 3l-.8 1.6" stroke="${GOLD}"/>`,
    pray: '<path d="M12 3c-1.5 0-2.5 1.2-2.7 2.8l-.9 6.4L6 15.6M12 3c1.5 0 2.5 1.2 2.7 2.8l.9 6.4 2.4 3.4M12 3v11.6M12 14.6l-2 5M12 14.6l2 5"/><path d="M6 15.6l4 4-2.4 2.4-4-4zM18 15.6l-4 4 2.4 2.4 4-4z"/>',
    clap: `<path d="M7.5 19.5l-3-3.2a1.4 1.4 0 0 1 2-2l1.6 1.6M6.9 13.5L4.4 11a1.4 1.4 0 0 1 2-2l4.3 4.3M8.5 10.3L6.6 8.4a1.4 1.4 0 0 1 2-2L13 10.8V8.9a1.5 1.5 0 0 1 3 0v4.5a6.5 6.5 0 0 1-11 4.7"/><path d="M15 3.2l.6 1.8M18.4 4.6l-1 1.6M19.8 8l-1.8.4" stroke="${GOLD}"/>`,
    pen: '<path d="M15 3.5l5.5 5.5-9.5 9.5-6.8 2.2 2.2-6.8z"/><path d="M12.5 6l5.5 5.5M4.2 20.7l5-5"/><circle cx="10.5" cy="13.5" r="1.1" fill="currentColor" stroke="none"/>',
    pencil: `<path d="M4 20l1-4.6L16 4.4a2 2 0 0 1 2.8 0l.8.8a2 2 0 0 1 0 2.8L8.6 19z"/><path d="M13.6 6.8l3.6 3.6"/><path d="M4 20l4.6-1-3.6-3.6z" fill="${GOLD}" stroke="${GOLD}" stroke-width="1"/>`,
    memo: '<path d="M5 3.5h10l4 4V19a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 19V5A1.5 1.5 0 0 1 5 3.5z"/><path d="M14.5 3.5v4.5H19M7 11h8M7 14.5h8M7 18h5"/>',
    // ---- Objetos
    backpack: '<path d="M6.5 9a5.5 5.5 0 0 1 11 0v10.5a1.5 1.5 0 0 1-1.5 1.5H8a1.5 1.5 0 0 1-1.5-1.5z"/><path d="M9.5 3.6V2.5h5v1.1M9 13h6v4H9zM6.5 13H4.5v5h2M17.5 13h2v5h-2"/>',
    camera: '<rect x="2.5" y="7" width="19" height="13" rx="2"/><path d="M8 7l1.6-2.5h4.8L16 7"/><circle cx="12" cy="13.5" r="3.7"/><circle cx="18" cy="10" r=".9" fill="currentColor" stroke="none"/>',
    'camera-flash': `<rect x="2.5" y="8" width="19" height="12.5" rx="2"/><path d="M8 8l1.6-2.5h4.8L16 8"/><circle cx="12" cy="14.2" r="3.6"/><path d="M19.5 1.5l-2.6 3.6h2.2l-1.6 3" stroke="${YEL}" stroke-width="1.8"/>`,
    radio: '<rect x="2.5" y="8" width="19" height="12.5" rx="2"/><path d="M5.5 8l12-4.8"/><circle cx="15.5" cy="14.2" r="3.2"/><path d="M5.8 11.8h4.4M5.8 14.6h4.4M5.8 17.4h4.4" stroke-width="1.5"/>',
    joker: `<rect x="5" y="2.5" width="14" height="19" rx="2.2"/><path d="M8.8 12.8c-.3-1.5-.9-2.7-2-3.6 1.6-.2 2.8.4 3.6 1.6.2-2 .7-3.6 1.6-4.8.9 1.2 1.4 2.8 1.6 4.8.8-1.2 2-1.8 3.6-1.6-1.1.9-1.7 2.1-2 3.6z" fill="${PINK}" stroke="${PINK}" stroke-width="1.2"/><g fill="${PINK}" stroke="none"><circle cx="6.7" cy="9" r="1"/><circle cx="12" cy="4.8" r="1"/><circle cx="17.3" cy="9" r="1"/></g><path d="M9.5 15.8a2.5 2.5 0 0 0 5 0"/>`,
    frame: '<rect x="3" y="4" width="18" height="16" rx="1.5"/><rect x="5.5" y="6.5" width="13" height="11"/><path d="M5.5 15.5l3.8-4 3 3 2-2 4.2 4"/><circle cx="14.5" cy="9.5" r="1.2"/>',
    'heart-broken': `<path d="M12 20.5s-8-4.8-8-10.5A4.5 4.5 0 0 1 12 7.2 4.5 4.5 0 0 1 20 10c0 5.7-8 10.5-8 10.5z" fill="${PINK}" stroke="${PINK}"/><path d="M12.4 7.4l-2 4.2 3 2.2-2 4.6" stroke="#2a0a18" stroke-width="1.8"/>`,
    movie: '<rect x="2.5" y="9" width="13" height="10" rx="1.6"/><path d="M15.5 12.5l6-3.2v9.4l-6-3.2"/><circle cx="6" cy="5.5" r="2.6"/><circle cx="12" cy="5.5" r="2.6"/>',
    question: '<circle cx="12" cy="12" r="9"/><path d="M9.4 9.6a2.6 2.6 0 1 1 3.8 2.3c-.8.4-1.2 1-1.2 1.9v.6"/><circle cx="12" cy="17.2" r="1.05" fill="currentColor" stroke="none"/>',
    'money-fly': `<g stroke="${GREEN}"><rect x="6" y="7" width="13" height="9" rx="1.4"/><circle cx="12.5" cy="11.5" r="2.2"/></g><path d="M5 9.5H2M5 12.5H1.5M5 15.5H3" stroke-width="1.6"/><path d="M19 7c1.5-2.5 3-3 3.5-3M19 16c1.5 2.5 3 3 3.5 3" stroke="${GREEN}" stroke-width="1.6"/>`,
    boom: `<path d="M12 2.5l1.8 5.2 4.6-3-1.6 5.4 5.2.6-4.4 3.2 3.6 3.8-5.3-.6.4 5.3-4.3-3.4-4.3 3.4.4-5.3-5.3.6 3.6-3.8L1.9 10.7l5.2-.6L5.6 4.7l4.6 3z" fill="${ORANGE}" stroke="${ORANGE}" stroke-width="1"/><path d="M12 8.5l1 2.8 2.8.4-2.2 1.9.7 2.8-2.3-1.6-2.3 1.6.7-2.8-2.2-1.9 2.8-.4z" fill="${YEL}" stroke="none"/>`,
    calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/><path d="M7.4 13.6h2M11 13.6h2M14.6 13.6h2M7.4 17h2M11 17h2" stroke-width="1.7"/>',
    coffee: '<path d="M4 9.5h12.5v5a5 5 0 0 1-5 5h-2.5a5 5 0 0 1-5-5z"/><path d="M16.5 11h1.5a2.5 2.5 0 0 1 0 5h-1.8M3 21.5h15"/><path d="M8 3c-.8 1 .8 2 0 3.4M12 3c-.8 1 .8 2 0 3.4" stroke-width="1.6"/>',
    bars: `<path d="M3.5 20.5h17"/><rect x="5" y="11" width="3.4" height="9.5" rx=".8" fill="${GREEN}" stroke="none"/><rect x="10.3" y="6" width="3.4" height="14.5" rx=".8" fill="#5db8ff" stroke="none"/><rect x="15.6" y="13.5" width="3.4" height="7" rx=".8" fill="${GOLD}" stroke="none"/>`,
    bomb: `<circle cx="10.5" cy="14" r="7" fill="currentColor"/><path d="M15.2 8.7l2.3-2.3M16.5 5.2c1-1.4 2.6-1.6 3.6-.4"/><path d="M20.7 2.5v1.6M22.2 4.6h-1.6M20.4 1.8" stroke="${ORANGE}" stroke-width="1.6"/><path d="M7.5 11.5a3.6 3.6 0 0 1 2.4-1.8" stroke="#fff" stroke-opacity=".5"/>`,
    expand: '<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/>',
    'diamond-b': `<path d="M12 3l8.3 9L12 21 3.7 12z" fill="#4a8cff" stroke="none"/><path d="M12 3v18M3.7 12h16.6" stroke="#fff" stroke-opacity=".3" stroke-width="1.2"/>`,
    drop: `<path d="M12 3s-6.5 7.2-6.5 11.4a6.5 6.5 0 0 0 13 0C18.5 10.2 12 3 12 3z" fill="${BLUE}" stroke="${BLUE}"/><path d="M9 14.8a3 3 0 0 0 2.6 2.9" stroke="#fff" stroke-opacity=".6"/>`,
    volcano: `<path d="M2.5 20.5l6-10h7l6 10z"/><path d="M8.5 10.5l2 2 1.5-1.5 1.5 1.5 2-2" stroke="${ORANGE}"/><path d="M10 7.5c-.5-2 .5-3.5 2-4 1.5.5 2.5 2 2 4M7 5l1.5 1M17 5l-1.5 1" stroke="${RED}"/>`,
    masks: `<path d="M3 5c3 1 6 1 9 0v5.5a4.5 4.5 0 0 1-9 0z"/><path d="M5.2 8.4h1.6M8.2 8.4h1.6M5.6 11.4a2.4 2.4 0 0 0 3.8 0"/><path d="M12 9.5c3 1 6 1 9 0V15a4.5 4.5 0 0 1-9 0" fill="${GOLD}" fill-opacity=".25"/><path d="M14.2 12.9h1.6M17.2 12.9h1.6M14.6 17a2.4 2.4 0 0 1 3.8 0"/>`,
    undo: '<path d="M9 5L4.5 9.5 9 14"/><path d="M4.5 9.5H15a5 5 0 0 1 0 10h-3"/>',
    plane: '<path d="M10.2 13.8L3 11.6l1.6-1.6 6.6.6 4.6-4.6c1.3-1.3 3-1.8 3.8-1s.3 2.5-1 3.8L14 13.4l.6 6.6-1.6 1.6-2.2-7.2-3 3 .2 2.2-1.2 1.2-1.4-2.6-2.6-1.4L4 15.6l2.2.2z"/>',
    shirt: '<path d="M8.5 3.5L3 6.5l2 4.5 2.5-1.2V20.5h9V9.8L19 11l2-4.5-5.5-3a3.5 3.5 0 0 1-7 0z"/>',
    // Banquillo (el código de silla se usa para «Minutos y rol»): respaldo de listones, asiento y patas
    chair: '<path d="M4 4.5h16M4 8.5h16M6.2 3.5v9M17.8 3.5v9M5.2 15.5v5M18.8 15.5v5"/><rect x="2.5" y="12.5" width="19" height="3" rx="1"/>',
    beach: `<path d="M12 4.5L6 20.5"/><path d="M3 10.5a10 10 0 0 1 18-2z" fill="${ORANGE}" fill-opacity=".35"/><path d="M2.5 20.5h19" stroke="${GOLD}"/>`,
    fog: '<path d="M6 11.5a4.6 4.6 0 0 1 8.7-2 3.4 3.4 0 0 1 4.3 2"/><path d="M3 15h18M5 18.5h14M8 22h8"/>',
    ribbon: `<path d="M12 12.6C9.6 10 8.4 8 8.4 6.3a3.6 3.6 0 0 1 7.2 0c0 1.7-1.2 3.7-3.6 6.3zM12 12.6L6.6 20.5M12 12.6l5.4 7.9" stroke="${GOLD}" stroke-width="2.2"/>`,
    cap: '<path d="M3 15.5c0-4.8 3.4-8 8-8 4.3 0 7.4 2.9 7.6 7.2v.8z"/><path d="M14.6 15.5c3 0 5.6.3 7.4 1-1 1.4-3.8 2.1-7.4 2M11.4 7.5c1.6 1.8 2.4 4.4 2.4 8M11 7.5V6.4"/>',
    violin: `<path d="M14.5 9.5a3.2 3.2 0 0 0-4.6-.3 3 3 0 0 1-2.8 1.2 3.4 3.4 0 0 0-2.6 5.8l2.8 2.8a3.4 3.4 0 0 0 5.8-2.6 3 3 0 0 1 1.2-2.8 3.2 3.2 0 0 0 .2-4.1z" fill="${ORANGE}" fill-opacity=".35"/><path d="M13.8 10.2l7-7M19.3 2.5l2.2 2.2M8.6 13.2l2.2 2.2"/>`,
    eraser: '<path d="M3.5 15l8.5-8.5a2 2 0 0 1 2.8 0l3.7 3.7a2 2 0 0 1 0 2.8L12 19.5H8z"/><path d="M8.5 10l5.5 5.5M8 19.5h12"/>',
    bucket: `<path d="M4 8h16l-2 12.5H6z"/><path d="M4 8a8 4 0 0 1 16 0"/><path d="M6.5 11.5h11" stroke="${BLUE}" stroke-width="2.4"/>`,
    bricks: '<rect x="3" y="4.5" width="18" height="15" rx="1"/><path d="M3 9.5h18M3 14.5h18M9 4.5v5M15 9.5v5M9 14.5v5"/>',
    chili: `<path d="M18.5 5.5c-1 4-3.5 8-8.5 11.5-2.3 1.6-5 2.2-6.5 1.8 2.5-.8 4.5-2.4 6-4.5 2-2.8 2.8-5.6 5-7.8z" fill="${RED}" stroke="${RED}" stroke-width="1.4"/><path d="M18.5 5.5c0-1.6 1-2.5 2.5-3" stroke="${GREEN}"/>`,
    party: `<path d="M3 21l4.5-13.5 9 9z" fill="${GOLD}" fill-opacity=".3"/><path d="M3 21l4.5-13.5 9 9z"/><path d="M14 4.5l1 1.5M19 4l-2 2.5M20 9.5l-2 .5M12 3c.5 1.5 1.5 2 3 2" stroke="${PINK}"/><circle cx="18" cy="13" r="1" fill="${GREEN}" stroke="none"/><circle cx="10.5" cy="3.5" r="1" fill="#5db8ff" stroke="none"/>`,
    sunglasses: '<path d="M2.5 9h19"/><path d="M3.5 9h7l-.6 4a3 3 0 0 1-3 2.5h-.4a3 3 0 0 1-3-2.6zM13.5 9h7l-.4 3.9a3 3 0 0 1-3 2.6h-.4a3 3 0 0 1-3-2.5z" fill="currentColor"/>',
    bags: `<path d="M3.5 8.5h11l-1 12h-9z"/><path d="M6.5 8.5V7a2.5 2.5 0 0 1 5 0v1.5"/><path d="M13 11.5h7.5l-1 9h-6" fill="${PINK}" fill-opacity=".3"/><path d="M15 11.5V10a1.8 1.8 0 0 1 3.6 0v1.5"/>`,
    toast: `<path d="M5.5 3.5h5l-.6 5.8a2 2 0 0 1-3.8 0zM8 10.5v8M5.5 20.5h5"/><path d="M13.5 3.5h5l-.6 5.8a2 2 0 0 1-3.8 0zM16 10.5v8M13.5 20.5h5"/><path d="M6.2 6.2h3.6M14.2 6.2h3.6" stroke="${GOLD}" stroke-width="2.4"/>`,
    tophat: '<path d="M7.8 3.2h8.4l-.6 12H8.4z"/><path d="M8.3 12.6h7.4l-.1 2.6H8.4z" fill="currentColor"/><path d="M3 15.6c1.6 1.9 4.8 2.9 9 2.9s7.4-1 9-2.9M3 15.6c.4 2.8 4 4.6 9 4.6s8.6-1.8 9-4.6"/>',
    dinner: '<circle cx="12" cy="12" r="5.5"/><circle cx="12" cy="12" r="2.5"/><path d="M3.5 3.5v6a1.6 1.6 0 0 0 3.2 0v-6M5.1 3.5v17M20.5 3.5c-1.5 1-2 3-2 5.5v3h2v8.5"/>',
    beers: `<g transform="rotate(-10 8 14)"><path d="M5.5 8h7v11.5a1.5 1.5 0 0 1-1.5 1.5H7a1.5 1.5 0 0 1-1.5-1.5z" fill="${GOLD}" fill-opacity=".3"/><path d="M5.5 10.5H4a1.5 1.5 0 0 0-1.5 1.5v3A1.5 1.5 0 0 0 4 16.5h1.5M5.5 8c0-1.2.9-2 2-2 .5-.8 2.2-.8 2.8 0 1.2 0 2.2.8 2.2 2"/></g><g transform="rotate(10 16 14)"><path d="M11.5 8h7v11.5a1.5 1.5 0 0 1-1.5 1.5h-4a1.5 1.5 0 0 1-1.5-1.5z" fill="${GOLD}" fill-opacity=".3"/><path d="M18.5 10.5H20a1.5 1.5 0 0 1 1.5 1.5v3a1.5 1.5 0 0 1-1.5 1.5h-1.5M11.5 8c0-1.2.9-2 2-2 .5-.8 2.2-.8 2.8 0 1.2 0 2.2.8 2.2 2"/></g>`,
    gamepad: '<path d="M7 7.5h10a5 5 0 0 1 4.9 6l-.8 3.8a2.4 2.4 0 0 1-4.2 1L15 16H9l-1.9 2.3a2.4 2.4 0 0 1-4.2-1l-.8-3.8A5 5 0 0 1 7 7.5z"/><path d="M7.5 10.5v3.5M5.8 12.2h3.4"/><circle cx="15.5" cy="11" r=".9" fill="currentColor" stroke="none"/><circle cx="17.6" cy="13" r=".9" fill="currentColor" stroke="none"/>',
    pawn: '<circle cx="12" cy="6" r="3"/><path d="M9.5 10h5M10.5 10c0 3-1 5.5-2.5 7.5h8c-1.5-2-2.5-4.5-2.5-7.5M6.5 20.5h11v-3h-11z"/>',
    sunrise: `<path d="M6.5 16a5.5 5.5 0 0 1 11 0" fill="${ORANGE}" fill-opacity=".35" stroke="${ORANGE}"/><path d="M12 4.5v3M4.2 8.2l2 2M19.8 8.2l-2 2M1.5 16h3M19.5 16h3" stroke="${ORANGE}"/><path d="M2.5 19.5h19M6 22h12"/>`,
    book: '<path d="M5 4.5A1.5 1.5 0 0 1 6.5 3H19v14.5H6.5A1.5 1.5 0 0 0 5 19z"/><path d="M5 19a1.5 1.5 0 0 0 1.5 1.5H19V17.5"/><path d="M9.5 7.5h5M9.5 10.5h3"/>',
    candle: `<rect x="8.5" y="10" width="7" height="11" rx="1.2"/><path d="M12 10V8"/><path d="M12 2.5c1.6 1.9 2.2 3 2.2 3.8a2.2 2.2 0 0 1-4.4 0c0-.8.6-1.9 2.2-3.8z" fill="${ORANGE}" stroke="${ORANGE}" stroke-width="1"/>`,
    pin: `<path d="M12 21.5s-6.5-6.4-6.5-11.5a6.5 6.5 0 0 1 13 0c0 5.1-6.5 11.5-6.5 11.5z" fill="${RED}" stroke="${RED}"/><circle cx="12" cy="10" r="2.4" fill="#fff" stroke="none"/>`,
    shield: '<path d="M12 2.8l8 3.2v6c0 5-3.4 8.6-8 9.8-4.6-1.2-8-4.8-8-9.8V6z"/><path d="M12 2.8v19"/>',
    hammer: '<g transform="rotate(45 12 12)"><path d="M6.5 5h10a1.5 1.5 0 0 1 1.5 1.5v2A1.5 1.5 0 0 1 16.5 10h-10L4.5 8.6V6.4z"/><path d="M10.7 10v10.6a1.3 1.3 0 0 0 2.6 0V10"/></g>',
    thermo: `<path d="M10 4.5a2 2 0 0 1 4 0v9.2a4 4 0 1 1-4 0z"/><circle cx="12" cy="17" r="2" fill="${RED}" stroke="${RED}"/><path d="M12 15V8.5" stroke="${RED}" stroke-width="2"/>`,
    watch: '<rect x="6.5" y="6.5" width="11" height="11" rx="3"/><path d="M8.5 6.5L9.5 2.5h5l1 4M8.5 17.5l1 4h5l1-4M12 9.5V12l1.8 1.2"/>',
    'phone-call': '<path d="M6.5 3.5l3 .5 1.4 4-2 1.6a11 11 0 0 0 5.5 5.5l1.6-2 4 1.4.5 3c0 1.2-1 2-2.2 2A16 16 0 0 1 4.5 5.7c0-1.2.8-2.2 2-2.2z"/>',
    extinguisher: `<path d="M8 8.5h6a1.5 1.5 0 0 1 1.5 1.5v10.5h-9V10A1.5 1.5 0 0 1 8 8.5z" fill="${RED}" stroke="${RED}"/><path d="M11 8.5V6M8.5 4.5h5.5l3.5 2M17.5 6.5c1.5.4 2.5 1.8 3 3.5"/>`,
    cart: '<path d="M2.5 3.5h2.8l2.2 11.5h11l2-8H6.3"/><circle cx="9" cy="19" r="1.6"/><circle cx="17" cy="19" r="1.6"/>',
    shop: `<path d="M3.5 9.5l1.5-5h14l1.5 5"/><path d="M3.5 9.5a2.1 2.1 0 0 0 4.2 0 2.1 2.1 0 0 0 4.3 0 2.1 2.1 0 0 0 4.3 0 2.1 2.1 0 0 0 4.2 0" fill="${RED}" fill-opacity=".35"/><path d="M5 12v8.5h14V12M10 20.5v-5h4v5"/>`,
    store: '<path d="M4 20.5V7l8-3.5L20 7v13.5M2.5 20.5h19"/><path d="M7.5 10h3v3h-3zM13.5 10h3v3h-3zM10 20.5v-4.5h4v4.5"/>',
    euro: `<rect x="2.5" y="6" width="19" height="12" rx="1.6" stroke="${GREEN}"/><path d="M14.4 9.2a3.4 3.4 0 1 0 0 5.6M8.8 11h4M8.8 13h4" stroke="${GREEN}"/>`,
    tent: '<path d="M12 4L2.5 20.5h19z"/><path d="M12 4v16.5M12 12l-3.5 8.5M12 12l3.5 8.5M10.5 2.5L12 4l1.5-1.5"/>',
    tag: '<path d="M3.5 12.5V4.5a1 1 0 0 1 1-1h8l8 8-9 9z"/><circle cx="8" cy="8" r="1.6"/>',
    lock: `<rect x="5" y="10.5" width="14" height="10" rx="2" fill="${GOLD}" fill-opacity=".25" stroke="${GOLD}"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" stroke="${GOLD}"/><path d="M12 14.5v2.5" stroke="${GOLD}"/>`,
    unlock: `<rect x="5" y="10.5" width="14" height="10" rx="2" fill="${GREEN}" fill-opacity=".25" stroke="${GREEN}"/><path d="M8 10.5V7.5a4 4 0 0 1 7.6-1.8" stroke="${GREEN}"/><path d="M12 14.5v2.5" stroke="${GREEN}"/>`,
    // ---- Tiempo
    sun: `<g stroke="${GOLD}"><circle cx="12" cy="12" r="4.2" fill="${GOLD}"/><path d="M12 2.5v2.4M12 19.1v2.4M2.5 12h2.4M19.1 12h2.4M5.3 5.3l1.7 1.7M17 17l1.7 1.7M5.3 18.7L7 17M17 7l1.7-1.7"/></g>`,
    cloud: '<path d="M7 18.5h10.5a4 4 0 0 0 .4-8A6 6 0 0 0 6.4 9.2 4.7 4.7 0 0 0 7 18.5z"/>',
    rain: `<path d="M7 14.5h10.5a3.6 3.6 0 0 0 .4-7.2A5.6 5.6 0 0 0 6.6 6.2 4.2 4.2 0 0 0 7 14.5z"/><path d="M8 17.5l-1 3M12 17.5l-1 3M16 17.5l-1 3" stroke="${BLUE}"/>`,
    storm: `<path d="M7 14.5h10.5a3.6 3.6 0 0 0 .4-7.2A5.6 5.6 0 0 0 6.6 6.2 4.2 4.2 0 0 0 7 14.5z"/><path d="M12.8 13.5l-2.6 4h3l-2 4.5" stroke="${YEL}" stroke-width="2"/>`,
    'snow-cloud': `<path d="M7 14.6h10.5a3.6 3.6 0 0 0 .4-7.2A5.6 5.6 0 0 0 6.6 6.3 4.2 4.2 0 0 0 7 14.6z"/><path d="M8 17.5v.1M12 19.5v.1M16 17.5v.1M10 21.5v.1M14 21.5v.1" stroke="${BLUE}" stroke-width="2.6"/>`,
    snowflake: `<g stroke="${BLUE}"><path d="M12 2.5v19M3.8 7.2l16.4 9.6M3.8 16.8l16.4-9.6"/><path d="M9.6 4.2L12 6.4l2.4-2.2M9.6 19.8l2.4-2.2 2.4 2.2M4.4 10.4l3.2-.9-.7-3.2M19.6 13.6l-3.2.9.7 3.2M4.4 13.6l3.2.9-.7 3.2M19.6 10.4l-3.2-.9.7-3.2" stroke-width="1.5"/></g>`,
    leaves: `<path d="M3.5 9.5h9a2.5 2.5 0 1 0-2.5-2.5M3 13.5h14a3 3 0 1 1-3 3"/><path d="M15.5 4.5c3 0 5 2 5 5-3 0-5-2-5-5z" fill="${GREEN}" stroke="${GREEN}" stroke-width="1.2"/>`,
    // ---- Casa, ropa, música, varios
    house: '<path d="M3.5 11L12 3.5l8.5 7.5M5.5 9.5v11h13v-11M10 20.5v-6h4v6"/>',
    sneaker: '<path d="M2.5 15.5V8.5l4 1.5 3-2.5 4.5 4.5 5.5 1.5a2.5 2.5 0 0 1 2 2.5v1.5h-19z"/><path d="M2.5 17.5h19M9 10.5l1.5 1.5M11 9.5l1.5 1.5"/>',
    boot: '<path d="M6 3.5h7v8l6 2.5a2.5 2.5 0 0 1 1.5 2.3v2.2H4.5V5a1.5 1.5 0 0 1 1.5-1.5z"/><path d="M4.5 20.5h16M13 11.5h-3M13 8h-3"/>',
    horn: `<g stroke="${GOLD}"><path d="M4 16.5a7.5 7.5 0 0 0 12.6-5.5" stroke-width="2.6"/><path d="M15.2 9.8l5.3-5.3 1 7.5z" fill="${GOLD}"/><circle cx="4" cy="16.5" r="1.6"/><path d="M8.5 19.5l-1-3M12 18.6l-.6-3" stroke-width="1.4"/></g>`,
    // Bote de espray: cuerpo, válvula y la nube de pintura que sale
    spray: '<rect x="5.5" y="9.5" width="8.5" height="11.5" rx="1.6"/><path d="M7.5 9.5V7h4.5v2.5M9.8 7V4.5h3.4M5.5 13h8.5"/><circle cx="17.2" cy="4.6" r=".9" fill="currentColor" stroke="none"/><circle cx="20.2" cy="6.6" r=".9" fill="currentColor" stroke="none"/><circle cx="17.6" cy="8.4" r=".9" fill="currentColor" stroke="none"/><circle cx="20.4" cy="2.9" r=".75" fill="currentColor" stroke="none"/><circle cx="20.8" cy="10" r=".75" fill="currentColor" stroke="none"/>',
    placard: '<rect x="3" y="3.5" width="18" height="11" rx="1.5"/><path d="M12 14.5v7M7 7.5h10M7 10.5h6"/>',
    // Bufanda de grada al aire: tela que ondea, dos rayas y flecos en los extremos
    scarf: '<path d="M5 8C9.2 4.6 14 11.4 19 7.2v8C14 19.4 9.2 12.6 5 16Z" fill="currentColor" fill-opacity=".3"/><path d="M8.6 7.2q1.6.3 3 1.1v8.2q-1.4-.8-3-1.1zM14.6 9.6q1.6.3 3-.6v8q-1.4.9-3 .6z" fill="currentColor" stroke="none"/><path d="M5 10H2.5M5 13.6H2.5M19 9.2h2.5M19 12.8h2.5" stroke-width="1.7"/>',
    spider: '<circle cx="12" cy="13.5" r="4"/><circle cx="12" cy="8" r="2.2"/><path d="M8.3 11.5L4 8.5 2.5 4M8 13.5H3l-1.5 2.5M8.3 15.5L5 19.5l.5 2M15.7 11.5l4.3-3 1.5-4.5M16 13.5h5l1.5 2.5M15.7 15.5l3.3 4-.5 2"/>',
    wolf: '<path d="M5 3l3.5 5h7L19 3l1.5 8L17 16l-5 5-5-5-3.5-5z"/><path d="M9 11.5l1.8.8M15 11.5l-1.8.8M10.5 16l1.5 1.5 1.5-1.5"/>',
    'set-square': '<path d="M3.5 20.5v-17l17 17z"/><path d="M7.5 16.5V13l3.5 3.5zM3.5 8h2M3.5 12h2M3.5 16h2"/>',
    bow: '<path d="M5 3.5c8.5 2 13.5 7 15.5 15.5M5 3.5L20.5 19M3.5 20.5L18 6M15.5 4.5L18 6l1.5 2.5M3.5 20.5l1-3 2 2z"/>',
    lion: `<path d="M12 2.5l2.5 2 3-.5.5 3 2.5 2-1.5 2.8 1.5 2.8-2.5 2-.5 3-3-.5-2.5 2-2.5-2-3 .5-.5-3-2.5-2L5 11.8 3.5 9l2.5-2 .5-3 3 .5z" fill="${ORANGE}" fill-opacity=".35" stroke="${ORANGE}"/><circle cx="12" cy="12" r="4.6"/><path d="M10.4 11.2h.1M13.6 11.2h.1M11 14h2l-1 1z" stroke-width="2"/>`,
    ant: '<ellipse cx="6.4" cy="13.2" rx="3.7" ry="2.9"/><ellipse cx="12" cy="12.4" rx="1.9" ry="1.5"/><circle cx="16.8" cy="11" r="2.2"/><path d="M17.8 9c.6-2 1.8-3.1 3.4-3.5M16 8.9c-.3-1.8.3-3.4 1.5-4.4M10.9 13.6L8.8 17.6l-1.6.6M12 13.9l.3 4.6M13.1 13.6l2.5 3.7 1.5.4"/>',
    giraffe: `<path d="M8 21.5V12l4-9.5h3l1 2.5-2 .5-2 7v8.5" fill="${GOLD}" fill-opacity=".3" stroke="${GOLD}"/><path d="M8 12h-2v9.5M12 2.5V1M15 2.5V1" stroke="${GOLD}"/><circle cx="10" cy="15" r=".8" fill="${ORANGE}" stroke="none"/><circle cx="11" cy="9" r=".8" fill="${ORANGE}" stroke="none"/><circle cx="9.5" cy="18.5" r=".8" fill="${ORANGE}" stroke="none"/>`,
    key: `<circle cx="7.5" cy="12" r="4" stroke="${GOLD}"/><path d="M11.5 12h10M18.5 12v3.5M21 12v2.5" stroke="${GOLD}"/>`,
    wave: `<path d="M2.5 16c2 0 2.5-2 4.5-2s2.5 2 4.5 2 2.5-2 4.5-2 2.5 2 4.5 2M2.5 20c2 0 2.5-2 4.5-2s2.5 2 4.5 2 2.5-2 4.5-2 2.5 2 4.5 2" stroke="${BLUE}"/><path d="M4 12.5C4.5 7 8.5 4 13 4c3 0 5.5 1.5 6.5 4-2-1-4.5-.5-5.5 1.5-1 2 .5 3.5 1.5 3" stroke="${BLUE}"/>`,
    log: `<path d="M17 6.5H6.5a3.5 5.5 0 0 0 0 11H17"/><ellipse cx="17" cy="12" rx="3.5" ry="5.5" fill="${ORANGE}" fill-opacity=".3"/><ellipse cx="17" cy="12" rx="1.2" ry="2.1"/><path d="M7.5 9.6h5M9 14.4h4.5"/>`,
    train: '<rect x="5.5" y="3" width="13" height="14" rx="3"/><path d="M5.5 10h13M8.5 20.5l1.5-3.5M15.5 20.5L14 17M9 13.5h.1M15 13.5h.1" stroke-width="2"/><path d="M9.5 6h5"/>',
    needle: '<path d="M4 20L18.5 5.5"/><ellipse cx="19.2" cy="4.8" rx="1.4" ry="2.4" transform="rotate(45 19.2 4.8)"/><path d="M19 5c3 4-11 3-9 9 1 3 5 1 4-2" stroke-width="1.5"/>',
    bee: `<ellipse cx="12" cy="14" rx="5" ry="6.5" fill="${YEL}" stroke="${YEL}"/><path d="M7.3 12h9.4M7.2 15.5h9.6" stroke="#222" stroke-width="2"/><path d="M12 7.5c-2-4-6-4.5-7-2.5s2 4 5 4M12 7.5c2-4 6-4.5 7-2.5s-2 4-5 4" fill="#fff" fill-opacity=".3"/>`,
    ufo: `<ellipse cx="12" cy="13" rx="10" ry="3.5"/><path d="M7.5 11a4.5 4.5 0 0 1 9 0" fill="#5db8ff" fill-opacity=".35"/><path d="M8 18.5l-1 2.5M12 18v3M16 18.5l1 2.5" stroke="${GREEN}"/><circle cx="7" cy="13.2" r=".8" fill="currentColor" stroke="none"/><circle cx="12" cy="14" r=".8" fill="currentColor" stroke="none"/><circle cx="17" cy="13.2" r=".8" fill="currentColor" stroke="none"/>`,
    trumpet: `<path d="M3 10v4M3 12h11l7-5v10l-7-5" stroke="${GOLD}"/><path d="M7 12v3h4v-3M8.5 12V9M10 12V9" stroke="${GOLD}" stroke-width="1.5"/>`,
    sweat: `<path d="M8 3.5s-4 4.5-4 7.2a4 4 0 0 0 8 0C12 8 8 3.5 8 3.5zM17 10s-3 3.3-3 5.4a3 3 0 0 0 6 0c0-2.1-3-5.4-3-5.4z" fill="${BLUE}" stroke="${BLUE}"/>`,
    crystal: `<circle cx="12" cy="10.5" r="7" fill="#b38bff" fill-opacity=".3" stroke="#b38bff"/><path d="M9 7.5a4 4 0 0 1 3-1.5" stroke="#fff" stroke-opacity=".7"/><path d="M6.5 16.5L5 20.5h14l-1.5-4"/>`,
    pot: '<path d="M4 10h16v6a4.5 4.5 0 0 1-4.5 4.5h-7A4.5 4.5 0 0 1 4 16zM2 10h20M9 10V8.5a3 3 0 0 1 6 0V10"/><path d="M9 3.5c-.7 1 .7 1.8 0 3M13 3c-.7 1 .7 1.8 0 3" stroke-width="1.5"/>',
    salt: '<path d="M8 9.5h8l1 11H7z"/><path d="M8 9.5a4 4 0 0 1 8 0"/><path d="M10.5 5.8v.1M12 5v.1M13.5 5.8v.1" stroke-width="2"/><path d="M9.5 14h5"/>',
    // Las cloacas: el sobre con billete, el apretón de manos, la grúa del pelotazo y la huella (un cabo suelto)
    sobre: '<path d="M6.5 9.5V4h11v5.5"/><path d="M10 6.8h4"/><rect x="3" y="9" width="18" height="11" rx="2"/><path d="M3.6 10.4L12 16l8.4-5.6"/>',
    pacto: '<path d="M2.5 10.5L6 6.5l3.5 1.2M21.5 10.5L18 6.5l-4.5.3-4 3.2a1.4 1.4 0 0 0 1.8 2.1l2.7-1.6 4.5 4.5"/><path d="M2.5 10.5l4.3 5.2M17.5 15l-1 1.2M7 15.8l1.4 1.4a1.2 1.2 0 0 0 1.7-1.7M10.1 15.5l1.6 1.6a1.2 1.2 0 0 0 1.7-1.7M13.4 15.4l1.2 1.2a1.2 1.2 0 0 0 1.7-1.7l-1.6-1.6"/>',
    grua: '<path d="M7 20.5V3.5M3.5 6.5L7 3.5l14 3.5M7 7h14M18 7v4"/><rect x="16" y="11" width="4" height="3.2" rx=".6"/><path d="M7 11l3.5-4M7 15l3.5-4M3.5 20.5h8"/>',
    jamon: '<path d="M3 21h18M5.5 21V7.5M3.8 7.5h3.4"/><path d="M6.2 9l2.6 2.6"/><path d="M8.8 11.6c3.6-1.2 9 1.6 11 4.8 1.1 1.9-.1 3.4-2.4 3.1-4.6-.5-8.7-3.8-8.6-7.9z"/><path d="M10.8 13c1 2.4 3.4 4.4 6.4 5.2"/>',
    huella: '<path d="M5 8.2A8 8 0 0 1 19.6 9.5M4 12.5a9 9 0 0 1 .3-1.6M20 12.8v.7"/><path d="M7.6 19.8A9.4 9.4 0 0 1 6.8 16v-3a5.2 5.2 0 0 1 10.4 0v2.2M17 18.6c-.2.7-.5 1.4-.8 2"/><path d="M12 13v3c0 1.9.5 3.6 1.4 5M9.6 20.6a12 12 0 0 1-.4-3.6V13a2.8 2.8 0 0 1 5.6 0v2.6"/>',
    yate: '<path d="M2.5 15.5h19l-2.6 4.2a1.5 1.5 0 0 1-1.3.8H6.4a1.5 1.5 0 0 1-1.3-.8z"/><path d="M6 15.5V12h9.5l3 3.5"/><path d="M8.5 12V9h5l2 3"/><path d="M9.5 13.8h1.6M13 13.8h1.6"/><path d="M11 9V4.5"/>',
    // Brazalete de capitán (sustituye al «©» de emoji que salía en el móvil)
    captain: `<path d="M7 2.5v4.7M17 2.5v4.7M7 18.3v3.2M17 18.3v3.2"/><path d="M4.5 7.3c4.9 1.5 10.1 1.5 15 0v10.4c-4.9 1.5-10.1 1.5-15 0z" fill="${GOLD}" fill-opacity=".3" stroke="${GOLD}"/><path d="M14.4 10.5a2.9 2.9 0 1 0 0 4" stroke="${GOLD}" stroke-width="2.2"/>`,
    'arrow-up': `<path d="M12 20V5M6 11l6-6 6 6" stroke="${GREEN}" stroke-width="2.4"/>`,
    'arrow-down': `<path d="M12 4v15M6 13l6 6 6-6" stroke="${RED}" stroke-width="2.4"/>`
  };

  // Emoji → icono (sin el selector de variación U+FE0F). Excepción: los signos que también son letra normal (©)
  // solo se cambian cuando llevan el selector de emoji, que es cuando el sistema los pinta como emoji.
  const EMOJI = {
    '⚽': 'ball', '🧤': 'glove', '💨': 'whoosh', '🟨': 'card-y', '🟥': 'card-r', '🚑': 'med', '🏥': 'med', '🔁': 'sub', '⏸': 'pause', '▶': 'play',
    '🏁': 'finish', '📣': 'megaphone', '📢': 'megaphone', '🎙': 'mic', '⚠': 'warn', '🎯': 'target', '❌': 'x', '✅': 'check', '📺': 'tv',
    '🚫': 'ban', '⚖': 'scales', '🤼': 'clash', '🗣': 'speech', '📋': 'clipboard', '🚩': 'flag', '🔥': 'fire', '🅰': 'assist', '⏭': 'skip',
    '⚙': 'gear', '⇲': 'resize', '🌍': 'globe', '🌎': 'globe', '🏆': 'trophy', '⭐': 'star', '🌟': 'starglow', '✨': 'sparkle', '🔶': 'diamond',
    '👑': 'crown', '🎖': 'medal', '👁': 'eye', '👀': 'eye', '🌀': 'swirl', '🐯': 'claw', '🍖': 'grill', '🛌': 'bed', '🏨': 'hotel',
    '📈': 'chart', '🚪': 'door', '🧠': 'bulb', '💪': 'dumbbell', '🌱': 'sprout', '💼': 'briefcase', '🤝': 'pacto', '⚡': 'bolt',
    '😄': 'face-5', '🙂': 'face-4', '😐': 'face-3', '😕': 'face-2', '😠': 'face-1', '😡': 'face-1', '🧩': 'puzzle', '💰': 'coins',
    '🚀': 'rocket', '🩹': 'bandage', '🩺': 'stetho', '🏃': 'stopwatch', '🔭': 'binoculars', '🏛': 'bank', '📩': 'mail', '✉': 'mail',
    '📤': 'upload', '📥': 'download', '📰': 'news', '🎓': 'grad', '🚨': 'siren', '💉': 'syringe', '📱': 'phone', '🍸': 'cocktail',
    '🏟': 'stadium', '⚔': 'swords', '🔋': 'battery', '🎲': 'dice', '🔍': 'search', '💾': 'save', '🧭': 'compass', '🎵': 'music', '🔊': 'sound',
    '😏': 'f-smirk', '😅': 'f-sweat', '😎': 'f-cool', '😳': 'f-flushed', '🫡': 'f-salute', '😬': 'f-grimace', '😘': 'f-kiss', '🙄': 'f-roll', '😊': 'f-blush', '🙈': 'f-monkey', '😂': 'f-joy', '🤣': 'f-rofl', '😤': 'f-huff', '🤫': 'f-shush', '🤔': 'f-think', '😱': 'f-scream', '🫢': 'f-oops', '🥵': 'f-hot', '🤐': 'f-zip', '🧍': 'person', '🧓': 'elder', '👥': 'people', '💑': 'couple', '🧘': 'meditate', '👂': 'ear', '🦵': 'leg', '✋': 'hand', '🙌': 'hands-up', '🙏': 'pray', '👏': 'clap', '🖋': 'pen', '✍': 'pen', '✏': 'pencil', '📝': 'memo', '🎒': 'backpack', '📷': 'camera', '📸': 'camera-flash', '📻': 'radio', '🃏': 'joker', '🖼': 'frame', '💔': 'heart-broken', '🎥': 'movie', '❔': 'question', '❓': 'question', '💸': 'money-fly', '💥': 'boom', '📅': 'calendar', '☕': 'coffee', '📊': 'bars', '💣': 'bomb', '⛶': 'expand', '🔷': 'diamond-b', '💧': 'drop', '🌋': 'volcano', '🎭': 'masks', '↩': 'undo', '👕': 'shirt', '🪑': 'chair', '🏖': 'beach', '🌫': 'fog', '🎗': 'ribbon', '🧢': 'cap', '🎻': 'violin', '🧽': 'eraser', '🪣': 'bucket', '🧱': 'bricks', '🌶': 'chili', '🎉': 'party', '🕶': 'sunglasses', '🛍': 'bags', '🥂': 'toast', '🎩': 'tophat', '🍽': 'dinner', '🍻': 'beers', '🎮': 'gamepad', '♟': 'pawn', '🌅': 'sunrise', '🕯': 'candle', '📍': 'pin', '🛡': 'shield', '🔨': 'hammer', '🌡': 'thermo', '⌚': 'watch', '📞': 'phone-call', '🧯': 'extinguisher', '🛒': 'cart', '🏪': 'shop', '🏬': 'store', '💶': 'euro', '⛺': 'tent', '🏷': 'tag', '🔒': 'lock', '🔓': 'unlock', '☀': 'sun', '☁': 'cloud', '🌧': 'rain', '⛈': 'storm', '🌩': 'storm', '🌨': 'snow-cloud', '❄': 'snowflake', '🍃': 'leaves', '🏠': 'house', '👟': 'sneaker', '🥾': 'boot', '📯': 'whistle', '🪧': 'placard', '🧣': 'scarf', '🕷': 'spider', '🐺': 'wolf', '📐': 'set-square', '🏹': 'bow', '🦁': 'lion', '🐜': 'ant', '🦒': 'giraffe', '🗝': 'key', '🌊': 'wave', '🪵': 'log', '🚆': 'train', '🪡': 'needle', '🐝': 'bee', '🛸': 'ufo', '🎺': 'trumpet', '💦': 'sweat', '🔮': 'crystal', '🍲': 'pot', '🧂': 'salt', '⬆': 'arrow-up', '⬇': 'arrow-down', '🎤': 'mic', '❤': 'heart', '✔': 'check', '💡': 'bulb', '⏱': 'stopwatch', '🏅': 'medal', '🥇': 'medal', '🏋': 'dumbbell', '🏦': 'bank', '💬': 'speech', '♛': 'crown', '💫': 'swirl',
    '\u00a9\ufe0f': 'captain'
  };
  const keys = Object.keys(EMOJI).sort((a, b) => b.length - a.length).map(k => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const RE = new RegExp(`(?:${keys.join('|')})\\uFE0F?`, 'gu');
  const HAS = new RegExp(`(?:${keys.join('|')})`, 'u');

  const NS = 'http://www.w3.org/2000/svg';
  // Partes de color: se pueden teñir del color del sitio con la variable --ic-tint (en el Panel, todo en su cian;
  // en una tarjeta roja, todo rojo). Sin ella, cada icono lleva su color de siempre. Los blancos y las tintas
  // oscuras (detalles, contornos) se quedan como están para que el dibujo se siga leyendo.
  const hue = c => {
    const h = c.slice(1), f = h.length === 3 ? h.replace(/./g, x => x + x) : h;
    const r = parseInt(f.slice(0, 2), 16), g = parseInt(f.slice(2, 4), 16), b = parseInt(f.slice(4, 6), 16);
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
    return mx - mn > 40 && mx > 150;
  };
  const tintable = svg => svg.replace(/<(\w+)([^>]*?)(\/?)>/g, (m, tag, attrs, sl) => {
    let add = '';
    attrs = attrs.replace(/\s(fill|stroke)="(#[0-9a-fA-F]{3,6})"/g, (mm, k, c) => { if (!hue(c)) return mm; add += `${k}:var(--ic-tint,${c});`; return ''; });
    if (!add) return m;
    attrs = /\sstyle="/.test(attrs) ? attrs.replace(/\sstyle="/, ` style="${add}`) : attrs + ` style="${add}"`;
    return `<${tag}${attrs}${sl}>`;
  });
  function sprite() {
    if (document.getElementById('tl-icons')) return;
    const defs = Object.entries(I).map(([k, v]) =>
      `<symbol id="i-${k}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${tintable(v)}</symbol>`).join('');
    const holder = document.createElement('div');
    holder.innerHTML = `<svg id="tl-icons" xmlns="${NS}" aria-hidden="true" style="position:absolute;width:0;height:0;overflow:hidden">${defs}</svg>`;
    document.body.insertBefore(holder.firstChild, document.body.firstChild);
  }

  /** HTML de un icono. */
  function ic(name, cls) {
    return `<svg class="ic ic-${name}${cls ? ' ' + cls : ''}" aria-hidden="true" focusable="false"><use href="#i-${name}"></use></svg>`;
  }
  function node(name) {
    const s = document.createElementNS(NS, 'svg');
    s.setAttribute('class', `ic ic-${name}`);
    s.setAttribute('aria-hidden', 'true');
    s.setAttribute('focusable', 'false');
    const u = document.createElementNS(NS, 'use');
    u.setAttribute('href', `#i-${name}`);
    s.appendChild(u);
    return s;
  }
  const name = m => EMOJI[m] || EMOJI[m.replace(/️/g, '')];
  /** Cambia los emojis de un texto HTML por iconos. */
  const swap = html => String(html).replace(RE, m => (name(m) ? ic(name(m)) : m));

  // ---- Sustitución automática en la página
  const SKIP = new Set(['SCRIPT', 'STYLE', 'TEXTAREA', 'INPUT', 'CANVAS', 'NOSCRIPT']);
  const PLAIN = new Set(['OPTION', 'TITLE']);
  function fixText(t) {
    const s = t.data, p = t.parentNode;
    if (!p || !HAS.test(s) || SKIP.has(p.nodeName)) return;
    if (PLAIN.has(p.nodeName)) { t.data = s.replace(RE, '').replace(/^\s+/, ''); return; }
    if (p.closest && p.closest('svg, [data-noic]')) return;
    const frag = document.createDocumentFragment();
    let last = 0;
    s.replace(RE, (m, off) => {
      const n = name(m);
      if (!n) return m;
      if (off > last) frag.appendChild(document.createTextNode(s.slice(last, off)));
      frag.appendChild(node(n));
      last = off + m.length;
      return m;
    });
    if (!last) return;
    if (last < s.length) frag.appendChild(document.createTextNode(s.slice(last)));
    p.replaceChild(frag, t);
  }
  function scan(root) {
    if (!root) return;
    if (root.nodeType === 3) { fixText(root); return; }
    if (root.nodeType !== 1 || SKIP.has(root.nodeName) || root.namespaceURI === NS) return;
    if (!HAS.test(root.textContent || '')) return;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const list = [];
    while (w.nextNode()) if (HAS.test(w.currentNode.data)) list.push(w.currentNode);
    list.forEach(fixText);
  }
  function start() {
    sprite();
    scan(document.body);
    new MutationObserver(ms => {
      for (const m of ms) {
        if (m.type === 'characterData') fixText(m.target);
        else m.addedNodes.forEach(scan);
      }
    }).observe(document.body, { childList: true, subtree: true, characterData: true });
  }
  if (document.body) start();
  else document.addEventListener('DOMContentLoaded', start);

  TL.Icons = { I, EMOJI, ic, swap, scan };
  TL.ic = ic;
})();
