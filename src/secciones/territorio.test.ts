import { expect, test } from 'bun:test';
import colombia from '../datos/colombia.json';
import { municipios } from './lugares';
import { dibujar } from './mapa-niveles';
import { buscar, camino, codigoDe, conDatos, enDepartamento, existe, geografia, habitantes, lugares, nivelDe, nombreDe, regiones } from './territorio';

test('cada departamento está en una sola región', () => {
  expect(regiones.flatMap((r) => r.deptos).sort()).toEqual(colombia.departamentos.map((d) => d.codigo).sort());
  expect(regiones.reduce((s, r) => s + habitantes(r.id), 0)).toBe(habitantes(''));
});
test('cada departamento tiene una capital, menos Cundinamarca, que tiene a Bogotá', () => {
  for (const d of colombia.departamentos) expect(enDepartamento(d.codigo).filter((l) => l.capital)).toHaveLength(d.codigo === '25' ? 0 : 1);
});
test('los 1.122 municipios tienen mapa, menos el que es posterior a los límites, y su pueblo principal', async () => {
  expect(lugares).toHaveLength(1122);
  const sinMapa: string[] = [], sinCabecera: string[] = [];
  for (const { codigo: d } of colombia.departamentos) {
    const g = await geografia(d);
    for (const l of enDepartamento(d)) {
      if (!g.formas[l.codigo]?.length) sinMapa.push(l.codigo);
      if (!l.tipo && !g.centros.some(([c]) => c === `${l.codigo}000`)) sinCabecera.push(l.codigo);
    }
    for (const [c, nombre, x, y] of g.centros) expect(existe(c) && nombre !== '' && Number.isFinite(x) && Number.isFinite(y)).toBe(true);
    const zonas = enDepartamento(d).filter((l) => g.formas[l.codigo]?.length).map((l) => ({ codigo: l.codigo, nombre: l.nombre, rotulo: l.nombre, forma: g.formas[l.codigo]! }));
    expect(dibujar({ zonas, etiqueta: '' })).not.toContain('NaN');
  }
  expect(sinMapa).toEqual(['27493']);
  expect(sinCabecera).toEqual([]);
});
test('los municipios con datos de ejemplo apuntan a su código', () => {
  for (const m of municipios) {
    const c = codigoDe(m.id);
    expect(nivelDe(c)).toBe('municipio');
    expect(conDatos(c)).toBe(m);
  }
  expect(codigoDe('tumaco')).toBe('52835');
});
test('la ruta pasa por todos los niveles', () => {
  expect(camino('44001005').map(nombreDe)).toEqual(['Caribe', 'La Guajira', 'Riohacha', undefined]);
  expect(camino('11001').map(nombreDe)).toEqual(['Andina', 'Bogotá']);
  expect(existe('99999')).toBe(false);
  expect(existe('nada')).toBe(false);
});
test('se busca sin tildes y primero sale el que se llama igual', () => {
  expect(buscar('cali')[0]!.codigo).toBe('76001');
  expect(buscar('RIOHACHA')[0]!.codigo).toBe('44001');
  expect(buscar('zzz')).toEqual([]);
});
