// Versión 2.18.0: cronómetro (pantalla propia y junto a los campos de tiempo) y libras ↔ kilos.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { porId, calc, guardado, EJEMPLOS } from './ayuda.mjs';
import {
  crearCronometro, crearCuentaRegresiva, formatoReloj, formatoRegresiva, segundosParaCampo, PRESETS_REGRESIVA,
} from '../js/cronometro.js';
import { campoCronometrable, PESTANAS_CRONO } from '../js/vistas/cronometro.js';
import { KG_POR_LB, lbAKg, kgALbOz, pesoKg, unidadesPeso } from '../escalas/_comun.js';
import { HERRAMIENTAS } from '../js/herramientas.js';
import { RUTAS } from '../js/rutas.js';
import { PESTANAS_UNIDADES } from '../js/vistas/unidades.js';
import { resultadosBusqueda } from '../js/vistas/inicio.js';

const relojFalso = () => {
  let t = 0;
  const ahora = () => t;
  ahora.avanzar = (ms) => { t += ms; };
  return ahora;
};

test('Cronómetro: mide con marcas de tiempo, pausa, continúa y guarda vueltas', () => {
  const ahora = relojFalso();
  const c = crearCronometro(ahora);
  assert.equal(c.transcurrido(), 0);
  c.iniciar(); ahora.avanzar(12_340);
  assert.equal(c.transcurrido(), 12_340);
  const v1 = c.vuelta();
  assert.deepEqual(v1, { numero: 1, total: 12_340, parcial: 12_340 });
  ahora.avanzar(10_000);
  const v2 = c.vuelta();
  assert.equal(v2.parcial, 10_000);
  assert.equal(v2.total, 22_340);
  c.pausar(); ahora.avanzar(60_000);
  assert.equal(c.transcurrido(), 22_340, 'en pausa no avanza');
  c.iniciar(); ahora.avanzar(660);
  assert.equal(c.transcurrido(), 23_000);
  c.reiniciar();
  assert.equal(c.transcurrido(), 0);
  assert.equal(c.vueltas.length, 0);
  assert.equal(c.corriendo, false);
});

test('Cuenta regresiva: restante, término y cambio de duración', () => {
  const ahora = relojFalso();
  const r = crearCuentaRegresiva(360_000, ahora);
  r.iniciar(); ahora.avanzar(59_001);
  assert.equal(formatoRegresiva(r.restante()), '05:01');
  ahora.avanzar(300_999);
  assert.equal(r.restante(), 0);
  assert.equal(r.terminada(), true);
  assert.equal(formatoRegresiva(r.restante()), '00:00');
  r.reiniciar(30_000);
  assert.equal(r.duracion, 30_000);
  assert.equal(r.terminada(), false);
  assert.deepEqual(PRESETS_REGRESIVA.map((p) => p.ms), [30_000, 60_000, 120_000, 360_000]);
});

test('Formatos: reloj hacia abajo, regresiva hacia arriba y segundos para el campo', () => {
  assert.equal(formatoReloj(0), '00:00.0');
  assert.equal(formatoReloj(12_349), '00:12.3');
  assert.equal(formatoReloj(61_999), '01:01.9');
  assert.equal(formatoReloj(3_723_400), '1:02:03.4');
  assert.equal(formatoReloj(90_000, { decimas: false }), '01:30');
  assert.equal(formatoRegresiva(59_001), '01:00');
  assert.equal(segundosParaCampo(12_345, 1), '12.3');
  assert.equal(segundosParaCampo(12_355, 2), '12.36');
  assert.equal(segundosParaCampo(9_960, 0), '10');
});

test('Cronómetro junto al campo: solo en campos de segundos de las pruebas', () => {
  const campo = (id, cid) => porId[id].campos.find((c) => c.id === cid);
  assert.equal(campoCronometrable(campo('tug', 'tiempo')), true);
  assert.equal(campoCronometrable(campo('velocidad', 'tiempo')), true);
  assert.equal(campoCronometrable(campo('monopodal', 'tiempo')), true);
  assert.equal(campoCronometrable(campo('silla5', 'tiempo')), true);
  assert.ok(porId.sppb.campos.some(campoCronometrable));
  assert.equal(campoCronometrable(campo('caminata400', 'segundos')), false, 'los segundos de mm:ss no llevan cronómetro');
  assert.equal(campoCronometrable(campo('cockcroft', 'peso')), false);
  // El botón «Usar este tiempo» escribe en el campo con sus decimales: el motor lo lee como cualquier número
  const r = calc('tug', { ...EJEMPLOS.tug(), tiempo: segundosParaCampo(14_260, porId.tug.campos.find((c) => c.id === 'tiempo').decimales) });
  assert.equal(r.completo, true);
});

test('Libras y kilos: equivalencia exacta, redondeo de báscula y libras con onzas', () => {
  assert.equal(KG_POR_LB, 0.45359237);
  assert.equal(lbAKg(150), 68);
  assert.equal(lbAKg(154.3), 70);
  assert.deepEqual(kgALbOz(68), { lb: 149, oz: 15 });
  assert.deepEqual(kgALbOz(70), { lb: 154, oz: 5 });
  const u = unidadesPeso(20, 300);
  assert.deepEqual(u.map((x) => [x.id, x.min, x.max]), [['kg', 20, 300], ['lb', 44, 662]]);
  assert.equal(pesoKg({ peso: '150', peso_u: 'lb' }, 'peso'), 68);
  assert.equal(pesoKg({ peso: '68.5' }, 'peso'), 68.5);
  assert.equal(pesoKg({ peso: '' }, 'peso'), null);
});

test('Campos de peso en libras: Cockcroft-Gault da lo mismo con 150 lb que con 68 kg', () => {
  const base = { ...EJEMPLOS.cockcroft() };
  const kg = calc('cockcroft', { ...base, peso: 68 });
  const lb = calc('cockcroft', { ...base, peso: 150, peso_u: 'lb' });
  assert.equal(lb.completo, true);
  assert.equal(Math.round(lb.valor), Math.round(kg.valor));
  const fuera = calc('cockcroft', { ...base, peso: 700, peso_u: 'lb' });
  assert.equal(fuera.completo, false);
  assert.match(fuera.errores.peso, /44 a 662 lb/);
  for (const [id, campo] of [['ckdepi', 'peso'], ['frail', 'peso_actual'], ['frail', 'peso_previo'], ['fried', 'peso_kg'], ['caminata6', 'peso']]) {
    assert.deepEqual(porId[id].campos.find((c) => c.id === campo).unidades.map((x) => x.id), ['kg', 'lb'], `${id}.${campo}`);
  }
});

test('FRAIL compara pesos aunque uno esté en libras', () => {
  const r = calc('frail', { ...EJEMPLOS.frail(), peso_actual: 132, peso_actual_u: 'lb', peso_previo: 66 });
  assert.equal(r.completo, true);
  assert.ok(r.lineas.some((l) => /Pérdida de peso en un año: 9\.2 % \(66 → 59\.9 kg\)/.test(l)), r.lineas.join(' | '));
});

test('BODE toma el IMC de una caminata con el peso en libras', () => {
  const c = guardado('caminata6', { ...EJEMPLOS.caminata6(), talla: 160, peso: 141, peso_u: 'lb', distancia: 320 });
  const imc = porId.bode.vinculos.find((x) => x.id === 'imc');
  assert.equal(imc.disponible(c), true);
  assert.deepEqual(imc.aplicar(c), { imc: '25' });
  assert.match(imc.describir(c), /64 kg = 141 lb/);
});

test('Herramientas, rutas, búsqueda y funcionamiento sin conexión', () => {
  for (const id of ['cronometro', 'peso']) {
    const h = HERRAMIENTAS.find((x) => x.id === id);
    assert.ok(h, id);
    assert.ok(RUTAS.find((r) => r.id === 'calculadoras').herramientas.some((x) => x.id === id), id);
  }
  assert.ok(RUTAS.find((r) => r.id === 'fragilidad').herramientas.some((x) => x.id === 'cronometro'));
  assert.ok(PESTANAS_UNIDADES.includes('peso'));
  assert.deepEqual(PESTANAS_CRONO, ['cronometro', 'regresiva']);
  assert.match(resultadosBusqueda('libras'), /Libras y kilos/);
  assert.match(resultadosBusqueda('cronómetro'), /Cronómetro/);
  const sw = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  assert.match(sw, /\.\/js\/cronometro\.js/);
  assert.match(sw, /\.\/js\/vistas\/cronometro\.js/);
});
