import { expect, test } from 'bun:test';
import { limpiar } from '../asistente';
import { chat } from './contratos';
import { alertas, contratos, empresas, porEmpresa, suma } from './contratos.datos';
import { municipios } from './lugares';
import { codigoDe, municipioDe } from './territorio';

test('los contratos cuadran', () => {
  expect(contratos.length).toBe(36);
  for (const m of municipios) expect(contratos.some((c) => c.codigo === codigoDe(m.id))).toBe(true);
  for (const c of contratos) {
    expect(empresas[c.empresa]).toBeDefined();
    expect(c.codigo === 'co' || municipioDe(c.codigo) !== undefined).toBe(true);
    expect(c.inicio < c.fin).toBe(true);
    for (const p of [c.avance, c.pagado]) expect(p >= 0 && p <= 100).toBe(true);
  }
  expect(porEmpresa().reduce((t, e) => t + e.total, 0)).toBe(suma(contratos));
});
test('las alertas salen de los datos', () => {
  const de = (id: string) => alertas(contratos.find((c) => c.id === id)!).map((a) => a.nombre);
  expect(contratos.filter((c) => alertas(c).length).map((c) => c.id)).toEqual(['c3', 'c5', 'c8', 'c10', 'c12', 'c16', 'c24', 'c32', 'c34', 'c35']);
  expect(de('c5')).toEqual(['Solo una empresa participó', 'Se ha pagado mucho más de lo hecho', 'Va atrasado']);
  expect(de('c35')).toEqual(['Contrato grande sin concurso']);
});
test('el chat contesta', () => {
  const di = (q: string) => chat.responder(limpiar(q));
  expect(di('¿Cómo está la salud?')).toBeNull();
  expect(di('contratos en Quibdó')!.enlaces![0]!.ir).toEqual({ vista: 'contratos', foco: '27001' });
  expect(chat.donde!('27001')).toEqual(['Chocó', 'Quibdó']);
  expect(chat.donde!('c1')).toEqual(['Antioquia', 'Medellín', 'Arreglo de 12 calles']);
  expect(di('contratos de Nariño')!.filas!.length).toBe(3);
  for (const l of ['Norte de Santander', 'Bogotá']) {
    expect(di(`contratos en ${l}`)!.texto[0]).toBe(`Melipo todavía no tiene contratos de ${l}.`);
    expect(di(`contratos en ${l}`)!.texto[1]).toStartWith('Melipo tiene');
  }
  expect(di('contratos en el Valle del Cauca')!.texto[0]).toStartWith('En Valle del Cauca');
  const cola = ['háblame de los contratos'], vistas = new Set<string>();
  for (let q; (q = cola.pop()); ) {
    if (vistas.has(q)) continue;
    vistas.add(q);
    expect(di(q)).not.toBeNull();
    cola.push(...(di(q)!.sugerencias ?? []));
  }
  expect(vistas.size).toBe(4);
});
