// Un mapa que se pulsa: sirve para todos los niveles, del país a los pueblos.
// La lista que va a su lado hace lo mismo con teclado y lector de pantalla.
import { geoMercator } from 'd3-geo';
import type { FeatureCollection, Position } from 'geojson';
import crudo from '../datos/mapa.json';
import { seguro } from './base';
import type { Forma } from './territorio';

export interface Zona { codigo: string; nombre: string; forma: Forma; tono?: string; rotulo?: string; /** Su nombre se escribe aunque no quepa. */ fijo?: boolean }
export interface Punto { codigo: string; nombre: string; en: Position; principal?: boolean; actual?: boolean }
export interface Dibujo {
  zonas: Zona[];
  puntos?: Punto[];
  /** Vecinos, solo para situarse: no se pulsan. */
  fondo?: Forma[];
  /** Zonas que van en un recuadro porque están lejos del resto. */
  aparte?: Zona;
  /** Las zonas también se pulsan (en un municipio, solo sus pueblos). */
  pulsables?: boolean;
  etiqueta: string;
}

const ANCHO = 620, ALTO = 720;
export const formaDepto = new Map((crudo as FeatureCollection).features.map((f) => [String(f.properties!.codigo),
  (f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.type === 'MultiPolygon' ? f.geometry.coordinates : []) as Forma]));

type Proyeccion = (p: Position) => [number, number];
function encajar(formas: Forma[], [x0, y0, x1, y1]: number[]): Proyeccion {
  // Se encajan los puntos sueltos: así no importa el sentido de los anillos.
  const p = geoMercator().fitExtent([[x0!, y0!], [x1!, y1!]], { type: 'MultiPoint', coordinates: formas.flat(3) });
  return (c) => p([c[0]!, c[1]!])!;
}
const trazo = (f: Forma, p: Proyeccion) => f.map((pol) => pol.map((a) => `M${a.map((c) => p(c).map((n) => n.toFixed(1)).join(' ')).join('L')}Z`).join('')).join('');

/** Dónde escribir el nombre: el centro del trozo más grande. */
function centro(f: Forma, p: Proyeccion) {
  let mejor = { area: 0, x: 0, y: 0, ancho: 0 };
  for (const pol of f) {
    const a = pol[0]!.map(p);
    let area = 0, x = 0, y = 0;
    for (let i = 1; i < a.length; i++) {
      const [x1, y1] = a[i - 1]!, [x2, y2] = a[i]!, k = x1 * y2 - x2 * y1;
      area += k; x += (x1 + x2) * k; y += (y1 + y2) * k;
    }
    const xs = a.map((q) => q[0]);
    if (Math.abs(area) > Math.abs(mejor.area)) mejor = { area, x: x / (3 * area), y: y / (3 * area), ancho: Math.max(...xs) - Math.min(...xs) };
  }
  return mejor;
}
const rotulo = (x: number, y: number, texto: string, tamano = 20, ancla = 'middle') =>
  `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="${ancla}" font-size="${tamano}" class="rotulo">${seguro(texto)}</text>`;

export function dibujar(d: Dibujo): string {
  const formas = d.zonas.map((z) => z.forma);
  const p = encajar(formas, [14, 14, ANCHO - 14, ALTO - 14]);
  const zona = (z: Zona, q: Proyeccion) => {
    const c = centro(z.forma, q);
    // Lo muy pequeño (islas) se engorda con un trazo de su mismo color.
    const mini = Math.abs(c.area) / 2 < 350;
    return `<path d="${trazo(z.forma, q)}" fill-rule="evenodd" class="zona${mini ? ' mini' : ''}${d.pulsables === false ? ' quieta' : ''}" ${d.pulsables === false ? '' : `data-lugar="${z.codigo}" data-nombre="${seguro(z.nombre)}"`} style="--tono:${z.tono ?? '#3a3a3a'}" />`;
  };
  // Primero los fijos (la capital) y los más grandes; el que no cabe o pisa a otro no se
  // escribe: se lee al pasar por encima y en la lista.
  const porRotulo = Map.groupBy(d.zonas.filter((z) => z.rotulo), (z) => z.rotulo!);
  const puntosEn = (d.puntos ?? []).filter((q) => q.principal).map((q) => p(q.en));
  const ocupado: [number, number, number, number][] = [];
  const nombres = [...porRotulo].map(([texto, zs]) => {
    const cs = zs.map((z) => centro(z.forma, p)), area = cs.reduce((t, c) => t + Math.abs(c.area), 0);
    const media = (k: 'x' | 'y') => cs.reduce((t, c) => t + c[k] * Math.abs(c.area), 0) / area;
    return { texto, area, x: media('x'), y: media('y'), cabe: Math.max(...cs.map((c) => c.ancho)), fijo: zs.some((z) => z.fijo) || d.zonas.length <= 6 };
  }).sort((a, b) => Number(b.fijo) - Number(a.fijo) || b.area - a.area).map((n) => {
    const letra = 28, ancho = n.texto.length * letra * 0.56;
    if (!n.fijo && ancho > n.cabe * 1.15) return '';
    // Junto a una isla y no encima, que la taparía.
    const alLado = ancho > n.cabe * 2 && d.zonas.length <= 6;
    const x = alLado ? n.x + (n.x < ANCHO / 2 ? 1 : -1) * (n.cabe / 2 + 14 + ancho / 2) : Math.max(ancho / 2 + 4, Math.min(n.x, ANCHO - ancho / 2 - 4));
    // Si una capital cae debajo del nombre, se escribe un poco más abajo o más arriba.
    for (const y of [n.y, n.y + 26, n.y - 26]) {
      const caja: [number, number, number, number] = [x - ancho / 2, y - letra * 0.6, x + ancho / 2, y + letra * 0.6];
      if (ocupado.some((o) => caja[0] < o[2] && caja[2] > o[0] && caja[1] < o[3] && caja[3] > o[1])) continue;
      if (puntosEn.some(([px, py]) => px > caja[0] - 8 && px < caja[2] + 8 && py > caja[1] - 4 && py < caja[3] + 4)) continue;
      ocupado.push(caja);
      return rotulo(x, y + 9, n.texto, letra);
    }
    return '';
  });
  const puntos = (d.puntos ?? []).map((q) => {
    const [x, y] = p(q.en);
    const r = q.actual ? 13 : q.principal ? 10 : 6.5;
    return `<g data-lugar="${q.codigo}" data-nombre="${seguro(q.nombre)}" class="punto${q.actual ? ' actual' : ''}${q.principal ? ' principal' : ''}"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="20" fill="transparent" /><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" class="marca" /></g>`;
  });
  const destacados = (d.puntos ?? []).filter((q) => q.actual || (q.principal && d.puntos!.filter((o) => o.principal).length === 1)).map((q) => {
    const [x, y] = p(q.en);
    const derecha = x < ANCHO * 0.6;
    return rotulo(x + (derecha ? 20 : -20), y + 9, q.nombre, 28, derecha ? 'start' : 'end');
  });
  const isla = d.aparte && `<rect x="16" y="16" width="128" height="150" rx="6" class="marco-isla" data-lugar="${d.aparte.codigo}" data-nombre="${seguro(d.aparte.nombre)}" />${zona(d.aparte, encajar([d.aparte.forma], [46, 34, 114, 122]))}${rotulo(80, 155, d.aparte.rotulo!, 26)}`;
  return `<svg viewBox="0 0 ${ANCHO} ${ALTO}" role="img" aria-label="${seguro(d.etiqueta)}" class="mapa-niveles mx-auto block h-auto max-h-[60vh] w-full">
    ${(d.fondo ?? []).map((f) => `<path d="${trazo(f, p)}" fill-rule="evenodd" class="vecino" />`).join('')}
    ${d.zonas.map((z) => zona(z, p)).join('')}${isla ?? ''}${nombres.join('')}${puntos.join('')}${destacados.join('')}</svg>`;
}
