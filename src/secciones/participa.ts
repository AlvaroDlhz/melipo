import { llega } from '../movimiento';
import { ruta } from '../ruta';
import { bandera } from '../simbolos';
import { ATRAS, cabecera, CAMPO, dice, numero, seguro, type EnChat, type Ir, type Seccion } from './base';
import { municipios } from './lugares';
import {
  CLAVE, ESTADOS, fotoValida, leerGuardado, MAX, nombreLugar, propuestas, reducir, reportes, TEMAS, TIPOS, validarPropuesta, validarReporte,
  type Errores, type Guardado, type Propuesta, type Reporte, type Tema, type Tipo,
} from './participa.datos';
import { codigoDe } from './territorio';

type Parte = 'reportes' | 'propuestas';
type Pantalla = 'inicio' | 'reportar' | 'proponer';
const TITULOS = { reportar: 'Reportar un problema', proponer: 'Proponer una idea' };

const PRIMARIO = 'boton min-h-11 border-transparent bg-primario text-base text-sobre-primario hover:bg-primario-2 hover:text-sobre-primario';
const AVISO = '<p class="text-base text-tinta">Es una prueba: queda guardado solo en este aparato y nadie más lo ve; ninguna entidad lo recibe. No escribas nombres, teléfonos ni otros datos personales.</p>';
const NO_GUARDA = 'No se pudo guardar en este aparato. Puede que no quede espacio o que el navegador no lo permita.';
const fecha = (f: string) => new Date(`${f}T12:00`).toLocaleDateString('es-CO', { day: 'numeric', month: 'long', year: 'numeric' });
const hoy = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const esMio = (id: string) => id.startsWith('mio-');

const opciones = (primera: string, lista: [string, string][]) => `<option value="">${primera}</option>${lista.map(([v, t]) => `<option value="${v}">${t}</option>`).join('')}`;
const LUGARES = [...municipios].sort((a, b) => a.nombre.localeCompare(b.nombre, 'es')).map((m): [string, string] => [m.id, m.nombre]);
const OTRO: [string, string] = ['otro', 'Otro municipio'];

/** En los formularios de dos columnas, lo que ocupa las dos. */
const ANCHO = 'md:col-span-2';
/** Un campo con su etiqueta, su ayuda y el sitio de su error. */
const campo = (form: string, nombre: string, etiqueta: string, control: (atributos: string) => string, ayuda = '', clase = '') => {
  const id = `${form}-${nombre}`;
  return `<div class="min-w-0 ${clase}"><label for="${id}" class="block text-base font-medium text-tinta">${etiqueta}</label>${ayuda ? `<p id="${id}-ayuda" class="text-tinta-3">${ayuda}</p>` : ''}
    <div class="mt-2 flex">${control(`id="${id}" name="${nombre}" aria-describedby="${ayuda ? `${id}-ayuda ` : ''}${id}-error"`)}</div>
    <p id="${id}-error" data-error="${nombre}" class="mt-1.5 text-base font-medium text-tinta" hidden></p></div>`;
};
const elegir = (lista: string) => (a: string) => `<select ${a} required class="${CAMPO}">${lista}</select>`;
const escribir = (max: number, requerido = true) => (a: string) => `<input ${a} type="text" maxlength="${max}" autocomplete="off" ${requerido ? 'required' : ''} class="${CAMPO}" />`;
const explicar = (max: number) => (a: string) => `<textarea ${a} rows="4" maxlength="${max}" required class="${CAMPO} h-auto min-h-28 py-2.5"></textarea>`;
const formulario = (cual: keyof typeof TITULOS, intro: string, volver: string, campos: string, enviar: string, consejo = '') => `<div data-pantalla="${cual}" hidden>
  <nav aria-label="Volver" class="mb-4"><button type="button" data-ver="inicio" class="boton min-h-11">${ATRAS}Volver a «${volver}»</button></nav>
  ${cabecera(TITULOS[cual], intro, false)}
  <div class="mt-4 grid grid-cols-[minmax(0,1fr)] items-start gap-3 lg:grid-cols-[minmax(0,60rem)_minmax(18rem,1fr)]">
  <aside class="tarjeta grid max-w-prose gap-3 p-5 max-lg:max-w-none lg:order-2 lg:sticky lg:top-15">${consejo}${AVISO}</aside>
  <form novalidate data-form="${cual}" class="tarjeta grid grid-cols-[minmax(0,1fr)] gap-5 p-5 md:grid-cols-[repeat(2,minmax(0,1fr))]">${campos}
    <div class="${ANCHO}"><button type="submit" class="${PRIMARIO} w-full sm:w-auto">${enviar}</button><p data-fallo role="alert" class="mt-3 text-base text-tinta empty:hidden"></p></div></form></div></div>`;

const filtro = (nombre: string, etiqueta: string, lista: string) => `<div class="min-w-0 flex-1 basis-full sm:max-w-72 sm:basis-52"><label for="ver-${nombre}" class="block text-tinta-2">${etiqueta}</label><div class="mt-1.5 flex"><select id="ver-${nombre}" data-filtro="${nombre}" class="${CAMPO}">${lista}</select></div></div>`;
const marca = (texto: string, estado = '') => `<span class="estado" data-estado="${estado}">${texto}</span>`;

const borrar = (id: string, que: string) => `<div class="flex flex-wrap gap-2"><button type="button" data-pide="${id}" class="boton min-h-11" aria-label="Borrar ${que}">Borrar</button></div>`;
const cuantas = (n: number, sumado: boolean, uno: string, varios: string) => `${numero(n)} ${n === 1 ? uno : varios}${sumado ? ', contigo' : ''}`;
const cuentaReporte = (r: Reporte, sumado: boolean) => cuantas(r.personas + Number(sumado), sumado, 'persona tiene este problema', 'personas tienen este problema');
const cuentaPropuesta = (p: Propuesta, sumado: boolean) => cuantas(p.apoyos + Number(sumado), sumado, 'persona la apoya', 'personas la apoyan');
const sumar = (id: string, texto: string, sobre: string, cuenta: string, sumado: boolean) => `<p data-cuantas="${id}" class="text-base tabular-nums">${cuenta}</p>
  <button type="button" data-sumar="${id}" aria-pressed="${sumado}" aria-label="${texto}: ${sobre}" class="boton min-h-11">${texto}</button>`;

/** «Otro municipio» no tiene bandera; una propuesta para todo el país lleva la de Colombia. */
const suBandera = (id: string) => id === 'otro' ? '' : bandera(id === 'pais' ? 'co' : codigoDe(id), 'h-4 w-6');
const fichaReporte = (r: Reporte, sumado: boolean) => `<li class="tarjeta flex min-w-0 flex-col p-5">
  <p class="flex flex-wrap items-center gap-2">${marca(ESTADOS[r.estado].nombre, ESTADOS[r.estado].estado)}<span class="text-tinta-3">${fecha(r.fecha)}</span></p>
  <h3 class="mt-3 flex items-center gap-2.5 text-lg leading-tight font-semibold">${suBandera(r.municipio)}<span class="min-w-0">${TIPOS[r.tipo]} · ${nombreLugar(r.municipio)}</span></h3>
  <p class="text-tinta-3 wrap-anywhere">${seguro(r.lugar)}</p><p class="mt-2 text-base wrap-anywhere whitespace-pre-line">${seguro(r.descripcion)}</p>
  ${fotoValida(r.foto) ? `<img src="${r.foto}" alt="${seguro(r.alt ?? `Foto del reporte: ${TIPOS[r.tipo]}`)}" class="mt-3 max-h-72 w-full rounded-control object-contain" />` : ''}
  <div class="mt-auto flex flex-wrap items-center justify-between gap-3 pt-4">${esMio(r.id) ? `<p class="text-base">Lo escribiste tú</p>${borrar(r.id, 'tu reporte')}` : sumar(r.id, 'A mí también me pasa', `${TIPOS[r.tipo]} en ${nombreLugar(r.municipio)}`, cuentaReporte(r, sumado), sumado)}</div></li>`;
const fichaPropuesta = (p: Propuesta, sumado: boolean) => `<li class="tarjeta flex min-w-0 flex-col p-5">
  <p class="flex flex-wrap items-center gap-2">${marca(TEMAS[p.tema])}${esMio(p.id) ? marca(ESTADOS.aqui.nombre) : ''}<span class="flex min-w-0 items-center gap-2 text-tinta-3">${suBandera(p.municipio)}<span class="min-w-0">${nombreLugar(p.municipio)} · ${fecha(p.fecha)}</span></span></p>
  <h3 class="mt-3 text-lg leading-tight font-semibold wrap-anywhere">${seguro(p.titulo)}</h3><p class="mt-2 text-base wrap-anywhere whitespace-pre-line">${seguro(p.cambio)}</p>
  <div class="mt-auto flex flex-wrap items-center justify-between gap-3 pt-4">${sumar(p.id, 'La apoyo', seguro(p.titulo), cuentaPropuesta(p, sumado), sumado)}${esMio(p.id) ? borrar(p.id, 'tu propuesta') : ''}</div></li>`;

const LISTA = 'mt-3 grid grid-cols-[repeat(auto-fill,minmax(min(100%,21rem),1fr))] gap-3';
// Los botones, los filtros y la acción van en una sola fila; `contents` deja que cada parte ponga los suyos en ella.
const plantilla = () => `<div data-pantalla="inicio">
  ${cabecera('Cuenta qué pasa y propón soluciones', 'Mira qué problemas hay en cada lugar y qué ideas tiene la gente. También puedes escribir lo tuyo.')}
  <div class="mt-4 flex flex-wrap items-end gap-3"><div role="group" aria-label="Qué quieres ver" class="grid w-full grid-cols-2 gap-2 sm:w-auto"><button type="button" data-parte="reportes" class="boton min-h-11 min-w-0 text-base">Problemas</button><button type="button" data-parte="propuestas" class="boton min-h-11 min-w-0 text-base">Propuestas</button></div>
  <p data-aviso role="status" class="tarjeta order-1 basis-full p-4 text-base text-tinta empty:hidden"></p>
  <div data-seccion="reportes" class="contents">${filtro('municipio', 'Municipio', opciones('Todos los municipios', [...LUGARES, OTRO]))}${filtro('tipo', 'Qué pasa', opciones('Todos los problemas', Object.entries(TIPOS)))}<button type="button" data-ver="reportar" class="${PRIMARIO} w-full sm:ml-auto sm:w-auto">Reportar un problema</button>
    <div class="order-2 min-w-0 basis-full"><p data-cuenta aria-live="polite" class="text-tinta-3"></p><ul data-lista="reportes" class="${LISTA}"></ul></div></div>
  <div data-seccion="propuestas" class="contents" hidden><div role="group" aria-label="Ordenar" class="flex flex-wrap gap-2"><button type="button" data-orden="apoyos" class="boton min-h-11">Más apoyadas</button><button type="button" data-orden="fecha" class="boton min-h-11">Más recientes</button></div><button type="button" data-ver="proponer" class="${PRIMARIO} w-full sm:ml-auto sm:w-auto">Proponer una idea</button>
    <div class="order-2 min-w-0 basis-full"><p data-cuenta-propuestas aria-live="polite" class="text-tinta-3"></p><ul data-lista="propuestas" class="${LISTA}"></ul></div></div></div></div>
  ${formulario('reportar', 'Cuenta qué pasa y dónde. La foto es opcional.', 'Problemas', `
    ${campo('reportar', 'tipo', '¿Qué pasa?', elegir(opciones('Elige una opción', Object.entries(TIPOS))))}
    ${campo('reportar', 'municipio', '¿En qué municipio?', elegir(opciones('Elige un municipio', [...LUGARES, OTRO])))}
    ${campo('reportar', 'lugar', 'Barrio o dirección del problema', escribir(MAX.lugar), 'No pongas la dirección de tu casa. Sirve algo cercano, como un parque.', ANCHO)}
    ${campo('reportar', 'descripcion', 'Cuéntalo con tus palabras', explicar(MAX.descripcion), 'Por ejemplo: desde cuándo pasa y a quién afecta.', ANCHO)}
    ${campo('reportar', 'foto', 'Foto (opcional)', (a) => `<input ${a} type="file" accept="image/*" class="block min-h-11 w-full min-w-0 text-base file:mr-3 file:min-h-11 file:cursor-pointer file:rounded-control file:border file:border-solid file:border-linea-2 file:bg-relleno file:px-4 file:font-medium file:text-tinta-2" />`, 'Que no se vean caras, placas ni documentos. Le quitamos los datos de ubicación.', ANCHO)}
    <div data-vista hidden class="${ANCHO}"><img alt="Vista previa de tu foto" class="max-h-72 max-w-full rounded-control" /><button type="button" data-quitar class="boton mt-3 mb-5 min-h-11">Quitar la foto</button>
      ${campo('reportar', 'alt', '¿Qué se ve en la foto? (opcional)', escribir(MAX.alt, false), 'Ayuda a quien no puede ver la imagen.')}</div>`, 'Guardar el reporte', '<p class="text-lg font-semibold text-tinta">Si hay peligro ahora mismo, llama al 123.</p>')}
  ${formulario('proponer', 'Cuenta tu idea y qué cambiaría.', 'Propuestas', `
    ${campo('proponer', 'titulo', 'Tu propuesta, en una frase', escribir(MAX.titulo), '', ANCHO)}
    ${campo('proponer', 'cambio', '¿Qué cambiaría?', explicar(MAX.cambio), '', ANCHO)}
    ${campo('proponer', 'tema', 'Tema', elegir(opciones('Elige un tema', Object.entries(TEMAS))))}
    ${campo('proponer', 'municipio', '¿Para qué lugar es?', elegir(opciones('Elige un lugar', [['pais', 'Todo el país'], ...LUGARES, OTRO])))}`, 'Guardar la propuesta')}`;

/** Reduce la foto. Al dibujarla de nuevo se pierden sus datos ocultos, como la ubicación. */
async function prepararFoto(archivo: File): Promise<string> {
  const imagen = await createImageBitmap(archivo);
  const [ancho, alto] = reducir(imagen.width, imagen.height);
  const lienzo = document.createElement('canvas');
  lienzo.width = ancho;
  lienzo.height = alto;
  const c = lienzo.getContext('2d')!;
  // El JPEG no tiene transparencia: sin fondo, lo transparente saldría negro.
  c.fillStyle = '#fff';
  c.fillRect(0, 0, ancho, alto);
  c.drawImage(imagen, 0, 0, ancho, alto);
  imagen.close();
  for (const calidad of [0.75, 0.5]) {
    const foto = lienzo.toDataURL('image/jpeg', calidad);
    if (fotoValida(foto)) return foto;
  }
  throw new Error('No cabe');
}

function leer(): Guardado {
  try { return leerGuardado(localStorage.getItem(CLAVE)); } catch { return leerGuardado(null); }
}
/** Lee justo antes de escribir, por si hay otra pestaña abierta. false: no se pudo guardar. */
function cambiarGuardado(cambio: (g: Guardado) => void): boolean {
  const g = leer();
  cambio(g);
  try { localStorage.setItem(CLAVE, JSON.stringify(g)); return true; } catch { return false; }
}

export function crear(_ir: Ir): Seccion {
  const el = document.createElement('section');
  el.className = 'entra';
  el.innerHTML = plantilla();
  const q = <T extends HTMLElement = HTMLElement>(s: string) => el.querySelector<T>(s)!;
  const municipio = q<HTMLSelectElement>('[data-filtro=municipio]'), tipo = q<HTMLSelectElement>('[data-filtro=tipo]');
  const archivo = q<HTMLInputElement>('[name=foto]'), vista = q('[data-vista]');
  let parte: Parte = 'reportes', orden: 'apoyos' | 'fecha' = 'apoyos';
  let foto = '', turno = 0, preparando = false;

  const avisar = (texto: string) => { q('[data-aviso]').textContent = texto; };
  const marcar = (dato: string, valor: string) => { for (const b of el.querySelectorAll<HTMLElement>(`[data-${dato}]`)) b.setAttribute('aria-pressed', String(b.dataset[dato] === valor)); };

  function listar() {
    const g = leer(), sumado = (id: string) => g.sumados.includes(id);
    const rs = [...g.reportes, ...reportes].filter((r) => (!municipio.value || r.municipio === municipio.value) && (!tipo.value || r.tipo === tipo.value)).sort((a, b) => b.fecha.localeCompare(a.fecha));
    q('[data-cuenta]').textContent = rs.length ? `${rs.length} ${rs.length === 1 ? 'reporte' : 'reportes, del más nuevo al más antiguo'}` : 'Ningún reporte';
    q('[data-lista=reportes]').innerHTML = rs.length ? rs.map((r) => fichaReporte(r, sumado(r.id))).join('')
      : '<li class="tarjeta col-span-full p-5"><p class="text-base text-tinta">No hay reportes así. Puedes verlos todos o escribir el primero.</p><button type="button" data-limpiar class="boton mt-4 min-h-11">Ver todos los reportes</button></li>';
    const apoyos = (p: Propuesta) => p.apoyos + Number(sumado(p.id));
    const ps = [...g.propuestas, ...propuestas].sort((a, b) => (orden === 'apoyos' && apoyos(b) - apoyos(a)) || b.fecha.localeCompare(a.fecha));
    q('[data-cuenta-propuestas]').textContent = `${ps.length} propuestas, ${orden === 'apoyos' ? 'de la más apoyada a la menos apoyada' : 'de la más nueva a la más antigua'}`;
    q('[data-lista=propuestas]').innerHTML = ps.map((p) => fichaPropuesta(p, sumado(p.id))).join('');
    marcar('orden', orden);
  }
  function verParte(p: Parte) {
    parte = p;
    marcar('parte', p);
    for (const s of el.querySelectorAll<HTMLElement>('[data-seccion]')) s.hidden = s.dataset.seccion !== p;
  }
  function ver(p: Pantalla, desde: 1 | -1) {
    // Los formularios se esconden, no se borran: lo escrito sigue ahí al volver.
    for (const s of el.querySelectorAll<HTMLElement>('[data-pantalla]')) s.hidden = s.dataset.pantalla !== p;
    ruta('participa', p === 'inicio' ? [] : [{ texto: TITULOS[p], abrir: () => {} }]);
    const s = q(`[data-pantalla=${p}]`);
    s.querySelector<HTMLElement>('h2')!.focus({ preventScroll: true });
    if (el.getBoundingClientRect().top < 0) el.scrollIntoView();
    llega(s, desde);
  }

  function errores(form: HTMLFormElement, e: Errores) {
    for (const p of form.querySelectorAll<HTMLElement>('[data-error]')) {
      const texto = e[p.dataset.error!] ?? '';
      p.textContent = texto;
      p.hidden = !texto;
      const control = form.querySelector<HTMLElement>(`[name=${p.dataset.error}]`)!;
      if (texto) control.setAttribute('aria-invalid', 'true'); else control.removeAttribute('aria-invalid');
    }
  }
  const errorFoto = (texto: string) => { const p = q('[data-error=foto]'); p.textContent = texto; p.hidden = !texto; };
  function quitarFoto(motivo = '') {
    turno++;
    foto = '';
    preparando = false;
    archivo.value = '';
    q<HTMLInputElement>('[name=alt]').value = '';
    vista.hidden = true;
    vista.querySelector('img')!.removeAttribute('src');
    errorFoto(motivo);
  }

  archivo.addEventListener('change', async () => {
    const f = archivo.files?.[0];
    if (!f) return quitarFoto();
    if (!f.type.startsWith('image/')) return quitarFoto('Ese archivo no es una imagen. Elige una foto.');
    const mio = ++turno;
    foto = '';
    vista.hidden = true;
    preparando = true;
    errorFoto('Preparando la foto…');
    try {
      const lista = await prepararFoto(f);
      // Mientras tanto pudo elegir otra o quitarla.
      if (mio !== turno) return;
      foto = lista;
      preparando = false;
      vista.querySelector('img')!.src = foto;
      vista.hidden = false;
      errorFoto('');
    } catch (error) {
      if (mio === turno) quitarFoto(error instanceof Error && error.message === 'No cabe' ? 'La foto pesa demasiado. Prueba con otra.' : 'No pudimos abrir esa imagen. Prueba con una foto JPG o PNG.');
    }
  });

  el.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const form = ev.target as HTMLFormElement, reporta = form.dataset.form === 'reportar';
    const d: Record<string, string> = {};
    for (const [k, v] of new FormData(form)) if (typeof v === 'string') d[k] = v.trim();
    const fallo = form.querySelector<HTMLElement>('[data-fallo]')!;
    fallo.textContent = '';
    if (reporta && preparando) { fallo.textContent = 'La foto todavía se está preparando. Espera un momento y vuelve a tocar el botón.'; return; }
    const e = reporta ? validarReporte(d) : validarPropuesta(d);
    errores(form, e);
    const primero = [...form.elements].find((x) => (x as HTMLInputElement).name in e) as HTMLElement | undefined;
    if (primero) return primero.focus();
    const base = { id: `mio-${Date.now()}`, municipio: d.municipio!, fecha: hoy() };
    const guardado = cambiarGuardado((g) => {
      if (reporta) g.reportes.unshift({ ...base, tipo: d.tipo as Tipo, lugar: d.lugar!, descripcion: d.descripcion!, estado: 'aqui', personas: 1, ...(foto ? { foto, ...(d.alt ? { alt: d.alt } : {}) } : {}) });
      else g.propuestas.unshift({ ...base, titulo: d.titulo!, cambio: d.cambio!, tema: d.tema as Tema, apoyos: 0 });
    });
    if (!guardado) {
      fallo.textContent = `${NO_GUARDA} Lo que escribiste sigue aquí.${reporta && foto ? ' Prueba a quitar la foto.' : ''}`;
      return;
    }
    form.reset();
    if (reporta) { quitarFoto(); municipio.value = tipo.value = ''; } else orden = 'fecha';
    listar();
    verParte(reporta ? 'reportes' : 'propuestas');
    ver('inicio', -1);
    avisar(`Listo. Tu ${reporta ? 'reporte' : 'propuesta'} quedó en la lista, solo en este aparato.`);
  });

  el.addEventListener('change', (e) => {
    if ((e.target as HTMLElement).dataset.filtro) { avisar(''); listar(); }
  });

  el.addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLElement>('button');
    if (!b || b.getAttribute('type') === 'submit') return;
    const d = b.dataset;
    if (d.sumar) {
      const id = d.sumar, pone = b.getAttribute('aria-pressed') !== 'true';
      const bien = cambiarGuardado((g) => { g.sumados = g.sumados.filter((x) => x !== id); if (pone) g.sumados.push(id); });
      avisar(bien ? '' : NO_GUARDA);
      if (!bien) return;
      // Se cambia en su sitio: si la lista se reordenara, el botón se escaparía del dedo.
      b.setAttribute('aria-pressed', String(pone));
      const r = reportes.find((x) => x.id === id), p = [...leer().propuestas, ...propuestas].find((x) => x.id === id);
      if (r || p) q(`[data-cuantas="${id}"]`).textContent = r ? cuentaReporte(r, pone) : cuentaPropuesta(p!, pone);
    } else if (d.pide) {
      const caja = b.parentElement!;
      caja.innerHTML = `<button type="button" data-borra="${d.pide}" class="boton min-h-11">Sí, borrar</button><button type="button" data-no="${d.pide}" class="boton min-h-11">No borrar</button>`;
      caja.querySelector<HTMLElement>('[data-no]')!.focus();
    } else if (d.no) {
      b.parentElement!.outerHTML = borrar(d.no, parte === 'reportes' ? 'tu reporte' : 'tu propuesta');
      q(`[data-pide="${d.no}"]`).focus();
    } else if (d.borra) {
      const id = d.borra, otros = (x: { id: string }) => x.id !== id;
      const bien = cambiarGuardado((g) => {
        g.reportes = g.reportes.filter(otros);
        g.propuestas = g.propuestas.filter(otros);
        g.sumados = g.sumados.filter((x) => x !== id);
      });
      avisar(bien ? 'Listo, se borró de este aparato.' : NO_GUARDA);
      if (bien) { listar(); q('h2').focus(); }
    } else if ('quitar' in d) { quitarFoto(); archivo.focus(); }
    else {
      avisar('');
      if ('limpiar' in d) { municipio.value = tipo.value = ''; listar(); municipio.focus(); }
      else if (d.ver) ver(d.ver as Pantalla, d.ver === 'inicio' ? -1 : 1);
      else if (d.parte) { listar(); verParte(d.parte as Parte); llega(q(`[data-seccion=${parte}]`), 1); }
      else if (d.orden) { orden = d.orden as typeof orden; listar(); }
    }
  });

  listar();
  verParte(parte);
  ruta('participa', []);
  return {
    el,
    inicio() { avisar(''); ver('inicio', -1); },
    /** `reportar`, `proponer`, `propuestas` o el identificador de un municipio. */
    abrir(foco) {
      avisar('');
      const propone = foco === 'proponer' || foco === 'propuestas';
      if (!propone && foco !== 'reportar') {
        municipio.value = municipios.some((m) => m.id === foco) ? foco : '';
        tipo.value = '';
      }
      listar();
      verParte(propone ? 'propuestas' : 'reportes');
      ver(foco === 'reportar' || foco === 'proponer' ? foco : 'inicio', 1);
    },
  };
}

const enlace = (texto: string, foco: string) => ({ texto, ir: { vista: 'participa', foco } });
const ALCALDIA = { texto: 'Conocer la alcaldía', ir: { cargo: 'alcaldias' } };
export const chat: EnChat = {
  donde: (foco) => (foco in TITULOS ? [TITULOS[foco as keyof typeof TITULOS]] : []),
  // «calle», «hueco» o «basura» solos los contesta el asistente: hay que ir a la alcaldía.
  palabras: ['reportar', 'reportes', 'hacer un reporte', 'problema en mi barrio', 'problemas en mi barrio', 'hay un problema', 'que problemas', 'problemas reportados', 'propuestas', 'una propuesta', 'mi propuesta', 'proponer', 'propongo', 'tengo una idea', 'participar'],
  responder(q) {
    if (dice(q, 'robo', 'robos', 'robaron', 'delito', 'amenaza', 'amenazas', 'violencia', 'corrupción', 'extorsión'))
      return { texto: ['Eso no se reporta en Melipo: los delitos se denuncian ante la Fiscalía.', 'Si estás en peligro ahora mismo, llama al 123.'], enlaces: [{ texto: 'Conocer la Fiscalía', ir: { cargo: 'fiscalia' } }] };
    if (dice(q, 'proponer', 'propongo', 'una propuesta', 'mi propuesta', 'tengo una idea'))
      return { texto: ['Puedes escribir tu idea en Melipo.', 'Es una prueba: queda guardada solo en tu aparato y ninguna entidad la recibe.'], enlaces: [enlace('Proponer una idea', 'proponer')], sugerencias: ['¿Qué propuestas hay?'] };
    if (dice(q, 'propuestas'))
      return { texto: ['Estas son las propuestas de ejemplo con más apoyo:'], filas: [...propuestas].sort((a, b) => b.apoyos - a.apoyos).slice(0, 4).map((p) => [p.titulo, `${numero(p.apoyos)} apoyos`]), enlaces: [enlace('Ver las propuestas', 'propuestas')], sugerencias: ['Quiero proponer algo', '¿Qué problemas hay reportados?'], ejemplo: true };
    if (dice(q, 'reportes', 'qué problemas', 'problemas reportados')) {
      const m = municipios.find((x) => dice(q, x.nombre));
      const rs = reportes.filter((r) => !m || r.municipio === m.id).slice(0, 5);
      return { texto: [rs.length ? `Reportes de ejemplo${m ? ` en ${m.nombre}` : ''}:` : `No hay reportes de ejemplo en ${m!.nombre}.`], filas: rs.map((r) => [`${TIPOS[r.tipo]}, ${nombreLugar(r.municipio)}`, ESTADOS[r.estado].nombre]), enlaces: [enlace('Ver los reportes', m?.id ?? 'todos')], sugerencias: ['Quiero reportar un problema', '¿Qué propuestas hay?'], ejemplo: true };
    }
    if (dice(q, 'participar')) return { texto: ['En Melipo puedes contar un problema de tu barrio, proponer una idea y apoyar las de otras personas.', 'Es una prueba: lo que escribes queda solo en tu aparato.'], enlaces: [enlace('Reportar un problema', 'reportar'), enlace('Ver las propuestas', 'propuestas')], sugerencias: ['¿Qué propuestas hay?'] };
    return { texto: ['Para que lo arreglen, acude a la alcaldía de tu municipio.', 'En Melipo puedes probar cómo sería reportarlo: queda guardado solo en tu aparato y ninguna entidad lo recibe.', 'Si hay peligro ahora mismo, llama al 123.'], enlaces: [enlace('Reportar un problema', 'reportar'), ALCALDIA], sugerencias: ['¿Qué problemas hay reportados?'] };
  },
};
