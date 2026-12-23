import { cifras, sectores, ULTIMO_ANIO, type Cifra } from './ejemplo';
import { cambiar, descubre, llega, reducido } from './movimiento';
import { bandera, escudo } from './simbolos';

const numero = (v: number, d: number) => v.toLocaleString('es-CO', { minimumFractionDigits: d, maximumFractionDigits: d });
const completo = (c: Cifra, v: number) => `${c.prefijo}${numero(v, c.decimales)} ${c.unidad}`;
const anio = (c: Cifra, i: number) => ULTIMO_ANIO - (c.serie.length - 1 - i);

function cambio(c: Cifra): string {
  const [antes, ahora] = c.serie.slice(-2) as [number, number];
  const v = c.enPuntos ? ahora - antes : (ahora / antes - 1) * 100;
  if (Math.abs(v) < 0.05) return 'Igual que el año anterior';
  const juicio = c.masEsMejor === null ? '' : v > 0 === c.masEsMejor ? ' · mejora' : ' · empeora';
  return `${v > 0 ? '↑' : '↓'} ${numero(Math.abs(v), 1)}${c.enPuntos ? ' puntos' : ' %'}${juicio}`;
}

/** Marcas redondas para el eje, con un poco de aire arriba y abajo. */
export function marcas(min: number, max: number): number[] {
  // Desde cero salvo que la serie se mueva tan poco que no se vería.
  if (min > 0 && min < max * 0.6) min = 0;
  const bruto = (max - min || Math.abs(max) || 1) / 3;
  const base = 10 ** Math.floor(Math.log10(bruto));
  const paso = [1, 2, 2.5, 5, 10].map((n) => n * base).find((n) => n >= bruto - 1e-9)!;
  const primero = Math.floor(min / paso + 1e-9), ultimo = Math.ceil(max / paso - 1e-9);
  return Array.from({ length: ultimo - primero + 1 }, (_, i) => (primero + i) * paso);
}

const trazo = (serie: number[], min: number, max: number) =>
  serie.map((v, i) => `${i ? 'L' : 'M'}${(i / (serie.length - 1)) * 100} ${100 - ((v - min) / (max - min)) * 100}`).join('');
const chispa = (c: Cifra) => {
  const min = Math.min(...c.serie), max = Math.max(...c.serie);
  return `<svg viewBox="0 0 100 100" preserveAspectRatio="none" class="mt-3 h-8 w-full overflow-visible text-adorno" aria-hidden="true"><path class="linea" d="${trazo(c.serie, min, max)}" /></svg>`;
};

/** Cada pestaña con sus cifras; la primera de cada una abre la gráfica. */
const PESTANAS: { nombre: string; cifras: string[] }[] = [
  { nombre: 'Resumen', cifras: ['pib', 'inflacion', 'desempleo', 'dolar', 'pobreza', 'homicidios'] },
  ...[...new Set(cifras.map((c) => c.grupo))].map((g) => ({ nombre: g, cifras: cifras.filter((c) => c.grupo === g).map((c) => c.id) })),
];

export function crearPanorama(): HTMLElement {
  const el = document.createElement('section');
  el.innerHTML = `
    <div class="sticky top-11 z-5 overflow-x-auto border-b border-linea bg-panel [scrollbar-width:none]">
      <div role="tablist" aria-label="Secciones del panorama" class="relative flex h-13 w-max min-w-full gap-1 px-1 sm:px-3 lg:px-2">
        ${PESTANAS.map((p, i) => `<button type="button" role="tab" id="pestana-${i}" aria-controls="seccion" class="pestana">${p.nombre}</button>`).join('')}
        <span data-marca class="marca-pestana"></span>
      </div>
    </div>

    <div class="entra w-full px-4 pt-4 pb-24 sm:px-6 lg:px-5">
    <h2 tabindex="-1" class="sr-only">Panorama de Colombia</h2>
    <div class="flex flex-wrap items-start justify-between gap-x-6 gap-y-2">
      <div class="flex min-w-0 flex-1 basis-72 items-center gap-3">${bandera('co')}${escudo('co')}<p class="min-w-0 flex-1 text-tinta-3">Cómo está el país, por secciones. Estas cifras son inventadas para probar el diseño; las oficiales vendrán después.</p></div>
      <span class="etiqueta">Datos de ejemplo</span>
    </div>

    <div id="seccion" role="tabpanel">
    <div class="mt-4 grid grid-cols-[minmax(0,1fr)] gap-3 xl:grid-cols-[minmax(0,1fr)_28rem]">
      <div data-tarjeta class="tarjeta flex min-w-0 scroll-mt-28 flex-col p-4 sm:p-5 xl:sticky xl:top-28 xl:h-[calc(100dvh-16rem)] xl:min-h-[26rem] xl:self-start">
        <h3 data-nombre class="text-tinta-3"></h3>
        <p class="mt-1 flex flex-wrap items-baseline gap-x-2"><span data-valor class="text-[44px] leading-none font-semibold tracking-tight text-tinta tabular-nums"></span><span data-unidad class="text-base text-tinta-2"></span></p>
        <p data-cambio class="mt-2 text-tinta-3"></p>
        <div class="mt-6 grid flex-1 grid-cols-[auto_minmax(0,1fr)] grid-rows-[minmax(14rem,1fr)_auto] gap-x-3 text-xs text-tinta-3 tabular-nums">
          <div data-eje class="relative w-10"></div>
          <div data-grafica class="relative" role="img"></div>
          <div data-anios class="relative col-start-2 mt-2 h-4"></div>
        </div>
      </div>
    <div data-fichas class="grid min-w-0 auto-rows-fr grid-cols-[repeat(2,minmax(0,1fr))] gap-3 sm:max-xl:grid-cols-[repeat(3,minmax(0,1fr))]">
      ${cifras.map((c) => `<button type="button" data-cifra="${c.id}" class="ficha flex flex-col p-3 text-left sm:p-4">
        <span class="text-tinta-3">${c.nombre}</span>
        <span class="mt-1 text-xl leading-tight font-semibold tracking-tight text-tinta tabular-nums">${c.prefijo}${numero(c.serie.at(-1)!, c.decimales)}${c.unidad === '%' ? ' %' : ''}</span>
        <span class="text-xs text-tinta-3">${c.unidad === '%' ? '' : c.unidad}</span>
        <span class="mt-auto pt-1 text-xs text-tinta-2">${cambio(c)}</span>
        ${chispa(c)}
      </button>`).join('')}
    </div>
    </div>
      <div data-sectores class="tarjeta mt-3 p-4 sm:p-5">
        <h3 class="text-base font-semibold">De dónde sale el PIB</h3>
        <ul class="mt-4 grid grid-cols-[minmax(0,1fr)] gap-x-8 gap-y-4 sm:grid-cols-2 xl:grid-cols-4">
          ${sectores.map((s) => `<li><span class="flex justify-between gap-4"><span>${s.nombre}</span><span class="font-medium text-tinta tabular-nums">${s.valor} %</span></span>
            <span class="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-relleno-2"><span class="relleno-barra" style="width:${s.valor}%"></span></span></li>`).join('')}
        </ul>
      </div>
    </div>
    </div>`;

  const q = (s: string) => el.querySelector<HTMLElement>(s)!;
  const [tarjeta, grafica, eje, anios] = [q('[data-tarjeta]'), q('[data-grafica]'), q('[data-eje]'), q('[data-anios]')];
  const valor = q('[data-valor]'), unidad = q('[data-unidad]'), detalle = q('[data-cambio]');
  const nombre = q('[data-nombre]');
  let actual = cifras[0]!;

  /** Escribe el valor de un año; sin año, el último y su cambio. */
  const escribir = (i?: number) => {
    const n = i ?? actual.serie.length - 1;
    valor.textContent = actual.prefijo + numero(actual.serie[n]!, actual.decimales);
    unidad.textContent = actual.unidad;
    detalle.textContent = i === undefined ? `${anio(actual, n)} · ${cambio(actual)}` : `Valor de ${anio(actual, n)}`;
  };

  function elegir(id: string) {
    actual = cifras.find((c) => c.id === id)!;
    const m = marcas(Math.min(...actual.serie), Math.max(...actual.serie));
    const min = m[0]!, max = m.at(-1)!;
    const alto = (v: number) => ((v - min) / (max - min)) * 100;
    const paso = m[1]! - min;
    const decimales = Number.isInteger(paso) ? 0 : 1;
    cambiar(nombre, actual.nombre);
    escribir();
    eje.innerHTML = m.map((v) => `<span class="absolute right-0 translate-y-1/2" style="bottom:${alto(v)}%">${numero(v, decimales)}</span>`).join('');
    const d = trazo(actual.serie, min, max);
    grafica.innerHTML = `${m.map((v) => `<span class="absolute inset-x-0 border-t border-linea" style="bottom:${alto(v)}%"></span>`).join('')}
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" class="absolute inset-0 size-full overflow-visible text-tinta" aria-hidden="true">
        ${min === 0 ? `<path d="${d}L100 100L0 100Z" fill="rgb(255 255 255 / 0.06)" />` : ''}<path class="linea" d="${d}" /></svg>
      <span data-guia class="absolute inset-y-0 w-px bg-tinta-3 opacity-0"></span>
      <span data-punto class="absolute size-2.5 -translate-x-1/2 translate-y-1/2 rounded-full bg-tinta ring-2 ring-panel"></span>`;
    grafica.setAttribute('aria-label', `${actual.nombre}, ${anio(actual, 0)} a ${ULTIMO_ANIO}: ${actual.serie.map((v, i) => `${anio(actual, i)}, ${completo(actual, v)}`).join('; ')}. Datos de ejemplo.`);
    const punto = grafica.querySelector<HTMLElement>('[data-punto]')!, guia = grafica.querySelector<HTMLElement>('[data-guia]')!;
    const apuntar = (i?: number) => {
      const n = i ?? actual.serie.length - 1;
      punto.style.left = guia.style.left = `${(n / (actual.serie.length - 1)) * 100}%`;
      punto.style.bottom = `${alto(actual.serie[n]!)}%`;
      guia.classList.toggle('opacity-0', i === undefined);
      escribir(i);
    };
    apuntar();
    grafica.onpointermove = grafica.onpointerdown = (e) => {
      const r = grafica.getBoundingClientRect();
      const x = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
      apuntar(Math.round(x * (actual.serie.length - 1)));
    };
    grafica.onpointerleave = () => apuntar();
    descubre(grafica.querySelector('svg')!);
    const ultimo = actual.serie.length - 1;
    anios.innerHTML = [0, Math.round(ultimo / 2), ultimo].map((i) => `<span class="absolute" style="left:${(i / ultimo) * 100}%;transform:translateX(-${i === 0 ? 0 : i === ultimo ? 100 : 50}%)">${anio(actual, i)}</span>`).join('');
    for (const b of el.querySelectorAll<HTMLElement>('[data-cifra]')) b.setAttribute('aria-pressed', String(b.dataset.cifra === id));
  }

  const pestanas = [...el.querySelectorAll<HTMLElement>('[role=tab]')];
  const seccion = q('#seccion'), marca = q('[data-marca]');
  // Cada pestaña recuerda la cifra que se estaba mirando.
  const recordada = PESTANAS.map((p) => p.cifras[0]!);
  let abierta = -1;
  const subrayar = () => {
    marca.style.width = `${pestanas[abierta]!.offsetWidth}px`;
    marca.style.transform = `translateX(${pestanas[abierta]!.offsetLeft}px)`;
  };
  function abrir(i: number) {
    if (i === abierta) return;
    const primera = abierta < 0;
    abierta = i;
    pestanas.forEach((b, n) => {
      b.setAttribute('aria-selected', String(n === i));
      b.tabIndex = n === i ? 0 : -1;
    });
    seccion.setAttribute('aria-labelledby', `pestana-${i}`);
    subrayar();
    for (const f of el.querySelectorAll<HTMLElement>('[data-cifra]')) f.hidden = !PESTANAS[i]!.cifras.includes(f.dataset.cifra!);
    q('[data-sectores]').hidden = PESTANAS[i]!.nombre !== 'Economía';
    elegir(recordada[i]!);
    if (primera) return;
    llega(q('[data-fichas]'), 1);
    pestanas[i]!.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    // La barra sigue fija: la sección nueva empieza desde el principio.
    if (el.getBoundingClientRect().top < 0) el.scrollIntoView();
  }
  pestanas.forEach((b, i) => b.addEventListener('click', () => abrir(i)));
  q('[role=tablist]').addEventListener('keydown', (e) => {
    const n = pestanas.length;
    const i = { ArrowRight: (abierta + 1) % n, ArrowLeft: (abierta + n - 1) % n, Home: 0, End: n - 1 }[e.key];
    if (i === undefined) return;
    e.preventDefault();
    abrir(i);
    pestanas[i]!.focus();
  });
  // Mide de nuevo al mostrarse, al cargar la letra o al cambiar el ancho.
  const medidor = new ResizeObserver(subrayar);
  for (const b of pestanas) medidor.observe(b);

  el.addEventListener('click', (e) => {
    const id = (e.target as Element).closest<HTMLElement>('[data-cifra]')?.dataset.cifra;
    if (!id) return;
    recordada[abierta] = id;
    elegir(id);
    // La gráfica está arriba: si no se ve, se sube hasta ella.
    if (tarjeta.getBoundingClientRect().top < 52) tarjeta.scrollIntoView({ behavior: reducido() ? 'auto' : 'smooth' });
  });
  abrir(0);
  return el;
}
