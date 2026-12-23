import { cifras, sectores, ULTIMO_ANIO, type Cifra } from './ejemplo';
import { cambiar, descubre, reducido } from './movimiento';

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

export function crearPanorama(): HTMLElement {
  const el = document.createElement('section');
  el.className = 'entra';
  const grupos = [...new Set(cifras.map((c) => c.grupo))];
  el.innerHTML = `
    <div class="flex flex-wrap items-center gap-x-3 gap-y-2">
      <h2 class="text-xl leading-tight font-semibold">Panorama de Colombia</h2>
      <span class="rounded-[5px] border border-linea-2 px-2 py-0.5 text-xs font-medium text-tinta-2">Datos de ejemplo</span>
    </div>
    <p class="mt-2 max-w-prose text-tinta-3">Todo el país en una sola vista. Estas cifras son inventadas para probar el diseño; las oficiales vendrán después.</p>

    <div class="mt-5 grid grid-cols-[minmax(0,1fr)] gap-4 xl:grid-cols-[minmax(0,1fr)_22rem]">
      <div data-tarjeta class="tarjeta scroll-mt-4 p-4 sm:p-5">
        <h3 data-nombre class="text-tinta-3"></h3>
        <p class="mt-1 flex flex-wrap items-baseline gap-x-2"><span data-valor class="text-[44px] leading-none font-semibold tracking-tight text-tinta tabular-nums"></span><span data-unidad class="text-base text-tinta-2"></span></p>
        <p data-cambio class="mt-2 text-tinta-3"></p>
        <div class="mt-6 grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 text-xs text-tinta-3 tabular-nums">
          <div data-eje class="relative w-10"></div>
          <div data-grafica class="relative h-56" role="img"></div>
          <div data-anios class="relative col-start-2 mt-2 h-4"></div>
        </div>
      </div>
      <div class="tarjeta p-4 sm:p-5">
        <h3 class="text-base font-semibold">De dónde sale el PIB</h3>
        <ul class="mt-4 space-y-4">
          ${sectores.map((s) => `<li><span class="flex justify-between gap-4"><span>${s.nombre}</span><span class="font-medium text-tinta tabular-nums">${s.valor} %</span></span>
            <span class="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-relleno-2"><span class="relleno-barra" style="width:${s.valor}%"></span></span></li>`).join('')}
        </ul>
      </div>
    </div>

    ${grupos.map((g) => `<h3 class="mt-8 text-base font-semibold">${g}</h3>
      <div class="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-[repeat(auto-fill,minmax(12rem,1fr))]">
        ${cifras.filter((c) => c.grupo === g).map((c) => `<button type="button" data-cifra="${c.id}" class="ficha flex flex-col p-3 text-left sm:p-4">
          <span class="text-tinta-3">${c.nombre}</span>
          <span class="mt-1 text-xl leading-tight font-semibold tracking-tight text-tinta tabular-nums">${c.prefijo}${numero(c.serie.at(-1)!, c.decimales)}${c.unidad === '%' ? ' %' : ''}</span>
          <span class="text-xs text-tinta-3">${c.unidad === '%' ? '' : c.unidad}</span>
          <span class="mt-auto pt-1 text-xs text-tinta-2">${cambio(c)}</span>
          ${chispa(c)}
        </button>`).join('')}
      </div>`).join('')}`;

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

  el.addEventListener('click', (e) => {
    const id = (e.target as Element).closest<HTMLElement>('[data-cifra]')?.dataset.cifra;
    if (!id) return;
    elegir(id);
    // La gráfica está arriba: si no se ve, se sube hasta ella.
    if (tarjeta.getBoundingClientRect().top < 0) tarjeta.scrollIntoView({ behavior: reducido() ? 'auto' : 'smooth' });
  });
  elegir(actual.id);
  return el;
}
