// Municipios que usan varias secciones. Los municipios existen; las personas y
// las cifras de cada sección son INVENTADAS.
export interface Municipio { id: string; nombre: string; departamento: string; codigoDepto: string; alcalde: string; cargo: 'Alcalde' | 'Alcaldesa'; gobernador: string; cargoGobernador: 'Gobernador' | 'Gobernadora' }

const m = (id: string, nombre: string, departamento: string, codigoDepto: string, alcalde: string, cargo: Municipio['cargo'], gobernador: string, cargoGobernador: Municipio['cargoGobernador']): Municipio =>
  ({ id, nombre, departamento, codigoDepto, alcalde, cargo, gobernador, cargoGobernador });

export const municipios: Municipio[] = [
  m('medellin', 'Medellín', 'Antioquia', '05', 'Esteban Zuluaga Mira', 'Alcalde', 'Piedad Echavarría Luna', 'Gobernadora'),
  m('barranquilla', 'Barranquilla', 'Atlántico', '08', 'Karina Movilla Prado', 'Alcaldesa', 'Joaquín Barraza Ortega', 'Gobernador'),
  m('cartagena', 'Cartagena', 'Bolívar', '13', 'Rafael Marimón Puello', 'Alcalde', 'Nelly Arrieta Cassiani', 'Gobernadora'),
  m('tunja', 'Tunja', 'Boyacá', '15', 'Consuelo Fagua Pinto', 'Alcaldesa', 'Hernando Sotelo Cely', 'Gobernador'),
  m('yopal', 'Yopal', 'Casanare', '85', 'Wilmer Tarache Gil', 'Alcalde', 'Dora Inocencio Barrera', 'Gobernadora'),
  m('quibdo', 'Quibdó', 'Chocó', '27', 'Yirleza Moya Rentería', 'Alcaldesa', 'Arnulfo Cuesta Palomeque', 'Gobernador'),
  m('riohacha', 'Riohacha', 'La Guajira', '44', 'Remedios Epieyú Brito', 'Alcaldesa', 'Álvaro Pimienta Solano', 'Gobernador'),
  m('villavicencio', 'Villavicencio', 'Meta', '50', 'Gonzalo Rey Baquero', 'Alcalde', 'Mireya Parrado Clavijo', 'Gobernadora'),
  m('pasto', 'Pasto', 'Nariño', '52', 'Fabián Jojoa Delgado', 'Alcalde', 'Socorro Benavides Erazo', 'Gobernadora'),
  m('tumaco', 'Tumaco', 'Nariño', '52', 'Yolanda Mestizo Parra', 'Alcaldesa', 'Socorro Benavides Erazo', 'Gobernadora'),
  m('barrancabermeja', 'Barrancabermeja', 'Santander', '68', 'Néstor Acevedo Pico', 'Alcalde', 'Leonor Serrano Plata', 'Gobernadora'),
  m('cali', 'Cali', 'Valle del Cauca', '76', 'Marcela Lasso Holguín', 'Alcaldesa', 'Iván Sinisterra Rojas', 'Gobernador'),
];
