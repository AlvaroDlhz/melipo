import { llega } from '../movimiento';
import { dibujarRetrato, type Aspecto } from '../personas';
import { conEmblema, credito, logo } from '../logos';
import { ruta } from '../ruta';
import { ATRAS, barra, cabecera, dice, dinero, FLECHA, numero, type EnChat, type Ir, type Seccion } from './base';
import {
  aprobada, candidaturas, CONGRESISTAS, congresistas, desglose, elecciones, faltas, leyes, ORIGENES, recibido, vecesFalto, VOTOS,
  type Candidatura, type Congresista, type Ley, type Origen, type Voto,
} from './elecciones.datos';
import { LISTA_CNE, partidos, type Partido } from './partidos.datos';

type Parte = 'candidatos' | 'dinero' | 'votos' | 'partidos';
type Pantalla = { tipo: 'inicio' | 'candidato' | 'pago' | 'ley' | 'congresista'; id: string };
const INICIO: Pantalla = { tipo: 'inicio', id: '' };
const PARTES: Record<Parte, string> = { candidatos: 'Quién se presenta', dinero: 'Quién paga cada campaña', votos: 'Cómo votó el Congreso', partidos: 'Partidos' };
const MODOS: [string, string][] = [['ley', 'Ver por ley'], ['persona', 'Ver por persona']];
const LUGARES: [string, string][] = [['todos', 'Todos los lugares'], ...elecciones.map((e): [string, string] => [e.id, e.corto])];

const de = <T extends { id: string }>(lista: T[], id: string) => lista.find((x) => x.id === id);
const deEleccion = (c: Candidatura) => de(elecciones, c.eleccion)!;
const retrato = (a: Aspecto, clase: string) => `<span class="retrato overflow-hidden ${clase}">${dibujarRetrato(a)}</span>`;
const bloque = (titulo: string, contenido: string) => `<section class="tarjeta min-w-0 p-5"><h3 class="text-lg font-semibold">${titulo}</h3>${contenido}</section>`;
const voto = (v: Voto) => `<span class="estado" data-estado="${VOTOS[v].estado}">${VOTOS[v].nombre}</span>`;
const resultado = (l: Ley) => `<span class="etiqueta">${aprobada(l) ? 'Se aprobó' : 'No se aprobó'}</span>`;
const medida = (nombre: string, cifra: string, porcentaje: number, nota = '') => `<li class="py-3 first:pt-0 last:pb-0">
  <p class="mb-2 flex flex-wrap justify-between gap-x-3 text-base"><span class="text-tinta">${nombre}</span><span class="tabular-nums">${cifra}</span></p>${barra(porcentaje)}${nota ? `<p class="mt-1.5 text-tinta-3">${nota}</p>` : ''}</li>`;
const boton = (abre: Pantalla['tipo'], id: string, dentro: string, clase = 'ficha p-4') =>
  `<li class="grid min-w-0"><button type="button" data-ver="${abre}" data-id="${id}" class="${clase} flex min-w-0 items-center gap-4 text-left">${dentro}${FLECHA}</button></li>`;
const delTope = (c: Candidatura) => Math.round((recibido(c) / deEleccion(c).tope) * 100);

const fichaCandidatura = (c: Candidatura) => boton('candidato', c.id, `${retrato(c.aspecto, 'size-16')}
  <span class="min-w-0 flex-1"><span class="block text-lg leading-tight font-semibold text-tinta">${c.nombre}</span>
    <span class="mt-1 block text-base text-tinta-2">${deEleccion(c).nombre}</span><span class="mt-0.5 block text-tinta-3">${conEmblema(c.partido)}</span></span>`);
const fichaPago = (c: Candidatura) => boton('pago', c.id, `<span class="min-w-0 flex-1"><span class="block text-lg leading-tight font-semibold text-tinta">${c.nombre}</span>
  <span class="block text-tinta-3">${deEleccion(c).nombre}</span>
  <span class="mt-3 mb-2 block text-base">Ha recibido <strong class="font-semibold text-tinta">${dinero(recibido(c))}</strong></span>
  ${barra(delTope(c))}<span class="mt-1.5 block text-tinta-3">${delTope(c)} % del tope de ejemplo (${dinero(deEleccion(c).tope)})</span></span>`);
const fichaLey = (l: Ley) => boton('ley', l.id, `<span class="min-w-0 flex-1">${resultado(l)}
  <span class="mt-2 block text-lg leading-tight font-semibold text-tinta">${l.nombre}</span><span class="mt-1 block text-base text-tinta-2">${l.frase}</span>
  <span class="mt-2 block text-tinta-3 tabular-nums">${l.favor} a favor · ${l.contra} en contra · ${l.ausentes} faltaron</span></span>`);
const fichaCongresista = (c: Congresista) => boton('congresista', c.id, `${retrato(c.aspecto, 'size-16')}
  <span class="min-w-0 flex-1"><span class="block text-lg leading-tight font-semibold text-tinta">${c.nombre}</span>
    <span class="mt-1 block text-tinta-3">${c.cargo} · ${conEmblema(c.partido)}</span><span class="mt-1 block text-base text-tinta-2">${vecesFalto(c)}</span></span>`);

// Los partidos reales van aparte: nunca junto a las personas inventadas.
const fichaPartido = (p: Partido) => `<li class="tarjeta flex min-w-0 items-center gap-4 p-4">${logo('partido', p.id, 'h-20 w-28 p-2')}
  <div class="min-w-0 flex-1"><h3 class="text-base leading-snug font-semibold">${p.nombre}</h3>${p.desde ? `<p class="text-tinta-2">Desde ${p.desde}</p>` : ''}
    <p class="mt-1 text-xs wrap-anywhere text-tinta-3">Logo: ${credito(p)}</p></div></li>`;

const INTROS: Record<Parte, string> = {
  candidatos: 'Las próximas elecciones de alcaldes y gobernadores son en octubre de 2027. Todavía no hay candidatos oficiales: estas personas son inventadas y salen en orden alfabético.',
  dinero: 'La campaña de 2027 aún no empieza. Así se vería cuánto dinero recibe cada una y quién lo pone. El tope es lo máximo que se puede gastar; aquí es inventado.',
  votos: `Cinco proyectos de ley inventados y el voto de ocho congresistas inventados. En este ejemplo votan ${CONGRESISTAS} personas en total.`,
  partidos: 'Algunos partidos y movimientos reales de Colombia, en orden alfabético. No están todos: no es la lista oficial. Los logos son de cada partido, y estar aquí no significa apoyo ni acuerdo. Las personas de las otras pestañas son inventadas y sus partidos también.',
};

const persona = (c: { aspecto: Aspecto; nombre: string }, etiqueta: string, lineas: string) => `<header class="tarjeta flex flex-wrap items-center gap-5 p-5">${retrato(c.aspecto, 'size-24')}
  <div class="min-w-0 flex-1 basis-52"><h2 tabindex="-1" class="text-2xl leading-tight font-semibold outline-none">${c.nombre}</h2>${lineas}<p class="mt-2"><span class="etiqueta">${etiqueta}</span></p></div></header>`;
const TRES = 'grid grid-cols-[minmax(0,1fr)] items-start gap-3 md:grid-cols-2 xl:grid-cols-3';
// Con sitio para dos columnas, la tercera pasa debajo y ocupa todo el ancho.
const TERCERA = 'grid min-w-0 gap-3 md:max-xl:col-span-2 md:max-xl:grid-cols-[repeat(auto-fit,minmax(16rem,1fr))]';

const pantallaCandidato = (c: Candidatura) => `
  <div class="${TRES}"><div class="grid min-w-0 gap-3">
    ${persona(c, 'Persona inventada', `<p class="mt-1 text-lg leading-snug text-tinta">Quiere llegar a la ${deEleccion(c).nombre}</p><p class="mt-1 text-base text-tinta-3">${conEmblema(c.partido)} · ${c.edad} años</p>`)}
    ${bloque('Quién es', `<p class="mt-2 text-base">${c.acerca}</p>`)}
  </div>
    ${bloque('Tres cosas que propone', `<ol class="mt-3 divide-y divide-linea">${c.propuestas.map((p, i) => `<li class="flex items-center gap-4 py-3 last:pb-0"><span class="retrato size-9">${i + 1}</span><span class="min-w-0 text-base">${p}</span></li>`).join('')}</ol>`)}
  <div class="${TERCERA}">
    ${bloque('Su experiencia', `<ol class="mt-4">${c.experiencia.map((e) => `<li class="paso"><p class="text-base leading-snug font-semibold text-tinta">${e.puesto}</p><p class="text-tinta-3 tabular-nums">${e.desde} – ${e.hasta === 2026 ? 'hoy' : e.hasta}</p></li>`).join('')}</ol>`)}
    ${bloque('Quién paga su campaña', `<p class="mt-2 text-base">Ha recibido ${dinero(recibido(c))}, en este ejemplo.</p><button type="button" data-ver="pago" data-id="${c.id}" class="boton mt-4 min-h-11">Ver quién lo puso ${FLECHA}</button>`)}
  </div></div>`;

function pantallaPago(c: Candidatura) {
  const d = desglose(c), total = recibido(c), tope = deEleccion(c).tope, { empresas, cuantas } = c.aportes;
  const notas: Partial<Record<Origen, string>> = { personas: `Aportaron ${numero(cuantas)} personas`, empresas: empresas.length ? empresas.map(([n, v]) => `${n}: ${dinero(v)}`).join(' · ') : 'Ninguna empresa aportó' };
  return `${cabecera(`Quién paga la campaña de ${c.nombre}`, `${deEleccion(c).nombre} · ${c.partido}`)}
  <div class="${TRES} mt-4">
    ${bloque('De dónde viene el dinero', `<ul class="mt-4 divide-y divide-linea">${(Object.keys(ORIGENES) as Origen[]).map((o) => medida(ORIGENES[o].nombre, dinero(d[o]), (d[o] / total) * 100, notas[o] ?? ORIGENES[o].que)).join('')}</ul>
      <p class="mt-4 flex flex-wrap justify-between gap-x-3 border-t border-linea-2 pt-4 text-lg font-semibold text-tinta"><span>Total recibido</span><span class="tabular-nums">${dinero(total)}</span></p>`)}
    <div class="grid min-w-0 gap-3 xl:contents">${bloque('¿Está dentro del tope?', `<p class="mt-2 mb-3 text-base">Sí. Lleva el ${delTope(c)} % de ${dinero(tope)}.</p>${barra(delTope(c))}<p class="mt-3 text-tinta-3">Es un tope inventado, solo como referencia. El real lo fija el Consejo Nacional Electoral.</p>`)}
    ${bloque('¿Quién revisa estas cuentas?', '<p class="mt-2 text-base">El Consejo Nacional Electoral. Recibir un aporte no significa hacer algo malo.</p><button type="button" data-cargo="cne" class="boton mt-4 min-h-11">Conocer esa oficina</button>')}</div>
  </div>`;
}

const pantallaLey = (l: Ley) => `${cabecera(l.nombre, l.frase)}
  <div class="${TRES} mt-4"><div class="grid min-w-0 gap-3 xl:contents">
    ${bloque('Qué cambiaría', `<p class="mt-2 text-base">${l.cambia}</p>`)}
    ${bloque('Resultado', `<p class="mt-3">${resultado(l)} <span class="text-tinta-3">${l.fecha}</span></p><ul class="mt-4 divide-y divide-linea">${([['A favor', l.favor], ['En contra', l.contra], ['Faltaron', l.ausentes]] as const).map(([n, v]) => medida(n, `${v} de ${CONGRESISTAS}`, (v / CONGRESISTAS) * 100)).join('')}</ul>`)}
  </div>${bloque('Cómo votó cada persona', `<p class="mt-1 text-tinta-3">Ocho de las ${CONGRESISTAS}, en orden alfabético.</p><ul class="mt-2 -mx-3">${congresistas.map((c) => boton('congresista', c.id, `<span class="min-w-0 flex-1 text-base text-tinta">${c.nombre}</span>${voto(c.votos[leyes.indexOf(l)]!)}`, 'fila min-h-12 px-3 py-2')).join('')}</ul>`)}</div>`;

const pantallaCongresista = (c: Congresista) => `
  <div class="${TRES}">
    ${persona(c, 'Persona inventada', `<p class="mt-1 text-lg leading-snug text-tinta">${c.cargo}</p><p class="mt-1 text-base text-tinta-3">${conEmblema(c.partido)}</p>`)}
    ${bloque('Cómo votó', `<ul class="mt-2 -mx-3">${leyes.map((l, i) => boton('ley', l.id, `<span class="min-w-0 flex-1 text-base text-tinta">${l.nombre}</span>${voto(c.votos[i]!)}`, 'fila min-h-12 px-3 py-2')).join('')}</ul>`)}
    <div class="${TERCERA}">${bloque('Cuántas veces faltó', `<p class="mt-2 text-base">${vecesFalto(c)}.</p>${faltas(c) ? '<p class="mt-2 text-tinta-3">A veces hay un motivo, como una enfermedad o un permiso. Aquí no aparece.</p>' : ''}`)}
    ${c.perfil ? bloque('Conoce más', `<button type="button" data-cargo="${c.perfil}" class="boton mt-3 min-h-11">Ver su perfil ${FLECHA}</button>`) : ''}</div>
  </div>`;

const opciones = (nombre: string, lista: [string, string][], elegida: string) =>
  `<div role="group" aria-label="${nombre}" class="mt-3 flex flex-wrap gap-2">${lista.map(([id, t]) => `<button type="button" data-opcion="${id}" aria-pressed="${id === elegida}" class="boton min-h-11">${t}</button>`).join('')}</div>`;

export function crear(ir: Ir): Seccion {
  const el = document.createElement('section');
  el.className = 'entra';
  let parte: Parte = 'candidatos', lugar = 'todos', modo = 'ley';
  // Por dónde se ha pasado: «Volver» lleva siempre a la pantalla anterior.
  let camino: Pantalla[] = [INICIO];
  const q = (s: string) => el.querySelector<HTMLElement>(s)!;
  const marcar = (dato: string, valor: string) => { for (const b of el.querySelectorAll<HTMLElement>(`[data-${dato}]`)) b.setAttribute('aria-pressed', String(b.dataset[dato] === valor)); };

  function listar() {
    const cs = candidaturas.filter((c) => lugar === 'todos' || c.eleccion === lugar);
    const [fichas, cuenta] = parte === 'partidos' ? [partidos.map(fichaPartido), `${partidos.length} partidos y movimientos con un logo libre en Wikimedia Commons`] : parte === 'votos'
      ? modo === 'ley' ? [leyes.map(fichaLey), `${leyes.length} proyectos de ley, del más nuevo al más antiguo`] : [congresistas.map(fichaCongresista), `${congresistas.length} congresistas, en orden alfabético`]
      : [cs.map(parte === 'dinero' ? fichaPago : fichaCandidatura), `${cs.length} personas, en orden alfabético`];
    q('[data-cuenta]').textContent = cuenta;
    q('[data-lista]').innerHTML = fichas.join('');
  }
  function pintarParte() {
    marcar('parte', parte);
    q('[data-intro]').textContent = INTROS[parte];
    q('[data-opciones]').innerHTML = parte === 'partidos' ? `<a class="boton mt-3 min-h-11" href="${LISTA_CNE}" target="_blank" rel="noreferrer">Ver la lista oficial del CNE<span class="sr-only"> (otra pestaña)</span></a>` : parte === 'votos' ? opciones('Cómo verlo', MODOS, modo) : opciones('Lugar', LUGARES, lugar);
    listar();
  }
  const nombre = (p: Pantalla) => p.tipo === 'inicio' ? PARTES[parte] : p.tipo === 'ley' ? de(leyes, p.id)!.nombre : p.tipo === 'congresista' ? dosNombres(de(congresistas, p.id)!.nombre) : p.tipo === 'pago' ? `Campaña de ${dosNombres(de(candidaturas, p.id)!.nombre)}` : dosNombres(de(candidaturas, p.id)!.nombre);
  const contenido = ({ tipo, id }: Pantalla) => tipo === 'ley' ? pantallaLey(de(leyes, id)!) : tipo === 'congresista' ? pantallaCongresista(de(congresistas, id)!) : (tipo === 'pago' ? pantallaPago : pantallaCandidato)(de(candidaturas, id)!);

  function pintar(desde?: 1 | -1) {
    const ahora = camino.at(-1)!, antes = camino.at(-2);
    if (antes) {
      el.innerHTML = `<nav aria-label="Volver" class="mb-4 flex flex-wrap gap-2"><button type="button" data-volver="1" class="boton min-h-11 max-w-full shrink text-left whitespace-normal">${ATRAS}Volver a «${nombre(antes)}»</button>${camino.length > 2 ? '<button type="button" data-volver="todo" class="boton min-h-11">Volver al inicio</button>' : ''}</nav>${contenido(ahora)}`;
    } else {
      el.innerHTML = `${cabecera('Antes de votar, mira esto', 'Conoce a quienes se presentan, quién les da dinero y qué ha votado el Congreso. Melipo no te dice por quién votar.')}
        <div role="group" aria-label="Qué quieres ver" class="mt-4 grid gap-2 sm:flex sm:flex-wrap">${(Object.keys(PARTES) as Parte[]).map((p) => `<button type="button" data-parte="${p}" class="boton min-h-11 min-w-0 text-base whitespace-normal">${PARTES[p]}</button>`).join('')}</div>
        <div data-cuerpo class="mt-4"><p data-intro class="max-w-[110ch] text-base text-tinta-2"></p><div data-opciones></div>
        <p data-cuenta aria-live="polite" class="mt-4 text-tinta-3"></p><ul data-lista class="mt-2 grid grid-cols-[repeat(auto-fill,minmax(min(100%,20rem),1fr))] gap-3"></ul></div>`;
      pintarParte();
    }
    ruta('elecciones', camino.slice(1).map((p, i) => ({ texto: nombre(p), abrir: () => { camino = camino.slice(0, i + 2); pintar(-1); } })));
    if (!desde) return;
    q('h2').focus({ preventScroll: true });
    if (el.getBoundingClientRect().top < 0) el.scrollIntoView();
    for (const x of el.children) llega(x, desde);
  }
  function ver(p: Pantalla) {
    const i = camino.findIndex((x) => x.tipo === p.tipo && x.id === p.id);
    camino = i < 0 ? [...camino, p] : camino.slice(0, i + 1);
    pintar(1);
  }

  el.addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLElement>('button');
    if (!b) return;
    const d = b.dataset;
    if (d.cargo) ir({ cargo: d.cargo });
    else if (d.ver) ver({ tipo: d.ver as Pantalla['tipo'], id: d.id! });
    else if (d.volver) { camino = d.volver === 'todo' ? [INICIO] : camino.slice(0, -1); pintar(-1); }
    else if (d.parte) { parte = d.parte as Parte; pintarParte(); llega(q('[data-cuerpo]'), 1); }
    else if (d.opcion) {
      if (parte === 'votos') modo = d.opcion; else lugar = d.opcion;
      marcar('opcion', d.opcion);
      listar();
    }
  });
  pintar();
  return {
    el,
    inicio() { camino = [INICIO]; pintar(-1); },
    /** Una parte, un lugar, una candidatura (`pago:` para su dinero), una ley o un congresista. */
    abrir(foco) {
      camino = [INICIO];
      const [tipo, id] = foco.startsWith('pago:') ? ['pago', foco.slice(5)] : ['', foco];
      const eleccion = elecciones.find((x) => x.id === id || x.municipios.includes(id!));
      lugar = 'todos';
      if (id! in PARTES) parte = id as Parte;
      else if (de(candidaturas, id!)) { parte = tipo ? 'dinero' : 'candidatos'; camino.push({ tipo: tipo ? 'pago' : 'candidato', id: id! }); }
      else if (de(leyes, id!)) { parte = 'votos'; modo = 'ley'; camino.push({ tipo: 'ley', id: id! }); }
      else if (de(congresistas, id!)) { parte = 'votos'; modo = 'persona'; camino.push({ tipo: 'congresista', id: id! }); }
      else { parte = 'candidatos'; lugar = eleccion?.id ?? 'todos'; }
      pintar(1);
    },
  };
}

const dosNombres = (n: string) => n.split(' ').slice(0, 2).join(' ');
const nombra = (q: string, n: string) => dice(q, n, dosNombres(n));
const enlace = (texto: string, foco: string) => ({ texto, ir: { vista: 'elecciones', foco } });
const SOBRE = { candidatos: '¿Quiénes son los candidatos?', campanas: '¿Quién paga las campañas?', votos: '¿Cómo votó el Congreso?', faltas: '¿Quién faltó más a votar?' };

export const chat: EnChat = {
  donde(foco) {
    const pago = foco.startsWith('pago:'), id = pago ? foco.slice(5) : foco;
    const c = de(candidaturas, id) ?? de(congresistas, id), l = de(leyes, id);
    return l ? [l.nombre] : c ? [`${pago ? 'Campaña de ' : ''}${dosNombres(c.nombre)}`] : [];
  },
  palabras: ['elecciones', 'candidato', 'candidata', 'candidatos', 'candidatas', 'candidatura', 'candidaturas', 'quien se presenta', 'quienes se presentan', 'campana', 'campanas', 'votar', 'por quien voto', 'como voto', 'como votaron', 'que voto', 'votaron', 'votaciones', 'votacion', 'falto', 'faltaron', 'faltan mas', 'proyecto de ley', 'proyectos de ley',
    ...candidaturas.map((c) => dosNombres(c.nombre)), ...congresistas.filter((c) => !c.perfil).map((c) => dosNombres(c.nombre)), ...leyes.map((l) => l.nombre)],
  responder(q) {
    if (dice(q, 'vacuna', 'vacunas', 'vacunación')) return null;
    const c = candidaturas.find((x) => nombra(q, x.nombre));
    const dinerales = dice(q, 'campaña', 'campañas', 'paga', 'dinero', 'plata', 'aportes', 'financia');
    if (c && dinerales) {
      const d = desglose(c);
      return { texto: [`La campaña de ${c.nombre} ha recibido ${dinero(recibido(c))}:`], filas: (Object.keys(ORIGENES) as Origen[]).map((o) => [ORIGENES[o].nombre, dinero(d[o])]), enlaces: [enlace('Ver quién lo puso', `pago:${c.id}`)], sugerencias: [`¿Qué propone ${c.nombre}?`], ejemplo: true };
    }
    if (c) return { texto: [`${c.nombre} quiere llegar a la ${deEleccion(c).nombre}. ${c.acerca}`, 'Propone:', ...c.propuestas.map((p) => `• ${p}.`)], enlaces: [enlace(`Conocer a ${c.nombre}`, c.id)], sugerencias: [`¿Quién paga la campaña de ${c.nombre}?`], ejemplo: true };
    const g = congresistas.find((x) => nombra(q, x.nombre));
    if (g) return { texto: [`Así votó ${g.nombre} (${g.cargo}). ${vecesFalto(g)}.`], filas: leyes.map((l, i) => [l.nombre, VOTOS[g.votos[i]!].nombre]), enlaces: [enlace('Ver sus votos', g.id)], sugerencias: [SOBRE.faltas], ejemplo: true };
    const l = leyes.find((x) => dice(q, x.nombre));
    if (l) return { texto: [`${l.nombre}: ${l.frase}`, aprobada(l) ? 'Se aprobó.' : 'No se aprobó.'], filas: [['A favor', String(l.favor)], ['En contra', String(l.contra)], ['Faltaron', String(l.ausentes)]], enlaces: [enlace('Ver cómo votó cada persona', l.id)], sugerencias: [SOBRE.votos], ejemplo: true };
    if (dice(q, 'faltó', 'faltaron', 'faltan más')) return { texto: [`De ${leyes.length} votaciones, faltaron a:`], filas: [...congresistas].sort((a, b) => faltas(b) - faltas(a)).map((x) => [x.nombre, String(faltas(x))]), enlaces: [enlace('Ver los votos', 'votos')], sugerencias: [SOBRE.votos], ejemplo: true };
    if (dice(q, 'por quién voto', 'por quién votar', 'por quién debo votar', 'a quién votar')) return { texto: ['Melipo no te dice por quién votar. Sí puedes ver qué propone cada persona y quién paga su campaña.'], enlaces: [enlace('Ver quién se presenta', 'candidatos')], sugerencias: [SOBRE.candidatos, SOBRE.campanas] };
    if (dice(q, 'organiza', 'cuenta los votos', 'cuentan los votos')) return { texto: ['La Registraduría organiza las elecciones y el conteo de los votos.'], enlaces: [{ texto: 'Conocer la Registraduría', ir: { cargo: 'registraduria' } }], sugerencias: [SOBRE.candidatos] };
    if (dice(q, 'cómo votó', 'cómo votaron', 'qué votó', 'votaron', 'votaciones', 'votación', 'proyecto de ley', 'proyectos de ley')) return { texto: ['Estos son los últimos proyectos de ley de ejemplo:'], filas: leyes.map((x) => [x.nombre, aprobada(x) ? 'Se aprobó' : 'No se aprobó']), enlaces: [enlace('Ver cómo votó el Congreso', 'votos')], sugerencias: [SOBRE.faltas, `¿Cómo votó ${congresistas[0]!.nombre}?`], ejemplo: true };
    if (dinerales) return { texto: ['Esto ha recibido cada campaña:'], filas: candidaturas.map((x) => [x.nombre, dinero(recibido(x))]), enlaces: [enlace('Ver quién paga cada campaña', 'dinero')], sugerencias: [SOBRE.candidatos], ejemplo: true };
    const en = elecciones.find((x) => dice(q, x.corto));
    return { texto: ['Las próximas elecciones de alcaldes y gobernadores son en octubre de 2027.', 'Estas personas son inventadas y van en orden alfabético:'], filas: candidaturas.filter((x) => !en || x.eleccion === en.id).map((x) => [x.nombre, deEleccion(x).nombre]), enlaces: [enlace('Ver quién se presenta', en?.id ?? 'candidatos')], sugerencias: [SOBRE.campanas, SOBRE.votos], ejemplo: true };
  },
};
