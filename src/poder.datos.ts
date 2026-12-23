// Cómo se organiza el poder en Colombia, contado en palabras sencillas a partir
// de la Constitución de 1991. Los NOMBRES de las personas son inventados.

export type GrupoId = 'ejecutiva' | 'legislativa' | 'judicial' | 'control' | 'electoral';

export interface Grupo {
  id: GrupoId;
  /** Lo que hace, en dos o tres palabras: es el título grande. */
  hace: string;
  /** Su nombre oficial. */
  nombre: string;
  resumen: string;
  ejemplo: string;
}

export interface Cargo {
  id: string;
  grupo: GrupoId;
  persona: string;
  cargo: string;
  oficina: string;
  trabajo: string;
  tareas: string[];
  llega: string;
  dura: string;
}

/** Se lee: «de» + frase + «a». */
export interface Relacion { tipo: 'vigila' | 'elige' | 'trabaja'; de: string; frase: string; a: string }

export const grupos: Grupo[] = [
  { id: 'ejecutiva', hace: 'Gobierna', nombre: 'Rama ejecutiva', resumen: 'Dirige el país y cumple lo que dicen las leyes.', ejemplo: 'Paga hospitales, colegios y carreteras.' },
  { id: 'legislativa', hace: 'Hace las leyes', nombre: 'Rama legislativa · Congreso', resumen: 'Discute y aprueba las reglas que cumplimos todos.', ejemplo: 'Decide cuánto se paga de impuestos.' },
  { id: 'judicial', hace: 'Hace justicia', nombre: 'Rama judicial', resumen: 'Resuelve los conflictos y castiga los delitos.', ejemplo: 'Responde cuando pones una tutela.' },
  { id: 'control', hace: 'Vigila', nombre: 'Órganos de control', resumen: 'Revisan que los funcionarios hagan bien su trabajo.', ejemplo: 'Investigan si alguien usó mal el dinero público.' },
  { id: 'electoral', hace: 'Cuida tu voto', nombre: 'Organización electoral', resumen: 'Organiza las elecciones y cuenta los votos.', ejemplo: 'También te entrega la cédula.' },
];

export const cargos: Cargo[] = [
  {
    id: 'presidencia', grupo: 'ejecutiva', persona: 'Lucía Arbeláez Tovar', cargo: 'Presidenta', oficina: 'Presidencia de la República',
    trabajo: 'Dirige el país y lo representa ante el mundo.',
    tareas: ['Escoge a los ministros', 'Firma las leyes y las pone en marcha', 'Manda sobre el Ejército y la Policía', 'Habla con otros países'],
    llega: 'La gente la elige con su voto.', dura: '4 años. No puede repetir.',
  },
  {
    id: 'vicepresidencia', grupo: 'ejecutiva', persona: 'Tomás Quiñones Vela', cargo: 'Vicepresidente', oficina: 'Vicepresidencia de la República',
    trabajo: 'Toma el lugar de la Presidenta si ella falta.',
    tareas: ['Reemplaza a la Presidenta cuando no puede estar', 'Cumple los encargos que ella le da'],
    llega: 'La gente lo elige con el mismo voto de la Presidencia.', dura: '4 años.',
  },
  {
    id: 'ministerios', grupo: 'ejecutiva', persona: 'Irene Solano Bustos', cargo: 'Ministra', oficina: 'Ministerios',
    trabajo: 'Se encarga de un tema del país, como la salud o la educación.',
    tareas: ['Decide cómo mejorar su tema', 'Usa el dinero que le toca a ese tema', 'Propone leyes nuevas al Congreso'],
    llega: 'La escoge la Presidenta.', dura: 'Hasta que la Presidenta decida cambiarla.',
  },
  {
    id: 'gobernaciones', grupo: 'ejecutiva', persona: 'Ramiro Castañeda Luna', cargo: 'Gobernador', oficina: 'Gobernaciones',
    trabajo: 'Dirige un departamento.',
    tareas: ['Apoya a los municipios de su departamento', 'Cuida las vías y los hospitales del departamento', 'Ayuda a mantener la seguridad'],
    llega: 'Lo elige la gente de su departamento.', dura: '4 años. No puede repetir enseguida.',
  },
  {
    id: 'alcaldias', grupo: 'ejecutiva', persona: 'Yolanda Mestizo Parra', cargo: 'Alcaldesa', oficina: 'Alcaldías',
    trabajo: 'Dirige un municipio. Es la autoridad más cercana a ti.',
    tareas: ['Se ocupa del agua, la basura y las calles', 'Cuida los colegios y parques del municipio', 'Dirige la Policía en su municipio'],
    llega: 'La elige la gente de su municipio.', dura: '4 años. No puede repetir enseguida.',
  },

  {
    id: 'senado', grupo: 'legislativa', persona: 'Amparo Riascos Mena', cargo: 'Senadora', oficina: 'Senado',
    trabajo: 'Hace leyes pensando en todo el país.',
    tareas: ['Discute y vota las leyes', 'Pide cuentas al Gobierno', 'Elige a algunos jueces y vigilantes del Estado'],
    llega: 'La elige gente de todo el país.', dura: '4 años. Puede volver a presentarse.',
  },
  {
    id: 'camara', grupo: 'legislativa', persona: 'Julián Ospina Carrillo', cargo: 'Representante', oficina: 'Cámara de Representantes',
    trabajo: 'Hace leyes en nombre de su departamento.',
    tareas: ['Discute y vota las leyes', 'Es el primero en estudiar los impuestos', 'Pide cuentas al Gobierno'],
    llega: 'Lo elige, casi siempre, la gente de su departamento.', dura: '4 años. Puede volver a presentarse.',
  },

  {
    id: 'constitucional', grupo: 'judicial', persona: 'Beatriz Montoya Prada', cargo: 'Magistrada', oficina: 'Corte Constitucional',
    trabajo: 'Cuida la Constitución, que es la regla más importante del país.',
    tareas: ['Puede tumbar una ley que vaya contra la Constitución', 'Revisa las tutelas', 'Protege los derechos de todos'],
    llega: 'La elige el Senado entre tres candidatos.', dura: '8 años. No puede repetir.',
  },
  {
    id: 'suprema', grupo: 'judicial', persona: 'Germán Villota Reyes', cargo: 'Magistrado', oficina: 'Corte Suprema de Justicia',
    trabajo: 'Tiene la última palabra en delitos, trabajo y pleitos entre personas.',
    tareas: ['Revisa decisiones de otros jueces', 'Juzga a los congresistas'],
    llega: 'Lo elige la misma Corte, de una lista de candidatos.', dura: '8 años. No puede repetir.',
  },
  {
    id: 'consejo-estado', grupo: 'judicial', persona: 'Nohora Peñaranda Gil', cargo: 'Consejera', oficina: 'Consejo de Estado',
    trabajo: 'Decide cuando una persona tiene un pleito con el Estado.',
    tareas: ['Resuelve demandas contra entidades públicas', 'Puede frenar decisiones ilegales del Gobierno', 'Le da consejos legales al Gobierno'],
    llega: 'La elige el mismo Consejo, de una lista de candidatos.', dura: '8 años. No puede repetir.',
  },
  {
    id: 'judicatura', grupo: 'judicial', persona: 'Édgar Lozano Pabón', cargo: 'Magistrado', oficina: 'Consejo Superior de la Judicatura',
    trabajo: 'Administra los juzgados para que puedan funcionar.',
    tareas: ['Maneja el dinero de los juzgados', 'Organiza los concursos para ser juez'],
    llega: 'Lo eligen las otras altas cortes.', dura: '8 años.',
  },
  {
    id: 'fiscalia', grupo: 'judicial', persona: 'Paula Andrade Rincón', cargo: 'Fiscal general', oficina: 'Fiscalía General',
    trabajo: 'Investiga los delitos y lleva a los responsables ante un juez.',
    tareas: ['Recibe denuncias', 'Busca pruebas', 'Acusa ante los jueces', 'Protege a víctimas y testigos'],
    llega: 'La elige la Corte Suprema entre tres candidatos.', dura: '4 años. No puede repetir.',
  },

  {
    id: 'procuraduria', grupo: 'control', persona: 'Hernán Bejarano Sosa', cargo: 'Procurador', oficina: 'Procuraduría',
    trabajo: 'Vigila que los funcionarios se porten bien.',
    tareas: ['Recibe quejas contra funcionarios', 'Investiga y puede sancionar', 'Defiende los derechos de la gente'],
    llega: 'Lo elige el Senado entre tres candidatos.', dura: '4 años.',
  },
  {
    id: 'contraloria', grupo: 'control', persona: 'Marcela Duque Fajardo', cargo: 'Contralora', oficina: 'Contraloría',
    trabajo: 'Vigila que el dinero de todos se gaste bien.',
    tareas: ['Revisa las cuentas de las entidades', 'Cobra el dinero público que se perdió'],
    llega: 'La elige el Congreso.', dura: '4 años.',
  },
  {
    id: 'defensoria', grupo: 'control', persona: 'Wilson Caicedo Mosquera', cargo: 'Defensor del Pueblo', oficina: 'Defensoría del Pueblo',
    trabajo: 'Defiende los derechos de las personas.',
    tareas: ['Te orienta para reclamar tus derechos', 'Te ayuda a poner una tutela', 'Avisa cuando una comunidad está en riesgo'],
    llega: 'Lo elige la Cámara entre tres candidatos.', dura: '4 años.',
  },

  {
    id: 'registraduria', grupo: 'electoral', persona: 'Fabio Urrutia Celis', cargo: 'Registrador', oficina: 'Registraduría',
    trabajo: 'Organiza las votaciones y entrega las cédulas.',
    tareas: ['Prepara los puestos de votación', 'Dirige el conteo de votos', 'Entrega cédulas y registros civiles'],
    llega: 'Lo eligen los presidentes de tres altas cortes, por concurso.', dura: '4 años.',
  },
  {
    id: 'cne', grupo: 'electoral', persona: 'Clara Inés Barreto Niño', cargo: 'Magistrada electoral', oficina: 'Consejo Nacional Electoral',
    trabajo: 'Vigila que los partidos y las campañas cumplan las reglas.',
    tareas: ['Revisa de dónde sale el dinero de las campañas', 'Anuncia de forma oficial quién ganó las elecciones nacionales'],
    llega: 'La elige el Congreso.', dura: '4 años.',
  },
];

const r = (tipo: Relacion['tipo'], de: string, frase: string, ...a: string[]): Relacion[] => a.map((x) => ({ tipo, de, frase, a: x }));

export const relaciones: Relacion[] = [
  ...r('elige', 'presidencia', 'Escoge a quien dirige', 'ministerios'),
  ...r('elige', 'presidencia', 'Propone candidatos para', 'constitucional', 'fiscalia', 'procuraduria', 'defensoria'),
  ...r('elige', 'senado', 'Elige a quienes integran', 'constitucional'),
  ...r('elige', 'senado', 'Elige a quien dirige', 'procuraduria'),
  ...r('elige', 'camara', 'Elige a quien dirige', 'defensoria'),
  ...r('elige', 'senado', 'Con la Cámara, elige a quienes dirigen', 'contraloria', 'cne'),
  ...r('elige', 'camara', 'Con el Senado, elige a quienes dirigen', 'contraloria', 'cne'),
  ...r('elige', 'suprema', 'Elige a quien dirige', 'fiscalia'),
  ...r('elige', 'suprema', 'Propone candidatos para', 'constitucional', 'procuraduria'),
  ...r('elige', 'consejo-estado', 'Propone candidatos para', 'constitucional', 'procuraduria'),
  ...r('elige', 'judicatura', 'Prepara la lista de candidatos para', 'suprema', 'consejo-estado'),
  ...r('elige', 'constitucional', 'Ayuda a elegir a quienes dirigen', 'judicatura', 'registraduria'),
  ...r('elige', 'suprema', 'Ayuda a elegir a quienes dirigen', 'judicatura', 'registraduria'),
  ...r('elige', 'consejo-estado', 'Ayuda a elegir a quienes dirigen', 'judicatura', 'registraduria'),

  ...r('vigila', 'senado', 'Pide cuentas y puede sacar del cargo a', 'ministerios'),
  ...r('vigila', 'camara', 'Pide cuentas y puede sacar del cargo a', 'ministerios'),
  ...r('vigila', 'camara', 'Puede acusar ante el Senado a', 'presidencia'),
  ...r('vigila', 'senado', 'Puede juzgar, si la Cámara acusa, a', 'presidencia'),
  ...r('vigila', 'constitucional', 'Revisa que respeten la Constitución las leyes de', 'senado', 'camara'),
  ...r('vigila', 'constitucional', 'Revisa que respeten la Constitución los decretos con fuerza de ley de', 'presidencia'),
  ...r('vigila', 'suprema', 'Puede juzgar por delitos a integrantes de', 'senado', 'camara'),
  ...r('vigila', 'consejo-estado', 'Revisa que sean legales las decisiones de', 'ministerios'),
  ...r('vigila', 'procuraduria', 'Vigila cómo se comportan en', 'ministerios', 'gobernaciones', 'alcaldias'),
  ...r('vigila', 'contraloria', 'Vigila cómo se gasta el dinero en', 'ministerios', 'gobernaciones', 'alcaldias'),

  ...r('trabaja', 'vicepresidencia', 'Reemplaza, si falta, a', 'presidencia'),
  ...r('trabaja', 'presidencia', 'Firma o devuelve las leyes que aprueban en', 'senado', 'camara'),
  ...r('trabaja', 'ministerios', 'Propone leyes a', 'senado', 'camara'),
  ...r('trabaja', 'senado', 'Aprueba las leyes junto con', 'camara'),
  ...r('trabaja', 'presidencia', 'Coordina la seguridad con', 'gobernaciones', 'alcaldias'),
  ...r('trabaja', 'gobernaciones', 'Apoya a', 'alcaldias'),
  ...r('trabaja', 'cne', 'Organiza las elecciones junto con', 'registraduria'),
];

/** El recorrido de una ley, para ver a todos trabajando juntos. */
export const historia: { quien: string; hace: string; cargo?: string }[] = [
  { quien: 'Tú', hace: 'votas y eliges a quienes te representan.' },
  { quien: 'El Congreso', hace: 'discute una ley y la aprueba.', cargo: 'senado' },
  { quien: 'La Presidenta', hace: 'la firma y la pone en marcha.', cargo: 'presidencia' },
  { quien: 'La Corte', hace: 'puede tumbarla si va contra la Constitución.', cargo: 'constitucional' },
  { quien: 'La Contraloría', hace: 'vigila que el dinero se gaste bien.', cargo: 'contraloria' },
];

export const ayudas: { pasa: string; cargo: string }[] = [
  { pasa: 'Fui víctima de un delito', cargo: 'fiscalia' },
  { pasa: 'No respetan mis derechos', cargo: 'defensoria' },
  { pasa: 'Un funcionario hizo algo malo', cargo: 'procuraduria' },
  { pasa: 'Se están robando el dinero público', cargo: 'contraloria' },
  { pasa: 'Necesito mi cédula', cargo: 'registraduria' },
  { pasa: 'La calle de mi barrio está dañada', cargo: 'alcaldias' },
];
