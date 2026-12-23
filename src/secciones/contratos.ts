import { limpiar, type Respuesta } from '../asistente';
import { llega } from '../movimiento';
import { ruta } from '../ruta';
import { bandera } from '../simbolos';
import { ATRAS, barra, cabecera, CAMPO, dice, dinero, FLECHA, seguro, type EnChat, type Ir, type Seccion } from './base';
import { alertas, contratos, empresas, porEmpresa, REGLAS, suma, type Contrato, type Modo } from './contratos.datos';
import { municipios } from './lugares';
import { codigoDe } from './territorio';

const MODOS: Record<Modo, { simple: string; oficial: string; explica: string }> = {
  abierto: { simple: 'Concurso abierto', oficial: 'licitación pública', explica: 'Varias empresas pueden presentarse y se escoge la mejor oferta.' },
  directo: { simple: 'A dedo', oficial: 'contratación directa', explica: 'La entidad escoge la empresa sin concurso. La ley lo permite en algunos casos, como una urgencia.' },
};
const AVISO = 'Una alerta es una razón para mirar mejor. No es una prueba de delito.';
const POR_PAGINA = 18; // llena las filas con 1, 2 o 3 columnas
const FICHAS = 'grid grid-cols-[repeat(auto-fill,minmax(min(100%,19rem),1fr))] gap-3';

const lugar = (c: Contrato) => municipios.find((m) => m.id === c.municipio)?.nombre ?? 'Varios lugares del país';
/** La bandera del lugar; la de Colombia si es para varios. */
const suBandera = (c: Contrato, clase?: string) => bandera(c.municipio ? codigoDe(c.municipio) : 'co', clase);
const cuenta = (n: number, uno: string, varios = `${uno}s`) => `${n} ${n === 1 ? uno : varios}`;
const fecha = (iso: string) => new Date(iso).toLocaleDateString('es-CO', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const conAlertas = (lista: Contrato[]) => lista.filter((c) => alertas(c).length);

const tarjeta = (c: Contrato) => {
  const n = alertas(c).length;
  return `<li class="grid min-w-0"><button type="button" data-contrato="${c.id}" class="ficha flex min-w-0 items-center gap-3 p-4 text-left">
    <span class="min-w-0 flex-1"><span class="block text-base leading-snug font-semibold text-tinta">${c.que}</span>
      <span class="mt-1 flex items-center gap-2 text-base text-tinta-2">${suBandera(c, 'h-4 w-6')}<span class="min-w-0">${lugar(c)} · ${dinero(c.valor)}</span></span>
      <span class="block text-tinta-3">Lo recibe ${empresas[c.empresa]}</span>
      ${n ? `<span class="estado mt-2" data-estado="abierto">${cuenta(n, 'alerta')}</span>` : ''}</span>${FLECHA}</button></li>`;
};
const cifra = (valor: string, texto: string, clase = '') => `<div class="tarjeta min-w-0 p-4 ${clase}"><dt class="text-base text-tinta-2">${texto}</dt><dd class="mt-1 text-2xl leading-tight font-semibold text-tinta tabular-nums">${valor}</dd></div>`;
const bloque = (titulo: string, contenido: string) => `<section class="tarjeta min-w-0 p-5"><h3 class="text-lg font-semibold">${titulo}</h3>${contenido}</section>`;

function inicio() {
  const orden = porEmpresa().slice(0, 5);
  return `
    ${cabecera('¿Quién recibe los contratos públicos?', 'Cuando el Estado necesita una obra o una compra, le paga a una empresa. Aquí ves a quién, cuánto y cómo va.')}
    <div class="mt-4 grid grid-cols-[minmax(0,1fr)] items-start gap-x-5 gap-y-6 xl:grid-cols-[20rem_minmax(0,1fr)] 2xl:grid-cols-[24rem_minmax(0,1fr)]">
    <div class="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-3">
    <dl class="grid gap-3 sm:grid-cols-3 xl:grid-cols-2">
      ${cifra(dinero(suma(contratos)), 'Valen en total', 'xl:col-span-2')}${cifra(String(contratos.length), 'Contratos')}${cifra(`${conAlertas(contratos).length} de ${contratos.length}`, 'Tienen alertas')}
    </dl>
    <section class="tarjeta min-w-0 p-2 pt-5"><h3 class="px-3 text-lg font-semibold">Las empresas que más reciben</h3>
    <p class="px-3 text-base text-tinta-3">Recibir mucho no es malo por sí solo. Toca una para ver sus contratos.</p>
    <ul class="mt-2">${orden.map((e) => `<li><button type="button" data-empresa="${e.id}" class="fila flex min-h-14 w-full items-center gap-3 px-3 py-3 text-left">
      <span class="min-w-0 flex-1"><span class="flex flex-wrap justify-between gap-x-3 text-base"><span class="font-semibold text-tinta">${e.nombre}</span><span class="tabular-nums">${dinero(e.total)}</span></span>
        <span class="my-1.5 block">${barra((e.total / orden[0]!.total) * 100)}</span><span class="text-tinta-3">${cuenta(e.suyos.length, 'contrato')}</span></span>${FLECHA}</button></li>`).join('')}</ul></section>
    <details class="tarjeta">
      <summary class="flex min-h-12 items-center justify-between gap-3 px-5 py-3 text-base font-medium text-tinta">¿Qué es una alerta?
        <svg viewBox="0 0 16 16" class="flecha size-4 shrink-0 text-tinta-3" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m4 6 4 4 4-4" /></svg></summary>
      <div class="px-5 pb-5 text-base"><p>${AVISO} Se calculan con estas cuatro reglas:</p>
        <ul class="mt-3 space-y-3">${REGLAS.map((r) => `<li><strong class="block font-semibold text-tinta">${r.nombre}</strong>${r.regla}</li>`).join('')}</ul></div>
    </details>
    </div>
    <div class="min-w-0">
    <h3 data-titulo-lista tabindex="-1" class="scroll-mt-4 text-lg font-semibold outline-none"></h3>
    <div class="mt-3 grid grid-cols-[minmax(0,1fr)] items-end gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]">
      <label class="grid gap-1.5 text-base">Buscar<input type="search" data-texto class="${CAMPO}" placeholder="Escuela, agua, empresa…" autocomplete="off" /></label>
      <label class="grid gap-1.5 text-base">Lugar<select data-lugar class="${CAMPO}"><option value="">Todos</option><option value="pais">Varios lugares del país</option>
        ${municipios.map((m) => `<option value="${m.id}">${m.nombre}</option>`).join('')}</select></label>
      <button type="button" data-alertas aria-pressed="false" class="boton min-h-11">Solo con alertas</button>
    </div>
    <p data-cuantos aria-live="polite" class="mt-3 text-base text-tinta-2"></p>
    <ul data-lista class="mt-3 ${FICHAS}"></ul>
    <div data-pie class="mt-4"></div>
    </div></div>`;
}

const medida = (texto: string, v: number) => `<div class="mt-4"><p class="mb-2 flex justify-between gap-3 text-base"><span>${texto}</span><strong class="font-semibold text-tinta tabular-nums">${v} %</strong></p>${barra(v)}</div>`;

function pantallaContrato(c: Contrato) {
  const a = alertas(c), modo = MODOS[c.modo], m = municipios.find((x) => x.id === c.municipio);
  const dato = (t: string, v: string) => `<div class="py-3 first:pt-0 last:pb-0"><dt class="text-tinta-3">${t}</dt><dd class="text-base text-tinta">${v}</dd></div>`;
  return `
    ${cabecera(c.que, `<span class="flex items-center gap-2.5">${suBandera(c)}<span class="min-w-0">${lugar(c)} · ${dinero(c.valor)}</span></span>`)}
    <div class="mt-4 grid grid-cols-[minmax(0,1fr)] items-start gap-3 md:grid-cols-2 xl:grid-cols-3">
      <div class="grid min-w-0 gap-3">
        ${bloque(a.length ? `Tiene ${cuenta(a.length, 'alerta')}` : 'No tiene alertas', a.length
          ? `<ul class="mt-3 divide-y divide-linea">${a.map((x) => `<li class="py-3 first:pt-0"><p class="text-base font-semibold text-tinta">${x.nombre}</p><p class="text-base">${x.porque}</p></li>`).join('')}</ul><p class="mt-2 text-base text-tinta-3">${AVISO}</p>`
          : '<p class="mt-2 text-base">Ninguna de las cuatro reglas de Melipo encontró algo raro. Eso no garantiza que todo esté bien.</p>')}
        ${bloque('¿Cómo va?', `${medida(c.tipo === 'obra' ? 'Obra hecha' : 'Entregado', c.avance)}${medida('Pagado', c.pagado)}`)}
      </div>
      <div class="grid min-w-0 gap-3">
        ${bloque('¿Cómo se eligió la empresa?', `<p class="mt-2 text-base font-semibold text-tinta">${modo.simple} <span class="font-normal text-tinta-3">(${modo.oficial})</span></p>
          <p class="mt-1 text-base">${modo.explica}</p><p class="mt-3 text-base text-tinta">${c.modo === 'directo' ? 'No compitió ninguna otra empresa.' : c.compitieron === 1 ? 'Solo se presentó 1 empresa.' : `Compitieron ${c.compitieron} empresas.`}</p>`)}
        ${bloque('Los datos', `<dl class="mt-4 divide-y divide-linea">${dato('Quién paga', c.entidad)}${dato('Cuánto vale', dinero(c.valor))}${dato('Empezó', fecha(c.inicio))}${dato('Debe terminar', fecha(c.fin))}</dl>`)}
      </div>
      <div class="grid min-w-0 gap-3 md:max-xl:col-span-2 md:max-xl:grid-cols-[repeat(auto-fit,minmax(14rem,1fr))]">
        <button type="button" data-empresa="${c.empresa}" class="ficha flex items-center gap-3 p-5 text-left"><span class="min-w-0 flex-1"><span class="block text-tinta-3">Quién recibe el contrato</span><span class="block text-lg font-semibold text-tinta">${empresas[c.empresa]}</span><span class="text-base text-tinta-2">Ver todos sus contratos</span></span>${FLECHA}</button>
        ${m ? `<button type="button" data-municipio="${m.id}" class="ficha flex items-center gap-3 p-5 text-left"><span class="min-w-0 flex-1 text-base font-semibold text-tinta">Conocer ${m.nombre}</span>${FLECHA}</button>` : ''}
        <button type="button" data-contraloria class="ficha flex items-center gap-3 p-5 text-left"><span class="min-w-0 flex-1"><span class="block text-lg font-semibold text-tinta">¿Viste algo raro?</span><span class="text-base text-tinta-2">La Contraloría vigila el dinero público. Conócela.</span></span>${FLECHA}</button>
      </div>
    </div>`;
}

function pantallaEmpresa(id: string) {
  const e = porEmpresa().find((x) => x.id === id)!, n = conAlertas(e.suyos).length;
  return `
    ${cabecera(e.nombre, `Empresa inventada. Tiene ${cuenta(e.suyos.length, 'contrato')} por ${dinero(e.total)}. ${n ? `${n} con alertas.` : 'Ninguno con alertas.'}`)}
    <ul class="mt-4 ${FICHAS}">${[...e.suyos].sort((a, b) => b.valor - a.valor).map(tarjeta).join('')}</ul>
    ${n ? `<p class="mt-4 text-base text-tinta-3">${AVISO}</p>` : ''}`;
}

type Pantalla = { tipo: 'inicio' | 'contrato' | 'empresa'; id: string };

export function crear(ir: Ir): Seccion {
  const el = document.createElement('section');
  el.className = 'entra';
  const $ = <T extends HTMLElement>(q: string) => el.querySelector<T>(q)!;
  const filtro = { texto: '', lugar: '', alertas: false };
  let visibles = POR_PAGINA;
  // De dónde viene cada pantalla, para que «Volver» regrese un paso.
  let pila: Pantalla[] = [{ tipo: 'inicio', id: '' }];

  function pintarLista() {
    const palabras = limpiar(filtro.texto).trim().split(' ');
    const hay = contratos.filter((c) => {
      const donde = limpiar(`${c.que} ${c.entidad} ${empresas[c.empresa]} ${lugar(c)}`);
      return palabras.every((p) => donde.includes(p)) && (!filtro.lugar || (c.municipio ?? 'pais') === filtro.lugar) && (!filtro.alertas || alertas(c).length > 0);
    });
    const m = municipios.find((x) => x.id === filtro.lugar);
    $('[data-titulo-lista]').textContent = m ? `Contratos en ${m.nombre}` : filtro.lugar ? 'Contratos para varios lugares' : 'Todos los contratos';
    $('[data-alertas]').setAttribute('aria-pressed', String(filtro.alertas));
    $('[data-cuantos]').textContent = hay.length ? `${cuenta(hay.length, 'contrato')} por ${dinero(suma(hay))}.` : 'Ningún contrato.';
    $('[data-lista]').innerHTML = hay.slice(0, visibles).map(tarjeta).join('');
    $('[data-pie]').innerHTML = !hay.length
      ? `<div class="tarjeta p-6 text-center"><p class="text-base">No hay contratos ${filtro.texto.trim() ? `con «${seguro(filtro.texto.trim())}»` : 'así'}. Prueba con otra palabra o quita los filtros.</p><button type="button" data-limpiar class="boton mt-4 min-h-11">Ver todos los contratos</button></div>`
      : hay.length > visibles ? `<button type="button" data-mas class="boton min-h-11 w-full">Ver más (faltan ${hay.length - visibles})</button>` : '';
  }
  function campos() {
    $<HTMLInputElement>('[data-texto]').value = filtro.texto;
    $<HTMLSelectElement>('[data-lugar]').value = filtro.lugar;
    pintarLista();
  }
  function pintar() {
    const { tipo, id } = pila.at(-1)!, antes = pila.at(-2);
    const volver = antes && `<nav aria-label="Volver" class="mb-4"><button type="button" data-volver class="boton min-h-11 max-w-full">${ATRAS}<span class="truncate">Volver a ${antes.tipo === 'inicio' ? 'los contratos' : antes.tipo === 'empresa' ? empresas[antes.id] : 'el contrato'}</span></button></nav>`;
    el.innerHTML = tipo === 'inicio' ? inicio() : volver + (tipo === 'contrato' ? pantallaContrato(contratos.find((c) => c.id === id)!) : pantallaEmpresa(id));
    if (tipo === 'inicio') campos();
    ruta('contratos', pila.slice(1).map((p, i) => ({
      texto: p.tipo === 'empresa' ? empresas[p.id]! : contratos.find((c) => c.id === p.id)!.que,
      abrir: () => regresar(i + 2),
    })));
  }
  function mostrar(desde: 1 | -1) {
    pintar();
    $('h2').focus({ preventScroll: true });
    if (el.getBoundingClientRect().top < 0) el.scrollIntoView();
    for (const x of el.children) llega(x, desde);
  }
  /** Vuelve atrás hasta dejar esos niveles en la pila. */
  const regresar = (niveles: number) => { pila = pila.slice(0, niveles); mostrar(-1); };
  const entrar = (tipo: Pantalla['tipo'], id: string) => {
    // Si ya se pasó por ahí, se regresa: así «Volver» nunca da vueltas.
    const ya = pila.findIndex((p) => p.tipo === tipo && p.id === id);
    pila = ya >= 0 ? pila.slice(0, ya + 1) : [...pila, { tipo, id }];
    mostrar(1);
  };

  el.addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLElement>('button');
    if (!b) return;
    const d = b.dataset;
    if (d.contrato) entrar('contrato', d.contrato);
    else if (d.empresa) entrar('empresa', d.empresa);
    else if (d.municipio) ir({ vista: 'municipio', foco: d.municipio });
    else if ('contraloria' in d) ir({ cargo: 'contraloria' });
    else if ('volver' in d) regresar(pila.length - 1);
    else if ('alertas' in d) { filtro.alertas = !filtro.alertas; visibles = POR_PAGINA; pintarLista(); }
    else if ('mas' in d) {
      const primero = visibles;
      visibles += POR_PAGINA;
      pintarLista();
      // El botón cambia o desaparece: el foco sigue en lo primero que se agregó.
      $('[data-lista]').children[primero]?.querySelector('button')?.focus({ preventScroll: true });
    } else if ('limpiar' in d) {
      Object.assign(filtro, { texto: '', lugar: '', alertas: false });
      visibles = POR_PAGINA;
      campos();
      $('[data-texto]').focus();
    }
  });
  el.addEventListener('input', (e) => {
    const c = e.target as HTMLInputElement | HTMLSelectElement;
    if ('texto' in c.dataset) filtro.texto = c.value;
    else if ('lugar' in c.dataset) filtro.lugar = c.value;
    else return;
    visibles = POR_PAGINA;
    pintarLista();
  });

  pintar();
  return {
    el,
    inicio: () => regresar(1),
    abrir(foco) {
      pila = [{ tipo: 'inicio', id: '' }];
      if (contratos.some((c) => c.id === foco)) return entrar('contrato', foco);
      const existe = municipios.some((m) => m.id === foco);
      Object.assign(filtro, { texto: '', lugar: existe ? foco : '', alertas: false });
      visibles = POR_PAGINA;
      mostrar(1);
      if (!existe) return;
      const titulo = $('[data-titulo-lista]');
      titulo.focus({ preventScroll: true });
      titulo.scrollIntoView();
    },
  };
}

// Lugares por los que se puede preguntar y que todavía no tienen contratos aquí.
const SIN_CONTRATOS = ['Bogotá', 'Cundinamarca', 'Norte de Santander', 'Cúcuta', 'Bucaramanga', 'Soacha', 'Soledad', 'Buenaventura', 'Palmira', 'Caldas', 'Manizales', 'Caquetá', 'Florencia', 'Cauca', 'Popayán', 'Cesar', 'Valledupar', 'Córdoba', 'Montería',
  'Huila', 'Neiva', 'Magdalena', 'Santa Marta', 'Quindío', 'Armenia', 'Risaralda', 'Pereira', 'Sucre', 'Sincelejo', 'Tolima', 'Ibagué', 'Arauca', 'Putumayo', 'Mocoa', 'San Andrés', 'Providencia', 'Amazonas', 'Leticia', 'Guainía', 'Inírida', 'Guaviare', 'Vaupés', 'Mitú', 'Vichada', 'Puerto Carreño'];

const S_ALERTAS = '¿Qué contratos tienen alertas?', S_EMPRESAS = '¿Qué empresas reciben más contratos?', S_DEDO = '¿Qué es un contrato a dedo?';
export const chat: EnChat = {
  donde: (foco) => contratos.filter((c) => c.id === foco).map((c) => c.que),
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
  const aqui = municipios.filter((m) => dice(donde, m.nombre)), lugares = aqui.length ? aqui : municipios.filter((m) => dice(donde, m.departamento));
  if (lugares.length) {
    const suyos = contratos.filter((c) => lugares.some((m) => m.id === c.municipio)), con = conAlertas(suyos);
    const nombre = lugares.map((m) => m.nombre).join(' y '), lista = alerta ? con : suyos;
    return {
      ejemplo: true,
      texto: [`En ${nombre} hay ${cuenta(suyos.length, 'contrato')} por ${dinero(suma(suyos))}. ${con.length ? `${con.length} con alertas.` : 'Ninguno tiene alertas.'}`, ...(con.length ? [AVISO] : [])],
      filas: lista.map((c) => [c.que, `${dinero(c.valor)} · ${empresas[c.empresa]}`]),
      enlaces: lugares.map((m) => ({ texto: `Ver los contratos de ${m.nombre}`, ir: { vista: 'contratos', foco: m.id } })),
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
