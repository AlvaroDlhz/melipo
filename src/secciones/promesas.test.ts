import { expect, test } from 'bun:test';
import { limpiar } from '../asistente';
import { personas } from '../personas';
import { chat } from './promesas';
import { avance, CARGOS, estado, inicioDe, mesesEnCargo, promesas, type Promesa } from './promesas.datos';

test('las promesas son coherentes', () => {
  for (const c of CARGOS) {
    expect(inicioDe(c)).toStartWith(String(personas[c]!.desde));
    const suyas = promesas.filter((p) => p.cargo === c);
    expect(suyas.length).toBe(6);
    for (const p of suyas) {
      expect(p.meta).not.toBe(p.antes);
      expect(p.plazo > inicioDe(c)).toBe(true);
    }
  }
  expect(mesesEnCargo('presidencia')).toBe(3);
  expect(mesesEnCargo('alcaldias')).toBe(35);
});
test('el estado sale de los números y del plazo', () => {
  const de = (c: string) => promesas.filter((p) => p.cargo === c).map(estado);
  expect(de('presidencia')).toEqual(['cumplida', 'camino', 'camino', 'camino', 'atrasada', 'sin-empezar']);
  expect(de('gobernaciones')).toEqual(['cumplida', 'camino', 'camino', 'camino', 'atrasada', 'incumplida']);
  expect(de('alcaldias')).toEqual(['cumplida', 'cumplida', 'camino', 'atrasada', 'incumplida', 'sin-empezar']);
  // El mismo avance va bien al empezar y mal al final. Y empeorar no es «sin empezar».
  const p: Promesa = { cargo: 'presidencia', tema: '', que: '', unidad: '', antes: 0, hoy: 8, meta: 100, plazo: '2030-08-06' };
  expect(estado(p)).toBe('camino');
  expect(estado({ ...p, cargo: 'alcaldias', plazo: '2027-12-31' })).toBe('atrasada');
  expect(estado({ ...p, antes: 10 })).toBe('atrasada');
  expect(avance({ ...p, antes: 64, hoy: 37, meta: 10 })).toBe(0.5);
});
test('el chat contesta', () => {
  const di = (q: string) => chat.responder(limpiar(q));
  expect(di('¿Quién es la alcaldesa?')).toBeNull();
  expect(di('¿Qué prometió la presidenta?')!.enlaces![0]!.ir).toEqual({ vista: 'promesas', foco: 'presidencia' });
  expect(di('promesas no cumplidas')!.filas!.length).toBe(2);
  expect(di('promesas cumplidas de la alcaldesa')!.filas!.length).toBe(2);
  const cola = ['promesas'], vistas = new Set<string>();
  for (let q; (q = cola.pop()); ) {
    if (vistas.has(q)) continue;
    vistas.add(q);
    expect(di(q)).not.toBeNull();
    cola.push(...(di(q)!.sugerencias ?? []));
  }
  expect(vistas.size).toBe(4);
});
