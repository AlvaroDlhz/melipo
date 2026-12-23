import { dice } from './base';
import { municipios, type Municipio } from './lugares';
import { codigoDe, conDatos, existe, nivelDe } from './territorio';
import { personas, type Aspecto, type Pelo } from '../personas';

const a = (pelo: Pelo, piel: Aspecto['piel'], mas: Omit<Aspecto, 'pelo' | 'piel'> = {}): Aspecto => ({ pelo, piel, ...mas });
/** Cómo se dibuja cada persona (todas inventadas): siempre igual, por su nombre. */
export const ASPECTOS: Record<string, Aspecto> = {
  'Esteban Zuluaga Mira': a('corto', 0, { gafas: true }), 'Piedad Echavarría Luna': a('largo', 0, { canas: true }),
  'Karina Movilla Prado': a('largo', 1), 'Joaquín Barraza Ortega': a('calvo', 1, { barba: true }),
  'Rafael Marimón Puello': a('rizado', 2), 'Nelly Arrieta Cassiani': a('recogido', 2, { gafas: true }),
  'Consuelo Fagua Pinto': a('recogido', 0, { canas: true }), 'Hernando Sotelo Cely': a('corto', 0, { canas: true, gafas: true }),
  'Wilmer Tarache Gil': a('corto', 1, { barba: true }), 'Dora Inocencio Barrera': a('rizado', 1),
  'Yirleza Moya Rentería': a('rizado', 2, { gafas: true }), 'Arnulfo Cuesta Palomeque': a('calvo', 2),
  'Remedios Epieyú Brito': a('largo', 2), 'Álvaro Pimienta Solano': a('corto', 1, { canas: true }),
  'Gonzalo Rey Baquero': a('calvo', 0, { gafas: true }), 'Mireya Parrado Clavijo': a('recogido', 1),
  'Fabián Jojoa Delgado': a('corto', 1, { gafas: true }), 'Socorro Benavides Erazo': a('largo', 1, { canas: true, gafas: true }),
  // Es la misma persona que aparece en el perfil de Alcaldías.
  'Yolanda Mestizo Parra': personas.alcaldias!.aspecto,
  'Néstor Acevedo Pico': a('corto', 0, { barba: true }), 'Leonor Serrano Plata': a('recogido', 0),
  'Marcela Lasso Holguín': a('rizado', 0), 'Iván Sinisterra Rojas': a('corto', 2, { barba: true, gafas: true }),
};

/** De cada 100, cuántos lo tienen. CIFRAS INVENTADAS. */
export const SERVICIOS = [
  ['Agua', 'casas tienen agua potable'],
  ['Luz', 'casas tienen luz'],
  ['Internet', 'casas tienen internet'],
  ['Colegios', 'niños y jóvenes van al colegio'],
  ['Basura', 'casas tienen recogida de basura'],
  ['Vías', 'calles están en buen estado'],
] as const;
export const servicios: Record<string, number[]> = {
  medellin: [97, 99, 84, 93, 98, 72], barranquilla: [96, 99, 73, 91, 96, 68], cartagena: [88, 98, 66, 89, 90, 54], tunja: [97, 99, 81, 95, 97, 66],
  yopal: [71, 97, 62, 90, 92, 58], quibdo: [42, 92, 38, 81, 68, 31], riohacha: [55, 88, 36, 76, 74, 40], villavicencio: [84, 98, 69, 91, 95, 57],
  pasto: [92, 98, 64, 90, 91, 59], tumaco: [38, 86, 27, 74, 57, 28], barrancabermeja: [86, 98, 65, 91, 93, 55], cali: [95, 99, 80, 92, 96, 61],
};
export const enPalabras = (n: number) => (n >= 85 ? 'Bien' : n >= 60 ? 'Regular' : 'Mal');

const CLAVE = 'melipo.municipio';
/** Código del DANE del municipio donde la persona dijo que vive. Sin permiso para guardar, no hay ninguno. */
export function miCodigo(): string | undefined {
  try {
    const codigo = codigoDe(localStorage.getItem(CLAVE) ?? '');
    return nivelDe(codigo) === 'municipio' && existe(codigo) ? codigo : undefined;
  } catch { return undefined; }
}
export function guardar(codigo: string) {
  try { localStorage.setItem(CLAVE, codigo); } catch { /* Navegación privada: vale solo para esta visita. */ }
}
/** El municipio donde vive, si es uno de los que ya tienen datos de ejemplo. */
export const guardado = (): Municipio | undefined => { const c = miCodigo(); return c ? conDatos(c) : undefined; };

/** El municipio que nombra una pregunta ya pasada por `limpiar`. */
export const municipioEn = (q: string) => municipios.find((m) => dice(q, m.nombre));
/** Los municipios de Melipo en el departamento que nombra la pregunta. */
export function deptoEn(q: string): Municipio[] {
  const sin = q.replaceAll(' norte de santander ', ' ');
  return municipios.filter((m) => dice(sin, m.departamento.replace('La ', '')) || (m.codigoDepto === '76' && dice(sin, 'valle')));
}
