import type { Departamento, Tema, TemaId } from './tipos';

export type Pesos = Record<TemaId, number>;

/** Temas con dato que necesita un departamento para tener puntaje general. */
export const MINIMO_TEMAS = 6;

export function cuantil(ordenados: number[], q: number): number {
  const i = (ordenados.length - 1) * q;
  const a = ordenados[Math.floor(i)]!;
  const b = ordenados[Math.ceil(i)]!;
  return a + (b - a) * (i - Math.floor(i));
}

/**
 * Lleva cada tema a una escala de 0 (peor) a 100 (mejor) comparando los
 * departamentos entre sí. Los extremos se recortan en los percentiles 5 y 95
 * para que un solo caso atípico no aplaste a los demás.
 */
export function normalizar(tema: Tema, departamentos: Departamento[]): Map<string, number | null> {
  const valores = departamentos
    .map((d) => d.valores[tema.id])
    .filter((v) => v !== null)
    .sort((a, b) => a - b);
  if (valores.length === 0) return new Map(departamentos.map((d) => [d.codigo, null]));
  const min = cuantil(valores, 0.05);
  const max = cuantil(valores, 0.95);
  return new Map(
    departamentos.map((d) => {
      const v = d.valores[tema.id];
      if (v === null) return [d.codigo, null];
      if (max === min) return [d.codigo, 50];
      const x = Math.min(1, Math.max(0, (v - min) / (max - min)));
      return [d.codigo, (tema.masEsMejor ? x : 1 - x) * 100];
    }),
  );
}

/** Promedio de los temas con dato, según la importancia que se le dé a cada uno. */
export function general(
  codigo: string,
  temas: Tema[],
  porTema: Map<TemaId, Map<string, number | null>>,
  pesos: Pesos,
): number | null {
  let total = 0, peso = 0, conDato = 0;
  for (const t of temas) {
    const n = porTema.get(t.id)?.get(codigo) ?? null;
    if (n === null) continue;
    conDato++;
    total += n * pesos[t.id];
    peso += pesos[t.id];
  }
  return conDato < MINIMO_TEMAS || peso === 0 ? null : total / peso;
}

/** Puesto de cada departamento; los empates comparten puesto y los nulos no entran. */
export function puestos(puntajes: Map<string, number | null>): Map<string, number> {
  const orden = [...puntajes].filter((p): p is [string, number] => p[1] !== null).sort((a, b) => b[1] - a[1]);
  const r = new Map<string, number>();
  orden.forEach(([c, v], i) => {
    const previo = orden[i - 1];
    r.set(c, previo && previo[1] === v ? r.get(previo[0])! : i + 1);
  });
  return r;
}
