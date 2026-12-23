import { expect, test } from 'bun:test';
import { anteriores, procesos } from './antecedentes';
import { personas } from './personas';
import { ayudas, cargos, grupos, historia, relaciones } from './poder.datos';

const ids = new Set(cargos.map((c) => c.id));

test('las relaciones unen cargos que existen y no se repiten', () => {
  const vistas = new Set<string>();
  for (const { de, frase, a } of relaciones) {
    expect(ids.has(de)).toBe(true);
    expect(ids.has(a)).toBe(true);
    expect(de).not.toBe(a);
    vistas.add(`${de}|${frase}|${a}`);
  }
  expect(vistas.size).toBe(relaciones.length);
});
test('cada cargo tiene alguna relación y cada grupo algún cargo', () => {
  for (const id of ids) expect(relaciones.some((r) => r.de === id || r.a === id)).toBe(true);
  for (const g of grupos) expect(cargos.some((c) => c.grupo === g.id)).toBe(true);
});
test('la historia y las ayudas llevan a cargos que existen', () => {
  for (const x of [...historia, ...ayudas]) if (x.cargo) expect(ids.has(x.cargo)).toBe(true);
});
test('cada cargo tiene su persona, con la trayectoria en orden', () => {
  expect(Object.keys(personas).sort()).toEqual([...ids].sort());
  for (const p of Object.values(personas)) {
    let limite = p.desde;
    for (const t of p.trayectoria) {
      expect(t.hasta).toBeLessThanOrEqual(limite);
      expect(t.desde).toBeLessThan(t.hasta);
      limite = t.desde;
    }
  }
});
test('los antecedentes son de cargos que existen y sin saltos de años', () => {
  expect(Object.keys(anteriores).sort()).toEqual([...ids].sort());
  for (const id of Object.keys(procesos)) expect(ids.has(id)).toBe(true);
  for (const [id, lista] of Object.entries(anteriores)) {
    let hasta = personas[id]!.desde;
    for (const a of lista) {
      expect(a.hasta).toBe(hasta);
      hasta = a.desde;
    }
  }
});
