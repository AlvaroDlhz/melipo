import { expect, test } from 'bun:test';
import datos from './datos/colombia.json';
import { INICIALES, responder, type Contexto } from './asistente';
import { general, normalizar, type Pesos } from './puntaje';
import type { Datos } from './tipos';

const { temas, departamentos } = datos as Datos;
const porTema = new Map(temas.map((t) => [t.id, normalizar(t, departamentos)]));
const pesos = Object.fromEntries(temas.map((t) => [t.id, 1])) as Pesos;
const generales = new Map(departamentos.map((d) => [d.codigo, general(d.codigo, temas, porTema, pesos)]));
const di = (q: string, c?: Contexto) => {
  const r = responder(q, generales, c);
  return [...r.texto, ...(r.filas ?? []).flat(), ...(r.enlaces ?? []).map((e) => e.texto)].join(' ');
};

test('todas las preguntas sugeridas tienen respuesta', () => {
  const vistas = new Set<string>();
  const cola = [...INICIALES];
  while (cola.length && vistas.size < 300) {
    const q = cola.pop()!;
    if (vistas.has(q)) continue;
    vistas.add(q);
    const r = responder(q, generales, { cargo: 'presidencia' });
    expect(`${q} → ${r.texto.join(' ')}`).not.toContain('No encontré');
    cola.push(...(r.sugerencias ?? []));
  }
});
test('distingue departamentos de nombre parecido', () => {
  expect(di('¿Cómo está Norte de Santander?')).toStartWith('Norte de Santander tiene');
  expect(di('como esta el valle del cauca')).toStartWith('Valle del Cauca tiene');
  expect(di('compara Antioquia con Norte de Santander')).toStartWith('Puntaje general: Antioquia');
});
test('usa el dato real del departamento', () => {
  const v = departamentos.find((d) => d.codigo === '05')!.valores.educacion!;
  expect(di('educación en Antioquia')).toContain(v.toLocaleString('es-CO', { minimumFractionDigits: 1, maximumFractionDigits: 1 }));
});
test('«más pobreza» y «más internet» apuntan en sentidos opuestos', () => {
  expect(di('¿Dónde hay más pobreza?')).toContain('están peor');
  expect(di('¿Dónde hay menos pobreza?')).toContain('están mejor');
  expect(di('¿Dónde hay más internet?')).toContain('están mejor');
});
test('recuerda de qué se hablaba', () => {
  const c: Contexto = {};
  di('agua en Antioquia', c);
  expect(di('¿y en Chocó?', c)).toContain('Riesgo del agua');
  di('¿Qué hace la fiscal?', c);
  expect(di('¿Cuánto tiempo dura?', c)).toContain('Fiscalía');
  expect(di('¿Quién estuvo antes?', c)).toContain('Camilo Rengifo');
});
test('orienta, da fuentes y admite lo que no sabe', () => {
  expect(di('Me robaron, ¿a quién acudo?')).toContain('Fiscalía');
  expect(di('¿Dónde leo la Constitución?')).toContain('Constitución');
  expect(di('¿Quién ganó el mundial de fútbol?')).toContain('No encontré');
  expect(responder('¿Cuál es el PIB?', generales).ejemplo).toBe(true);
});
