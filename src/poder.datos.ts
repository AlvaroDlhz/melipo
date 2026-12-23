// Cómo se organiza el poder público en Colombia, resumido de la Constitución
// de 1991. Los NOMBRES de las personas son inventados: solo prueban el diseño.

export type GrupoId = 'ciudadania' | 'ejecutiva' | 'legislativa' | 'judicial' | 'control' | 'electoral';

export interface Grupo { id: GrupoId; nombre: string; lema: string }

export interface Cargo {
  id: string;
  grupo: GrupoId;
  /** Nombre de la institución. */
  oficina: string;
  /** Persona de ejemplo y su cargo; la ciudadanía no tiene. */
  persona?: string;
  cargo?: string;
  objetivo: string;
  tareas: string[];
  llega?: string;
  periodo?: string;
}

/** Lo que un cargo hace frente a otros. Se lee: «de» + acción + «a». */
export interface Relacion { de: string; accion: string; a: string }

export const grupos: Grupo[] = [
  { id: 'ejecutiva', nombre: 'Rama ejecutiva', lema: 'Gobierna y ejecuta las leyes' },
  { id: 'legislativa', nombre: 'Rama legislativa', lema: 'Hace las leyes y vigila al Gobierno' },
  { id: 'judicial', nombre: 'Rama judicial', lema: 'Resuelve conflictos y aplica justicia' },
  { id: 'control', nombre: 'Órganos de control', lema: 'Vigilan a quienes ejercen el poder' },
  { id: 'electoral', nombre: 'Organización electoral', lema: 'Organiza y cuida las elecciones' },
];

export const cargos: Cargo[] = [
  {
    id: 'ciudadania', grupo: 'ciudadania', oficina: 'Ciudadanía',
    objetivo: 'Es de donde viene todo el poder público. Lo ejerce directamente o por medio de quienes elige.',
    tareas: ['Vota para elegir a sus representantes', 'Participa en referendos, consultas y cabildos', 'Puede pedir la revocatoria de alcaldes y gobernadores', 'Defiende sus derechos con la acción de tutela'],
  },

  {
    id: 'presidencia', grupo: 'ejecutiva', oficina: 'Presidencia', persona: 'Lucía Arbeláez Tovar', cargo: 'Presidenta de la República',
    objetivo: 'Dirigir el Gobierno y representar al país.',
    tareas: ['Es jefa de Estado y de Gobierno', 'Dirige las relaciones con otros países', 'Comanda las Fuerzas Militares y la Policía', 'Firma las leyes y las hace cumplir'],
    llega: 'Voto popular', periodo: '4 años, sin reelección',
  },
  {
    id: 'vicepresidencia', grupo: 'ejecutiva', oficina: 'Vicepresidencia', persona: 'Tomás Quiñones Vela', cargo: 'Vicepresidente de la República',
    objetivo: 'Reemplazar a quien ocupa la Presidencia cuando falte.',
    tareas: ['Asume la Presidencia en ausencias temporales o definitivas', 'Cumple las misiones que le encargue la Presidencia'],
    llega: 'Voto popular, en la misma fórmula de la Presidencia', periodo: '4 años',
  },
  {
    id: 'ministerios', grupo: 'ejecutiva', oficina: 'Ministerios', persona: 'Irene Solano Bustos', cargo: 'Ministra de Hacienda',
    objetivo: 'Convertir el plan de gobierno en políticas para cada sector.',
    tareas: ['Dirigen sectores como salud, educación o hacienda', 'Presentan proyectos de ley al Congreso', 'Ejecutan el presupuesto de su sector'],
    llega: 'Nombramiento de la Presidencia', periodo: 'Sin plazo fijo',
  },
  {
    id: 'territorios', grupo: 'ejecutiva', oficina: 'Gobernaciones y alcaldías', persona: 'Ramiro Castañeda Luna', cargo: 'Gobernador departamental',
    objetivo: 'Gobernar cada departamento y cada municipio.',
    tareas: ['Prestan servicios locales como agua, vías y colegios', 'Ejecutan su propio plan de desarrollo', 'Mantienen el orden público en su territorio'],
    llega: 'Voto popular', periodo: '4 años, sin reelección inmediata',
  },

  {
    id: 'senado', grupo: 'legislativa', oficina: 'Senado', persona: 'Amparo Riascos Mena', cargo: 'Presidenta del Senado',
    objetivo: 'Hacer las leyes con una mirada de todo el país.',
    tareas: ['Debate y aprueba leyes', 'Puede reformar la Constitución junto con la Cámara', 'Hace control político al Gobierno', 'Aprueba los ascensos de los altos mandos militares'],
    llega: 'Voto popular en todo el país', periodo: '4 años; su presidencia rota cada año',
  },
  {
    id: 'camara', grupo: 'legislativa', oficina: 'Cámara de Representantes', persona: 'Julián Ospina Carrillo', cargo: 'Presidente de la Cámara',
    objetivo: 'Hacer las leyes en nombre de cada departamento.',
    tareas: ['Debate y aprueba leyes', 'Estudia primero los proyectos sobre impuestos', 'Hace control político al Gobierno', 'Investiga y acusa a los más altos funcionarios'],
    llega: 'Voto popular, sobre todo por departamento', periodo: '4 años; su presidencia rota cada año',
  },

  {
    id: 'constitucional', grupo: 'judicial', oficina: 'Corte Constitucional', persona: 'Beatriz Montoya Prada', cargo: 'Presidenta de la Corte Constitucional',
    objetivo: 'Cuidar que se respete la Constitución.',
    tareas: ['Decide si una ley va contra la Constitución', 'Revisa los fallos de tutela', 'Revisa los tratados internacionales'],
    llega: 'Elección del Senado, de ternas', periodo: '8 años, sin reelección',
  },
  {
    id: 'suprema', grupo: 'judicial', oficina: 'Corte Suprema de Justicia', persona: 'Germán Villota Reyes', cargo: 'Presidente de la Corte Suprema',
    objetivo: 'Ser la última palabra en casos civiles, laborales y penales.',
    tareas: ['Revisa sentencias de los tribunales', 'Juzga a congresistas y otros altos funcionarios', 'Unifica cómo se interpreta la ley'],
    llega: 'Elección de la propia Corte, de una lista', periodo: '8 años, sin reelección',
  },
  {
    id: 'consejo-estado', grupo: 'judicial', oficina: 'Consejo de Estado', persona: 'Nohora Peñaranda Gil', cargo: 'Presidenta del Consejo de Estado',
    objetivo: 'Resolver los conflictos entre las personas y el Estado.',
    tareas: ['Decide si los actos del Gobierno son legales', 'Resuelve demandas contra entidades públicas', 'Asesora al Gobierno en asuntos jurídicos'],
    llega: 'Elección del propio Consejo, de una lista', periodo: '8 años, sin reelección',
  },
  {
    id: 'judicatura', grupo: 'judicial', oficina: 'Consejo Superior de la Judicatura', persona: 'Édgar Lozano Pabón', cargo: 'Presidente del Consejo Superior',
    objetivo: 'Administrar la Rama Judicial.',
    tareas: ['Maneja el presupuesto de los juzgados', 'Organiza la carrera judicial', 'Prepara listas de candidatos para las altas cortes'],
    llega: 'Elección de las altas cortes', periodo: '8 años',
  },
  {
    id: 'fiscalia', grupo: 'judicial', oficina: 'Fiscalía General', persona: 'Paula Andrade Rincón', cargo: 'Fiscal general',
    objetivo: 'Investigar los delitos y llevar a los responsables ante un juez.',
    tareas: ['Investiga delitos', 'Acusa ante los jueces', 'Protege a víctimas y testigos'],
    llega: 'Elección de la Corte Suprema, de una terna', periodo: '4 años, sin reelección',
  },

  {
    id: 'procuraduria', grupo: 'control', oficina: 'Procuraduría', persona: 'Hernán Bejarano Sosa', cargo: 'Procurador general',
    objetivo: 'Vigilar la conducta de quienes trabajan para el Estado.',
    tareas: ['Investiga faltas de servidores públicos', 'Defiende los derechos y el interés general', 'Interviene en procesos judiciales'],
    llega: 'Elección del Senado, de una terna', periodo: '4 años',
  },
  {
    id: 'contraloria', grupo: 'control', oficina: 'Contraloría', persona: 'Marcela Duque Fajardo', cargo: 'Contralora general',
    objetivo: 'Vigilar que el dinero público se use bien.',
    tareas: ['Revisa cómo gastan las entidades', 'Exige que se devuelva el dinero perdido', 'Informa al Congreso sobre las cuentas del Estado'],
    llega: 'Elección del Congreso en pleno', periodo: '4 años',
  },
  {
    id: 'defensoria', grupo: 'control', oficina: 'Defensoría del Pueblo', persona: 'Wilson Caicedo Mosquera', cargo: 'Defensor del pueblo',
    objetivo: 'Promover y defender los derechos humanos.',
    tareas: ['Orienta a las personas para reclamar sus derechos', 'Presenta tutelas en nombre de otros', 'Alerta sobre riesgos para la población'],
    llega: 'Elección de la Cámara, de una terna', periodo: '4 años',
  },

  {
    id: 'cne', grupo: 'electoral', oficina: 'Consejo Nacional Electoral', persona: 'Clara Inés Barreto Niño', cargo: 'Presidenta del CNE',
    objetivo: 'Vigilar que partidos y campañas cumplan las reglas.',
    tareas: ['Vigila la financiación de las campañas', 'Reconoce a los partidos', 'Declara los resultados nacionales'],
    llega: 'Elección del Congreso en pleno', periodo: '4 años',
  },
  {
    id: 'registraduria', grupo: 'electoral', oficina: 'Registraduría', persona: 'Fabio Urrutia Celis', cargo: 'Registrador nacional',
    objetivo: 'Organizar las elecciones e identificar a las personas.',
    tareas: ['Organiza las votaciones y el conteo', 'Expide cédulas y registros civiles', 'Mantiene el censo electoral'],
    llega: 'Concurso de méritos, elegido por los presidentes de tres altas cortes', periodo: '4 años',
  },
];

const r = (de: string, accion: string, ...a: string[]): Relacion[] => a.map((x) => ({ de, accion, a: x }));

export const relaciones: Relacion[] = [
  ...r('ciudadania', 'Elige con su voto', 'presidencia', 'vicepresidencia', 'territorios', 'senado', 'camara'),
  ...r('presidencia', 'Nombra y retira', 'ministerios'),
  ...r('presidencia', 'Dirige el orden público con', 'territorios'),
  ...r('presidencia', 'Firma u objeta las leyes de', 'senado', 'camara'),
  ...r('presidencia', 'Propone candidatos para', 'constitucional', 'fiscalia', 'procuraduria', 'defensoria'),
  ...r('vicepresidencia', 'Reemplaza, si falta, a', 'presidencia'),
  ...r('ministerios', 'Presenta proyectos de ley a', 'senado', 'camara'),
  ...r('senado', 'Puede retirar con moción de censura a', 'ministerios'),
  ...r('camara', 'Puede retirar con moción de censura a', 'ministerios'),
  ...r('camara', 'Puede acusar ante el Senado a', 'presidencia'),
  ...r('senado', 'Juzga, si la Cámara acusa, a', 'presidencia'),
  ...r('senado', 'Aprueba las leyes junto con', 'camara'),
  ...r('senado', 'Elige a quienes integran', 'constitucional'),
  ...r('senado', 'Elige a quien dirige', 'procuraduria'),
  ...r('camara', 'Elige a quien dirige', 'defensoria'),
  ...r('senado', 'Elige, junto con la Cámara, a', 'contraloria', 'cne'),
  ...r('camara', 'Elige, junto con el Senado, a', 'contraloria', 'cne'),
  ...r('constitucional', 'Revisa las leyes de', 'senado', 'camara'),
  ...r('constitucional', 'Revisa los decretos con fuerza de ley de', 'presidencia'),
  ...r('constitucional', 'Protege, al revisar tutelas, a la', 'ciudadania'),
  ...r('suprema', 'Juzga a integrantes de', 'senado', 'camara'),
  ...r('suprema', 'Elige a quien dirige', 'fiscalia'),
  ...r('suprema', 'Propone candidatos para', 'constitucional', 'procuraduria'),
  ...r('consejo-estado', 'Propone candidatos para', 'constitucional', 'procuraduria'),
  ...r('consejo-estado', 'Revisa si son legales los actos de', 'ministerios'),
  ...r('judicatura', 'Prepara listas de candidatos para', 'suprema', 'consejo-estado'),
  ...r('constitucional', 'Elige parte de', 'judicatura'),
  ...r('suprema', 'Elige parte de', 'judicatura'),
  ...r('consejo-estado', 'Elige parte de', 'judicatura'),
  ...r('constitucional', 'Su presidencia ayuda a elegir a quien dirige', 'registraduria'),
  ...r('suprema', 'Su presidencia ayuda a elegir a quien dirige', 'registraduria'),
  ...r('consejo-estado', 'Su presidencia ayuda a elegir a quien dirige', 'registraduria'),
  ...r('procuraduria', 'Vigila la conducta en', 'ministerios', 'territorios'),
  ...r('contraloria', 'Vigila el gasto de', 'ministerios', 'territorios'),
  ...r('defensoria', 'Defiende los derechos de la', 'ciudadania'),
  ...r('cne', 'Declara la elección de', 'presidencia', 'senado'),
  ...r('registraduria', 'Organiza las votaciones de la', 'ciudadania'),
];
