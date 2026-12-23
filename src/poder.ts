import { anteriores, ESTADOS, procesos } from './antecedentes';
import { llega } from './movimiento';
import { dibujarRetrato, personas, type Aspecto } from './personas';
import { credito, logo, oficinaDe, oficinas } from './logos';
import { ruta } from './ruta';
import { ayudas, cargos, grupos, historia, relaciones, type Cargo, type Grupo, type GrupoId, type Relacion } from './poder.datos';

// Una cosa a la vez: primero qué hace cada grupo, luego sus personas y al
// final una persona. Sin diagramas: cada paso se lee de arriba abajo.

const porId = new Map(cargos.map((c) => [c.id, c]));
const DIBUJOS: Record<GrupoId, string> = {
  ejecutiva: '<path d="M4 20h16M6 20V10m4 10V10m4 10V10m4 10V10M3.5 10h17L12 4z" />',
  legislativa: '<path d="M7 3h7l4 4v14H7zM14 3v4h4M10 12h5M10 16h5" />',
  judicial: '<path d="M12 4v16M8 20h8M5 7h14M5 7l-2.5 6h5zM19 7l-2.5 6h5zM2.5 13a2.5 2.5 0 0 0 5 0M16.5 13a2.5 2.5 0 0 0 5 0" />',
  control: '<circle cx="10.5" cy="10.5" r="6" /><path d="m15 15 5.5 5.5" />',
  electoral: '<path d="M4 12h16v8H4zM8 12V4h8v8M10.5 7.5l1.2 1.2L14 6.5" />',
};
const dibujo = (id: GrupoId, clase: string) =>
  `<svg viewBox="0 0 24 24" class="${clase}" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${DIBUJOS[id]}</svg>`;
const FLECHA = '<svg viewBox="0 0 16 16" class="size-4 shrink-0 text-tinta-3" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 4 4 4-4 4" /></svg>';
const marco = (a: Aspecto, clase: string) => `<span class="retrato overflow-hidden ${clase}">${dibujarRetrato(a)}</span>`;
const retrato = (c: Cargo, clase: string) => marco(personas[c.id]!.aspecto, clase);

// Las cinco miden lo mismo: los retratos van en una sola fila y los nombres, dentro.
function tarjetaGrupo(g: Grupo) {
  const suyos = cargos.filter((c) => c.grupo === g.id);
  return `<li class="grid min-w-0 sm:last:col-span-2 lg:col-span-2 lg:nth-[n+4]:col-span-3 xl:col-span-1!"><button type="button" data-grupo="${g.id}" class="ficha flex min-w-0 flex-col p-5 text-left 2xl:p-6">
  <span class="flex items-start justify-between gap-3">${dibujo(g.id, 'size-12 text-tinta')}${FLECHA}</span>
  <span class="mt-5 text-2xl leading-tight font-semibold tracking-tight text-tinta">${g.hace}</span>
  <span class="mt-1 text-base text-tinta-3">${g.nombre}</span>
  <span class="mt-4 text-base text-tinta-2">${g.resumen}</span>
  <span class="mt-2 text-base text-tinta-3">${g.ejemplo}</span>
  <span class="mt-auto block pt-5"><span class="flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-linea pt-4"><span class="flex -space-x-2">${suyos.map((c) => retrato(c, 'size-9 ring-2 ring-panel')).join('')}</span>
    <span class="text-tinta-3">${suyos.length} oficinas</span></span></span></button></li>`;
}

// La entrada son solo las tarjetas, en el centro de la pantalla: todo lo demás está dentro de cada una.
const inicio = () => `
  <h2 tabindex="-1" class="sr-only">Ramas del poder</h2>
  <ul class="grid grid-cols-[minmax(0,1fr)] content-center gap-3 sm:grid-cols-2 lg:-mb-20 lg:min-h-[calc(100dvh-4.75rem)] lg:grid-cols-6 xl:grid-cols-5">${grupos.map(tarjetaGrupo).join('')}</ul>`;

const recorridoLey = () => `
  <h3 class="mt-6 text-lg font-semibold">Así se hace una ley</h3>
  <ol class="tarjeta mt-3 grid grid-cols-[minmax(0,1fr)] gap-x-8 px-5 py-1 lg:grid-cols-2 2xl:grid-cols-3">
    ${historia.map((p, i) => `<li class="flex items-center gap-4 py-4"><span class="retrato size-9">${i + 1}</span>
      <span class="text-base"><strong class="font-semibold text-tinta">${p.quien}</strong> ${p.hace}</span></li>`).join('')}
  </ol>`;

function acudir(g: Grupo) {
  const suyas = ayudas.filter((a) => porId.get(a.cargo)!.grupo === g.id);
  return suyas.length ? `
  <h3 class="mt-6 text-lg font-semibold">Acude aquí si…</h3>
  <ul class="mt-3 grid grid-cols-[minmax(0,1fr)] gap-3 md:grid-cols-2 2xl:grid-cols-3">
    ${suyas.map((a) => `<li><button type="button" data-cargo="${a.cargo}" class="ficha flex w-full items-center gap-4 p-4 text-left">
      <span class="min-w-0 flex-1"><span class="block text-base text-tinta-2">${a.pasa}</span><span class="block text-base font-semibold text-tinta">${porId.get(a.cargo)!.oficina}</span></span>${FLECHA}</button></li>`).join('')}
  </ul>` : '';
}

// El logo identifica a la oficina, no a la persona inventada: por eso va aparte de las caras.
function lasOficinas(g: Grupo) {
  const suyas = oficinas.map((o) => ({ ...o, de: o.cargos.map((id) => porId.get(id)).filter((c) => c?.grupo === g.id) })).filter((o) => o.de.length);
  return suyas.length ? `
  <h3 class="mt-6 text-lg font-semibold">Los símbolos de estas oficinas</h3>
  <ul class="mt-3 grid grid-cols-[repeat(auto-fill,minmax(min(100%,20rem),1fr))] gap-3">
    ${suyas.map((o) => `<li class="tarjeta flex min-w-0 items-center gap-4 p-4">${logo('oficina', o.id, 'h-20 w-28 p-2')}
      <div class="min-w-0 flex-1"><p class="text-base leading-snug font-semibold text-tinta">${o.nombre}</p>${o.de.length > 1 ? `<p class="text-tinta-2">${o.de.map((c) => c!.oficina).join(', ')}</p>` : ''}
        <p class="mt-1 text-xs wrap-anywhere text-tinta-3">Logo: ${credito(o)}</p></div></li>`).join('')}
  </ul>` : '';
}

const camino = (pasos: string) => `<nav aria-label="Volver" class="mb-4 flex flex-wrap gap-2">${pasos}</nav>`;
const ATRAS = '<svg viewBox="0 0 16 16" class="size-4 shrink-0" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 4 6 8l4 4" /></svg>';

const pantallaGrupo = (g: Grupo) => `
  ${camino(`<button type="button" data-inicio class="boton min-h-11">${ATRAS}Volver a las ramas</button>`)}
  <h2 tabindex="-1" class="sr-only">${g.hace}</h2>
  <div class="flex items-center gap-4">${dibujo(g.id, 'size-10 shrink-0 text-tinta max-sm:hidden')}
    <p class="min-w-0 flex-1 text-base text-tinta-2"><strong class="block font-semibold text-tinta">${g.nombre}</strong>${g.resumen} Toca una persona para saber más.</p><span class="etiqueta self-start whitespace-nowrap">Personas inventadas</span></div>
  <ul class="mt-4 grid grid-cols-[repeat(auto-fit,minmax(min(100%,24rem),1fr))] gap-3">
    ${cargos.filter((c) => c.grupo === g.id).map((c) => `<li class="grid"><button type="button" data-cargo="${c.id}" class="ficha flex items-center gap-4 p-4 text-left">
      ${retrato(c, 'size-18')}
      <span class="min-w-0 flex-1"><span class="block text-lg leading-tight font-semibold text-tinta">${c.persona}</span>
        <span class="block text-tinta-2">${c.cargo} · ${c.oficina}</span>
        <span class="mt-1.5 block text-base text-tinta-2">${c.trabajo}</span></span>${FLECHA}</button></li>`).join('')}
  </ul>
  ${g.id === 'legislativa' ? recorridoLey() : ''}${acudir(g)}${lasOficinas(g)}
  <p class="mt-8 text-xs text-tinta-3">Explicación simplificada de la <a class="enlace" href="http://www.secretariasenado.gov.co/constitucion-politica" target="_blank" rel="noreferrer">Constitución de 1991</a>: faltan entidades y excepciones. Las personas son inventadas. Los símbolos son de cada oficina; Melipo no es una página del Estado.</p>`;

function pantallaCargo(c: Cargo) {
  const g = grupos.find((x) => x.id === c.grupo)!;
  const fila = (otro: string, texto: string) => {
    const o = porId.get(otro)!;
    return `<li><button type="button" data-cargo="${otro}" class="fila flex min-h-14 w-full items-center gap-3 px-3 py-2.5 text-left">${retrato(o, 'size-11')}
      <span class="min-w-0 flex-1 text-base">${texto}</span>${FLECHA}</button></li>`;
  };
  const negrita = (id: string) => `<strong class="font-semibold text-tinta">${porId.get(id)!.oficina}</strong>`;
  const sale = (r: Relacion) => fila(r.a, `${r.frase} ${negrita(r.a)}`);
  const entra = (r: Relacion) => fila(r.de, `${negrita(r.de)}: ${r.frase[0]!.toLowerCase()}${r.frase.slice(1)} ${c.oficina}`);
  const lista = (titulo: string, filas: string[]) =>
    filas.length ? `<section class="tarjeta p-2 pt-5"><h3 class="px-3 text-lg font-semibold">${titulo}</h3><ul class="mt-2">${filas.join('')}</ul></section>` : '';
  const de = (tipo: Relacion['tipo']) => relaciones.filter((r) => r.tipo === tipo && r.de === c.id);
  const a = (tipo: Relacion['tipo']) => relaciones.filter((r) => r.tipo === tipo && r.a === c.id);
  const p = personas[c.id]!;
  const puesto = (titulo: string, lugar: string, cuando: string) => `<li class="paso"><p class="text-base leading-snug font-semibold text-tinta">${titulo}</p>
    <p class="text-base text-tinta-2">${lugar}</p><p class="text-tinta-3 tabular-nums">${cuando}</p></li>`;
  const anios = (n: number) => `${n} ${n === 1 ? 'año' : 'años'}`;
  const bloque = (titulo: string, contenido: string) => `<section class="tarjeta p-5"><h3 class="text-lg font-semibold">${titulo}</h3>${contenido}</section>`;
  const casos = procesos[c.id] ?? [], suya = oficinaDe(c.id);
  const antecedentes = casos.length
    ? `<p class="mt-2 text-tinta-3">Una investigación no es una condena: nadie es culpable hasta que un juez lo decida.</p>
      <ul class="mt-3 divide-y divide-linea">${casos.map((x) => `<li class="py-3 last:pb-0"><span class="estado" data-estado="${x.estado}">${ESTADOS[x.estado].nombre}</span>
        <p class="mt-2 text-base leading-snug font-semibold text-tinta">${x.asunto}</p>
        <p class="text-base text-tinta-2">${x.detalle ?? ESTADOS[x.estado].significa}</p><p class="text-tinta-3">${x.quien}, ${x.anio}</p></li>`).join('')}</ul>`
    : '<p class="mt-2 text-base">No tiene procesos ni condenas en Melipo.</p>';
  const anterior = (aspecto: Aspecto, nombre: string, cuando: string, nota: string, condena?: string) => `<li class="flex items-start gap-3 py-3 first:pt-0 last:pb-0">${marco(aspecto, 'size-11')}
    <div class="min-w-0 flex-1"><p class="flex flex-wrap items-baseline justify-between gap-x-3"><span class="text-base font-semibold text-tinta">${nombre}</span><span class="text-tinta-2 tabular-nums">${cuando}</span></p>
      <p class="text-tinta-3">${nota}</p>${condena ? `<p class="mt-1.5"><span class="estado" data-estado="condena">${condena}</span></p>` : ''}</div></li>`;
  return `
    ${camino(`<button type="button" data-grupo="${g.id}" class="boton min-h-11">${ATRAS}Volver a «${g.hace}»</button>`)}
    <header class="tarjeta overflow-hidden">
      <div class="portada h-20 sm:h-28"></div>
      <div class="px-5 pb-5 sm:px-6">
        ${retrato(c, '-mt-14 size-28 ring-4 ring-panel sm:-mt-18 sm:size-36')}
        <div class="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1"><h2 tabindex="-1" class="text-2xl leading-tight font-semibold outline-none">${c.persona}</h2><span class="etiqueta">Persona inventada</span></div>
        <p class="mt-1 text-lg leading-snug text-tinta">${c.cargo} · ${c.oficina}</p>
        <p class="mt-1 text-base text-tinta-3">${p.nacio} · ${p.edad} años · Habla ${p.idiomas.toLowerCase()}</p>
      </div>
    </header>

    <div class="mt-3 grid grid-cols-[minmax(0,1fr)] items-start gap-3 md:grid-cols-[repeat(2,minmax(0,1fr))] 2xl:grid-cols-[repeat(3,minmax(0,1fr))]">
      <div class="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-3">
        ${bloque('Quién es', `<p class="mt-2 text-base">${p.acerca}</p>`)}
        ${bloque('Dónde ha trabajado', `<ol class="mt-4">${puesto(c.cargo, c.oficina, `${p.desde} – hoy`)}${p.trayectoria.map((t) => puesto(t.puesto, t.lugar, `${t.desde} – ${t.hasta} · ${anios(t.hasta - t.desde)}`)).join('')}</ol>`)}
        ${bloque('Qué estudió', `<ol class="mt-4">${p.estudios.map((e) => puesto(e.titulo, e.lugar, String(e.anio))).join('')}</ol>`)}
      </div>
      <div class="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-3">
        ${bloque('Su trabajo hoy', `${suya ? `<p class="mt-3 flex items-center gap-3 text-base font-medium text-tinta">${logo('oficina', suya.id, 'h-12 w-18 p-1.5')}<span class="min-w-0">${c.oficina}</span></p>` : ''}<p class="mt-2 text-base text-tinta">${c.trabajo}</p>
          <ul class="mt-3 list-disc space-y-1.5 pl-5 text-base marker:text-tinta-3">${c.tareas.map((t) => `<li>${t}</li>`).join('')}</ul>`)}
        ${bloque('¿Cómo llega al cargo?', `<p class="mt-2 text-base">${c.llega}</p><h3 class="mt-5 text-lg font-semibold">¿Cuánto tiempo dura?</h3><p class="mt-2 text-base">${c.dura}</p>`)}
        ${bloque('Procesos y condenas', antecedentes)}
      </div>
      <div class="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-3 items-start md:col-span-2 md:grid-cols-[repeat(2,minmax(0,1fr))] 2xl:col-span-1 2xl:grid-cols-[minmax(0,1fr)]">
        ${bloque('Quiénes estuvieron antes en este cargo', `<ol class="mt-4 divide-y divide-linea">${anterior(p.aspecto, c.persona, `${p.desde} – hoy`, 'Está en el cargo ahora')}${anteriores[c.id]!.map((x) => anterior(x.aspecto, x.nombre, `${x.desde} – ${x.hasta}`, x.salida, x.condena)).join('')}</ol>`)}
        ${lista('¿Quién vigila su trabajo?', a('vigila').map(entra))}
        ${lista('¿A quién vigila?', de('vigila').map(sale))}
        ${lista('¿A quién ayuda a elegir?', de('elige').map(sale))}
        ${lista('¿Con quién trabaja?', [...de('trabaja').map(sale), ...a('trabaja').map(entra)])}
      </div>
    </div>`;
}

export function crearPoder(): { el: HTMLElement; abrirCargo: (id: string) => void; reiniciar: () => void } {
  const el = document.createElement('section');
  el.className = 'entra';
  function ver(donde: { grupo?: string; cargo?: string }) {
    const c = donde.cargo ? porId.get(donde.cargo)! : undefined;
    const g = grupos.find((x) => x.id === (c?.grupo ?? donde.grupo));
    el.innerHTML = c ? pantallaCargo(c) : g ? pantallaGrupo(g) : inicio();
    ruta('poder', [
      ...(g ? [{ texto: g.hace, abrir: () => ir({ grupo: g.id }, -1) }] : []),
      ...(c ? [{ texto: c.persona, abrir: () => {} }] : []),
    ]);
  }
  /** Cada paso es como una página nueva: empieza arriba y con el foco en su título. */
  function ir(donde: Parameters<typeof ver>[0], desde: 1 | -1) {
    ver(donde);
    el.querySelector<HTMLElement>('h2')!.focus({ preventScroll: true });
    if (el.getBoundingClientRect().top < 0) el.scrollIntoView();
    for (const x of el.children) llega(x, desde);
  }
  ver({});
  el.addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLElement>('button');
    if (!b) return;
    // Avanzar llega desde abajo; volver, desde arriba.
    ir(b.dataset, b.closest('nav') ? -1 : 1);
  });
  return {
    el,
    reiniciar: () => ver({}),
    abrirCargo(id) {
      ir({ cargo: id }, 1);
      scrollTo(0, 0);
    },
  };
}
