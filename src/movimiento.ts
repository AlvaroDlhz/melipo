// Movimiento breve y sin rebotes: se entra frenando y se sale acelerando.
// Nada espera a una animación: el contenido ya es el nuevo y solo se mueve lo
// que se ve. Si algo cambia a mitad de camino, sigue desde donde iba.

export const reducido = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Una variable de `estilos.css`; las duraciones van en milisegundos. */
const variable = (nombre: string) => getComputedStyle(document.documentElement).getPropertyValue(nombre).trim();
const ms = (nombre: string) => {
  const v = variable(nombre);
  // Al compilar, 420ms puede quedar escrito como .42s.
  return (parseFloat(v) || 0) * (v.endsWith('ms') ? 1 : 1000);
};

/** Lo que acaba de aparecer llega desde abajo (`1`) o desde arriba (`-1`). */
export function llega(el: Element, desde: 1 | -1) {
  if (reducido()) return;
  el.animate([{ opacity: 0, transform: `translateY(${desde * 16}px)` }, { opacity: 1, transform: 'none' }], {
    duration: ms('--d-lenta'),
    easing: variable('--curva-entrada'),
  });
}

/** Deja en su sitio una copia muerta de lo que se va, que se desvanece. */
export function sale(el: HTMLElement) {
  if (reducido()) return;
  const copia = el.cloneNode(true) as HTMLElement;
  copia.inert = true;
  copia.setAttribute('aria-hidden', 'true');
  copia.classList.add('saliente');
  const listas = [...el.querySelectorAll('ol')].map((l) => l.scrollTop);
  el.after(copia);
  copia.querySelectorAll('ol').forEach((l, i) => (l.scrollTop = listas[i]!));
  const duracion = ms('--d-rapida');
  copia.animate([{ opacity: 1 }, { opacity: 0, transform: 'scale(0.98)' }], { duration: duracion, easing: 'ease-in', fill: 'forwards' });
  // Con reloj y no al acabar la animación: en segundo plano no avanza.
  setTimeout(() => copia.remove(), duracion);
}

export function aparece(el: Element) {
  if (reducido()) return;
  el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: ms('--d-base'), easing: variable('--curva-entrada') });
}

const cifras = new WeakMap<HTMLElement, { valor: number; cuadro: number }>();

/** Cambia un texto; si es distinto, entra con un fundido. */
export function cambiar(el: HTMLElement, texto: string) {
  const cifra = cifras.get(el);
  if (cifra) cancelAnimationFrame(cifra.cuadro);
  cifras.delete(el);
  if (el.textContent === texto) return;
  el.textContent = texto;
  aparece(el);
}

/** Lleva una cifra entera hasta su nuevo valor pasando por los intermedios. */
export function contar(el: HTMLElement, hasta: number) {
  const previa = cifras.get(el);
  if (!previa || reducido() || document.hidden) {
    cambiar(el, String(Math.round(hasta)));
    cifras.set(el, { valor: hasta, cuadro: 0 });
    return;
  }
  cancelAnimationFrame(previa.cuadro);
  const desde = previa.valor;
  const inicio = performance.now();
  const duracion = ms('--d-datos');
  const paso = (ahora: number) => {
    const x = Math.min(1, Math.max(0, (ahora - inicio) / duracion));
    previa.valor = desde + (hasta - desde) * (1 - (1 - x) ** 3);
    el.textContent = String(Math.round(previa.valor));
    if (x < 1) previa.cuadro = requestAnimationFrame(paso);
  };
  previa.cuadro = requestAnimationFrame(paso);
}

/** Pone las filas en su nuevo orden y las desliza desde donde se veían. */
export function reordenar(lista: HTMLElement, filas: HTMLElement[]) {
  if (filas.every((f, i) => lista.children[i] === f)) return;
  const animar = !reducido() && lista.offsetParent !== null;
  const antes = animar ? filas.map((f) => f.getBoundingClientRect()) : [];
  const foco = document.activeElement;
  const scroll = lista.scrollTop;
  lista.replaceChildren(...filas);
  lista.scrollTop = scroll;
  if (foco instanceof HTMLElement && lista.contains(foco)) foco.focus({ preventScroll: true });
  if (!animar) return;
  for (const f of filas) for (const a of f.getAnimations()) a.cancel();
  const despues = filas.map((f) => f.getBoundingClientRect());
  const opciones = { duration: ms('--d-datos'), easing: variable('--curva') };
  filas.forEach((f, i) => {
    const salto = antes[i]!.top - despues[i]!.top, lado = antes[i]!.left - despues[i]!.left;
    if (Math.abs(salto) < 1 && Math.abs(lado) < 1) return;
    // Las que suben pasan por encima de las que bajan.
    const zIndex = salto > 0 ? 1 : 0;
    f.animate([{ transform: `translate(${lado}px, ${salto}px)`, zIndex }, { transform: 'none', zIndex }], opciones);
  });
}

/** Una línea que se dibuja de izquierda a derecha. */
export function descubre(el: Element) {
  if (reducido()) return;
  el.animate([{ clipPath: 'inset(-10% 100% -10% 0)' }, { clipPath: 'inset(-10% 0 -10% 0)' }], { duration: ms('--d-datos'), easing: variable('--curva') });
}
