// TODO ES INVENTADO: personas, partidos, empresas, leyes, votos, cifras y topes.
// Solo son reales los lugares y la fecha de las próximas elecciones locales.
import { personas, type Aspecto } from '../personas';
import { cargos } from '../poder.datos';

const alfabetico = <T extends { nombre: string }>(lista: T[]) => lista.sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));

export interface Eleccion { id: string; corto: string; nombre: string; /** Tope inventado, en millones. */ tope: number; municipios: string[] }
export const elecciones: Eleccion[] = [
  { id: 'tunja', corto: 'Tunja', nombre: 'Alcaldía de Tunja', tope: 1200, municipios: ['tunja'] },
  { id: 'barrancabermeja', corto: 'Barrancabermeja', nombre: 'Alcaldía de Barrancabermeja', tope: 1500, municipios: ['barrancabermeja'] },
  { id: 'narino', corto: 'Nariño', nombre: 'Gobernación de Nariño', tope: 3000, municipios: ['pasto', 'tumaco'] },
];

export type Origen = 'personas' | 'empresas' | 'partido' | 'propio' | 'publico';
export const ORIGENES: Record<Origen, { nombre: string; que: string }> = {
  personas: { nombre: 'Personas', que: 'Gente que decidió aportar' },
  empresas: { nombre: 'Empresas', que: 'Negocios que aportaron' },
  partido: { nombre: 'Su partido', que: 'Dinero que le dio el partido' },
  propio: { nombre: 'Su propio dinero', que: 'Lo puso la misma persona' },
  publico: { nombre: 'Dinero público', que: 'Lo pone el Estado, con impuestos' },
};

export interface Candidatura {
  id: string; nombre: string; eleccion: string; partido: string; aspecto: Aspecto; edad: number; acerca: string;
  propuestas: string[];
  experiencia: { puesto: string; desde: number; hasta: number }[];
  /** En millones de pesos. Las empresas van una por una. */
  aportes: { personas: number; partido: number; propio: number; publico: number; empresas: [nombre: string, millones: number][]; cuantas: number };
}
const c = (
  id: string, nombre: string, eleccion: string, partido: string, aspecto: Aspecto, edad: number, acerca: string, propuestas: string[],
  experiencia: [string, number, number][], [cuantas, dePersonas, partidoPone, propio, publico]: [number, number, number, number, number], empresas: [string, number][],
): Candidatura => ({
  id, nombre, eleccion, partido, aspecto, edad, acerca, propuestas,
  experiencia: experiencia.map(([puesto, desde, hasta]) => ({ puesto, desde, hasta })),
  aportes: { cuantas, personas: dePersonas, partido: partidoPone, propio, publico, empresas },
});

export const candidaturas = alfabetico([
  c('nidia', 'Nidia Cárdenas Umba', 'tunja', 'Partido Cauce', { pelo: 'recogido', piel: 0, gafas: true }, 48, 'Profesora de colegio. Nació y vive en Tunja.',
    ['Abrir los colegios por la tarde para hacer tareas y deporte', 'Cambiar tuberías viejas en los barrios con más cortes de agua', 'Publicar cada mes en qué se gasta el dinero'],
    [['Rectora de un colegio público', 2016, 2026], ['Profesora de ciencias', 2003, 2016]], [214, 180, 150, 40, 210], [['Lácteos Tunsaví', 60]]),
  c('german', 'Germán Suesca Rativa', 'tunja', 'Movimiento Brújula', { pelo: 'calvo', piel: 1, barba: true }, 55, 'Ingeniero civil. Ha trabajado en obras de varios pueblos de Boyacá.',
    ['Arreglar primero las vías por donde pasan más buses', 'Poner luz en los parques que no tienen', 'Hacer un plan para reparar los andenes'],
    [['Director de una empresa de obras', 2014, 2026], ['Secretario de Obras', 2008, 2011]], [96, 130, 200, 160, 210], [['Maderas Quimbalí', 90], ['Transportes Arunquí', 75]]),
  c('paola', 'Paola Andrea Tibaná Rojas', 'tunja', 'Unión Alameda', { pelo: 'largo', piel: 1 }, 36, 'Administradora pública. Fue concejal de la ciudad.',
    ['Pedir citas médicas por teléfono y sin hacer fila', 'Crear un fondo pequeño para negocios de barrio', 'Hacer reuniones abiertas en cada comuna'],
    [['Concejal', 2020, 2023], ['Asesora de proyectos', 2014, 2019]], [342, 260, 90, 25, 210], []),
  c('edgar', 'Édgar Plata Quiñonez', 'barrancabermeja', 'Unión Alameda', { pelo: 'corto', piel: 1, canas: true }, 60, 'Médico. Dirigió un centro de salud durante doce años.',
    ['Ampliar el horario de los centros de salud', 'Recoger la basura un día más por semana', 'Dar cursos gratis de oficios a jóvenes'],
    [['Director de un centro de salud', 2012, 2024], ['Médico general', 1994, 2012]], [178, 210, 180, 90, 320], [['Ferretería Yarupal', 45]]),
  c('luz-dary', 'Luz Dary Ayala Rangel', 'barrancabermeja', 'Partido Cauce', { pelo: 'rizado', piel: 2 }, 44, 'Líder de su barrio y dueña de una panadería.',
    ['Llevar agua a los barrios que la reciben por horas', 'Abrir guarderías cerca de las zonas de trabajo', 'Comprar comida para los colegios a campesinos de la región'],
    [['Dueña de una panadería', 2010, 2026], ['Presidenta de la junta de su barrio', 2016, 2021]], [405, 290, 120, 35, 320], []),
  c('ramiro', 'Ramiro Santos Lizcano', 'barrancabermeja', 'Movimiento Faro', { pelo: 'corto', piel: 0, gafas: true }, 51, 'Economista. Ha trabajado en empresas y en la alcaldía.',
    ['Crear un centro para buscar empleo', 'Arreglar el puerto y el paseo junto al río', 'Hacer todos los trámites por internet y también en ventanilla'],
    [['Gerente de una empresa de transporte', 2017, 2025], ['Secretario de Hacienda', 2012, 2015]], [88, 150, 240, 200, 320], [['Transportes Arunquí', 140], ['Hotel Brisa Yumaré', 100]]),
  c('aura', 'Aura Chamorro Tulcán', 'narino', 'Movimiento Faro', { pelo: 'largo', piel: 1, canas: true }, 57, 'Ingeniera agrónoma. Trabaja con familias campesinas.',
    ['Mejorar las vías que usan los campesinos para vender', 'Llevar internet a los colegios rurales', 'Tener lanchas ambulancia en la costa'],
    [['Diputada', 2020, 2023], ['Directora de una cooperativa', 2005, 2018]], [512, 460, 380, 70, 700], [['Café Altonube', 120]]),
  c('wilson', 'Wilson Quiñones Landázuri', 'narino', 'Movimiento Brújula', { pelo: 'rizado', piel: 2, barba: true }, 46, 'Abogado. Nació en la costa y ha trabajado en Pasto y Tumaco.',
    ['Construir acueductos pequeños en veredas', 'Dar becas de transporte para estudiar', 'Atender en la costa una semana de cada mes'],
    [['Secretario de Gobierno', 2020, 2024], ['Abogado de comunidades', 2006, 2019]], [267, 310, 420, 150, 700], [['Pesquera Marimbazul', 180], ['Café Altonube', 95]]),
]);
export const desglose = (x: Candidatura): Record<Origen, number> => ({ ...x.aportes, empresas: x.aportes.empresas.reduce((s, [, v]) => s + v, 0) });
export const recibido = (x: Candidatura) => { const d = desglose(x); return (Object.keys(ORIGENES) as Origen[]).reduce((s, o) => s + d[o], 0); };

/** Cuántas personas votan en este Congreso de ejemplo. */
export const CONGRESISTAS = 280;
export interface Ley { id: string; nombre: string; frase: string; cambia: string; fecha: string; favor: number; contra: number; ausentes: number }
const l = (id: string, nombre: string, fecha: string, frase: string, cambia: string, favor: number, contra: number, ausentes: number): Ley => ({ id, nombre, fecha, frase, cambia, favor, contra, ausentes });
export const leyes: Ley[] = [
  l('transporte', 'Transporte para colegios rurales', '9 de diciembre de 2026', 'El Estado pagaría el transporte de estudiantes que viven lejos.', 'Los municipios recibirían dinero para buses, lanchas o bicicletas.', 176, 68, 36),
  l('recibos', 'Recibos fáciles de entender', '18 de noviembre de 2026', 'Las empresas de agua y luz tendrían que explicar cada cobro.', 'Los recibos dirían en palabras sencillas qué se cobra y cómo reclamar.', 201, 41, 38),
  l('domingos', 'Bibliotecas abiertas los domingos', '28 de octubre de 2026', 'Las bibliotecas públicas abrirían los domingos.', 'Cada municipio tendría que pagar un turno más.', 109, 124, 47),
  l('pagos', 'Pagos a tiempo a pequeños negocios', '30 de septiembre de 2026', 'Las entidades públicas tendrían 30 días para pagar lo que compran.', 'Si se demoran, tendrían que pagar un poco más.', 158, 80, 42),
  l('citas', 'Citas médicas por teléfono', '26 de agosto de 2026', 'Las citas se podrían pedir por teléfono sin tener que ir.', 'Los centros de salud tendrían que contestar en un tiempo máximo.', 187, 52, 41),
];
export const aprobada = (x: Ley) => x.favor > x.contra;

export type Voto = 'F' | 'C' | 'A';
export const VOTOS: Record<Voto, { nombre: string; estado: string }> = {
  F: { nombre: 'A favor', estado: 'medio' }, C: { nombre: 'En contra', estado: '' }, A: { nombre: 'Faltó', estado: 'linea' },
};
export interface Congresista { id: string; nombre: string; cargo: string; partido: string; aspecto: Aspecto; /** Uno por ley, en el orden de `leyes`. */ votos: Voto[]; perfil?: string }
const g = (id: string, nombre: string, cargo: string, partido: string, aspecto: Aspecto, votos: string): Congresista => ({ id, nombre, cargo, partido, aspecto, votos: [...votos] as Voto[] });
const conPerfil = (id: 'senado' | 'camara', partido: string, votos: string): Congresista => {
  const x = cargos.find((y) => y.id === id)!;
  return { ...g(id, x.persona, x.cargo, partido, personas[id]!.aspecto, votos), perfil: id };
};
export const congresistas = alfabetico([
  conPerfil('senado', 'Partido Cauce', 'FFCFA'),
  conPerfil('camara', 'Movimiento Brújula', 'FFFCF'),
  g('beatriz', 'Beatriz Olarte Neira', 'Senadora', 'Unión Alameda', { pelo: 'recogido', piel: 0, canas: true }, 'CFCFF'),
  g('camilo', 'Camilo Yepes Arboleda', 'Representante', 'Movimiento Faro', { pelo: 'corto', piel: 1, barba: true }, 'FAFAF'),
  g('dalia', 'Dalia Pushaina Freyle', 'Representante', 'Partido Cauce', { pelo: 'largo', piel: 2 }, 'FFFFF'),
  g('hector', 'Héctor Fabio Monsalve Ruiz', 'Senador', 'Movimiento Faro', { pelo: 'calvo', piel: 0, gafas: true }, 'CCCFA'),
  g('ingrid', 'Ingrid Lozano Perea', 'Senadora', 'Movimiento Brújula', { pelo: 'rizado', piel: 2, gafas: true }, 'AFACF'),
  g('orlando', 'Orlando Caicedo Vera', 'Representante', 'Unión Alameda', { pelo: 'corto', piel: 1, canas: true }, 'FCCFC'),
]);
export const faltas = (x: Congresista) => x.votos.filter((v) => v === 'A').length;
export const vecesFalto = (x: Congresista) => (faltas(x) ? `Faltó a ${faltas(x)} de ${leyes.length} votaciones` : `No faltó a ninguna de las ${leyes.length} votaciones`);
