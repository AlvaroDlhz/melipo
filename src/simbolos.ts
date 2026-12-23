import crudo from './datos/simbolos.json';

// Banderas y escudos de Wikimedia Commons. Los baja `scripts/simbolos.py`, que
// también guarda el autor y la licencia de cada uno en `public/simbolos/creditos.json`.
// Códigos: 'co' (Colombia), dos cifras (departamento) o cinco (municipio).

const hay = { bandera: new Set<string>(crudo.banderas), escudo: new Set<string>(crudo.escudos) };
type Simbolo = keyof typeof hay;

/** Bogotá es a la vez departamento y municipio. */
const clave = (codigo: string) => (codigo === '11001' ? '11' : codigo);
export const tiene = (que: Simbolo, codigo: string) => hay[que].has(clave(codigo));

/** Sin `alt`, es un adorno al lado del nombre, que ya está escrito. */
const imagen = (que: Simbolo, codigo: string, clase: string, alt = '') =>
  tiene(que, codigo) ? `<img src="./simbolos/${que}/${clave(codigo)}.webp" alt="${alt}" loading="lazy" decoding="async" class="${que} ${clase}" />` : '';

/** Pequeña, para listas. Si falta, deja el hueco para que los nombres sigan alineados. */
export const bandera = (codigo: string, clase = 'h-5 w-7.5') => imagen('bandera', codigo, clase) || `<span class="shrink-0 ${clase}" aria-hidden="true"></span>`;
export const escudo = (codigo: string, clase = 'size-8') => imagen('escudo', codigo, clase);

/** Bandera y escudo grandes, con su nombre debajo. Vacío si no hay ninguno. */
export function simbolos(codigo: string, nombre: string): string {
  const uno = (que: Simbolo, rotulo: string, clase: string) => {
    const img = imagen(que, codigo, clase, `${rotulo} de ${nombre}`);
    return img && `<figure class="grid justify-items-center gap-1.5">${img}<figcaption class="text-xs text-tinta-3" aria-hidden="true">${rotulo}</figcaption></figure>`;
  };
  const dentro = uno('bandera', 'Bandera', 'h-16 w-24') + uno('escudo', 'Escudo', 'h-16 w-16');
  return dentro && `<div class="flex shrink-0 items-end gap-4">${dentro}</div>`;
}
