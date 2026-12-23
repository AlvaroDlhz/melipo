import { expect, test } from 'bun:test';
import { limpiar } from '../asistente';
import { chat } from './elecciones';
import { candidaturas, CONGRESISTAS, congresistas, desglose, elecciones, faltas, leyes, recibido } from './elecciones.datos';
import { municipios } from './lugares';

const di = (p: string) => {
  const q = limpiar(p);
  return chat.palabras.some((x) => q.includes(limpiar(x))) ? chat.responder(q) : null;
};

test('las cuentas de las campañas cuadran y caben en el tope', () => {
  for (const c of candidaturas) {
    const { personas, empresas, partido, propio, publico } = desglose(c);
    expect(recibido(c)).toBe(personas + empresas + partido + propio + publico);
    expect(recibido(c)).toBeLessThanOrEqual(elecciones.find((e) => e.id === c.eleccion)!.tope);
    expect(c.propuestas).toHaveLength(3);
    for (const e of c.experiencia) {
      expect(e.desde).toBeLessThan(e.hasta);
      expect(e.hasta).toBeLessThanOrEqual(2026);
      expect(e.desde).toBeGreaterThanOrEqual(2026 - c.edad + 18);
    }
  }
  for (const e of elecciones) for (const m of e.municipios) expect(municipios.some((x) => x.id === m)).toBe(true);
});
test('los votos suman todo el Congreso y no contradicen a las ocho personas', () => {
  for (const [i, l] of leyes.entries()) {
    expect(l.favor + l.contra + l.ausentes).toBe(CONGRESISTAS);
    for (const [v, n] of [['F', l.favor], ['C', l.contra], ['A', l.ausentes]] as const) expect(congresistas.filter((c) => c.votos[i] === v).length).toBeLessThanOrEqual(n);
  }
  for (const c of congresistas) expect(c.votos.join('')).toMatch(/^[FCA]{5}$/);
  expect(congresistas.filter((c) => c.perfil).map((c) => c.perfil).sort()).toEqual(['camara', 'senado']);
  expect(faltas(congresistas.find((c) => c.id === 'camilo')!)).toBe(2);
});
test('van en orden alfabético y sin identificadores repetidos', () => {
  for (const l of [candidaturas, congresistas]) expect(l.map((x) => x.nombre)).toEqual(l.map((x) => x.nombre).sort((a, b) => a.localeCompare(b, 'es')));
  const ids = [...candidaturas, ...congresistas, ...leyes, ...elecciones].map((x) => x.id);
  expect(new Set(ids).size).toBe(ids.length);
});
test('el chat contesta y sus sugerencias también', () => {
  const vistas = new Set<string>(), cola = ['¿Quién se presenta?', '¿Por quién voto?', '¿Quién organiza las elecciones?', ...congresistas.map((c) => `¿Cómo votó ${c.nombre}?`), ...candidaturas.map((c) => c.nombre), ...leyes.map((l) => l.nombre)];
  while (cola.length) {
    const p = cola.pop()!;
    if (vistas.has(p)) continue;
    vistas.add(p);
    const r = di(p);
    expect(`${p}: ${r?.texto.length ?? 0}`).not.toEndWith(': 0');
    cola.push(...(r!.sugerencias ?? []));
  }
  expect(di('¿Cómo votó Amparo Riascos?')!.filas).toHaveLength(leyes.length);
  expect(di('candidatos en Tunja')!.filas).toHaveLength(3);
  expect(di('¿Por quién voto?')!.texto[0]).toContain('no te dice');
  expect(di('campaña de vacunación')).toBeNull();
  expect(di('¿Qué hace el Congreso?')).toBeNull();
});
