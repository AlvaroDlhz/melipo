import { geoMercator } from 'd3-geo';
import type { FeatureCollection, Position } from 'geojson';
import crudo from '../datos/mapa.json';
import { llega } from '../movimiento';
import { ruta } from '../ruta';
import { bandera, simbolos } from '../simbolos';
import { ATRAS, barra, cabecera, dice, dinero, FLECHA, numero, type EnChat, type Ir, type Seccion } from './base';
import { deptoEn, guardado, municipioEn } from './municipio.datos';
import { ANIOS, LUGAR, municipioDe, regalias, regaliasDe, type Estado, type Proyecto, type Regalias } from './regalias.datos';
import { codigoDe } from './territorio';

const QUE_SON = 'Las regalías son la plata que pagan las empresas por sacar petróleo, gas, carbón u oro del suelo, que es de todos. Esa plata se reparte entre las regiones para hacer obras.';
const PERIODO = `${ANIOS[0]} y ${ANIOS.at(-1)}`;
const MAYOR = regalias[0]!.total;
const total = regalias.reduce((n, x) => n + x.total, 0);
const quedan = regalias.reduce((n, x) => n + x.sinGastar, 0);
const de100 = (parte: number, todo: number) => Math.round((parte / todo) * 100);

/** Cambia de pantalla como si fuera otra página: desde arriba y con el foco en su título. */
export function pantalla(el: HTMLElement, html: string, desde: 1 | -1) {
  el.innerHTML = html;
  el.querySelector<HTMLElement>('h2')!.focus({ preventScroll: true });
  if (el.getBoundingClientRect().top < 0) el.scrollIntoView();
  for (const x of el.children) llega(x, desde);
}

// Nombres que caben mejor a la izquierda de su punto, sobre el mar o lejos de otro.
const IZQUIERDA = ['barranquilla', 'cartagena', 'quibdo', 'cali', 'tunja'];
/** Adorno: la lista de al lado dice lo mismo. Se unen puntos ya proyectados, sin depender del sentido de los anillos. */
function mapa() {
  const zonas = (crudo as FeatureCollection).features.filter((f) => f.properties!.codigo !== '88').flatMap(({ geometry: g }) =>
    g.type === 'Polygon' ? [g.coordinates] : g.type === 'MultiPolygon' ? g.coordinates : []);
  const proyeccion = geoMercator().fitExtent([[8, 8], [612, 752]], { type: 'MultiPoint', coordinates: zonas.flat(2) });
  const punto = (c: Position) => proyeccion([c[0]!, c[1]!])!.map((n) => n.toFixed(1)).join(' ');
  const trazo = zonas.map((z) => z.map((anillo) => `M${anillo.map(punto).join('L')}Z`).join('')).join('');
  const puntos = regalias.map((x) => {
    const [cx, cy] = proyeccion(LUGAR[x.id]!)!;
    const radio = 24 * Math.sqrt(x.total / MAYOR);
    const izquierda = IZQUIERDA.includes(x.id);
    return `<circle cx="${cx}" cy="${cy}" r="${radio}" fill="var(--color-tinta)" stroke="var(--color-lienzo)" stroke-width="2" />
      <text x="${cx + (izquierda ? -1 : 1) * (radio + 6)}" y="${cy + 8}" text-anchor="${izquierda ? 'end' : 'start'}" font-size="24" fill="var(--color-tinta)" stroke="var(--color-lienzo)" stroke-width="5" paint-order="stroke">${municipioDe(x.id).nombre}</text>`;
  });
  return `<svg viewBox="0 0 620 760" class="mx-auto h-auto w-full max-w-sm" aria-hidden="true"><path d="${trazo}" fill="var(--color-relleno)" stroke="var(--color-adorno)" stroke-width="1" fill-rule="evenodd" />${puntos.join('')}</svg>`;
}

const lista = (dibujo: string) => `
  <div>${cabecera('¿Qué pasa con el dinero del petróleo y las minas?', QUE_SON)}</div>
  <p class="mt-2 max-w-prose text-base text-tinta-2">Entre ${PERIODO}, estos ${regalias.length} municipios recibieron <strong class="font-semibold text-tinta">${dinero(total)}</strong>. Todavía quedan sin gastar <strong class="font-semibold text-tinta">${dinero(quedan)}</strong>.</p>
  <div class="mt-4 grid grid-cols-[minmax(0,1fr)] items-start gap-3 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
    <section class="tarjeta p-2 pt-5"><h3 class="px-3 text-lg font-semibold">Quién recibió más</h3><p class="px-3 text-base text-tinta-3">Toca un municipio para ver en qué se gastó.</p>
      <ol class="mt-2 gap-x-3 2xl:columns-2">${regalias.map((x, i) => `<li class="break-inside-avoid"><button type="button" data-ver="${x.id}" class="fila flex min-h-14 w-full items-center gap-3 px-3 py-3 text-left">
        <span class="w-6 shrink-0 text-tinta-3 tabular-nums">${i + 1}</span>${bandera(codigoDe(x.id))}
        <span class="min-w-0 flex-1 space-y-1.5"><span class="flex flex-wrap items-baseline justify-between gap-x-3"><span class="text-base font-semibold text-tinta">${municipioDe(x.id).nombre}</span><span class="text-base text-tinta tabular-nums">${dinero(x.total)}</span></span>
          ${barra((x.total / MAYOR) * 100)}<span class="block text-tinta-3">Sin gastar: ${dinero(x.sinGastar)}</span></span>${FLECHA}</button></li>`).join('')}</ol></section>
    <section class="tarjeta p-5"><h3 class="text-lg font-semibold">Dónde están</h3><p class="mb-3 text-base text-tinta-3">Punto más grande: recibió más plata.</p>${dibujo}</section>
  </div>`;

const ASPECTO: Record<Estado, string> = { Terminado: 'medio', 'En obra': '', Atrasado: 'fuerte', 'Sin empezar': 'linea' };
const cuando = ({ estado, anio }: Proyecto) =>
  `${{ Terminado: 'Se terminó en', 'En obra': 'Debe terminar en', Atrasado: 'Debía terminar en', 'Sin empezar': 'Debería empezar en' }[estado]} ${anio}`;

function detalle(x: Regalias) {
  const m = municipioDe(x.id);
  const bloque = (titulo: string, contenido: string) => `<section class="tarjeta p-5"><h3 class="text-lg font-semibold">${titulo}</h3>${contenido}</section>`;
  const filas = (f: [nombre: string, valor: number][], todo: number, conParte = true) => `<ul class="mt-4 space-y-4">${f.map(([nombre, v]) => `<li class="space-y-1.5">
    <span class="flex flex-wrap items-baseline justify-between gap-x-3 text-base"><span class="text-tinta">${nombre}</span><span class="tabular-nums">${dinero(v)}${conParte ? ` <span class="text-tinta-3">(${de100(v, todo)} %)</span>` : ''}</span></span>${barra((v / todo) * 100)}</li>`).join('')}</ul>`;
  const enlace = (vista: string, texto: string) => `<button type="button" data-vista="${vista}" data-foco="${x.id}" class="ficha flex min-h-14 items-center justify-between gap-3 p-4 text-left text-base font-medium text-tinta">${texto}${FLECHA}</button>`;
  return `
    <nav aria-label="Volver" class="mb-3"><button type="button" data-lista class="boton min-h-11">${ATRAS}Volver a la lista</button></nav>
    <div class="flex flex-wrap items-center gap-x-6 gap-y-3">${simbolos(codigoDe(x.id), m.nombre)}<div class="min-w-0 flex-1 basis-72">${cabecera(`Regalías de ${m.nombre}`, `${m.departamento}. Entre ${PERIODO} recibió <strong class="font-semibold text-tinta">${dinero(x.total)}</strong>. De cada 100 pesos, ${de100(x.sinGastar, x.total)} siguen sin gastar.`)}</div></div>
    <div class="mt-4 grid grid-cols-[minmax(0,1fr)] items-start gap-3 md:grid-cols-[repeat(2,minmax(0,1fr))] xl:grid-cols-[repeat(3,minmax(0,1fr))]">
      ${bloque('En qué se ha gastado', filas([...x.gastos.map((g): [string, number] => [g.en, g.valor]), ['Sin gastar todavía', x.sinGastar]], x.total))}
      <div class="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-3">
        ${bloque('De dónde sale', filas(x.origen.map((o) => [o.de, o.valor]), x.total))}
        ${bloque('Cuánto llegó cada año', filas(x.porAnio.map((v, i) => [String(ANIOS[i]), v]), Math.max(...x.porAnio), false))}
      </div>
      <div class="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-3 md:col-span-2 xl:col-span-1">
    <section class="tarjeta p-5"><h3 class="text-lg font-semibold">Algunas obras con esta plata</h3>
      <ul class="mt-2 divide-y divide-linea">${x.proyectos.map((o) => `<li class="py-4 last:pb-0"><span class="estado" data-estado="${ASPECTO[o.estado]}">${o.estado}</span>
        <p class="mt-2 text-base leading-snug font-semibold text-tinta">${o.nombre}</p><p class="text-base text-tinta-2">${o.destino} · Cuesta ${dinero(o.valor)}</p><p class="text-tinta-3">${cuando(o)}</p></li>`).join('')}</ul></section>
        ${enlace('municipio', `Ver cómo está ${m.nombre}`)}${enlace('contratos', `Ver los contratos de ${m.nombre}`)}</div>
    </div>`;
}

export function crear(ir: Ir): Seccion {
  const el = document.createElement('section');
  el.className = 'entra';
  const dibujo = mapa();
  el.innerHTML = lista(dibujo);
  ruta('regalias', []);
  const abrir = (id: string) => {
    const x = regaliasDe(id);
    pantalla(el, x ? detalle(x) : lista(dibujo), x ? 1 : -1);
    ruta('regalias', x ? [{ texto: municipioDe(id).nombre, abrir: () => abrir(id) }] : []);
  };
  const inicio = () => abrir('');
  el.addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLElement>('button');
    if (!b) return;
    const { ver, vista, foco } = b.dataset;
    if (vista) ir({ vista, foco });
    else if (ver) abrir(ver);
    else inicio();
  });
  return { el, abrir, inicio };
}

export const chat: EnChat = {
  donde: (foco) => (regaliasDe(foco) ? [municipioDe(foco).nombre] : []),
  palabras: ['regalias', 'regalia', 'petroleo', 'carbon', 'minas', 'mineria'],
  responder(q) {
    const mio = dice(q, 'mi municipio', 'mi ciudad', 'mi pueblo') ? guardado() : undefined;
    const m = municipioEn(q) ?? mio;
    const enDepto = m ? [] : deptoEn(q);
    const uno = m ?? (enDepto.length === 1 ? enDepto[0] : undefined);
    const general = { texto: 'Ver las regalías', ir: { vista: 'regalias' } };
    if (uno) {
      const x = regaliasDe(uno.id)!;
      return {
        texto: [`${uno.nombre} (${uno.departamento}) recibió ${dinero(x.total)} en regalías entre ${PERIODO}.`, `Le quedan sin gastar ${dinero(x.sinGastar)}. Se ha gastado así:`],
        filas: x.gastos.map((g) => [g.en, dinero(g.valor)]),
        enlaces: [{ texto: `Ver las regalías de ${uno.nombre}`, ir: { vista: 'regalias', foco: uno.id } }],
        sugerencias: ['¿Qué son las regalías?', '¿Quién tiene más regalías sin gastar?'],
        ejemplo: true,
      };
    }
    if (dice(q, 'sin gastar', 'no gastan', 'no han gastado', 'no se ha gastado', 'queda', 'quedan', 'sobra')) {
      const orden = [...regalias].sort((a, b) => b.sinGastar - a.sinGastar).slice(0, 5);
      return {
        texto: ['Los municipios con más regalías sin gastar son:'], filas: orden.map((x) => [municipioDe(x.id).nombre, dinero(x.sinGastar)]),
        enlaces: [general], sugerencias: [`¿En qué gastó las regalías ${municipioDe(orden[0]!.id).nombre}?`], ejemplo: true,
      };
    }
    const varios = enDepto.length ? enDepto.map((x) => regaliasDe(x.id)!) : regalias.slice(0, 5);
    return {
      texto: [QUE_SON, enDepto.length ? `En ${enDepto[0]!.departamento}, entre ${PERIODO} recibieron:` : `De los ${numero(regalias.length)} municipios que tiene Melipo, estos recibieron más entre ${PERIODO}:`],
      filas: varios.map((x) => [municipioDe(x.id).nombre, dinero(x.total)]),
      enlaces: [general], sugerencias: [`¿Cuántas regalías recibió ${municipioDe(varios[0]!.id).nombre}?`, '¿Quién tiene más regalías sin gastar?'], ejemplo: true,
    };
  },
};
