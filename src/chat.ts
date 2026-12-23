import { INICIALES, responder, type Contexto, type Destino, type Respuesta } from './asistente';
import { llega, reducido } from './movimiento';

const GLOBO = '<svg viewBox="0 0 24 24" class="size-5" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 4.5h14a1.5 1.5 0 0 1 1.5 1.5v9a1.5 1.5 0 0 1-1.5 1.5h-7L7.5 20v-3.5H5A1.5 1.5 0 0 1 3.5 15V6A1.5 1.5 0 0 1 5 4.5zM8 9h8M8 12.5h5" /></svg>';
const CERRAR = '<svg viewBox="0 0 16 16" class="size-4" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true"><path d="m4 4 8 8M12 4l-8 8" /></svg>';
const ENVIAR = '<svg viewBox="0 0 16 16" class="size-4" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 13V3M3.5 7.5 8 3l4.5 4.5" /></svg>';

const crear = <K extends keyof HTMLElementTagNameMap>(tipo: K, clase: string, texto = ''): HTMLElementTagNameMap[K] => {
  const el = document.createElement(tipo);
  el.className = clase;
  // Siempre como texto: lo que se escribe nunca se interpreta como HTML.
  el.textContent = texto;
  return el;
};

export function montarChat(generales: () => Map<string, number | null>, ir: (d: Destino) => void) {
  const raiz = document.createElement('div');
  raiz.innerHTML = `
    <button type="button" data-abrir aria-expanded="false" aria-controls="chat" class="boton-chat">${GLOBO}<span class="max-sm:sr-only">Pregúntale a Melipo</span></button>
    <section id="chat" role="dialog" aria-label="Chat de Melipo" hidden class="ventana-chat">
      <header class="flex items-start gap-3 border-b border-linea px-4 py-3">
        <div class="min-w-0 flex-1"><h2 class="text-base font-semibold">Pregúntale a Melipo</h2><p class="text-xs text-tinta-3">Simulación: responde con los datos de esta web, sin inteligencia artificial.</p></div>
        <button type="button" data-cerrar aria-label="Cerrar el chat" class="-mr-2 grid size-11 shrink-0 place-items-center rounded-control text-tinta-3 hover:bg-relleno hover:text-tinta">${CERRAR}</button>
      </header>
      <div data-mensajes role="log" aria-live="polite" class="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto overscroll-contain p-4"></div>
      <form class="flex items-center gap-2 border-t border-linea p-3">
        <input type="text" aria-label="Tu pregunta" placeholder="Escribe tu pregunta" autocomplete="off" maxlength="200" class="campo-chat" />
        <button type="submit" aria-label="Enviar" class="grid size-11 shrink-0 place-items-center rounded-control bg-primario text-sobre-primario transition-transform hover:bg-primario-2 active:scale-[0.97]">${ENVIAR}</button>
      </form>
    </section>`;
  document.body.append(raiz);
  const q = <T extends HTMLElement>(s: string) => raiz.querySelector<T>(s)!;
  const abrir = q('[data-abrir]'), ventana = q('#chat'), mensajes = q('[data-mensajes]'), campo = q<HTMLInputElement>('input');
  const contexto: Contexto = {};
  let espera = 0;

  const alFinal = () => (mensajes.scrollTop = mensajes.scrollHeight);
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
      const lista = crear('dl', 'divide-y divide-linea');
      for (const [a, b] of r.filas) {
        const fila = crear('div', 'flex justify-between gap-4 py-1.5');
        fila.append(crear('dt', 'text-tinta', a), crear('dd', 'text-right text-tinta-2 tabular-nums', b));
        lista.append(fila);
      }
      caja.append(lista);
    }
    if (r.enlaces?.length) {
      const grupo = crear('div', 'flex flex-col items-start gap-1');
      for (const e of r.enlaces) {
        if (e.url) {
          const a = crear('a', 'enlace py-1', e.texto);
          Object.assign(a, { href: e.url, target: '_blank', rel: 'noreferrer' });
          grupo.append(a);
        } else {
          const b = crear('button', 'boton', e.texto);
          b.type = 'button';
          b.addEventListener('click', () => {
            // En pantallas pequeñas el chat tapa la página: se cierra para verla.
            if (llena()) cerrar();
            ir(e.ir!);
          });
          grupo.append(b);
        }
      }
      caja.append(grupo);
    }
    poner(caja);
    if (r.sugerencias?.length) {
      const grupo = crear('div', 'flex flex-wrap gap-2');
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
    if (!mensajes.childElementCount) pintar({ texto: ['Hola. Pregúntame por un departamento, un tema, un cargo o un documento.'], sugerencias: INICIALES });
    campo.focus();
  });
  q('[data-cerrar]').addEventListener('click', cerrar);
  ventana.addEventListener('keydown', (e) => { if (e.key === 'Escape') cerrar(); });
  q('form').addEventListener('submit', (e) => {
    e.preventDefault();
    if (espera) return;
    preguntar(campo.value);
    campo.value = '';
  });
}
