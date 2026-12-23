// CIFRAS Y PROYECTOS INVENTADOS para probar el diseño. Todo va en millones de pesos.
import { municipios } from './lugares';

export const ANIOS = [2022, 2023, 2024, 2025] as const;
export const DESTINOS = ['Colegios', 'Agua potable', 'Vías', 'Salud', 'Parques y deporte'] as const;
export type Destino = (typeof DESTINOS)[number];
export type Origen = 'Petróleo' | 'Gas' | 'Carbón' | 'Oro' | 'Reparto entre todas las regiones';
export type Estado = 'Terminado' | 'En obra' | 'Atrasado' | 'Sin empezar';
/** `anio`: cuándo terminó, cuándo debe o debía terminar o, si no ha empezado, cuándo debería empezar. */
export interface Proyecto { nombre: string; destino: Destino; valor: number; estado: Estado; anio: number }
export interface Regalias {
  id: string;
  porAnio: number[];
  total: number;
  origen: { de: Origen; valor: number }[];
  gastos: { en: Destino; valor: number }[];
  gastado: number;
  sinGastar: number;
  proyectos: Proyecto[];
}

const REPARTO = 'Reparto entre todas las regiones';
const p = (nombre: string, destino: Destino, valor: number, estado: Estado, anio: number): Proyecto => ({ nombre, destino, valor, estado, anio });
const suma = (n: number[]) => n.reduce((a, b) => a + b, 0);

/** `origen` en porcentaje; `gastos` en el orden de `DESTINOS`. Lo demás se calcula, para que siempre cuadre. */
function r(id: string, porAnio: number[], origen: Partial<Record<Origen, number>>, gastos: number[], proyectos: Proyecto[]): Regalias {
  const total = suma(porAnio), gastado = suma(gastos);
  return {
    id, porAnio, total, gastado, sinGastar: total - gastado, proyectos,
    origen: (Object.entries(origen) as [Origen, number][]).map(([de, x]) => ({ de, valor: (total * x) / 100 })).sort((a, b) => b.valor - a.valor),
    gastos: gastos.map((valor, i) => ({ en: DESTINOS[i]!, valor })).filter((x) => x.valor).sort((a, b) => b.valor - a.valor),
  };
}

export const regalias: Regalias[] = [
  r('barrancabermeja', [98000, 124000, 106000, 92000], { Petróleo: 85, Gas: 5, [REPARTO]: 10 }, [76000, 88000, 102000, 41000, 18000], [
    p('Nueva planta para limpiar el agua', 'Agua potable', 64000, 'En obra', 2027),
    p('Pavimentar la vía al puerto', 'Vías', 58000, 'Atrasado', 2025),
    p('Dos colegios nuevos en las comunas', 'Colegios', 47000, 'Terminado', 2024),
    p('Ampliar el hospital', 'Salud', 39000, 'Sin empezar', 2027)]),
  r('yopal', [84000, 108000, 90000, 78000], { Petróleo: 80, Gas: 12, [REPARTO]: 8 }, [58000, 96000, 74000, 32000, 12000], [
    p('Acueducto para los barrios del sur', 'Agua potable', 72000, 'Atrasado', 2024),
    p('Arreglar las vías de las veredas', 'Vías', 41000, 'En obra', 2026),
    p('Comedores en 14 colegios', 'Colegios', 18000, 'Terminado', 2023)]),
  r('villavicencio', [72000, 94000, 78000, 66000], { Petróleo: 74, [REPARTO]: 26 }, [62000, 54000, 85000, 35000, 14000], [
    p('Puente nuevo sobre el caño', 'Vías', 36000, 'Terminado', 2025),
    p('Tubos de agua para la zona norte', 'Agua potable', 31000, 'En obra', 2027),
    p('Centro de salud del oriente', 'Salud', 22000, 'Sin empezar', 2027)]),
  r('riohacha', [66000, 82000, 70000, 62000], { Carbón: 62, Gas: 22, [REPARTO]: 16 }, [38000, 69000, 42000, 28000, 8000], [
    p('Pozos y tanques de agua en zona rural', 'Agua potable', 46000, 'Atrasado', 2025),
    p('Colegio con internado', 'Colegios', 24000, 'En obra', 2026),
    p('Dotar el centro de salud', 'Salud', 12000, 'Terminado', 2024),
    p('Segunda etapa de los tanques de agua', 'Agua potable', 52000, 'Sin empezar', 2027)]),
  r('cartagena', [48000, 58000, 54000, 50000], { Gas: 12, [REPARTO]: 88 }, [46000, 39000, 52000, 24000, 9000], [
    p('Desagües para que no se inunden los barrios', 'Agua potable', 33000, 'En obra', 2027),
    p('Arreglar 11 colegios', 'Colegios', 28000, 'Terminado', 2025),
    p('Vía a las islas y corregimientos', 'Vías', 21000, 'Atrasado', 2025)]),
  r('medellin', [42000, 49000, 46000, 43000], { Oro: 6, [REPARTO]: 94 }, [48000, 22000, 51000, 29000, 12000], [
    p('Mejorar vías en los corregimientos', 'Vías', 34000, 'Terminado', 2024),
    p('Laboratorios para 20 colegios', 'Colegios', 19000, 'En obra', 2026)]),
  r('cali', [37000, 44000, 41000, 38000], { [REPARTO]: 100 }, [41000, 25000, 38000, 26000, 8000], [
    p('Colegio nuevo en el oriente', 'Colegios', 26000, 'Atrasado', 2025),
    p('Centro de salud en la ladera', 'Salud', 17000, 'Terminado', 2025),
    p('Tubos de agua en zona rural', 'Agua potable', 15000, 'En obra', 2027)]),
  r('barranquilla', [35000, 41000, 38000, 36000], { [REPARTO]: 100 }, [39000, 21000, 44000, 21000, 11000], [
    p('Canalizar arroyos en las calles', 'Vías', 32000, 'En obra', 2026),
    p('Aulas nuevas en 9 colegios', 'Colegios', 23000, 'Terminado', 2024)]),
  r('quibdo', [27000, 34000, 31000, 28000], { Oro: 38, [REPARTO]: 62 }, [22000, 31000, 14000, 13000, 2000], [
    p('Acueducto para la zona norte', 'Agua potable', 24000, 'Atrasado', 2024),
    p('Colegio en la orilla del río', 'Colegios', 13000, 'En obra', 2026),
    p('Lancha ambulancia y puesto de salud', 'Salud', 6000, 'Terminado', 2025),
    p('Pavimentar calles de cuatro barrios', 'Vías', 18000, 'Sin empezar', 2027)]),
  r('tumaco', [21000, 27000, 25000, 23000], { Oro: 14, [REPARTO]: 86 }, [17000, 24000, 12000, 11000, 2000], [
    p('Llevar agua potable a las islas', 'Agua potable', 19000, 'Atrasado', 2025),
    p('Arreglar 6 colegios rurales', 'Colegios', 11000, 'Terminado', 2025),
    p('Muelle y vía de acceso', 'Vías', 14000, 'Sin empezar', 2027)]),
  r('pasto', [19000, 23000, 22000, 20000], { [REPARTO]: 100 }, [18000, 14000, 27000, 9000, 4000], [
    p('Pavimentar vías de tres corregimientos', 'Vías', 20000, 'En obra', 2026),
    p('Tanque de agua para el oriente', 'Agua potable', 9000, 'Terminado', 2024)]),
  r('tunja', [14000, 16000, 15000, 15000], { Carbón: 8, [REPARTO]: 92 }, [16000, 11000, 15000, 7000, 4000], [
    p('Colegio técnico', 'Colegios', 12000, 'Terminado', 2025),
    p('Cambiar tubos viejos del acueducto', 'Agua potable', 8000, 'En obra', 2026)]),
].sort((a, b) => b.total - a.total);

export const regaliasDe = (id: string) => regalias.find((x) => x.id === id);
export const municipioDe = (id: string) => municipios.find((m) => m.id === id)!;
/** Longitud y latitud de cada municipio, para el mapa. */
export const LUGAR: Record<string, [number, number]> = {
  medellin: [-75.57, 6.24], barranquilla: [-74.8, 10.97], cartagena: [-75.5, 10.4], tunja: [-73.36, 5.54], yopal: [-72.4, 5.34], quibdo: [-76.66, 5.69],
  riohacha: [-72.91, 11.54], villavicencio: [-73.63, 4.14], pasto: [-77.28, 1.21], tumaco: [-78.76, 1.8], barrancabermeja: [-73.85, 7.07], cali: [-76.53, 3.45],
};
