// Coleta agendada de consumo: roda sozinha a cada 15 minutos no Netlify
// (Scheduled Function), mesmo com o painel fechado.
//
// Lê os watts de cada ar Midea e de cada tomada Tuya com medição, calcula a
// energia gasta desde a leitura anterior e soma no dia (fuso CASA_TZ).
// O histórico fica no Netlify Blobs (loja "casa-energia", chave "historico").
//
// Variáveis de ambiente (todas opcionais; usa as mesmas das pontes):
//   CASA_TZ   fuso da casa, padrão America/Manaus

import { mideaEnergy } from './midea.mjs';
import { tuyaPlugsEnergy } from './tuya.mjs';

const env = (key, fallback) => {
  try {
    const v = globalThis.Netlify?.env?.get(key);
    if (v !== undefined && v !== null && v !== '') return v;
  } catch { /* ignore */ }
  return process.env[key] ?? fallback;
};

export const MAX_GAP_MS = 40 * 60e3; // leituras mais espaçadas que isso não são somadas
const KEEP_DAYS = 800;               // pouco mais de 2 anos

export function dayKey(t, tz) {
  // en-CA formata como AAAA-MM-DD
  return new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(t));
}

// Soma a energia das novas leituras no histórico. Função pura (testável).
//   hist:    { days: {'AAAA-MM-DD': {id: kWh}}, last: {id: {t, w, k}}, names: {id: nome} }
//   samples: [{ id, name, w, kwhTotal }]
export function accumulate(hist, samples, now, tz) {
  hist.days ||= {};
  hist.last ||= {};
  hist.names ||= {};
  const add = (day, id, kwh) => {
    if (!(kwh > 0)) return;
    const d = (hist.days[day] ||= {});
    d[id] = Math.round(((d[id] || 0) + kwh) * 1e4) / 1e4;
  };
  for (const s of samples) {
    if (!s?.id) continue;
    if (s.name) hist.names[s.id] = s.name;
    if (typeof s.w !== 'number' || !(s.w >= 0)) continue; // sem leitura: não soma nada
    const prev = hist.last[s.id];
    hist.last[s.id] = { t: now, w: s.w, k: typeof s.kwhTotal === 'number' ? s.kwhTotal : null };
    if (!prev) continue;
    const dt = now - prev.t;
    if (dt <= 0 || dt > MAX_GAP_MS) continue;
    const hours = dt / 3600e3;
    // contador do próprio ar, quando existe e é coerente (até 6 kW de média); senão, média dos watts
    const dk = typeof s.kwhTotal === 'number' && typeof prev.k === 'number' ? s.kwhTotal - prev.k : NaN;
    const kwh = dk >= 0 && dk <= hours * 6 ? dk : ((prev.w + s.w) / 2) * hours / 1000;
    const d0 = dayKey(prev.t, tz), d1 = dayKey(now, tz);
    if (d0 === d1) { add(d1, s.id, kwh); continue; }
    // atravessou a meia-noite: divide pelo minuto da virada
    let cut = prev.t;
    while (cut < now && dayKey(cut, tz) === d0) cut += 60e3;
    const f = Math.min(1, (cut - prev.t) / dt);
    add(d0, s.id, kwh * f);
    add(d1, s.id, kwh * (1 - f));
  }
  const keys = Object.keys(hist.days).sort();
  for (const k of keys.slice(0, Math.max(0, keys.length - KEEP_DAYS))) delete hist.days[k];
  hist.updated = now;
  hist.tz = tz;
  return hist;
}

export default async () => {
  const { getStore } = await import('@netlify/blobs');
  const store = getStore({ name: 'casa-energia', consistency: 'strong' });
  const hist = (await store.get('historico', { type: 'json' })) || {};
  const plugCache = { get: () => store.get('tomadas', { type: 'json' }), set: (v) => store.setJSON('tomadas', v) };

  const [m, t] = await Promise.allSettled([mideaEnergy(), tuyaPlugsEnergy(plugCache)]);
  const samples = [
    ...(m.status === 'fulfilled' ? m.value : []),
    ...(t.status === 'fulfilled' ? t.value : []),
  ];
  accumulate(hist, samples, Date.now(), env('CASA_TZ', 'America/Manaus'));
  hist.errors = [
    m.status === 'rejected' && `Midea: ${m.reason?.message}`,
    t.status === 'rejected' && `Tuya: ${t.reason?.message}`,
    ...samples.filter((s) => s.error).map((s) => `${s.name || s.id}: ${s.error}`),
  ].filter(Boolean).slice(0, 5);
  await store.setJSON('historico', hist);
  return new Response('ok');
};

export const config = { schedule: '*/15 * * * *' };
