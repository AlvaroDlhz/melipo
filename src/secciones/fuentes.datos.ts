import crudo from '../datos/colombia.json';
import type { Datos } from '../tipos';
import type { Destino } from '../asistente';

const { temas, generado } = crudo as Datos;
// Sin zona horaria fija, en Colombia saldría el día anterior.
export const ACTUALIZADO = new Date(`${generado}T00:00:00Z`).toLocaleDateString('es-CO', { timeZone: 'UTC', day: 'numeric', month: 'long', year: 'numeric' });

export interface Fuente {
  tipo: 'oficial' | 'ejemplo';
  nombre: string;
  /** Qué es el dato, en palabras sencillas. */
  que: string;
  /** Oficial: quién lo publica. De ejemplo: de dónde saldría el dato real. */
  entidad: string;
  anio?: string;
  actualizado?: string;
  url?: string;
  ir?: Destino;
  detalle?: [nombre: string, entidad: string][];
}

const MAPAS = '22 de diciembre de 2026';
const internet = temas.find((t) => t.id === 'conectividad')!;
const oficiales: Fuente[] = [
  ...temas.map((t): Fuente => ({ tipo: 'oficial', nombre: `${t.nombre}: ${t.indicador[0]!.toLowerCase()}${t.indicador.slice(1)}`.replace(': pIB', ': PIB'), que: t.explicacion, entidad: t.fuente, anio: String(t.anio), actualizado: ACTUALIZADO, url: t.url, ir: { vista: t.id } })),
  // `scripts/datos.ts` toma la población de la misma tabla que el internet.
  { tipo: 'oficial', nombre: 'Población de los departamentos', que: 'Cuántas personas viven en cada departamento.', entidad: `DANE, en los datos de internet del ${internet.fuente}`, anio: String(internet.anio), actualizado: ACTUALIZADO, url: internet.url, ir: { vista: 'general' } },
  // Las tres las descarga `scripts/geografia.ts`.
  { tipo: 'oficial', nombre: 'Municipios y pueblos', que: 'Los nombres, los códigos y dónde queda cada municipio, ciudad y pueblo.', entidad: 'DANE, en la lista llamada Divipola', anio: '2025', actualizado: MAPAS, url: 'https://www.datos.gov.co/d/xaxy-8nri', ir: { vista: 'municipio' } },
  { tipo: 'oficial', nombre: 'Límites de los municipios', que: 'La forma de cada municipio en el mapa. Los dibujos están simplificados: no sirven para decidir por dónde pasa un límite.', entidad: 'DANE, en la copia abierta de geoBoundaries', anio: '2020', actualizado: MAPAS, url: 'https://www.geoboundaries.org/', ir: { vista: 'municipio' } },
  { tipo: 'oficial', nombre: 'Población de los municipios', que: 'Cuántas personas viven en cada municipio.', entidad: `DANE, en los datos de internet del ${internet.fuente}`, anio: '2025', actualizado: MAPAS, url: 'https://www.datos.gov.co/d/tvzi-ba2g', ir: { vista: 'municipio' } },
  { tipo: 'oficial', nombre: 'Constitución: cómo se reparte el poder', que: 'De aquí sale la explicación de qué hace cada rama y quién vigila a quién. El texto enlazado es oficial, pero lo que lees en Melipo es un resumen: conviene contrastarlo.', entidad: 'Secretaría del Senado', anio: '1991, con sus cambios', actualizado: 'No se copia: abrimos el texto original', url: 'http://www.secretariasenado.gov.co/constitucion-politica', ir: { vista: 'poder' } },
];

const DANE = 'DANE';
const HACIENDA = 'Ministerio de Hacienda';
const BANCO = 'Banco de la República';
/** De dónde saldría cada cifra del Panorama, por su id en `ejemplo.ts`. */
export const PANORAMA: Record<string, [string, string]> = {
  pib: ['PIB y de dónde sale', DANE], crecimiento: ['Crecimiento', DANE], 'pib-persona': ['PIB por habitante', DANE], inflacion: ['Inflación', DANE], desempleo: ['Desempleo', DANE],
  dolar: ['Dólar', 'Superintendencia Financiera'], presupuesto: ['Presupuesto nacional', HACIENDA], deuda: ['Deuda pública', HACIENDA],
  exportaciones: ['Exportaciones', DANE], importaciones: ['Importaciones', DANE], remesas: ['Remesas', BANCO], inversion: ['Inversión extranjera', BANCO],
  poblacion: ['Población', DANE], vida: ['Esperanza de vida', DANE], pobreza: ['Pobreza monetaria', DANE], desigualdad: ['Desigualdad', DANE], homicidios: ['Homicidios', 'Policía Nacional'], informalidad: ['Trabajo informal', DANE],
  electricidad: ['Acceso a electricidad', 'Ministerio de Minas y Energía'], agua: ['Acceso a agua potable', DANE], internet: ['Hogares con internet', DANE], renovable: ['Energía renovable', 'Unidad de Planeación Minero Energética'], bosque: ['Bosque', 'IDEAM'], deforestacion: ['Deforestación', 'IDEAM'],
};

const ejemplo = (vista: string, nombre: string, que: string, entidad: string, detalle?: Fuente['detalle']): Fuente => ({ tipo: 'ejemplo', nombre, que, entidad, ir: { vista }, ...(detalle && { detalle }) });
const ejemplos: Fuente[] = [
  ejemplo('panorama', 'Panorama', 'Las cifras del país: economía, personas, servicios y ambiente.', 'DANE, Banco de la República y otras entidades', Object.values(PANORAMA)),
  ejemplo('municipio', 'Mi municipio', 'Las personas que gobiernan y los servicios de 12 municipios. Los lugares, el mapa y la población sí son reales.', 'DANE, Departamento Nacional de Planeación (DNP) y cada alcaldía'),
  ejemplo('poder', 'Personas en el poder', 'Los nombres, caras, estudios y trabajos de quienes ocupan los cargos.', 'Función Pública, donde están las hojas de vida'),
  ejemplo('poder', 'Procesos y condenas', 'Las investigaciones, sanciones y condenas de esas personas inventadas.', 'Procuraduría, Contraloría y Rama Judicial'),
  ejemplo('presupuesto', 'Presupuesto', 'Cuánto va a cada sector y a cada departamento, y cuánto se ha gastado. La población sí es real.', 'Ministerio de Hacienda'),
  ejemplo('contratos', 'Contratos', 'Los contratos, las empresas y los precios.', 'SECOP, la página de contratos de Colombia Compra Eficiente'),
  ejemplo('regalias', 'Regalías', 'El dinero del petróleo y las minas, y las obras que paga.', 'Departamento Nacional de Planeación (DNP)'),
  ejemplo('elecciones', 'Elecciones', 'Los candidatos, los partidos, los votos y el dinero de las campañas.', 'Registraduría y Consejo Nacional Electoral (CNE)'),
  ejemplo('promesas', 'Promesas y resultados', 'Lo que prometió cada gobernante y cuánto ha cumplido.', 'Planes de gobierno y de desarrollo, y los informes de cada entidad'),
  ejemplo('participa', 'Reportes y propuestas', 'Los reportes, las propuestas y los apoyos que ya aparecen.', 'Las personas que usen Melipo y las respuestas de cada alcaldía'),
];

export const fuentes: Fuente[] = [...oficiales, ...ejemplos];
