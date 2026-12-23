import { expect, test } from 'bun:test';
import { limpiar } from '../asistente';
import { seguro } from './base';
import { municipios } from './lugares';
import { chat } from './participa';
import { ESTADOS, fotoValida, leerGuardado, MAX, nombreLugar, propuestas, reducir, reportes, vacio, validarPropuesta, validarReporte } from './participa.datos';

const di = (p: string) => {
  const q = limpiar(p);
  return chat.palabras.some((x) => q.includes(limpiar(x))) ? chat.responder(q) : null;
};
const FOTO = 'data:image/jpeg;base64,/9j/4AAQSkZJRg==';
const reporte = { id: 'mio-1', tipo: 'via', municipio: 'tunja', lugar: 'Parque', descripcion: 'Un hueco', fecha: '2026-12-22' };
const propuesta = { id: 'mio-2', titulo: 'Más árboles', cambio: 'Más sombra', tema: 'ambiente', municipio: 'pais', fecha: '2026-12-22' };
const lee = (x: unknown) => leerGuardado(JSON.stringify(x));

test('los ejemplos son coherentes', () => {
  expect(reportes).toHaveLength(10);
  expect(propuestas).toHaveLength(6);
  expect(new Set([...reportes, ...propuestas].map((x) => x.id)).size).toBe(16);
  for (const r of reportes) expect(municipios.some((m) => m.id === r.municipio) && r.fecha < '2026-12-22' && r.estado in ESTADOS).toBe(true);
  for (const p of propuestas) expect(nombreLugar(p.municipio)).not.toBe('');
});
test('de lo guardado solo entra lo que tiene la forma esperada', () => {
  for (const malo of [null, '', '{', '[]', 'null', '3', '{"reportes":5,"propuestas":{},"sumados":"r1"}']) expect(leerGuardado(malo)).toEqual(vacio());
  expect(lee({ reportes: [reporte], propuestas: [propuesta], sumados: ['r1', 'r1', 'mio-2', 'x', 3] })).toEqual({
    reportes: [{ ...reporte, estado: 'aqui', personas: 1 }] as never, propuestas: [{ ...propuesta, apoyos: 0 }] as never, sumados: ['r1', 'mio-2'],
  });
  for (const cambio of [{ id: 'mio-1"><b>' }, { id: 'r1' }, { tipo: 'toString' }, { municipio: 'pais' }, { lugar: ' ' }, { descripcion: 'a'.repeat(MAX.descripcion + 1) }, { fecha: '2026-13-40' }, { fecha: '2026-02-30' }, { fecha: 5 }])
    expect(lee({ reportes: [{ ...reporte, ...cambio }] }).reportes).toHaveLength(0);
  expect(lee({ reportes: [reporte, reporte] }).reportes).toHaveLength(1);
  // Ni el estado ni los apoyos se pueden inflar a mano.
  expect(lee({ reportes: [{ ...reporte, estado: 'arreglado', personas: 9999 }] }).reportes[0]).toMatchObject({ estado: 'aqui', personas: 1 });
  expect(lee({ propuestas: [{ ...propuesta, apoyos: 9999 }] }).propuestas[0]!.apoyos).toBe(0);
});
test('las fotos solo pueden ser JPEG en base64', () => {
  expect(fotoValida(FOTO)).toBe(true);
  for (const mala of ['', 'https://ejemplo.test/a.jpg', 'data:image/svg+xml;base64,AAAA', 'data:image/jpeg;base64,', `${FOTO}" onerror="x`, `${FOTO}\n`, 'data:image/jpeg;base64,AA AA', `data:image/jpeg;base64,${'A'.repeat(MAX.foto)}`, 7]) expect(fotoValida(mala)).toBe(false);
  expect(lee({ reportes: [{ ...reporte, foto: FOTO, alt: 'Un hueco' }] }).reportes[0]).toMatchObject({ foto: FOTO, alt: 'Un hueco' });
  const sinFoto = lee({ reportes: [{ ...reporte, foto: 'javascript:1', alt: 'x' }] }).reportes[0]!;
  expect(sinFoto.descripcion).toBe('Un hueco');
  expect(sinFoto.foto).toBeUndefined();
  expect(reducir(4000, 3000)).toEqual([800, 600]);
  expect(reducir(300, 200)).toEqual([300, 200]);
  expect(reducir(10000, 2)).toEqual([800, 1]);
});
test('los formularios dicen qué falta en cada campo', () => {
  expect(Object.keys(validarReporte({}))).toEqual(['tipo', 'municipio', 'lugar', 'descripcion']);
  expect(validarReporte({ tipo: 'agua', municipio: 'otro', lugar: 'Centro', descripcion: 'No llega' })).toEqual({});
  expect(Object.keys(validarPropuesta({ titulo: 'a'.repeat(MAX.titulo + 1) }))).toEqual(['titulo', 'cambio', 'tema', 'municipio']);
  expect(validarPropuesta({ titulo: 'Idea', cambio: 'Algo', tema: 'otro', municipio: 'pais' })).toEqual({});
  expect(seguro('<img src=x onerror="a">')).not.toMatch(/[<>"]/);
});
test('el chat contesta y sus sugerencias también', () => {
  const vistas = new Set<string>(), cola = ['Quiero reportar un hueco', 'Hay un problema en mi barrio', '¿Qué propuestas hay?', 'Quiero proponer algo', '¿Cómo puedo participar?', ...municipios.map((m) => `¿Qué problemas hay en ${m.nombre}?`)];
  while (cola.length) {
    const p = cola.pop()!;
    if (vistas.has(p)) continue;
    vistas.add(p);
    const r = di(p);
    expect(`${p}: ${r?.texto.length ?? 0}`).not.toEndWith(': 0');
    cola.push(...(r!.sugerencias ?? []));
  }
  expect(di('Quiero reportar un robo')!.enlaces![0]!.ir).toEqual({ cargo: 'fiscalia' });
  expect(di('Hay un problema en mi barrio')!.enlaces!.map((e) => e.ir)).toContainEqual({ cargo: 'alcaldias' });
  expect(di('Hay huecos en mi calle')).toBeNull();
  expect(di('No recogen la basura')).toBeNull();
});
