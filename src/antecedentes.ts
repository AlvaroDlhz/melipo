// TODO ES INVENTADO: procesos, condenas y personas anteriores, para probar el
// diseño. Con datos reales, cada proceso debe llevar su fuente oficial.
import { personas, type Aspecto, type Pelo } from './personas';

export type Estado = 'abierto' | 'archivado' | 'absuelto' | 'sancion' | 'condena';
/** Qué quiere decir cada estado, en palabras sencillas. */
export const ESTADOS: Record<Estado, { nombre: string; significa: string }> = {
  abierto: { nombre: 'En investigación', significa: 'Todavía no hay una decisión.' },
  archivado: { nombre: 'Cerrado', significa: 'No encontraron pruebas para seguir.' },
  absuelto: { nombre: 'Declarado inocente', significa: 'Un juez decidió que no es culpable.' },
  sancion: { nombre: 'Con sanción', significa: 'Recibió un castigo que no es de cárcel.' },
  condena: { nombre: 'Con condena', significa: 'Un juez decidió que es culpable.' },
};

export interface Proceso { asunto: string; quien: string; anio: number; estado: Estado; detalle?: string }

/** Por el identificador del cargo. Quien no aparece no tiene ninguno. */
export const procesos: Record<string, Proceso[]> = {
  presidencia: [{ asunto: 'Contrato de comedores escolares', quien: 'Contraloría', anio: 2016, estado: 'archivado' }],
  vicepresidencia: [{ asunto: 'Compra de equipos para un hospital', quien: 'Procuraduría', anio: 2018, estado: 'absuelto' }],
  gobernaciones: [
    { asunto: 'Retrasos en la obra de una vía', quien: 'Contraloría', anio: 2025, estado: 'abierto' },
    { asunto: 'Contrato sin concurso', quien: 'Procuraduría', anio: 2018, estado: 'sancion', detalle: 'Multa de tres meses de sueldo.' },
  ],
  senado: [{ asunto: 'Uso de su cargo para dar un empleo', quien: 'Corte Suprema', anio: 2025, estado: 'abierto' }],
  camara: [{ asunto: 'Informe tardío de los gastos de campaña', quien: 'Consejo Nacional Electoral', anio: 2022, estado: 'sancion', detalle: 'Multa ya pagada.' }],
  alcaldias: [{ asunto: 'Contrato de recolección de basura', quien: 'Personería', anio: 2025, estado: 'abierto' }],
};

export interface Anterior { nombre: string; desde: number; hasta: number; salida: string; condena?: string; aspecto: Aspecto }

type Fila = [nombre: string, genero: 'm' | 'f', salida?: string, condena?: string];
const RENUNCIA = 'Renunció antes de terminar';
/** De la más reciente a la más antigua; [años que dura el periodo, personas]. */
const ANTERIORES: Record<string, [number, Fila[]]> = {
  presidencia: [4, [['Rodrigo Salcedo Pinto', 'm'], ['Adriana Uribe Lemos', 'f'], ['Fernando Cárdenas Ruiz', 'm']]],
  vicepresidencia: [4, [['Nidia Palacios Roa', 'f'], ['Alberto Vergara Díaz', 'm', RENUNCIA], ['Gloria Mena Asprilla', 'f']]],
  ministerios: [2, [['Pablo Escandón Ríos', 'm'], ['Sandra Gaitán Mora', 'f', RENUNCIA], ['Iván Trujillo Paz', 'm']]],
  gobernaciones: [4, [['Miriam Lozada Peña', 'f'], ['Óscar Barrios Vega', 'm', 'Un juez lo sacó del cargo', 'Condena en 2021 por desviar dinero de obras'], ['Luis Enrique Sáenz Cruz', 'm']]],
  alcaldias: [4, [['Carlos Quintero Ibarra', 'm', undefined, 'Condena en 2025 por un contrato falso'], ['Rosa Elena Cortés Biojó', 'f'], ['Hugo Angulo Preciado', 'm']]],
  senado: [4, [['Mauricio Torrado Silva', 'm'], ['Elsa Pombo Arrieta', 'f'], ['Jairo Benítez Mora', 'm', 'Perdió su curul', 'Condena en 2017 por comprar votos']]],
  camara: [4, [['Diana Valencia Soto', 'f'], ['Andrés Giraldo Mesa', 'm'], ['Teresa Hoyos Marín', 'f']]],
  constitucional: [8, [['Álvaro Nieto Galvis', 'm'], ['Cecilia Rueda Ponce', 'f']]],
  suprema: [8, [['Margarita Leal Ochoa', 'f'], ['Ernesto Bonilla Daza', 'm']]],
  'consejo-estado': [8, [['Jorge Rangel Pacheco', 'm'], ['Stella Cárdenas Ortiz', 'f']]],
  judicatura: [8, [['Patricia Vides Mercado', 'f'], ['Manuel Doria Luna', 'm']]],
  fiscalia: [4, [['Camilo Rengifo Olaya', 'm'], ['Ángela Suárez Pardo', 'f', RENUNCIA], ['Néstor Pineda Rojas', 'm']]],
  procuraduria: [4, [['Liliana Cuéllar Tovar', 'f'], ['Ricardo Manrique Polo', 'm'], ['Marta Perdomo Silva', 'f']]],
  contraloria: [4, [['Felipe Rey Baquero', 'm'], ['Claudia Forero Nieto', 'f'], ['Darío Acosta Mejía', 'm']]],
  defensoria: [4, [['Luz Dary Grueso Cuero', 'f'], ['Emilio Paz Caicedo', 'm'], ['Inés Valdés Orobio', 'f']]],
  registraduria: [4, [['Olga Botero Henao', 'f'], ['Raúl Londoño Arias', 'm'], ['Beatriz Marulanda Gil', 'f']]],
  cne: [4, [['Simón Támara Ruiz', 'm'], ['Eugenia Merlano Díaz', 'f'], ['Víctor Oyola Pérez', 'm']]],
};

function aspecto(genero: 'm' | 'f', n: number): Aspecto {
  const peinados: Pelo[] = genero === 'f' ? ['largo', 'recogido', 'rizado'] : ['corto', 'calvo', 'corto', 'rizado'];
  return { pelo: peinados[n % peinados.length]!, piel: (n % 3) as 0 | 1 | 2, canas: n % 4 < 2, gafas: n % 5 === 0, barba: genero === 'm' && n % 3 === 1 };
}

export const anteriores: Record<string, Anterior[]> = Object.fromEntries(
  Object.entries(ANTERIORES).map(([id, [periodo, filas]], i) => {
    let hasta = personas[id]!.desde;
    return [id, filas.map(([nombre, genero, salida, condena], j): Anterior => {
      const desde = hasta - periodo;
      const a = { nombre, desde, hasta, salida: salida ?? 'Terminó su periodo', condena, aspecto: aspecto(genero, i * 3 + j * 2) };
      hasta = desde;
      return a;
    })];
  }),
);
