import { geoMercator, geoPath } from 'd3-geo';
import type { Feature, FeatureCollection } from 'geojson';
import crudo from './datos/mapa.json';

const ANCHO = 620;
const ALTO = 760;
const SAN_ANDRES = '88';
const NS = 'http://www.w3.org/2000/svg';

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
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', `0 0 ${ANCHO} ${ALTO}`);
  svg.setAttribute('role', 'img');
  svg.setAttribute('class', 'mx-auto h-auto max-h-[78vh] w-full');

  const caminos = new Map<string, SVGPathElement>();
  const dibujar = (f: Feature, d: string | null) => {
    const p = document.createElementNS(NS, 'path');
    const codigo = String(f.properties!.codigo);
    p.setAttribute('d', d ?? '');
    p.setAttribute('class', codigo === SAN_ANDRES ? 'depto isla' : 'depto');
    p.addEventListener('click', () => alElegir(codigo));
    p.addEventListener('pointermove', (e) => alPasar(codigo, e));
    p.addEventListener('pointerleave', () => alPasar(null));
    caminos.set(codigo, p);
    svg.append(p);
  };

  const tierra = zonas.filter((f) => f.properties!.codigo !== SAN_ANDRES);
  const camino = geoPath(geoMercator().fitExtent([[8, 8], [ANCHO - 8, ALTO - 8]], coleccion(tierra)));
  for (const f of tierra) dibujar(f, camino(f));

  // San Andrés está a 700 km de la costa: va en un recuadro aparte, ampliado.
  const isla = zonas.find((f) => f.properties!.codigo === SAN_ANDRES)!;
  const marco = document.createElementNS(NS, 'rect');
  for (const [k, v] of Object.entries({ x: 16, y: 16, width: 92, height: 120, rx: 4, class: 'marco' }))
    marco.setAttribute(k, String(v));
  marco.addEventListener('click', () => alElegir(SAN_ANDRES));
  marco.addEventListener('pointermove', (e) => alPasar(SAN_ANDRES, e));
  marco.addEventListener('pointerleave', () => alPasar(null));
  svg.append(marco);
  dibujar(isla, geoPath(geoMercator().fitExtent([[26, 26], [98, 108]], isla))(isla));
  const texto = document.createElementNS(NS, 'text');
  for (const [k, v] of Object.entries({ x: 62, y: 128, 'text-anchor': 'middle', 'font-size': 12, fill: 'var(--color-tinta-2)', 'pointer-events': 'none' }))
    texto.setAttribute(k, String(v));
  texto.textContent = 'San Andrés';
  svg.append(texto);

  return {
    svg,
    pintar(color: (codigo: string) => string, elegido: string | null, etiqueta: string) {
      svg.setAttribute('aria-label', etiqueta);
      for (const [c, p] of caminos) {
        p.style.fill = p.style.color = color(c);
        p.classList.toggle('elegido', c === elegido);
      }
      const p = elegido && elegido !== SAN_ANDRES && caminos.get(elegido);
      if (p) svg.append(p); // encima, para que se vea todo el borde
    },
    resaltar(codigo: string | null) {
      for (const [c, p] of caminos) p.classList.toggle('cerca', c === codigo);
    },
  };
}
