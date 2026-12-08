// Cronómetro y cuenta regresiva sin dependencias del DOM (se prueban con un reloj falso).
// El tiempo se mide con marcas de tiempo, no sumando intervalos: sigue siendo exacto aunque
// la pantalla se apague o el navegador frene los temporizadores en segundo plano.

const reloj = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());

export function crearCronometro(ahora = reloj) {
  let inicio = null; // marca cuando está corriendo
  let acumulado = 0; // ms de los tramos anteriores
  let vueltas = [];
  const transcurrido = () => acumulado + (inicio == null ? 0 : ahora() - inicio);
  return {
    get corriendo() { return inicio != null; },
    get vueltas() { return vueltas.slice(); },
    transcurrido,
    iniciar() { if (inicio == null) inicio = ahora(); },
    pausar() { if (inicio != null) { acumulado += ahora() - inicio; inicio = null; } },
    reiniciar() { inicio = null; acumulado = 0; vueltas = []; },
    vuelta() {
      const t = transcurrido();
      const previa = vueltas.length ? vueltas[vueltas.length - 1].total : 0;
      const v = { numero: vueltas.length + 1, total: t, parcial: t - previa };
      vueltas.push(v);
      return v;
    },
  };
}

export function crearCuentaRegresiva(duracionMs, ahora = reloj) {
  const crono = crearCronometro(ahora);
  let duracion = duracionMs;
  return {
    get corriendo() { return crono.corriendo; },
    get duracion() { return duracion; },
    restante: () => Math.max(0, duracion - crono.transcurrido()),
    terminada: () => crono.transcurrido() >= duracion,
    transcurrido: crono.transcurrido,
    iniciar: crono.iniciar,
    pausar: crono.pausar,
    reiniciar(nueva) { crono.reiniciar(); if (Number.isFinite(nueva) && nueva > 0) duracion = nueva; },
  };
}

const dos = (n) => String(n).padStart(2, '0');

// «01:23.4» (minutos:segundos.décimas) o «1:02:03.4» si pasa de una hora. Redondea hacia abajo,
// como un cronómetro de mano, para no mostrar un segundo que todavía no pasó.
export function formatoReloj(ms, { decimas = true } = {}) {
  const t = Math.max(0, ms);
  const totalDecimas = Math.floor(t / 100);
  const d = totalDecimas % 10;
  const totalSeg = Math.floor(totalDecimas / 10);
  const s = totalSeg % 60;
  const totalMin = Math.floor(totalSeg / 60);
  const m = totalMin % 60;
  const h = Math.floor(totalMin / 60);
  const base = h ? `${h}:${dos(m)}:${dos(s)}` : `${dos(m)}:${dos(s)}`;
  return decimas ? `${base}.${d}` : base;
}

// Cuenta regresiva: redondea hacia arriba («00:01» hasta que realmente llega a cero).
export function formatoRegresiva(ms) {
  const totalSeg = Math.ceil(Math.max(0, ms) / 1000);
  return `${dos(Math.floor(totalSeg / 60))}:${dos(totalSeg % 60)}`;
}

// Tiempo para escribir en un campo de segundos: con los decimales del campo (1 por omisión).
export function segundosParaCampo(ms, decimales = 1) {
  const f = 10 ** decimales;
  return (Math.round((Math.max(0, ms) / 1000) * f) / f).toFixed(decimales);
}

export const PRESETS_REGRESIVA = [
  { id: '30s', texto: '30 s', ms: 30_000, nota: 'Levantarse de la silla en 30 segundos' },
  { id: '1m', texto: '1 min', ms: 60_000, nota: 'Pruebas de un minuto' },
  { id: '2m', texto: '2 min', ms: 120_000, nota: 'Prueba de marcha estática de 2 minutos' },
  { id: '6m', texto: '6 min', ms: 360_000, nota: 'Caminata de 6 minutos' },
];
