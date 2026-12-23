import { expect, test } from 'bun:test';
import { limpiar } from '../asistente';
import { municipios } from './lugares';
import { chat } from './regalias';
import { LUGAR, regalias } from './regalias.datos';

const di = (q: string) => chat.responder(limpiar(q))!;
const suma = (n: number[]) => n.reduce((a, b) => a + b, 0);

test('están todos los municipios y las cuentas cuadran', () => {
  expect(regalias.map((x) => x.id).sort()).toEqual(municipios.map((m) => m.id).sort());
  for (const x of regalias) {
    expect(LUGAR[x.id]).toBeDefined();
    expect(suma(x.origen.map((o) => o.valor))).toBe(x.total);
    expect(suma(x.gastos.map((g) => g.valor)) + x.sinGastar).toBe(x.total);
    expect(x.sinGastar).toBeGreaterThan(0);
    // Las obras caben en lo gastado en su tema; las que no han empezado, en lo que queda.
    for (const g of x.gastos) expect(suma(x.proyectos.filter((p) => p.destino === g.en && p.estado !== 'Sin empezar').map((p) => p.valor))).toBeLessThanOrEqual(g.valor);
    expect(suma(x.proyectos.filter((p) => p.estado === 'Sin empezar').map((p) => p.valor))).toBeLessThanOrEqual(x.sinGastar);
    for (const p of x.proyectos) expect(p.estado === 'Terminado' || p.estado === 'Atrasado' ? p.anio < 2026 : p.anio >= 2026).toBe(true);
  }
});
test('el chat explica, busca por lugar y ordena', () => {
  expect(di('¿Qué son las regalías?').texto[0]).toContain('petróleo');
  expect(di('regalías de Quibdó').texto[0]).toStartWith('Quibdó');
  expect(di('regalías en Casanare').texto[0]).toStartWith('Yopal');
  expect(di('regalías en Nariño').filas).toHaveLength(2);
  expect(di('¿Dónde quedan regalías sin gastar?').texto[0]).toContain('sin gastar');
  for (const q of ['regalias', 'regalias de pasto', 'regalias sin gastar', 'regalias en nariño']) for (const s of di(q).sugerencias!) expect(di(s).filas!.length).toBeGreaterThan(0);
});
