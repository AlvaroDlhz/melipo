// DATOS DE EJEMPLO, inventados para probar el diseño del panorama. No son
// cifras oficiales. Al conectar las fuentes, basta con reemplazar este archivo.

export interface Cifra {
  id: string;
  grupo: 'Economía' | 'Personas' | 'Servicios y ambiente';
  nombre: string;
  prefijo: string;
  unidad: string;
  decimales: number;
  /** null: subir o bajar no es bueno ni malo por sí solo. */
  masEsMejor: boolean | null;
  /** true: el cambio se da en puntos; false: en porcentaje. */
  enPuntos: boolean;
  /** Un valor por año; el último es ULTIMO_ANIO. */
  serie: number[];
}

export const ULTIMO_ANIO = 2026;
const ANIOS = 12;

/** Una serie que va de un valor a otro con altibajos, siempre los mismos. */
function serie(desde: number, hasta: number, altibajo: number, semilla: number): number[] {
  return Array.from({ length: ANIOS }, (_, i) => {
    const x = i / (ANIOS - 1);
    const borde = i === 0 || i === ANIOS - 1 ? 0 : 1;
    return desde + (hasta - desde) * x + borde * altibajo * Math.sin(i * 1.7 + semilla);
  });
}

type Fila = [string, string, string, string, number, boolean | null, boolean, number, number, number];
const grupo = (nombre: Cifra['grupo'], filas: Fila[]): Cifra[] =>
  filas.map(([id, titulo, prefijo, unidad, decimales, masEsMejor, enPuntos, desde, hasta, altibajo], i) => ({
    id, grupo: nombre, nombre: titulo, prefijo, unidad, decimales, masEsMejor, enPuntos, serie: serie(desde, hasta, altibajo, i),
  }));

export const cifras: Cifra[] = [
  ...grupo('Economía', [
    ['pib', 'PIB', '$', 'billones de pesos', 0, true, false, 900, 2000, 30],
    ['crecimiento', 'Crecimiento', '', '%', 1, true, true, 3, 3.5, 1.5],
    ['pib-persona', 'PIB por habitante', '$', 'millones al año', 1, true, false, 19, 37, 0.8],
    ['inflacion', 'Inflación', '', '%', 1, false, true, 6, 4, 2],
    ['desempleo', 'Desempleo', '', '%', 1, false, true, 11, 9, 1.5],
    ['dolar', 'Dólar', '$', 'pesos', 0, null, false, 3000, 4000, 250],
    ['presupuesto', 'Presupuesto nacional', '$', 'billones de pesos', 0, null, false, 220, 550, 12],
    ['deuda', 'Deuda pública', '', '% del PIB', 1, false, true, 45, 60, 3],
    ['exportaciones', 'Exportaciones', 'US$ ', 'miles de millones', 1, true, false, 40, 55, 4],
    ['importaciones', 'Importaciones', 'US$ ', 'miles de millones', 1, null, false, 50, 65, 5],
    ['remesas', 'Remesas', 'US$ ', 'miles de millones', 1, null, false, 5, 12, 0.4],
    ['inversion', 'Inversión extranjera', 'US$ ', 'miles de millones', 1, true, false, 12, 15, 2],
  ]),
  ...grupo('Personas', [
    ['poblacion', 'Población', '', 'millones', 1, null, false, 47, 53, 0],
    ['vida', 'Esperanza de vida', '', 'años', 1, true, true, 75, 78, 0.4],
    ['pobreza', 'Pobreza monetaria', '', '%', 1, false, true, 38, 30, 2],
    ['desigualdad', 'Desigualdad (Gini)', '', 'de 100', 1, false, true, 53, 50, 0.8],
    ['homicidios', 'Homicidios', '', 'por cada 100.000 habitantes', 1, false, true, 28, 24, 1.5],
    ['informalidad', 'Trabajo informal', '', '%', 1, false, true, 62, 55, 1.2],
  ]),
  ...grupo('Servicios y ambiente', [
    ['electricidad', 'Acceso a electricidad', '', '%', 1, true, true, 96, 99, 0.2],
    ['agua', 'Acceso a agua potable', '', '%', 1, true, true, 70, 80, 1],
    ['internet', 'Hogares con internet', '', '%', 1, true, true, 42, 70, 1.5],
    ['renovable', 'Energía renovable', '', '% de la electricidad', 1, true, true, 65, 75, 4],
    ['bosque', 'Bosque', '', '% del territorio', 1, true, true, 55, 52, 0.1],
    ['deforestacion', 'Deforestación', '', 'miles de hectáreas', 0, false, false, 180, 100, 25],
  ]),
];

/** De dónde sale el PIB, en porcentaje. */
export const sectores = [
  { nombre: 'Servicios', valor: 60 },
  { nombre: 'Industria y construcción', valor: 18 },
  { nombre: 'Agro', valor: 10 },
  { nombre: 'Minas y energía', valor: 7 },
  { nombre: 'Impuestos', valor: 5 },
];
