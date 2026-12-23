import { expect, test } from 'bun:test';
import { limpiar } from '../asistente';
import { cifras } from '../ejemplo';
import { chat } from './presupuesto';
import { actual, ANIOS, gastado, historia, repartido, reparto, sectores, total } from './presupuesto.datos';

const suma = (n: number[]) => n.reduce((a, b) => a + b, 0);
const di = (q: string) => chat.responder(limpiar(q));

test('los sectores suman el total del Panorama', () => {
  expect(total / 1e6).toBe(cifras.find((c) => c.id === 'presupuesto')!.serie.at(-1)!);
  expect(suma(sectores.map((s) => actual(s).aprobado))).toBe(total);
  ANIOS.forEach((_, i) => expect(suma(sectores.map((s) => s.partes[i]!))).toBe(100));
  expect(gastado).toBeLessThan(total);
});
test('cada sector cuadra por dentro', () => {
  for (const s of sectores) {
    expect(suma(s.usos.map((u) => u[1]))).toBe(100);
    for (const h of historia(s)) expect(h.gastado).toBeLessThanOrEqual(h.aprobado);
    expect(suma(s.compras.map((c) => c[1]))).toBeLessThan(actual(s).gastado);
  }
});
test('los 33 departamentos suman lo repartido', () => {
  expect(reparto).toHaveLength(33);
  expect(suma(reparto.map((d) => d.recibe))).toBe(repartido);
  for (const d of reparto) expect(d.gastado).toBeLessThan(d.recibe);
});
test('el chat distingue sector, departamento y lo que no es suyo', () => {
  expect(di('¿Cuánto se gasta en salud?')!.texto[0]).toStartWith('Salud');
  expect(di('¿Cuánto recibe Norte de Santander?')!.texto[0]).toStartWith('Norte de Santander');
  expect(di('presupuesto de Bogotá')!.texto[0]).toStartWith('Bogotá');
  expect(di('¿Cuánto recibe Yopal de regalías?')).toBeNull();
  expect(di('presupuesto de Medellín')).toBeNull();
  const cola = ['¿En qué se gasta el presupuesto?'];
  for (const q of cola) {
    expect(chat.palabras.some((p) => limpiar(q).includes(limpiar(p)))).toBe(true);
    const r = di(q)!;
    expect(r.ejemplo).toBe(true);
    for (const s of r.sugerencias!) if (!cola.includes(s)) cola.push(s);
  }
});
