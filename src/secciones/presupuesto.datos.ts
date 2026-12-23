// DATOS DE EJEMPLO, inventados. Solo son reales los nombres y la población de
// los departamentos. El total de cada año sale de la cifra «presupuesto».
import crudo from '../datos/colombia.json';
import { cifras, ULTIMO_ANIO } from '../ejemplo';
import type { Datos } from '../tipos';

export const ANIO = ULTIMO_ANIO;
export const ANIOS = [ANIO - 3, ANIO - 2, ANIO - 1, ANIO];
export const CORTE = `noviembre de ${ANIO}`;
/** Todo el dinero de este archivo va en millones de pesos. */
const BILLON = 1e6;
export const totales = cifras.find((c) => c.id === 'presupuesto')!.serie.slice(-4).map((v) => Math.round(v) * BILLON);
export const total = totales[3]!;

type Cuatro = [number, number, number, number];
export interface Sector {
  id: string;
  nombre: string;
  resumen: string;
  /** De cada $100 del presupuesto, cuántos fueron a este sector en cada uno de los ANIOS. */
  partes: Cuatro;
  /** Qué porcentaje de lo aprobado se gastó cada año. */
  ejecucion: Cuatro;
  /** De cada $100 del sector, en qué se van. */
  usos: [nombre: string, parte: number][];
  /** «compró» no sirve para la deuda ni para las pensiones. */
  verbo: 'compró' | 'pagó';
  compras: [que: string, millones: number][];
  /** Cómo lo diría alguien en el chat, sin tildes. */
  palabras: string[];
}

// De mayor a menor, con «Otros» al final.
export const sectores: Sector[] = [
  {
    id: 'deuda', nombre: 'Pagar la deuda', resumen: 'Devolver lo que el país pidió prestado, con sus intereses.',
    partes: [18, 19, 21, 20], ejecucion: [98, 97, 98, 90], verbo: 'pagó',
    usos: [['Intereses de los préstamos', 55], ['Devolver lo prestado', 45]],
    compras: [['Una cuota a bancos de otros países', 8400000], ['Intereses a quienes le prestaron al Estado', 5200000]],
    palabras: ['deuda', 'intereses'],
  },
  {
    id: 'pensiones', nombre: 'Pensiones', resumen: 'La mesada de las personas mayores que ya se jubilaron.',
    partes: [16, 17, 16, 17], ejecucion: [99, 98, 99, 92], verbo: 'pagó',
    usos: [['Mesadas de personas jubiladas', 82], ['Ayudas a personas mayores sin pensión', 12], ['Atención y trámites', 6]],
    compras: [['Las mesadas de un mes', 6100000], ['Las ayudas de un mes a personas mayores sin pensión', 780000]],
    palabras: ['pension', 'pensiones', 'jubilados', 'mesadas'],
  },
  {
    id: 'educacion', nombre: 'Educación', resumen: 'Colegios públicos, profesores, comida escolar y universidades.',
    partes: [14, 14, 13, 14], ejecucion: [95, 94, 96, 84], verbo: 'compró',
    usos: [['Sueldos de profesores', 62], ['Universidades públicas', 18], ['Comida y transporte escolar', 12], ['Construir y arreglar colegios', 8]],
    compras: [['42 colegios nuevos en zonas rurales', 504000], ['180.000 computadores para estudiantes', 324000], ['Comida escolar de un mes', 290000]],
    palabras: ['educacion', 'colegios', 'universidades', 'profesores'],
  },
  {
    id: 'salud', nombre: 'Salud', resumen: 'Citas, hospitales, medicinas y vacunas.',
    partes: [13, 12, 13, 13], ejecucion: [97, 96, 95, 88], verbo: 'compró',
    usos: [['Atención médica de las personas', 78], ['Hospitales públicos', 12], ['Vacunas y prevención', 7], ['Vigilancia y trámites', 3]],
    compras: [['14 millones de vacunas', 910000], ['320 ambulancias', 112000], ['Equipos para 60 hospitales', 246000]],
    palabras: ['salud', 'hospitales', 'vacunas', 'medicinas'],
  },
  {
    id: 'defensa', nombre: 'Defensa y Policía', resumen: 'Ejército, Armada, Fuerza Aeroespacial y Policía.',
    partes: [12, 12, 12, 12], ejecucion: [94, 95, 93, 82], verbo: 'compró',
    usos: [['Sueldos de soldados y policías', 68], ['Salud y bienestar de sus familias', 14], ['Vehículos y equipos', 11], ['Bases y estaciones', 7]],
    compras: [['2.400 motos para la Policía', 60000], ['35 estaciones de Policía arregladas', 87500], ['Uniformes de un año', 410000]],
    palabras: ['defensa', 'policia', 'ejercito', 'militares', 'soldados'],
  },
  {
    id: 'justicia', nombre: 'Justicia', resumen: 'Jueces, fiscales y cárceles.',
    partes: [5, 5, 4, 5], ejecucion: [92, 93, 91, 80], verbo: 'compró',
    usos: [['Jueces y juzgados', 45], ['Investigar delitos', 35], ['Cárceles', 20]],
    compras: [['18 juzgados nuevos', 126000], ['Un laboratorio para investigar delitos', 48000], ['Arreglos en 12 cárceles', 96000]],
    palabras: ['justicia', 'jueces', 'juzgados', 'carceles'],
  },
  {
    id: 'transporte', nombre: 'Transporte', resumen: 'Carreteras, puentes, aeropuertos y buses.',
    partes: [5, 4, 5, 4], ejecucion: [81, 78, 84, 61], verbo: 'compró',
    usos: [['Carreteras principales', 52], ['Vías entre veredas y pueblos', 26], ['Buses y metros de las ciudades', 16], ['Aeropuertos y ríos', 6]],
    compras: [['310 kilómetros de vías rurales arregladas', 465000], ['9 puentes nuevos', 198000], ['Señales para carreteras', 36000]],
    palabras: ['transporte', 'carreteras', 'vias', 'puentes'],
  },
  {
    id: 'agro', nombre: 'Agro', resumen: 'Apoyo a quienes siembran, crían animales y pescan.',
    partes: [2, 3, 2, 2], ejecucion: [79, 82, 80, 58], verbo: 'compró',
    usos: [['Tierras para familias campesinas', 40], ['Créditos y ayudas para sembrar', 35], ['Riego y maquinaria', 25]],
    compras: [['Semillas para 90.000 familias', 135000], ['640 tractores para asociaciones', 128000], ['7 sistemas de riego', 91000]],
    palabras: ['agro', 'campo', 'campesinos', 'agricultura'],
  },
  {
    id: 'otros', nombre: 'Otros', resumen: 'Vivienda, cultura, deporte, ambiente, ciencia y oficinas del Estado.',
    partes: [15, 14, 14, 13], ejecucion: [88, 87, 89, 74], verbo: 'compró',
    usos: [['Ayudas a familias', 38], ['Vivienda y agua', 24], ['Oficinas del Estado', 22], ['Cultura, deporte, ciencia y ambiente', 16]],
    compras: [['21.000 ayudas para comprar vivienda', 630000], ['55 acueductos rurales', 275000], ['80 canchas y parques', 64000]],
    palabras: ['vivienda', 'cultura', 'deporte', 'ciencia', 'otros'],
  },
];

/** Redondea a décimas de billón: así lo que se lee en pantalla también suma. */
const decima = (millones: number) => Math.round(millones / 1e5) * 1e5;
export const historia = (s: Sector) =>
  ANIOS.map((anio, i) => {
    const aprobado = decima((totales[i]! * s.partes[i]!) / 100);
    return { anio, aprobado, gastado: decima((aprobado * s.ejecucion[i]!) / 100) };
  });
export const actual = (s: Sector) => historia(s)[3]!;
export const gastado = sectores.reduce((n, s) => n + actual(s).gastado, 0);

const { departamentos: reales } = crudo as Datos;
export const poblacion = reales.reduce((n, d) => n + d.poblacion, 0);
/** La parte del total que se puede ubicar en un departamento. */
export const repartido = total / 5;

export interface Reparto { codigo: string; nombre: string; poblacion: number; recibe: number; gastado: number }
function repartir(): Reparto[] {
  // Inventado: una base fija y algo más por pobreza, para que los lugares
  // pequeños o pobres reciban más por habitante.
  const peso = reales.map((d) => 60000 + d.poblacion * (1 + (d.valores.pobreza ?? 0) / 100));
  const suma = peso.reduce((a, b) => a + b, 0);
  const montos = peso.map((p) => Math.round((repartido * p) / suma / 1000) * 1000);
  // Lo que sobra al redondear va al monto más grande, donde no se nota.
  montos[montos.indexOf(Math.max(...montos))]! += repartido - montos.reduce((a, b) => a + b, 0);
  return reales
    .map((d, i) => ({ codigo: d.codigo, nombre: d.nombre, poblacion: d.poblacion, recibe: montos[i]!, gastado: Math.round((montos[i]! * (62 + ((Number(d.codigo) * 7) % 29))) / 100 / 1000) * 1000 }))
    .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
}
export const reparto = repartir();
