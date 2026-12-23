import { limpiar } from '../asistente';
import { llega } from '../movimiento';
import { ruta } from '../ruta';
import { simbolos } from '../simbolos';
import { ATRAS, barra, cabecera, CAMPO, dice, dinero, FLECHA, numero, type EnChat, type Ir, type Seccion } from './base';
import { municipios } from './lugares';
import { actual, ANIO, CORTE, gastado, historia, poblacion, repartido, reparto, sectores, total, type Reparto, type Sector } from './presupuesto.datos';

const parte = (a: number, b: number) => Math.round((a / b) * 100);
/** En pesos y redondeado a miles: nadie necesita la cifra exacta. */
const porHabitante = (millones: number, gente: number) => `$${numero(Math.round((millones * 1000) / gente) * 1000)}`;
const PROMEDIO = porHabitante(repartido, poblacion);

const filaSector = (s: Sector) => {
  const a = actual(s);
  const p = parte(a.gastado, a.aprobado);
  return `<li class="grid"><button type="button" data-sector="${s.id}" class="ficha flex w-full min-w-0 items-center gap-3 p-4 text-left">
    <span class="min-w-0 flex-1"><span class="block text-lg leading-tight font-semibold text-tinta">${s.nombre}</span>
      <span class="mt-1 block text-base text-tinta-2">${s.resumen}</span>
      <span class="mt-3 mb-2 flex flex-wrap justify-between gap-x-4 text-base tabular-nums"><span>Aprobado: <strong class="font-semibold text-tinta">${dinero(a.aprobado)}</strong></span><span>Ya gastado: <strong class="font-semibold text-tinta">${p} %</strong></span></span>
      ${barra(p)}</span>${FLECHA}</button></li>`;
};

const inicio = (codigo: string) => `
  ${cabecera('¿En qué se gasta el dinero de todos?', 'El presupuesto es el dinero que el Estado puede gastar en un año. Sale sobre todo de los impuestos y de préstamos.')}
  <div class="mt-3 grid grid-cols-[minmax(0,1fr)] items-stretch gap-3 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
  <section class="tarjeta p-5">
    <h3 class="text-base text-tinta-2">Presupuesto de Colombia en ${ANIO}</h3>
    <p class="mt-1 text-4xl leading-tight font-semibold tracking-tight text-tinta">${dinero(total)}</p>
    <p class="mt-2 max-w-prose text-base">Un billón es un millón de millones. Repartido entre todos, serían unos ${porHabitante(total, poblacion)} por persona al año.</p>
    <h3 class="mt-5 text-lg font-semibold">De cada $100, se van…</h3>
    <ul class="mt-4 grid grid-cols-[repeat(2,minmax(0,1fr))] gap-5 sm:grid-cols-3">
      ${sectores.map((s) => `<li class="flex min-w-0 flex-col"><span class="text-2xl font-semibold text-tinta tabular-nums">$${s.partes[3]}</span><span class="mb-2 text-base">${s.nombre}</span><span class="mt-auto">${barra(s.partes[3])}</span></li>`).join('')}
    </ul>
  </section>
  <div class="grid min-w-0 grid-cols-[minmax(0,1fr)] content-start gap-3">
    <section class="tarjeta p-5"><h3 class="text-lg font-semibold">¿Cuánto llega a tu departamento?</h3>
      <p class="mt-2 max-w-prose text-base">De los ${dinero(total)}, unos ${dinero(repartido)} van directo a los departamentos. El resto paga cosas de todo el país, como la deuda, las pensiones o el Ejército.</p>
      <label for="presupuesto-depto" class="mt-4 mb-1.5 block text-base font-medium text-tinta">Departamento</label>
      <div class="max-w-md"><select id="presupuesto-depto" class="${CAMPO}"><option value="">Elige uno</option>
        ${reparto.map((d) => `<option value="${d.codigo}"${d.codigo === codigo ? ' selected' : ''}>${d.nombre}</option>`).join('')}</select></div>
      <p data-aviso class="sr-only" aria-live="polite"></p>
      <div data-resultado class="mt-4 border-t border-linea pt-4">${pantallaDepto(codigo)}</div></section>
    <section class="tarjeta p-5"><h3 class="text-lg font-semibold">¿A quién le compra el Estado?</h3>
      <p class="mt-1 text-base">Mucho de este dinero se gasta con contratos. Puedes ver quién los ganó y por cuánto.</p>
      <button type="button" data-contratos class="boton mt-4 min-h-11">Ver los contratos</button></section>
  </div></div>

  <h3 class="mt-8 text-lg font-semibold">Cuánto hay y cuánto se ha gastado</h3>
  <p class="mt-1 max-w-prose text-base"><strong class="font-semibold text-tinta">Aprobado</strong> es lo que el Congreso autorizó gastar. <strong class="font-semibold text-tinta">Ya gastado</strong> es lo que de verdad se ha pagado hasta ${CORTE}: ${dinero(gastado)} en total, el ${parte(gastado, total)} %.</p>
  <p class="mt-1 text-base">Toca un sector para ver más.</p>
  <ul class="mt-3 grid grid-cols-[repeat(auto-fill,minmax(min(100%,22rem),1fr))] gap-3">${sectores.map(filaSector).join('')}</ul>`;

function pantallaDepto(codigo: string) {
  const d = reparto.find((x) => x.codigo === codigo);
  if (!d) return '<p class="text-base">Elige un departamento para ver cuánto recibe.</p>';
  const p = parte(d.gastado, d.recibe);
  const dato = (nombre: string, valor: string, nota: string) => `<div class="min-w-0"><dt class="text-base">${nombre}</dt><dd class="mt-1"><span class="block text-2xl leading-tight font-semibold text-tinta">${valor}</span><span class="mt-1 block text-tinta-3">${nota}</span></dd></div>`;
  return `<section><div class="flex flex-wrap items-center gap-x-5 gap-y-3">${simbolos(codigo, d.nombre)}<h3 tabindex="-1" class="min-w-0 text-lg font-semibold outline-none">${d.nombre} en ${ANIO}</h3></div>
    <dl class="mt-4 grid grid-cols-[minmax(0,1fr)] gap-5 sm:grid-cols-[repeat(3,minmax(0,1fr))]">
      ${dato('Recibe', dinero(d.recibe), 'En todo el año')}
      ${dato('Por habitante', porHabitante(d.recibe, d.poblacion), `Son ${numero(d.poblacion)} personas. En el país, el promedio es ${PROMEDIO}`)}
      ${dato('Ya gastado', dinero(d.gastado), `El ${p} % hasta ${CORTE}`)}
    </dl><div class="mt-4">${barra(p)}</div>
    <p class="mt-4 text-base">En este ejemplo, los lugares con poca gente o con más pobreza reciben más por habitante.</p>
    <div class="mt-4 flex flex-wrap gap-2">${municipios.filter((m) => m.codigoDepto === codigo).map((m) => `<button type="button" data-contratos="${m.id}" class="boton min-h-11">Contratos en ${m.nombre}</button>`).join('')}</div></section>`;
}

function pantallaSector(s: Sector) {
  const a = actual(s);
  const bloque = (titulo: string, contenido: string) => `<section class="tarjeta p-5"><h3 class="text-lg font-semibold">${titulo}</h3>${contenido}</section>`;
  return `
    <nav aria-label="Volver" class="mb-3"><button type="button" data-inicio class="boton min-h-11">${ATRAS}Volver a los sectores</button></nav>
    <div>${cabecera(s.nombre, s.resumen)}</div>
    <p class="mt-2 max-w-prose text-base">En ${ANIO} se aprobaron <strong class="font-semibold text-tinta">${dinero(a.aprobado)}</strong>: $${s.partes[3]} de cada $100 del país. Hasta ${CORTE} se han gastado <strong class="font-semibold text-tinta">${dinero(a.gastado)}</strong>.</p>
    <div class="mt-4 grid grid-cols-[minmax(0,1fr)] items-start gap-3 md:grid-cols-[repeat(2,minmax(0,1fr))] xl:grid-cols-[repeat(3,minmax(0,1fr))]">
      ${bloque('¿En qué se usa?', `<p class="mt-1 text-base">De cada $100 de este sector:</p><ul class="mt-4 grid gap-4">${s.usos.map(([n, v]) => `<li><p class="mb-1.5 flex justify-between gap-4 text-base"><span>${n}</span><strong class="font-semibold text-tinta tabular-nums">$${v}</strong></p>${barra(v)}</li>`).join('')}</ul>`)}
      ${bloque('Aprobado y gastado, año por año', `<ol class="mt-4 grid gap-5">${historia(s).reverse().map((h) => {
        const p = parte(h.gastado, h.aprobado);
        return `<li><p class="flex flex-wrap justify-between gap-x-4 text-base"><strong class="font-semibold text-tinta tabular-nums">${h.anio}</strong><span>${h.anio === ANIO ? `Va en el ${p} %` : `Se gastó el ${p} %`}</span></p>
          <p class="mb-1.5 text-base tabular-nums">Aprobado: ${dinero(h.aprobado)}<br>${h.anio === ANIO ? 'Ya gastado' : 'Gastado'}: ${dinero(h.gastado)}</p>${barra(p)}</li>`;
      }).join('')}</ol>`)}
      ${bloque(`¿Qué ${s.verbo}? Unos ejemplos`, `<ul class="mt-2 divide-y divide-linea">${s.compras.map(([que, v]) => `<li class="py-3 last:pb-0"><p class="text-base text-tinta">${que}</p><p class="text-base text-tinta-2 tabular-nums">${dinero(v)}</p></li>`).join('')}</ul>
        <button type="button" data-contratos class="boton mt-5 min-h-11">Ver los contratos</button>`)}
    </div>`;
}

export function crear(ir: Ir): Seccion {
  const el = document.createElement('section');
  el.className = 'entra scroll-mt-16';
  let depto = '';
  function ver(s?: Sector) {
    el.innerHTML = s ? pantallaSector(s) : inicio(depto);
    ruta('presupuesto', s ? [{ texto: s.nombre, abrir: () => mostrar(s, -1) }] : []);
  }
  function mostrar(s: Sector | undefined, sentido: 1 | -1) {
    ver(s);
    el.querySelector<HTMLElement>('h2')!.focus({ preventScroll: true });
    if (el.getBoundingClientRect().top < 0) el.scrollIntoView();
    for (const x of el.children) llega(x, sentido);
  }
  ver();
  el.addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLElement>('button');
    if (!b) return;
    const { sector, contratos } = b.dataset;
    if (contratos !== undefined) ir({ vista: 'contratos', ...(contratos && { foco: contratos }) });
    else if (sector) mostrar(sectores.find((s) => s.id === sector), 1);
    else mostrar(undefined, -1);
  });
  el.addEventListener('change', (e) => {
    depto = (e.target as HTMLSelectElement).value;
    const caja = el.querySelector<HTMLElement>('[data-resultado]')!;
    caja.innerHTML = pantallaDepto(depto);
    const d = reparto.find((x) => x.codigo === depto);
    el.querySelector('[data-aviso]')!.textContent = d ? `${d.nombre} recibe ${dinero(d.recibe)}.` : '';
    llega(caja.firstElementChild!, 1);
  });
  return {
    el,
    inicio: () => mostrar(undefined, -1),
    abrir(foco) {
      const s = sectores.find((x) => x.id === foco);
      if (s) return mostrar(s, 1);
      const hay = reparto.some((d) => d.codigo === foco);
      if (hay) depto = foco;
      mostrar(undefined, 1);
      if (!hay) return;
      const titulo = el.querySelector<HTMLElement>('[data-resultado] h3')!;
      titulo.focus({ preventScroll: true });
      titulo.scrollIntoView({ block: 'center' });
    },
  };
}

const ALIAS: Record<string, string> = { '11': 'bogota', '76': 'valle', '88': 'san andres' };
// Los nombres largos primero: «Norte de Santander» antes que «Santander».
const porNombre = [...reparto].sort((a, b) => b.nombre.length - a.nombre.length);
const buscarDepto = (q: string): Reparto | undefined => porNombre.find((d) => dice(q, d.nombre, ALIAS[d.codigo] ?? d.nombre));
const sugerencias = ['¿Cuánto se gasta en salud?', '¿Cuánto recibe Antioquia?', '¿En qué se gasta el presupuesto?'];

export const chat: EnChat = {
  donde: (foco) => sectores.filter((s) => s.id === foco).map((s) => s.nombre),
  palabras: ['en que se gasta', 'en que gasta', 'en que se va', 'cuanto se gasta', 'cuanto se ha gastado', 'cuanto han gastado', 'cuanto gasta', 'cuanto recibe', 'gasto publico', 'presupuesto de', 'presupuesto para', 'presupuesto en', 'presupuesto tiene', 'de cada 100', 'mis impuestos'],
  responder(q) {
    // Eso lo contestan otras secciones.
    if (dice(q, 'regalias', 'contrato', 'contratos', 'campana', 'campanas', 'partido', 'partidos', 'candidato', 'candidata', 'candidatos')) return null;
    const d = buscarDepto(q);
    const s = sectores.find((x) => dice(q, ...x.palabras));
    if (d) {
      return {
        texto: [`${d.nombre} recibe ${dinero(d.recibe)} del presupuesto de ${ANIO}.`, ...(s ? ['Melipo no tiene separado cuánto va a cada sector dentro de un departamento.'] : [])],
        filas: [['Por habitante', porHabitante(d.recibe, d.poblacion)], ['Ya gastado', `${dinero(d.gastado)} (${parte(d.gastado, d.recibe)} %)`]],
        enlaces: [{ texto: `Ver ${d.nombre} en el presupuesto`, ir: { vista: 'presupuesto', foco: d.codigo } }],
        sugerencias: [sugerencias[2]!], ejemplo: true,
      };
    }
    if (municipios.some((m) => q.includes(limpiar(m.nombre)))) return null;
    if (s) {
      const a = actual(s);
      return {
        texto: [`${s.nombre}: $${s.partes[3]} de cada $100 del presupuesto de ${ANIO}.`],
        filas: [['Aprobado', dinero(a.aprobado)], ['Ya gastado', `${dinero(a.gastado)} (${parte(a.gastado, a.aprobado)} %)`]],
        enlaces: [{ texto: `Ver en qué se usa`, ir: { vista: 'presupuesto', foco: s.id } }],
        sugerencias: [sugerencias[2]!, sugerencias[1]!], ejemplo: true,
      };
    }
    return {
      texto: [`El presupuesto de ${ANIO} es de ${dinero(total)}. De cada $100, se van:`],
      filas: sectores.map((x) => [x.nombre, `$${x.partes[3]}`]),
      enlaces: [{ texto: 'Ver el presupuesto', ir: { vista: 'presupuesto' } }],
      sugerencias: sugerencias.slice(0, 2), ejemplo: true,
    };
  },
};
