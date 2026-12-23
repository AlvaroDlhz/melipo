import { bandera, escudo } from '../simbolos';
import { CAMPO, seguro } from './base';
import { enDepartamento, nombreDepto, regiones } from './territorio';

// Quién dibujó cada bandera y escudo. La lista pesa, así que se baja solo al abrirla
// y se muestra un departamento a la vez.
type Credito = [autor: string, licencia: string, urlLicencia: string, pagina: string];
type Creditos = Record<string, Credito>;

const deptos = regiones.flatMap((r) => r.deptos).map((c) => ({ codigo: c, nombre: nombreDepto(c) })).sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));

const enlace = (url: string, texto: string, sobre: string) =>
  url.startsWith('https://') ? `<a class="enlace" href="${seguro(url)}" target="_blank" rel="noreferrer">${seguro(texto)}<span class="sr-only">, ${seguro(sobre)} (otra pestaña)</span></a>` : seguro(texto);

// Algunas fichas de Commons no dan un nombre, sino que mandan a ver el historial.
const autor = (a: string) => !a ? 'sin autor indicado' : a.startsWith('See File history') ? 'varias personas' : a.replace(/\.+$/, '');

const fila = (creditos: Creditos, codigo: string, nombre: string) => {
  const partes = (['bandera', 'escudo'] as const).flatMap((que) => {
    // Bogotá se guarda una sola vez, como departamento.
    const c = creditos[`${que}/${codigo === '11001' ? '11' : codigo}`];
    if (!c) return [];
    const rotulo = que === 'bandera' ? 'Bandera' : 'Escudo';
    return [`<li class="flex items-start gap-3"><span class="flex h-6 w-9 shrink-0 items-center justify-center">${que === 'bandera' ? bandera(codigo, 'h-6 w-9') : escudo(codigo, 'size-6')}</span>
      <span class="min-w-0 flex-1 wrap-anywhere">${enlace(c[3], rotulo, `de ${nombre}`)}: ${seguro(autor(c[0]))}. ${enlace(c[2], c[1] === 'Public domain' ? 'Dominio público' : c[1], `licencia de este dibujo de ${nombre}`)}.</span></li>`];
  });
  return partes.length ? `<li class="min-w-0"><p class="text-base font-semibold text-tinta">${seguro(nombre)}</p><ul class="mt-1.5 space-y-1.5">${partes.join('')}</ul></li>` : '';
};
const lista = (creditos: Creditos, lugares: { codigo: string; nombre: string }[]) => {
  const filas = lugares.map((l) => fila(creditos, l.codigo, l.nombre)).join('');
  return filas ? `<ul class="mt-4 grid grid-cols-[repeat(auto-fill,minmax(min(100%,21rem),1fr))] gap-x-6 gap-y-5">${filas}</ul>` : '<p class="mt-4 text-base">Todavía no hay banderas ni escudos de estos municipios.</p>';
};

export function panelCreditos(): HTMLElement {
  const el = document.createElement('section');
  el.className = 'tarjeta mt-6 p-5';
  el.innerHTML = `<h3 class="text-lg font-semibold">Banderas y escudos</h3>
    <p class="mt-1 max-w-[110ch] text-base">Vienen de Wikimedia Commons, una colección libre en internet. Los dibujaron personas voluntarias, así que pueden ser algo distintos de los oficiales.</p>
    <details class="mt-2"><summary class="flex min-h-11 items-center text-base font-medium text-tinta underline underline-offset-4">Ver quién dibujó cada uno</summary><div data-creditos></div></details>`;
  const detalles = el.querySelector('details')!, dentro = el.querySelector<HTMLElement>('[data-creditos]')!;
  let estado: 'nada' | 'cargando' | 'listo' = 'nada';

  async function cargar() {
    if (estado !== 'nada') return;
    estado = 'cargando';
    dentro.innerHTML = '<p role="status" class="py-3 text-base text-tinta-3">Cargando la lista…</p>';
    let creditos: Creditos;
    try {
      const r = await fetch('./simbolos/creditos.json');
      if (!r.ok) throw new Error(String(r.status));
      creditos = await r.json() as Creditos;
    } catch {
      estado = 'nada';
      dentro.innerHTML = '<div role="alert" class="py-3"><p class="text-base text-tinta">No se pudo cargar la lista. Revisa tu conexión.</p><button type="button" class="boton mt-3 min-h-11">Intentar de nuevo</button></div>';
      return;
    }
    estado = 'listo';
    dentro.innerHTML = `<label for="creditos-depto" class="mt-2 mb-1.5 block text-base font-medium text-tinta">Qué lugares ver</label>
      <div class="flex sm:max-w-md"><select id="creditos-depto" class="${CAMPO}"><option value="">Colombia y sus departamentos</option>
        ${deptos.filter((d) => d.codigo !== '11').map((d) => `<option value="${d.codigo}">Municipios de ${d.nombre}</option>`).join('')}</select></div><div data-filas></div>`;
    const elegido = dentro.querySelector('select')!, filas = dentro.querySelector<HTMLElement>('[data-filas]')!;
    const pintar = () => {
      filas.innerHTML = lista(creditos, elegido.value ? enDepartamento(elegido.value).map(({ codigo, nombre }) => ({ codigo, nombre })).sort((a, b) => a.nombre.localeCompare(b.nombre, 'es')) : [{ codigo: 'co', nombre: 'Colombia' }, ...deptos]);
    };
    elegido.addEventListener('change', pintar);
    pintar();
  }
  detalles.addEventListener('toggle', () => { if (detalles.open) void cargar(); });
  dentro.addEventListener('click', (e) => {
    if (!(e.target as Element).closest('button')) return;
    e.stopPropagation(); // los demás botones de Fuentes cambian los filtros
    void cargar().then(() => dentro.querySelector<HTMLElement>('button, select')?.focus());
  });
  return el;
}
