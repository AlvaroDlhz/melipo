import './estilos.css';
import crudo from './datos/colombia.json';
import { crearMapa } from './mapa';
import { general, normalizar, puestos, type Pesos } from './puntaje';
import type { Datos, Tema, TemaId } from './tipos';

const { temas, departamentos, generado } = crudo as Datos;
type Vista = 'general' | TemaId;

const porCodigo = new Map(departamentos.map((d) => [d.codigo, d]));
const porTema = new Map(temas.map((t) => [t.id, normalizar(t, departamentos)]));
const pesos = Object.fromEntries(temas.map((t) => [t.id, 2])) as Pesos;
const IMPORTANCIA = ['No cuenta', 'Poca', 'Normal', 'Mucha'];
const COLORES = [1, 2, 3, 4, 5].map((n) => `var(--color-miel-${n})`);

let vista: Vista = 'general';
let elegido: string | null = null;

const color = (p: number | null) => (p === null ? 'var(--color-nulo)' : COLORES[Math.min(4, Math.floor(p / 20))]!);
const numero = (v: number, d: number) => v.toLocaleString('es-CO', { minimumFractionDigits: d, maximumFractionDigits: d });
const valor = (t: Tema, v: number | null) => {
  if (v === null) return 'Sin dato';
  return t.id === 'economia' ? `$${numero(v, 1)} millones` : numero(v, t.decimales) + (t.unidad ? ` ${t.unidad}` : '');
};
const temaActual = () => temas.find((t) => t.id === vista);
const puntajes = () =>
  vista === 'general'
    ? new Map(departamentos.map((d) => [d.codigo, general(d.codigo, temas, porTema, pesos)]))
    : porTema.get(vista)!;

document.querySelector<HTMLDivElement>('#app')!.innerHTML = `
  <div class="mx-auto max-w-7xl px-4 pb-12 sm:px-6">
    <header class="flex flex-wrap items-end justify-between gap-x-8 gap-y-4 py-6">
      <div class="flex items-center gap-3">
        <img src="./icono.svg" alt="" class="size-10" />
        <div>
          <p class="text-2xl leading-tight font-bold">Melipo</p>
          <h1 class="text-tinta-2">Colombia, departamento por departamento</h1>
        </div>
      </div>
      <p class="max-w-md text-sm text-tinta-2">Nueve temas con datos oficiales. El puntaje compara a los departamentos entre sí: 100 es de los mejores del país, no una meta cumplida.</p>
    </header>

    <nav id="vistas" aria-label="Tema del mapa" class="-mx-4 flex gap-2 overflow-x-auto px-4 pb-4 sm:mx-0 sm:flex-wrap sm:px-0"></nav>

    <main class="grid gap-8 lg:grid-cols-[minmax(0,1fr)_26rem]">
      <section>
        <h2 id="titulo" class="text-xl font-semibold"></h2>
        <p id="explicacion" class="mt-1 max-w-prose text-sm text-tinta-2"></p>
        <div id="leyenda" class="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-tinta-2">
          <span class="flex items-center gap-2">Peor <span class="flex overflow-hidden rounded">${COLORES.map((c) => `<span class="h-3 w-8" style="background:${c}"></span>`).join('')}</span> Mejor</span>
          <span class="flex items-center gap-2"><span class="size-3 rounded-sm bg-nulo"></span>Sin dato</span>
        </div>
        <div id="mapa" class="mt-4"></div>
      </section>
      <aside class="space-y-6">
        <details id="prioridades" class="rounded-lg border border-linea bg-hoja">
          <summary class="cursor-pointer px-4 py-3 font-semibold">¿Qué te importa más?</summary>
          <div class="space-y-3 px-4 pb-4">
            <p class="text-sm text-tinta-2">Cambia cuánto pesa cada tema y mira cómo se mueve el puntaje general.</p>
            <div id="pesos" class="space-y-1"></div>
            <button id="restablecer" type="button" class="min-h-11 text-sm font-medium underline underline-offset-4 hover:no-underline">Dar el mismo peso a todo</button>
          </div>
        </details>
        <div id="panel"></div>
      </aside>
    </main>

    <footer class="mt-12 border-t border-linea pt-6 text-sm text-tinta-2">
      <h2 class="font-semibold text-tinta">De dónde salen los datos</h2>
      <ul class="mt-3 grid gap-x-8 gap-y-2 sm:grid-cols-2 lg:grid-cols-3">
        ${temas.map((t) => `<li><a class="underline underline-offset-4 hover:no-underline" href="${t.url}" target="_blank" rel="noreferrer">${t.indicador}</a><br />${t.fuente}, ${t.anio}</li>`).join('')}
      </ul>
      <p class="mt-4">Datos descargados el ${new Date(generado + 'T12:00').toLocaleDateString('es-CO', { dateStyle: 'long' })}. Los años cambian según el tema porque cada entidad publica a su ritmo.</p>
    </footer>
  </div>
  <div id="globo" aria-hidden="true" class="pointer-events-none fixed top-0 left-0 z-10 hidden rounded-md bg-tinta px-3 py-2 text-sm text-hoja shadow-lg"></div>
`;

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const panel = $('panel');
const globo = $('globo');

const mapa = crearMapa(elegir, (codigo, e) => {
  if (!codigo || !e || e.pointerType === 'touch') return globo.classList.add('hidden');
  const d = porCodigo.get(codigo)!;
  const t = temaActual();
  const p = puntajes().get(codigo) ?? null;
  globo.innerHTML = `<strong>${d.nombre}</strong><br />${t ? valor(t, d.valores[t.id]) : p === null ? 'Sin puntaje' : `${Math.round(p)} de 100`}`;
  globo.classList.remove('hidden');
  const x = Math.min(e.clientX + 14, innerWidth - globo.offsetWidth - 8);
  const y = Math.min(e.clientY + 14, innerHeight - globo.offsetHeight - 8);
  globo.style.transform = `translate(${x}px, ${y}px)`;
});
$('mapa').append(mapa.svg);

const vistas: [Vista, string][] = [['general', 'Puntaje general'], ...temas.map((t): [Vista, string] => [t.id, t.nombre])];
for (const [id, nombre] of vistas) {
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = nombre;
  b.dataset.vista = id;
  b.className =
    'min-h-11 shrink-0 rounded-full border border-linea bg-hoja px-4 text-sm font-medium transition-colors hover:border-tinta aria-pressed:border-tinta aria-pressed:bg-tinta aria-pressed:text-hoja';
  b.addEventListener('click', () => { vista = id; pintar(); });
  $('vistas').append(b);
}

for (const t of temas) {
  const fila = document.createElement('label');
  fila.className = 'grid min-h-11 grid-cols-[7.5rem_1fr_4.5rem] items-center gap-3 text-sm';
  fila.innerHTML = `<span>${t.nombre}</span><input type="range" min="0" max="3" step="1" value="2" data-tema="${t.id}" aria-valuetext="Normal" /><output class="text-right text-tinta-2">Normal</output>`;
  const rango = fila.querySelector('input')!;
  rango.addEventListener('input', () => {
    pesos[t.id] = rango.valueAsNumber;
    escribirPeso(rango);
    vista = 'general';
    pintar();
  });
  $('pesos').append(fila);
}
function escribirPeso(rango: HTMLInputElement) {
  const texto = IMPORTANCIA[rango.valueAsNumber]!;
  rango.setAttribute('aria-valuetext', texto);
  (rango.nextElementSibling as HTMLOutputElement).value = texto;
}
$('restablecer').addEventListener('click', () => {
  for (const r of $('pesos').querySelectorAll('input')) {
    r.value = '2';
    pesos[r.dataset.tema as TemaId] = 2;
    escribirPeso(r);
  }
  pintar();
});

function elegir(codigo: string | null) {
  const anterior = elegido;
  elegido = codigo;
  pintar();
  if (codigo) {
    const titulo = panel.querySelector<HTMLElement>('h2')!;
    titulo.focus({ preventScroll: true });
    if (panel.getBoundingClientRect().top > innerHeight * 0.7) panel.scrollIntoView({ behavior: 'smooth' });
  } else if (anterior) {
    panel.querySelector<HTMLElement>(`[data-codigo="${anterior}"]`)?.focus();
  }
}

panel.addEventListener('click', (e) => {
  const b = (e.target as Element).closest('button');
  if (!b) return;
  if (b.dataset.volver !== undefined) return elegir(null);
  if (b.dataset.codigo) return elegir(b.dataset.codigo);
  if (b.dataset.vista) {
    vista = b.dataset.vista as Vista;
    pintar();
    panel.querySelector<HTMLElement>(`[data-vista="${vista}"]`)?.focus();
  }
});
panel.addEventListener('pointerover', (e) => mapa.resaltar((e.target as Element).closest<HTMLElement>('[data-codigo]')?.dataset.codigo ?? null));
panel.addEventListener('pointerleave', () => mapa.resaltar(null));

const barra = (p: number | null) =>
  `<span class="block h-1.5 rounded-full bg-linea"><span class="block h-full rounded-full" style="width:${p === null ? 0 : Math.max(2, p)}%;background:${p !== null && p < 40 ? 'var(--color-miel-3)' : color(p)}"></span></span>`;

function lista(p: Map<string, number | null>) {
  const t = temaActual();
  const lugar = puestos(p);
  const orden = [...departamentos].sort((a, b) => (p.get(b.codigo) ?? -1) - (p.get(a.codigo) ?? -1) || a.nombre.localeCompare(b.nombre, 'es'));
  return `
    <h2 class="font-semibold">Todos los departamentos</h2>
    <p class="mt-1 text-sm text-tinta-2">Elige uno aquí o en el mapa para ver su detalle.</p>
    <ol class="mt-3 divide-y divide-linea lg:max-h-[60vh] lg:overflow-y-auto">
      ${orden.map((d) => {
        const n = p.get(d.codigo) ?? null;
        return `<li><button type="button" data-codigo="${d.codigo}" class="grid min-h-11 w-full grid-cols-[2rem_1fr_auto] items-center gap-x-2 py-2 pr-2 text-left hover:bg-miel-1/50 focus-visible:-outline-offset-2">
          <span class="text-sm text-tinta-2 tabular-nums">${lugar.get(d.codigo) ?? '–'}</span>
          <span>${d.nombre}</span>
          <span class="flex items-center gap-2 font-medium tabular-nums">${t ? valor(t, d.valores[t.id]) : n === null ? 'Sin puntaje' : Math.round(n)}<span class="size-3 rounded-sm" style="background:${color(n)}"></span></span>
        </button></li>`;
      }).join('')}
    </ol>`;
}

function detalle(codigo: string) {
  const d = porCodigo.get(codigo)!;
  const generales = new Map(departamentos.map((x) => [x.codigo, general(x.codigo, temas, porTema, pesos)]));
  const g = generales.get(codigo) ?? null;
  const lugar = puestos(generales);
  return `
    <button type="button" data-volver class="min-h-11 text-sm font-medium underline underline-offset-4 hover:no-underline">Ver todos los departamentos</button>
    <h2 tabindex="-1" class="mt-2 text-2xl font-bold outline-none">${d.nombre}</h2>
    <p class="text-sm text-tinta-2">${d.poblacion.toLocaleString('es-CO')} habitantes</p>
    <p class="mt-4 flex items-baseline gap-3"><span class="text-5xl font-bold tabular-nums">${g === null ? '–' : Math.round(g)}</span>
      <span class="text-tinta-2">${g === null ? 'Sin puntaje general' : `de 100 · puesto ${lugar.get(codigo)} de ${lugar.size}`}</span></p>
    <ul class="mt-4 divide-y divide-linea">
      ${temas.map((t) => {
        const p = porTema.get(t.id)!;
        const n = p.get(codigo) ?? null;
        const l = puestos(p);
        return `<li><button type="button" data-vista="${t.id}" aria-pressed="${vista === t.id}" class="w-full space-y-1.5 px-2 py-3 text-left hover:bg-miel-1/50 focus-visible:-outline-offset-2 aria-pressed:bg-miel-1/70">
          <span class="flex justify-between gap-4"><span class="font-medium">${t.nombre}</span><span class="font-medium tabular-nums">${valor(t, d.valores[t.id])}</span></span>
          <span class="flex justify-between gap-4 text-sm text-tinta-2"><span>${t.indicador}, ${t.anio}</span><span class="shrink-0">${n === null ? '' : `Puesto ${l.get(codigo)}`}</span></span>
          ${barra(n)}
        </button></li>`;
      }).join('')}
    </ul>`;
}

function pintar() {
  const t = temaActual();
  const p = puntajes();
  for (const b of $('vistas').querySelectorAll('button')) b.setAttribute('aria-pressed', String(b.dataset.vista === vista));
  $('titulo').textContent = t ? `${t.indicador}, ${t.anio}` : 'Puntaje general de los nueve temas';
  $('explicacion').textContent = t
    ? `${t.explicacion} ${t.masEsMejor ? 'Más alto es mejor.' : 'Más bajo es mejor.'}`
    : 'Promedio de los nueve temas, según la importancia que le des a cada uno.';
  mapa.pintar((c) => color(p.get(c) ?? null), elegido, `Mapa de Colombia por departamentos: ${$('titulo').textContent}. Los mismos valores están en la lista.`);
  const scroll = panel.querySelector('ol')?.scrollTop ?? 0;
  panel.innerHTML = elegido ? detalle(elegido) : lista(p);
  const ol = panel.querySelector('ol');
  if (ol) ol.scrollTop = scroll;
}

pintar();
