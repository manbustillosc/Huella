// Huella · enrutador, navegación y arranque.
import { almacen } from './almacen.js';
import { VERSION, escalas, porId, DOMINIOS, RUTAS, escalasDe, dominioDe, rutaDe } from './datos.js';
import { momentoDe, MOMENTOS } from './motor.js';
import { $, esc, icono, aviso, avisoGuardado, botonEstrella, nombreCorto, cuentaDominio, segmentosHash } from './ui.js';
import { renderMedicacion, montarMedicacion } from './vistas/medicacion.js';
import { renderInfusiones, montarInfusiones, PESTANAS_INFUSION } from './vistas/infusiones.js';
import { renderUnidades, montarUnidades, PESTANAS_UNIDADES } from './vistas/unidades.js';
import { renderCronometro, montarCronometro, PESTANAS_CRONO } from './vistas/cronometro.js';
import { renderVpo, montarVpo, PESTANAS_VPO } from './vistas/vpo.js';
import { renderIcope, montarIcope, PESTANAS_ICOPE } from './vistas/icope.js';
import { renderInicio, montarInicio, renderDominio, renderFavoritas } from './vistas/inicio.js';
import { renderEscala, montarEscala, renderResultado, montarResultado, contexto } from './vistas/escala.js';
import { renderRuta, montarRuta } from './vistas/ruta.js';
import { renderValoracion, montarValoracion } from './vistas/valoracion.js';
import { renderAcerca, montarAcerca } from './vistas/acerca.js';
import { renderPlanAtencion, montarPlanAtencion } from './vistas/atencion.js';
import { renderSeguimiento, montarSeguimiento } from './vistas/seguimiento.js';
import { renderInforme, montarInforme } from './vistas/informe.js';
import { renderCatalogo } from './vistas/catalogo.js';
import { renderPendientes } from './vistas/pendientes.js';
import { FORMATOS_INFORME } from './informes.js';

const vista = $('#vista');

/* ---------- Rutas de la app ---------- */

function parsearEscala(segmento) {
  const [id, momento] = String(segmento || '').split('@');
  if (!porId[id]) return null;
  const valido = momento && porId[id].momentos && MOMENTOS.some((m) => m.id === momento) ? momento : undefined;
  return { id, momento: valido };
}

function ruta() {
  const partes = segmentosHash(location.hash);
  if (!partes) return { vista: 'inicio', enlaceInvalido: true };
  const [a, b, c, d] = partes;
  if ((a === 'r' && b === 'icope' && !c) || a === 'icope') {
    return { vista: 'icope', pestana: a === 'icope' && PESTANAS_ICOPE.some(([id]) => id === b) ? b : 'panel' };
  }
  if (a === 'd' && dominioDe(b)) return { vista: 'dominio', id: b };
  if (a === 'e') {
    const x = parsearEscala(b);
    if (x) return { vista: c === 'resultado' ? 'resultado' : 'escala', ...x, ruta: null };
  }
  if (a === 'r' && rutaDe(b)) {
    const x = c ? parsearEscala(c) : null;
    if (x) return { vista: d === 'resultado' ? 'resultado' : 'escala', ...x, ruta: rutaDe(b) };
    return { vista: 'ruta', id: b };
  }
  if (a === 'medicacion') return { vista: 'medicacion', pestana: ['medicamentos', 'stopp', 'beers', 'resumen'].includes(b) ? b : 'medicamentos' };
  if (a === 'infusiones') return { vista: 'infusiones', pestana: PESTANAS_INFUSION.some(([id]) => id === b) ? b : 'calcular', farmaco: c || null };
  if (a === 'unidades') return { vista: 'unidades', pestana: PESTANAS_UNIDADES.includes(b) ? b : 'lineales' };
  if (a === 'cronometro') return { vista: 'cronometro', pestana: PESTANAS_CRONO.includes(b) ? b : 'cronometro' };
  if (a === 'vpo') return { vista: 'vpo', pestana: PESTANAS_VPO.includes(b) ? b : 'lista' };
  if (a === 'valoracion') return { vista: 'valoracion' };
  if (a === 'plan') return { vista: 'plan' };
  if (a === 'seguimiento') return { vista: 'seguimiento' };
  if (a === 'informe') return { vista: 'informe', formato: FORMATOS_INFORME.some((f) => f.id === b) ? b : FORMATOS_INFORME[0].id };
  if (a === 'catalogo') return { vista: 'catalogo' };
  if (a === 'pendientes') return { vista: 'pendientes' };
  if (a === 'favoritas') return { vista: 'favoritas' };
  if (a === 'acerca') return { vista: 'acerca' };
  return { vista: 'inicio' };
}

function render() {
  const r = ruta();
  if (r.enlaceInvalido) {
    // Enlace con codificación inválida: se reemplaza por el inicio (sin agregar otra entrada al historial) y se avisa.
    history.replaceState(null, '', '#/');
    aviso('El enlace no es válido; se abrió el inicio');
  }
  let html;
  if (r.vista === 'resultado') {
    html = renderResultado(r);
    if (html == null) {
      location.replace(contexto(r).url);
      return;
    }
  } else {
    html = {
      inicio: renderInicio,
      dominio: renderDominio,
      escala: renderEscala,
      ruta: renderRuta,
      valoracion: renderValoracion,
      medicacion: renderMedicacion,
      infusiones: renderInfusiones,
      unidades: renderUnidades,
      cronometro: renderCronometro,
      vpo: renderVpo,
      icope: renderIcope,
      favoritas: renderFavoritas,
      acerca: renderAcerca,
      plan: renderPlanAtencion,
      seguimiento: renderSeguimiento,
      informe: renderInforme,
      catalogo: renderCatalogo,
      pendientes: renderPendientes,
    }[r.vista](r);
  }
  document.body.dataset.vista = r.vista;
  vista.innerHTML = html;
  renderNavegacion(r);
  document.title = titulo(r);
  window.scrollTo(0, 0);
  const h1 = vista.querySelector('h1');
  if (h1) {
    h1.setAttribute('tabindex', '-1');
    h1.focus({ preventScroll: true });
  }
  montar(r);
}

function montar(r) {
  const navegacion = () => renderNavegacion(ruta());
  if (r.vista === 'inicio') montarInicio();
  if (r.vista === 'escala') montarEscala(r, render);
  if (r.vista === 'resultado') montarResultado(r, navegacion);
  if (r.vista === 'ruta') montarRuta(r, render);
  if (r.vista === 'valoracion') montarValoracion(render, navegacion);
  if (r.vista === 'medicacion') montarMedicacion(r, render, navegacion);
  if (r.vista === 'infusiones') montarInfusiones(r);
  if (r.vista === 'unidades') montarUnidades(r);
  if (r.vista === 'cronometro') montarCronometro(r);
  if (r.vista === 'vpo') montarVpo(r);
  if (r.vista === 'icope') montarIcope(r, render, navegacion);
  if (r.vista === 'acerca') montarAcerca(() => { aplicarTema(); navegacion(); }, navegacion);
  if (r.vista === 'plan') montarPlanAtencion(render, navegacion);
  if (r.vista === 'seguimiento') montarSeguimiento(render, navegacion);
  if (r.vista === 'informe') montarInforme(r);
}

function titulo(r) {
  const base = 'Huella';
  if (r.vista === 'dominio') return `${dominioDe(r.id).nombre} · ${base}`;
  if (r.vista === 'escala') return `${porId[r.id].corto} · ${base}`;
  if (r.vista === 'resultado') return `${porId[r.id].corto}: resultado · ${base}`;
  if (r.vista === 'ruta') return `${rutaDe(r.id).nombre} · ${base}`;
  if (r.vista === 'valoracion') return `Valoración · ${base}`;
  if (r.vista === 'medicacion') return `Revisión de medicamentos · ${base}`;
  if (r.vista === 'infusiones') return `Infusiones · ${base}`;
  if (r.vista === 'unidades') return `${r.pestana === 'peso' ? 'Libras y kilos' : 'Conversión de unidades'} · ${base}`;
  if (r.vista === 'cronometro') return `Cronómetro · ${base}`;
  if (r.vista === 'vpo') return `Valoración preoperatoria · ${base}`;
  if (r.vista === 'icope') return `Valoración ICOPE · ${base}`;
  if (r.vista === 'favoritas') return `Favoritas · ${base}`;
  if (r.vista === 'acerca') return `Acerca de · ${base}`;
  if (r.vista === 'plan') return `Plan de atención · ${base}`;
  if (r.vista === 'seguimiento') return `Seguimiento · ${base}`;
  if (r.vista === 'informe') return `Informes · ${base}`;
  if (r.vista === 'catalogo') return `Futuras herramientas · ${base}`;
  if (r.vista === 'pendientes') return `Pendientes · ${base}`;
  return base;
}

/* ---------- Navegación: lateral, barra superior y pestañas ---------- */

const ARCOS = `<svg class="arcos" viewBox="0 0 260 260" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
  ${[40, 64, 88, 112, 136].map((x) => `<circle cx="130" cy="130" r="${x}"/>`).join('')}
</svg>`;

function renderNavegacion(r) {
  const nVal = almacen.valoracion().resultados.length;
  const domAct = r.vista === 'dominio' ? r.id : ['escala', 'resultado'].includes(r.vista) && !r.ruta ? porId[r.id].dominio : null;
  const rutaAct = r.vista === 'ruta' ? r.id : r.vista === 'icope' ? 'icope' : r.ruta?.id;
  const item = (href, ico, texto, activo, extra = '', clase = '') =>
    `<a class="nav-item${activo ? ' activo' : ''}${clase}" href="${href}"${activo ? ' aria-current="page"' : ''}>${icono(ico)}<span>${esc(texto)}</span>${extra}</a>`;

  $('#lateral').innerHTML = `
    <a class="marca" href="#/">
      <img src="assets/img/huella-crema.png" alt="" width="34" height="43">
      <span><span class="marca-nombre">Huella</span><span class="marca-sub">Valoración geriátrica integral</span></span>
    </a>
    <nav aria-label="Principal">
      ${item('#/', 'inicio', 'Inicio', r.vista === 'inicio')}
      ${item('#/valoracion', 'valoracion', 'Valoración', r.vista === 'valoracion', nVal ? `<span class="insignia">${nVal}</span>` : '')}
      ${item('#/favoritas', 'estrella', 'Favoritas', r.vista === 'favoritas')}
    </nav>
    <nav class="grupo-nav" aria-label="Atención">
      <p class="etq-nav">Atención</p>
      ${item('#/plan', 'plan', 'Plan de atención', r.vista === 'plan')}
      ${item('#/seguimiento', 'historial', 'Seguimiento', r.vista === 'seguimiento')}
      ${item('#/informe', 'documento', 'Informes', r.vista === 'informe')}
    </nav>
    <nav class="grupo-nav" aria-label="Valoraciones guiadas">
      <p class="etq-nav">Valoraciones</p>
      ${RUTAS.map((x) => item(`#/r/${x.id}`, x.icono, x.nombre.replace('Valoración geriátrica ', 'VGI '), rutaAct === x.id)).join('')}
    </nav>
    <nav class="grupo-nav" aria-label="Dominios">
      <p class="etq-nav">Dominios</p>
      ${DOMINIOS.map((d) => {
        const n = cuentaDominio(d.id);
        return item(`#/d/${d.id}`, d.id, d.nombre, domAct === d.id, `<span class="cuenta">${n || '·'}</span>`, n ? '' : ' vacio');
      }).join('')}
    </nav>
    <div class="pie-lateral">
      ${ARCOS}
      <p>${escalas.length} instrumentos · versión ${VERSION}</p>
      ${senalGuardado('lateral')}
      <div class="botones">
        <button class="btn-lateral" type="button" data-tema>${icono(temaOscuro() ? 'sol' : 'luna')}<span>${temaOscuro() ? 'Claro' : 'Oscuro'}</span></button>
        <a class="btn-lateral" href="#/acerca">${icono('info')}<span>Acerca de</span></a>
      </div>
    </div>`;

  const esEscala = ['escala', 'resultado'].includes(r.vista);
  let atras = '#/';
  let tituloBarra = '';
  if (r.vista === 'dominio') tituloBarra = dominioDe(r.id).nombre;
  if (r.vista === 'ruta') tituloBarra = rutaDe(r.id).nombre;
  if (esEscala) {
    const ctx = contexto(r);
    atras = r.vista === 'resultado' ? ctx.url : r.ruta ? `#/r/${r.ruta.id}` : `#/d/${porId[r.id].dominio}`;
    const m = ctx.e.momentos ? ` · ${momentoDe(ctx.momento).nombre}` : '';
    tituloBarra = `${porId[r.id].corto}${r.vista === 'resultado' ? ' · Resultado' : m}`;
  }
  if (r.vista === 'valoracion') tituloBarra = 'Valoración';
  if (r.vista === 'medicacion') { tituloBarra = 'Medicamentos'; atras = '#/d/polifarmacia'; }
  if (r.vista === 'infusiones') { tituloBarra = 'Infusiones'; atras = '#/d/calculadoras'; }
  if (r.vista === 'unidades') { tituloBarra = r.pestana === 'peso' ? 'Libras y kilos' : 'Conversión de unidades'; atras = '#/d/calculadoras'; }
  if (r.vista === 'cronometro') { tituloBarra = 'Cronómetro'; atras = '#/d/calculadoras'; }
  if (r.vista === 'vpo') { tituloBarra = 'VPO'; atras = '#/r/preqx'; }
  if (r.vista === 'icope') tituloBarra = 'ICOPE';
  if (r.vista === 'favoritas') tituloBarra = 'Favoritas';
  if (r.vista === 'acerca') tituloBarra = 'Acerca de';
  if (r.vista === 'plan') tituloBarra = 'Plan de atención';
  if (r.vista === 'seguimiento') { tituloBarra = 'Seguimiento'; atras = '#/plan'; }
  if (r.vista === 'informe') tituloBarra = 'Informes';
  if (r.vista === 'catalogo') tituloBarra = 'Futuras herramientas';

  $('#barra').innerHTML = r.vista === 'inicio'
    ? `<a class="marca-movil" href="#/">
         <img class="logo-claro" src="assets/img/huella-verde.png" alt="" width="22" height="28">
         <img class="logo-oscuro" src="assets/img/huella-crema.png" alt="" width="22" height="28">
         <span>Huella</span>
       </a>
       <div class="acciones-barra">
         ${almacen.estadoGuardado().estado === 'guardado' ? '' : senalGuardado('barra')}
         <button class="btn-icono" type="button" data-tema aria-label="Cambiar a tema ${temaOscuro() ? 'claro' : 'oscuro'}">${icono(temaOscuro() ? 'sol' : 'luna')}</button>
         <a class="btn-icono" href="#/acerca" aria-label="Acerca de Huella">${icono('info')}</a>
       </div>`
    : `<a class="btn-icono" href="${atras}" aria-label="Regresar">${icono('atras')}</a>
       <span class="barra-titulo">${esc(tituloBarra)}</span>
       ${almacen.estadoGuardado().estado === 'guardado' ? '' : senalGuardado('barra')}
       ${esEscala ? botonEstrella(r.id) : ['medicacion', 'infusiones', 'unidades', 'vpo', 'cronometro'].includes(r.vista) ? botonEstrella(r.vista === 'unidades' && ['glucemia', 'peso'].includes(r.pestana) ? r.pestana : r.vista) : ''}`;

  const tab = (href, ico, texto, activo, extra = '') =>
    `<a href="${href}"${activo ? ' class="activo" aria-current="page"' : ''}>${icono(ico)}<span>${texto}</span>${extra}</a>`;
  $('#pestanas').innerHTML = `
    ${tab('#/', 'inicio', 'Inicio', ['inicio', 'dominio', 'escala', 'resultado', 'acerca', 'ruta', 'medicacion', 'infusiones', 'unidades', 'cronometro', 'vpo', 'icope', 'favoritas', 'catalogo', 'pendientes'].includes(r.vista))}
    ${tab('#/valoracion', 'valoracion', 'Valoración', r.vista === 'valoracion', nVal ? `<span class="insignia">${nVal}</span>` : '')}
    ${tab('#/plan', 'plan', 'Plan', ['plan', 'seguimiento'].includes(r.vista))}
    ${tab('#/informe', 'documento', 'Informes', r.vista === 'informe')}`;
}

// Señal del estado del guardado: discreta si todo quedó guardado; visible si solo dura la sesión o si falló.
function senalGuardado(lugar) {
  const est = almacen.estadoGuardado();
  const corto = { guardado: 'Guardado', sesion: 'Solo esta sesión', error: 'No guardado' }[est.estado];
  const titulo = est.estado === 'guardado' ? est.texto : `${est.texto}. ${est.mensaje}`;
  const ico = est.estado === 'guardado' ? 'check' : 'alerta';
  if (lugar === 'barra') return `<a class="senal-guardado est-g-${est.estado}" href="#/seguimiento" title="${esc(titulo)}" aria-label="${esc(titulo)}">${icono(ico)}<span>${corto}</span></a>`;
  return `<p class="senal-guardado est-g-${est.estado}" title="${esc(titulo)}">${icono(ico)}<span>${esc(est.texto)}</span></p>`;
}

/* ---------- Eventos globales ---------- */

document.addEventListener('click', (ev) => {
  const fav = ev.target.closest('[data-fav]');
  if (fav) {
    const id = fav.dataset.fav;
    const ahora = almacen.alternarFavorita(id);
    document.querySelectorAll(`[data-fav="${id}"]`).forEach((b) => {
      b.setAttribute('aria-pressed', String(ahora));
      b.setAttribute('aria-label', `${ahora ? 'Quitar de' : 'Agregar a'} favoritas: ${nombreCorto(id)}`);
    });
    avisoGuardado(ahora ? 'Agregada a favoritas' : 'Quitada de favoritas');
    return;
  }
  if (ev.target.closest('[data-tema]')) {
    almacen.guardarTema(temaOscuro() ? 'claro' : 'oscuro');
    aplicarTema();
    renderNavegacion(ruta());
  }
});

/* ---------- Tema ---------- */

function temaOscuro() {
  const t = almacen.tema();
  return t === 'oscuro' || (t === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
}

function aplicarTema() {
  const t = almacen.tema();
  const raiz = document.documentElement;
  if (t === 'claro') raiz.dataset.theme = 'light';
  else if (t === 'oscuro') raiz.dataset.theme = 'dark';
  else delete raiz.dataset.theme;
  $('meta[name="theme-color"]').setAttribute('content', temaOscuro() ? '#0f1714' : '#f7f9f7');
}

/* ---------- Arranque ---------- */

almacen.alCambiarGuardado((est) => {
  renderNavegacion(ruta());
  if (est.estado === 'error') {
    const e = almacen.estadoGuardado();
    aviso(e.pendientes.length ? `${e.texto}. ${e.mensaje}` : e.mensaje);
  }
});

aplicarTema();
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
  aplicarTema();
  renderNavegacion(ruta());
});
window.addEventListener('hashchange', render);
render();

if ('serviceWorker' in navigator && window.isSecureContext) {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}
