// PERSONAS INVENTADAS para probar el diseño de los perfiles. Ninguna existe, y
// los lugares de estudio y trabajo van sin nombre propio para no confundir.

export type Pelo = 'corto' | 'largo' | 'recogido' | 'rizado' | 'calvo';
export interface Aspecto { pelo: Pelo; piel: 0 | 1 | 2; canas?: boolean; gafas?: boolean; barba?: boolean }

export interface Persona {
  aspecto: Aspecto;
  edad: number;
  nacio: string;
  idiomas: string;
  /** Año en que llegó al cargo actual. */
  desde: number;
  acerca: string;
  trayectoria: { puesto: string; lugar: string; desde: number; hasta: number }[];
  estudios: { titulo: string; lugar: string; anio: number }[];
}

type Trabajo = [puesto: string, lugar: string, desde: number, hasta: number];
type Estudio = [titulo: string, lugar: string, anio: number];
const persona = (
  aspecto: Aspecto, edad: number, nacio: string, idiomas: string, desde: number, acerca: string, trabajos: Trabajo[], estudios: Estudio[],
): Persona => ({
  aspecto, edad, nacio, idiomas, desde, acerca,
  trayectoria: trabajos.map(([puesto, lugar, d, h]) => ({ puesto, lugar, desde: d, hasta: h })),
  estudios: estudios.map(([titulo, lugar, anio]) => ({ titulo, lugar, anio })),
});

const PUBLICA = 'Universidad pública', PRIVADA = 'Universidad privada', FUERA = 'Universidad en el exterior';

/** Por el identificador del cargo que ocupa cada una. */
export const personas: Record<string, Persona> = {
  presidencia: persona({ pelo: 'largo', piel: 1 }, 54, 'Manizales, Caldas', 'Español e inglés', 2026,
    'Economista. Empezó como maestra de matemáticas y pasó al servicio público para trabajar por la educación rural.',
    [['Senadora', 'Congreso', 2018, 2026], ['Ministra de Educación', 'Gobierno nacional', 2014, 2017], ['Secretaria de Educación', 'Gobernación', 2008, 2012], ['Maestra de matemáticas', 'Colegio público', 1996, 2004]],
    [['Maestría en Políticas Públicas', FUERA, 2006], ['Economía', PUBLICA, 1995]]),
  vicepresidencia: persona({ pelo: 'corto', piel: 2, barba: true }, 49, 'Quibdó, Chocó', 'Español e inglés', 2026,
    'Médico. Dirigió hospitales en el Pacífico antes de entrar a la política.',
    [['Gobernador', 'Gobernación', 2020, 2023], ['Director', 'Hospital público', 2011, 2019], ['Médico rural', 'Centro de salud', 2002, 2010]],
    [['Especialización en Salud Pública', PUBLICA, 2009], ['Medicina', PUBLICA, 2001]]),
  ministerios: persona({ pelo: 'recogido', piel: 0, gafas: true }, 46, 'Bucaramanga, Santander', 'Español, inglés y francés', 2026,
    'Economista. Ha trabajado casi toda su vida con las cuentas del Estado. Hoy dirige el Ministerio de Hacienda.',
    [['Viceministra de Hacienda', 'Gobierno nacional', 2020, 2022], ['Profesora de Economía', PRIVADA, 2014, 2020], ['Analista', 'Banco', 2004, 2013]],
    [['Doctorado en Economía', FUERA, 2013], ['Economía', PRIVADA, 2003]]),
  gobernaciones: persona({ pelo: 'corto', piel: 1, canas: true }, 58, 'Ibagué, Tolima', 'Español', 2024,
    'Ingeniero civil. Construyó vías rurales y luego fue alcalde de su municipio.',
    [['Alcalde', 'Alcaldía', 2016, 2019], ['Director de vías', 'Gobernación', 2006, 2014], ['Ingeniero de obras', 'Empresa de construcción', 1993, 2005]],
    [['Ingeniería Civil', PUBLICA, 1992]]),
  alcaldias: persona({ pelo: 'rizado', piel: 2 }, 41, 'Tumaco, Nariño', 'Español', 2024,
    'Trabajadora social. Fue líder de su barrio y concejal antes de ser alcaldesa.',
    [['Concejal', 'Concejo municipal', 2020, 2023], ['Coordinadora de proyectos', 'Organización social', 2012, 2019], ['Líder comunitaria', 'Junta de acción comunal', 2008, 2012]],
    [['Trabajo Social', PUBLICA, 2010]]),
  senado: persona({ pelo: 'rizado', piel: 2, gafas: true }, 52, 'Buenaventura, Valle del Cauca', 'Español', 2022,
    'Abogada. Defiende temas de vivienda y de derechos de las comunidades del Pacífico.',
    [['Diputada', 'Asamblea departamental', 2016, 2019], ['Abogada', 'Consultorio jurídico', 2000, 2015]],
    [['Especialización en Derecho Público', PRIVADA, 2005], ['Derecho', PUBLICA, 1999]]),
  camara: persona({ pelo: 'corto', piel: 0 }, 38, 'Pereira, Risaralda', 'Español e inglés', 2026,
    'Ingeniero de sistemas. Trabaja en temas de empleo joven y tecnología.',
    [['Concejal', 'Concejo municipal', 2020, 2023], ['Fundador', 'Empresa de tecnología', 2013, 2019]],
    [['Ingeniería de Sistemas', PUBLICA, 2011]]),
  constitucional: persona({ pelo: 'largo', piel: 0, canas: true, gafas: true }, 61, 'Tunja, Boyacá', 'Español e inglés', 2021,
    'Abogada y profesora. Ha escrito sobre la tutela y los derechos de los niños.',
    [['Magistrada auxiliar', 'Corte Constitucional', 2008, 2020], ['Profesora de Derecho', PUBLICA, 1995, 2008], ['Jueza', 'Juzgado municipal', 1989, 1994]],
    [['Doctorado en Derecho', FUERA, 2002], ['Derecho', PUBLICA, 1988]]),
  suprema: persona({ pelo: 'calvo', piel: 1, barba: true, canas: true }, 63, 'Pasto, Nariño', 'Español', 2020,
    'Juez de carrera. Pasó por todos los niveles de la justicia penal.',
    [['Magistrado', 'Tribunal superior', 2007, 2019], ['Juez penal', 'Juzgado del circuito', 1994, 2007]],
    [['Especialización en Derecho Penal', PRIVADA, 1996], ['Derecho', PUBLICA, 1987]]),
  'consejo-estado': persona({ pelo: 'recogido', piel: 1, canas: true }, 59, 'Cúcuta, Norte de Santander', 'Español', 2022,
    'Abogada. Es experta en contratos del Estado.',
    [['Magistrada', 'Tribunal administrativo', 2010, 2021], ['Asesora jurídica', 'Ministerio', 1998, 2009]],
    [['Maestría en Derecho Administrativo', PRIVADA, 2004], ['Derecho', PRIVADA, 1990]]),
  judicatura: persona({ pelo: 'corto', piel: 2, gafas: true, canas: true }, 57, 'Montería, Córdoba', 'Español', 2023,
    'Abogado y administrador. Trabaja para que los juzgados sean más rápidos.',
    [['Director administrativo', 'Rama Judicial', 2012, 2022], ['Juez civil', 'Juzgado municipal', 1997, 2011]],
    [['Maestría en Administración', PRIVADA, 2010], ['Derecho', PUBLICA, 1993]]),
  fiscalia: persona({ pelo: 'largo', piel: 2 }, 50, 'Santa Marta, Magdalena', 'Español e inglés', 2024,
    'Abogada penalista. Investigó casos de corrupción durante más de diez años.',
    [['Fiscal delegada', 'Fiscalía', 2010, 2023], ['Defensora pública', 'Defensoría del Pueblo', 2000, 2009]],
    [['Maestría en Derecho Penal', FUERA, 2008], ['Derecho', PRIVADA, 1998]]),
  procuraduria: persona({ pelo: 'corto', piel: 0, canas: true, gafas: true }, 60, 'Neiva, Huila', 'Español', 2025,
    'Abogado. Ha trabajado en el control de los funcionarios públicos.',
    [['Procurador delegado', 'Procuraduría', 2011, 2024], ['Personero', 'Personería municipal', 2001, 2008]],
    [['Especialización en Derecho Disciplinario', PRIVADA, 2003], ['Derecho', PUBLICA, 1990]]),
  contraloria: persona({ pelo: 'recogido', piel: 1 }, 47, 'Villavicencio, Meta', 'Español e inglés', 2026,
    'Contadora pública. Es experta en encontrar gastos que no cuadran.',
    [['Auditora', 'Contraloría', 2012, 2025], ['Contadora', 'Empresa de servicios públicos', 2002, 2011]],
    [['Maestría en Finanzas Públicas', PRIVADA, 2011], ['Contaduría Pública', PUBLICA, 2001]]),
  defensoria: persona({ pelo: 'rizado', piel: 2, barba: true }, 45, 'Guapi, Cauca', 'Español', 2024,
    'Abogado. Lleva veinte años acompañando a víctimas y comunidades.',
    [['Defensor regional', 'Defensoría del Pueblo', 2015, 2023], ['Abogado de comunidades', 'Organización de derechos humanos', 2005, 2014]],
    [['Maestría en Derechos Humanos', PUBLICA, 2013], ['Derecho', PUBLICA, 2004]]),
  registraduria: persona({ pelo: 'calvo', piel: 0, gafas: true }, 56, 'Armenia, Quindío', 'Español', 2023,
    'Administrador público. Ha organizado elecciones desde muy joven.',
    [['Director de elecciones', 'Registraduría', 2009, 2022], ['Registrador municipal', 'Registraduría', 1998, 2008]],
    [['Administración Pública', PUBLICA, 1994]]),
  cne: persona({ pelo: 'largo', piel: 1, gafas: true }, 53, 'Sincelejo, Sucre', 'Español', 2022,
    'Politóloga y abogada. Estudia cómo se pagan las campañas políticas.',
    [['Investigadora', 'Observatorio electoral', 2009, 2021], ['Profesora de Ciencia Política', PRIVADA, 2001, 2008]],
    [['Maestría en Ciencia Política', FUERA, 2000], ['Derecho', PRIVADA, 1995]]),
};

const PIEL = ['#d0d0d0', '#a8a8a8', '#7c7c7c'];

/** Un retrato dibujado, en grises. Cuando haya fotos reales, va aquí la imagen. */
export function dibujarRetrato({ pelo, piel, canas, gafas, barba }: Aspecto): string {
  const cara = PIEL[piel]!, cabello = canas ? '#e6e6e6' : '#141414', trazo = piel === 2 ? '#141414' : '#333';
  const detras: Record<Pelo, string> = {
    largo: `<path d="M22 34a18 18 0 0 1 36 0v22H22z" fill="${cabello}"/>`,
    recogido: `<circle cx="40" cy="12" r="7" fill="${cabello}"/>`,
    rizado: `<g fill="${cabello}"><circle cx="26" cy="27" r="9"/><circle cx="54" cy="27" r="9"/><circle cx="33" cy="18" r="9"/><circle cx="47" cy="18" r="9"/><circle cx="24" cy="38" r="7"/><circle cx="56" cy="38" r="7"/></g>`,
    corto: '', calvo: '',
  };
  const delante: Record<Pelo, string> = {
    largo: `<path d="M26 34c1-12 7-16 14-16s13 4 14 16c-5-2-9-5-11-9-4 5-10 8-17 9z" fill="${cabello}"/>`,
    recogido: `<path d="M26 32c0-11 6-15 14-15s14 4 14 15c-3-6-8-8-14-8s-11 2-14 8z" fill="${cabello}"/>`,
    rizado: `<path d="M27 30c1-8 6-12 13-12s12 4 13 12c-8-5-18-5-26 0z" fill="${cabello}"/>`,
    corto: `<path d="M25.5 34c-1-12 5-18 14.5-18s15.5 6 14.5 18c-1-5-2-7-4-9-6 1-15 1-21 0-2 2-3 4-4 9z" fill="${cabello}"/>`,
    calvo: '',
  };
  const boca = barba && !canas ? '#f0f0f0' : trazo;
  return `<svg viewBox="0 0 80 80" class="size-full" aria-hidden="true"><rect width="80" height="80" fill="#3a3a3a"/>${detras[pelo]}
    <path d="M12 82c0-16 12-22 28-22s28 6 28 22z" fill="#1c1c1c"/><path d="M32 61l8 9 8-9-3-2H35z" fill="#ededed"/>
    <path d="M34 48h12v12c0 3-3 6-6 6s-6-3-6-6z" fill="${cara}"/><path d="M34 52c4 3 8 3 12 0v3c-4 3-8 3-12 0z" fill="#000" opacity=".18"/>
    <ellipse cx="40" cy="36" rx="14" ry="17" fill="${cara}"/>
    ${barba ? `<path d="M26 37c0 12 6 17 14 17s14-5 14-17c-2 5-4 7-7 7H33c-3 0-5-2-7-7z" fill="${cabello}"/>` : ''}
    <g fill="${trazo}"><circle cx="34.5" cy="36" r="1.5"/><circle cx="45.5" cy="36" r="1.5"/></g>
    <path d="M36 45.5c2.5 2 5.5 2 8 0" fill="none" stroke="${boca}" stroke-width="1.5" stroke-linecap="round"/>
    ${gafas ? `<g fill="none" stroke="${trazo}" stroke-width="1.3"><circle cx="34.5" cy="36" r="4.5"/><circle cx="45.5" cy="36" r="4.5"/><path d="M39 36h2"/></g>` : ''}${delante[pelo]}</svg>`;
}
