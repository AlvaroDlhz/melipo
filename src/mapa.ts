import { geoMercator, geoPath } from 'd3-geo';
import type { Feature, FeatureCollection } from 'geojson';
import crudo from './datos/mapa.json';
import { aparece } from './movimiento';

const ANCHO = 620;
const ALTO = 760;
const SAN_ANDRES = '88';
const NS = 'http://www.w3.org/2000/svg';
const MARCO = 'M20 16h84a4 4 0 0 1 4 4v112a4 4 0 0 1-4 4H20a4 4 0 0 1-4-4V20a4 4 0 0 1 4-4z';

function crear<K extends keyof SVGElementTagNameMap>(tipo: K, atributos: Record<string, string | number>): SVGElementTagNameMap[K] {
  const el = document.createElementNS(NS, tipo);
  for (const [k, v] of Object.entries(atributos)) el.setAttribute(k, String(v));
  return el;
}

/** d3 espera los anillos exteriores en sentido horario; GeoJSON los trae al revés. */
function girar(f: Feature): Feature {
  const g = f.geometry;
  if (g.type === 'Polygon') return { ...f, geometry: { ...g, coordinates: g.coordinates.map((a) => orientar(a)) } };
  if (g.type === 'MultiPolygon')
    return { ...f, geometry: { ...g, coordinates: g.coordinates.map((p) => p.map((a, i) => orientar(a, i > 0))) } };
  return f;
}
function orientar(anillo: number[][], hueco = false): number[][] {
  let area = 0;
  for (let i = 1; i < anillo.length; i++) {
    const [x1, y1] = anillo[i - 1]!, [x2, y2] = anillo[i]!;
    area += (x2! - x1!) * (y2! + y1!);
  }
  const horario = area > 0;
  return horario === !hueco ? anillo : [...anillo].reverse();
}

const zonas = (crudo as FeatureCollection).features.map(girar);
const coleccion = (f: Feature[]): FeatureCollection => ({ type: 'FeatureCollection', features: f });

export function crearMapa(alElegir: (codigo: string) => void, alPasar: (codigo: string | null, e?: PointerEvent) => void) {
  const svg = crear('svg', { viewBox: `0 0 ${ANCHO} ${ALTO}`, role: 'img', class: 'mx-auto h-auto max-h-[78vh] w-full' });

  // "Sin dato" se distingue por la trama, no por ser otro gris.
  const trama = crear('pattern', { id: 'trama', width: 4.5, height: 4.5, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' });
  trama.append(crear('rect', { width: 1.4, height: 4.5, fill: 'var(--color-tinta-3)' }));
  const definiciones = crear('defs', {});
  definiciones.append(trama);
  svg.append(definiciones);

  const caminos = new Map<string, { zona: SVGPathElement; trama: SVGPathElement; contorno: string }>();
  const escuchar = (el: SVGElement, codigo: string) => {
    el.addEventListener('click', () => alElegir(codigo));
    el.addEventListener('pointermove', (e) => { resaltar(codigo); alPasar(codigo, e); });
    el.addEventListener('pointerleave', () => { resaltar(null); alPasar(null); });
  };
  const dibujar = (f: Feature, trazo: string | null) => {
    const codigo = String(f.properties!.codigo);
    const esIsla = codigo === SAN_ANDRES;
    const d = trazo ?? '';
    const zona = crear('path', { d, class: esIsla ? 'depto isla' : 'depto' });
    const rayas = crear('path', { d, class: esIsla ? 'trama isla' : 'trama' });
    escuchar(zona, codigo);
    caminos.set(codigo, { zona, trama: rayas, contorno: esIsla ? MARCO : d });
    svg.append(zona, rayas);
  };

  const tierra = zonas.filter((f) => f.properties!.codigo !== SAN_ANDRES);
  const camino = geoPath(geoMercator().fitExtent([[8, 8], [ANCHO - 8, ALTO - 8]], coleccion(tierra)));
  for (const f of tierra) dibujar(f, camino(f));

  // San Andrés está a 700 km de la costa: va en un recuadro aparte, ampliado.
  const isla = zonas.find((f) => f.properties!.codigo === SAN_ANDRES)!;
  const marco = crear('path', { d: MARCO, class: 'marco' });
  escuchar(marco, SAN_ANDRES);
  svg.append(marco);
  dibujar(isla, geoPath(geoMercator().fitExtent([[26, 26], [98, 108]], isla))(isla));
  const texto = crear('text', { x: 62, y: 128, 'text-anchor': 'middle', 'font-size': 12, fill: 'var(--color-tinta-3)', 'pointer-events': 'none' });
  texto.textContent = 'San Andrés';
  svg.append(texto);

  // Línea blanca con borde negro: se ve igual sobre un gris claro que oscuro.
  const contorno = (clase: string) => {
    const lineas = ['borde', 'anillo'].map((c) => crear('path', { class: `contorno ${c} ${clase}` }));
    svg.append(...lineas);
    let actual: string | null = null;
    return (codigo: string | null) => {
      if (codigo === actual) return;
      actual = codigo;
      for (const l of lineas) {
        l.classList.toggle('visible', codigo !== null);
        // Al quitarlo se conserva la forma, para que se desvanezca en su sitio.
        if (codigo) {
          l.setAttribute('d', caminos.get(codigo)!.contorno);
          aparece(l);
        }
      }
    };
  };
  // El elegido se crea después para quedar encima.
  const resaltar = contorno('cerca');
  const marcar = contorno('elegido');

  return {
    svg,
    /** `color` devuelve null cuando no hay dato. */
    pintar(color: (codigo: string) => string | null, elegido: string | null, etiqueta: string) {
      svg.setAttribute('aria-label', etiqueta);
      for (const [c, { zona, trama }] of caminos) {
        const tono = color(c);
        zona.style.color = tono ?? 'var(--color-panel)';
        trama.classList.toggle('visible', tono === null);
      }
      marcar(elegido);
    },
    resaltar,
  };
}
