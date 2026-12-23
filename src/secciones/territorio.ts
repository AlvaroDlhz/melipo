// Cómo se divide Colombia: país → región → departamento → municipio → pueblo.
// Cada lugar tiene un código del DANE y su nivel se sabe por el largo:
// '' país · 'caribe' región · '44' departamento · '44001' municipio · '44001005' pueblo.
import type { Position } from 'geojson';
import { limpiar } from '../asistente';
import colombia from '../datos/colombia.json';
import crudo from '../datos/municipios.json';
import { municipios, type Municipio } from './lugares';

export type Nivel = 'pais' | 'region' | 'departamento' | 'municipio' | 'pueblo';
export interface Lugar { codigo: string; nombre: string; poblacion: number | null; tipo?: string; capital?: Position }
export type Forma = Position[][][];
export interface Geografia { formas: Record<string, Forma>; centros: [string, string, number, number][] }

/** Las seis regiones naturales. Aquí cada departamento va entero en una sola. */
export const regiones = [
  { id: 'caribe', nombre: 'Caribe', deptos: ['08', '13', '20', '23', '44', '47', '70'], que: 'La costa del mar Caribe, en el norte.' },
  { id: 'andina', nombre: 'Andina', deptos: ['05', '11', '15', '17', '25', '41', '54', '63', '66', '68', '73'], que: 'Las montañas de los Andes. Es donde vive más gente.' },
  { id: 'pacifica', nombre: 'Pacífica', deptos: ['19', '27', '52', '76'], que: 'La costa del océano Pacífico, en el occidente.' },
  { id: 'orinoquia', nombre: 'Orinoquía', deptos: ['50', '81', '85', '99'], que: 'Los Llanos Orientales, hasta Venezuela.' },
  { id: 'amazonia', nombre: 'Amazonía', deptos: ['18', '86', '91', '94', '95', '97'], que: 'La selva del sur. Es muy grande y vive poca gente.' },
  { id: 'insular', nombre: 'Insular', deptos: ['88'], que: 'Las islas de San Andrés, Providencia y Santa Catalina.' },
];
export type Region = (typeof regiones)[number];

export const lugares: Lugar[] = (crudo as { c: string; n: string; p: number | null; t?: string; k?: number[] }[])
  .map(({ c, n, p, t, k }) => ({ codigo: c, nombre: n, poblacion: p, ...(t && { tipo: t }), ...(k && { capital: k }) }));
const porCodigo = new Map(lugares.map((l) => [l.codigo, l]));
const deptos = new Map(colombia.departamentos.map((d) => [d.codigo, d.nombre.replace('Bogotá, D. C.', 'Bogotá')]));

export const nivelDe = (codigo: string): Nivel => (codigo === '' ? 'pais' : /^\D/.test(codigo) ? 'region' : codigo.length === 2 ? 'departamento' : codigo.length === 5 ? 'municipio' : 'pueblo');
export const regionDe = (codigo: string) => regiones.find((r) => r.id === codigo || r.deptos.includes(codigo.slice(0, 2)));
export const municipioDe = (codigo: string) => porCodigo.get(codigo.slice(0, 5));
export const nombreDepto = (codigo: string) => deptos.get(codigo.slice(0, 2))!;
export const enDepartamento = (codigo: string) => lugares.filter((l) => l.codigo.startsWith(codigo));
export const esCapital = (codigo: string) => Boolean(porCodigo.get(codigo)?.capital);
/** Habitantes de un país, región, departamento o municipio, sumando sus municipios. */
export function habitantes(codigo: string): number {
  const region = regiones.find((r) => r.id === codigo);
  return lugares.filter((l) => (region ? region.deptos.includes(l.codigo.slice(0, 2)) : l.codigo.startsWith(codigo))).reduce((s, l) => s + (l.poblacion ?? 0), 0);
}
/** El nombre de cualquier lugar menos los pueblos, que se cargan con su departamento. */
export const nombreDe = (codigo: string) => ({ pais: 'Colombia', region: regionDe(codigo)?.nombre, departamento: nombreDepto(codigo), municipio: municipioDe(codigo)?.nombre, pueblo: undefined })[nivelDe(codigo)];
/** Los niveles por los que se pasa para llegar a un lugar, sin contar el país. Bogotá es departamento y municipio a la vez: cuenta una vez. */
export function camino(codigo: string): string[] {
  const n = nivelDe(codigo);
  if (n === 'pais') return [];
  const pasos = [regionDe(codigo)!.id];
  if (n !== 'region' && !codigo.startsWith('11')) pasos.push(codigo.slice(0, 2));
  if (n === 'municipio' || n === 'pueblo') pasos.push(codigo.slice(0, 5));
  if (n === 'pueblo') pasos.push(codigo);
  return pasos;
}

const buscable = lugares.map((l) => ({ l, nombre: limpiar(l.nombre).trim(), todo: limpiar(`${l.nombre} ${nombreDepto(l.codigo)}`) }));
/** Municipios cuyo nombre o departamento contiene el texto: primero los que empiezan igual y los más poblados. */
export function buscar(texto: string): Lugar[] {
  const q = limpiar(texto).trim();
  if (!q) return [];
  const orden = (x: (typeof buscable)[number]) => (x.nombre === q ? 0 : x.nombre.startsWith(q) ? 1 : x.nombre.includes(q) ? 2 : 3);
  return buscable.filter((x) => x.todo.includes(q)).sort((a, b) => orden(a) - orden(b) || (b.l.poblacion ?? 0) - (a.l.poblacion ?? 0)).map((x) => x.l);
}

// --- Los municipios que ya tienen datos de ejemplo ---
const codigos = new Map(municipios.map((m) => [m.id, lugares.find((l) => l.codigo.startsWith(m.codigoDepto) && l.nombre === m.nombre)!.codigo]));
/** De «medellin» a «05001». Un código se devuelve igual. */
export const codigoDe = (idOCodigo: string) => codigos.get(idOCodigo) ?? idOCodigo;
export const conDatos = (codigo: string): Municipio | undefined => municipios.find((m) => codigos.get(m.id) === codigo);
export const existe = (codigo: string) => ({ pais: true, region: regiones.some((r) => r.id === codigo), departamento: deptos.has(codigo), municipio: porCodigo.has(codigo), pueblo: porCodigo.has(codigo.slice(0, 5)) })[nivelDe(codigo)];

const cargadas = new Map<string, Promise<Geografia>>();
/** Los límites y pueblos de un departamento; se descargan la primera vez que se abre. */
export function geografia(codigo: string): Promise<Geografia> {
  const d = codigo.slice(0, 2);
  let g = cargadas.get(d);
  if (!g) {
    g = import(`../datos/geo/${d}.json`).then((m) => m.default as Geografia);
    g.catch(() => cargadas.delete(d)); // para poder reintentar
    cargadas.set(d, g);
  }
  return g;
}
