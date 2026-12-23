// CONTRATOS Y EMPRESAS INVENTADOS. Los municipios y las entidades existen, pero
// ninguno de estos contratos es real. Las alertas no se escriben a mano: se calculan.

import { codigoDe } from './territorio';

/** Fecha de los datos. Fija, para que las cuentas no cambien solas cada día. */
export const HOY = '2026-12-01';

export type Modo = 'abierto' | 'directo';
export interface Contrato {
  id: string;
  /** Municipio (5 cifras), o 'co' si es para varios lugares del país. */
  codigo: string;
  tipo: 'obra' | 'compra' | 'servicio';
  que: string;
  entidad: string;
  empresa: string;
  /** Millones de pesos. */
  valor: number;
  inicio: string;
  fin: string;
  modo: Modo;
  /** Empresas que compitieron. 0 si se eligió sin concurso. */
  compitieron: number;
  /** De 0 a 100: lo hecho o entregado, y lo que ya se pagó. */
  avance: number;
  pagado: number;
}

export const empresas: Record<string, string> = {
  morrocoy: 'Vías Morrocoy', nisperos: 'Constructora Tres Nísperos', caracoli: 'Aguas Caracolí Once', curuba: 'Alimentos Doña Curuba',
  mirlo: 'Suministros Mirlo Azul', luciernaga: 'Redes Luciérnaga Sur', yarumo: 'Salud Flor de Yarumo', guacharaca: 'Obras Guacharaca',
};

/** El lugar es un id de `lugares.ts`, un código de municipio o null si es para varios lugares. */
type Fila = [lugar: string | null, tipo: Contrato['tipo'], que: string, entidad: string, empresa: string, valor: number, inicio: string, fin: string, compitieron: number, avance: number, pagado: number];
const filas: Fila[] = [
  ['medellin', 'obra', 'Arreglo de 12 calles', 'Alcaldía de Medellín', 'morrocoy', 8400, '2026-02-01', '2027-01-31', 6, 84, 80],
  ['medellin', 'compra', 'Computadores para 40 colegios', 'Alcaldía de Medellín', 'luciernaga', 5200, '2026-03-02', '2026-09-30', 4, 100, 100],
  ['barranquilla', 'obra', 'Canal para evitar inundaciones', 'Alcaldía de Barranquilla', 'nisperos', 32000, '2025-06-03', '2026-10-30', 3, 88, 85],
  ['barranquilla', 'servicio', 'Comida para los colegios', 'Alcaldía de Barranquilla', 'curuba', 18500, '2026-02-02', '2026-12-15', 5, 92, 90],
  ['cartagena', 'obra', 'Nuevo centro de salud', 'Alcaldía de Cartagena', 'nisperos', 14200, '2025-09-01', '2026-12-31', 1, 55, 85],
  ['cartagena', 'obra', 'Arreglo de un muelle para lanchas', 'Alcaldía de Cartagena', 'guacharaca', 3900, '2026-05-04', '2027-03-31', 4, 60, 55],
  ['tunja', 'obra', 'Cambio de tubos del acueducto', 'Alcaldía de Tunja', 'caracoli', 6700, '2026-01-13', '2026-12-20', 5, 96, 90],
  ['yopal', 'obra', 'Puente en una vía rural', 'Gobernación de Casanare', 'guacharaca', 9800, '2025-11-04', '2026-11-15', 2, 72, 75],
  ['yopal', 'servicio', 'Médicos para las veredas', 'Alcaldía de Yopal', 'yarumo', 1300, '2026-08-03', '2026-12-31', 0, 78, 70],
  ['quibdo', 'obra', 'Techos y baños para 9 escuelas', 'Alcaldía de Quibdó', 'guacharaca', 7600, '2026-04-01', '2027-02-28', 1, 65, 60],
  ['quibdo', 'compra', 'Dos lanchas ambulancia', 'Gobernación del Chocó', 'mirlo', 2100, '2026-05-04', '2026-10-30', 0, 100, 100],
  ['riohacha', 'servicio', 'Carrotanques con agua potable', 'Alcaldía de Riohacha', 'caracoli', 6900, '2026-03-02', '2026-12-31', 0, 88, 92],
  ['riohacha', 'obra', 'Pozos de agua para 14 comunidades', 'Gobernación de La Guajira', 'caracoli', 11300, '2026-02-02', '2027-06-30', 4, 58, 55],
  ['villavicencio', 'obra', 'Luces nuevas para calles y parques', 'Alcaldía de Villavicencio', 'luciernaga', 5900, '2026-06-01', '2026-12-15', 7, 90, 80],
  ['pasto', 'obra', 'Plaza de mercado', 'Alcaldía de Pasto', 'nisperos', 12600, '2025-10-01', '2027-04-30', 3, 74, 70],
  ['tumaco', 'obra', 'Acueducto para tres barrios', 'Alcaldía de Tumaco', 'caracoli', 16800, '2025-08-04', '2026-12-31', 2, 60, 90],
  ['tumaco', 'compra', 'Uniformes y útiles escolares', 'Alcaldía de Tumaco', 'mirlo', 1700, '2026-01-13', '2026-04-30', 5, 100, 100],
  ['barrancabermeja', 'obra', 'Planta para limpiar aguas sucias', 'Alcaldía de Barrancabermeja', 'caracoli', 41000, '2026-01-13', '2028-06-30', 4, 35, 38],
  ['cali', 'servicio', 'Arreglo y cuidado de semáforos', 'Alcaldía de Cali', 'luciernaga', 4600, '2026-04-01', '2027-03-31', 0, 68, 66],
  ['cali', 'obra', 'Parque y canchas en el oriente', 'Alcaldía de Cali', 'nisperos', 9300, '2026-03-02', '2026-12-10', 8, 97, 92],
  ['05088', 'obra', 'Arreglo del parque principal', 'Alcaldía de Bello', 'nisperos', 3100, '2026-03-02', '2026-12-31', 5, 88, 80],
  ['05266', 'servicio', 'Cuidado de árboles y jardines', 'Alcaldía de Envigado', 'guacharaca', 1200, '2026-02-02', '2026-12-31', 4, 90, 85],
  ['05615', 'obra', 'Vía entre veredas', 'Gobernación de Antioquia', 'morrocoy', 14800, '2026-01-13', '2027-08-31', 6, 52, 50],
  ['05837', 'obra', 'Agua potable para el puerto', 'Gobernación de Antioquia', 'caracoli', 19500, '2025-10-01', '2026-11-20', 2, 70, 74],
  ['08433', 'obra', 'Colegio nuevo', 'Gobernación del Atlántico', 'nisperos', 11900, '2026-02-02', '2027-05-31', 5, 63, 60],
  ['13430', 'compra', 'Ambulancia para el hospital', 'Gobernación de Bolívar', 'yarumo', 900, '2026-06-01', '2026-10-15', 3, 100, 100],
  ['15238', 'obra', 'Terminal de buses', 'Alcaldía de Duitama', 'nisperos', 5400, '2026-04-01', '2027-06-30', 4, 55, 50],
  ['15759', 'servicio', 'Comida para los colegios', 'Alcaldía de Sogamoso', 'curuba', 2300, '2026-02-02', '2026-12-15', 3, 94, 90],
  ['68307', 'obra', 'Arreglo de andenes', 'Alcaldía de Girón', 'guacharaca', 1800, '2026-05-04', '2026-12-20', 6, 89, 80],
  ['68679', 'servicio', 'Luces de calles y parques', 'Alcaldía de San Gil', 'luciernaga', 1100, '2026-07-01', '2027-06-30', 2, 45, 40],
  ['76834', 'compra', 'Medicinas para puestos de salud', 'Alcaldía de Tuluá', 'yarumo', 1600, '2026-05-04', '2026-12-31', 5, 90, 88],
  ['76892', 'obra', 'Muro para contener el río', 'Gobernación del Valle del Cauca', 'guacharaca', 8700, '2026-03-02', '2027-02-28', 1, 80, 75],
  [null, 'obra', 'Arreglo de 60 km de carretera', 'Instituto Nacional de Vías', 'morrocoy', 186000, '2025-03-03', '2027-12-31', 3, 62, 60],
  [null, 'servicio', 'Internet para 500 escuelas rurales', 'Ministerio de Educación', 'luciernaga', 94000, '2026-01-13', '2027-06-30', 1, 30, 62],
  [null, 'compra', 'Vacunas para todo el país', 'Ministerio de Salud', 'yarumo', 72000, '2026-01-13', '2026-12-31', 0, 95, 95],
  [null, 'servicio', 'Comida para niños pequeños', 'Instituto de Bienestar Familiar', 'curuba', 128000, '2026-01-13', '2026-12-20', 9, 96, 94],
];

export const contratos: Contrato[] = filas.map(([lugar, tipo, que, entidad, empresa, valor, inicio, fin, compitieron, avance, pagado], i) => ({
  id: `c${i + 1}`, codigo: lugar ? codigoDe(lugar) : 'co', tipo, que, entidad, empresa, valor, inicio, fin, modo: compitieron ? 'abierto' : 'directo', compitieron, avance, pagado,
}));

const dias = (desde: string, hasta: string) => (Date.parse(hasta) - Date.parse(desde)) / 864e5;
/** Qué parte del plazo ya pasó, de 0 a 1. */
export const transcurrido = (inicio: string, fin: string) => Math.max(0, Math.min(1, dias(inicio, HOY) / dias(inicio, fin)));

/** Puntos de diferencia desde los que se avisa, y valor desde el que un contrato directo es alto. */
export const MARGEN = 25, VALOR_ALTO = 5000;

export const REGLAS = [
  { nombre: 'Solo una empresa participó', regla: 'Hubo concurso, pero se presentó una sola empresa. Sin otras ofertas, es difícil saber si el precio es bueno.' },
  { nombre: 'Se ha pagado mucho más de lo hecho', regla: `Lo pagado supera a lo hecho por ${MARGEN} puntos o más. Si la empresa no termina, cuesta recuperar ese dinero.` },
  { nombre: 'Va atrasado', regla: `Ya pasó la fecha de entrega y no está listo, o va ${MARGEN} puntos o más por debajo de lo que debería llevar a estas alturas.` },
  { nombre: 'Contrato grande sin concurso', regla: `Se eligió a dedo y vale $${VALOR_ALTO.toLocaleString('es-CO')} millones o más. La ley lo permite en algunos casos, pero conviene saber por qué.` },
] as const;

export interface Alerta { nombre: string; porque: string }
export function alertas(c: Contrato): Alerta[] {
  const esperado = Math.round(transcurrido(c.inicio, c.fin) * 100);
  const r: Alerta[] = [];
  const avisa = (i: number, porque: string) => r.push({ nombre: REGLAS[i]!.nombre, porque });
  if (c.modo === 'abierto' && c.compitieron === 1) avisa(0, 'Hubo concurso, pero nadie más se presentó. No hay otro precio para comparar.');
  if (c.pagado - c.avance >= MARGEN) avisa(1, `Ya se pagó el ${c.pagado} %, pero solo está hecho el ${c.avance} %.`);
  if (c.avance < 100 && c.fin < HOY) avisa(2, `La fecha de entrega ya pasó y está hecho el ${c.avance} %.`);
  else if (esperado - c.avance >= MARGEN) avisa(2, `Ya pasó el ${esperado} % del plazo, pero solo está hecho el ${c.avance} %.`);
  if (c.modo === 'directo' && c.valor >= VALOR_ALTO) avisa(3, 'La empresa se eligió sin concurso y el contrato es de mucho dinero.');
  return r;
}

export const suma = (lista: Contrato[]) => lista.reduce((t, c) => t + c.valor, 0);
/** Los contratos de un departamento, un municipio o, con 'co', los que sirven a varios lugares. */
export const enLugar = (codigo: string) => contratos.filter((c) => c.codigo.startsWith(codigo));
export const entidades = [...new Set(contratos.map((c) => c.entidad))];
/** Las empresas, de la que más recibe a la que menos. */
export const porEmpresa = () =>
  Object.entries(empresas)
    .map(([id, nombre]) => { const suyos = contratos.filter((c) => c.empresa === id); return { id, nombre, suyos, total: suma(suyos) }; })
    .sort((a, b) => b.total - a.total);
