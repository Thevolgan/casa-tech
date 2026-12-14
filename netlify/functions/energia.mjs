// Histórico de consumo para o painel (gravado por energia-coleta.mjs) e tarifas da conta.
//   POST /api/energia {action:'history'}   →  { days, names, now, updated, tz, errors, tarifas }
//   POST /api/energia {action:'settings', cycle:'AAAA-MM-DD', tariff, flag, flagPerKwh, billDay}
//        grava a tarifa do período da conta que começa em `cycle` (cabeçalho x-app-pin)
//   POST /api/energia {action:'bill', month:'AAAA-MM', kwh, total, flag?, tariff?, cosip?}
//        grava (ou corrige) a conta de luz do mês de referência `month`
//   POST /api/energia {action:'billDelete', month:'AAAA-MM'}   apaga essa conta
//   Só números ficam guardados: nada de nome, endereço, CPF ou código de barras.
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

// Contas já pagas (Âmbar Energia), gravadas sozinhas na primeira vez que o painel abre a aba Contas.
// Chave = mês em que termina o período de consumo. Só números: nada de nome, endereço ou CPF.
// Na Âmbar a tarifa da linha "Consumo" já inclui a bandeira; o adicional da conta é só informativo.
const SEED_BILLS = {
  '2026-02': { kwh: 199, total: 178.43, tariff: 0.84304, cosip: 10.67, flag: 'verde', period: '27/01 a 25/02' },
  '2026-03': { kwh: 340, total: 295.32, tariff: null, cosip: null, flag: null, period: '25/02 a 27/03' },
  '2026-04': { kwh: 377, total: 349.82, tariff: 0.84304, cosip: 32, flag: 'verde', period: '27/03 a 28/04' },
  '2026-05': { kwh: 331, total: 317.95, tariff: 0.8639, cosip: 32, flag: 'amarela', period: '28/04 a 28/05' },
  '2026-06': { kwh: 335, total: 339.21, tariff: 0.89456, cosip: 32, flag: 'amarela', period: '28/05 a 26/06', note: 'inclui R$ 7,54 de multa e juros' },
  '2026-07': { kwh: 442, total: 427.39, tariff: 0.89456, cosip: 32, flag: 'amarela', period: '26/06 a 28/07' },
  '2026-08': { kwh: 475, total: 454.23, tariff: 0.89456, cosip: 32, flag: 'amarela', period: '28/07 a 27/08', note: 'bônus Itaipu de R$ 2,68' },
  '2026-09': { kwh: 542, total: 538.18, tariff: 0.89456, cosip: 53.33, flag: 'amarela', period: '27/08 a 28/09' },
  '2026-10': { kwh: 447, total: 424.02, tariff: 0.87701, cosip: 32, flag: 'amarela', period: '28/09 a 27/10' },
  '2026-11': { kwh: 471, total: 444.45, tariff: 0.87571, cosip: 32, flag: 'verde', period: '27/10 a 26/11' },
};
// Suba este número quando acrescentar contas em SEED_BILLS: as que faltarem entram no servidor
// sem apagar nem mudar as que você já cadastrou ou corrigiu pelo painel.
const SEED_VERSION = 2;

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
    let contas = await store.get('contas', { type: 'json' });
    if ((contas?.seedVersion || (contas?.seeded ? 1 : 0)) < SEED_VERSION) {
      const removed = new Set(contas?.removed || []);
      const seed = Object.fromEntries(Object.entries(SEED_BILLS).filter(([m]) => !removed.has(m)));
      contas = { ...(contas || {}), bills: { ...seed, ...(contas?.bills || {}) }, seeded: true, seedVersion: SEED_VERSION };
      await store.setJSON('contas', contas);
    }

    if (body.action === 'bill' || body.action === 'billDelete') {
      const month = String(body.month || '');
      if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) return json({ error: 'BAD_REQUEST', message: 'Mês de referência inválido' }, 400);
      if (body.action === 'billDelete') {
        delete contas.bills[month];
        contas.removed = [...new Set([...(contas.removed || []), month])].slice(-60);
      } else {
        const kwh = Number(body.kwh), total = Number(body.total);
        const opt = (v, max) => (v === undefined || v === null || v === '' ? null : Number(v) >= 0 && Number(v) < max ? Number(v) : NaN);
        const tariff = opt(body.tariff, 10), cosip = opt(body.cosip, 1000);
        if (!(kwh > 0 && kwh < 100000)) return json({ error: 'BAD_REQUEST', message: 'Consumo (kWh) inválido' }, 400);
        if (!(total > 0 && total < 100000)) return json({ error: 'BAD_REQUEST', message: 'Valor total inválido' }, 400);
        if (Number.isNaN(tariff) || Number.isNaN(cosip)) return json({ error: 'BAD_REQUEST', message: 'Tarifa ou iluminação pública inválida' }, 400);
        if (body.flag && !FLAGS.includes(body.flag)) return json({ error: 'BAD_REQUEST', message: 'Bandeira inválida' }, 400);
        const period = contas.bills?.[month]?.period;
        contas.removed = (contas.removed || []).filter((m) => m !== month);
        contas.bills = { ...(contas.bills || {}), [month]: { kwh, total, flag: body.flag || null, tariff, cosip, ...(period ? { period } : {}), at: Date.now() } };
        const keys = Object.keys(contas.bills).sort();
        for (const k of keys.slice(0, Math.max(0, keys.length - 60))) delete contas.bills[k];
      }
      await store.setJSON('contas', contas);
      return json({ ok: true, contas });
    }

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
    return json({ days: h.days || {}, names: h.names || {}, now, updated: h.updated || null, tz: h.tz || null, errors: h.errors || [], tarifas, contas });
  } catch (e) {
    return json({ error: 'STORE_ERROR', message: 'Não consegui acessar os dados de energia.' }, 502);
  }
};

export const config = { path: '/api/energia' };
