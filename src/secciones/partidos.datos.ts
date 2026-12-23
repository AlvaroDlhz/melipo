// Partidos reales con un logo libre en Wikimedia Commons. No es la lista oficial: esa la
// publica el CNE. Las licencias son las que declara cada archivo en Commons y solo cubren
// el dibujo: el nombre y el logo siguen siendo marcas de cada partido.
export interface Credito { autor: string; licencia: string; pagina: string }
export interface Partido extends Credito { id: string; nombre: string; /** Año de fundación según Wikidata. */ desde?: number }

export const LISTA_CNE = 'https://www.cne.gov.co/index.php/partidos-movimientos-politicos-y-grupos-significativos/778';
const lista: Partido[] = [
  { id: 'asi', nombre: 'Alianza Social Independiente', autor: "Jyon", licencia: "dominio público", pagina: "https://commons.wikimedia.org/wiki/File:ASI_Logo.svg" },
  { id: 'aico', nombre: 'Autoridades Indígenas de Colombia', autor: "Alejolopezortiz", licencia: "CC BY-SA 4.0", pagina: "https://commons.wikimedia.org/wiki/File:Autoridades_Ind%C3%ADgenas_de_Colombia1.png" },
  { id: 'verde', nombre: 'Alianza Verde', desde: 2005, autor: "Partido Alianza Verde", licencia: "dominio público", pagina: "https://commons.wikimedia.org/wiki/File:Alianza_Verde.png" },
  { id: 'cambio-radical', nombre: 'Cambio Radical', desde: 1998, autor: "Cambio Radical", licencia: "dominio público", pagina: "https://commons.wikimedia.org/wiki/File:Cambio_Radical_logo.svg" },
  { id: 'centro-democratico', nombre: 'Centro Democrático', autor: "Centro Democrático", licencia: "dominio público", pagina: "https://commons.wikimedia.org/wiki/File:Logo-centro-democratico.jpg" },
  { id: 'justa-libres', nombre: 'Colombia Justa Libres', desde: 2017, autor: "Colombia Justa Libres", licencia: "CC BY-SA 4.0", pagina: "https://commons.wikimedia.org/wiki/File:Logo_Colombia_Justa_Libres_CJL.svg" },
  { id: 'renaciente', nombre: 'Colombia Renaciente', autor: "Partido Colombia Renaciente", licencia: "dominio público", pagina: "https://commons.wikimedia.org/wiki/File:Colombia_Renaciente_Logo.png" },
  { id: 'conservador', nombre: 'Partido Conservador Colombiano', desde: 1849, autor: "CarlosArturoAcosta", licencia: "CC BY-SA 4.0", pagina: "https://commons.wikimedia.org/wiki/File:Bandera_del_Partido_Conservador_Colombiano.svg" },
  { id: 'defensores', nombre: 'Defensores de la Patria', autor: "MeinRawef", licencia: "dominio público", pagina: "https://commons.wikimedia.org/wiki/File:Logo_G.S.C_Defensores_de_la_Patria.png" },
  { id: 'democrata', nombre: 'Partido Demócrata Colombiano', autor: "Colombiaso", licencia: "CC BY-SA 4.0", pagina: "https://commons.wikimedia.org/wiki/File:Logo_Partido_Democrata_Colombiano.svg" },
  { id: 'dignidad', nombre: 'Dignidad y Compromiso', autor: "Dignidad & Compromiso", licencia: "dominio público", pagina: "https://commons.wikimedia.org/wiki/File:Logo_Partido_Politico_Dignidad_%26_Compromiso.jpg" },
  { id: 'ecologista', nombre: 'Partido Ecologista Colombiano', autor: "Partido Ecologista Colombiano", licencia: "dominio público", pagina: "https://commons.wikimedia.org/wiki/File:Partido_ecologista_logo_(miniature).jpg" },
  { id: 'en-marcha', nombre: 'En Marcha', autor: "SamuelHitFest", licencia: "CC BY-SA 4.0", pagina: "https://commons.wikimedia.org/wiki/File:Movimiento_En_Marcha_Colombia.png" },
  { id: 'gente', nombre: 'Gente en Movimiento', autor: "Partido Gente en Movimiento", licencia: "dominio público", pagina: "https://commons.wikimedia.org/wiki/File:Gente_en_Movimiento_Logo.png" },
  { id: 'la-u', nombre: 'Partido de la U', desde: 2005, autor: "Partido de la Unión por la Gente", licencia: "dominio público", pagina: "https://commons.wikimedia.org/wiki/File:Logo_Partido_U_Colombia.png" },
  { id: 'liberal', nombre: 'Partido Liberal Colombiano', autor: "CarlosArturoAcosta", licencia: "CC BY-SA 4.0", pagina: "https://commons.wikimedia.org/wiki/File:Bandera_del_Partido_Liberal_Colombiano.svg" },
  { id: 'liga', nombre: 'Liga de Gobernantes Anticorrupción', desde: 2019, autor: "Liga de Gobernantes Anticorrupción", licencia: "CC0", pagina: "https://commons.wikimedia.org/wiki/File:Logotipo_del_partido_Liga_de_Gobernantes_Anticorrupci%C3%B3n_(LIGA)_de_Colombia.svg" },
  { id: 'mais', nombre: 'Movimiento Alternativo Indígena y Social', autor: "Alejolopezortiz", licencia: "CC BY-SA 4.0", pagina: "https://commons.wikimedia.org/wiki/File:LogoMais1.png" },
  { id: 'mira', nombre: 'MIRA', desde: 2000, autor: "Movimientomira", licencia: "dominio público", pagina: "https://commons.wikimedia.org/wiki/File:Logo_Partido_MIRA.svg" },
  { id: 'libres', nombre: 'Partido Libres', autor: "Partido Libres (Colombia)", licencia: "dominio público", pagina: "https://commons.wikimedia.org/wiki/File:Partido_Libres_Colombia_Logo.png" },
  { id: 'nuevo-liberalismo', nombre: 'Nuevo Liberalismo', desde: 1979, autor: "SamuelHitFest", licencia: "CC BY-SA 4.0", pagina: "https://commons.wikimedia.org/wiki/File:Logo_Nuevo_liberalismo.png" },
  { id: 'pacto', nombre: 'Pacto Histórico', desde: 2025, autor: "Pacto Histórico", licencia: "CC0", pagina: "https://commons.wikimedia.org/wiki/File:Logo_primary.png" },
  { id: 'oxigeno', nombre: 'Partido Verde Oxígeno', desde: 1998, autor: "Ingrid Betancourt", licencia: "CC BY-SA 4.0", pagina: "https://commons.wikimedia.org/wiki/File:Verde_Oxigeno.png" },
  { id: 'salvacion', nombre: 'Movimiento de Salvación Nacional', desde: 1990, autor: "autor desconocido", licencia: "dominio público", pagina: "https://commons.wikimedia.org/wiki/File:Movimiento_de_Salvaci%C3%B3n_Nacional.png" },
];
export const partidos = lista.sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
