import { INICIALES, responder, type Contexto, type Destino, type Respuesta } from './asistente';
import { llega, reducido } from './movimiento';
import { FLECHA } from './secciones/base';

const GLOBO = '<svg viewBox="0 0 24 24" class="size-5" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 4.5h14a1.5 1.5 0 0 1 1.5 1.5v9a1.5 1.5 0 0 1-1.5 1.5h-7L7.5 20v-3.5H5A1.5 1.5 0 0 1 3.5 15V6A1.5 1.5 0 0 1 5 4.5zM8 9h8M8 12.5h5" /></svg>';
const CERRAR = '<svg viewBox="0 0 16 16" class="size-4" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true"><path d="m4 4 8 8M12 4l-8 8" /></svg>';
const ENVIAR = '<svg viewBox="0 0 16 16" class="size-4" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 13V3M3.5 7.5 8 3l4.5 4.5" /></svg>';

const NUEVA = '<svg viewBox="0 0 16 16" class="size-4" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13 8a5 5 0 1 1-1.6-3.7M13 2.5v2.8h-2.8" /></svg>';

const crear = <K extends keyof HTMLElementTagNameMap>(tipo: K, clase: string, texto = ''): HTMLElementTagNameMap[K] => {
  const el = document.createElement(tipo);
  el.className = clase;
  // Siempre como texto: lo que se escribe nunca se interpreta como HTML.
  el.textContent = texto;
  return el;
};

export function montarChat(generales: () => Map<string, number | null>, ir: (d: Destino) => void, donde: (d: Destino) => string[]) {
  const raiz = document.createElement('div');
  raiz.innerHTML = `
    <button type="button" data-abrir aria-expanded="false" aria-controls="chat" class="boton-chat">${GLOBO}<span class="max-sm:sr-only">Pregúntale a Melipo</span></button>
    <section id="chat" role="dialog" aria-label="Chat de Melipo" hidden class="ventana-chat">
      <header class="flex h-14 shrink-0 items-center gap-3 border-b border-linea pr-2 pl-4">
        <img src="./icono.svg" alt="" class="size-7" />
        <h2 class="truncate text-base font-semibold">Pregúntale a Melipo</h2><span class="etiqueta">Simulación</span>
        <button type="button" data-nueva hidden class="accion-chat ml-auto">${NUEVA}<span class="max-sm:sr-only">Empezar de nuevo</span></button>
        <button type="button" data-cerrar aria-label="Cerrar el chat" class="accion-chat w-11 justify-center px-0 [[hidden]+&]:ml-auto">${CERRAR}</button>
      </header>
      <div data-rollo class="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        <div data-inicio class="columna-chat grid min-h-full content-center gap-6 py-8">
          <div class="text-center"><p class="text-2xl leading-tight font-semibold tracking-tight text-tinta">¿Qué quieres saber de Colombia?</p>
            <p class="mx-auto mt-2 max-w-md text-base text-tinta-3">Pregunta por un departamento, un tema, un cargo o un documento.</p></div>
          <ul class="grid grid-cols-[minmax(0,1fr)] gap-2 sm:grid-cols-2">${INICIALES.map((s) => `<li class="grid"><button type="button" data-pregunta class="ficha flex min-h-14 items-center justify-between gap-3 px-4 py-3 text-left text-base text-tinta"><span>${s}</span>${FLECHA}</button></li>`).join('')}</ul>
        </div>
        <div data-mensajes role="log" aria-live="polite" class="columna-chat flex flex-col gap-6 py-6" hidden></div>
      </div>
      <div class="columna-chat shrink-0 pt-2 pb-3">
        <form class="escribir-chat">
          <textarea rows="1" aria-label="Tu pregunta" placeholder="Escribe tu pregunta" autocomplete="off" maxlength="200"></textarea>
          <button type="submit" aria-label="Enviar" disabled class="enviar-chat">${ENVIAR}</button>
        </form>
        <p class="mt-2 text-center text-xs text-tinta-3">Responde solo con los datos de esta web, sin inteligencia artificial.</p>
      </div>
    </section>`;
  document.body.append(raiz);
  const q = <T extends HTMLElement>(s: string) => raiz.querySelector<T>(s)!;
  const abrir = q('[data-abrir]'), ventana = q('#chat'), mensajes = q('[data-mensajes]'), campo = q<HTMLTextAreaElement>('textarea');
  const rollo = q('[data-rollo]'), bienvenida = q('[data-inicio]'), nueva = q('[data-nueva]'), enviar = q<HTMLButtonElement>('[type=submit]');
  let contexto: Contexto = {};
  let espera = 0;

  const alFinal = () => (rollo.scrollTop = rollo.scrollHeight);
  function poner(el: HTMLElement) {
    mensajes.append(el);
    llega(el, 1);
    alFinal();
  }

  function pintar(r: Respuesta) {
    const caja = crear('div', 'mensaje');
    if (r.ejemplo) caja.append(crear('span', 'etiqueta self-start', 'Datos de ejemplo'));
    for (const t of r.texto) caja.append(crear('p', '', t));
    if (r.filas) {
      const lista = crear('dl', 'tarjeta divide-y divide-linea px-4');
      for (const [a, b] of r.filas) {
        const fila = crear('div', 'flex justify-between gap-4 py-2.5');
        fila.append(crear('dt', 'text-tinta', a), crear('dd', 'text-right text-tinta-2 tabular-nums', b));
        lista.append(fila);
      }
      caja.append(lista);
    }
    const sitios = (r.enlaces ?? []).filter((e) => e.ir), fuera = (r.enlaces ?? []).filter((e) => e.url);
    if (sitios.length) {
      const grupo = crear('div', 'grid gap-2');
      grupo.append(crear('p', 'text-sm text-tinta-3', sitios.length === 1 ? 'Míralo tú en Melipo:' : 'Míralo tú en Melipo, en estos sitios:'));
      for (const e of sitios) {
        const b = crear('button', 'ficha sitio-chat');
        b.type = 'button';
        const pasos = donde(e.ir!), camino = crear('span', 'sitio-ruta');
        for (const p of pasos) camino.append(crear('span', '', p));
        const texto = crear('span', 'min-w-0 flex-1');
        texto.append(crear('span', 'block font-medium text-tinta', e.texto), camino);
        b.append(texto);
        b.insertAdjacentHTML('beforeend', FLECHA);
        // El chat se cierra para ver el sitio entero; la conversación sigue ahí al volver a abrirlo.
        b.addEventListener('click', () => {
          cerrar();
          ir(e.ir!);
        });
        grupo.append(b);
      }
      caja.append(grupo);
    }
    if (fuera.length) {
      const grupo = crear('div', 'flex flex-wrap gap-x-5 gap-y-1');
      for (const e of fuera) {
        const a = crear('a', 'enlace py-1 text-sm', e.texto);
        Object.assign(a, { href: e.url, target: '_blank', rel: 'noreferrer' });
        grupo.append(a);
      }
      caja.append(grupo);
    }
    poner(caja);
    if (r.sugerencias?.length) {
      const grupo = crear('div', 'flex flex-wrap gap-2 sm:pl-10');
      grupo.dataset.sugerencias = '';
      for (const s of r.sugerencias) {
        const b = crear('button', 'sugerencia', s);
        b.type = 'button';
        b.addEventListener('click', () => {
          preguntar(s);
          campo.focus();
        });
        grupo.append(b);
      }
      poner(grupo);
    }
  }

  function preguntar(texto: string) {
    if (!texto.trim() || espera) return;
    bienvenida.hidden = true;
    mensajes.hidden = nueva.hidden = false;
    // Las sugerencias son de la última respuesta: al seguir, se retiran.
    mensajes.querySelector('[data-sugerencias]')?.remove();
    poner(crear('p', 'mensaje propio', texto.trim()));
    const puntos = crear('div', 'mensaje escribiendo');
    puntos.setAttribute('aria-label', 'Buscando en Melipo');
    puntos.innerHTML = '<span></span><span></span><span></span>';
    poner(puntos);
    espera = window.setTimeout(() => {
      espera = 0;
      puntos.remove();
      pintar(responder(texto, generales(), contexto));
    }, reducido() ? 0 : 600);
  }

  const llena = () => matchMedia('(width < 40rem)').matches;
  const app = document.getElementById('app')!;
  function cerrar() {
    ventana.hidden = true;
    abrir.hidden = false;
    abrir.setAttribute('aria-expanded', 'false');
    app.inert = false;
    abrir.focus();
  }
  abrir.addEventListener('click', () => {
    ventana.hidden = false;
    abrir.hidden = true;
    abrir.setAttribute('aria-expanded', 'true');
    app.inert = llena();
    llega(ventana, 1);
    campo.focus();
  });
  q('[data-cerrar]').addEventListener('click', cerrar);
  bienvenida.addEventListener('click', (e) => {
    const b = (e.target as Element).closest('[data-pregunta]');
    if (!b) return;
    preguntar(b.textContent!.trim());
    campo.focus();
  });
  nueva.addEventListener('click', () => {
    clearTimeout(espera);
    espera = 0;
    contexto = {};
    mensajes.replaceChildren();
    mensajes.hidden = nueva.hidden = true;
    bienvenida.hidden = false;
    rollo.scrollTop = 0;
    llega(bienvenida, -1);
    campo.focus();
  });
  // Crece con lo escrito. Intro envía; Mayús + Intro baja de línea.
  const ajustar = () => {
    campo.style.height = 'auto';
    campo.style.height = `${campo.scrollHeight}px`;
    enviar.disabled = !campo.value.trim();
  };
  campo.addEventListener('input', ajustar);
  campo.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' || e.shiftKey || e.isComposing) return;
    e.preventDefault();
    q<HTMLFormElement>('form').requestSubmit();
  });
  ventana.addEventListener('keydown', (e) => { if (e.key === 'Escape') cerrar(); });
  q('form').addEventListener('submit', (e) => {
    e.preventDefault();
    if (espera) return;
    preguntar(campo.value);
    campo.value = '';
    ajustar();
  });
}
