// La ruta de arriba: Inicio › Contratos › Vía a Quibdó. Cada parte de la web dice
// en qué pantalla interna está y la barra lo pinta.
export interface Paso { texto: string; abrir: () => void }

const internos = new Map<string, Paso[]>();
let alCambiar = () => {};

/**
 * Pantallas que hay por debajo de la entrada de una vista, de fuera a dentro; la
 * última es la actual. Se llama en cada cambio de pantalla, con [] en la entrada.
 */
export function ruta(vista: string, pasos: Paso[]) {
  internos.set(vista, pasos);
  alCambiar();
}
export const pasosDe = (vista: string) => internos.get(vista) ?? [];
export const escucharRuta = (f: () => void) => { alCambiar = f; };

/** Pinta la ruta en una lista: todo es un botón menos el sitio actual. */
export function pintarRuta(ol: HTMLElement, pasos: Paso[]) {
  ol.replaceChildren(...pasos.map((p, i) => {
    const li = document.createElement('li');
    li.className = 'miga';
    const actual = i === pasos.length - 1;
    const x = document.createElement(actual ? 'span' : 'button');
    x.textContent = p.texto;
    if (actual) x.setAttribute('aria-current', 'page');
    else {
      (x as HTMLButtonElement).type = 'button';
      x.addEventListener('click', p.abrir);
    }
    li.append(x);
    return li;
  }));
  // En pantallas estrechas se ve siempre el final, que es donde se está.
  ol.scrollLeft = ol.scrollWidth;
}
