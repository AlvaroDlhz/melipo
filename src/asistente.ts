// Un asistente SIMULADO: no usa inteligencia artificial. Busca palabras en la
// pregunta y arma la respuesta solo con lo que Melipo ya tiene. Si no lo tiene,
// lo dice. Cuando haya un modelo de verdad, reemplaza a `responder`.
import { anteriores, ESTADOS, procesos } from './antecedentes';
import crudo from './datos/colombia.json';
import { cifras, ULTIMO_ANIO } from './ejemplo';
import { personas } from './personas';
import { ayudas, cargos, grupos, relaciones, type Cargo } from './poder.datos';
import { normalizar, puestos, puestosDe } from './puntaje';
import type { EnChat } from './secciones/base';
import type { Datos, Departamento, Tema, TemaId } from './tipos';

const { temas, departamentos } = crudo as Datos;
const porTema = new Map(temas.map((t) => [t.id, normalizar(t, departamentos)]));

export type Destino = { vista: string; departamento?: string; foco?: string } | { cargo: string };
export interface Respuesta {
  texto: string[];
  filas?: [izquierda: string, derecha: string][];
  enlaces?: { texto: string; ir?: Destino; url?: string }[];
  sugerencias?: string[];
  /** true cuando las cifras o las personas son inventadas. */
  ejemplo?: boolean;
}
/** De qué se habló antes, para entender «¿y en Chocó?». */
export interface Contexto { tema?: TemaId; departamento?: string; cargo?: string }

export const INICIALES = ['¿Cómo está Antioquia?', '¿Dónde hay más pobreza?', '¿Quién vigila a la Presidenta?', 'Me robaron, ¿a quién acudo?'];
const CONSTITUCION = 'http://www.secretariasenado.gov.co/constitucion-politica';

/** Minúsculas, sin tildes ni signos, con un espacio a cada lado. */
export const limpiar = (s: string) => ` ${s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim()} `;
const dice = (texto: string, ...palabras: string[]) => palabras.some((p) => texto.includes(` ${p} `));

const DE_TEMA: Record<TemaId, string[]> = {
  energia: ['energia', 'luz', 'electricidad'],
  agua: ['agua', 'acueducto', 'irca'],
  educacion: ['educacion', 'colegio', 'colegios', 'escuela', 'escuelas'],
  salud: ['salud', 'vacuna', 'vacunas', 'vacunacion'],
  economia: ['economia', 'pib', 'riqueza', 'rico', 'ricos', 'dinero'],
  pobreza: ['pobreza', 'pobre', 'pobres'],
  seguridad: ['seguridad', 'seguro', 'seguros', 'inseguro', 'homicidio', 'homicidios', 'violencia', 'violento', 'violentos', 'asesinatos', 'peligroso'],
  ambiente: ['ambiente', 'ambiental', 'bosque', 'bosques', 'deforestacion', 'naturaleza'],
  conectividad: ['conectividad', 'internet', 'conexion'],
};
const DE_CIFRA: Record<string, string[]> = {
  'pib-persona': ['pib por habitante', 'pib por persona'], pib: ['pib', 'producto interno', 'economia'], crecimiento: ['crecimiento', 'crece', 'crecio'],
  inflacion: ['inflacion', 'precios'], desempleo: ['desempleo', 'desempleados', 'empleo'], dolar: ['dolar', 'dolares'], presupuesto: ['presupuesto'],
  deuda: ['deuda', 'debe'], exportaciones: ['exportaciones', 'exporta'], importaciones: ['importaciones', 'importa'], remesas: ['remesas'],
  inversion: ['inversion', 'inversion extranjera'], vida: ['esperanza de vida'], poblacion: ['poblacion', 'habitantes', 'cuanta gente', 'cuantas personas'],
  pobreza: ['pobreza'], desigualdad: ['desigualdad', 'gini'], homicidios: ['homicidios', 'seguridad'], informalidad: ['informal', 'informalidad'],
  electricidad: ['electricidad', 'luz', 'energia'], agua: ['agua', 'agua potable'], internet: ['internet'], renovable: ['renovable', 'renovables'],
  deforestacion: ['deforestacion'], bosque: ['bosque', 'bosques'],
};
const DE_CARGO: Record<string, string[]> = {
  vicepresidencia: ['vicepresidente', 'vicepresidenta', 'vicepresidencia'],
  presidencia: ['presidente', 'presidenta', 'presidencia'],
  ministerios: ['ministro', 'ministra', 'ministros', 'ministerio', 'ministerios'],
  gobernaciones: ['gobernador', 'gobernadora', 'gobernadores', 'gobernacion', 'gobernaciones'],
  alcaldias: ['alcalde', 'alcaldesa', 'alcaldes', 'alcaldia', 'alcaldias'],
  senado: ['senado', 'senador', 'senadora', 'senadores', 'congreso', 'congresistas'],
  camara: ['camara', 'representante', 'representantes'],
  constitucional: ['corte constitucional'],
  suprema: ['corte suprema'],
  'consejo-estado': ['consejo de estado'],
  judicatura: ['judicatura'],
  fiscalia: ['fiscalia', 'fiscal'],
  procuraduria: ['procuraduria', 'procurador', 'procuradora'],
  contraloria: ['contraloria', 'contralor', 'contralora'],
  defensoria: ['defensoria', 'defensor', 'defensora'],
  registraduria: ['registraduria', 'registrador', 'registradora'],
  cne: ['cne', 'consejo nacional electoral', 'consejo electoral'],
};
/** En el orden de `ayudas`: lo que alguien diría si le pasa eso. */
const DE_AYUDA: string[][] = [
  ['me robaron', 'robaron', 'me asaltaron', 'delito', 'denunciar', 'denuncia', 'denuncio', 'me amenazan', 'amenaza', 'me estafaron'],
  ['mis derechos', 'mi derecho', 'tutela', 'discriminaron', 'me discriminan', 'no me atienden'],
  ['funcionario', 'funcionaria', 'soborno', 'me pidieron plata', 'corrupto', 'corrupta'],
  ['corrupcion', 'dinero publico', 'plata publica', 'robando la plata', 'robando el dinero'],
  ['cedula', 'registro civil'],
  ['calle', 'calles', 'hueco', 'huecos', 'basura', 'mi barrio', 'alumbrado'],
];

const nombresDepto: [string, string][] = departamentos
  .flatMap((d): [string, string][] => {
    const n = limpiar(d.nombre).trim();
    const alias: Record<string, string[]> = { '11': ['bogota'], '88': ['san andres'], '76': ['valle'] };
    return [n, ...(alias[d.codigo] ?? [])].map((x) => [x, d.codigo]);
  })
  // Los largos primero: «Norte de Santander» antes que «Santander».
  .sort((a, b) => b[0].length - a[0].length);

function buscarDeptos(texto: string): Departamento[] {
  const original = texto;
  const r: { d: Departamento; en: number }[] = [];
  for (const [nombre, codigo] of nombresDepto) {
    if (!dice(texto, nombre)) continue;
    texto = texto.replaceAll(` ${nombre} `, ' | ');
    const d = departamentos.find((x) => x.codigo === codigo)!;
    if (!r.some((x) => x.d === d)) r.push({ d, en: original.indexOf(` ${nombre} `) });
  }
  // En el orden en que se nombraron.
  return r.sort((a, b) => a.en - b.en).map((x) => x.d);
}
const buscar = <K extends string>(texto: string, mapa: Record<K, string[]>) => (Object.keys(mapa) as K[]).find((k) => dice(texto, ...mapa[k]));
const buscarCargo = (texto: string): string | undefined =>
  cargos.find((c) => {
    const [nombre, apellido] = limpiar(c.persona).trim().split(' ');
    return dice(texto, `${nombre} ${apellido}`);
  })?.id ?? buscar(texto, DE_CARGO);

const numero = (v: number, d: number) => v.toLocaleString('es-CO', { minimumFractionDigits: d, maximumFractionDigits: d });
const valor = (t: Tema, v: number | null) =>
  v === null ? 'Sin dato' : t.id === 'economia' ? `$${numero(v, 1)} millones` : numero(v, t.decimales) + (t.unidad ? ` ${t.unidad}` : '');
const minuscula = (s: string) => s[0]!.toLowerCase() + s.slice(1);
const fuente = (t: Tema) => ({ texto: `Fuente: ${t.fuente}, ${t.anio}`, url: t.url });

function deTemaYDepto(t: Tema, d: Departamento): Respuesta {
  const p = puestosDe(t, departamentos);
  const v = d.valores[t.id];
  const enlaces = [{ texto: `Ver ${d.nombre} en el mapa`, ir: { vista: t.id, departamento: d.codigo } }, fuente(t)];
  if (v === null) return { texto: [`Melipo no tiene el dato de ${t.nombre.toLowerCase()} de ${d.nombre}.`], enlaces };
  return {
    texto: [`${d.nombre}: ${valor(t, v)}.`, `Es el dato de «${t.indicador}» de ${t.anio}. ${d.nombre} ocupa el puesto ${p.get(d.codigo)} entre ${p.size} departamentos, donde el 1 es el mejor.`],
    enlaces,
    sugerencias: [`¿Cómo está ${d.nombre}?`, `¿Qué departamento está mejor en ${t.nombre.toLowerCase()}?`],
  };
}

function comparar(a: Departamento, b: Departamento, t: Tema | undefined, generales: Map<string, number | null>): Respuesta {
  const lista = t ? [t] : temas;
  const general = (d: Departamento) => { const g = generales.get(d.codigo) ?? null; return g === null ? 'sin puntaje' : `${Math.round(g)} de 100`; };
  return {
    texto: [t ? `«${t.indicador}» en ${t.anio}:` : `Puntaje general: ${a.nombre}, ${general(a)}; ${b.nombre}, ${general(b)}. Por temas (${a.nombre} / ${b.nombre}):`],
    filas: t ? [a, b].map((d) => [d.nombre, valor(t, d.valores[t.id])]) : lista.map((x) => [x.nombre, `${valor(x, a.valores[x.id])} / ${valor(x, b.valores[x.id])}`]),
    enlaces: [a, b].map((d) => ({ texto: `Ver ${d.nombre}`, ir: { vista: t?.id ?? 'general', departamento: d.codigo } })),
  };
}

function deDepto(d: Departamento, generales: Map<string, number | null>): Respuesta {
  const g = generales.get(d.codigo) ?? null;
  const p = puestos(generales);
  const orden = temas.flatMap((t) => { const n = porTema.get(t.id)!.get(d.codigo) ?? null; return n === null ? [] : [{ t, n }]; }).sort((a, b) => b.n - a.n);
  const fila = ({ t }: { t: Tema }): [string, string] => [t.nombre, `${valor(t, d.valores[t.id])} · puesto ${puestosDe(t, departamentos).get(d.codigo)}`];
  return {
    texto: [
      `${d.nombre} tiene ${numero(d.poblacion, 0)} habitantes${g === null ? '.' : ` y un puntaje general de ${Math.round(g)} de 100: puesto ${p.get(d.codigo)} de ${p.size}.`}`,
      `Le va mejor en ${orden.slice(0, 2).map((x) => x.t.nombre.toLowerCase()).join(' y ')}. Le va peor en ${orden.slice(-2).reverse().map((x) => x.t.nombre.toLowerCase()).join(' y ')}.`,
    ],
    filas: [...orden.slice(0, 2), ...orden.slice(-2)].map(fila),
    enlaces: [{ texto: `Ver ${d.nombre} completo`, ir: { vista: 'general', departamento: d.codigo } }],
    sugerencias: [`¿Cómo está la salud en ${d.nombre}?`, `Compara ${d.nombre} con ${d.codigo === '11' ? 'Antioquia' : 'Bogotá'}`],
  };
}

function ranking(nombre: string, puntos: Map<string, number | null>, texto: (d: Departamento) => string, peorPrimero: boolean, intro: string[], enlaces: Respuesta['enlaces']): Respuesta {
  const orden = departamentos.filter((d) => (puntos.get(d.codigo) ?? null) !== null).sort((a, b) => puntos.get(b.codigo)! - puntos.get(a.codigo)!);
  if (peorPrimero) orden.reverse();
  return {
    texto: [`En ${nombre}, ${peorPrimero ? 'los departamentos que están peor son' : 'los departamentos que están mejor son'}:`, ...intro],
    filas: orden.slice(0, 5).map((d, i) => [`${i + 1}. ${d.nombre}`, texto(d)]),
    enlaces,
    sugerencias: [`¿Cómo está ${orden[0]!.nombre}?`, peorPrimero ? `¿Quién está mejor en ${nombre}?` : `¿Quién está peor en ${nombre}?`],
  };
}

function deCargo(c: Cargo, q: string, conDepto: boolean): Respuesta {
  const oficina = (id: string) => cargos.find((x) => x.id === id)!.oficina;
  const p = personas[c.id]!;
  const base = { enlaces: [{ texto: `Ver el perfil de ${c.persona}`, ir: { cargo: c.id } }], ejemplo: true };
  const otras = ['¿Quién vigila su trabajo?', '¿Tiene procesos o condenas?', '¿Quién estuvo antes?'];
  const quien = `${c.persona} (${c.cargo}, ${c.oficina})`;
  if (dice(q, 'a quien vigila', 'a quienes vigila')) {
    const r = relaciones.filter((x) => x.tipo === 'vigila' && x.de === c.id);
    return { ...base, texto: r.length ? [`${c.oficina}:`, ...r.map((x) => `• ${x.frase} ${oficina(x.a)}.`)] : [`En Melipo no hay nadie que ${c.oficina} vigile directamente.`], ejemplo: false };
  }
  if (dice(q, 'vigila', 'vigilan', 'controla', 'controlan', 'supervisa', 'investiga a', 'juzga a')) {
    const r = relaciones.filter((x) => x.tipo === 'vigila' && x.a === c.id);
    return { ...base, texto: r.length ? [`Vigilan a ${c.oficina}:`, ...r.map((x) => `• ${oficina(x.de)}: ${minuscula(x.frase)} ${c.oficina}.`)] : [`Melipo todavía no explica quién vigila a ${c.oficina}.`], sugerencias: otras.slice(1), ejemplo: false };
  }
  if (dice(q, 'proceso', 'procesos', 'condena', 'condenas', 'condenado', 'condenada', 'investigacion', 'investigaciones', 'investigado', 'investigada', 'delitos', 'antecedentes', 'corrupto', 'corrupta', 'sancion', 'sanciones')) {
    const casos = procesos[c.id] ?? [];
    const antes = anteriores[c.id]!.filter((x) => x.condena);
    return {
      ...base,
      texto: [
        casos.length ? `${quien} tiene esto registrado:` : `${quien} no tiene procesos ni condenas en Melipo.`,
        ...casos.map((x) => `• ${x.asunto} (${x.quien}, ${x.anio}): ${ESTADOS[x.estado].nombre.toLowerCase()}. ${x.detalle ?? ESTADOS[x.estado].significa}`),
        ...(casos.length ? ['Una investigación no es una condena.'] : []),
        ...antes.map((x) => `Antes, ${x.nombre} (${x.desde} – ${x.hasta}): ${minuscula(x.condena!)}.`),
      ],
      sugerencias: [otras[2]!, otras[0]!],
    };
  }
  if (dice(q, 'antes', 'anterior', 'anteriores', 'pasados', 'antecesor', 'antecesores') && !dice(q, 'trabajo', 'trabajaba'))
    return { ...base, texto: [`Han estado en ${c.oficina}:`], filas: [[c.persona, `${p.desde} – hoy`], ...anteriores[c.id]!.map((x): [string, string] => [x.nombre, `${x.desde} – ${x.hasta}`])], sugerencias: [otras[1]!, '¿Dónde ha trabajado?'] };
  if (dice(q, 'dura', 'tiempo', 'periodo', 'anos')) return { ...base, texto: [`${c.oficina}: ${minuscula(c.dura)}`], sugerencias: otras.slice(0, 2), ejemplo: false };
  if (dice(q, 'elige', 'eligen', 'escoge', 'nombra', 'como llega', 'llega')) return { ...base, texto: [`${c.oficina}: ${minuscula(c.llega)}`], sugerencias: otras.slice(0, 2), ejemplo: false };
  if (dice(q, 'estudio', 'estudios', 'educacion', 'universidad', 'profesion'))
    return { ...base, texto: [`${quien} estudió:`], filas: p.estudios.map((e) => [e.titulo, `${e.lugar}, ${e.anio}`]), sugerencias: ['¿Dónde ha trabajado?'] };
  if (dice(q, 'trabajado', 'trayectoria', 'experiencia', 'historia', 'trabajaba', 'hoja de vida'))
    return { ...base, texto: [`${quien} ha trabajado como:`], filas: p.trayectoria.map((t) => [t.puesto, `${t.desde} – ${t.hasta}`]), sugerencias: ['¿Qué estudió?'] };
  return {
    ...base,
    texto: [
      ...(conDepto ? ['Melipo todavía no tiene a las personas que gobiernan cada departamento o municipio. Esto es un ejemplo:'] : []),
      `${quien}. ${c.trabajo}`, ...c.tareas.map((t) => `• ${t}.`),
    ],
    sugerencias: otras,
  };
}

let secciones: EnChat[] = [];
/** Las secciones se conectan desde fuera para que este archivo no dependa de ellas. */
export const conectar = (s: EnChat[]) => { secciones = s; };

/** Contesta con lo que hay en Melipo y actualiza el contexto. */
export function responder(pregunta: string, generales: Map<string, number | null>, contexto: Contexto = {}): Respuesta {
  const q = limpiar(pregunta);
  for (const s of secciones) {
    const r = dice(q, ...s.palabras.map((p) => limpiar(p).trim())) ? s.responder(q) : null;
    if (r) return r;
  }
  const deptos = buscarDeptos(q);
  let temaId = buscar(q, DE_TEMA);
  let cargoId = buscarCargo(q);
  const sigue = q.startsWith(' y ');
  if (sigue && deptos.length === 1 && !temaId && !cargoId) temaId = contexto.tema;
  if (sigue && temaId && !deptos.length && contexto.departamento) deptos.push(departamentos.find((d) => d.codigo === contexto.departamento)!);
  // «¿Cuánto dura?» se refiere a la última persona de la que se habló.
  if (!cargoId && contexto.cargo && !deptos.length && dice(q, 'su', 'dura', 'estudio', 'elige', 'eligen', 'trabajado', 'vigila', 'llega', 'procesos', 'condenas', 'antes', 'anterior', 'esa oficina')) cargoId = contexto.cargo;
  const tema = temas.find((t) => t.id === temaId);
  const mejor = dice(q, 'mejor', 'mejores', 'menos', 'rico', 'ricos', 'seguro', 'seguros', 'primero');
  const peor = dice(q, 'peor', 'peores', 'mas', 'pobre', 'pobres', 'violento', 'violentos', 'inseguro', 'peligroso', 'ultimo');
  const compara = dice(q, 'departamento', 'departamentos', 'donde', 'region', 'regiones', 'lugar', 'mapa') || mejor || dice(q, 'peor', 'peores');

  if (dice(q, 'documento', 'documentos', 'fuente', 'fuentes', 'constitucion', 'archivo', 'archivos', 'descargar', 'de donde salen')) {
    if (tema) return { texto: [`El dato de ${tema.nombre.toLowerCase()} es «${tema.indicador}», de ${tema.anio}. Lo publica ${tema.fuente}.`], enlaces: [{ texto: `Ver ${tema.nombre.toLowerCase()} por departamento`, ir: { vista: tema.id } }, fuente(tema)] };
    if (dice(q, 'constitucion')) return { texto: ['Aquí puedes leer la Constitución de 1991 completa. De ahí sale lo que Melipo explica sobre las ramas del poder.'], enlaces: [{ texto: 'Ver las ramas del poder', ir: { vista: 'poder' } }, { texto: 'Constitución Política de Colombia', url: CONSTITUCION }] };
    return { texto: ['Estos son los documentos y las fuentes que usa Melipo:'], enlaces: [{ texto: 'Ver todas las fuentes', ir: { vista: 'fuentes' } }, { texto: 'Constitución Política de Colombia', url: CONSTITUCION }, ...temas.map((t) => ({ texto: `${t.nombre}: ${t.fuente}, ${t.anio}`, url: t.url }))] };
  }

  const i = DE_AYUDA.findIndex((p) => dice(q, ...p));
  if (i >= 0 && !cargoId) {
    const c = cargos.find((x) => x.id === ayudas[i]!.cargo)!;
    contexto.cargo = c.id;
    return {
      texto: [`Puedes acudir a: ${c.oficina}.`, c.trabajo, ...(i === 0 ? ['Si estás en peligro ahora mismo, llama al 123.'] : [])],
      enlaces: [{ texto: `Conocer ${c.oficina}`, ir: { cargo: c.id } }],
      sugerencias: ['¿Quién dirige esa oficina?'],
    };
  }

  if (cargoId) {
    contexto.cargo = cargoId;
    return deCargo(cargos.find((c) => c.id === cargoId)!, q, deptos.length > 0);
  }

  if (deptos.length) {
    contexto.departamento = deptos[0]!.codigo;
    if (tema) contexto.tema = tema.id;
    if (deptos.length > 1) return comparar(deptos[0]!, deptos[1]!, tema, generales);
    return tema ? deTemaYDepto(tema, deptos[0]!) : deDepto(deptos[0]!, generales);
  }

  const cifraId = buscar(q, DE_CIFRA);
  if (cifraId && !(tema && compara)) {
    const c = cifras.find((x) => x.id === cifraId)!;
    const [antes, ahora] = c.serie.slice(-2) as [number, number];
    const escribe = (v: number) => `${c.prefijo}${numero(v, c.decimales)} ${c.unidad}`;
    if (tema) contexto.tema = tema.id;
    return {
      texto: [`${c.nombre} en Colombia: ${escribe(ahora)} en ${ULTIMO_ANIO}.`, `El año anterior fue de ${escribe(antes)}.`],
      enlaces: [{ texto: 'Ver el Panorama', ir: { vista: 'panorama' } }],
      sugerencias: tema ? [`¿Qué departamento está mejor en ${tema.nombre.toLowerCase()}?`] : ['¿Cómo está la inflación?', '¿Y el desempleo?'],
      ejemplo: true,
    };
  }

  if (tema) {
    contexto.tema = tema.id;
    // «Más pobreza» es peor, pero «más internet» es mejor.
    const pidePeor = dice(q, 'peor', 'peores', 'pobre', 'pobres', 'violento', 'violentos', 'inseguro', 'peligroso', 'ultimo') ||
      (dice(q, 'mas') && !tema.masEsMejor && !dice(q, 'seguro', 'seguros')) || (dice(q, 'menos') && tema.masEsMejor && !dice(q, 'pobre', 'pobres'));
    return ranking(tema.nombre.toLowerCase(), porTema.get(tema.id)!, (d) => valor(tema, d.valores[tema.id]), pidePeor, [`Se mide con «${tema.indicador}», de ${tema.anio}.`],
      [{ texto: `Ver el mapa de ${tema.nombre.toLowerCase()}`, ir: { vista: tema.id } }, fuente(tema)]);
  }

  if (dice(q, 'puntaje', 'calcula', 'calculan') && !(mejor || peor))
    return { texto: ['El puntaje va de 0 a 100 y compara a los departamentos entre sí en nueve temas.', '100 quiere decir que está entre los mejores del país, no que el problema esté resuelto. Todos los temas cuentan igual.'], enlaces: [{ texto: 'Ver el puntaje general', ir: { vista: 'general' } }] };
  if ((mejor || peor) && dice(q, 'departamento', 'departamentos', 'puntaje', 'colombia', 'region', 'vivir'))
    return ranking('el puntaje general', generales, (d) => `${Math.round(generales.get(d.codigo)!)} de 100`, !mejor, [], [{ texto: 'Ver el puntaje general', ir: { vista: 'general' } }]);

  if (dice(q, 'poder', 'ramas', 'rama', 'manda', 'gobierno', 'gobierna', 'leyes', 'ley', 'estado', 'justicia'))
    return {
      texto: ['En Colombia nadie manda solo. El poder se reparte así:'],
      filas: grupos.map((g) => [g.hace, g.nombre]),
      enlaces: [{ texto: 'Ver las ramas del poder', ir: { vista: 'poder' } }],
      sugerencias: ['¿Qué hace el Congreso?', '¿Qué hace la Fiscalía?'],
    };
  if (dice(q, 'hola', 'buenas', 'buenos dias', 'ayuda', 'puedes hacer', 'que sabes', 'melipo', 'quien eres'))
    return { texto: ['Hola. Puedo contarte cómo está cada departamento, quién hace qué en el Estado y a quién acudir si tienes un problema.', 'Todavía soy una simulación: solo respondo con lo que hay en Melipo.'], sugerencias: INICIALES };
  if (dice(q, 'gracias', 'muchas gracias')) return { texto: ['Con gusto. Pregúntame lo que quieras.'] };
  return { texto: ['No encontré eso en Melipo, y prefiero no inventar una respuesta.', 'Prueba con un departamento, un tema como salud o agua, o un cargo como alcalde o fiscal.'], sugerencias: INICIALES };
}
