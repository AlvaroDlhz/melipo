import { describe, expect, test } from 'bun:test';
import datos from './datos/colombia.json';
import mapa from './datos/mapa.json';
import { cuantil, general, normalizar, puestos, type Pesos } from './puntaje';
import type { Datos, TemaId } from './tipos';

const { temas, departamentos } = datos as Datos;
const iguales = Object.fromEntries(temas.map((t) => [t.id, 1])) as Pesos;
const porTema = new Map(temas.map((t) => [t.id, normalizar(t, departamentos)]));

test('cuantil interpola', () => {
  expect(cuantil([0, 10], 0.5)).toBe(5);
  expect(cuantil([1, 2, 3], 1)).toBe(3);
});

describe('normalizar', () => {
  test('siempre queda entre 0 y 100', () => {
    for (const m of porTema.values()) for (const v of m.values()) if (v !== null) {
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThanOrEqual(100);
    }
  });
  test('respeta la dirección de cada tema', () => {
    for (const t of temas) {
      const con = departamentos.filter((d) => d.valores[t.id] !== null).sort((a, b) => a.valores[t.id]! - b.valores[t.id]!);
      const bajo = porTema.get(t.id)!.get(con[0]!.codigo);
      expect(bajo).toBe(t.masEsMejor ? 0 : 100);
    }
  });
});

describe('general', () => {
  test('un solo tema con peso da el puntaje de ese tema', () => {
    const solo = Object.fromEntries(temas.map((t) => [t.id, t.id === 'agua' ? 3 : 0])) as Pesos;
    expect(general('05', temas, porTema, solo)).toBeCloseTo(porTema.get('agua')!.get('05')!);
  });
  test('sin pesos o con pocos datos no hay puntaje', () => {
    const cero = Object.fromEntries(temas.map((t) => [t.id, 0])) as Pesos;
    expect(general('05', temas, porTema, cero)).toBeNull();
    const pocos = new Map<TemaId, Map<string, number | null>>([['agua', porTema.get('agua')!]]);
    expect(general('05', temas, pocos, iguales)).toBeNull();
  });
});

test('los empates comparten puesto', () => {
  expect([...puestos(new Map([['a', 5], ['b', 9], ['c', 5], ['d', null], ['e', 1]]))]).toEqual([['b', 1], ['a', 2], ['c', 2], ['e', 4]]);
});

test('datos completos: 33 departamentos, todos en el mapa y con valores posibles', () => {
  expect(departamentos).toHaveLength(33);
  expect(new Set(mapa.features.map((f) => f.properties.codigo))).toEqual(new Set(departamentos.map((d) => d.codigo)));
  for (const d of departamentos) {
    for (const id of ['energia', 'agua', 'educacion', 'pobreza', 'ambiente'] as const) {
      const v = d.valores[id];
      if (v !== null) { expect(v).toBeGreaterThanOrEqual(0); expect(v).toBeLessThanOrEqual(110); }
    }
    expect(general(d.codigo, temas, porTema, iguales)).not.toBeNull();
  }
});
