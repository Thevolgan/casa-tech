// Histórico de consumo para o painel (gravado por energia-coleta.mjs) e tarifas da conta.
//   POST /api/energia {action:'history'}   →  { days, names, now, updated, tz, errors, tarifas }
//   POST /api/energia {action:'settings', cycle:'AAAA-MM-DD', tariff, flag, flagPerKwh, billDay}
//        grava a tarifa do período da conta que começa em `cycle` (cabeçalho x-app-pin)
//
// Variáveis de ambiente no Netlify:
//   APP_PIN   o mesmo PIN do painel

import crypto from 'node:crypto';

const env = (key, fallback) => {
  try {
    const v = globalThis.Netlify?.env?.get(key);
    if (v !== undefined && v !== null && v !== '') return v;
  } catch { /* ignore */ }
  return process.env[key] ?? fallback;
};

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  });

function safeEqual(a, b) {
  const ha = crypto.createHash('sha256').update(String(a)).digest();
  const hb = crypto.createHash('sha256').update(String(b)).digest();
  return crypto.timingSafeEqual(ha, hb);
}

const FLAGS = ['verde', 'amarela', 'vermelha1', 'vermelha2'];

/* ---------- Bloqueio de tentativas de PIN ---------- */
const fails = new Map();
const WINDOW_MS = 15 * 60e3;
const lockedFor = (ip) => { const f = fails.get(ip); return f?.lockedUntil > Date.now() ? f.lockedUntil - Date.now() : 0; };
async function registerFail(ip) {
  const now = Date.now();
  let f = fails.get(ip);
  if (!f || now - f.first > WINDOW_MS) f = { n: 0, first: now, lockedUntil: 0 };
  if (++f.n >= 5) f.lockedUntil = now + WINDOW_MS;
  fails.set(ip, f);
  if (fails.size > 5000) fails.clear();
  await new Promise((r) => setTimeout(r, 1000));
}

export default async (req, context) => {
  const url = new URL(req.url);
  if (req.method !== 'POST') return json({ error: 'METHOD_NOT_ALLOWED' }, 405);
  const origin = req.headers.get('origin');
  if (origin) {
    let host = '';
    try { host = new URL(origin).host; } catch { /* ignore */ }
    if (host !== url.host) return json({ error: 'FORBIDDEN' }, 403);
  }

  const ip = context?.ip || req.headers.get('x-nf-client-connection-ip') || 'desconhecido';
  const pin = env('APP_PIN', '');
  if (pin.length < 8) return json({ error: 'NOT_CONFIGURED', message: 'Defina APP_PIN (8+ caracteres) no Netlify.' }, 503);
  const wait = lockedFor(ip);
  if (wait) return json({ error: 'LOCKED', message: `Muitas tentativas de PIN. Tente de novo em ${Math.ceil(wait / 60e3)} min.` }, 429);
  if (!safeEqual(req.headers.get('x-app-pin') || '', pin)) {
    await registerFail(ip);
    return json({ error: 'UNAUTHORIZED', message: 'PIN incorreto' }, 401);
  }
  fails.delete(ip);

  let body = {};
  try { body = await req.json(); } catch { /* sem corpo = histórico */ }

  try {
    const { getStore } = await import('@netlify/blobs');
    const store = getStore({ name: 'casa-energia', consistency: 'strong' });
    const tarifas = (await store.get('tarifas', { type: 'json' })) || { billDay: null, cycles: {} };

    if (body.action === 'settings') {
      const tariff = Number(body.tariff), extra = Number(body.flagPerKwh || 0), billDay = Number(body.billDay);
      const cycle = String(body.cycle || '');
      if (!/^\d{4}-\d{2}-\d{2}$/.test(cycle)) return json({ error: 'BAD_REQUEST', message: 'Período inválido' }, 400);
      if (!(tariff > 0 && tariff < 10)) return json({ error: 'BAD_REQUEST', message: 'Tarifa deve ficar entre 0 e 10 R$/kWh' }, 400);
      if (!(extra >= 0 && extra < 2)) return json({ error: 'BAD_REQUEST', message: 'Adicional da bandeira inválido' }, 400);
      if (!FLAGS.includes(body.flag)) return json({ error: 'BAD_REQUEST', message: 'Bandeira inválida' }, 400);
      if (!(Number.isInteger(billDay) && billDay >= 1 && billDay <= 28)) return json({ error: 'BAD_REQUEST', message: 'Dia da conta deve ser de 1 a 28' }, 400);
      tarifas.billDay = billDay;
      tarifas.cycles = { ...(tarifas.cycles || {}), [cycle]: { tariff, flag: body.flag, flagPerKwh: extra, at: Date.now() } };
      // guarda só os últimos 36 períodos
      const keys = Object.keys(tarifas.cycles).sort();
      for (const k of keys.slice(0, Math.max(0, keys.length - 36))) delete tarifas.cycles[k];
      await store.setJSON('tarifas', tarifas);
      return json({ ok: true, tarifas });
    }

    const h = (await store.get('historico', { type: 'json' })) || {};
    const now = Object.fromEntries(Object.entries(h.last || {}).map(([id, v]) => [id, { w: v.w, t: v.t }]));
    return json({ days: h.days || {}, names: h.names || {}, now, updated: h.updated || null, tz: h.tz || null, errors: h.errors || [], tarifas });
  } catch (e) {
    return json({ error: 'STORE_ERROR', message: 'Não consegui acessar os dados de energia.' }, 502);
  }
};

export const config = { path: '/api/energia' };
