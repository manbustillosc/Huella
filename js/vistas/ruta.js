// Ruta clínica guiada: núcleo, complementarias y próximamente, con su estado, finalidad y progreso.
import { almacen } from '../almacen.js';
import { rutaDe } from '../datos.js';
import { momentoDe } from '../motor.js';
import { valorGuardado } from '../nota.js';
import { etiquetaAplicacion } from '../comparacion.js';
import { $, $$, esc, icono, plural, aviso, avisoGuardado, estadoHerramienta, copiar } from '../ui.js';
import { herramientaDe } from '../herramientas.js';
import { progresoRuta, siguientePendiente, urlPaso, tiempoRuta, momentoDeRuta, frasesRuta } from './rutas-estado.js';

const ESTADOS = {
  completo: ['completo', 'Completo'],
  omitido: ['omitido', 'Omitido'],
  pendiente: ['pendiente', 'Pendiente'],
  alternativa: ['omitido', 'No necesaria'],
};

function filaPaso(ruta, p, n) {
  const num = p.complementario ? '+' : n;
  const [ico, etq] = ESTADOS[p.estado];
  const m = p.momento ? ` · ${momentoDe(p.momento).nombre}` : '';
  const resultado = p.resultado ? `${valorGuardado(p.resultado)}${p.resultado.fecha ? ` · ${etiquetaAplicacion({ ...p.resultado, momento: undefined }).replace(/^del /, '')}` : ''}` : '';
  return `
    <li class="paso ${p.estado}${p.complementario ? ' complementario' : ''}">
      <a class="paso-enlace" href="${urlPaso(ruta, p, p.estado === 'completo')}">
        <span class="paso-num" aria-hidden="true">${num}</span>
        <span class="paso-texto">
          <span class="paso-nombre">${esc(p.escala.corto)}${esc(m)}</span>
          ${p.nota ? `<span class="paso-nota">${esc(p.nota)}</span>` : ''}
          ${resultado ? `<span class="paso-desc">${esc(resultado)}</span>` : ''}
        </span>
        <span class="estado estado-${p.estado}">${icono(ico)} ${etq}</span>
      </a>
      ${p.estado === 'omitido' ? `<button class="btn-icono" type="button" data-retomar="${esc(p.clave)}" aria-label="Retomar ${esc(p.escala.corto)}">${icono('reiniciar')}</button>` : ''}
    </li>`;
}

function listaPasos(ruta, pasos) {
  let n = 0;
  let grupo = null;
  let eleccion = null;
  let letra = 0;
  const partes = [];
  for (const p of pasos) {
    if (p.grupo && p.grupo !== grupo) {
      grupo = p.grupo;
      partes.push(`<li class="grupo-pasos" aria-hidden="true">${esc(grupo)}</li>`);
    }
    // Elección explícita: un encabezado con la indicación y los pasos alternativos numerados 6a, 6b…
    if (p.eleccion && !p.complementario) {
      if (p.eleccion !== eleccion) {
        eleccion = p.eleccion;
        letra = 0;
        n += 1;
        const e = ruta.elecciones?.[p.eleccion];
        partes.push(`<li class="grupo-pasos eleccion-pasos"><strong>${esc(e?.titulo || 'Elige una opción')}</strong>${e?.nota ? `<span>${esc(e.nota)}</span>` : ''}</li>`);
      }
      letra += 1;
      partes.push(filaPaso(ruta, p, `${n}${'abcdefgh'[letra - 1]}`));
      continue;
    }
    eleccion = null;
    n += 1;
    partes.push(filaPaso(ruta, p, n));
  }
  return partes.join('');
}

function selectorMomentoRuta(ruta) {
  if (!ruta.momentos) return '';
  const actual = momentoDeRuta(ruta);
  return `
    <div class="momentos momento-ruta">
      <p class="momentos-etq">¿En qué momento de la hospitalización estás?</p>
      <div class="segmentado ancho" role="radiogroup" aria-label="Momento de la hospitalización">
        ${ruta.momentos.map((id) => `<label><input type="radio" name="momento-ruta" value="${id}"${id === actual ? ' checked' : ''}>${esc(momentoDe(id).nombre)}</label>`).join('')}
      </div>
      <p class="momentos-ayuda">Los pasos sin momento propio se registran en el momento elegido. El basal siempre es el estado previo al episodio.</p>
    </div>`;
}

export function renderRuta({ id }) {
  const ruta = rutaDe(id);
  const p = progresoRuta(ruta);
  const sig = siguientePendiente(ruta);
  const pct = p.total ? (p.completos / p.total) * 100 : 0;
  const tiempo = tiempoRuta(ruta);
  const nucleo = p.pasos.filter((x) => x.estado !== 'plan' && !x.complementario);
  const planes = p.pasos.filter((x) => x.estado === 'plan');
  const terminado = !sig;
  const frases = frasesRuta(ruta);
  return `
    <section class="vista ruta">
      <a class="migas" href="#/">${icono('atras')} Inicio</a>
      <header class="cabecera cabecera-dominio">
        <span class="ico-dominio grande">${icono(ruta.icono)}</span>
        <div>
          <p class="ceja">Ruta guiada</p>
          <h1>${esc(ruta.nombre)}</h1>
          <p class="entradilla">${esc(ruta.descripcion)}</p>
          <p class="ruta-tiempo">${icono('calendario')} ${plural(p.total, 'paso en el núcleo', 'pasos en el núcleo')} · ${esc(tiempo.texto)}${p.complementarios.length ? ` · ${plural(p.complementarios.length, 'complementaria', 'complementarias')}` : ''}</p>
        </div>
      </header>
      ${selectorMomentoRuta(ruta)}
      <div class="progreso-ruta">
        <div class="progreso-cifras">
          <strong>${p.completos} de ${p.total}</strong> completos${p.omitidos ? ` · ${plural(p.omitidos, 'omitido', 'omitidos')}` : ''}${p.complementariosHechos ? ` · ${plural(p.complementariosHechos, 'complementaria hecha', 'complementarias hechas')}` : ''}
        </div>
        <div class="tira-barra grande" role="progressbar" aria-valuemin="0" aria-valuemax="${p.total}" aria-valuenow="${p.completos}" aria-label="Progreso de la ruta"><span style="width:${pct}%"></span></div>
      </div>
      <div class="acciones-ruta">
        ${terminado
          ? `<a class="btn btn-primario" href="#/valoracion">${icono('valoracion')} Ver la nota de la valoración</a>`
          : `<a class="btn btn-primario" href="${urlPaso(ruta, sig)}">${icono('iniciar')} ${p.completos + p.omitidos ? `Continuar con ${esc(sig.escala.corto)}` : 'Comenzar'}</a>`}
        ${p.completos && !terminado ? `<a class="btn" href="#/valoracion">${icono('valoracion')} Ver la nota</a>` : ''}
      </div>
      ${ruta.destacada ? `
        <a class="destacada-ruta" href="${herramientaDe(ruta.destacada.id).href}">
          ${icono('ruta')}
          <span><strong>${esc(ruta.destacada.texto)}</strong><span>${esc(ruta.destacada.nota)}</span></span>
          ${icono('adelante', 'chev')}
        </a>` : ''}
      ${frases.length ? `
        <section class="frases-ruta" aria-labelledby="t-frases">
          <h2 class="sub" id="t-frases">Resultados en pocas palabras</h2>
          <ul>${frases.map((f) => `<li>${esc(f.texto)}</li>`).join('')}</ul>
          <button class="btn btn-chico" type="button" id="copiar-frases">${icono('copiar')} Copiar los resultados</button>
        </section>` : ''}
      <h2 class="seccion">Núcleo</h2>
      <ol class="pasos">${listaPasos(ruta, nucleo)}</ol>
      ${p.complementarios.length ? `
        <h2 class="seccion">Complementarias</h2>
        <p class="discreto">Opcionales: aplícalas según los hallazgos. No cuentan para el progreso.</p>
        <ol class="pasos">${listaPasos(ruta, p.complementarios)}</ol>` : ''}
      ${(ruta.herramientas || []).length ? `
        <h2 class="seccion">Herramientas</h2>
        <ol class="pasos">${ruta.herramientas.map((x) => {
          const h = herramientaDe(x.id);
          const st = estadoHerramienta(h);
          return `
            <li class="paso complementario ${st ? (st.hecho ? 'completo' : 'pendiente') : 'herramienta'}">
              <a class="paso-enlace" href="${h.href}">
                <span class="paso-num" aria-hidden="true">+</span>
                <span class="paso-texto">
                  <span class="paso-nombre">${esc(h.corto)}</span>
                  ${x.nota ? `<span class="paso-nota">${esc(x.nota)}</span>` : ''}
                  ${st?.hecho ? `<span class="paso-desc">${esc(st.texto)}</span>` : ''}
                </span>
                ${st ? `<span class="estado estado-${st.hecho ? 'completo' : 'pendiente'}">${icono(st.hecho ? 'completo' : 'pendiente')} ${st.hecho ? 'En curso' : 'Pendiente'}</span>` : `<span class="estado estado-abrir">${icono('adelante')} Abrir</span>`}
              </a>
            </li>`;
        }).join('')}</ol>` : ''}
      ${planes.length ? `
        <h2 class="seccion">Próximamente</h2>
        <ul class="chips">${planes.map((x) => `<li>${esc(x.plan)}</li>`).join('')}</ul>
        <p class="discreto">Aún no están disponibles en Huella y no se simulan.</p>` : ''}
    </section>`;
}

export function montarRuta({ id }, rerender) {
  $('#copiar-frases')?.addEventListener('click', () => copiar(frasesRuta(rutaDe(id)).map((f) => f.texto).join('\n'), 'Resultados copiados'));
  $$('[data-retomar]').forEach((b) => b.addEventListener('click', () => {
    almacen.alternarOmitida(id, b.dataset.retomar, false);
    avisoGuardado('Instrumento retomado');
    rerender();
  }));
  $$('input[name="momento-ruta"]').forEach((input) => input.addEventListener('change', () => {
    almacen.guardarMomentoRuta(id, input.value);
    avisoGuardado(`Momento: ${momentoDe(input.value).nombre}`);
    rerender();
  }));
}
