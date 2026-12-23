import { limpiar } from '../asistente';
import { llega } from '../movimiento';
import { ruta } from '../ruta';
import { cabecera, CAMPO, dice, type EnChat, type Ir, type Seccion } from './base';
import { panelCreditos } from './creditos';
import { ACTUALIZADO, fuentes, type Fuente } from './fuentes.datos';

type Filtro = 'todo' | Fuente['tipo'];
const FILTROS: [Filtro, string][] = [['todo', 'Todo'], ['oficial', 'Oficial'], ['ejemplo', 'De ejemplo']];

const SIGNIFICA: Record<Fuente['tipo'], { titulo: string; texto: string }> = {
  oficial: { titulo: 'Oficial', texto: 'Lo publica una entidad del Estado. Puedes abrir la página original y comprobarlo.' },
  ejemplo: { titulo: 'De ejemplo', texto: 'Lo inventamos para mostrar cómo se verá Melipo. No lo uses para decidir ni para señalar a nadie.' },
};
// Lo oficial va relleno y lo inventado con borde punteado, siempre con su texto.
const sello = (tipo: Fuente['tipo']) => `<span class="estado" data-estado="${tipo === 'oficial' ? 'condena' : 'abierto'}">${SIGNIFICA[tipo].titulo}</span>`;

const dato = (nombre: string, valor: string) => `<div class="min-w-0"><dt class="text-tinta-3">${nombre}</dt><dd class="text-base wrap-anywhere text-tinta">${valor}</dd></div>`;
const tarjeta = (f: Fuente) => `<li class="tarjeta flex min-w-0 flex-col p-5">
  <div>${sello(f.tipo)}</div>
  <h4 class="mt-3 text-lg leading-snug font-semibold text-tinta">${f.nombre}</h4>
  <p class="mt-1 text-base">${f.que}</p>
  <dl class="mt-4 grid gap-3">
    ${dato(f.tipo === 'oficial' ? 'Quién lo publica' : 'El dato real saldría de', f.entidad)}
    ${f.anio ? dato('De qué año es', f.anio) : ''}${f.actualizado ? dato('Cuándo se actualizó en Melipo', f.actualizado) : ''}
  </dl>
  ${f.detalle ? `<details class="mt-3"><summary class="flex min-h-11 items-center text-base font-medium text-tinta underline underline-offset-4">Ver cifra por cifra</summary><ul class="divide-y divide-linea">${f.detalle.map(([n, e]) => `<li class="flex flex-wrap justify-between gap-x-4 py-2 text-base"><span>${n}</span><span class="text-tinta-3">${e}</span></li>`).join('')}</ul></details>` : ''}
  <div class="mt-auto flex flex-wrap gap-2 pt-5">
    ${f.url ? `<a class="boton min-h-11" href="${f.url}" target="_blank" rel="noreferrer">Abrir la fuente<span class="sr-only"> de ${f.nombre} (otra pestaña)</span></a>` : ''}
    <button type="button" data-ir="${fuentes.indexOf(f)}" class="boton min-h-11">Ver en Melipo<span class="sr-only">: ${f.nombre}</span></button>
  </div></li>`;

const grupo = (tipo: Fuente['tipo'], lista: Fuente[]) => lista.length ? `<section class="mt-6"><h3 class="text-lg font-semibold">${tipo === 'oficial' ? 'Datos oficiales' : 'Datos de ejemplo'}</h3>
  ${tipo === 'oficial' ? '<p class="mt-1 max-w-[110ch] text-base">Con los nueve temas, Melipo calcula el puntaje de cada departamento. Ese puntaje es una cuenta nuestra, no un dato oficial.</p>' : ''}
  <ul class="mt-3 grid grid-cols-[repeat(auto-fill,minmax(min(100%,21rem),1fr))] gap-3">${lista.map(tarjeta).join('')}</ul></section>` : '';

const filtrar = (filtro: Filtro, texto: string) => {
  const palabras = limpiar(texto).trim().split(' ');
  return fuentes.filter((f) => {
    const todo = limpiar([f.nombre, f.que, f.entidad, f.anio ?? '', ...(f.detalle ?? []).flat()].join(' '));
    return (filtro === 'todo' || f.tipo === filtro) && palabras.every((p) => todo.includes(p));
  });
};

export function crear(ir: Ir): Seccion {
  const el = document.createElement('section');
  el.className = 'entra';
  let filtro: Filtro = 'todo';
  el.innerHTML = `${cabecera('¿De dónde salen los datos?', 'En Melipo hay datos oficiales y datos inventados de ejemplo. Aquí puedes ver cuál es cuál.', false)}
    <div class="mt-4 grid grid-cols-[minmax(0,1fr)] gap-3 md:grid-cols-[repeat(2,minmax(0,1fr))]">
      ${(['oficial', 'ejemplo'] as const).map((t) => `<section class="tarjeta flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3"><h3>${sello(t)}</h3><p class="min-w-0 flex-1 basis-60 text-base">${SIGNIFICA[t].texto}</p></section>`).join('')}
    </div>
    <div class="mt-4 flex flex-wrap items-end gap-x-4 gap-y-3">
      <div class="min-w-0 flex-1 basis-64 sm:max-w-md"><label for="fuentes-buscar" class="mb-1.5 block text-base font-medium text-tinta">Buscar un dato</label>
        <input id="fuentes-buscar" type="search" autocomplete="off" placeholder="Por ejemplo: agua" class="${CAMPO}" /></div>
      <div class="flex flex-wrap gap-2" role="group" aria-label="Qué datos ver">${FILTROS.map(([id, n]) => `<button type="button" data-filtro="${id}" class="boton min-h-11 text-base">${n}</button>`).join('')}</div>
      <p data-cuantos class="flex min-h-11 items-center text-base sm:ml-auto" aria-live="polite"></p>
    </div>
    <div data-lista></div>`;
  el.append(panelCreditos());
  const campo = el.querySelector('input')!;
  const lista = el.querySelector<HTMLElement>('[data-lista]')!;
  function pintar() {
    for (const b of el.querySelectorAll<HTMLElement>('[data-filtro]')) b.setAttribute('aria-pressed', String(b.dataset.filtro === filtro));
    const r = filtrar(filtro, campo.value);
    el.querySelector('[data-cuantos]')!.textContent = r.length === 1 ? 'Hay 1 resultado' : `Hay ${r.length} resultados`;
    lista.innerHTML = r.length
      ? grupo('oficial', r.filter((f) => f.tipo === 'oficial')) + grupo('ejemplo', r.filter((f) => f.tipo === 'ejemplo'))
      : '<div class="tarjeta mt-4 p-5"><p class="text-base">No encontramos ese dato. Prueba con otra palabra.</p><button type="button" data-todo class="boton mt-4 min-h-11">Ver todos los datos</button></div>';
  }
  function elegir(f: Filtro) {
    filtro = f;
    pintar();
    llega(lista, 1);
  }
  campo.addEventListener('input', pintar);
  el.addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLElement>('button');
    if (!b) return;
    if (b.dataset.filtro) elegir(b.dataset.filtro as Filtro);
    else if (b.dataset.ir) ir(fuentes[Number(b.dataset.ir)]!.ir!);
    else {
      campo.value = '';
      elegir('todo');
      // El botón que se tocó ya no existe.
      campo.focus();
    }
  });
  function abrir(foco: string) {
    campo.value = '';
    elegir(foco === 'oficial' || foco === 'ejemplo' ? foco : 'todo');
    el.querySelector<HTMLElement>('h2')!.focus({ preventScroll: true });
  }
  pintar();
  // Solo hay una pantalla: los filtros no cuentan como nivel.
  ruta('fuentes', []);
  return { el, abrir, inicio: () => abrir('todo') };
}

const nombres = (tipo: Fuente['tipo']) => fuentes.filter((f) => f.tipo === tipo).map((f) => `• ${f.nombre}.`);
const enlace = (texto: string, foco?: Filtro) => [{ texto, ir: { vista: 'fuentes', ...(foco && { foco }) } }];

export const chat: EnChat = {
  palabras: ['que es real', 'es real', 'son reales', 'datos reales', 'inventado', 'inventados', 'inventada', 'inventadas', 'datos de ejemplo', 'es oficial', 'son oficiales', 'datos oficiales', 'cuando se actualizo', 'cuando se actualizaron', 'cuando se actualizan', 'actualizado', 'actualizados'],
  responder(q) {
    if (dice(q, 'actualizo', 'actualizaron', 'actualizan', 'actualizado', 'actualizados'))
      return { texto: [`Los datos oficiales se descargaron el ${ACTUALIZADO}.`, 'Cada dato puede ser de un año distinto, porque cada entidad publica a su ritmo.'], enlaces: enlace('Ver el año de cada dato', 'oficial'), sugerencias: ['¿Qué datos son inventados?'] };
    if (dice(q, 'inventado', 'inventados', 'inventada', 'inventadas', 'datos de ejemplo'))
      return { texto: ['Esto es inventado, para mostrar cómo se verá Melipo:', ...nombres('ejemplo')], enlaces: enlace('Ver los datos de ejemplo', 'ejemplo'), sugerencias: ['¿Qué datos son oficiales?'] };
    if (dice(q, 'es oficial', 'son oficiales', 'datos oficiales'))
      return { texto: ['Esto sale de fuentes oficiales:', ...nombres('oficial')], enlaces: enlace('Ver los datos oficiales', 'oficial'), sugerencias: ['¿Qué datos son inventados?', '¿Cuándo se actualizaron?'] };
    return {
      texto: ['Los datos de los departamentos en el mapa son reales y oficiales.', 'Las personas y casi todo lo demás son inventados, como ejemplo. Lo que es de ejemplo lleva un aviso.'],
      enlaces: enlace('Ver qué es real y qué no'), sugerencias: ['¿Qué datos son oficiales?', '¿Qué datos son inventados?'],
    };
  },
};
