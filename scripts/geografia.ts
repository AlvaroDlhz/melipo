// Genera los mapas de municipios y pueblos: src/datos/municipios.json (índice) y
// src/datos/geo/<departamento>.json (límites y centros poblados, se cargan al abrirlos).
// Uso: bun run geografia
//
// Límites: geoBoundaries (CC BY 4.0), a partir del Marco Geoestadístico del DANE.
// Códigos, coordenadas y población: DANE y MinTIC, en datos.gov.co.
import { mkdir } from 'node:fs/promises';
import type { FeatureCollection, MultiPolygon, Polygon } from 'geojson';

type Fila = Record<string, string>;
type Punto = [number, number];
type Anillo = Punto[];

const json = async <T>(url: string): Promise<T> => {
  const r = await fetch(url, { signal: AbortSignal.timeout(120_000) });
  if (!r.ok) throw new Error(`HTTP ${r.status} en ${url}`);
  return (await r.json()) as T;
};
const abiertos = (id: string, consulta: Record<string, string> = {}) =>
  json<Fila[]>(`https://www.datos.gov.co/resource/${id}.json?` + new URLSearchParams({ $limit: '20000', ...consulta }));

const ficha = await json<{ simplifiedGeometryGeoJSON: string }>('https://www.geoboundaries.org/api/current/gbOpen/COL/ADM2/');
const [limites, mpios, centros, poblacion] = await Promise.all([
  json<FeatureCollection<Polygon | MultiPolygon>>(ficha.simplifiedGeometryGeoJSON),
  abiertos('gdxc-w37w'),
  abiertos('xaxy-8nri'),
  abiertos('tvzi-ba2g', { $where: "trimestre='4' and anno='2025'", $select: 'codigo_dane_municipio,poblacion_dane' }),
]);

// Coma decimal; alguna fila trae además coma de miles («-75,581,775»).
const num = (s: string) => Number(s.replace(',', '.').replaceAll(',', ''));
const redondo = (n: number) => Math.round(n * 1000) / 1000;
const MENORES = new Set(['de', 'del', 'la', 'las', 'los', 'el', 'y', 'e', 'en']);
/** «SAN JOSÉ DEL GUAVIARE» → «San José del Guaviare». */
const nombre = (s: string) =>
  s.trim().toLowerCase().replace(/\s+/g, ' ').split(' ').map((p, i) => (i && MENORES.has(p) ? p : p.replace(/^([("«-]*)(\p{L})/u, (_, a, b) => a + b.toUpperCase()))).join(' ')
    .replace(/, D\.c\.$/i, '');

// --- Qué polígono es cada municipio: el que contiene su cabecera ---
const dentroDe = ([x, y]: Punto, a: number[][]) => {
  let si = false;
  for (let i = 0, j = a.length - 1; i < a.length; j = i++) {
    const [xi, yi] = a[i]!, [xj, yj] = a[j]!;
    if (yi! > y !== yj! > y && x < ((xj! - xi!) * (y - yi!)) / (yj! - yi!) + xi!) si = !si;
  }
  return si;
};
const poligonos = (g: Polygon | MultiPolygon) => (g.type === 'Polygon' ? [g.coordinates] : g.coordinates);
const clave = (s: string) => s.normalize('NFD').replace(/[^a-zA-Z]/g, '').toLowerCase();
const distancia = (p: Punto, g: Polygon | MultiPolygon) => poligonos(g).flat(2).reduce((m, [x, y]) => Math.min(m, (x! - p[0]) ** 2 + (y! - p[1]) ** 2), Infinity);

const libres = new Set(limites.features);
const forma = new Map<string, Polygon | MultiPolygon>();
const pendientes: Fila[] = [];
const distintos: string[] = [];
// Lo que el cruce por coordenadas no resuelve: cabeceras junto al límite, un municipio
// posterior a estos límites (Belén de Bajirá) y uno que absorbió a otro (Barrancominas).
const POR_NOMBRE: Record<string, string> = { '13440': 'Margarita', '47318': 'Guamal', '27615': 'Riosucio' };
const SIN_LIMITES = new Set(['27493']);
const deNombre = (nombre: string, p: Punto) =>
  [...libres].filter((x) => x.properties!.shapeName === nombre).sort((a, b) => distancia(p, a.geometry) - distancia(p, b.geometry))[0]!;
for (const m of mpios.filter((x) => POR_NOMBRE[x.cod_mpio!])) {
  const f = deNombre(POR_NOMBRE[m.cod_mpio!]!, [num(m.longitud!), num(m.latitud!)]);
  forma.set(m.cod_mpio!, f.geometry);
  libres.delete(f);
}
for (const m of mpios) {
  if (forma.has(m.cod_mpio!) || SIN_LIMITES.has(m.cod_mpio!)) continue;
  const p: Punto = [num(m.longitud!), num(m.latitud!)];
  const f = [...libres].find((x) => poligonos(x.geometry).some((pol) => dentroDe(p, pol[0]!) && !pol.slice(1).some((h) => dentroDe(p, h))));
  if (f) {
    if (clave(f.properties!.shapeName) !== clave(m.nom_mpio!)) distintos.push(`${m.cod_mpio} ${m.nom_mpio} ≠ ${f.properties!.shapeName}`);
    forma.set(m.cod_mpio!, f.geometry); libres.delete(f); }
  else pendientes.push(m);
}
// Cabeceras en la costa o en un borde: el polígono libre más cercano.
for (const m of pendientes) {
  const p: Punto = [num(m.longitud!), num(m.latitud!)];
  const f = [...libres].sort((a, b) => distancia(p, a.geometry) - distancia(p, b.geometry))[0];
  if (!f) throw new Error(`Sin límites: ${m.nom_mpio}`);
  console.log(`Por cercanía: ${m.nom_mpio} → ${f.properties!.shapeName}`);
  forma.set(m.cod_mpio!, f.geometry);
  libres.delete(f);
}

const absorbido = deNombre('Mapiripana', [-70, 2.8]);
forma.set('94343', { type: 'MultiPolygon', coordinates: [...poligonos(forma.get('94343')!), ...poligonos(absorbido.geometry)] });
libres.delete(absorbido);
if (libres.size) throw new Error(`Límites sin municipio: ${[...libres].map((f) => f.properties!.shapeName)}`);
if (distintos.length) console.log(`Nombre distinto en las dos fuentes (${distintos.length}):\n${distintos.join('\n')}`);

// --- Simplificar por tramos compartidos, para que los vecinos sigan encajando ---
const id = (p: number[]) => `${p[0]},${p[1]}`;
const vecinos = new Map<string, Set<string>>();
const anillos = (g: Polygon | MultiPolygon) => poligonos(g).flat() as Anillo[];
for (const g of forma.values()) for (const r of anillos(g)) for (let i = 0; i < r.length - 1; i++) {
  const a = id(r[i]!), b = id(r[i + 1]!);
  (vecinos.get(a) ?? vecinos.set(a, new Set()).get(a)!).add(b);
  (vecinos.get(b) ?? vecinos.set(b, new Set()).get(b)!).add(a);
}
const esNudo = (p: Punto) => vecinos.get(id(p))!.size !== 2;
function douglas(l: Anillo, tolerancia: number): Anillo {
  if (l.length < 3) return l;
  const [x1, y1] = l[0]!, [x2, y2] = l.at(-1)!;
  const largo = Math.hypot(x2 - x1, y2 - y1);
  let peor = 0, en = 0;
  for (let i = 1; i < l.length - 1; i++) {
    const [x, y] = l[i]!;
    const d = largo ? Math.abs((x2 - x1) * (y1 - y) - (x1 - x) * (y2 - y1)) / largo : Math.hypot(x - x1, y - y1);
    if (d > peor) { peor = d; en = i; }
  }
  return peor <= tolerancia ? [l[0]!, l.at(-1)!] : [...douglas(l.slice(0, en + 1), tolerancia).slice(0, -1), ...douglas(l.slice(en), tolerancia)];
}
/** El mismo tramo se simplifica siempre en el mismo sentido, venga del municipio que venga. */
function tramo(l: Anillo): Anillo {
  const alReves = id(l[0]!) > id(l.at(-1)!);
  const r = douglas(alReves ? [...l].reverse() : l, 0.0025);
  return alReves ? r.reverse() : r;
}
function simplificar(r: Anillo): Anillo {
  let abierto = r.slice(0, -1);
  // Sin nudos (una isla, un enclave): se empieza por el punto menor, igual en ambos lados.
  let inicio = abierto.findIndex(esNudo);
  if (inicio < 0) inicio = abierto.reduce((m, p, i) => (id(p) < id(abierto[m]!) ? i : m), 0);
  abierto = [...abierto.slice(inicio), ...abierto.slice(0, inicio)];
  const cortes = abierto.flatMap((p, i) => (i === 0 || esNudo(p) ? [i] : []));
  if (cortes.length === 1) cortes.push(Math.floor(abierto.length / 2));
  const cerrado = [...abierto, abierto[0]!];
  const s = cortes.flatMap((c, i) => tramo(cerrado.slice(c, (cortes[i + 1] ?? abierto.length) + 1)).slice(0, -1));
  const limpio = s.map(([x, y]): Punto => [redondo(x), redondo(y)]).filter((p, i, t) => i === 0 || id(p) !== id(t[i - 1]!));
  return limpio.length < 3 ? [] : [...limpio, limpio[0]!];
}

/** Como los llama la gente. */
const CORTOS: Record<string, string> = { '13001': 'Cartagena', '13468': 'Mompox', '52835': 'Tumaco', '54001': 'Cúcuta', '76001': 'Cali', '76111': 'Buga', '25843': 'Ubaté' };
const habitantes = new Map(poblacion.map((p) => [p.codigo_dane_municipio!.padStart(5, '0'), Number(p.poblacion_dane)]));
const indice = mpios
  .map((m) => ({ c: m.cod_mpio!, n: CORTOS[m.cod_mpio!] ?? nombre(m.nom_mpio!), p: habitantes.get(m.cod_mpio!) ?? null, ...(m.tipo_municipio === 'Municipio' ? {} : { t: m.tipo_municipio }),
    // Las capitales de departamento acaban en 001, menos la de Cundinamarca, que es Bogotá.
    ...(m.cod_mpio!.endsWith('001') && m.cod_dpto !== '25' ? { k: [redondo(num(m.longitud!)), redondo(num(m.latitud!))] } : {}) }))
  .sort((a, b) => a.c.localeCompare(b.c));
const nombreDe = new Map(indice.map((m) => [m.c, m.n]));
if (indice.length !== 1122 || forma.size !== 1121) throw new Error('Faltan municipios');

await mkdir('src/datos/geo', { recursive: true });
await Bun.write('src/datos/municipios.json', JSON.stringify(indice).replaceAll('},{', '},\n{'));
for (const depto of new Set(indice.map((m) => m.c.slice(0, 2)))) {
  const suyos = indice.filter((m) => m.c.startsWith(depto));
  await Bun.write(`src/datos/geo/${depto}.json`, JSON.stringify({
    formas: Object.fromEntries(suyos.map((m) => [m.c, (forma.has(m.c) ? poligonos(forma.get(m.c)!) : []).map((pol) => (pol as Anillo[]).map(simplificar).filter((r) => r.length)).filter((pol) => pol.length)])),
    // [código, nombre, longitud, latitud]; el que acaba en 000 es la cabecera, que se
    // llama como el municipio («Medellín», no «Medellín, Distrito Especial de…»).
    centros: centros.filter((c) => c.codigo_departamento === depto && c.longitud && c.latitud)
      .map((c) => [c.codigo_centro_poblado, c.codigo_centro_poblado!.endsWith('000') ? nombreDe.get(c.codigo_municipio!)! : nombre(c.nombre_centro_poblado!), redondo(num(c.longitud!)), redondo(num(c.latitud!))])
      .sort((a, b) => String(a[0]).localeCompare(String(b[0]))),
  }));
}
console.log(`${indice.length} municipios, ${centros.length} centros poblados.`);
