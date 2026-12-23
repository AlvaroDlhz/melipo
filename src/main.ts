import { bandera, simbolos } from './simbolos';
import './estilos.css';
import type { Destino } from './asistente';
import { crearChat, GLOBO } from './chat';
import crudo from './datos/colombia.json';
import { icono } from './iconos';
import { crearMapa } from './mapa';
import { cambiar, contar, llega, reducido, reordenar, sale } from './movimiento';
import { crearPanorama } from './panorama';
import { crearPoder } from './poder';
import { cargos, grupos } from './poder.datos';
import { cuantil, general, normalizar, puestos, puestosDe } from './puntaje';
import { escucharRuta, pasosDe, pintarRuta, type Paso } from './ruta';
import { ATRAS, FLECHA, type Seccion } from './secciones/base';
import { secciones, type SeccionId } from './secciones/indice';
import { regionDe } from './secciones/territorio';
import type { Datos, Departamento, Tema, TemaId } from './tipos';

const { temas, departamentos, generado } = crudo as Datos;
/** Vistas de todo el país, sin mapa. */
const SECCIONES = Object.keys(secciones) as SeccionId[];
const PAIS = ['panorama', 'poder', 'chat', ...SECCIONES] as const;
type Vista = (typeof PAIS)[number] | 'general' | TemaId;
const esPais = (v: Vista): v is (typeof PAIS)[number] => (PAIS as readonly string[]).includes(v);

const porCodigo = new Map(departamentos.map((d) => [d.codigo, d]));
const porTema = new Map(temas.map((t) => [t.id, normalizar(t, departamentos)]));
const lugares = new Map(temas.map((t) => [t.id, puestosDe(t, departamentos)]));
const generales = new Map(departamentos.map((d) => [d.codigo, general(d.codigo, temas, porTema)]));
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
    ? generales
    : porTema.get(vista)!;

// El corazón de GitHub Sponsors (Octicons, licencia MIT).
const CORAZON = '<svg viewBox="0 0 16 16" class="corazon size-4" fill="currentColor" aria-hidden="true"><path d="m8 14.25.345.666a.75.75 0 0 1-.69 0l-.008-.004-.018-.01a7.152 7.152 0 0 1-.31-.17 22.055 22.055 0 0 1-3.434-2.414C2.045 10.731 0 8.35 0 5.5 0 2.836 2.086 1 4.25 1 5.797 1 7.153 1.802 8 3.02 8.847 1.802 10.203 1 11.75 1 13.914 1 16 2.836 16 5.5c0 2.85-2.045 5.231-3.885 6.818a22.066 22.066 0 0 1-3.744 2.584l-.018.01-.006.003h-.002ZM4.25 2.5c-1.336 0-2.75 1.164-2.75 3 0 2.15 1.58 4.144 3.365 5.682A20.58 20.58 0 0 0 8 13.393a20.58 20.58 0 0 0 3.135-2.211C12.92 9.644 14.5 7.65 14.5 5.5c0-1.836-1.414-3-2.75-3-1.373 0-2.609.986-3.029 2.456a.749.749 0 0 1-1.442 0C6.859 3.486 5.623 2.5 4.25 2.5Z"/></svg>';

document.querySelector<HTMLDivElement>('#app')!.innerHTML = `
  <div class="lg:grid lg:grid-cols-[15rem_minmax(0,1fr)]">
    <header class="flex flex-col gap-4 px-4 pt-6 pb-3 sm:px-6 lg:sticky lg:top-0 lg:h-dvh lg:gap-0 lg:border-r lg:border-linea lg:bg-panel lg:p-0">
      <div class="flex shrink-0 items-center gap-2.5 lg:border-b lg:border-linea lg:px-4 lg:py-3.5">
        <img src="./icono.svg" alt="" class="size-8" />
        <h1 class="text-xl leading-tight font-semibold tracking-tight">Melipo</h1>
      </div>
      <button id="menu" type="button" aria-expanded="false" aria-controls="vistas" class="boton min-h-11 w-full justify-between lg:hidden"><span></span>
        <svg class="flecha size-4 text-tinta-3" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m4 6 4 4 4-4" /></svg></button>
      <nav id="vistas" aria-label="Secciones" class="hidden flex-col divide-y divide-linea pb-4 data-abierto:flex lg:flex lg:min-h-0 lg:flex-1 lg:overflow-y-auto lg:overscroll-contain lg:px-2 lg:pb-0"></nav>
      <div class="shrink-0 border-t border-linea p-3 max-lg:hidden lg:grid lg:gap-2"><a href="https://github.com/sponsors/AlvaroDlhz" target="_blank" rel="noreferrer" aria-label="Apoyar Melipo en GitHub Sponsors" class="boton patrocinar">${CORAZON}Sponsor</a>
        <button type="button" data-abrir aria-pressed="false" class="boton boton-chat">${GLOBO}Pregúntale a Melipo</button></div>
    </header>

    <main class="min-w-0">
    <nav aria-label="Dónde estás" class="sticky top-0 z-10 flex h-11 border-b border-linea bg-panel"><ol id="ruta" class="flex h-full min-w-0 flex-1 overflow-x-auto px-2 sm:px-4 lg:px-6" style="scrollbar-width:none"></ol>
      <button type="button" data-abrir aria-pressed="false" aria-label="Pregúntale a Melipo" class="flex shrink-0 items-center gap-2 border-l border-linea px-4 font-medium text-tinta active:bg-relleno lg:hidden">${GLOBO}<span class="max-sm:hidden">Pregúntale a Melipo</span></button></nav>
    <div id="panorama"></div>
    <div id="chat" hidden></div>
    <div id="poder" hidden class="w-full px-4 pt-4 pb-8 sm:px-6 lg:px-5"></div>
    ${SECCIONES.map((id) => `<div id="${id}" hidden class="w-full px-4 pt-4 pb-8 sm:px-6 lg:px-5"></div>`).join('')}
    <div id="departamentos" hidden class="w-full px-4 pt-4 pb-8 sm:px-6 lg:px-5">
    <div class="entra grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-2">
      <section>
        <h2 id="titulo" tabindex="-1" class="text-base leading-tight font-semibold outline-none"></h2>
        <p id="explicacion" class="mt-1 text-tinta-3"></p>
        <div id="leyenda" class="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-tinta-3">
          <span class="flex items-center gap-2">Peor <span class="flex gap-0.5">${COLORES.map((c) => `<span class="h-3 w-8 first:rounded-l-[3px] last:rounded-r-[3px]" style="background:${c}"></span>`).join('')}</span> Mejor</span>
          <span class="flex items-center gap-2"><span class="sin-dato h-3 w-8 rounded-[3px]"></span>Sin dato</span>
        </div>
        <div id="mapa" class="mt-4"></div>
      </section>
      <aside>
        <div id="panel" class="tarjeta @container relative overflow-clip lg:sticky lg:top-15 lg:h-[calc(100dvh-4.75rem)]">
          <div data-lista class="flex h-full flex-col">
            <div class="border-b border-linea px-5 py-4">
              <h2 class="text-base font-semibold">Los ${departamentos.length} departamentos, del mejor al peor</h2>
              <p class="mt-1 text-tinta-3">El puntaje va de 0, el peor, a 100, el mejor. Pulsa un departamento para ver más.</p>
            </div>
            <ol class="min-h-0 flex-1 p-2 lg:overflow-y-auto"></ol>
          </div>
          <div data-detalle hidden class="h-full p-5 lg:overflow-y-auto">
            <button type="button" data-volver class="boton">${ATRAS}Ver todos los departamentos</button>
            <div class="mt-5 flex flex-wrap items-center gap-x-6 gap-y-4"><div data-simbolos class="empty:hidden"></div>
            <div class="min-w-0 flex-1 basis-40"><h2 tabindex="-1" class="text-xl leading-tight font-semibold outline-none"></h2>
            <p data-habitantes class="mt-1 text-tinta-3"></p>
            <button type="button" data-municipios class="enlace mt-2 min-h-8 pointer-coarse:min-h-11">Ver sus municipios</button></div></div>
            <section class="mt-6 border-t border-linea pt-5">
              <h3 data-que class="text-base font-semibold"></h3>
              <p class="mt-3 flex flex-wrap items-baseline gap-x-3 gap-y-1"><span data-puntaje class="text-[36px] @md:text-[44px] leading-none font-semibold tracking-tight text-tinta tabular-nums"></span><span data-puesto class="text-tinta-3"></span></p>
              <div data-mas></div>
            </section>
            <section class="mt-6 border-t border-linea pt-5">
              <h3 class="text-base font-semibold">Todos sus temas</h3>
              <p class="mt-1 text-tinta-3">Pulsa un tema para ver más.</p>
              <ul class="-mx-2 mt-2 space-y-1"></ul>
            </section>
          </div>
        </div>
      </aside>
    </div>

    <footer class="mt-12 border-t border-linea pt-6 text-tinta-3">
      <h2 class="text-base font-semibold">De dónde salen los datos</h2>
      <ul class="mt-3 grid gap-x-8 gap-y-2 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-5">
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

const menu = $('menu');
const abrirMenu = (abierto: boolean) => {
  menu.setAttribute('aria-expanded', String(abierto));
  $('vistas').toggleAttribute('data-abierto', abierto);
};
menu.addEventListener('click', () => abrirMenu(menu.getAttribute('aria-expanded') !== 'true'));

const GRUPOS: [string, [Vista, string][]][] = [
  ['El país', [['panorama', 'Panorama'], ['municipio', 'Mi municipio'], ['poder', 'Ramas del poder']]],
  ['El dinero público', [['presupuesto', 'Presupuesto'], ['contratos', 'Contratos'], ['regalias', 'Regalías']]],
  ['La política', [['elecciones', 'Elecciones'], ['promesas', 'Promesas y resultados']]],
  ['Participa', [['participa', 'Reportes y propuestas']]],
  ['Departamentos', [['general', 'Puntaje general'], ...temas.map((t): [Vista, string] => [t.id, t.nombre])]],
  ['Los datos', [['fuentes', 'Fuentes']]],
];
const nombres = new Map<Vista, string>([...GRUPOS.flatMap(([, v]) => v), ['chat', 'Pregúntale a Melipo']]);
for (const [titulo, vistas] of GRUPOS) {
  const grupo = document.createElement('div');
  grupo.className = 'py-3';
  grupo.innerHTML = `<h2 class="px-2 pb-1.5 text-xs font-medium tracking-normal text-tinta-3">${titulo}</h2><div class="grid grid-cols-2 gap-2 lg:grid-cols-1 lg:gap-0"></div>`;
  for (const [id, nombre] of vistas) {
    const b = document.createElement('button');
    b.type = 'button';
    b.innerHTML = `${icono(id)}<span class="truncate">${nombre}</span>`;
    b.dataset.vista = id;
    if (nombre.length > 14) b.classList.add('max-lg:col-span-2'); // en el celular, el nombre entero
    b.className = 'boton tema max-lg:min-h-11 max-lg:justify-start max-lg:px-3';
    b.addEventListener('click', () => {
      // Solo entre temas del mapa se conserva la posición: lo demás empieza por arriba.
      if (id !== vista && (esPais(vista) || esPais(id))) scrollTo(0, 0);
      // Desde el menú, las ramas empiezan por sus tarjetas; lo demás, solo si ya estaba abierto.
      if (id === 'poder') poder.reiniciar();
      else if (id === vista && id in secciones) seccion(id as SeccionId).inicio?.();
      vista = id;
      pintar();
      // Al cerrarse el menú, este botón desaparece: el foco vuelve a quien lo abrió.
      if (menu.offsetParent) menu.focus();
    });
    grupo.lastElementChild!.append(b);
  }
  $('vistas').append(grupo);
}

const apoyo = document.querySelector('.patrocinar')!.cloneNode(true) as HTMLElement;
apoyo.classList.remove('max-lg:hidden');
apoyo.classList.add('min-h-11', 'w-full');
const pieMenu = document.createElement('div');
pieMenu.className = 'pt-4 lg:hidden';
pieMenu.append(apoyo);
$('vistas').append(pieMenu);

// Cada sección se crea la primera vez que se abre.
const creadas = new Map<SeccionId, Seccion>();
function seccion(id: SeccionId): Seccion {
  let s = creadas.get(id);
  if (!s) {
    s = secciones[id].crear(ir);
    creadas.set(id, s);
    $(id).append(s.el);
  }
  return s;
}

const verLista = panel.querySelector<HTMLElement>('[data-lista]')!;
const verDetalle = panel.querySelector<HTMLElement>('[data-detalle]')!;
const ol = verLista.querySelector('ol')!;

// Las filas se crean una vez y luego solo cambian: así se pueden animar.
const filas = new Map(
  departamentos.map((d) => {
    const li = document.createElement('li');
    li.className = 'relative bg-panel';
    li.innerHTML = `<button type="button" data-codigo="${d.codigo}" class="fila grid w-full grid-cols-[1.5rem_auto_minmax(0,1fr)_auto_auto] items-center gap-x-2 px-2 py-2.5 text-left @xl:grid-cols-[1.5rem_auto_minmax(0,1fr)_minmax(5rem,22%)_7.5rem_auto] @xl:gap-x-3 @xl:px-3">
      <span data-lugar class="text-tinta-3 tabular-nums"></span>${bandera(d.codigo, 'h-6 w-9')}
      <span class="min-w-0"><span class="block text-base leading-snug font-medium text-tinta">${d.nombre}</span><span data-nota class="hidden text-tinta-3 @md:block"></span></span>
      <span data-pista class="hidden h-1.5 overflow-hidden rounded-full bg-relleno-2 @xl:block"><span class="relleno-barra" style="width:0"></span></span>
      <span class="max-w-22 text-right tabular-nums @md:max-w-none"><span data-dato class="block text-base font-semibold text-tinta"></span><span data-nivel class="block text-tinta-3"></span></span>${FLECHA}</button>`;
    const q = (s: string) => li.querySelector<HTMLElement>(s)!;
    return [d.codigo, { li, boton: li.querySelector('button')!, puesto: q('[data-lugar]'), nota: q('[data-nota]'), pista: q('[data-pista]'), barra: q('.relleno-barra'), dato: q('[data-dato]'), nivel: q('[data-nivel]') }];
  }),
);

const $d = (s: string) => verDetalle.querySelector<HTMLElement>(s)!;
const cabecera = { nombre: $d('h2'), habitantes: $d('[data-habitantes]'), puntaje: $d('[data-puntaje]'), puesto: $d('[data-puesto]'), que: $d('[data-que]'), mas: $d('[data-mas]') };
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
    verDetalle.scrollTop = 0;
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
  if (b.dataset.municipios !== undefined) return ir({ vista: 'municipio', foco: elegido! });
  if (b.dataset.codigo) return elegir(b.dataset.codigo);
  if (b.dataset.vista) {
    vista = b.dataset.vista as Vista;
    pintar();
    // Lo que cambia está arriba del todo de la ficha.
    const calma: ScrollBehavior = reducido() ? 'auto' : 'smooth';
    verDetalle.scrollTo({ top: 0, behavior: calma });
    if (panel.getBoundingClientRect().top < 0) panel.scrollIntoView({ behavior: calma });
  }
});
panel.addEventListener('pointerover', (e) => mapa.resaltar((e.target as Element).closest<HTMLElement>('[data-codigo]')?.dataset.codigo ?? null));
panel.addEventListener('pointerleave', () => mapa.resaltar(null));

/** Los temas de un departamento, del que mejor le va al que peor. */
const notasDe = (codigo: string) =>
  temas.flatMap((t) => { const n = porTema.get(t.id)!.get(codigo) ?? null; return n === null ? [] : [{ t, n }]; }).sort((a, b) => b.n - a.n);

/** Cómo queda un departamento frente a los demás en lo que se está mirando. */
function comparacion(d: Departamento, p: Map<string, number | null>): string {
  const t = temaActual();
  const n = p.get(d.codigo) ?? null;
  if (n === null) return '<p class="mt-3 text-base">Las fuentes que usa Melipo no tienen este dato.</p>';
  const texto = (x: Departamento) => (t ? valor(t, x.valores[t.id]) : `${Math.round(p.get(x.codigo)!)} de 100`);
  const cuenta = (x: Departamento) => (t ? x.valores[t.id]! * (t.masEsMejor ? 1 : -1) : p.get(x.codigo)!);
  const orden = departamentos.filter((x) => (p.get(x.codigo) ?? null) !== null).sort((a, b) => cuenta(b) - cuenta(a) || a.nombre.localeCompare(b.nombre, 'es'));
  const aqui = orden.indexOf(d), mitad = cuantil(orden.map((x) => Math.abs(cuenta(x))).sort((a, b) => a - b), 0.5);
  const peores = orden.filter((x) => cuenta(x) < cuenta(d)).length;
  const fila = (que: string, x: Departamento) => `<li><button type="button" data-codigo="${x.codigo}" class="fila flex w-full items-center gap-3 px-2 py-2 text-left pointer-coarse:min-h-11">${bandera(x.codigo, 'h-5 w-7.5')}<span class="min-w-0 flex-1"><span class="block text-xs text-tinta-3">${que}</span><span class="block truncate font-medium text-tinta">${x.nombre}</span></span><span class="font-medium tabular-nums">${texto(x)}</span>${FLECHA}</button></li>`;
  const notas = notasDe(d.codigo);
  const lista = (x: typeof notas) => x.map((y) => y.t.nombre.toLowerCase()).join(' y ');
  return `<p class="mt-3 text-base">Está mejor que ${peores} de los otros ${orden.length - 1} departamentos. En la mitad del país: ${t ? valor(t, mitad) : `${Math.round(mitad)} de 100`}.</p>
    ${t ? `<p class="mt-1 text-tinta-3">${t.explicacion} ${t.masEsMejor ? 'Más alto es mejor.' : 'Más bajo es mejor.'}</p>` : `<p class="mt-1 text-base">Le va mejor en ${lista(notas.slice(0, 2))}. Le va peor en ${lista(notas.slice(-2).reverse())}.</p>`}
    <div class="mt-5" aria-hidden="true"><div class="puntos">${orden.map((x) => `<span style="left:${p.get(x.codigo)}%"${x === d ? ' class="aqui"' : ''}></span>`).join('')}</div>
      <div class="mt-1 flex justify-between text-xs text-tinta-3"><span>Peor</span><span>Cada punto es un departamento</span><span>Mejor</span></div></div>
    <ul class="-mx-2 mt-4 grid gap-1 @xl:grid-cols-2">${[
      ...(aqui > 1 ? [fila('El mejor', orden[0]!)] : []),
      ...(aqui > 0 ? [fila('Justo por encima', orden[aqui - 1]!)] : []),
      ...(aqui < orden.length - 1 ? [fila('Justo por debajo', orden[aqui + 1]!)] : []),
      ...(aqui < orden.length - 2 ? [fila('El peor', orden.at(-1)!)] : []),
    ].join('')}</ul>
    ${t ? `<p class="mt-3 text-tinta-3">Fuente: <a class="enlace" href="${t.url}" target="_blank" rel="noreferrer">${t.fuente}, ${t.anio}<span class="sr-only"> (otra pestaña)</span></a></p>` : ''}`;
}

function pintarLista(p: Map<string, number | null>) {
  const t = temaActual();
  const lugar = t ? lugares.get(t.id)! : puestos(p);
  const orden = [...departamentos].sort((a, b) => (lugar.get(a.codigo) ?? 99) - (lugar.get(b.codigo) ?? 99) || a.nombre.localeCompare(b.nombre, 'es'));
  // Primero el orden: mover un elemento corta las transiciones que tenga en marcha.
  reordenar(ol, orden.map((d) => filas.get(d.codigo)!.li));
  for (const d of departamentos) {
    const f = filas.get(d.codigo)!;
    const n = p.get(d.codigo) ?? null;
    cambiar(f.puesto, String(lugar.get(d.codigo) ?? '–'));
    if (t) cambiar(f.dato, valor(t, d.valores[t.id]));
    else if (n === null) cambiar(f.dato, 'Sin puntaje');
    else contar(f.dato, n);
    cambiar(f.nivel, n === null ? '' : t ? `${Math.round(n)} de 100` : 'de 100');
    const notas = notasDe(d.codigo);
    cambiar(f.nota, t ? `${regionDe(d.codigo)!.nombre} · ${d.poblacion.toLocaleString('es-CO')} habitantes`
      : `Mejor en ${notas[0]!.t.nombre.toLowerCase()}, peor en ${notas.at(-1)!.t.nombre.toLowerCase()}`);
    f.barra.style.width = `${n === null ? 0 : Math.max(2, n)}%`;
    f.pista.classList.toggle('sin-dato', n === null);
  }
}

function pintarDetalle(codigo: string, puntos: Map<string, number | null>) {
  const d = porCodigo.get(codigo)!;
  const t = temaActual();
  const g = puntos.get(codigo) ?? null;
  const lugar = t ? lugares.get(t.id)! : puestos(puntos);
  cambiar(cabecera.nombre, d.nombre);
  // Solo al cambiar de lugar: repintar por un tema haría parpadear las imágenes.
  const dibujos = $d('[data-simbolos]');
  if (dibujos.dataset.simbolos !== codigo) {
    dibujos.dataset.simbolos = codigo;
    dibujos.innerHTML = simbolos(codigo, d.nombre);
  }
  cambiar(cabecera.habitantes, `Región ${regionDe(codigo)!.nombre} · ${d.poblacion.toLocaleString('es-CO')} habitantes`);
  cambiar(cabecera.que, t ? `${t.indicador}, ${t.anio}` : 'Puntaje general');
  if (t) cambiar(cabecera.puntaje, valor(t, d.valores[t.id]));
  else if (g === null) cambiar(cabecera.puntaje, '–');
  else contar(cabecera.puntaje, g);
  cambiar(cabecera.puesto, g === null ? '' : `${t ? '' : 'de 100 · '}puesto ${lugar.get(codigo)} de ${lugar.size}`);
  cabecera.mas.innerHTML = comparacion(d, puntos);
  for (const f of filasTema) {
    const p = porTema.get(f.tema.id)!;
    const n = p.get(codigo) ?? null;
    f.boton.setAttribute('aria-pressed', String(vista === f.tema.id));
    cambiar(f.dato, valor(f.tema, d.valores[f.tema.id]));
    cambiar(f.puesto, n === null ? '' : `Puesto ${lugares.get(f.tema.id)!.get(codigo)}`);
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

/** Entra en una vista desde la ruta, por su pantalla de entrada. */
function entrar(v: Vista) {
  vista = v;
  if (v === 'poder') poder.reiniciar();
  if (elegido) elegido = null;
  pintar();
  scrollTo(0, 0);
  if (v === 'chat') {
    // En pantallas estrechas el logo y el menú quedan arriba: así cabe entero.
    scrollTo(0, document.querySelector('main')!.offsetTop);
    chat.abrir();
  } else if (v in secciones) seccion(v as SeccionId).inicio?.();
  else ($(esPais(v) ? v : 'departamentos').querySelector<HTMLElement>('h2') ?? menu).focus({ preventScroll: true });
}
function pintarMigas() {
  const pasos: Paso[] = [{ texto: 'Inicio', abrir: () => entrar('panorama') }];
  if (vista !== 'panorama') pasos.push({ texto: nombres.get(vista)!, abrir: () => entrar(vista) });
  pasos.push(...(esPais(vista) ? pasosDe(vista) : elegido ? [{ texto: porCodigo.get(elegido)!.nombre, abrir: () => {} }] : []));
  pintarRuta($('ruta'), pasos);
}
escucharRuta(pintarMigas);

function pintar() {
  pintarMigas();
  for (const b of $('vistas').querySelectorAll('button')) b.setAttribute('aria-pressed', String(b.dataset.vista === vista));
  for (const b of document.querySelectorAll('[data-abrir]')) b.setAttribute('aria-pressed', String(vista === 'chat'));
  menu.firstElementChild!.textContent = `Menú · ${nombres.get(vista)!}`;
  abrirMenu(false);
  if (vista in secciones) seccion(vista as SeccionId);
  for (const v of PAIS) $(v).hidden = vista !== v;
  $('departamentos').hidden = esPais(vista);
  const t = temaActual();
  const p = puntajes();
  const titulo = t ? `${t.indicador}, ${t.anio}` : 'Puntaje general de los nueve temas';
  cambiar($('titulo'), titulo);
  cambiar(
    $('explicacion'),
    t ? `${t.explicacion} ${t.masEsMejor ? 'Más alto es mejor.' : 'Más bajo es mejor.'}` : 'Promedio de los nueve temas. Todos cuentan igual.',
  );
  mapa.pintar((c) => color(p.get(c) ?? null), elegido, `Mapa de Colombia por departamentos: ${titulo}. Los mismos valores están en la lista.`);
  if (elegido) {
    mostrar(true);
    pintarDetalle(elegido, p);
    pintarLista(p);
  } else {
    pintarLista(p);
    mostrar(false);
  }
}

function ir(destino: Destino) {
  if ('cargo' in destino) {
    vista = 'poder';
    pintar();
    return poder.abrirCargo(destino.cargo);
  }
  // Sin nada concreto, se llega a la entrada, no a lo último que se miró allí.
  if (!destino.departamento && !destino.foco) return entrar(destino.vista as Vista);
  vista = destino.vista as Vista;
  if (destino.departamento) return elegir(destino.departamento);
  pintar();
  scrollTo(0, 0);
  if (!(vista in secciones)) return;
  const s = seccion(vista as SeccionId);
  s.abrir?.(destino.foco!);
}

/** La misma ruta que saldrá arriba al llegar, para mostrarla en el chat. */
function dondeQueda(destino: Destino): string[] {
  if ('cargo' in destino) {
    const c = cargos.find((x) => x.id === destino.cargo)!;
    return ['Inicio', nombres.get('poder')!, grupos.find((g) => g.id === c.grupo)!.hace, c.persona];
  }
  const { vista: v, departamento, foco } = destino;
  if (v === 'panorama') return ['Inicio', 'Panorama'];
  const dentro = departamento ? [porCodigo.get(departamento)!.nombre] : foco && v in secciones ? secciones[v as SeccionId].chat.donde?.(foco) ?? [] : [];
  return ['Inicio', nombres.get(v as Vista)!, ...dentro];
}

const chat = crearChat(() => generales, (destino) => {
  ir(destino);
  // Que en el menú también se vea dónde se llegó.
  document.querySelector(`#vistas [data-vista="${vista}"]`)?.scrollIntoView({ block: 'nearest' });
}, dondeQueda);
$('chat').append(chat.el);
for (const b of document.querySelectorAll('[data-abrir]')) b.addEventListener('click', () => entrar('chat'));

pintar();
