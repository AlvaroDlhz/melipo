import { expect, test } from 'bun:test';
import { limpiar } from '../asistente';
import { municipios } from './lugares';
import { chat, comoVa, homicidios } from './municipio';
import { ASPECTOS, SERVICIOS, servicios } from './municipio.datos';

const di = (q: string) => chat.responder(limpiar(q));
const texto = (q: string) => di(q)?.texto.join(' ');

test('cada municipio tiene personas con retrato, servicios y dato oficial', () => {
  for (const m of municipios) {
    expect(ASPECTOS[m.alcalde]).toBeDefined();
    expect(ASPECTOS[m.gobernador]).toBeDefined();
    expect(servicios[m.id]).toHaveLength(SERVICIOS.length);
    expect(servicios[m.id]!.every((n) => n >= 0 && n <= 100)).toBe(true);
    expect(comoVa(m.codigoDepto).palabra).not.toBeNull();
  }
});
test('el chat dice quién gobierna', () => {
  expect(texto('¿Quién es el alcalde de Medellín?')).toContain('Esteban Zuluaga');
  expect(texto('gobernador del Valle')).toContain('Iván Sinisterra');
  expect(texto('gobernadora de Santander')).toContain('Leonor Serrano');
  expect(texto('gobernadora de Pasto')).toContain('Socorro Benavides');
  expect(di('alcaldes y alcaldesa de Nariño')!.filas).toHaveLength(2);
  expect(texto('¿Quién es mi alcalde?')).toContain('no sé dónde vives');
});
test('deja pasar lo que no es suyo', () => {
  for (const q of ['¿Qué hace el gobernador?', 'gobernador de Norte de Santander', 'gobernador del Cauca', '¿Cómo está Chocó?', 'contratos de Cali', 'me robaron en Cali', '¿Hay hospitales en Pasto?', 'regalías de mi municipio', '¿Quién es el alcalde?'])
    expect(di(q)).toBeNull();
});
test('sabe contestar lo que sugiere', () => {
  for (const m of municipios) for (const q of [`alcalde de ${m.nombre}`, `gobernador de ${m.departamento}`, `como esta ${m.nombre}`])
    for (const s of di(q)!.sugerencias!) {
      expect(di(s)).not.toBeNull();
      expect(chat.palabras.some((p) => limpiar(s).includes(` ${p} `))).toBe(true);
    }
});
test('homicidios: del país, la región y el departamento, y el municipio usa el de su departamento', () => {
  expect(homicidios('')).toBeGreaterThan(0);
  expect(homicidios('insular')).toBeCloseTo(homicidios('88')!);
  expect(homicidios('44001')).toBe(homicidios('44'));
  expect(homicidios('caribe')).not.toBeCloseTo(homicidios('')!);
});
