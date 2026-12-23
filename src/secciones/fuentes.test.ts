import { expect, test } from 'bun:test';
import { limpiar } from '../asistente';
import datos from '../datos/colombia.json';
import { cifras } from '../ejemplo';
import { chat } from './fuentes';
import { ACTUALIZADO, fuentes, PANORAMA } from './fuentes.datos';

test('están todos los temas y todas las cifras del Panorama', () => {
  for (const t of datos.temas) expect(fuentes.some((f) => f.tipo === 'oficial' && f.url === t.url && f.nombre.startsWith(t.nombre))).toBe(true);
  expect(Object.keys(PANORAMA).sort()).toEqual(cifras.map((c) => c.id).sort());
});
test('lo oficial se puede comprobar y lo de ejemplo no enlaza a ninguna fuente', () => {
  for (const f of fuentes) expect(Boolean(f.url && f.anio && f.actualizado)).toBe(f.tipo === 'oficial');
  expect(ACTUALIZADO).toStartWith(String(Number(datos.generado.slice(8))));
});
test('el chat contesta y sus sugerencias también', () => {
  const cola = ['¿Qué es real?', '¿Es oficial?', '¿Cuándo se actualizó?', '¿Hay datos inventados?'];
  for (const q of cola) {
    expect(chat.palabras.some((p) => limpiar(q).includes(limpiar(p)))).toBe(true);
    for (const s of chat.responder(limpiar(q))!.sugerencias!) if (!cola.includes(s)) cola.push(s);
  }
  expect(chat.responder(limpiar('¿Cuándo se actualizó?'))!.texto[0]).toContain(ACTUALIZADO);
});
