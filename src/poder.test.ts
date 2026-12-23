import { expect, test } from 'bun:test';
import { cargos, grupos, relaciones } from './poder.datos';

const ids = new Set(cargos.map((c) => c.id));

test('las relaciones unen cargos que existen y no se repiten', () => {
  const vistas = new Set<string>();
  for (const { de, accion, a } of relaciones) {
    expect(ids.has(de)).toBe(true);
    expect(ids.has(a)).toBe(true);
    expect(de).not.toBe(a);
    vistas.add(`${de}|${accion}|${a}`);
  }
  expect(vistas.size).toBe(relaciones.length);
});
test('cada cargo tiene alguna relación y cada grupo algún cargo', () => {
  for (const id of ids) expect(relaciones.some((r) => r.de === id || r.a === id)).toBe(true);
  for (const g of grupos) expect(cargos.some((c) => c.grupo === g.id)).toBe(true);
});
