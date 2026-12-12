// Ponte com a Alexa (via Virtual Smart Home) para aparelhos que não entram na Tuya.
//
//  Painel → Alexa:  POST /api/alexa {action:'set', id:'cozinha', on:true}
//     chama o link do "URL Routine Trigger" guardado em ALEXA_TRIGGERS (cozinha_on=...),
//     e a rotina da Alexa liga/desliga o aparelho no app dele (Mibo, Midea...).
//  Alexa → Painel:  GET /api/alexa?k=ALEXA_TOKEN&e=porta
//     chamado pelo "URL Switch" numa rotina da Alexa (ex.: quando a porta abrir).
//
// Variáveis de ambiente no Netlify:
//   APP_PIN          o mesmo PIN do painel
//   ALEXA_TOKEN      senha longa (24+ caracteres) que vai no link chamado pela Alexa
//   ALEXA_TRIGGERS   pares chave=link separados por espaço, ex.:
//                    cozinha_on=https://... cozinha_off=https://... lustre_on=https://...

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

const KEY_RE = /^[a-z0-9_]{1,30}$/;
const KEEP_MS = 7 * 864e5;   // guarda 7 dias de aberturas
const DEDUPE_MS = 5000;      // ignora repetição em menos de 5 s

/* ---------- Bloqueio de tentativas (PIN ou token errados) ---------- */
const fails = new Map();
const WINDOW_MS = 15 * 60e3;
function lockedFor(ip) {
  const f = fails.get(ip);
  return f?.lockedUntil > Date.now() ? f.lockedUntil - Date.now() : 0;
}
async function registerFail(ip) {
  const now = Date.now();
  let f = fails.get(ip);
  if (!f || now - f.first > WINDOW_MS) f = { n: 0, first: now, lockedUntil: 0 };
  if (++f.n >= 5) f.lockedUntil = now + WINDOW_MS;
  fails.set(ip, f);
  if (fails.size > 5000) fails.clear();
  await new Promise((r) => setTimeout(r, 1000));
}

/* ---------- Armazenamento (Netlify Blobs; na memória se indisponível) ---------- */
let memory = null;
async function store() {
  try {
    const { getStore } = await import('@netlify/blobs');
    const s = getStore({ name: 'casa-alexa', consistency: 'strong' });
    return {
      get: async () => (await s.get('state', { type: 'json' })) || { lights: {}, events: {} },
      set: (v) => s.setJSON('state', v),
    };
  } catch {
    memory ||= { lights: {}, events: {} };
    return { get: async () => memory, set: async (v) => { memory = v; } };
  }
}

function triggers() {
  const out = {};
  String(env('ALEXA_TRIGGERS', ''))
    .split(/[\s;]+/)
    .filter(Boolean)
    .forEach((pair) => {
      const i = pair.indexOf('=');
      if (i > 0) out[pair.slice(0, i).trim().toLowerCase()] = pair.slice(i + 1).trim();
    });
  return out;
}

/* ---------- Alexa → painel: registra um evento ---------- */
async function inbound(req, url, ip) {
  const token = env('ALEXA_TOKEN', '');
  if (token.length < 24) return new Response('ALEXA_TOKEN ausente ou curto (mínimo 24 caracteres)', { status: 503 });
  if (lockedFor(ip)) return new Response('bloqueado', { status: 429 });
  if (!safeEqual(url.searchParams.get('k') || '', token)) {
    await registerFail(ip);
    return new Response('não autorizado', { status: 401 });
  }
  const e = (url.searchParams.get('e') || '').toLowerCase();
  if (!KEY_RE.test(e)) return new Response('evento inválido', { status: 400 });

  const s = await store();
  const st = await s.get();
  const now = Date.now();
  const list = (st.events[e] || []).filter((t) => now - t < KEEP_MS);
  if (!list.length || now - list[0] > DEDUPE_MS) list.unshift(now);
  st.events[e] = list.slice(0, 500);
  await s.set(st);
  return new Response('ok', { status: 200, headers: { 'content-type': 'text/plain', 'cache-control': 'no-store' } });
}

/* ---------- Painel → Alexa ---------- */
export default async (req, context) => {
  const url = new URL(req.url);
  const ip = context?.ip || req.headers.get('x-nf-client-connection-ip') || 'desconhecido';

  if (req.method === 'GET') return inbound(req, url, ip);
  if (req.method !== 'POST') return json({ error: 'METHOD_NOT_ALLOWED' }, 405);

  const origin = req.headers.get('origin');
  if (origin) {
    let host = '';
    try { host = new URL(origin).host; } catch { /* ignore */ }
    if (host !== url.host) return json({ error: 'FORBIDDEN' }, 403);
  }

  const pin = env('APP_PIN', '');
  if (pin.length < 8) return json({ error: 'NOT_CONFIGURED', message: 'Defina APP_PIN (8+ caracteres) no Netlify.' }, 503);
  const wait = lockedFor(ip);
  if (wait) return json({ error: 'LOCKED', message: `Muitas tentativas de PIN. Tente de novo em ${Math.ceil(wait / 60e3)} min.` }, 429);
  if (!safeEqual(req.headers.get('x-app-pin') || '', pin)) {
    await registerFail(ip);
    return json({ error: 'UNAUTHORIZED', message: 'PIN incorreto' }, 401);
  }
  fails.delete(ip);

  let body;
  try { body = await req.json(); } catch { return json({ error: 'BAD_REQUEST' }, 400); }

  const s = await store();
  try {
    if (body.action === 'state') {
      const st = await s.get();
      const now = Date.now();
      const events = {};
      Object.entries(st.events || {}).forEach(([k, l]) => { events[k] = l.filter((t) => now - t < KEEP_MS); });
      return json({ lights: st.lights || {}, events, configured: Object.keys(triggers()) });
    }

    if (body.action === 'set') {
      const id = String(body.id || '').toLowerCase();
      if (!KEY_RE.test(id) || typeof body.on !== 'boolean') return json({ error: 'BAD_REQUEST' }, 400);
      // members: luzes que esse gatilho afeta junto (ex.: "terreo_off" apaga cozinha, lustre e garagem)
      const members = Array.isArray(body.members) ? body.members.map((m) => String(m).toLowerCase()).filter((m) => KEY_RE.test(m)).slice(0, 12) : [id];
      const key = `${id}_${body.on ? 'on' : 'off'}`;
      const link = triggers()[key];
      if (!link) return json({ error: 'NO_TRIGGER', message: `Sem gatilho para ${body.on ? 'acender' : 'apagar'} "${id}" (falta ${key} em ALEXA_TRIGGERS)` }, 400);
      if (!/^https:\/\//i.test(link)) return json({ error: 'BAD_TRIGGER', message: `O link de "${key}" precisa começar com https://` }, 400);

      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 8000);
      let res;
      try {
        res = await fetch(link, { method: 'GET', signal: ctrl.signal, redirect: 'manual' });
      } finally {
        clearTimeout(timer);
      }
      if (res.status >= 400) return json({ error: 'ALEXA_ERROR', message: `A Alexa recusou (${res.status})` }, 502);

      const st = await s.get();
      st.lights = { ...(st.lights || {}), ...Object.fromEntries(members.map((m) => [m, body.on])) };
      await s.set(st);
      return json({ ok: true });
    }

    return json({ error: 'UNKNOWN_ACTION' }, 400);
  } catch (e) {
    console.error('alexa', e);
    return json({ error: 'ALEXA_ERROR', message: e.name === 'AbortError' ? 'A Alexa não respondeu' : 'falha ao falar com a Alexa' }, 502);
  }
};

export const config = { path: '/api/alexa' };
