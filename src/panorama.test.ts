import { expect, test } from 'bun:test';
import { cifras, sectores } from './ejemplo';
import { marcas } from './panorama';

test('las marcas del eje cubren toda la serie', () => {
  for (const c of cifras) {
    const min = Math.min(...c.serie), max = Math.max(...c.serie), m = marcas(min, max);
    expect(m[0]!).toBeLessThanOrEqual(min + 1e-9);
    expect(m.at(-1)!).toBeGreaterThanOrEqual(max - 1e-9);
    expect(m.length).toBeLessThanOrEqual(6);
  }
});
test('los sectores suman 100', () => expect(sectores.reduce((s, x) => s + x.valor, 0)).toBe(100));
