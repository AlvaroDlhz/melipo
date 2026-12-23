// Los reportes y propuestas de ejemplo son INVENTADOS. Lo que escribe la persona
// se guarda solo en su navegador: aquí están las reglas para leerlo y validarlo.
import { municipios } from './lugares';

export const TIPOS = { via: 'Vía dañada', agua: 'Agua', luz: 'Luz', colegio: 'Colegio', basura: 'Basura', salud: 'Salud', otro: 'Otro' } as const;
export const TEMAS = { vias: 'Vías y transporte', servicios: 'Agua, luz y basura', educacion: 'Educación', salud: 'Salud', trabajo: 'Trabajo', ambiente: 'Naturaleza', otro: 'Otro' } as const;
export const ESTADOS = {
  recibido: { nombre: 'Recibido', estado: '' }, revision: { nombre: 'En revisión', estado: 'linea' }, arreglado: { nombre: 'Arreglado', estado: 'medio' },
  aqui: { nombre: 'Solo en este aparato', estado: '' },
} as const;
export type Tipo = keyof typeof TIPOS;
export type Tema = keyof typeof TEMAS;

/** El municipio: uno de la lista, `otro` o, en las propuestas, `pais`. */
export interface Reporte { id: string; tipo: Tipo; municipio: string; lugar: string; descripcion: string; fecha: string; estado: keyof typeof ESTADOS; personas: number; foto?: string; alt?: string }
export interface Propuesta { id: string; titulo: string; cambio: string; tema: Tema; municipio: string; fecha: string; apoyos: number }
export interface Guardado { reportes: Reporte[]; propuestas: Propuesta[]; /** Reportes y propuestas a los que se sumó. */ sumados: string[] }

export const nombreLugar = (id: string) => id === 'pais' ? 'Todo el país' : id === 'otro' ? 'Otro municipio' : municipios.find((m) => m.id === id)?.nombre ?? '';

const r = (id: string, tipo: Tipo, municipio: string, lugar: string, descripcion: string, fecha: string, estado: Reporte['estado'], personas: number): Reporte => ({ id, tipo, municipio, lugar, descripcion, fecha, estado, personas });
export const reportes: Reporte[] = [
  r('r1', 'via', 'tunja', 'Cerca del parque del barrio', 'Hay un hueco grande y los carros se meten al andén para esquivarlo.', '2026-12-18', 'recibido', 34),
  r('r2', 'agua', 'tumaco', 'Zona del puerto', 'El agua llega dos horas al día y a veces sale turbia.', '2026-12-15', 'revision', 128),
  r('r3', 'luz', 'riohacha', 'Entrada del barrio', 'Se va la luz casi todas las noches.', '2026-12-11', 'revision', 87),
  r('r4', 'basura', 'cali', 'Esquina de la plaza', 'La basura se queda tres días sin recoger.', '2026-12-08', 'recibido', 52),
  r('r5', 'colegio', 'quibdo', 'Colegio del barrio', 'El techo de dos salones tiene goteras y se moja todo cuando llueve.', '2026-12-02', 'revision', 73),
  r('r6', 'salud', 'yopal', 'Centro de salud', 'No hay quien ponga vacunas por la tarde.', '2026-11-27', 'arreglado', 41),
  r('r7', 'via', 'medellin', 'Calle junto a la escuela', 'El semáforo no funciona a la hora de entrada.', '2026-11-20', 'arreglado', 66),
  r('r8', 'luz', 'barranquilla', 'Parque del barrio', 'Cinco postes están apagados y el parque queda oscuro.', '2026-11-14', 'arreglado', 29),
  r('r9', 'agua', 'cartagena', 'Calle principal del barrio', 'Hay una tubería rota y el agua corre por la calle.', '2026-11-06', 'revision', 95),
  r('r10', 'otro', 'pasto', 'Plaza de mercado', 'No hay rampa para entrar en silla de ruedas.', '2026-10-30', 'recibido', 18),
];
const p = (id: string, titulo: string, cambio: string, tema: Tema, municipio: string, fecha: string, apoyos: number): Propuesta => ({ id, titulo, cambio, tema, municipio, fecha, apoyos });
export const propuestas: Propuesta[] = [
  p('p1', 'Buses que pasen a una hora fija', 'La gente sabría cuándo salir y no esperaría tanto.', 'vias', 'villavicencio', '2026-12-16', 143),
  p('p2', 'Un día al mes para limpiar los ríos', 'Vecinos, colegios y alcaldías limpiarían juntos el río más cercano.', 'ambiente', 'pais', '2026-12-09', 312),
  p('p3', 'Cursos gratis en los salones vacíos', 'Los colegios darían cursos de oficios por la noche.', 'educacion', 'barrancabermeja', '2026-12-01', 187),
  p('p4', 'Mapa de fuentes de agua potable', 'Cualquiera sabría dónde llenar su botella gratis.', 'servicios', 'cartagena', '2026-11-22', 96),
  p('p5', 'Citas médicas por mensaje de texto', 'No haría falta madrugar ni tener internet.', 'salud', 'pais', '2026-11-10', 428),
  p('p6', 'Ferias para vender sin intermediarios', 'Los campesinos venderían directo a la gente dos veces al mes.', 'trabajo', 'tunja', '2026-10-25', 221),
];

// Lo guardado pudo cambiarse a mano o ser de otra versión: solo entra lo que
// tiene la forma esperada, y cada campo se copia uno por uno.
export const CLAVE = 'melipo.participa.1';
export const MAX = { lugar: 120, descripcion: 600, alt: 150, titulo: 90, cambio: 400, foto: 700_000 };
export const vacio = (): Guardado => ({ reportes: [], propuestas: [], sumados: [] });

export const fotoValida = (x: unknown): x is string => typeof x === 'string' && x.length <= MAX.foto && /^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(x);
const objeto = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x);
const texto = (x: unknown, max: number): x is string => typeof x === 'string' && x.trim() !== '' && x.length <= max;
const clave = (x: unknown, de: object): x is string => typeof x === 'string' && Object.hasOwn(de, x);
const esMunicipio = (x: unknown): x is string => typeof x === 'string' && (x === 'otro' || municipios.some((m) => m.id === x));
const esMio = (x: unknown): x is string => typeof x === 'string' && /^mio-\d{1,16}$/.test(x);
const esFecha = (x: unknown): x is string => typeof x === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(x) && !Number.isNaN(Date.parse(x)) && new Date(x).toISOString().startsWith(x);

function leerReporte(x: unknown): Reporte[] {
  if (!objeto(x) || !esMio(x.id) || !clave(x.tipo, TIPOS) || !esMunicipio(x.municipio) || !texto(x.lugar, MAX.lugar) || !texto(x.descripcion, MAX.descripcion) || !esFecha(x.fecha)) return [];
  const foto = fotoValida(x.foto) ? { foto: x.foto, ...(texto(x.alt, MAX.alt) ? { alt: x.alt } : {}) } : {};
  return [{ id: x.id, tipo: x.tipo as Tipo, municipio: x.municipio, lugar: x.lugar, descripcion: x.descripcion, fecha: x.fecha, estado: 'aqui', personas: 1, ...foto }];
}
function leerPropuesta(x: unknown): Propuesta[] {
  if (!objeto(x) || !esMio(x.id) || !clave(x.tema, TEMAS) || !(x.municipio === 'pais' || esMunicipio(x.municipio)) || !texto(x.titulo, MAX.titulo) || !texto(x.cambio, MAX.cambio) || !esFecha(x.fecha)) return [];
  return [{ id: x.id, titulo: x.titulo, cambio: x.cambio, tema: x.tema as Tema, municipio: x.municipio as string, fecha: x.fecha, apoyos: 0 }];
}
const lista = (x: unknown): unknown[] => (Array.isArray(x) ? x : []);
const unicos = <T extends { id: string }>(l: T[]) => l.filter((x, i) => l.findIndex((y) => y.id === x.id) === i);

export function leerGuardado(crudo: string | null): Guardado {
  let x: unknown;
  try { x = JSON.parse(crudo ?? ''); } catch { return vacio(); }
  if (!objeto(x)) return vacio();
  const mias = unicos(lista(x.propuestas).flatMap(leerPropuesta));
  const conocidos = new Set([...reportes, ...propuestas, ...mias].map((y) => y.id));
  return { reportes: unicos(lista(x.reportes).flatMap(leerReporte)), propuestas: mias, sumados: [...new Set(lista(x.sumados))].filter((y): y is string => typeof y === 'string' && conocidos.has(y)) };
}

export type Errores = Record<string, string>;
const largo = (e: Errores, campo: string, v: string | undefined, max: number, falta: string) => {
  if (!v?.trim()) e[campo] = falta;
  else if (v.trim().length > max) e[campo] = `Es muy largo: usa ${max} letras o menos.`;
};
export function validarReporte(d: Record<string, string>): Errores {
  const e: Errores = {};
  if (!clave(d.tipo, TIPOS)) e.tipo = 'Elige qué pasa.';
  if (!esMunicipio(d.municipio)) e.municipio = 'Elige el municipio.';
  largo(e, 'lugar', d.lugar, MAX.lugar, 'Escribe el barrio o la dirección.');
  largo(e, 'descripcion', d.descripcion, MAX.descripcion, 'Cuenta qué pasa.');
  if (d.alt && d.alt.trim().length > MAX.alt) e.alt = `Es muy largo: usa ${MAX.alt} letras o menos.`;
  return e;
}
export function validarPropuesta(d: Record<string, string>): Errores {
  const e: Errores = {};
  largo(e, 'titulo', d.titulo, MAX.titulo, 'Escribe tu propuesta en una frase.');
  largo(e, 'cambio', d.cambio, MAX.cambio, 'Cuenta qué cambiaría.');
  if (!clave(d.tema, TEMAS)) e.tema = 'Elige un tema.';
  if (d.municipio !== 'pais' && !esMunicipio(d.municipio)) e.municipio = 'Elige para qué lugar es.';
  return e;
}
/** Ancho y alto para que el lado mayor no pase de `max`, sin agrandar. */
export const reducir = (ancho: number, alto: number, max = 800): [number, number] => {
  const k = Math.min(1, max / Math.max(ancho, alto));
  return [Math.max(1, Math.round(ancho * k)), Math.max(1, Math.round(alto * k))];
};
