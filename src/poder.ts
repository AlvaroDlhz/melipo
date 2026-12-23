import { aparece, llega, reducido } from './movimiento';
import { cargos, grupos, relaciones, type Cargo, type GrupoId } from './poder.datos';

const porId = new Map(cargos.map((c) => [c.id, c]));
const iniciales = (c: Cargo) => {
  const [a, b] = (c.persona ?? '').split(' ');
  return `${a?.[0] ?? ''}${b?.[0] ?? ''}`;
};
const GENTE = '<svg viewBox="0 0 16 16" class="size-1/2" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><circle cx="6" cy="5.5" r="2.5" /><path d="M1.5 13.5c0-2.5 2-4 4.5-4s4.5 1.5 4.5 4M10.5 3.2a2.5 2.5 0 0 1 0 4.6M12 9.9c1.6.6 2.5 1.8 2.5 3.6" /></svg>';
const retrato = (c: Cargo, clase: string) => `<span class="retrato ${clase}" aria-hidden="true">${c.persona ? iniciales(c) : GENTE}</span>`;

const nodo = (c: Cargo) => `<button type="button" data-cargo="${c.id}" class="nodo">
  ${retrato(c, 'size-8 text-xs')}<span class="min-w-0"><span class="block leading-tight font-medium text-tinta">${c.oficina}</span>${c.persona ? `<span class="mt-0.5 block text-xs text-tinta-3">${c.persona}</span>` : '<span class="mt-0.5 block text-xs text-tinta-3">Elige y vigila a quienes gobiernan</span>'}</span></button>`;

const tarjeta = (id: GrupoId) => {
  const g = grupos.find((x) => x.id === id)!;
  return `<section class="tarjeta p-3" aria-labelledby="grupo-${id}">
    <div class="relative z-2 mb-2 bg-panel px-1 pb-1"><h3 id="grupo-${id}" class="text-base font-semibold">${g.nombre}</h3><p class="text-xs text-tinta-3">${g.lema}</p></div>
    <div class="grid gap-2">${cargos.filter((c) => c.grupo === id).map(nodo).join('')}</div>
  </section>`;
};

export function crearPoder(): HTMLElement {
  const el = document.createElement('section');
  el.className = 'entra';
  el.innerHTML = `
    <div class="flex flex-wrap items-center gap-x-3 gap-y-2">
      <h2 class="text-xl leading-tight font-semibold">Cómo se organiza el poder en Colombia</h2>
      <span class="etiqueta">Nombres de ejemplo</span>
    </div>
    <p class="mt-2 max-w-prose text-tinta-3">Tres ramas se reparten el poder y otros órganos las vigilan, para que nadie lo tenga todo. Elige un cargo para ver qué hace y con quién se conecta.</p>

    <div class="mt-5 grid grid-cols-[minmax(0,1fr)] items-start gap-4 xl:grid-cols-[minmax(0,1fr)_22rem]">
      <div data-esquema class="relative grid gap-4">
        <svg data-lineas class="pointer-events-none absolute inset-0 z-1 hidden size-full text-tinta-2 lg:block" aria-hidden="true">
          <defs><marker id="flecha-poder" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="8" markerHeight="8" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path d="M0 .5 7.5 4 0 7.5z" fill="currentColor" /></marker></defs>
          <g></g>
        </svg>
        <div class="mx-auto w-full sm:w-80">${nodo(porId.get('ciudadania')!)}</div>
        <div class="grid gap-4 lg:grid-cols-3 lg:gap-8">${tarjeta('ejecutiva')}${tarjeta('legislativa')}${tarjeta('judicial')}</div>
        <div class="grid gap-4 lg:grid-cols-2 lg:gap-8">${tarjeta('control')}${tarjeta('electoral')}</div>
      </div>
      <div data-perfil class="tarjeta scroll-mt-4 p-4 sm:p-5 xl:sticky xl:top-6 xl:max-h-[calc(100dvh-3rem)] xl:overflow-y-auto"></div>
    </div>
    <p class="mt-6 text-xs text-tinta-3">Funciones resumidas de la <a class="enlace" href="http://www.secretariasenado.gov.co/constitucion-politica" target="_blank" rel="noreferrer">Constitución Política de 1991</a>. Es una versión simplificada: faltan entidades y excepciones. Las personas son inventadas.</p>`;

  const q = <T extends Element>(s: string) => el.querySelector<T>(s)!;
  const esquema = q<HTMLElement>('[data-esquema]'), perfil = q<HTMLElement>('[data-perfil]');
  const lineas = q<SVGGElement>('[data-lineas] g');
  const nodos = new Map([...el.querySelectorAll<HTMLElement>('.nodo')].map((n) => [n.dataset.cargo!, n]));
  let elegido = '';

  /** Una línea por cada cargo conectado, con flecha hacia quien recibe la acción. */
  function trazar(animar: boolean) {
    const marco = esquema.getBoundingClientRect();
    if (!marco.width) return;
    const caja = (id: string) => {
      const b = nodos.get(id)!.getBoundingClientRect();
      return { izq: b.left - marco.left, der: b.right - marco.left, y: b.top - marco.top + b.height / 2 };
    };
    const a = caja(elegido);
    const vecinos = new Map<string, { va: boolean; viene: boolean }>();
    for (const r of relaciones) {
      if (r.de !== elegido && r.a !== elegido) continue;
      const otro = r.de === elegido ? r.a : r.de;
      const v = vecinos.get(otro) ?? { va: false, viene: false };
      if (r.de === elegido) v.va = true;
      else v.viene = true;
      vecinos.set(otro, v);
    }
    lineas.innerHTML = [...vecinos].map(([id, { va, viene }]) => {
      const b = caja(id);
      let d: string;
      if (b.izq >= a.der) d = curva(a.der, a.y, b.izq, b.y);
      else if (b.der <= a.izq) d = curva(a.izq, a.y, b.der, b.y);
      else {
        // Uno encima del otro: la línea rodea por el lado que comparten.
        const lado = Math.min(a.izq, b.izq) - 16;
        d = `M${a.izq} ${a.y}C${lado} ${a.y} ${lado} ${b.y} ${b.izq} ${b.y}`;
      }
      return `<path d="${d}" class="conexion" ${va ? 'marker-end="url(#flecha-poder)"' : ''} ${viene ? 'marker-start="url(#flecha-poder)"' : ''} />`;
    }).join('');
    if (animar) aparece(lineas);
  }
  const curva = (x1: number, y1: number, x2: number, y2: number) => {
    const m = (x1 + x2) / 2;
    return `M${x1} ${y1}C${m} ${y1} ${m} ${y2} ${x2} ${y2}`;
  };

  function pintarPerfil(c: Cargo) {
    const fila = (id: string, accion: string) => `<li><button type="button" data-ir="${id}" class="fila flex w-full items-center gap-3 px-2 py-2 text-left">
      ${retrato(porId.get(id)!, 'size-7 text-[11px]')}<span class="min-w-0"><span class="block text-xs text-tinta-3">${accion}</span><span class="block font-medium text-tinta">${porId.get(id)!.oficina}</span></span></button></li>`;
    const hace = relaciones.filter((r) => r.de === c.id).map((r) => fila(r.a, r.accion));
    // Al revés, primero quién y luego qué hace.
    const recibe = relaciones.filter((r) => r.a === c.id).map((r) => `<li><button type="button" data-ir="${r.de}" class="fila flex w-full items-center gap-3 px-2 py-2 text-left">
      ${retrato(porId.get(r.de)!, 'size-7 text-[11px]')}<span class="min-w-0"><span class="block font-medium text-tinta">${porId.get(r.de)!.oficina}</span><span class="block text-xs text-tinta-3">${r.accion} ${c.oficina}</span></span></button></li>`);
    const grupo = grupos.find((g) => g.id === c.grupo)?.nombre ?? 'Origen del poder';
    const lista = (titulo: string, filas: string[]) => (filas.length ? `<h4 class="mt-5 font-medium text-tinta">${titulo}</h4><ul class="-mx-2 mt-1">${filas.join('')}</ul>` : '');
    perfil.innerHTML = `
      <button type="button" data-volver class="boton mb-4 xl:hidden">Volver al esquema</button>
      <div class="flex items-center gap-3">${retrato(c, 'size-14 text-lg')}<div class="min-w-0">
        <p class="text-xs text-tinta-3">${grupo}</p>
        <h3 tabindex="-1" class="text-lg leading-tight font-semibold outline-none">${c.persona ?? c.oficina}</h3>
        ${c.cargo ? `<p class="text-tinta-2">${c.cargo}</p>` : ''}</div></div>
      <p class="mt-4 text-base text-tinta">${c.objetivo}</p>
      ${c.llega ? `<dl class="mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1"><dt class="text-tinta-3">Cómo llega</dt><dd>${c.llega}</dd><dt class="text-tinta-3">Periodo</dt><dd>${c.periodo}</dd></dl>` : ''}
      <h4 class="mt-5 font-medium text-tinta">Qué hace</h4>
      <ul class="mt-2 list-disc space-y-1 pl-4 marker:text-adorno">${c.tareas.map((t) => `<li>${t}</li>`).join('')}</ul>
      ${lista('Lo que hace frente a otros', hace)}
      ${lista('Lo que hacen otros', recibe)}`;
    perfil.scrollTop = 0;
  }

  function elegir(id: string) {
    const primera = !elegido;
    elegido = id;
    const conectados = new Set(relaciones.flatMap((r) => (r.de === id ? [r.a] : r.a === id ? [r.de] : [])));
    for (const [n, b] of nodos) {
      b.setAttribute('aria-pressed', String(n === id));
      b.classList.toggle('conectado', conectados.has(n));
      b.classList.toggle('lejano', n !== id && !conectados.has(n));
    }
    pintarPerfil(porId.get(id)!);
    trazar(!primera);
    if (!primera) for (const x of perfil.children) llega(x, 1);
  }

  const apilado = () => perfil.getBoundingClientRect().top >= esquema.getBoundingClientRect().bottom;
  const suave = () => ({ behavior: reducido() ? 'auto' : 'smooth' }) as const;
  el.addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLElement>('button');
    if (!b) return;
    if (b.dataset.volver !== undefined) {
      const n = nodos.get(elegido)!;
      n.focus({ preventScroll: true });
      n.scrollIntoView({ block: 'center', ...suave() });
      return;
    }
    const id = b.dataset.cargo ?? b.dataset.ir;
    if (!id) return;
    elegir(id);
    // Con el perfil debajo del esquema hay que llevar hasta él; al lado, no.
    if (apilado()) perfil.scrollIntoView({ block: 'start', ...suave() });
    if (b.dataset.ir || apilado()) q<HTMLElement>('[data-perfil] h3').focus({ preventScroll: true });
  });

  elegir('presidencia');
  // También se dibuja al mostrarse la vista y al cambiar el ancho.
  new ResizeObserver(() => trazar(false)).observe(esquema);
  return el;
}
