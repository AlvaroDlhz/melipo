// Lo que comparten las secciones: el contrato, los textos y las piezas comunes.
import { limpiar, type Destino, type Respuesta } from '../asistente';

/** Lleva a otra parte de Melipo: `ir({ vista: 'contratos', foco: 'c3' })`. */
export type Ir = (destino: Destino) => void;

export interface Seccion {
  el: HTMLElement;
  /** Muestra algo concreto (un contrato, un municipio…) cuando otra parte enlaza aquí. */
  abrir?: (foco: string) => void;
  /** Vuelve a la pantalla de entrada de la sección, con el foco en su título. */
  inicio?: () => void;
}

/** Lo que una sección sabe contestar en el chat. */
export interface EnChat {
  /** Palabras sin tildes y en minúscula que indican que se pregunta por esto. */
  palabras: string[];
  /** Recibe la pregunta ya pasada por `limpiar`. null: no es para esta sección. */
  responder: (pregunta: string) => Respuesta | null;
  /** Los niveles que abre `abrir(foco)`, igual que en la ruta de arriba. Sin esto, la entrada de la sección. */
  donde?: (foco: string) => string[];
}

export const dice = (pregunta: string, ...palabras: string[]) => palabras.some((p) => pregunta.includes(limpiar(p)));

/** Todo texto que venga de una persona pasa por aquí antes de ir a innerHTML. */
export const seguro = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export const numero = (v: number, decimales = 0) => v.toLocaleString('es-CO', { minimumFractionDigits: decimales, maximumFractionDigits: decimales });
/** Pesos escritos como se dicen: recibe millones. 1.500.000 → «$1,5 billones». */
export function dinero(millones: number): string {
  if (Math.abs(millones) >= 1e6) return `$${numero(millones / 1e6, millones % 1e6 && millones < 1e8 ? 1 : 0)} billones`;
  return `$${numero(millones)} ${millones === 1 ? 'millón' : 'millones'}`;
}

/** Título de la sección, con el aviso de que los datos son inventados. */
export const cabecera = (titulo: string, intro: string, ejemplo = true) => `
  <h2 tabindex="-1" class="sr-only">${titulo}</h2>
  <div class="flex flex-wrap items-start justify-between gap-x-6 gap-y-2"><p class="min-w-0 max-w-[110ch] flex-1 basis-72 text-base text-tinta-2">${intro}</p>${ejemplo ? '<span class="etiqueta">Datos de ejemplo</span>' : ''}</div>`;

/** Barra de 0 a 100. El dato siempre va también escrito al lado. */
export const barra = (porcentaje: number) =>
  `<span class="block h-2 overflow-hidden rounded-full bg-relleno-2" aria-hidden="true"><span class="relleno-barra" style="width:${Math.max(0, Math.min(100, porcentaje))}%"></span></span>`;

export const FLECHA = '<svg viewBox="0 0 16 16" class="size-4 shrink-0 text-tinta-3" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 4 4 4-4 4" /></svg>';
export const ATRAS = '<svg viewBox="0 0 16 16" class="size-4 shrink-0" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 4 6 8l4 4" /></svg>';
/** Clases de un campo de formulario (input, select, textarea). Siempre con su <label>. */
export const CAMPO = 'campo-chat w-full';
