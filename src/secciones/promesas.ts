import { llega } from '../movimiento';
import { dibujarRetrato, personas } from '../personas';
import { cargos } from '../poder.datos';
import { ruta } from '../ruta';
import { ATRAS, barra, cabecera, dice, FLECHA, numero, type EnChat, type Ir, type Seccion } from './base';
import { avance, CARGOS, esperado, estado, mesesEnCargo, promesas, type CargoId, type Estado, type Promesa } from './promesas.datos';

const ESTADOS: Record<Estado, { uno: string; varios: string; tono: string; regla: string }> = {
  cumplida: { uno: 'Cumplida', varios: 'Cumplidas', tono: 'bg-escala-5', regla: 'Llegó a la meta o la pasó.' },
  camino: { uno: 'En camino', varios: 'En camino', tono: 'bg-escala-3', regla: 'Lleva al menos 8 de cada 10 partes de lo que debería llevar por el tiempo que ha pasado.' },
  atrasada: { uno: 'Atrasada', varios: 'Atrasadas', tono: 'bg-escala-1', regla: 'Avanza menos que eso, pero todavía tiene tiempo.' },
  incumplida: { uno: 'No cumplida', varios: 'No cumplidas', tono: 'sin-dato', regla: 'Se acabó el plazo y no llegó a la meta.' },
  'sin-empezar': { uno: 'Sin empezar', varios: 'Sin empezar', tono: 'border border-tinta-3', regla: 'El número sigue igual que antes y todavía tiene tiempo.' },
};
const ORDEN = Object.keys(ESTADOS) as Estado[];
const quien = (c: CargoId) => cargos.find((x) => x.id === c)!;
const contar = (c: CargoId) => ORDEN.map((e) => ({ e, n: promesas.filter((p) => p.cargo === c && estado(p) === e).length })).filter((x) => x.n);
const nombre = (e: Estado, n: number) => (n === 1 ? ESTADOS[e].uno : ESTADOS[e].varios);
const enPalabras = (c: CargoId) => contar(c).map(({ e, n }) => `${n} ${nombre(e, n).toLowerCase()}`).join(', ');
const muestra = (e: Estado) => `<span class="muestra ${ESTADOS[e].tono}" aria-hidden="true"></span>`;
const retrato = (c: CargoId, clase: string) => `<span class="retrato overflow-hidden ${clase}">${dibujarRetrato(personas[c]!.aspecto)}</span>`;
const valor = (p: Promesa, v: number) => numero(v) + (p.unidad === '%' ? ' %' : '');
const cien = (v: number) => `${Math.round(v * 100)} %`;
const fecha = (iso: string) => new Date(iso).toLocaleDateString('es-CO', { month: 'long', year: 'numeric', timeZone: 'UTC' });
function tiempo(c: CargoId) {
  const m = mesesEnCargo(c), a = Math.floor(m / 12), r = m % 12;
  return [a && `${a} ${a === 1 ? 'año' : 'años'}`, r && `${r} ${r === 1 ? 'mes' : 'meses'}`].filter(Boolean).join(' y ') || 'menos de un mes';
}

/** Una parte por promesa. La leyenda, con las cifras, va siempre debajo. */
const resumen = (c: CargoId) => `
  <span class="flex h-3 gap-1" aria-hidden="true">${contar(c).map(({ e, n }) => `<span class="rounded-[3px] ${ESTADOS[e].tono}" style="flex:${n}"></span>`).join('')}</span>
  <span class="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-base text-tinta-2">${contar(c).map(({ e, n }) => `<span class="inline-flex items-center gap-2">${muestra(e)}${n} ${nombre(e, n).toLowerCase()}</span>`).join('')}</span>`;

const reglas = `<section class="tarjeta mt-3 p-5"><h3 class="text-lg font-semibold">¿Cómo decidimos si va bien?</h3>
  <p class="mt-1 max-w-[110ch] text-base">Melipo no opina. Hace la misma cuenta para todas las personas: mira cuánto ha avanzado y cuánto tiempo ha pasado. A quien lleva poco tiempo se le espera poco avance.</p>
  <dl class="mt-4 grid grid-cols-[repeat(auto-fit,minmax(min(100%,14rem),1fr))] gap-x-6 gap-y-4">${ORDEN.map((e) => `<div><dt class="flex items-center gap-2 text-base font-semibold text-tinta">${muestra(e)}${ESTADOS[e].uno}</dt><dd class="text-base">${ESTADOS[e].regla}</dd></div>`).join('')}</dl></section>`;

const inicio = () => `
  ${cabecera('¿Cumplen lo que prometen?', 'Comparamos lo que prometió cada persona con lo que ha hecho. Toca una para ver sus promesas.')}
  <ul class="mt-4 grid grid-cols-[minmax(0,1fr)] gap-3 xl:grid-cols-3">${CARGOS.map((id) => { const c = quien(id); return `<li class="grid min-w-0"><button type="button" data-cargo="${id}" class="ficha flex min-w-0 flex-col p-5 text-left">
    <span class="flex items-center gap-4">${retrato(id, 'size-18')}<span class="min-w-0 flex-1"><span class="block text-lg leading-tight font-semibold text-tinta">${c.persona}</span>
      <span class="block text-base text-tinta-2">${c.cargo}</span><span class="block text-tinta-3">Lleva ${tiempo(id)} en el cargo</span></span>${FLECHA}</span>
    <span class="mt-auto block pt-5">${resumen(id)}</span></button></li>`; }).join('')}</ul>
  ${reglas}`;

function tarjeta(p: Promesa) {
  const e = estado(p), a = avance(p);
  const dato = (t: string, v: number) => `<div class="min-w-0"><dt class="text-tinta-3">${t}</dt><dd class="text-xl leading-tight font-semibold text-tinta tabular-nums">${valor(p, v)}</dd></div>`;
  const cuenta = e === 'cumplida' ? 'Llegó a la meta.'
    : e === 'incumplida' ? `El plazo terminó en ${fecha(p.plazo)} y llegó al ${cien(a)} del camino.`
      : `Lleva el ${cien(a)} del camino. Por el tiempo que ha pasado, debería llevar cerca del ${cien(esperado(p))}.`;
  return `<li class="tarjeta flex min-w-0 flex-col p-5">
    <p class="flex flex-wrap items-center justify-between gap-2"><span class="text-tinta-3">${p.tema}</span><span class="estado inline-flex items-center gap-2">${muestra(e)}${ESTADOS[e].uno}</span></p>
    <h3 class="mt-2 text-lg leading-snug font-semibold">${p.que}</h3>
    <dl class="mt-4 grid grid-cols-3 gap-3">${dato('Antes', p.antes)}${dato('Hoy', p.hoy)}${dato('Meta', p.meta)}</dl>
    <p class="mt-1 mb-3 text-tinta-3">${p.unidad === '%' ? 'De cada 100' : `Se cuentan ${p.unidad}`} · Plazo: ${fecha(p.plazo)}</p>
    ${barra(a * 100)}<p class="mt-3 text-base">${cuenta}</p></li>`;
}

const pantalla = (id: CargoId) => {
  const c = quien(id), total = promesas.filter((p) => p.cargo === id).length;
  const boton = (f: string, texto: string) => `<button type="button" data-filtro="${f}" aria-pressed="false" class="boton min-h-11">${texto}</button>`;
  return `
    <nav aria-label="Volver" class="mb-4"><button type="button" data-volver class="boton min-h-11">${ATRAS}Volver a todas las personas</button></nav>
    <div class="grid grid-cols-[minmax(0,1fr)] gap-3 xl:grid-cols-3">
      <header class="tarjeta flex items-center gap-4 p-5">${retrato(id, 'size-18')}<div class="min-w-0 flex-1"><h2 tabindex="-1" class="text-lg leading-tight font-semibold outline-none">${c.persona}</h2>
        <p class="mt-1 text-base text-tinta-2">${c.cargo} desde ${personas[id]!.desde}. Lleva ${tiempo(id)} en el cargo.</p><p class="mt-2"><span class="etiqueta">Datos de ejemplo</span></p></div></header>
      <div class="tarjeta p-5"><p class="mb-4 text-base font-semibold text-tinta">Hizo ${total} promesas</p>${resumen(id)}</div>
      <button type="button" data-perfil="${id}" class="ficha flex items-center gap-3 p-5 text-left"><span class="min-w-0 flex-1"><span class="block text-lg leading-tight font-semibold text-tinta">Ver el perfil de ${c.persona}</span><span class="mt-1 block text-base text-tinta-2">Su trabajo, su historia y sus estudios.</span></span>${FLECHA}</button>
    </div>
    <div class="mt-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-2"><div role="group" aria-label="Ver promesas por estado" class="flex flex-wrap gap-2">${boton('', `Todas (${total})`)}${contar(id).map(({ e, n }) => boton(e, `${nombre(e, n)} (${n})`)).join('')}</div>
      <p data-cuantas aria-live="polite" class="text-base text-tinta-2"></p></div>
    <ul data-lista class="mt-3 grid grid-cols-[repeat(auto-fill,minmax(min(100%,26rem),1fr))] gap-3"></ul>
    ${reglas}`;
};

export function crear(ir: Ir): Seccion {
  const el = document.createElement('section');
  el.className = 'entra';
  let cargo: CargoId | null = null;

  function filtrar(f: string) {
    const lista = promesas.filter((p) => p.cargo === cargo && (!f || estado(p) === f));
    for (const b of el.querySelectorAll<HTMLElement>('[data-filtro]')) b.setAttribute('aria-pressed', String(b.dataset.filtro === f));
    el.querySelector('[data-cuantas]')!.textContent = `Ves ${lista.length} ${lista.length === 1 ? 'promesa' : 'promesas'}.`;
    // Los botones solo ofrecen estados que existen, así que nunca queda vacía.
    el.querySelector('[data-lista]')!.innerHTML = lista.map(tarjeta).join('');
  }
  function pintar(c: CargoId | null) {
    cargo = c;
    el.innerHTML = c ? pantalla(c) : inicio();
    if (c) filtrar('');
    ruta('promesas', c ? [{ texto: quien(c).persona, abrir: () => mostrar(c, -1) }] : []);
  }
  function mostrar(c: CargoId | null, desde: 1 | -1) {
    pintar(c);
    el.querySelector<HTMLElement>('h2')!.focus({ preventScroll: true });
    if (el.getBoundingClientRect().top < 0) el.scrollIntoView();
    for (const x of el.children) llega(x, desde);
  }
  el.addEventListener('click', (e) => {
    const d = (e.target as Element).closest<HTMLElement>('button')?.dataset;
    if (!d) return;
    if (d.cargo) mostrar(d.cargo as CargoId, 1);
    else if (d.perfil) ir({ cargo: d.perfil });
    else if ('volver' in d) mostrar(null, -1);
    else if (d.filtro !== undefined) filtrar(d.filtro);
  });
  pintar(null);
  return { el, inicio: () => mostrar(null, -1), abrir: (foco) => mostrar(CARGOS.find((c) => c === foco) ?? null, 1) };
}

const DE_CARGO: Record<CargoId, string[]> = {
  presidencia: ['presidenta', 'presidente', 'presidencia'],
  gobernaciones: ['gobernador', 'gobernadora', 'gobernadores', 'gobernacion', 'gobernaciones'],
  alcaldias: ['alcaldesa', 'alcalde', 'alcaldes', 'alcaldia', 'alcaldias'],
};
const DE_ESTADO: Record<Estado, string[]> = {
  incumplida: ['no cumplida', 'no cumplidas', 'no cumplio', 'no cumplieron', 'no ha cumplido', 'no han cumplido', 'incumplida', 'incumplidas', 'incumplio'],
  'sin-empezar': ['sin empezar', 'no ha empezado', 'no han empezado'],
  atrasada: ['atrasada', 'atrasadas', 'atraso'],
  camino: ['en camino'],
  cumplida: ['cumplida', 'cumplidas', 'cumplio', 'cumplieron', 'ha cumplido', 'han cumplido'],
};
const S_REGLA = '¿Cómo se calcula si una promesa va bien?', S_ATRASADAS = '¿Qué promesas están atrasadas?';
export const chat: EnChat = {
  donde: (foco) => CARGOS.filter((c) => c === foco).map((c) => quien(c).persona),
  palabras: ['promesa', 'promesas', 'prometio', 'prometieron', 'prometido', 'prometen', 'cumplio', 'cumplieron', 'cumplido', 'cumplen', 'incumplio', 'incumplieron'],
  responder(q) {
    if (!dice(q, ...chat.palabras)) return null;
    const ver = { texto: 'Ver las promesas', ir: { vista: 'promesas' } };
    if (dice(q, 'como se calcula', 'como calculan', 'como saben', 'como deciden', 'regla', 'reglas', 'va bien'))
      return { texto: ['Se hace la misma cuenta para todas las personas:', ...ORDEN.map((e) => `• ${ESTADOS[e].uno}: ${ESTADOS[e].regla}`)], enlaces: [ver], sugerencias: [S_ATRASADAS], ejemplo: true };
    const cargo = CARGOS.find((c) => dice(q, ...DE_CARGO[c], quien(c).persona, quien(c).persona.split(' ').slice(0, 2).join(' ')));
    const e = ORDEN.toSorted((a, b) => Number(b === 'incumplida') - Number(a === 'incumplida')).find((x) => dice(q, ...DE_ESTADO[x]));
    const enlaces = cargo ? [{ texto: `Ver las promesas de ${quien(cargo).persona}`, ir: { vista: 'promesas', foco: cargo } }] : [ver];
    if (e) {
      const lista = promesas.filter((p) => estado(p) === e && (!cargo || p.cargo === cargo));
      return {
        texto: [lista.length ? `${cargo ? `${quien(cargo).persona} tiene` : 'Hay'} ${lista.length} ${lista.length === 1 ? 'promesa' : 'promesas'} en «${ESTADOS[e].uno.toLowerCase()}». ${ESTADOS[e].regla}` : `No hay promesas en «${ESTADOS[e].uno.toLowerCase()}»${cargo ? ` de ${quien(cargo).persona}` : ''}.`],
        filas: lista.map((p) => [cargo ? p.que : `${quien(p.cargo).cargo}: ${p.que}`, `${valor(p, p.hoy)} de ${valor(p, p.meta)}`]),
        enlaces, sugerencias: [S_REGLA], ejemplo: true,
      };
    }
    if (cargo) return {
      texto: [`${quien(cargo).persona} (${quien(cargo).cargo}) lleva ${tiempo(cargo)} en el cargo. Sus promesas: ${enPalabras(cargo)}.`],
      filas: promesas.filter((p) => p.cargo === cargo).map((p) => [p.que, ESTADOS[estado(p)].uno]),
      enlaces, sugerencias: [S_REGLA, S_ATRASADAS], ejemplo: true,
    };
    return { texto: ['Así van las promesas de cada persona:'], filas: CARGOS.map((c) => [`${quien(c).persona}, ${quien(c).cargo}`, enPalabras(c)]), enlaces, sugerencias: ['¿Qué prometió la alcaldesa?', S_REGLA], ejemplo: true };
  },
};
