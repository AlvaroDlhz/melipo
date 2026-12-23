import { limpiar, type Respuesta } from '../asistente';
import { crearMapa } from '../mapa';
import { llega } from '../movimiento';
import { ruta } from '../ruta';
import { bandera, tiene } from '../simbolos';
import { ATRAS, barra, cabecera, CAMPO, dice, dinero, FLECHA, seguro, type EnChat, type Ir, type Seccion } from './base';
import { alertas, contratos, empresas, enLugar, entidades, HOY, porEmpresa, REGLAS, suma, type Contrato, type Modo } from './contratos.datos';
import { codigoDe, nombreDe, nombreDepto, regiones } from './territorio';

const MODOS: Record<Modo, { simple: string; oficial: string; explica: string }> = {
  abierto: { simple: 'Concurso abierto', oficial: 'licitación pública', explica: 'Varias empresas pueden presentarse y se escoge la mejor oferta.' },
  directo: { simple: 'A dedo', oficial: 'contratación directa', explica: 'La entidad escoge la empresa sin concurso. La ley lo permite en algunos casos, como una urgencia.' },
};
const AVISO = 'Una alerta es una razón para mirar mejor. No es una prueba de delito.';
const PARTES = { lugar: 'Por lugar', entidad: 'Por quién paga', empresa: 'Por quién recibe', alertas: 'Con alertas', todos: 'Todos' };
type Parte = keyof typeof PARTES;

/** 'co' son los contratos que sirven a varios lugares. */
const nombreLugar = (codigo: string) => (codigo === 'co' ? 'Varios lugares del país' : nombreDe(codigo)!);
const lugar = (c: Contrato) => nombreLugar(c.codigo);
const cuenta = (n: number, uno: string, varios = `${uno}s`) => `${n} ${n === 1 ? uno : varios}`;
const fecha = (iso: string) => new Date(iso).toLocaleDateString('es-CO', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const conAlertas = (lista: Contrato[]) => lista.filter((c) => alertas(c).length);
const porValor = (lista: Contrato[]) => [...lista].sort((a, b) => b.valor - a.valor);
const deptosCon = [...new Set(contratos.map((c) => c.codigo).filter((c) => c !== 'co').map((c) => c.slice(0, 2)))];
const municipiosDe = (depto: string) => [...new Set(enLugar(depto).map((c) => c.codigo))].sort((a, b) => suma(enLugar(b)) - suma(enLugar(a)));
/** El lugar de una entidad, para su bandera: el de sus contratos, o el departamento si es una gobernación. */
const banderaEntidad = (nombre: string) => {
  const c = contratos.find((x) => x.entidad === nombre)!;
  return bandera(nombre.startsWith('Gobernación') ? c.codigo.slice(0, 2) : c.codigo, 'h-6 w-9');
};
/** Dentro de un texto, sin bandera no se deja el hueco. */
const banderita = (codigo: string, clase?: string) => (tiene('bandera', codigo) ? bandera(codigo, clase) : '');
const comoVa = (c: Contrato) => (c.avance === 100 ? 'Terminado' : c.fin < HOY || alertas(c).some((a) => a.nombre === 'Va atrasado') ? 'Atrasado' : 'En marcha');

const enlaceFila = (dato: string, texto: string) => `<button type="button" ${dato} class="enlace relative z-1 text-left">${texto}</button>`;
/** Una fila por contrato. Toda la fila lo abre; quién paga y quién recibe tienen su propio enlace. */
const filaContrato = (c: Contrato, conLugar = true) => {
  const n = alertas(c).length;
  return `<li class="fila relative grid grid-cols-[minmax(0,1fr)] items-center gap-x-4 gap-y-1.5 px-3 py-3 text-base @3xl:grid-cols-(--columnas)">
    <span class="min-w-0"><button type="button" data-contrato="${c.id}" class="block text-left leading-snug font-semibold text-tinta after:absolute after:inset-0 after:rounded-control focus-visible:outline-none focus-visible:after:outline-2">${c.que}</button>
      <span class="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-tinta-3 empty:hidden">${conLugar ? banderita(c.codigo, 'h-4 w-6') + lugar(c) : ''}${n ? `<span class="estado" data-estado="abierto">${cuenta(n, 'alerta')}</span>` : ''}</span></span>
    <span class="min-w-0 text-sm max-@3xl:order-3"><span class="text-tinta-3 @3xl:hidden">Paga: </span>${enlaceFila(`data-entidad="${entidades.indexOf(c.entidad)}"`, c.entidad)}</span>
    <span class="min-w-0 text-sm max-@3xl:order-4"><span class="text-tinta-3 @3xl:hidden">Recibe: </span>${enlaceFila(`data-empresa="${c.empresa}"`, empresas[c.empresa]!)}</span>
    <span class="min-w-0 text-sm max-@3xl:order-2"><span class="mb-1.5 flex justify-between gap-2"><span>${comoVa(c)}</span><span class="tabular-nums">${c.avance} %</span></span>${barra(c.avance)}</span>
    <span class="font-semibold text-tinta tabular-nums max-@3xl:order-1 @3xl:text-right">${dinero(c.valor)}</span></li>`;
};
/** Los nombres de las columnas van una sola vez; `dentro` son una o varias listas de filas. */
const tabla = (dentro: string) => `<div class="@container"><div class="[--columnas:minmax(0,1.6fr)_minmax(0,1fr)_minmax(0,1fr)_9rem_9rem]">
  <div aria-hidden="true" class="hidden gap-x-4 border-b border-linea px-3 pb-2 text-sm text-tinta-3 @3xl:grid @3xl:grid-cols-(--columnas)"><span>Para qué es</span><span>Quién paga</span><span>Quién recibe</span><span>Cómo va</span><span class="text-right">Cuánto vale</span></div>
  ${dentro}</div></div>`;
const filasContrato = (lista: Contrato[], conLugar = true) => `<ul class="divide-y divide-linea">${porValor(lista).map((c) => filaContrato(c, conLugar)).join('')}</ul>`;
const listaContratos = (lista: Contrato[]) => tabla(filasContrato(lista));

const resumen = (lista: Contrato[]) => { const n = conAlertas(lista).length; return `${cuenta(lista.length, 'contrato')}${n ? ` · ${lista.length > 1 ? `${n} ` : ''}con alertas` : ''}`; };
/** Una fila por lugar, entidad o empresa: cuántos contratos tiene y cuánto suman. */
const filaGrupo = (dato: string, simbolo: string, nombre: string, lista: Contrato[], mayor: number) => `<li><button type="button" ${dato} class="fila flex min-h-14 w-full items-center gap-3 px-3 py-2.5 text-left">
  ${simbolo}<span class="min-w-0 flex-1"><span class="flex flex-wrap justify-between gap-x-3 text-base"><span class="font-semibold text-tinta">${nombre}</span><span class="font-medium tabular-nums">${dinero(suma(lista))}</span></span>
  <span class="my-1.5 block">${barra(Math.max(1, (suma(lista) / mayor) * 100))}</span><span class="block text-sm text-tinta-3">${resumen(lista)}</span></span>${FLECHA}</button></li>`;
const grupo = (titulo: string, filas: string[], nota = '') => `<section class="tarjeta min-w-0 p-2 pt-4"><h3 class="px-3 text-base font-semibold">${titulo}</h3>${nota ? `<p class="px-3 text-sm text-tinta-3">${nota}</p>` : ''}<ul class="mt-1">${filas.join('')}</ul></section>`;
const deMayor = <T>(cosas: T[], lista: (x: T) => Contrato[]) => {
  const orden = cosas.map((x) => ({ x, suyos: lista(x) })).filter((g) => g.suyos.length).sort((a, b) => suma(b.suyos) - suma(a.suyos));
  return { orden, mayor: orden.length ? suma(orden[0]!.suyos) : 1 };
};
const COLUMNAS = 'grid grid-cols-[minmax(0,1fr)] items-start gap-3';

function partePorLugar() {
  const { mayor } = deMayor(deptosCon, enLugar), faltan = 33 - deptosCon.length;
  const porRegion = regiones.map((r) => ({ r, ...deMayor(r.deptos, enLugar) })).filter((x) => x.orden.length);
  return `<div class="${COLUMNAS} gap-x-5 lg:grid-cols-2">
    <div class="max-lg:hidden lg:sticky lg:top-15 [&_svg]:max-h-[calc(100dvh-19.5rem)]"><p class="text-base">Más claro, más dinero en contratos. Pulsa un departamento.</p><div data-mapa class="mt-3"></div></div>
    <div class="grid min-w-0 gap-3">
      ${porRegion.map(({ r, orden }) => grupo(`Región ${r.nombre}`, orden.map((g) => filaGrupo(`data-sitio="${g.x}"`, bandera(g.x, 'h-6 w-9'), nombreDepto(g.x), g.suyos, mayor)))).join('')}
      ${grupo('Todo el país', [filaGrupo('data-sitio="co"', bandera('co', 'h-6 w-9'), nombreLugar('co'), enLugar('co'), suma(enLugar('co')))], 'Contratos que sirven a varios departamentos a la vez.')}
      <p class="px-3 text-tinta-3">Los otros ${faltan} departamentos todavía no tienen contratos en Melipo.</p>
    </div></div>`;
}
const filaEntidad = (nombre: string, mayor: number) => filaGrupo(`data-entidad="${entidades.indexOf(nombre)}"`, banderaEntidad(nombre), nombre, contratos.filter((c) => c.entidad === nombre), mayor);
const filaEmpresa = (id: string, mayor: number) => filaGrupo(`data-empresa="${id}"`, '', empresas[id]!, contratos.filter((c) => c.empresa === id), mayor);
function partePorEntidad() {
  const tipos: [string, string, (e: string) => boolean][] = [
    ['Entidades del país', 'Trabajan para toda Colombia.', (e) => !/^(Alcaldía|Gobernación)/.test(e)],
    ['Gobernaciones', 'Gobiernan un departamento.', (e) => e.startsWith('Gobernación')],
    ['Alcaldías', 'Gobiernan un municipio.', (e) => e.startsWith('Alcaldía')],
  ];
  return `<div class="${COLUMNAS} lg:grid-cols-2 2xl:grid-cols-3">${tipos.map(([titulo, nota, es]) => {
    const { orden, mayor } = deMayor(entidades.filter(es), (e) => contratos.filter((c) => c.entidad === e));
    return grupo(titulo, orden.map((g) => filaEntidad(g.x, mayor)), nota);
  }).join('')}</div>`;
}
const partePorEmpresa = () => {
  const orden = porEmpresa();
  return grupo('Las empresas, de la que más recibe a la que menos', orden.map((e) => filaEmpresa(e.id, orden[0]!.total)), 'Recibir mucho no es malo por sí solo.');
};
const parteAlertas = () => `<div class="${COLUMNAS} 2xl:grid-cols-[minmax(0,1fr)_24rem]">
  <section class="tarjeta min-w-0 p-2 pt-4">${listaContratos(conAlertas(contratos))}</section>
  <section class="tarjeta p-5 text-base max-2xl:order-first"><h3 class="font-semibold">¿Qué es una alerta?</h3><p class="mt-1">${AVISO} Se calculan con estas cuatro reglas:</p>
    <ul class="mt-3 grid gap-3 sm:max-2xl:grid-cols-2">${REGLAS.map((r) => `<li><strong class="block font-semibold text-tinta">${r.nombre}</strong><span class="text-sm">${r.regla}</span></li>`).join('')}</ul></section></div>`;

function resultados(texto: string) {
  const palabras = limpiar(texto).trim().split(' ');
  const hay = (s: string) => { const x = limpiar(s); return palabras.every((p) => x.includes(p)); };
  const sitios = [...deptosCon, ...deptosCon.flatMap(municipiosDe)].filter((c) => hay(nombreLugar(c)));
  const pagan = entidades.filter(hay), reciben = Object.keys(empresas).filter((e) => hay(empresas[e]!));
  const suyos = contratos.filter((c) => hay(`${c.que} ${c.entidad} ${empresas[c.empresa]} ${lugar(c)} ${c.codigo === 'co' ? '' : nombreDepto(c.codigo)}`));
  if (!suyos.length && !sitios.length) return `<div class="tarjeta p-6 text-center"><p class="text-base">No hay nada con «${seguro(texto.trim())}». Prueba con otra palabra, como agua, Tunja o escuela.</p><button type="button" data-limpiar class="boton mt-4 min-h-11">Borrar la búsqueda</button></div>`;
  const mayor = suma(contratos), grupos = [
    sitios.length ? grupo('Lugares', sitios.map((c) => filaGrupo(`data-sitio="${c}"`, bandera(c, 'h-6 w-9'), nombreLugar(c), enLugar(c), mayor))) : '',
    pagan.length ? grupo('Quién paga', pagan.map((e) => filaEntidad(e, mayor))) : '',
    reciben.length ? grupo('Quién recibe', reciben.map((e) => filaEmpresa(e, mayor))) : '',
  ].filter(Boolean);
  return `${grupos.length ? `<div class="mb-3 ${COLUMNAS} ${grupos.length > 1 ? 'lg:grid-cols-2' : ''}">${grupos.join('')}</div>` : ''}
    <section class="tarjeta min-w-0 p-2 pt-4"><h3 class="px-3 pb-3 text-base font-semibold">${cuenta(suyos.length, 'contrato')} con «${seguro(texto.trim())}»</h3>${listaContratos(suyos)}</section>`;
}

const inicio = () => `
  ${cabecera('Contratos públicos', `Cuando el Estado necesita una obra o una compra, le paga a una empresa con un contrato. Aquí hay ${contratos.length}, que suman ${dinero(suma(contratos))}.`)}
  <label class="mt-4 grid max-w-2xl gap-1.5 text-base">Busca una palabra<input type="search" data-texto class="${CAMPO}" placeholder="Por ejemplo: escuela, Tunja, puente…" autocomplete="off" /></label>
  <div data-partes role="group" aria-label="Cómo ver los contratos" class="mt-4 flex flex-wrap gap-2">${(Object.keys(PARTES) as Parte[]).map((p) => `<button type="button" data-parte="${p}" class="boton min-h-11">${PARTES[p]}${p === 'alertas' ? ` (${conAlertas(contratos).length})` : p === 'todos' ? ` (${contratos.length})` : ''}</button>`).join('')}</div>
  <div data-contenido aria-live="polite" class="mt-4"></div>`;

const bloque = (titulo: string, contenido: string) => `<section class="tarjeta min-w-0 p-5"><h3 class="text-lg font-semibold">${titulo}</h3>${contenido}</section>`;
const medida = (texto: string, v: number) => `<div class="mt-4"><p class="mb-2 flex justify-between gap-3 text-base"><span>${texto}</span><strong class="font-semibold text-tinta tabular-nums">${v} %</strong></p>${barra(v)}</div>`;

const datoFila = (texto: string, valor: string, boton = '') => boton
  ? `<li><button type="button" ${boton} class="fila flex min-h-14 w-full items-center gap-3 px-3 py-2.5 text-left"><span class="min-w-0 flex-1"><span class="block text-sm text-tinta-3">${texto}</span><span class="flex items-center gap-2.5 text-base font-medium text-tinta">${valor}</span></span>${FLECHA}</button></li>`
  : `<li class="px-3 py-2.5"><span class="block text-sm text-tinta-3">${texto}</span><span class="block text-base text-tinta">${valor}</span></li>`;

function pantallaContrato(c: Contrato) {
  const a = alertas(c), modo = MODOS[c.modo];
  return `
    ${cabecera(c.que, `${c.entidad} le paga ${dinero(c.valor)} a la empresa ${empresas[c.empresa]}. ${comoVa(c)}: ${c.avance} % ${c.tipo === 'obra' ? 'hecho' : 'entregado'}.`)}
    <div class="mt-4 grid grid-cols-[minmax(0,1fr)] items-start gap-3 lg:grid-cols-2">
      <section class="tarjeta min-w-0 p-2 pt-5"><h3 class="px-3 text-lg font-semibold">${c.que}</h3><ul class="mt-2 divide-y divide-linea">
        ${datoFila('Cuánto vale', `<strong class="text-2xl font-semibold tabular-nums">${dinero(c.valor)}</strong>`)}
        ${datoFila('Dónde es', `${banderita(c.codigo)}${lugar(c)}${c.codigo === 'co' ? '' : `, ${nombreDepto(c.codigo)}`}`, `data-sitio="${c.codigo}"`)}
        ${datoFila('Quién paga', c.entidad, `data-entidad="${entidades.indexOf(c.entidad)}"`)}
        ${datoFila('Quién recibe el dinero', empresas[c.empresa]!, `data-empresa="${c.empresa}"`)}
        ${datoFila('Cuándo empezó', fecha(c.inicio))}
        ${datoFila('Cuándo debe terminar', fecha(c.fin))}</ul></section>
      <div class="grid min-w-0 gap-3">
        ${bloque('¿Cómo va?', `${medida(c.tipo === 'obra' ? 'Obra hecha' : 'Entregado', c.avance)}${medida('Pagado', c.pagado)}`)}
        ${bloque(a.length ? `Tiene ${cuenta(a.length, 'alerta')}` : 'No tiene alertas', a.length
          ? `<ul class="mt-3 divide-y divide-linea">${a.map((x) => `<li class="py-3 first:pt-0"><p class="text-base font-semibold text-tinta">${x.nombre}</p><p class="text-base">${x.porque}</p></li>`).join('')}</ul><p class="mt-2 text-base text-tinta-3">${AVISO}</p>`
          : '<p class="mt-2 text-base">Ninguna de las cuatro reglas de Melipo encontró algo raro. Eso no garantiza que todo esté bien.</p>')}
        ${bloque('¿Cómo se eligió la empresa?', `<p class="mt-2 text-base font-semibold text-tinta">${modo.simple} <span class="font-normal text-tinta-3">(${modo.oficial})</span></p>
          <p class="mt-1 text-base">${modo.explica}</p><p class="mt-3 text-base text-tinta">${c.modo === 'directo' ? 'No compitió ninguna otra empresa.' : c.compitieron === 1 ? 'Solo se presentó 1 empresa.' : `Compitieron ${c.compitieron} empresas.`}</p>`)}
        <button type="button" data-contraloria class="ficha flex items-center gap-3 p-5 text-left"><span class="min-w-0 flex-1"><span class="block text-lg font-semibold text-tinta">¿Viste algo raro?</span><span class="text-base text-tinta-2">La Contraloría vigila el dinero público. Conócela.</span></span>${FLECHA}</button>
      </div>
    </div>`;
}

const intro = (simbolo: string, texto: string) => `<span class="flex items-center gap-3">${simbolo}<span class="min-w-0">${texto}</span></span>`;
const total = (lista: Contrato[]) => `${resumen(lista)} · ${dinero(suma(lista))} en total`;
const tablaDe = (lista: Contrato[]) => `<section class="tarjeta mt-4 min-w-0 p-2 pt-4">${listaContratos(lista)}</section>`;

function pantallaLugar(codigo: string) {
  const suyos = enLugar(codigo), nombre = nombreLugar(codigo);
  const cabeza = cabecera(`Contratos en ${nombre}`, intro(bandera(codigo, 'h-8 w-12'), `<strong class="block text-lg font-semibold text-tinta">${nombre}</strong>${suyos.length ? total(suyos) : 'Melipo todavía no tiene contratos de aquí.'}`));
  const conocer = codigo === 'co' ? '' : `<button type="button" data-conocer="${codigo}" class="boton mt-4 min-h-11">Conocer ${nombre}</button>`;
  if (codigo.length === 5 || codigo === 'co' || !suyos.length) return `${cabeza}${suyos.length ? tablaDe(suyos) : ''}${conocer}`;
  return `${cabeza}<section class="tarjeta mt-4 min-w-0 p-2 pt-4">${tabla(municipiosDe(codigo).map((m) => `<div class="border-linea not-last:border-b not-last:pb-2">
    <h3 class="mt-2"><button type="button" data-sitio="${m}" class="fila flex min-h-12 w-full items-center gap-3 bg-relleno/60 px-3 py-2 text-left">${banderita(m, 'h-6 w-9')}<span class="flex min-w-0 flex-1 flex-wrap items-baseline justify-between gap-x-4"><span class="text-base font-semibold text-tinta">${nombreDe(m)}</span><span class="text-sm font-normal text-tinta-2">${total(enLugar(m))}</span></span>${FLECHA}</button></h3>
    ${filasContrato(enLugar(m), false)}</div>`).join(''))}</section>
    <p class="mt-3 text-tinta-3">Los demás municipios de ${nombre} todavía no tienen contratos en Melipo.</p>${conocer}`;
}
const pantallaGrupo = (simbolo: string, nombre: string, que: string, lista: Contrato[]) => `
  ${cabecera(nombre, intro(simbolo, `<strong class="block text-lg font-semibold text-tinta">${nombre}</strong>${que} ${total(lista)}`))}${tablaDe(lista)}
  ${conAlertas(lista).length ? `<p class="mt-3 text-tinta-3">${AVISO}</p>` : ''}`;

type Pantalla = { tipo: 'inicio' | 'lugar' | 'entidad' | 'empresa' | 'contrato'; id: string };
const INICIO: Pantalla = { tipo: 'inicio', id: '' };
const nombrePantalla = ({ tipo, id }: Pantalla) => ({
  inicio: () => 'Contratos', lugar: () => nombreLugar(id), entidad: () => entidades[Number(id)]!, empresa: () => empresas[id]!, contrato: () => contratos.find((c) => c.id === id)!.que,
})[tipo]();
/** Los niveles hasta un lugar: departamento y municipio. */
const hastaLugar = (codigo: string): Pantalla[] => (codigo.length === 5 ? [codigo.slice(0, 2), codigo] : [codigo]).map((id) => ({ tipo: 'lugar', id }));
/** Las pantallas que abre un enlace de otra parte: un contrato (c3), un lugar (medellin, 05, 05001) o nada. */
function hasta(foco: string): Pantalla[] {
  const c = contratos.find((x) => x.id === foco);
  if (c) return [...hastaLugar(c.codigo), { tipo: 'contrato', id: c.id }];
  const codigo = codigoDe(foco);
  return /^(\d{2}|\d{5})$/.test(codigo) && nombreDe(codigo) ? hastaLugar(codigo) : [];
}

export function crear(ir: Ir): Seccion {
  const el = document.createElement('section');
  el.className = 'entra';
  const $ = <T extends HTMLElement>(q: string) => el.querySelector<T>(q)!;
  let parte: Parte = 'lugar', texto = '';
  // De fuera a dentro; la última es la que se ve.
  let pila: Pantalla[] = [INICIO];
  const abrirLugar = (codigo: string) => entrar(hastaLugar(codigo));
  const mapa = crearMapa(abrirLugar, () => {});
  const tope = Math.max(...deptosCon.map((d) => suma(enLugar(d))));
  // Sin contratos, casi negro; con ellos, del gris al blanco según el dinero.
  mapa.pintar((d) => { const v = suma(enLugar(d)); return v ? `var(--color-escala-${1 + Math.ceil((v / tope) * 4)})` : '#1b1b1b'; }, null, 'Mapa de los departamentos con contratos. Los mismos datos están en la lista.');

  function pintarParte() {
    const busca = texto.trim() !== '';
    for (const b of el.querySelectorAll<HTMLElement>('[data-parte]')) b.setAttribute('aria-pressed', String(!busca && b.dataset.parte === parte));
    $('[data-contenido]').innerHTML = busca ? resultados(texto) : { lugar: partePorLugar, entidad: partePorEntidad, empresa: partePorEmpresa, alertas: parteAlertas, todos: () => `<section class="tarjeta min-w-0 p-2 pt-4">${listaContratos(contratos)}</section>` }[parte]();
    el.querySelector('[data-mapa]')?.append(mapa.svg);
  }
  function pintar() {
    const { tipo, id } = pila.at(-1)!, antes = pila.at(-2);
    const volver = antes ? `<nav aria-label="Volver" class="mb-4"><button type="button" data-volver class="boton min-h-11 max-w-full">${ATRAS}<span class="truncate">Volver a ${antes.tipo === 'inicio' ? 'los contratos' : nombrePantalla(antes)}</span></button></nav>` : '';
    el.innerHTML = volver + {
      inicio,
      lugar: () => pantallaLugar(id),
      entidad: () => pantallaGrupo(banderaEntidad(entidades[Number(id)]!), entidades[Number(id)]!, 'Paga estos contratos:', contratos.filter((c) => c.entidad === entidades[Number(id)])),
      empresa: () => pantallaGrupo('', empresas[id]!, 'Empresa inventada. Recibe:', contratos.filter((c) => c.empresa === id)),
      contrato: () => pantallaContrato(contratos.find((c) => c.id === id)!),
    }[tipo]();
    if (tipo === 'inicio') {
      $<HTMLInputElement>('[data-texto]').value = texto;
      pintarParte();
    }
    ruta('contratos', pila.slice(1).map((p, i) => ({ texto: nombrePantalla(p), abrir: () => regresar(i + 2) })));
  }
  function mostrar(desde: 1 | -1) {
    pintar();
    $('h2').focus({ preventScroll: true });
    scrollTo(0, 0);
    for (const x of el.children) llega(x, desde);
  }
  /** Vuelve atrás hasta dejar esos niveles en la pila. */
  const regresar = (niveles: number) => { pila = pila.slice(0, niveles); mostrar(-1); };
  /** Un lugar siempre cuelga de su departamento; lo demás, de donde se venía. */
  const entrar = (pasos: Pantalla[]) => {
    const ultimo = pasos.at(-1)!;
    const ya = pila.findIndex((p) => p.tipo === ultimo.tipo && p.id === ultimo.id);
    // Si ya se pasó por ahí, se regresa: así «Volver» nunca da vueltas.
    if (ya >= 0) return regresar(ya + 1);
    pila = ultimo.tipo === 'lugar' ? [INICIO, ...pasos] : [...pila, ...pasos];
    mostrar(1);
  };

  el.addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLElement>('button');
    if (!b) return;
    const d = b.dataset;
    if (d.contrato) entrar([{ tipo: 'contrato', id: d.contrato }]);
    else if (d.empresa) entrar([{ tipo: 'empresa', id: d.empresa }]);
    else if (d.entidad) entrar([{ tipo: 'entidad', id: d.entidad }]);
    else if (d.sitio) abrirLugar(d.sitio);
    else if (d.conocer) ir({ vista: 'municipio', foco: d.conocer });
    else if ('contraloria' in d) ir({ cargo: 'contraloria' });
    else if ('volver' in d) regresar(pila.length - 1);
    else if (d.parte || 'limpiar' in d) {
      if (d.parte) parte = d.parte as Parte;
      texto = $<HTMLInputElement>('[data-texto]').value = '';
      pintarParte();
      if (d.parte) llega($('[data-contenido]'), 1);
      else $('[data-texto]').focus();
    }
  });
  el.addEventListener('input', (e) => {
    texto = (e.target as HTMLInputElement).value;
    pintarParte();
  });
  // Señalar un departamento en la lista lo marca en el mapa.
  el.addEventListener('pointerover', (e) => mapa.resaltar((e.target as Element).closest<HTMLElement>('[data-sitio]')?.dataset.sitio?.match(/^\d{2}$/)?.[0] ?? null));

  pintar();
  return {
    el,
    inicio() { texto = ''; regresar(1); },
    abrir(foco) {
      texto = '';
      pila = [INICIO, ...hasta(foco)];
      mostrar(1);
    },
  };
}

// Lugares por los que se puede preguntar y que todavía no tienen contratos aquí.
const SIN_CONTRATOS = ['Bogotá', 'Cundinamarca', 'Norte de Santander', 'Cúcuta', 'Bucaramanga', 'Soacha', 'Soledad', 'Buenaventura', 'Palmira', 'Caldas', 'Manizales', 'Caquetá', 'Florencia', 'Cauca', 'Popayán', 'Cesar', 'Valledupar', 'Córdoba', 'Montería',
  'Huila', 'Neiva', 'Magdalena', 'Santa Marta', 'Quindío', 'Armenia', 'Risaralda', 'Pereira', 'Sucre', 'Sincelejo', 'Tolima', 'Ibagué', 'Arauca', 'Putumayo', 'Mocoa', 'San Andrés', 'Providencia', 'Amazonas', 'Leticia', 'Guainía', 'Inírida', 'Guaviare', 'Vaupés', 'Mitú', 'Vichada', 'Puerto Carreño'];

const S_ALERTAS = '¿Qué contratos tienen alertas?', S_EMPRESAS = '¿Qué empresas reciben más contratos?', S_DEDO = '¿Qué es un contrato a dedo?';
export const chat: EnChat = {
  donde: (foco) => hasta(foco).map(nombrePantalla),
  palabras: ['contrato', 'contratos', 'contratista', 'contratistas', 'contratacion', 'licitacion', 'licitaciones', 'a dedo'],
  responder(q) {
    if (!dice(q, ...chat.palabras)) return null;
    // «Valle del Cauca» no es «Cauca», ni «Norte de Santander» es «Santander».
    const faltan = SIN_CONTRATOS.filter((l) => dice(q.replace(' valle del cauca ', ' '), l));
    const r = contesta(q);
    return faltan.length ? { ...r, texto: [`Melipo todavía no tiene contratos de ${faltan.join(' ni de ')}.`, ...r.texto] } : r;
  },
};

function contesta(q: string): Respuesta {
  const base = { ejemplo: true, enlaces: [{ texto: 'Ver los contratos', ir: { vista: 'contratos' } }] };
  const fila = (c: Contrato): [string, string] => [c.que, `${dinero(c.valor)} · ${lugar(c)}`];
  const alerta = dice(q, 'alerta', 'alertas', 'raro', 'raros', 'sospechoso', 'sospechosos', 'atrasado', 'atrasados');
  if (dice(q, 'que es', 'que son', 'que significa') && dice(q, 'a dedo', 'directa', 'directo', 'licitacion', 'licitaciones', 'contratacion')) {
    return { ...base, ejemplo: false, texto: Object.values(MODOS).map((m) => `${m.simple} (${m.oficial}): ${m.explica}`), sugerencias: [S_ALERTAS] };
  }
  const donde = q.replace(' norte de santander ', ' ');
  const aqui = [...new Set(contratos.map((c) => c.codigo))].filter((c) => c !== 'co' && dice(donde, nombreDe(c)!)), sitios = aqui.length ? aqui : deptosCon.filter((d) => dice(donde, nombreDepto(d)));
  if (sitios.length) {
    const suyos = sitios.flatMap(enLugar), con = conAlertas(suyos);
    const nombre = sitios.map(nombreDe).join(' y '), lista = alerta ? con : suyos;
    return {
      ejemplo: true,
      texto: [`En ${nombre} hay ${cuenta(suyos.length, 'contrato')} por ${dinero(suma(suyos))}. ${con.length ? `${con.length} con alertas.` : 'Ninguno tiene alertas.'}`, ...(con.length ? [AVISO] : [])],
      filas: lista.map((c) => [c.que, `${dinero(c.valor)} · ${empresas[c.empresa]}`]),
      enlaces: sitios.map((c) => ({ texto: `Ver los contratos de ${nombreDe(c)}`, ir: { vista: 'contratos', foco: c } })),
      sugerencias: [S_ALERTAS, S_EMPRESAS],
    };
  }
  if (alerta) {
    const con = conAlertas(contratos).sort((a, b) => b.valor - a.valor);
    return { ...base, texto: [`${con.length} de ${contratos.length} contratos tienen alertas. Estos son los de más valor:`, AVISO], filas: con.slice(0, 5).map(fila), sugerencias: [S_EMPRESAS, S_DEDO] };
  }
  if (dice(q, 'empresa', 'empresas', 'contratista', 'contratistas', 'quien recibe', 'quienes reciben', 'quien gana', 'quienes ganan'))
    return { ...base, texto: ['Las empresas que más reciben son:'], filas: porEmpresa().slice(0, 5).map((e) => [e.nombre, `${dinero(e.total)} · ${cuenta(e.suyos.length, 'contrato')}`]), sugerencias: [S_ALERTAS] };
  return {
    ...base,
    texto: [`Melipo tiene ${contratos.length} contratos de ejemplo, por ${dinero(suma(contratos))}. ${conAlertas(contratos).length} tienen alertas.`, 'Los más grandes son:'],
    filas: [...contratos].sort((a, b) => b.valor - a.valor).slice(0, 3).map(fila),
    sugerencias: [S_ALERTAS, S_EMPRESAS],
  };
}
