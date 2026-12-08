// Pantalla «Cronómetro» (cronómetro con vueltas y cuenta regresiva) y el cronómetro que aparece
// junto a los campos de tiempo de las pruebas (TUG, marcha, SPPB, levantadas, apoyo en un pie).
import { $, $$, esc, icono } from '../ui.js';
import { porId } from '../datos.js';
import {
  crearCronometro, crearCuentaRegresiva, formatoReloj, formatoRegresiva, segundosParaCampo, PRESETS_REGRESIVA,
} from '../cronometro.js';

export const PESTANAS_CRONO = ['cronometro', 'regresiva'];

/* ---------- Sonido, vibración y pantalla encendida ---------- */

let audio = null;
function prepararSonido() {
  // iOS solo permite sonido si el contexto se crea o reanuda con un toque del usuario.
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    // En el iPhone, «playback» permite que el aviso suene aunque esté el interruptor de silencio (Safari 17 o posterior).
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { /* no disponible */ }
    audio = audio || new AC();
    if (audio.state === 'suspended') audio.resume();
  } catch { audio = null; }
}
function pitido({ veces = 1, frecuencia = 880, duracion = 0.18 } = {}) {
  try {
    if (!audio) return;
    for (let i = 0; i < veces; i += 1) {
      const t0 = audio.currentTime + i * (duracion + 0.12);
      const osc = audio.createOscillator();
      const vol = audio.createGain();
      osc.frequency.value = frecuencia;
      vol.gain.setValueAtTime(0.0001, t0);
      vol.gain.exponentialRampToValueAtTime(0.35, t0 + 0.02);
      vol.gain.exponentialRampToValueAtTime(0.0001, t0 + duracion);
      osc.connect(vol).connect(audio.destination);
      osc.start(t0);
      osc.stop(t0 + duracion + 0.02);
    }
  } catch { /* sin sonido */ }
}
const vibrar = (patron) => { try { navigator.vibrate?.(patron); } catch { /* no disponible */ } };

// La pantalla se mantiene encendida mientras algún cronómetro corre (si el navegador lo permite).
const activos = new Set();
let bloqueo = null;
async function pedirPantalla() {
  try { if (!bloqueo && navigator.wakeLock && document.visibilityState === 'visible') bloqueo = await navigator.wakeLock.request('screen'); bloqueo?.addEventListener?.('release', () => { bloqueo = null; }); } catch { bloqueo = null; }
}
function marcarActivo(clave, activo) {
  if (activo) activos.add(clave); else activos.delete(clave);
  if (activos.size) pedirPantalla();
  else { try { bloqueo?.release(); } catch { /* ya liberado */ } bloqueo = null; }
}
if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && activos.size) pedirPantalla(); });
}

/* ---------- Estado de la pantalla (sigue corriendo si sales de ella) ---------- */

const crono = crearCronometro();
let regresiva = crearCuentaRegresiva(PRESETS_REGRESIVA[3].ms);
let presetActual = PRESETS_REGRESIVA[3].id;
let avisoMinuto = true;
let minutosAvisados = 0;
let finAvisado = false;
let tic = null;

function revisarRegresiva() {
  if (!regresiva.corriendo) return;
  const total = regresiva.duracion;
  const pasados = Math.floor(regresiva.transcurrido() / 60_000);
  if (regresiva.terminada()) {
    regresiva.pausar();
    if (!finAvisado) {
      finAvisado = true;
      pitido({ veces: 3, frecuencia: 988, duracion: 0.25 });
      vibrar([400, 150, 400, 150, 400]);
      const est = $('#reg-estado');
      if (est) est.textContent = 'Tiempo terminado.';
    }
    marcarActivo('regresiva', false);
    return;
  }
  if (avisoMinuto && pasados > minutosAvisados && pasados * 60_000 < total) {
    minutosAvisados = pasados;
    pitido({ veces: 1, frecuencia: 660 });
    vibrar(200);
    const quedan = Math.round((total - pasados * 60_000) / 60_000);
    const est = $('#reg-estado');
    if (est) est.textContent = `Pasó ${pasados} min; ${quedan === 1 ? 'queda 1 minuto' : `quedan ${quedan} minutos`}.`;
  }
}

function pintar() {
  const d = $('#crono-display');
  if (d) d.textContent = formatoReloj(crono.transcurrido());
  const r = $('#reg-display');
  if (r) {
    r.textContent = formatoRegresiva(regresiva.restante());
    r.classList.toggle('terminado', regresiva.terminada());
  }
}

function asegurarTic() {
  if (tic) return;
  tic = setInterval(() => {
    revisarRegresiva();
    pintar();
    if (!crono.corriendo && !regresiva.corriendo) { clearInterval(tic); tic = null; pintar(); }
  }, 100);
}

/* ---------- Render ---------- */

const PRUEBAS = [
  ['tug', 'Levantarse y andar cronometrado (TUG)'],
  ['velocidad', 'Velocidad de marcha'],
  ['sppb', 'SPPB (equilibrio, marcha y levantadas)'],
  ['silla5', 'Cinco levantadas de la silla'],
  ['monopodal', 'Apoyo en un pie'],
  ['silla30', 'Levantarse de la silla en 30 segundos'],
  ['caminata6', 'Caminata de 6 minutos'],
  ['caminata400', 'Caminata de 400 m'],
].filter(([id]) => porId[id]);

function panelCronometro() {
  return `
    <section class="tarjeta reloj-tarjeta" aria-labelledby="t-crono">
      <h2 class="titulo-tarjeta" id="t-crono">Cronómetro</h2>
      <p class="reloj" id="crono-display" role="timer" aria-label="Tiempo transcurrido">${formatoReloj(crono.transcurrido())}</p>
      <div class="acciones-crono">
        <button class="btn btn-primario" type="button" id="crono-principal">${icono(crono.corriendo ? 'pausa' : 'iniciar')} <span>${crono.corriendo ? 'Pausar' : crono.transcurrido() ? 'Continuar' : 'Iniciar'}</span></button>
        <button class="btn" type="button" id="crono-vuelta"${crono.corriendo ? '' : ' disabled'}>${icono('bandera')} Vuelta</button>
        <button class="btn" type="button" id="crono-reiniciar"${!crono.corriendo && crono.transcurrido() ? '' : ' disabled'}>${icono('reiniciar')} Reiniciar</button>
      </div>
      <p class="discreto">«Vuelta» guarda el tiempo sin detener el cronómetro, por ejemplo para cada intento de la marcha.</p>
      <ol class="vueltas" id="crono-vueltas" aria-live="polite">${listaVueltas()}</ol>
    </section>`;
}

function listaVueltas() {
  return crono.vueltas.slice().reverse().map((v) => `
    <li><span class="vuelta-num">Vuelta ${v.numero}</span><span class="vuelta-total">${formatoReloj(v.total)}</span><span class="vuelta-parcial">+${formatoReloj(v.parcial)}</span></li>`).join('');
}

function panelRegresiva() {
  const minutos = Math.floor(regresiva.duracion / 60_000);
  const segundos = Math.round((regresiva.duracion % 60_000) / 1000);
  const terminado = regresiva.terminada();
  const empezado = regresiva.transcurrido() > 0;
  return `
    <section class="tarjeta reloj-tarjeta" aria-labelledby="t-reg">
      <h2 class="titulo-tarjeta" id="t-reg">Cuenta regresiva</h2>
      <div class="presets" role="group" aria-label="Duración">
        ${PRESETS_REGRESIVA.map((p) => `<button class="btn btn-chico" type="button" data-preset="${p.id}" aria-pressed="${p.id === presetActual}" title="${esc(p.nota)}">${esc(p.texto)}</button>`).join('')}
      </div>
      <div class="campos campos-conv campos-regresiva">
        <label class="campo"><span>Minutos</span><input id="reg-min" type="text" inputmode="numeric" autocomplete="off" value="${minutos}"></label>
        <label class="campo"><span>Segundos</span><input id="reg-seg" type="text" inputmode="numeric" autocomplete="off" value="${segundos}"></label>
      </div>
      <p class="reloj${terminado ? ' terminado' : ''}" id="reg-display" role="timer" aria-label="Tiempo restante">${formatoRegresiva(regresiva.restante())}</p>
      <div class="acciones-crono">
        <button class="btn btn-primario" type="button" id="reg-principal"${terminado ? ' disabled' : ''}>${icono(regresiva.corriendo ? 'pausa' : 'iniciar')} <span>${regresiva.corriendo ? 'Pausar' : empezado ? 'Continuar' : 'Iniciar'}</span></button>
        <button class="btn" type="button" id="reg-reiniciar"${!regresiva.corriendo && empezado ? '' : ' disabled'}>${icono('reiniciar')} Reiniciar</button>
      </div>
      <label class="casilla-crono"><input type="checkbox" id="reg-minuto"${avisoMinuto ? ' checked' : ''}> <span>Sonar y vibrar al pasar cada minuto (en la caminata de 6 minutos, para decirle a la persona cuánto le falta)</span></label>
      <p class="estado-crono" id="reg-estado" role="status">${terminado ? 'Tiempo terminado.' : ''}</p>
      <p class="discreto">Al terminar suena tres veces y, en Android, vibra. En el iPhone no hay vibración desde el navegador; sube el volumen para oír el aviso.</p>
    </section>`;
}

export function renderCronometro({ pestana }) {
  return `
    <section class="vista cronometro">
      <a class="migas" href="#/d/calculadoras">${icono('atras')} Calculadoras</a>
      <header class="cabecera">
        <p class="ceja">Calculadoras · Herramienta</p>
        <h1>Cronómetro</h1>
        <p class="entradilla">Cronómetro con vueltas y cuenta regresiva para las pruebas de desempeño físico. Mientras corre, la pantalla se mantiene encendida si el navegador lo permite, y sigue contando aunque cambies de pantalla.</p>
      </header>
      <nav class="pestanas-med" aria-label="Modo del cronómetro">
        <a href="#/cronometro/cronometro"${pestana === 'cronometro' ? ' aria-current="page" class="activo"' : ''}>Cronómetro</a>
        <a href="#/cronometro/regresiva"${pestana === 'regresiva' ? ' aria-current="page" class="activo"' : ''}>Cuenta regresiva</a>
      </nav>
      <div id="panel-crono">${pestana === 'regresiva' ? panelRegresiva() : panelCronometro()}</div>
      <section class="tarjeta" aria-labelledby="t-pruebas">
        <h2 class="titulo-tarjeta" id="t-pruebas">Pruebas que se cronometran</h2>
        <p class="discreto">En el TUG, la velocidad de marcha, el SPPB, las cinco levantadas y el apoyo en un pie, el botón «Cronómetro» junto al campo de tiempo mide y escribe el resultado sin salir de la prueba. Para las caminatas y los 30 segundos de la silla usa esta pantalla.</p>
        <ul class="lista-pruebas">${PRUEBAS.map(([id, nombre]) => `<li><a href="#/e/${id}">${esc(nombre)}</a></li>`).join('')}</ul>
      </section>
    </section>`;
}

export function montarCronometro({ pestana }) {
  const repintarPanel = () => { $('#panel-crono').innerHTML = pestana === 'regresiva' ? panelRegresiva() : panelCronometro(); enlazar(); };
  function enlazar() {
    if (pestana === 'regresiva') {
      $('#reg-principal')?.addEventListener('click', () => {
        prepararSonido();
        if (regresiva.corriendo) { regresiva.pausar(); marcarActivo('regresiva', false); } else { regresiva.iniciar(); finAvisado = false; marcarActivo('regresiva', true); asegurarTic(); }
        repintarPanel();
      });
      $('#reg-reiniciar')?.addEventListener('click', () => { regresiva.reiniciar(); minutosAvisados = 0; finAvisado = false; repintarPanel(); });
      $$('[data-preset]').forEach((b) => b.addEventListener('click', () => {
        const p = PRESETS_REGRESIVA.find((x) => x.id === b.dataset.preset);
        regresiva.pausar(); marcarActivo('regresiva', false);
        regresiva.reiniciar(p.ms); presetActual = p.id; minutosAvisados = 0; finAvisado = false;
        repintarPanel();
      }));
      const personalizar = () => {
        const m = Number(String($('#reg-min').value).trim() || 0);
        const s = Number(String($('#reg-seg').value).trim() || 0);
        if (!Number.isInteger(m) || !Number.isInteger(s) || m < 0 || s < 0 || s > 59 || m > 180) return;
        const ms = (m * 60 + s) * 1000;
        if (ms <= 0 || regresiva.corriendo) return;
        regresiva.reiniciar(ms); presetActual = PRESETS_REGRESIVA.find((x) => x.ms === ms)?.id || null; minutosAvisados = 0; finAvisado = false;
        $$('[data-preset]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.preset === presetActual)));
        $('#reg-reiniciar').disabled = true;
        $('#reg-principal').disabled = false;
        $('#reg-principal span').textContent = 'Iniciar';
        $('#reg-estado').textContent = '';
        pintar();
      };
      $('#reg-min')?.addEventListener('input', personalizar);
      $('#reg-seg')?.addEventListener('input', personalizar);
      $('#reg-minuto')?.addEventListener('change', (ev) => { avisoMinuto = ev.target.checked; });
    } else {
      $('#crono-principal')?.addEventListener('click', () => {
        prepararSonido();
        if (crono.corriendo) { crono.pausar(); marcarActivo('crono', false); } else { crono.iniciar(); marcarActivo('crono', true); asegurarTic(); }
        repintarPanel();
      });
      $('#crono-vuelta')?.addEventListener('click', () => { crono.vuelta(); $('#crono-vueltas').innerHTML = listaVueltas(); });
      $('#crono-reiniciar')?.addEventListener('click', () => { crono.reiniciar(); repintarPanel(); });
    }
  }
  enlazar();
  pintar();
  if (crono.corriendo || regresiva.corriendo) asegurarTic();
}

/* ---------- Cronómetro junto a un campo de tiempo ---------- */

export const campoCronometrable = (c) => c.tipo === 'numero' && c.unidad === 's' && !c.unidades && c.cronometro !== false;

export function botonCronometroCampo(c) {
  return `<button class="btn btn-chico btn-crono" type="button" data-crono="${esc(c.id)}" aria-expanded="false" aria-controls="cr-${esc(c.id)}">${icono('cronometro')} <span>Cronómetro</span></button>`;
}

export function panelCronometroCampo(c) {
  return `
    <div class="crono-campo" id="cr-${esc(c.id)}" hidden>
      <p class="reloj reloj-chico" data-crono-display role="timer" aria-label="Tiempo">0.0 s</p>
      <div class="acciones-crono">
        <button class="btn btn-primario btn-chico" type="button" data-crono-accion="principal">${icono('iniciar')} <span>Iniciar</span></button>
        <button class="btn btn-chico" type="button" data-crono-accion="reiniciar" disabled>${icono('reiniciar')} Reiniciar</button>
        <button class="btn btn-chico" type="button" data-crono-accion="usar" disabled>${icono('check')} <span>Usar este tiempo</span></button>
      </div>
    </div>`;
}

// Enlaza los botones de cronómetro de un formulario; al «Usar», escribe el tiempo y avisa al formulario.
export function montarCronometrosCampo(form, campos) {
  const porCampo = new Map();
  form.addEventListener('click', (ev) => {
    const abrir = ev.target.closest('[data-crono]');
    if (abrir) {
      const panel = form.querySelector(`#cr-${CSS.escape(abrir.dataset.crono)}`);
      const abierto = !panel.hidden;
      panel.hidden = abierto;
      abrir.setAttribute('aria-expanded', String(!abierto));
      return;
    }
    const boton = ev.target.closest('[data-crono-accion]');
    if (!boton) return;
    const panel = boton.closest('.crono-campo');
    const id = panel.id.slice(3);
    const c = campos.find((x) => x.id === id);
    const dec = c?.entero ? 0 : c?.decimales ?? 1;
    let est = porCampo.get(id);
    if (!est) { est = { crono: crearCronometro(), tic: null }; porCampo.set(id, est); }
    const display = panel.querySelector('[data-crono-display]');
    const principal = panel.querySelector('[data-crono-accion="principal"]');
    const reiniciar = panel.querySelector('[data-crono-accion="reiniciar"]');
    const usar = panel.querySelector('[data-crono-accion="usar"]');
    const pintarCampo = () => { display.textContent = `${segundosParaCampo(est.crono.transcurrido(), Math.min(dec, 1))} s`; };
    const detenerTic = () => { clearInterval(est.tic); est.tic = null; };
    const accion = boton.dataset.cronoAccion;
    if (accion === 'principal') {
      if (est.crono.corriendo) {
        est.crono.pausar(); detenerTic(); marcarActivo(`campo-${id}`, false);
        display.textContent = `${segundosParaCampo(est.crono.transcurrido(), dec)} s`;
        principal.innerHTML = `${icono('iniciar')} <span>Continuar</span>`;
      } else {
        est.crono.iniciar(); marcarActivo(`campo-${id}`, true);
        est.tic = setInterval(() => { if (!document.contains(display)) { est.crono.pausar(); detenerTic(); marcarActivo(`campo-${id}`, false); return; } pintarCampo(); }, 50);
        principal.innerHTML = `${icono('pausa')} <span>Detener</span>`;
      }
      const t = est.crono.transcurrido();
      reiniciar.disabled = est.crono.corriendo || !t;
      usar.disabled = est.crono.corriendo || !t;
      if (!est.crono.corriendo) usar.querySelector('span').textContent = `Usar ${segundosParaCampo(t, dec)} s`;
    } else if (accion === 'reiniciar') {
      est.crono.reiniciar(); pintarCampo();
      principal.innerHTML = `${icono('iniciar')} <span>Iniciar</span>`;
      reiniciar.disabled = true; usar.disabled = true;
      usar.querySelector('span').textContent = 'Usar este tiempo';
    } else if (accion === 'usar') {
      const input = form.querySelector(`#n-${CSS.escape(id)}`);
      input.value = segundosParaCampo(est.crono.transcurrido(), dec);
      input.dispatchEvent(new Event('input', { bubbles: true }));
      panel.hidden = true;
      form.querySelector(`[data-crono="${CSS.escape(id)}"]`)?.setAttribute('aria-expanded', 'false');
      est.crono.reiniciar();
      pintarCampo();
      principal.innerHTML = `${icono('iniciar')} <span>Iniciar</span>`;
      reiniciar.disabled = true; usar.disabled = true;
      usar.querySelector('span').textContent = 'Usar este tiempo';
      input.focus({ preventScroll: true });
    }
  });
}
