// PROMESAS Y CIFRAS INVENTADAS. El estado de cada una no se escribe: se calcula
// igual para todas las personas, con los números y el plazo.
import { personas } from '../personas';
import { HOY, transcurrido } from './contratos.datos';

export type CargoId = 'presidencia' | 'gobernaciones' | 'alcaldias';
export type Estado = 'cumplida' | 'camino' | 'atrasada' | 'incumplida' | 'sin-empezar';
export interface Promesa {
  cargo: CargoId;
  tema: string;
  que: string;
  /** Qué se cuenta. '%' se escribe junto al número. */
  unidad: string;
  antes: number;
  hoy: number;
  meta: number;
  plazo: string;
}

/** Día en que empieza el periodo de cada cargo. */
const DIA: Record<CargoId, string> = { presidencia: '08-07', gobernaciones: '01-01', alcaldias: '01-01' };
export const CARGOS = Object.keys(DIA) as CargoId[];
export const inicioDe = (c: CargoId) => `${personas[c]!.desde}-${DIA[c]}`;

type Fila = [tema: string, que: string, unidad: string, antes: number, hoy: number, meta: number, plazo: string];
const de = (cargo: CargoId, ...filas: Fila[]): Promesa[] => filas.map(([tema, que, unidad, antes, hoy, meta, plazo]) => ({ cargo, tema, que, unidad, antes, hoy, meta, plazo }));

export const promesas: Promesa[] = [
  ...de('presidencia',
    ['Cuentas claras', 'Publicar en internet los gastos de los 19 ministerios', 'ministerios', 0, 19, 19, '2026-11-15'],
    ['Educación', 'Construir 400 colegios en el campo', 'colegios', 0, 30, 400, '2030-08-06'],
    ['Salud', 'Que 900 municipios tengan médico todos los días', 'municipios', 620, 642, 900, '2030-08-06'],
    ['Internet', 'Que 80 de cada 100 escuelas rurales tengan internet', '%', 48, 51, 80, '2030-08-06'],
    ['Vías', 'Arreglar 5.000 kilómetros de caminos rurales', 'kilómetros', 0, 140, 5000, '2030-08-06'],
    ['Vivienda', 'Ayudar a 200.000 familias a comprar casa', 'familias', 0, 0, 200000, '2030-08-06']),
  ...de('gobernaciones',
    ['Educación', 'Dar 2.000 becas para estudiar', 'becas', 0, 2000, 2000, '2027-12-31'],
    ['Vías', 'Arreglar 300 kilómetros de vías entre municipios', 'kilómetros', 0, 231, 300, '2027-12-31'],
    ['Agua', 'Que 85 de cada 100 hogares tengan agua potable', '%', 71, 82, 85, '2027-12-31'],
    ['Energía', 'Bajar de 64 a 10 las escuelas sin luz', 'escuelas sin luz', 64, 22, 10, '2027-12-31'],
    ['Salud', 'Renovar 8 hospitales', 'hospitales', 0, 4, 8, '2027-12-31'],
    ['Emergencias', 'Comprar 30 ambulancias', 'ambulancias', 0, 21, 30, '2025-12-31']),
  ...de('alcaldias',
    ['Parques', 'Arreglar 15 parques', 'parques', 0, 15, 15, '2027-12-31'],
    ['Niñez', 'Dar almuerzo a 12.000 niños en los colegios', 'niños', 8000, 12300, 12000, '2027-12-31'],
    ['Agua', 'Que 24 barrios tengan agua todos los días', 'barrios', 11, 20, 24, '2027-12-31'],
    ['Calles', 'Pavimentar 60 calles', 'calles', 0, 26, 60, '2027-12-31'],
    ['Salud', 'Abrir de noche 6 puestos de salud', 'puestos de salud', 1, 4, 6, '2026-06-30'],
    ['Personas mayores', 'Construir 2 casas para personas mayores', 'casas', 0, 0, 2, '2027-12-31']),
];

/** Cuánto del camino entre «antes» y «meta» se ha recorrido, de 0 a 1. Sirve también si la meta es bajar. */
export const avance = (p: Promesa) => Math.max(0, Math.min(1, (p.hoy - p.antes) / (p.meta - p.antes)));
/** Cuánto debería llevar por el tiempo que ha pasado desde que llegó al cargo. */
export const esperado = (p: Promesa) => transcurrido(inicioDe(p.cargo), p.plazo);
/** Con 8 de cada 10 partes de lo esperado, todavía va en camino. */
export const HOLGURA = 0.8;

export function estado(p: Promesa): Estado {
  if (avance(p) >= 1) return 'cumplida';
  if (p.plazo < HOY) return 'incumplida';
  if (p.hoy === p.antes) return 'sin-empezar';
  return avance(p) >= esperado(p) * HOLGURA ? 'camino' : 'atrasada';
}

/** Meses completos en el cargo. */
export function mesesEnCargo(c: CargoId) {
  const [a, m, d] = inicioDe(c).split('-').map(Number) as [number, number, number];
  const [a2, m2, d2] = HOY.split('-').map(Number) as [number, number, number];
  return (a2 - a) * 12 + m2 - m - (d2 < d ? 1 : 0);
}
