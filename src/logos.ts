import type { Credito } from './secciones/partidos.datos';

/** Los logos tienen colores propios: van siempre sobre el mismo fondo claro. */
export const logo = (tipo: 'partido' | 'oficina', id: string, clase: string, alt = '') =>
  `<span class="inline-grid shrink-0 grid-cols-[100%] grid-rows-[100%] overflow-hidden rounded-control bg-white ${clase}"><img src="./simbolos/${tipo}/${id}.webp" alt="${alt}" loading="lazy" decoding="async" class="size-full object-contain" /></span>`;

export const credito = (c: Credito) => `<a class="enlace" href="${c.pagina}" target="_blank" rel="noreferrer">${c.autor}, ${c.licencia}<span class="sr-only"> (otra pestaña)</span></a>`;

/** Logos de oficinas con licencia libre en Commons. Las que no tienen no aparecen. */
export interface Oficina extends Credito { id: string; nombre: string; cargos: string[] }
export const oficinas: Oficina[] = [
  { id: 'presidencia', nombre: 'Presidencia de la República', cargos: ['presidencia'], autor: "Angel paez", licencia: "dominio público", pagina: "https://commons.wikimedia.org/wiki/File:Seal_of_the_President_of_Colombia.svg" },
  { id: 'vicepresidencia', nombre: 'Vicepresidencia', cargos: ['vicepresidencia'], autor: "Gobierno de Colombia", licencia: "dominio público", pagina: "https://commons.wikimedia.org/wiki/File:Vicepresidencia_de_Colombia_(2023).svg" },
  { id: 'senado', nombre: 'Senado', cargos: ['senado'], autor: "Senado de Colombia", licencia: "dominio público", pagina: "https://commons.wikimedia.org/wiki/File:Logo_Senado_de_Colombia.png" },
  { id: 'congreso', nombre: 'Congreso de la República', cargos: ['camara'], autor: "Congreso de Colombia", licencia: "dominio público", pagina: "https://commons.wikimedia.org/wiki/File:Logo_Congreso_de_Colombia.png" },
  { id: 'rama-judicial', nombre: 'Rama Judicial', cargos: ['constitucional', 'suprema', 'consejo-estado', 'judicatura'], autor: "Rama Judicial de Colombia", licencia: "CC0", pagina: "https://commons.wikimedia.org/wiki/File:Rama_Judicial_de_Colombia.png" },
  { id: 'fiscalia', nombre: 'Fiscalía', cargos: ['fiscalia'], autor: "Fiscalía General de la Nación", licencia: "CC BY-SA 4.0", pagina: "https://commons.wikimedia.org/wiki/File:Fiscal%C3%ADa_General_de_la_Naci%C3%B3n_(Colombia)_logo.svg" },
  { id: 'procuraduria', nombre: 'Procuraduría', cargos: ['procuraduria'], autor: "Shadowxfox y Daniel Alejandro López Gil", licencia: "CC BY-SA 4.0", pagina: "https://commons.wikimedia.org/wiki/File:Procuradur%C3%ADa_General_de_Colombia.svg" },
  { id: 'contraloria', nombre: 'Contraloría', cargos: ['contraloria'], autor: "Contraloría General de la República", licencia: "dominio público", pagina: "https://commons.wikimedia.org/wiki/File:Contralor%C3%ADa_2.png" },
  { id: 'cne', nombre: 'Consejo Nacional Electoral', cargos: ['cne'], autor: "Senix", licencia: "dominio público", pagina: "https://commons.wikimedia.org/wiki/File:Consejo_Nacional_Electoral.png" },
];
export const oficinaDe = (cargo: string) => oficinas.find((o) => o.cargos.includes(cargo));

// Emblemas dibujados para los partidos inventados: en gris, para no parecerse a ninguno real.
const EMBLEMAS: Record<string, string> = {
  'Partido Cauce': '<path d="M4 8c3-3 5 3 8 0s5 3 8 0M4 12.5c3-3 5 3 8 0s5 3 8 0M4 17c3-3 5 3 8 0s5 3 8 0" />',
  'Movimiento Brújula': '<circle cx="12" cy="12" r="8.5" /><path d="m15.5 8.5-2 5-5 2 2-5z" />',
  'Movimiento Faro': '<path d="M9.5 9h5l1.5 11H8zM9.5 9V5.5h5V9M9 14h6M3 5l3 1M3 9.5l3-1M21 5l-3 1M21 9.5l-3-1" />',
  'Unión Alameda': '<circle cx="7" cy="9" r="3.5" /><circle cx="17" cy="9" r="3.5" /><path d="M7 9v11M17 9v11M3 20h18" />',
};
export const conEmblema = (partido: string) =>
  `<span class="inline-flex items-center gap-1.5 align-bottom"><svg viewBox="0 0 24 24" class="size-5 shrink-0" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${EMBLEMAS[partido] ?? ''}</svg>${partido}</span>`;
