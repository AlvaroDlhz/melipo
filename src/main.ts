import './estilos.css';
import { montarChat } from './chat';
import crudo from './datos/colombia.json';
import { crearMapa } from './mapa';
import { cambiar, contar, llega, reducido, reordenar, sale } from './movimiento';
import { crearPanorama } from './panorama';
import { crearPoder } from './poder';
import { general, normalizar, puestos, type Pesos } from './puntaje';
import type { Datos, Tema, TemaId } from './tipos';

const { temas, departamentos, generado } = crudo as Datos;
/** Vistas de todo el país, sin mapa. */
const PAIS = ['panorama', 'poder'] as const;
type Vista = (typeof PAIS)[number] | 'general' | TemaId;
const esPais = (v: Vista): v is (typeof PAIS)[number] => (PAIS as readonly string[]).includes(v);

const porCodigo = new Map(departamentos.map((d) => [d.codigo, d]));
const porTema = new Map(temas.map((t) => [t.id, normalizar(t, departamentos)]));
const pesos = Object.fromEntries(temas.map((t) => [t.id, 2])) as Pesos;
const IMPORTANCIA = ['No cuenta', 'Poca', 'Normal', 'Mucha'];
const COLORES = [1, 2, 3, 4, 5].map((n) => `var(--color-escala-${n})`);

let vista: Vista = 'panorama';
let elegido: string | null = null;

const color = (p: number | null) => (p === null ? null : COLORES[Math.min(4, Math.floor(p / 20))]!);
const numero = (v: number, d: number) => v.toLocaleString('es-CO', { minimumFractionDigits: d, maximumFractionDigits: d });
const valor = (t: Tema, v: number | null) => {
  if (v === null) return 'Sin dato';
  return t.id === 'economia' ? `$${numero(v, 1)} millones` : numero(v, t.decimales) + (t.unidad ? ` ${t.unidad}` : '');
};
const temaActual = () => temas.find((t) => t.id === vista);
const puntajes = () =>
  vista === 'general' || esPais(vista)
    ? new Map(departamentos.map((d) => [d.codigo, general(d.codigo, temas, porTema, pesos)]))
    : porTema.get(vista)!;

document.querySelector<HTMLDivElement>('#app')!.innerHTML = `
  <div class="lg:grid lg:grid-cols-[15rem_minmax(0,1fr)]">
    <header class="flex flex-col gap-4 px-4 pt-6 sm:px-6 lg:sticky lg:top-0 lg:h-dvh lg:gap-6 lg:overflow-y-auto lg:border-r lg:border-linea lg:bg-panel lg:px-3 lg:py-5">
      <div class="flex items-center gap-2.5 lg:px-2">
        <img src="./icono.svg" alt="" class="size-8" />
        <h1 class="text-xl leading-tight font-semibold tracking-tight">Melipo</h1>
      </div>
      <p class="max-w-md text-tinta-3 lg:order-last lg:mt-auto lg:px-2 lg:text-xs">Nueve temas con datos oficiales. El puntaje compara a los departamentos entre sí: 100 es de los mejores del país, no una meta cumplida.</p>
      <nav id="vistas" aria-label="Vistas" class="-mx-4 flex gap-2 overflow-x-auto px-4 pt-1 pb-3 sm:-mx-6 sm:px-6 lg:mx-0 lg:flex-col lg:gap-0.5 lg:overflow-visible lg:p-0"></nav>
    </header>

    <main class="min-w-0">
    <div id="panorama"></div>
    <div id="poder" hidden class="mx-auto w-full max-w-7xl px-4 pt-2 pb-24 sm:px-6 lg:px-8 lg:pt-6"></div>
    <div id="departamentos" hidden class="mx-auto w-full max-w-7xl px-4 pt-2 pb-24 sm:px-6 lg:px-8 lg:pt-6">
    <div class="entra grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[minmax(0,1fr)_20rem] xl:grid-cols-[minmax(0,1fr)_26rem]">
      <section>
        <h2 id="titulo" class="text-xl leading-tight font-semibold"></h2>
        <p id="explicacion" class="mt-2 max-w-prose text-tinta-3"></p>
        <div id="leyenda" class="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-tinta-3">
          <span class="flex items-center gap-2">Peor <span class="flex gap-0.5">${COLORES.map((c) => `<span class="h-3 w-8 first:rounded-l-[3px] last:rounded-r-[3px]" style="background:${c}"></span>`).join('')}</span> Mejor</span>
          <span class="flex items-center gap-2"><span class="sin-dato h-3 w-8 rounded-[3px]"></span>Sin dato</span>
        </div>
        <div id="mapa" class="mt-4"></div>
      </section>
      <aside class="space-y-4">
        <details id="prioridades" class="tarjeta">
          <summary class="flex list-none items-center justify-between rounded-tarjeta px-4 py-3 text-base font-semibold text-tinta">¿Qué te importa más?
            <svg class="flecha size-4 text-tinta-3" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m4 6 4 4 4-4" /></svg></summary>
          <div class="space-y-3 px-4 pb-4">
            <p class="text-tinta-3">Cambia cuánto pesa cada tema y mira cómo se mueve el puntaje general.</p>
            <div id="pesos" class="space-y-1"></div>
            <button id="restablecer" type="button" class="boton">Dar el mismo peso a todo</button>
          </div>
        </details>
        <div id="panel" class="tarjeta relative overflow-clip">
          <div data-lista class="p-4">
            <h2 class="text-base font-semibold">Todos los departamentos</h2>
            <p class="mt-1 text-tinta-3">Elige uno aquí o en el mapa para ver su detalle.</p>
            <ol class="-mx-2 mt-3 lg:max-h-[60vh] lg:overflow-y-auto"></ol>
          </div>
          <div data-detalle hidden class="p-4">
            <button type="button" data-volver class="boton">Ver todos los departamentos</button>
            <h2 tabindex="-1" class="mt-4 text-2xl leading-tight font-semibold outline-none"></h2>
            <p data-habitantes class="mt-1 text-tinta-3"></p>
            <p class="mt-4 flex items-baseline gap-3"><span data-puntaje class="text-[44px] leading-none font-semibold tracking-tight text-tinta tabular-nums"></span><span data-puesto class="text-tinta-3"></span></p>
            <ul class="-mx-2 mt-4 space-y-1"></ul>
          </div>
        </div>
      </aside>
    </div>

    <footer class="mt-12 border-t border-linea pt-6 text-tinta-3">
      <h2 class="text-base font-semibold">De dónde salen los datos</h2>
      <ul class="mt-3 grid gap-x-8 gap-y-2 sm:grid-cols-2 lg:grid-cols-3">
        ${temas.map((t) => `<li><a class="enlace" href="${t.url}" target="_blank" rel="noreferrer">${t.indicador}</a><br />${t.fuente}, ${t.anio}</li>`).join('')}
      </ul>
      <p class="mt-4">Datos descargados el ${new Date(generado + 'T12:00').toLocaleDateString('es-CO', { dateStyle: 'long' })}. Los años cambian según el tema porque cada entidad publica a su ritmo.</p>
    </footer>
    </div>
    </main>
  </div>
  <div id="globo" aria-hidden="true" class="pointer-events-none fixed top-0 left-0 z-10 rounded-control border border-linea-2 bg-relleno px-3 py-2 shadow-[0_1px_3px_rgb(0_0_0/0.5)]"></div>
`;

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const panel = $('panel');
const globo = $('globo');

const mapa = crearMapa(elegir, (codigo, e) => {
  if (!codigo || !e || e.pointerType === 'touch') return globo.classList.remove('visible');
  const d = porCodigo.get(codigo)!;
  const t = temaActual();
  const p = puntajes().get(codigo) ?? null;
  globo.innerHTML = `<strong class="font-semibold text-tinta">${d.nombre}</strong><br />${t ? valor(t, d.valores[t.id]) : p === null ? 'Sin puntaje' : `${Math.round(p)} de 100`}`;
  globo.classList.add('visible');
  const x = Math.min(e.clientX + 14, innerWidth - globo.offsetWidth - 8);
  const y = Math.min(e.clientY + 14, innerHeight - globo.offsetHeight - 8);
  globo.style.transform = `translate(${x}px, ${y}px)`;
});
$('mapa').append(mapa.svg);
$('panorama').append(crearPanorama());
const poder = crearPoder();
$('poder').append(poder.el);

const vistas: [Vista, string][] = [['panorama', 'Panorama'], ['poder', 'Ramas del poder'], ['general', 'Puntaje general'], ...temas.map((t): [Vista, string] => [t.id, t.nombre])];
for (const [id, nombre] of vistas) {
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = nombre;
  b.dataset.vista = id;
  b.className = 'boton tema';
  b.addEventListener('click', () => {
    // Solo entre temas del mapa se conserva la posición: lo demás empieza por arriba.
    if (id !== vista && (esPais(vista) || esPais(id))) scrollTo(0, 0);
    vista = id;
    pintar();
  });
  $('vistas').append(b);
}

for (const t of temas) {
  const fila = document.createElement('label');
  fila.className = 'grid min-h-11 grid-cols-[7.5rem_minmax(0,1fr)_4.5rem] items-center gap-3';
  fila.innerHTML = `<span>${t.nombre}</span><input type="range" class="w-full min-w-0" min="0" max="3" step="1" value="2" data-tema="${t.id}" aria-valuetext="Normal" /><output class="text-right text-tinta-3">Normal</output>`;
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

const verLista = panel.querySelector<HTMLElement>('[data-lista]')!;
const verDetalle = panel.querySelector<HTMLElement>('[data-detalle]')!;
const ol = verLista.querySelector('ol')!;

// Las filas se crean una vez y luego solo cambian: así se pueden animar.
const filas = new Map(
  departamentos.map((d) => {
    const li = document.createElement('li');
    li.className = 'relative bg-panel';
    li.innerHTML = `<button type="button" data-codigo="${d.codigo}" class="fila grid min-h-9 w-full grid-cols-[1.5rem_1fr_auto_auto] items-center gap-x-2 px-2 py-1.5 text-left pointer-coarse:min-h-11">
      <span class="text-xs text-tinta-3 tabular-nums"></span><span class="text-tinta">${d.nombre}</span><span class="font-medium tabular-nums"></span><span class="muestra"></span></button>`;
    const boton = li.querySelector('button')!;
    const [puesto, , dato, muestra] = [...boton.children] as HTMLElement[];
    return [d.codigo, { li, boton, puesto: puesto!, dato: dato!, muestra: muestra! }];
  }),
);

const $d = (s: string) => verDetalle.querySelector<HTMLElement>(s)!;
const cabecera = { nombre: $d('h2'), habitantes: $d('[data-habitantes]'), puntaje: $d('[data-puntaje]'), puesto: $d('[data-puesto]') };
const filasTema = temas.map((t) => {
  const li = document.createElement('li');
  li.innerHTML = `<button type="button" data-vista="${t.id}" class="fila w-full space-y-1.5 px-2 py-2.5 text-left">
    <span class="flex justify-between gap-4"><span class="font-medium text-tinta">${t.nombre}</span><span data-dato class="text-right font-medium tabular-nums"></span></span>
    <span class="flex justify-between gap-4 text-xs text-tinta-3"><span>${t.indicador}, ${t.anio}</span><span data-puesto class="shrink-0 tabular-nums"></span></span>
    <span data-pista class="block h-1.5 overflow-hidden rounded-full bg-relleno-2"><span class="relleno-barra" style="width:0"></span></span></button>`;
  $d('ul').append(li);
  const q = (s: string) => li.querySelector<HTMLElement>(s)!;
  return { tema: t, boton: q('button'), dato: q('[data-dato]'), puesto: q('[data-puesto]'), pista: q('[data-pista]'), barra: q('.relleno-barra') };
});

function elegir(codigo: string | null) {
  const anterior = elegido;
  elegido = codigo;
  pintar();
  if (codigo) {
    cabecera.nombre.focus({ preventScroll: true });
    if (panel.getBoundingClientRect().top > innerHeight * 0.7) panel.scrollIntoView({ behavior: reducido() ? 'auto' : 'smooth' });
  } else if (anterior) {
    filas.get(anterior)!.boton.focus();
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
  }
});
panel.addEventListener('pointerover', (e) => mapa.resaltar((e.target as Element).closest<HTMLElement>('[data-codigo]')?.dataset.codigo ?? null));
panel.addEventListener('pointerleave', () => mapa.resaltar(null));

function pintarLista(p: Map<string, number | null>) {
  const t = temaActual();
  const lugar = puestos(p);
  const orden = [...departamentos].sort((a, b) => (p.get(b.codigo) ?? -1) - (p.get(a.codigo) ?? -1) || a.nombre.localeCompare(b.nombre, 'es'));
  // Primero el orden: mover un elemento corta las transiciones que tenga en marcha.
  reordenar(ol, orden.map((d) => filas.get(d.codigo)!.li));
  for (const d of departamentos) {
    const f = filas.get(d.codigo)!;
    const n = p.get(d.codigo) ?? null;
    cambiar(f.puesto, String(lugar.get(d.codigo) ?? '–'));
    if (t) cambiar(f.dato, valor(t, d.valores[t.id]));
    else if (n === null) cambiar(f.dato, 'Sin puntaje');
    else contar(f.dato, n);
    f.muestra.style.backgroundColor = color(n) ?? '';
    f.muestra.classList.toggle('sin-dato', n === null);
  }
}

function pintarDetalle(codigo: string) {
  const d = porCodigo.get(codigo)!;
  const generales = new Map(departamentos.map((x) => [x.codigo, general(x.codigo, temas, porTema, pesos)]));
  const g = generales.get(codigo) ?? null;
  const lugar = puestos(generales);
  cambiar(cabecera.nombre, d.nombre);
  cambiar(cabecera.habitantes, `${d.poblacion.toLocaleString('es-CO')} habitantes`);
  if (g === null) cambiar(cabecera.puntaje, '–');
  else contar(cabecera.puntaje, g);
  cambiar(cabecera.puesto, g === null ? 'Sin puntaje general' : `de 100 · puesto ${lugar.get(codigo)} de ${lugar.size}`);
  for (const f of filasTema) {
    const p = porTema.get(f.tema.id)!;
    const n = p.get(codigo) ?? null;
    f.boton.setAttribute('aria-pressed', String(vista === f.tema.id));
    cambiar(f.dato, valor(f.tema, d.valores[f.tema.id]));
    cambiar(f.puesto, n === null ? '' : `Puesto ${puestos(p).get(codigo)}`);
    f.barra.style.width = `${n === null ? 0 : Math.max(2, n)}%`;
    f.pista.classList.toggle('sin-dato', n === null);
  }
}

let scrollLista = 0;
/** Cambia entre la lista y el detalle: uno se desvanece mientras llega el otro. */
function mostrar(detalle: boolean) {
  if (detalle === !verDetalle.hidden) return;
  const [viene, va] = detalle ? [verDetalle, verLista] : [verLista, verDetalle];
  if (detalle) scrollLista = ol.scrollTop;
  sale(va);
  va.hidden = true;
  viene.hidden = false;
  if (!detalle) ol.scrollTop = scrollLista;
  llega(viene, detalle ? 1 : -1);
  // Con el estado anterior ya calculado, las barras parten de donde estaban.
  void viene.offsetWidth;
}

function pintar() {
  for (const b of $('vistas').querySelectorAll('button')) b.setAttribute('aria-pressed', String(b.dataset.vista === vista));
  for (const v of PAIS) $(v).hidden = vista !== v;
  $('departamentos').hidden = esPais(vista);
  const t = temaActual();
  const p = puntajes();
  const titulo = t ? `${t.indicador}, ${t.anio}` : 'Puntaje general de los nueve temas';
  cambiar($('titulo'), titulo);
  cambiar(
    $('explicacion'),
    t ? `${t.explicacion} ${t.masEsMejor ? 'Más alto es mejor.' : 'Más bajo es mejor.'}` : 'Promedio de los nueve temas, según la importancia que le des a cada uno.',
  );
  mapa.pintar((c) => color(p.get(c) ?? null), elegido, `Mapa de Colombia por departamentos: ${titulo}. Los mismos valores están en la lista.`);
  if (elegido) {
    mostrar(true);
    pintarDetalle(elegido);
    pintarLista(p);
  } else {
    pintarLista(p);
    mostrar(false);
  }
}

pintar();

montarChat(
  () => new Map(departamentos.map((d) => [d.codigo, general(d.codigo, temas, porTema, pesos)])),
  (destino) => {
    if ('cargo' in destino) {
      vista = 'poder';
      pintar();
      return poder.abrirCargo(destino.cargo);
    }
    vista = destino.vista as Vista;
    if (destino.departamento) return elegir(destino.departamento);
    pintar();
    scrollTo(0, 0);
  },
);
