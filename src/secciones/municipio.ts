import { bandera, simbolos } from '../simbolos';
import { limpiar, type Respuesta } from '../asistente';
import crudo from '../datos/colombia.json';
import { dibujarRetrato } from '../personas';
import { general, normalizar, puestos, type Pesos } from '../puntaje';
import { ruta } from '../ruta';
import type { Datos } from '../tipos';
import { ATRAS, barra, cabecera, CAMPO, dice, dinero, FLECHA, numero, seguro, type EnChat, type Ir, type Seccion } from './base';
import { municipios, type Municipio } from './lugares';
import { dibujar, formaDepto, type Dibujo, type Zona } from './mapa-niveles';
import { ASPECTOS, deptoEn, enPalabras, guardado, guardar, miCodigo, municipioEn, SERVICIOS, servicios } from './municipio.datos';
import { pantalla } from './regalias';
import { ANIOS, regaliasDe } from './regalias.datos';
import { buscar, camino, codigoDe, conDatos, enDepartamento, existe, geografia, habitantes, lugares, municipioDe, nivelDe, nombreDe, nombreDepto, regionDe, regiones, type Geografia, type Lugar, type Region } from './territorio';

const { temas, departamentos } = crudo as Datos;
const porTema = new Map(temas.map((t) => [t.id, normalizar(t, departamentos)]));
const pesos = Object.fromEntries(temas.map((t) => [t.id, 1])) as Pesos;
const generales = new Map(departamentos.map((d) => [d.codigo, general(d.codigo, temas, porTema, pesos)]));
const lugar = puestos(generales);

/** Cómo va el departamento frente a los demás, con los datos oficiales: por tercios de la tabla. */
export function comoVa(codigo: string) {
  const puesto = lugar.get(codigo);
  const orden = temas.flatMap((t) => { const n = porTema.get(t.id)!.get(codigo) ?? null; return n === null ? [] : [{ nombre: t.nombre.toLowerCase(), n }]; }).sort((a, b) => b.n - a.n);
  const dos = (x: typeof orden) => x.map((t) => t.nombre).join(' y ');
  return {
    puesto, de: lugar.size, puntaje: generales.get(codigo) ?? null,
    palabra: puesto === undefined ? null : puesto <= lugar.size / 3 ? 'bien' : puesto <= (lugar.size * 2) / 3 ? 'regular' : 'mal',
    mejor: dos(orden.slice(0, 2)), peor: dos(orden.slice(-2).reverse()),
  };
}

const gente = (n: number | null) => (n ? `${numero(n)} habitantes` : 'Sin dato de población');
const bloque = (titulo: string, aviso: string, contenido: string) => `<section class="tarjeta p-5"><div class="flex flex-wrap items-center gap-x-3 gap-y-1"><h3 class="text-lg font-semibold">${titulo}</h3>${aviso && `<span class="etiqueta">${aviso}</span>`}</div>${contenido}</section>`;

// --- Las listas: hacen lo mismo que el mapa ---
interface Opcion { codigo: string; nombre: string; nota?: string; marca?: string }
/** Departamentos (dos cifras) y municipios (cinco). Las regiones y los pueblos no tienen bandera. */
const CON_BANDERA = /^\d{2}(\d{3})?$/;
const opcion = (o: Opcion) => `<li><button type="button" data-lugar="${o.codigo}" class="fila flex min-h-12 w-full items-center gap-3 px-3 py-2 text-left">
  ${CON_BANDERA.test(o.codigo) ? bandera(o.codigo) : ''}<span class="min-w-0 flex-1"><span class="block text-base leading-snug font-medium text-tinta">${seguro(o.nombre)}${o.marca ? ` <span class="etiqueta ml-1 whitespace-nowrap">${o.marca}</span>` : ''}</span>${o.nota ? `<span class="block text-tinta-3">${o.nota}</span>` : ''}</span>${FLECHA}</button></li>`;
/** En dos columnas donde quepan: se lee de lado a lado. */
const lista = (titulo: string, opciones: Opcion[], corta = false) => `<section class="tarjeta overflow-hidden"><h3 class="border-b border-linea px-5 py-4 text-lg font-semibold">${titulo}</h3>
  <ul class="grid content-start overflow-y-auto p-2 @2xl:grid-cols-2 @2xl:gap-x-2 @5xl:grid-cols-3 ${corta ? 'max-h-72' : 'max-h-[26rem] lg:max-h-[min(38rem,62vh)]'}">${opciones.map(opcion).join('')}</ul></section>`;
const deMunicipio = (l: Lugar): Opcion => ({ codigo: l.codigo, nombre: l.nombre, nota: gente(l.poblacion), ...(l.capital ? { marca: 'Capital' } : l.tipo === 'Área no municipalizada' ? { marca: 'Sin alcaldía' } : {}) });
/** La capital va primero y el resto en orden alfabético. */
const ordenados = (ls: Lugar[]) => [...ls].sort((a, b) => Number(Boolean(b.capital)) - Number(Boolean(a.capital)) || a.nombre.localeCompare(b.nombre, 'es'));
const pueblosDe = (g: Geografia, codigo: string) => g.centros.filter(([c]) => c.startsWith(codigo.slice(0, 5))).sort((a, b) => Number(esCabecera(b[0])) - Number(esCabecera(a[0])) || a[1].localeCompare(b[1], 'es'));
const esCabecera = (codigo: string) => codigo.endsWith('000');

const TOPE = 30;
function resultados(texto: string) {
  const r = buscar(texto);
  if (!r.length) return `<p class="tarjeta p-5 text-base wrap-anywhere">No hay ningún municipio llamado «${seguro(texto.trim())}». Revisa cómo está escrito o búscalo en el mapa.</p>`;
  return `<section class="tarjeta overflow-hidden"><ul class="max-h-[26rem] overflow-y-auto overscroll-contain p-2 lg:max-h-[min(38rem,62vh)]">${r.slice(0, TOPE).map((l) => opcion({ ...deMunicipio(l), nota: nombreDepto(l.codigo) })).join('')}</ul></section>`;
}
const cuantos = (texto: string) => {
  const n = buscar(texto).length;
  return !texto.trim() ? '' : n === 1 ? '1 municipio' : n > TOPE ? `${numero(n)} municipios. Estos son los ${TOPE} primeros.` : `${n} municipios`;
};

// --- El mapa de cada nivel ---
const TONOS: Record<string, string> = { andina: '#7d7d7d', caribe: '#363636', amazonia: '#363636', pacifica: '#565656', orinoquia: '#565656', insular: '#565656' };
const formas = (codigos: string[]) => codigos.flatMap((c) => formaDepto.get(c) ?? []);
const enElPais = (): Dibujo => {
  const [insular, ...resto] = [...regiones].reverse();
  const zona = (r: Region): Zona => ({ codigo: r.id, nombre: r.nombre, rotulo: r.nombre, forma: formas(r.deptos), tono: TONOS[r.id]! });
  return { zonas: resto.map(zona), aparte: zona(insular!), etiqueta: 'Mapa de Colombia dividido en regiones. La lista de regiones está al lado.' };
};
const enLaRegion = (r: Region): Dibujo => ({
  zonas: r.deptos.map((c) => ({ codigo: c, nombre: nombreDepto(c), rotulo: nombreDepto(c), forma: formas([c]) })),
  fondo: r.id === 'insular' ? [] : [...formaDepto].filter(([c]) => !r.deptos.includes(c) && c !== '88').map(([, f]) => f),
  puntos: lugares.filter((l) => l.capital && r.deptos.includes(l.codigo.slice(0, 2)) && !l.codigo.startsWith('11')).map((l) => ({ codigo: l.codigo, nombre: `${l.nombre}, capital`, en: l.capital!, principal: r.id !== 'insular' })),
  etiqueta: `Mapa de la región ${r.nombre} dividido en departamentos. La lista está al lado.`,
});
const enElDepto = (codigo: string, g: Geografia): Dibujo => ({
  zonas: enDepartamento(codigo).filter((l) => g.formas[l.codigo]?.length).map((l) => ({ codigo: l.codigo, nombre: l.nombre, rotulo: l.nombre, forma: g.formas[l.codigo]!, ...(l.capital && { tono: '#7d7d7d', fijo: true }) })),
  etiqueta: `Mapa de ${nombreDepto(codigo)} dividido en municipios. La lista está al lado.`,
});
function enElMunicipio(codigo: string, g: Geografia): Dibujo | null {
  const suyo = codigo.slice(0, 5), forma = g.formas[suyo];
  if (!forma?.length) return null;
  return {
    zonas: [{ codigo: suyo, nombre: nombreDe(suyo)!, forma }], pulsables: false,
    fondo: Object.entries(g.formas).filter(([c]) => c !== suyo).map(([, f]) => f),
    // El lugar abierto se dibuja al final, por encima de los demás.
    puntos: pueblosDe(g, codigo).map(([c, nombre, x, y]) => ({ codigo: c, nombre, en: [x, y], principal: esCabecera(c), actual: c === codigo })).sort((a, b) => Number(a.actual) - Number(b.actual) || Number(a.principal) - Number(b.principal)),
    etiqueta: `Mapa de ${nombreDe(suyo)} con sus pueblos. La lista está al lado.`,
  };
}

// --- Las pantallas ---
/** El mapa es para orientarse: pequeño y fijo arriba a la izquierda. La información usa el resto. */
const marco = (codigo: string, mapa: string, cabeza: string, alLado: string, debajo = '') => `<div class="grid grid-cols-[minmax(0,1fr)] items-start gap-5 md:grid-cols-[17rem_minmax(0,1fr)] xl:grid-cols-[21rem_minmax(0,1fr)]">
  <div class="tarjeta overflow-hidden p-2 max-md:mx-auto max-md:w-full max-md:max-w-64 md:sticky md:top-15">${codigo && subir(codigo)}<div class="relative" data-mapa>${mapa}</div></div>
  <div class="@container min-w-0">${conSimbolos(codigo, cabeza)}<div class="mt-5 grid grid-cols-[minmax(0,1fr)] gap-3" data-lado>${alLado}</div>${debajo}</div></div>`;
/** La bandera y el escudo del lugar, al lado de su explicación y sus botones. */
const conSimbolos = (codigo: string, cabeza: string) => {
  const dibujos = !codigo ? simbolos('co', 'Colombia') : CON_BANDERA.test(codigo) ? simbolos(codigo, seguro(nombreDe(codigo) ?? '')) : '';
  return dibujos ? `<div class="flex flex-wrap items-start gap-x-6 gap-y-4">${dibujos}<div class="min-w-0 flex-1 basis-64">${cabeza}</div></div>` : cabeza;
};
const CARGANDO = '<p class="grid h-full min-h-80 place-items-center text-base text-tinta-3" role="status">Cargando el mapa…</p>';
const FALLO = '<div class="grid h-full min-h-80 place-items-center p-5 text-center" role="alert"><div><p class="text-base text-tinta">No se pudo cargar el mapa. Revisa tu conexión.</p><button type="button" data-reintentar class="boton mt-4 min-h-11">Intentar de nuevo</button></div></div>';
const subir = (codigo: string) => {
  const pasos = camino(codigo), padre = pasos.at(-2) ?? '';
  return `<button type="button" data-lugar="${padre}" data-atras aria-label="Volver a ${seguro(nombreDe(padre)!)}" class="volver-mapa">${ATRAS}<span class="truncate">${seguro(nombreDe(padre)!)}</span></button>`;
};
const irAlMio = (codigo: string) => {
  const mio = miCodigo();
  return mio && mio !== codigo.slice(0, 5) ? `<button type="button" data-lugar="${mio}" class="boton min-h-11">Ir a mi municipio: ${nombreDe(mio)}</button>` : '';
};
const deptosEn = (codigo: string) => {
  const nivel = nivelDe(codigo);
  return departamentos.filter((x) => (nivel === 'pais' ? true : nivel === 'region' ? regionDe(codigo)!.deptos.includes(x.codigo) : x.codigo === codigo.slice(0, 2)));
};
/** Homicidios por cada 100.000 habitantes de un lugar (de su departamento, si es más pequeño). Dato oficial. */
export function homicidios(codigo: string): number | null {
  const ds = deptosEn(codigo).filter((x) => x.valores.seguridad !== null);
  const gente = ds.reduce((t, x) => t + x.poblacion, 0);
  return gente ? ds.reduce((t, x) => t + x.valores.seguridad! * x.poblacion, 0) / gente : null;
}
const SEGURIDAD = temas.find((t) => t.id === 'seguridad')!;
function violencia(codigo: string) {
  const v = homicidios(codigo), pais = homicidios('')!;
  if (v === null) return '';
  const frente = !codigo ? '' : Math.abs(v - pais) < 0.05 ? 'Es igual que en todo el país.' : `Es ${v > pais ? 'más' : 'menos'} que en todo el país (${numero(pais, 1)}).`;
  return `<p class="mt-3 flex flex-wrap items-baseline gap-x-2"><span class="text-3xl leading-none font-semibold text-tinta tabular-nums">${numero(v, 1)}</span><span class="text-base text-tinta">homicidios por cada 100.000 habitantes</span></p>
    <p class="mt-1 text-tinta-3">En ${SEGURIDAD.anio}. ${frente}</p>`;
}
const seguridad = (codigo: string) => `<div class="mt-3">${bloque('Seguridad', 'Dato oficial', `${violencia(codigo)}<button type="button" data-tema="seguridad" class="boton mt-4 min-h-11">Comparar departamentos</button>`)}</div>`;
const acciones = (botones: string) => botones && `<nav aria-label="Mi municipio" class="mt-4 flex flex-wrap gap-2">${botones}</nav>`;
const comoEsta = (codigo: string) => {
  const d = comoVa(codigo.slice(0, 2)), nombre = nombreDepto(codigo);
  return bloque(`Cómo está ${nombre}`, codigo.startsWith('11') ? 'Dato oficial' : 'Dato oficial del departamento', `<p class="mt-3 text-base">${d.palabra === null ? `Faltan datos para comparar a ${nombre} con los demás departamentos.` : `Frente a los demás departamentos, <strong class="font-semibold text-tinta">va ${d.palabra}</strong>: puesto ${d.puesto} de ${d.de}. El 1 es el mejor.`}</p>
    ${d.mejor && `<p class="mt-2 text-base">Le va mejor en ${d.mejor}. Le va peor en ${d.peor}.</p>`}
    <div class="mt-4 border-t border-linea pt-1">${violencia(codigo)}</div>
    <button type="button" data-departamento="${codigo.slice(0, 2)}" class="boton mt-4 min-h-11">Ver ${nombre} completo</button>`);
};

const pais = () => marco('', dibujar(enElPais()), `
  <div>${cabecera('Colombia, por regiones', 'Pulsa una región para ver sus departamentos. Después puedes entrar a cada municipio y a sus pueblos.', false)}</div>
  ${miCodigo() ? `<nav aria-label="Mi municipio" class="mt-5">${irAlMio('')}</nav>` : ''}`,
  `<div><label for="busca-municipio" class="mb-2 block text-base font-medium text-tinta">Busca tu municipio</label>
    <input id="busca-municipio" type="search" autocomplete="off" placeholder="Por ejemplo: Pasto" class="${CAMPO}" /></div>
    <p data-cuantos aria-live="polite" class="text-base text-tinta-3 empty:hidden"></p><div data-resultados class="empty:hidden"></div>
    <div data-niveles>${lista('Las 6 regiones', regiones.map((r) => ({ codigo: r.id, nombre: r.nombre, nota: `${r.que} ${r.deptos.length === 1 ? '1 departamento' : `${r.deptos.length} departamentos`}.` })))}</div>`,
  '<p class="mt-4 max-w-prose text-base text-tinta-3">Para que sea fácil, cada departamento está completo en una sola región. En realidad, algunos tienen partes en dos o más.</p>' + seguridad(''));

const region = (r: Region) => marco(r.id, dibujar(enLaRegion(r)), `
  <div>${cabecera(`Región ${r.nombre}`, `${r.que} Tiene ${gente(habitantes(r.id))}. Pulsa un departamento${r.id === 'insular' ? '' : ' o un punto, que es su capital'}.`, false)}</div>`,
  lista(r.deptos.length === 1 ? 'Su departamento' : `Sus ${r.deptos.length} departamentos`, r.deptos.map((c) => ({ codigo: c, nombre: nombreDepto(c), nota: `${c === '11' ? 'Capital de Colombia' : `Capital: ${c === '25' ? 'Bogotá' : nombreDe(`${c}001`)}`} · ${gente(habitantes(c))}` })).sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'))), seguridad(r.id));

function departamento(codigo: string) {
  const ls = enDepartamento(codigo);
  const sinMapa = ls.filter((l) => l.poblacion === null).map((l) => l.nombre);
  return marco(codigo, CARGANDO, `
  <div>${cabecera(nombreDepto(codigo), `Departamento de la región ${regionDe(codigo)!.nombre}. Tiene ${gente(habitantes(codigo))}. Pulsa un municipio.`, false)}</div>${acciones(irAlMio(codigo))}`,
  lista(`Sus ${ls.length} municipios`, ordenados(ls).map(deMunicipio)), `
  ${sinMapa.length ? `<p class="mt-4 max-w-prose text-base text-tinta-3">${sinMapa.join(', ')} está en la lista, pero no en el mapa: es un municipio nuevo y los límites que usamos son anteriores.</p>` : ''}
  <div class="mt-3">${comoEsta(codigo)}</div>`);
}

/** Los municipios que Melipo todavía no tiene: se dice qué falta en vez de inventarlo. */
const sinDatos = (codigo: string) => `<div class="mt-3 grid grid-cols-[minmax(0,1fr)] items-start gap-3 @xl:grid-cols-2">${comoEsta(codigo)}
  ${bloque('Lo que falta', '', `<p class="mt-3 text-base">Melipo todavía no tiene quién gobierna ${nombreDe(codigo)}, sus servicios ni sus contratos.</p><p class="mt-2 text-base">Puedes ver cómo quedaría en un municipio de ejemplo.</p><button type="button" data-lugar="05001" class="boton mt-4 min-h-11">Ver Medellín</button>`)}</div>`;

function municipio(codigo: string) {
  const l = municipioDe(codigo)!, m = conDatos(codigo), mio = miCodigo() === codigo;
  const que = codigo === '11001' ? 'Capital de Colombia' : l.capital ? `Capital de ${nombreDepto(codigo)}` : l.tipo === 'Área no municipalizada' ? `Área sin alcaldía propia, en ${nombreDepto(codigo)}` : `Municipio de ${nombreDepto(codigo)}`;
  return marco(codigo, CARGANDO, `
  <div data-id="${codigo}">${cabecera(l.nombre, `${mio ? 'Tu municipio. ' : ''}${que}. ${l.poblacion ? `Tiene ${gente(l.poblacion)}.` : 'Falta el dato de cuánta gente vive aquí.'} ${codigo === '27493' ? '' : 'Los puntos del mapa son sus pueblos.'}`, false)}</div>${acciones(`${mio ? '' : `<button type="button" data-elegir="${codigo}" class="boton min-h-11">Vivo aquí</button>`}${irAlMio(codigo)}`)}`, '', m ? detalle(m) : sinDatos(codigo));
}
const pueblo = (codigo: string) => marco(codigo, CARGANDO, `
  <div data-pueblo>${cabecera(esCabecera(codigo) ? nombreDe(codigo.slice(0, 5))! : 'Pueblo', `En ${nombreDe(codigo.slice(0, 5))}, ${nombreDepto(codigo)}.`, false)}</div>`, '');

function detalle(m: Municipio) {
  const plata = regaliasDe(m.id)!;
  const persona = (nombre: string, puesto: string, de: string, cargo: string) => `<li class="flex items-start gap-4"><span class="retrato size-18 overflow-hidden">${dibujarRetrato(ASPECTOS[nombre]!)}</span>
    <div class="min-w-0 flex-1"><p class="text-lg leading-tight font-semibold text-tinta">${nombre}</p><p class="text-base text-tinta-2">${puesto} de ${de}</p>
      <button type="button" data-cargo="${cargo}" class="boton mt-3 min-h-11 whitespace-normal max-sm:px-3">¿Qué hace ${puesto.endsWith('a') ? 'una' : 'un'} ${puesto.toLowerCase()}?</button></div></li>`;
  const acceso = (vista: string, titulo: string, texto: string) => `<button type="button" data-vista="${vista}" class="ficha flex items-center gap-3 p-5 text-left">
    <span class="min-w-0 flex-1"><span class="block text-lg leading-tight font-semibold text-tinta">${titulo}</span><span class="mt-1 block text-base text-tinta-2">${texto}</span></span>${FLECHA}</button>`;
  return `
    <div class="mt-3 grid grid-cols-[minmax(0,1fr)] items-start gap-3 @xl:grid-cols-2">
      <div class="grid gap-3">
        ${bloque('Quién gobierna', 'Personas inventadas', `<ul class="mt-4 space-y-6">${persona(m.alcalde, m.cargo, m.nombre, 'alcaldias')}${persona(m.gobernador, m.cargoGobernador, m.departamento, 'gobernaciones')}</ul>`)}
        ${comoEsta(m.codigoDepto)}
      </div>
      <div class="grid gap-3">
        ${bloque('Cómo están los servicios', 'Datos de ejemplo', `<ul class="mt-4 space-y-4">${SERVICIOS.map(([nombre, que], i) => {
          const n = servicios[m.id]![i]!;
          return `<li class="space-y-1.5"><span class="flex items-baseline justify-between gap-3 text-base"><span class="font-medium text-tinta">${nombre}</span><span class="text-tinta">${enPalabras(n)}</span></span>${barra(n)}<span class="block text-tinta-2">${n} de cada 100 ${que}</span></li>`;
        }).join('')}</ul><p class="mt-4 text-tinta-3">Bien: 85 o más de cada 100. Regular: de 60 a 84. Mal: menos de 60.</p>`)}
      </div>
    </div>
    <h3 class="mt-5 text-lg font-semibold">La plata y la gente de ${m.nombre}</h3><p class="mt-1 text-base text-tinta-3">Datos de ejemplo.</p>
    <div class="mt-3 grid grid-cols-[minmax(0,1fr)] gap-3 @4xl:grid-cols-3">
      ${acceso('regalias', 'Regalías', `Recibió ${dinero(plata.total)} del petróleo y las minas entre ${ANIOS[0]} y ${ANIOS.at(-1)}. Quedan ${dinero(plata.sinGastar)} sin gastar.`)}
      ${acceso('contratos', 'Contratos', 'Mira a quién se le paga y para qué.')}
      ${acceso('participa', 'Reportes y propuestas', 'Cuenta qué está mal o propón una idea.')}
    </div>`;
}

export function crear(ir: Ir): Seccion {
  const el = document.createElement('section');
  el.className = 'entra';
  const globo = document.createElement('div');
  globo.className = 'globo-mapa';
  globo.setAttribute('aria-hidden', 'true');
  let actual = '';

  const html = (c: string) => ({ pais, region: () => region(regionDe(c)!), departamento: () => departamento(c), municipio: () => municipio(c), pueblo: () => pueblo(c) })[nivelDe(c)]();
  const marcarRuta = (nombre?: string) => ruta('municipio', camino(actual).map((c) => ({ texto: nombreDe(c) ?? nombre ?? 'Pueblo', abrir: () => ver(c, c === actual ? 1 : -1) })));

  /** Lo que depende de los límites y los pueblos, que se descargan por departamento. */
  async function completar() {
    const codigo = actual, nivel = nivelDe(codigo);
    if (nivel === 'pais' || nivel === 'region') return;
    const mapa = el.querySelector<HTMLElement>('[data-mapa]')!;
    let g: Geografia;
    try { g = await geografia(codigo); } catch { if (mapa.isConnected) mapa.innerHTML = FALLO; return; }
    if (!mapa.isConnected) return; // ya se fue a otra pantalla
    if (nivel === 'departamento') { mapa.innerHTML = dibujar(enElDepto(codigo, g)); return; }
    const pueblos = pueblosDe(g, codigo), suyo = codigo.slice(0, 5);
    const d = enElMunicipio(codigo, g);
    mapa.innerHTML = d ? dibujar(d) : `<p class="grid h-full min-h-80 place-items-center p-6 text-center text-base">Todavía no tenemos el mapa de ${nombreDe(suyo)}: es un municipio nuevo y los límites que usamos son anteriores.</p>`;
    const otros = pueblos.filter(([c]) => c !== codigo).map(([c, nombre]) => ({ codigo: c, nombre, ...(esCabecera(c) && { marca: 'Principal', nota: 'Donde está la alcaldía' }) }));
    const lado = el.querySelector<HTMLElement>('[data-lado]')!;
    const LIMITE = '<p class="mt-3 text-base">Los barrios y las veredas todavía no están en Melipo.</p>';
    if (nivel === 'municipio') {
      lado.innerHTML = lista(otros.length === 1 ? '1 pueblo o ciudad' : `Sus ${otros.length} pueblos y ciudades`, otros, true) + bloque('Más pequeño que un pueblo', '', LIMITE);
      return;
    }
    const este = pueblos.find(([c]) => c === codigo);
    if (!este) { ver(suyo, -1); return; }
    const intro = esCabecera(codigo) ? `Es el pueblo o la ciudad principal de ${nombreDe(suyo)}, donde está la alcaldía.` : `Pueblo de ${nombreDe(suyo)}, ${nombreDepto(codigo)}. El DANE lo llama «centro poblado».`;
    el.querySelector('[data-pueblo]')!.innerHTML = cabecera(seguro(este[1]), intro, false);
    el.querySelector<HTMLElement>('h2')!.focus({ preventScroll: true });
    lado.innerHTML = bloque('Qué sabemos de este lugar', '', `<p class="mt-3 text-base">Dónde queda. Las demás cifras se publican para todo el municipio, no para cada pueblo.</p><button type="button" data-lugar="${suyo}" data-atras class="boton mt-4 min-h-11 whitespace-normal">Ver los datos de ${nombreDe(suyo)}</button>`)
      + (otros.length ? lista(`Otros lugares de ${nombreDe(suyo)}`, otros) : '');
    marcarRuta(este[1]);
  }

  function mostrar(codigo: string) {
    // Bogotá es departamento y municipio a la vez: se abre una sola vez.
    actual = codigo === '11' ? '11001' : existe(codigo) ? codigo : '';
    globo.classList.remove('visible');
    return html(actual);
  }
  function ver(codigo: string, desde: 1 | -1 = 1) {
    pantalla(el, mostrar(codigo), desde);
    marcarRuta();
    void completar();
  }
  el.innerHTML = mostrar('');
  marcarRuta();
  const inicio = () => ver('', -1);

  const filtrar = (texto: string) => {
    const busca = Boolean(texto.trim());
    el.querySelector('[data-resultados]')!.innerHTML = busca ? resultados(texto) : '';
    el.querySelector('[data-cuantos]')!.textContent = cuantos(texto);
    el.querySelector<HTMLElement>('[data-niveles]')!.hidden = busca;
  };
  el.addEventListener('input', (e) => filtrar((e.target as HTMLInputElement).value));

  // Al pasar por un lugar se marca igual en el mapa y en la lista, y sale su nombre.
  let cerca: string | undefined;
  const resaltar = (codigo?: string) => {
    if (codigo === cerca) return;
    cerca = codigo;
    for (const x of el.querySelectorAll('.cerca')) x.classList.remove('cerca');
    if (codigo) for (const x of el.querySelectorAll(`[data-mapa] [data-lugar="${codigo}"], [data-lado] .fila[data-lugar="${codigo}"]`)) x.classList.add('cerca');
  };
  el.addEventListener('pointermove', (e) => {
    const x = (e.target as Element).closest<HTMLElement | SVGElement>('[data-lugar]');
    resaltar(x?.dataset.lugar);
    const mapa = (e.target as Element).closest<HTMLElement>('[data-mapa]');
    const nombre = mapa && e.pointerType !== 'touch' ? x?.dataset.nombre : undefined;
    globo.classList.toggle('visible', Boolean(nombre));
    if (!nombre || !mapa) return;
    globo.textContent = nombre;
    if (globo.parentElement !== mapa) mapa.append(globo);
    const r = mapa.getBoundingClientRect();
    globo.style.left = `${Math.max(4, Math.min(e.clientX - r.left + 14, r.width - globo.offsetWidth - 6))}px`;
    globo.style.top = `${Math.max(4, e.clientY - r.top - globo.offsetHeight - 10)}px`;
  });
  el.addEventListener('pointerleave', () => { resaltar(); globo.classList.remove('visible'); });
  el.addEventListener('focusin', (e) => resaltar((e.target as HTMLElement).dataset.lugar));

  el.addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLElement | SVGElement>('button, [data-lugar]');
    if (!b) return;
    const { lugar: destino, elegir, cargo, departamento, vista, tema } = b.dataset;
    if (destino !== undefined) ver(destino, b.dataset.atras === undefined ? 1 : -1);
    else if (tema) ir({ vista: tema });
    else if (cargo) ir({ cargo });
    else if (departamento) ir({ vista: 'general', departamento });
    else if (vista) ir({ vista, foco: conDatos(actual)!.id });
    else if (elegir) { guardar(elegir); ver(elegir); }
    else if (b.dataset.reintentar !== undefined) {
      b.closest('[data-mapa]')!.innerHTML = CARGANDO;
      void completar();
    }
  });
  return { el, abrir: (foco) => ver(codigoDe(foco)), inicio };
}

// De esto contestan mejor otras secciones o el perfil general del cargo.
const DE_OTROS = ['contrato', 'contratos', 'regalias', 'regalia', 'petroleo', 'promesa', 'promesas', 'prometio', 'cumplio', 'presupuesto', 'reporte', 'reportes', 'reportar', 'propuesta', 'propuestas',
  'elecciones', 'candidato', 'candidatos', 'candidata', 'votar', 'vigila', 'vigilan', 'que hace', 'cuanto dura', 'como se elige', 'quien elige', 'eleccion', 'partido', 'campana', 'financio', 'robaron', 'denunciar', 'denuncia', 'denuncio'];

export const chat: EnChat = {
  donde: (foco) => camino(codigoDe(foco)).map((c) => nombreDe(c) ?? 'Pueblo'),
  palabras: ['mi municipio', 'mi ciudad', 'mi pueblo', 'mi alcalde', 'mi alcaldesa', 'mi gobernador', 'mi gobernadora', 'alcalde', 'alcaldesa', 'gobernador', 'gobernadora', ...municipios.map((m) => limpiar(m.nombre).trim())],
  responder(q): Respuesta | null {
    if (dice(q, ...DE_OTROS)) return null;
    const deAlcalde = dice(q, 'alcalde', 'alcaldesa'), deGobernador = dice(q, 'gobernador', 'gobernadora');
    const mi = dice(q, 'mi municipio', 'mi ciudad', 'mi pueblo', 'mi alcalde', 'mi alcaldesa', 'mi gobernador', 'mi gobernadora');
    const nombrado = municipioEn(q);
    const enDepto = nombrado ? [] : deptoEn(q);
    const m = nombrado ?? (enDepto.length ? undefined : mi ? guardado() : undefined);
    const casos = /proceso|condena|investiga|corrupt|sancion/.test(q) ? ['Melipo todavía no tiene los procesos ni las condenas de esta persona.'] : [];
    const enlace = (x: Municipio) => ({ texto: `Ver ${x.nombre}`, ir: { vista: 'municipio', foco: x.id } });

    if (enDepto.length && deGobernador) {
      const x = enDepto[0]!;
      return { texto: [`${x.gobernador} es ${x.cargoGobernador.toLowerCase()} de ${x.departamento}.`, ...casos], enlaces: enDepto.map(enlace), sugerencias: [`¿Quién gobierna la ciudad de ${x.nombre}?`], ejemplo: true };
    }
    if (enDepto.length && deAlcalde)
      return { texto: [`En ${enDepto[0]!.departamento}, Melipo tiene por ahora:`], filas: enDepto.map((x) => [`${x.cargo} de ${x.nombre}`, x.alcalde]), enlaces: enDepto.map(enlace), sugerencias: [`¿Quién es gobernador de ${enDepto[0]!.departamento}?`], ejemplo: true };
    // Vive en un municipio que está en el mapa pero aún sin datos de ejemplo.
    const suyo = mi && !m && !enDepto.length ? miCodigo() : undefined;
    if (suyo) return { texto: [`Vives en ${nombreDe(suyo)}, ${nombreDepto(suyo)}.`, 'Melipo todavía no tiene quién gobierna ahí ni cómo están los servicios.'], enlaces: [{ texto: `Ver ${nombreDe(suyo)}`, ir: { vista: 'municipio', foco: suyo } }], sugerencias: ['¿Quién es el alcalde de Medellín?'] };
    if (!m)
      return mi && !enDepto.length ? { texto: ['Todavía no sé dónde vives. Busca tu municipio en el mapa, pulsa «Vivo aquí» y te cuento.'], enlaces: [{ texto: 'Elegir mi municipio', ir: { vista: 'municipio' } }], sugerencias: ['¿Quién es el alcalde de Medellín?'] } : null;
    if (deGobernador && !deAlcalde)
      return { texto: [`${m.nombre} queda en ${m.departamento}. ${m.gobernador} es ${m.cargoGobernador.toLowerCase()} de ${m.departamento}.`, ...casos], enlaces: [enlace(m)], sugerencias: [`¿Quién gobierna la ciudad de ${m.nombre}?`], ejemplo: true };
    if (deAlcalde || dice(q, 'gobierna', 'manda'))
      return { texto: [`${m.alcalde} es ${m.cargo.toLowerCase()} de ${m.nombre}, ${m.departamento}.`, ...casos], enlaces: [enlace(m)], sugerencias: [`¿Cómo está la ciudad de ${m.nombre}?`, `¿Quién es gobernador de ${m.departamento}?`], ejemplo: true };
    // Nombrar una ciudad no basta: «me robaron en Cali» o «el pasto» no preguntan por el municipio.
    if (!mi && q.trim() !== limpiar(m.nombre).trim() && !dice(q, 'como esta', 'como va', 'como vive', 'ciudad', 'municipio', 'servicios', 'agua', 'luz', 'internet', 'colegios', 'basura', 'vias')) return null;
    return {
      texto: [`${m.nombre}, ${m.departamento}. ${m.cargo}: ${m.alcalde}.`, 'De cada 100, así están los servicios:'],
      filas: SERVICIOS.map(([nombre], i) => { const n = servicios[m.id]![i]!; return [nombre, `${n} · ${enPalabras(n)}`]; }),
      enlaces: [enlace(m)], sugerencias: [`¿Quién gobierna la ciudad de ${m.nombre}?`, `¿Quién es gobernador de ${m.departamento}?`], ejemplo: true,
    };
  },
};
