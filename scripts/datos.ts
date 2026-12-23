// Descarga los datos oficiales y genera src/datos/colombia.json y src/datos/mapa.json.
// Uso: bun run datos
import { mkdir } from 'node:fs/promises';
import type { FeatureCollection } from 'geojson';
import type { Datos, Departamento, Tema, TemaId } from '../src/tipos';

type Fila = Record<string, string | undefined>;

async function json<T>(url: string): Promise<T> {
  for (let intento = 1; ; intento++) {
    try {
      const r = await fetch(url, { signal: AbortSignal.timeout(30_000) });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const cuerpo = (await r.json()) as T & { error?: unknown };
      if (cuerpo.error) throw new Error(JSON.stringify(cuerpo.error));
      return cuerpo;
    } catch (e) {
      if (intento === 3) throw new Error(`No se pudo leer ${url}: ${e}`);
    }
  }
}

const abiertos = (id: string, consulta: Record<string, string>) =>
  json<Fila[]>(
    `https://www.datos.gov.co/resource/${id}.json?` +
      new URLSearchParams(Object.entries(consulta).map(([k, v]) => [`$${k}`, v])),
  );

async function arcgis(capa: string, campos: string, where = '1=1', orden = 'OBJECTID_1') {
  const filas: Record<string, string | number | null>[] = [];
  for (;;) {
    const r = await json<{ features: { attributes: (typeof filas)[number] }[]; exceededTransferLimit?: boolean }>(
      `${capa}/query?` +
        new URLSearchParams({
          where, outFields: campos, returnGeometry: 'false', orderByFields: orden,
          resultOffset: String(filas.length), resultRecordCount: '1000', f: 'json',
        }),
    );
    filas.push(...r.features.map((f) => f.attributes));
    if (!r.exceededTransferLimit || r.features.length === 0) return filas;
  }
}

const num = (v: unknown): number | null => {
  if (v === null || v === undefined || v === '') return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};
const depto = (codigoMunicipio: unknown) => String(codigoMunicipio).padStart(5, '0').slice(0, 2);
const suma = (m: Map<string, number>, k: string, v: number) => m.set(k, (m.get(k) ?? 0) + v);

const DANE = 'https://geoportal.dane.gov.co/mparcgis/rest/services/INDICADORES_COND_DE_VIDA';
const IDEAM = 'https://visualizador.ideam.gov.co/gisserver/rest/services/Hosted/Vista_Departamental/FeatureServer/0';
const portal = (id: string) => `https://www.datos.gov.co/d/${id}`;

const temas: Tema[] = [
  { id: 'energia', nombre: 'Energía', indicador: 'Hogares sin servicio de energía', explicacion: 'Hogares con déficit de energía eléctrica según el censo.', unidad: '%', decimales: 1, masEsMejor: false, anio: 2018, fuente: 'DANE, censo de población', url: `${DANE}/Serv_Mpios_DeficitHab_CompEnergia_2018/MapServer` },
  { id: 'agua', nombre: 'Agua', indicador: 'Riesgo del agua para consumo (IRCA)', explicacion: 'De 0 (sin riesgo) a 100 (inviable). Promedio de los municipios según su población.', unidad: '', decimales: 1, masEsMejor: false, anio: 2025, fuente: 'Instituto Nacional de Salud', url: portal('nxt2-39c3') },
  { id: 'educacion', nombre: 'Educación', indicador: 'Cobertura escolar neta', explicacion: 'Niños y jóvenes matriculados en el nivel que corresponde a su edad.', unidad: '%', decimales: 1, masEsMejor: true, anio: 2024, fuente: 'Ministerio de Educación', url: portal('ji8i-4anb') },
  { id: 'salud', nombre: 'Salud', indicador: 'Vacunación pentavalente, tercera dosis', explicacion: 'Bebés menores de un año con el esquema completo.', unidad: '%', decimales: 1, masEsMejor: true, anio: 2022, fuente: 'Ministerio de Salud', url: portal('6i25-2hdt') },
  { id: 'economia', nombre: 'Economía', indicador: 'PIB por habitante', explicacion: 'Valor de lo producido en un año, a precios corrientes, dividido entre la población.', unidad: ' M COP', decimales: 1, masEsMejor: true, anio: 2023, fuente: 'DANE, cuentas departamentales', url: portal('kgyi-qc7j') },
  { id: 'pobreza', nombre: 'Pobreza', indicador: 'Pobreza multidimensional', explicacion: 'Personas con carencias en educación, salud, trabajo o vivienda. Promedio de los municipios según su población actual.', unidad: '%', decimales: 1, masEsMejor: false, anio: 2018, fuente: 'DANE, censo de población', url: `${DANE}/Serv_Mpios_IndPobrezaMultidimensional_2018/MapServer` },
  { id: 'seguridad', nombre: 'Seguridad', indicador: 'Homicidios por 100.000 habitantes', explicacion: 'Homicidios registrados durante todo el año.', unidad: '', decimales: 1, masEsMejor: false, anio: 2025, fuente: 'Policía Nacional y Ministerio de Defensa', url: portal('m8fd-ahd9') },
  { id: 'ambiente', nombre: 'Medio ambiente', indicador: 'Bosque perdido en un año', explicacion: 'Superficie deforestada como parte del bosque natural del departamento.', unidad: '%', decimales: 2, masEsMejor: false, anio: 2023, fuente: 'IDEAM, monitoreo de bosques', url: IDEAM },
  { id: 'conectividad', nombre: 'Conectividad', indicador: 'Accesos a internet fijo por 100 habitantes', explicacion: 'Conexiones fijas activas en el segundo trimestre.', unidad: '', decimales: 1, masEsMejor: true, anio: 2026, fuente: 'Ministerio TIC', url: portal('wym4-7diu') },
];

const [internet, pobMpios, irca, educacion, vacunas, pib, homicidios, energia, alcantarillado, ipm, bosque, mapa] =
  await Promise.all([
    abiertos('wym4-7diu', { where: "trimestre='4' or (anno='2026' and trimestre='2')", limit: '5000' }),
    abiertos('tvzi-ba2g', { select: 'codigo_dane_municipio,poblacion_dane', where: "trimestre='4' and anno='2025'", limit: '5000' }),
    abiertos('nxt2-39c3', { where: "a_o='2025'", limit: '5000' }),
    abiertos('ji8i-4anb', { where: "ano='2024'", limit: '100' }),
    abiertos('6i25-2hdt', { where: "a_o='2022' and biol_gico='PENTA3'", limit: '100' }),
    abiertos('kgyi-qc7j', { select: 'c_digo_departamento_divipola as cod,sum(valor_miles_de_millones_de) as total', where: "a_o='2023' and tipo_de_precios='PIB a precios corrientes'", group: 'cod', limit: '100' }),
    abiertos('m8fd-ahd9', { select: 'cod_depto,sum(cantidad) as total', where: "fecha_hecho between '2025-01-01T00:00:00' and '2025-12-31T23:59:59'", group: 'cod_depto', limit: '100' }),
    arcgis(`${DANE}/Serv_Mpios_DeficitHab_CompEnergia_2018/MapServer/4`, 'MPIO_CCDGO,N_energia,PC_N_energia'),
    arcgis(`${DANE}/Serv_Mpios_DeficitHab_CompAlcantarillado_2018/MapServer/4`, 'MPIO_CCDGO,N_alcantarillado,PC_N_alcantarillado'),
    arcgis(`${DANE}/Serv_Mpios_IndPobrezaMultidimensional_2018/MapServer/4`, 'MPIO_CCDGO,IPM'),
    arcgis(IDEAM, 'cod_dpto,aniofin,sbn,sd,psd,msd', 'aniofin >= 2022', 'objectid'),
    json<FeatureCollection>(
      `${DANE}/Serv_Mpios_DeficitHab_CompEnergia_2018/MapServer/2/query?` +
        new URLSearchParams({ where: '1=1', outFields: 'DPTO_CCDGO,DPTO_CNMBR', outSR: '4326', maxAllowableOffset: '0.01', geometryPrecision: '3', f: 'geojson' }),
    ),
  ]);

const cod2 = (c: unknown) => String(c).padStart(2, '0');
const pobDepto = (anio: string, trimestre: string) =>
  new Map(internet.filter((f) => f.anno === anio && f.trimestre === trimestre).map((f) => [cod2(f.codigo_dane_departamento), num(f.poblacion_dane)!]));
const pob2023 = pobDepto('2023', '4');
const pob2025 = pobDepto('2025', '4');
const pob2026 = pobDepto('2026', '2');
const pobMpio = new Map(pobMpios.map((f) => [String(f.codigo_dane_municipio).padStart(5, '0'), num(f.poblacion_dane)]));

/** Promedio de los municipios de cada departamento, ponderado por su población de 2025. */
function ponderar(filas: [municipio: string, valor: number | null][]) {
  const total = new Map<string, number>(), peso = new Map<string, number>();
  for (const [m, v] of filas) {
    const p = pobMpio.get(m);
    if (v === null || !p) continue;
    suma(total, depto(m), v * p);
    suma(peso, depto(m), p);
  }
  return new Map([...total].map(([d, t]) => [d, t / peso.get(d)!]));
}

// El DANE publica hogares en déficit y su porcentaje; de ahí sale el total de hogares.
// Donde el déficit de energía es 0 se usa el total que se deduce del alcantarillado.
const hogares = new Map<string, number>();
const deducir = (m: unknown, n: unknown, pc: unknown) => {
  const a = num(n), b = num(pc);
  if (a && b) hogares.set(String(m), Math.max(hogares.get(String(m)) ?? 0, (a / b) * 100));
};
for (const f of energia) deducir(f.MPIO_CCDGO, f.N_energia, f.PC_N_energia);
for (const f of alcantarillado) deducir(f.MPIO_CCDGO, f.N_alcantarillado, f.PC_N_alcantarillado);
const sinLuz = new Map<string, number>(), hogaresDepto = new Map<string, number>();
for (const f of energia) {
  const h = hogares.get(String(f.MPIO_CCDGO));
  if (!h) continue;
  suma(sinLuz, depto(f.MPIO_CCDGO), num(f.N_energia) ?? 0);
  suma(hogaresDepto, depto(f.MPIO_CCDGO), h);
}

const porAgua = ponderar(irca.map((f) => [String(f.municipiocodigo).padStart(5, '0'), num(f.irca)]));
const porIpm = ponderar(ipm.map((f) => [String(f.MPIO_CCDGO), num(f.IPM)]));
const porCodigo = (filas: Fila[], codigo: string, valor: string) => new Map(filas.map((f) => [cod2(f[codigo]), num(f[valor])]));
const porEducacion = porCodigo(educacion, 'c_digo_departamento', 'cobertura_neta');
const porVacuna = porCodigo(vacunas, 'coddepto', 'cobertura_de_vacunaci_n');
const porPib = porCodigo(pib, 'cod', 'total');
const porHomicidio = porCodigo(homicidios, 'cod_depto', 'total');
const porInternet = new Map(internet.filter((f) => f.anno === '2026' && f.trimestre === '2').map((f) => [cod2(f.codigo_dane_departamento), num(f.penetracion)]));
const bosque2022 = new Map(bosque.filter((f) => f.aniofin === 2022).map((f) => [cod2(f.cod_dpto), num(f.sbn)]));
const perdida2023 = new Map(bosque.filter((f) => f.aniofin === 2023).map((f) => [cod2(f.cod_dpto), num(f.sd)]));

const NOMBRES: Record<string, string> = {
  '05': 'Antioquia', '08': 'Atlántico', '11': 'Bogotá, D. C.', '13': 'Bolívar', '15': 'Boyacá', '17': 'Caldas', '18': 'Caquetá',
  '19': 'Cauca', '20': 'Cesar', '23': 'Córdoba', '25': 'Cundinamarca', '27': 'Chocó', '41': 'Huila', '44': 'La Guajira',
  '47': 'Magdalena', '50': 'Meta', '52': 'Nariño', '54': 'Norte de Santander', '63': 'Quindío', '66': 'Risaralda',
  '68': 'Santander', '70': 'Sucre', '73': 'Tolima', '76': 'Valle del Cauca', '81': 'Arauca', '85': 'Casanare',
  '86': 'Putumayo', '88': 'San Andrés y Providencia', '91': 'Amazonas', '94': 'Guainía', '95': 'Guaviare', '97': 'Vaupés', '99': 'Vichada',
};

const redondear = (v: number | null | undefined, tema: TemaId) => {
  if (v === null || v === undefined || !Number.isFinite(v)) return null;
  const d = 10 ** (temas.find((t) => t.id === tema)!.decimales + 1);
  return Math.round(v * d) / d;
};
const dividir = (a: number | null | undefined, b: number | null | undefined, por: number) =>
  a === null || a === undefined || !b ? null : (a / b) * por;

const departamentos: Departamento[] = Object.entries(NOMBRES).map(([c, nombre]) => {
  const v: Record<TemaId, number | null | undefined> = {
    energia: dividir(sinLuz.get(c), hogaresDepto.get(c), 100),
    agua: porAgua.get(c),
    educacion: porEducacion.get(c),
    salud: dividir(porVacuna.get(c), 1, 100), // viene como fracción
    economia: dividir(porPib.get(c), pob2023.get(c), 1000), // miles de millones -> millones por persona
    pobreza: porIpm.get(c),
    seguridad: dividir(porHomicidio.get(c), pob2025.get(c), 100_000),
    ambiente: dividir(perdida2023.get(c), bosque2022.get(c), 100),
    conectividad: porInternet.get(c),
  };
  return {
    codigo: c, nombre, poblacion: pob2026.get(c) ?? 0,
    valores: Object.fromEntries(Object.entries(v).map(([t, x]) => [t, redondear(x, t as TemaId)])) as Departamento['valores'],
  };
});

if (departamentos.some((d) => !d.poblacion) || mapa.features.length !== 33) throw new Error('Faltan departamentos en los datos o en el mapa');
for (const t of temas) {
  const n = departamentos.filter((d) => d.valores[t.id] !== null).length;
  if (n < 30) throw new Error(`${t.nombre}: solo ${n} departamentos con dato`);
}

const datos: Datos = { generado: new Date().toISOString().slice(0, 10), temas, departamentos };
await mkdir('src/datos', { recursive: true });
await Bun.write('src/datos/colombia.json', JSON.stringify(datos, null, 1) + '\n');
await Bun.write('src/datos/mapa.json', JSON.stringify({
  type: 'FeatureCollection',
  features: mapa.features.map((f) => ({ type: 'Feature', properties: { codigo: f.properties!.DPTO_CCDGO }, geometry: f.geometry })),
}));
console.log('Deforestación nacional 2023 (ha):', Math.round([...perdida2023.values()].reduce<number>((a, b) => a + (b ?? 0), 0)));
console.table(departamentos.map((d) => ({ nombre: d.nombre, pob: d.poblacion, ...d.valores })));
