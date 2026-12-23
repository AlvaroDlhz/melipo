// Iconos del menú: trazos de 24 × 24, todos con el mismo grosor.
const TRAZOS: Record<string, string> = {
  panorama: '<path d="M4 4v16h16M8 16v-4M12.5 16V8M17 16v-6"/>',
  municipio: '<path d="M12 21s-7-5.7-7-11a7 7 0 0 1 14 0c0 5.3-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
  poder: '<path d="M4 20h16M6 20V10m4 10V10m4 10V10m4 10V10M3.5 10h17L12 4z"/>',
  presupuesto: '<path d="M4 7.5h14a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h11M16 13.8h.01"/>',
  contratos: '<path d="M7 3h7l4 4v14H7zM14 3v4h4M10 12h5M10 16h5"/>',
  regalias: '<path d="M12 3 7 21M12 3l5 18M9.5 12h5M8.3 16.5h7.4M4 21h16"/>',
  elecciones: '<path d="M4 12h16v8H4zM8 12V4h8v8M10.5 7.5l1.2 1.2L14 6.5"/>',
  promesas: '<path d="m4 6.5 1.5 1.5L8 5.5M4 13.5 5.5 15 8 12.5M11.5 7H20M11.5 14H20M11.5 19H16"/>',
  participa: '<path d="M4 10v4h3l8 4.5v-13L7 10zM18.5 9.5a4 4 0 0 1 0 5M8 14.5 9.5 20"/>',
  general: '<path d="M4 18a8.5 8.5 0 1 1 16 0M12 15l4-5"/><circle cx="12" cy="15.5" r="1"/>',
  energia: '<path d="M13 3 5 14h6l-1 7 8-11h-6z"/>',
  agua: '<path d="M12 3.5s6.5 6.5 6.5 11a6.5 6.5 0 0 1-13 0c0-4.5 6.5-11 6.5-11z"/>',
  educacion: '<path d="M12 6.5C10 5 7 4.5 4 4.5V18c3 0 6 .5 8 2 2-1.5 5-2 8-2V4.5c-3 0-6 .5-8 2zM12 6.5V20"/>',
  salud: '<path d="M9.5 4h5v5.5H20v5h-5.5V20h-5v-5.5H4v-5h5.5z"/>',
  economia: '<path d="m4 17 5.5-5.5 4 4L20 9M15 8.5h5v5"/>',
  pobreza: '<path d="M4 11.5 12 5l8 6.5M6 10v10h12V10M10 20v-5.5h4V20"/>',
  seguridad: '<path d="M12 3.5 5 6v6c0 4.5 3 7 7 8.5 4-1.5 7-4 7-8.5V6z"/>',
  ambiente: '<path d="M5 19C5 10 10 5 20 5c0 9-4.5 13-10 13-2 0-3.5-1-3.5-1M5 20c1-4 4-7 8-9"/>',
  conectividad: '<path d="M3.5 9.5a12.5 12.5 0 0 1 17 0M6.5 13a8 8 0 0 1 11 0M9.5 16.3a3.7 3.7 0 0 1 5 0M12 19.5h.01"/>',
  fuentes: '<ellipse cx="12" cy="6" rx="7" ry="2.5"/><path d="M5 6v12c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5V6M5 12c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5"/>',
};

export const icono = (id: string) =>
  `<svg viewBox="0 0 24 24" class="size-4.5 shrink-0" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${TRAZOS[id]!}</svg>`;
