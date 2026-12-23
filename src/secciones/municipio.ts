import { limpiar, type Respuesta } from '../asistente';
import crudo from '../datos/colombia.json';
import { dibujarRetrato } from '../personas';
import { general, normalizar, puestos, type Pesos } from '../puntaje';
import { ruta } from '../ruta';
import type { Datos } from '../tipos';
import { ATRAS, barra, cabecera, CAMPO, dice, dinero, FLECHA, seguro, type EnChat, type Ir, type Seccion } from './base';
import { municipios, type Municipio } from './lugares';
import { ASPECTOS, deptoEn, enPalabras, guardado, guardar, municipioEn, SERVICIOS, servicios } from './municipio.datos';
import { pantalla } from './regalias';
import { ANIOS, regaliasDe } from './regalias.datos';

const { temas, departamentos } = crudo as Datos;
const porTema = new Map(temas.map((t) => [t.id, normalizar(t, departamentos)]));
const pesos = Object.fromEntries(temas.map((t) => [t.id, 1])) as Pesos;
const generales = new Map(departamentos.map((d) => [d.codigo, general(d.codigo, temas, porTema, pesos)]));
const lugar = puestos(generales);

/** Cómo va el departamento frente a los demás, con los datos oficiales: por tercios de la tabla. */
export function comoVa(codigo: string) {
  const puesto = lugar.get(codigo);
  const orden = temas.flatMap((t) => { const n = porTema.get(t.id)!.get(codigo) ?? null; return n === null ? [] : [{ nombre: t.nombre.toLowerCase(), n }]; }).sort((a, b) => b.n - a.n);
  const dos = (x: typeof orden) => x.map((t) => t.nombre).join(' y ');
  return {
    puesto, de: lugar.size, puntaje: generales.get(codigo) ?? null,
    palabra: puesto === undefined ? null : puesto <= lugar.size / 3 ? 'bien' : puesto <= (lugar.size * 2) / 3 ? 'regular' : 'mal',
    mejor: dos(orden.slice(0, 2)), peor: dos(orden.slice(-2).reverse()),
  };
}

const coincide = (m: Municipio, texto: string) => limpiar(`${m.nombre} ${m.departamento}`).includes(limpiar(texto).trimEnd());
const boton = (m: Municipio) => `<li class="grid"><button type="button" data-elegir="${m.id}" class="ficha flex min-h-16 items-center gap-3 p-4 text-left">
  <span class="min-w-0 flex-1"><span class="block text-lg leading-tight font-semibold text-tinta">${m.nombre}</span><span class="block text-base text-tinta-3">${m.departamento}</span></span>${FLECHA}</button></li>`;
function resultados(texto: string) {
  const r = municipios.filter((m) => coincide(m, texto));
  return r.length
    ? `<ul class="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">${r.map(boton).join('')}</ul>`
    : `<div class="tarjeta p-5"><p class="text-base wrap-anywhere">No tenemos «${seguro(texto.trim())}» todavía. Por ahora hay ${municipios.length} municipios.</p><button type="button" data-todos class="boton mt-4 min-h-11">Ver los ${municipios.length} municipios</button></div>`;
}
const cuantos = (texto: string) => {
  const n = municipios.filter((m) => coincide(m, texto)).length;
  return n === 1 ? '1 municipio' : `${n} municipios`;
};

const elegir = () => {
  const mio = guardado();
  return `
  ${mio ? `<nav aria-label="Volver" class="mb-6"><button type="button" data-ver="${mio.id}" class="boton min-h-11">${ATRAS}Volver a ${mio.nombre}</button></nav>` : ''}
  <div>${cabecera('¿Dónde vives?', `Elige tu municipio y mira quién lo gobierna, cómo está y en qué se gasta la plata. Es una prueba: por ahora solo hay ${municipios.length} municipios.`)}</div>
  <div class="mt-6 max-w-md"><label for="busca-municipio" class="mb-2 block text-base font-medium text-tinta">Busca tu municipio</label>
    <input id="busca-municipio" type="search" autocomplete="off" placeholder="Por ejemplo: Pasto" class="${CAMPO}" /></div>
  <p data-cuantos aria-live="polite" class="mt-4 mb-3 text-base text-tinta-3">${cuantos('')}</p>
  <div data-resultados>${resultados('')}</div>`;
};

function detalle(m: Municipio) {
  const mio = guardado();
  const d = comoVa(m.codigoDepto);
  const plata = regaliasDe(m.id)!;
  const bloque = (titulo: string, aviso: string, contenido: string) => `<section class="tarjeta p-5"><div class="flex flex-wrap items-center gap-x-3 gap-y-1"><h3 class="text-lg font-semibold">${titulo}</h3><span class="etiqueta">${aviso}</span></div>${contenido}</section>`;
  const persona = (nombre: string, puesto: string, de: string, cargo: string) => `<li class="flex items-start gap-4"><span class="retrato size-18 overflow-hidden">${dibujarRetrato(ASPECTOS[nombre]!)}</span>
    <div class="min-w-0 flex-1"><p class="text-lg leading-tight font-semibold text-tinta">${nombre}</p><p class="text-base text-tinta-2">${puesto} de ${de}</p>
      <button type="button" data-cargo="${cargo}" class="boton mt-3 min-h-11 whitespace-normal max-sm:px-3">¿Qué hace ${puesto.endsWith('a') ? 'una' : 'un'} ${puesto.toLowerCase()}?</button></div></li>`;
  const acceso = (vista: string, titulo: string, texto: string) => `<button type="button" data-vista="${vista}" class="ficha flex items-center gap-3 p-5 text-left">
    <span class="min-w-0 flex-1"><span class="block text-lg leading-tight font-semibold text-tinta">${titulo}</span><span class="mt-1 block text-base text-tinta-2">${texto}</span></span>${FLECHA}</button>`;
  return `
    <nav aria-label="Cambiar" class="mb-6 flex flex-wrap gap-2"><button type="button" data-cambiar class="boton min-h-11">Cambiar de municipio</button>
      ${mio && mio !== m ? `<button type="button" data-ver="${mio.id}" class="boton min-h-11">${ATRAS}Volver a ${mio.nombre}</button>` : ''}
      ${mio === m ? '' : `<button type="button" data-elegir="${m.id}" class="boton min-h-11">Vivo aquí</button>`}</nav>
    <div data-id="${m.id}">${cabecera(m.nombre, `${mio === m ? 'Tu municipio, en' : 'Municipio de'} ${m.departamento}. Esto es lo más importante, de un vistazo.`, false)}</div>
    <div class="mt-6 grid grid-cols-[minmax(0,1fr)] items-start gap-3 md:grid-cols-2">
      <div class="grid gap-3">
        ${bloque('Quién gobierna', 'Personas inventadas', `<ul class="mt-4 space-y-6">${persona(m.alcalde, m.cargo, m.nombre, 'alcaldias')}${persona(m.gobernador, m.cargoGobernador, m.departamento, 'gobernaciones')}</ul>`)}
        ${bloque(`Cómo está ${m.departamento}`, 'Dato oficial del departamento', `<p class="mt-3 text-base">${d.palabra === null ? `Faltan datos para comparar a ${m.departamento} con los demás departamentos.` : `Frente a los demás departamentos, <strong class="font-semibold text-tinta">va ${d.palabra}</strong>: puesto ${d.puesto} de ${d.de}. El 1 es el mejor.`}</p>
          <p class="mt-2 text-base">Le va mejor en ${d.mejor}. Le va peor en ${d.peor}.</p>
          <button type="button" data-departamento="${m.codigoDepto}" class="boton mt-4 min-h-11">Ver ${m.departamento} completo</button>`)}
      </div>
      <div class="grid gap-3">
        ${bloque('Cómo están los servicios', 'Datos de ejemplo', `<ul class="mt-4 space-y-4">${SERVICIOS.map(([nombre, que], i) => {
          const n = servicios[m.id]![i]!;
          return `<li class="space-y-1.5"><span class="flex items-baseline justify-between gap-3 text-base"><span class="font-medium text-tinta">${nombre}</span><span class="text-tinta">${enPalabras(n)}</span></span>${barra(n)}<span class="block text-tinta-2">${n} de cada 100 ${que}</span></li>`;
        }).join('')}</ul><p class="mt-4 text-tinta-3">Bien: 85 o más de cada 100. Regular: de 60 a 84. Mal: menos de 60.</p>`)}
      </div>
    </div>
    <h3 class="mt-10 text-xl font-semibold">La plata y la gente de ${m.nombre}</h3><p class="mt-1 text-base text-tinta-3">Datos de ejemplo.</p>
    <div class="mt-4 grid gap-3 md:grid-cols-3">
      ${acceso('regalias', 'Regalías', `Recibió ${dinero(plata.total)} del petróleo y las minas entre ${ANIOS[0]} y ${ANIOS.at(-1)}. Quedan ${dinero(plata.sinGastar)} sin gastar.`)}
      ${acceso('contratos', 'Contratos', 'Mira a quién se le paga y para qué.')}
      ${acceso('participa', 'Reportes y propuestas', 'Cuenta qué está mal o propón una idea.')}
    </div>`;
}

export function crear(ir: Ir): Seccion {
  const el = document.createElement('section');
  el.className = 'entra mx-auto max-w-5xl';
  let actual = guardado();
  el.innerHTML = actual ? detalle(actual) : elegir();
  const marcarRuta = () => {
    const m = actual;
    ruta('municipio', m ? [{ texto: m.nombre, abrir: () => ver(m.id) }] : []);
  };
  const ver = (id: string, desde: 1 | -1 = 1) => {
    actual = municipios.find((m) => m.id === id);
    pantalla(el, actual ? detalle(actual) : elegir(), desde);
    marcarRuta();
  };
  const inicio = () => ver('', -1);
  marcarRuta();
  const filtrar = (texto: string) => {
    el.querySelector('[data-resultados]')!.innerHTML = resultados(texto);
    el.querySelector('[data-cuantos]')!.textContent = cuantos(texto);
  };
  el.addEventListener('input', (e) => filtrar((e.target as HTMLInputElement).value));
  el.addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLElement>('button');
    if (!b) return;
    const { elegir: elegido, ver: otro, cargo, departamento, vista } = b.dataset;
    if (cargo) ir({ cargo });
    else if (departamento) ir({ vista: 'general', departamento });
    else if (vista) ir({ vista, foco: actual!.id });
    else if (otro) ver(otro, -1);
    else if (elegido) { guardar(elegido); ver(elegido); }
    else if (b.dataset.todos !== undefined) {
      const campo = el.querySelector('input')!;
      campo.value = '';
      filtrar('');
      campo.focus();
    } else inicio();
  });
  return { el, abrir: (id) => ver(id), inicio };
}

// De esto contestan mejor otras secciones o el perfil general del cargo.
const DE_OTROS = ['contrato', 'contratos', 'regalias', 'regalia', 'petroleo', 'promesa', 'promesas', 'prometio', 'cumplio', 'presupuesto', 'reporte', 'reportes', 'reportar', 'propuesta', 'propuestas',
  'elecciones', 'candidato', 'candidatos', 'candidata', 'votar', 'vigila', 'vigilan', 'que hace', 'cuanto dura', 'como se elige', 'quien elige', 'eleccion', 'partido', 'campana', 'financio', 'robaron', 'denunciar', 'denuncia', 'denuncio'];

export const chat: EnChat = {
  palabras: ['mi municipio', 'mi ciudad', 'mi pueblo', 'mi alcalde', 'mi alcaldesa', 'mi gobernador', 'mi gobernadora', 'alcalde', 'alcaldesa', 'gobernador', 'gobernadora', ...municipios.map((m) => limpiar(m.nombre).trim())],
  responder(q): Respuesta | null {
    if (dice(q, ...DE_OTROS)) return null;
    const deAlcalde = dice(q, 'alcalde', 'alcaldesa'), deGobernador = dice(q, 'gobernador', 'gobernadora');
    const mi = dice(q, 'mi municipio', 'mi ciudad', 'mi pueblo', 'mi alcalde', 'mi alcaldesa', 'mi gobernador', 'mi gobernadora');
    const nombrado = municipioEn(q);
    const enDepto = nombrado ? [] : deptoEn(q);
    const m = nombrado ?? (enDepto.length ? undefined : mi ? guardado() : undefined);
    const casos = /proceso|condena|investiga|corrupt|sancion/.test(q) ? ['Melipo todavía no tiene los procesos ni las condenas de esta persona.'] : [];
    const enlace = (x: Municipio) => ({ texto: `Ver ${x.nombre}`, ir: { vista: 'municipio', foco: x.id } });

    if (enDepto.length && deGobernador) {
      const x = enDepto[0]!;
      return { texto: [`${x.gobernador} es ${x.cargoGobernador.toLowerCase()} de ${x.departamento}.`, ...casos], enlaces: enDepto.map(enlace), sugerencias: [`¿Quién gobierna la ciudad de ${x.nombre}?`], ejemplo: true };
    }
    if (enDepto.length && deAlcalde)
      return { texto: [`En ${enDepto[0]!.departamento}, Melipo tiene por ahora:`], filas: enDepto.map((x) => [`${x.cargo} de ${x.nombre}`, x.alcalde]), enlaces: enDepto.map(enlace), sugerencias: [`¿Quién es gobernador de ${enDepto[0]!.departamento}?`], ejemplo: true };
    if (!m)
      return mi && !enDepto.length ? { texto: ['Todavía no sé dónde vives. Elige tu municipio y te cuento.', `Por ahora hay ${municipios.length}.`], enlaces: [{ texto: 'Elegir mi municipio', ir: { vista: 'municipio' } }], sugerencias: ['¿Quién es el alcalde de Medellín?'] } : null;
    if (deGobernador && !deAlcalde)
      return { texto: [`${m.nombre} queda en ${m.departamento}. ${m.gobernador} es ${m.cargoGobernador.toLowerCase()} de ${m.departamento}.`, ...casos], enlaces: [enlace(m)], sugerencias: [`¿Quién gobierna la ciudad de ${m.nombre}?`], ejemplo: true };
    if (deAlcalde || dice(q, 'gobierna', 'manda'))
      return { texto: [`${m.alcalde} es ${m.cargo.toLowerCase()} de ${m.nombre}, ${m.departamento}.`, ...casos], enlaces: [enlace(m)], sugerencias: [`¿Cómo está la ciudad de ${m.nombre}?`, `¿Quién es gobernador de ${m.departamento}?`], ejemplo: true };
    // Nombrar una ciudad no basta: «me robaron en Cali» o «el pasto» no preguntan por el municipio.
    if (!mi && q.trim() !== limpiar(m.nombre).trim() && !dice(q, 'como esta', 'como va', 'como vive', 'ciudad', 'municipio', 'servicios', 'agua', 'luz', 'internet', 'colegios', 'basura', 'vias')) return null;
    return {
      texto: [`${m.nombre}, ${m.departamento}. ${m.cargo}: ${m.alcalde}.`, 'De cada 100, así están los servicios:'],
      filas: SERVICIOS.map(([nombre], i) => { const n = servicios[m.id]![i]!; return [nombre, `${n} · ${enPalabras(n)}`]; }),
      enlaces: [enlace(m)], sugerencias: [`¿Quién gobierna la ciudad de ${m.nombre}?`, `¿Quién es gobernador de ${m.departamento}?`], ejemplo: true,
    };
  },
};
