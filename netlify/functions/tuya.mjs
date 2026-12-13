// Função serverless (Netlify Functions v2) que faz a ponte segura entre a
// interface web e a Tuya Cloud (plataforma usada pelos dispositivos Intelbras Mibo).
// As chaves da Tuya ficam SOMENTE aqui no servidor (variáveis de ambiente).

import crypto from 'node:crypto';

const env = (key, fallback) => {
  try {
    const v = globalThis.Netlify?.env?.get(key);
    if (v !== undefined && v !== null && v !== '') return v;
  } catch { /* ignore */ }
  return process.env[key] ?? fallback;
};

const ENDPOINT = () => env('TUYA_ENDPOINT', 'https://openapi.tuyaus.com'); // Brasil => Western America
const CLIENT_ID = () => env('TUYA_CLIENT_ID');
const SECRET = () => env('TUYA_CLIENT_SECRET');

let tokenCache = { token: null, exp: 0 };

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  });

const sha256 = (s) => crypto.createHash('sha256').update(s, 'utf8').digest('hex');
const hmac = (s) => crypto.createHmac('sha256', SECRET()).update(s, 'utf8').digest('hex').toUpperCase();

function safeEqual(a, b) {
  const ha = crypto.createHash('sha256').update(String(a)).digest();
  const hb = crypto.createHash('sha256').update(String(b)).digest();
  return crypto.timingSafeEqual(ha, hb);
}

// ---------------------------------------------------------------------------
// Proteção contra tentativas de adivinhar o PIN
// Depois de MAX_FAILS erros do mesmo endereço em 15 min, bloqueia esse endereço
// por 15 min. Cada erro também espera ~1 s antes de responder.
// (Fica na memória da função: freia ataques automáticos; a defesa principal
// continua sendo um PIN longo.)
// ---------------------------------------------------------------------------
const MAX_FAILS = 5;
const WINDOW_MS = 15 * 60e3;
const fails = new Map(); // ip -> { n, first, lockedUntil }
let globalFails = { n: 0, first: 0 };

function lockedFor(ip) {
  const now = Date.now();
  const f = fails.get(ip);
  if (f?.lockedUntil > now) return f.lockedUntil - now;
  // trava geral: muitas falhas de vários endereços na mesma hora
  if (globalFails.n >= 50 && now - globalFails.first < 60 * 60e3) return 60 * 60e3 - (now - globalFails.first);
  return 0;
}

function registerFail(ip) {
  const now = Date.now();
  let f = fails.get(ip);
  if (!f || now - f.first > WINDOW_MS) f = { n: 0, first: now, lockedUntil: 0 };
  f.n += 1;
  if (f.n >= MAX_FAILS) f.lockedUntil = now + WINDOW_MS;
  fails.set(ip, f);
  if (now - globalFails.first > 60 * 60e3) globalFails = { n: 0, first: now };
  globalFails.n += 1;
  if (fails.size > 5000) fails.clear();
}

// Lista opcional de aparelhos permitidos (variável ALLOWED_DEVICES, IDs separados
// por vírgula). Se existir, comandos e leituras só valem para esses IDs.
function allowedDevice(id) {
  const list = env('ALLOWED_DEVICES', '');
  if (!list.trim()) return true;
  return list.split(/[\s,;]+/).filter(Boolean).includes(id);
}

// A Tuya exige parâmetros de query em ordem alfabética na assinatura.
function canonicalPath(path) {
  const [p, q] = path.split('?');
  if (!q) return p;
  const pairs = q.split('&').map((kv) => kv.split('='));
  pairs.sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
  return p + '?' + pairs.map(([k, v]) => `${k}=${v ?? ''}`).join('&');
}

async function rawRequest(method, path, body, accessToken) {
  const url = canonicalPath(path);
  const t = Date.now().toString();
  const nonce = crypto.randomUUID();
  const bodyStr = body ? JSON.stringify(body) : '';
  const stringToSign = [method, sha256(bodyStr), '', url].join('\n');
  const sign = hmac(CLIENT_ID() + (accessToken || '') + t + nonce + stringToSign);

  const headers = {
    client_id: CLIENT_ID(),
    sign,
    t,
    nonce,
    sign_method: 'HMAC-SHA256',
    'Content-Type': 'application/json',
  };
  if (accessToken) headers.access_token = accessToken;

  const res = await fetch(ENDPOINT() + url, { method, headers, body: bodyStr || undefined });
  const data = await res.json().catch(() => ({ success: false, msg: `HTTP ${res.status}` }));
  if (!data.success) {
    const err = new Error(`Tuya ${data.code ?? ''}: ${data.msg ?? 'erro desconhecido'}`.trim());
    err.code = data.code;
    throw err;
  }
  return data.result;
}

async function getToken(force = false) {
  if (!force && tokenCache.token && tokenCache.exp > Date.now() + 60_000) return tokenCache.token;
  const r = await rawRequest('GET', '/v1.0/token?grant_type=1');
  tokenCache = { token: r.access_token, exp: Date.now() + (r.expire_time || 3600) * 1000 };
  return tokenCache.token;
}

async function tuya(method, path, body) {
  try {
    return await rawRequest(method, path, body, await getToken());
  } catch (e) {
    // 1010 = token inválido / 1011 = token expirado → renova e tenta uma vez
    if (e.code === 1010 || e.code === 1011) {
      return rawRequest(method, path, body, await getToken(true));
    }
    throw e;
  }
}

const ID_RE = /^[a-zA-Z0-9]{6,40}$/;
const CODE_RE = /^[a-zA-Z0-9_]{1,40}$/;

// Relatórios que o aparelho mandou para a nuvem. Tenta a API nova e cai para a antiga.
async function sensorEvents(id, code, since, end, values) {
  let logs = [];
  try {
    const r = await tuya('GET', `/v2.0/cloud/thing/${id}/report-logs?codes=${code}&end_time=${end}&size=100&start_time=${since}`);
    logs = r?.logs || [];
  } catch {
    const r = await tuya('GET', `/v1.0/devices/${id}/logs?codes=${code}&end_time=${end}&size=100&start_time=${since}&type=7`);
    logs = r?.logs || [];
  }
  const times = logs
    .filter((l) => (!l.code || l.code === code) && values.includes(String(l.value)))
    .map((l) => { const t = Number(l.event_time); return t < 1e12 ? t * 1000 : t; })
    .filter(Number.isFinite)
    .sort((a, b) => b - a);
  // o mesmo evento às vezes chega 2x em poucos segundos
  const uniq = times.filter((t, i) => i === 0 || times[i - 1] - t > 5000);
  return { count: uniq.length, last: uniq[0] || null, times: uniq.slice(0, 20) };
}

async function deviceStatus(id) {
  try {
    const r = await tuya('GET', `/v1.0/devices/${id}`);
    const status = Object.fromEntries((r.status || []).map((s) => [s.code, s.value]));
    return { id, online: !!r.online, name: r.name, status };
  } catch (e) {
    return { id, error: e.message };
  }
}

async function discover() {
  let list = [];
  try {
    const r = await tuya('GET', '/v2.0/cloud/thing/device?page_size=20');
    const arr = Array.isArray(r) ? r : r?.list || [];
    list = arr.map((d) => ({
      id: d.id,
      name: d.customName || d.name,
      online: d.isOnline,
      category: d.category,
      product: d.productName,
    }));
  } catch {
    const r = await tuya('GET', '/v1.0/iot-01/associated-users/devices?size=50');
    list = (r?.devices || []).map((d) => ({
      id: d.id,
      name: d.name,
      online: d.online,
      category: d.category,
      product: d.product_name,
    }));
  }
  return Promise.all(
    list.map(async (d) => {
      try {
        const st = await tuya('GET', `/v1.0/devices/${d.id}/status`);
        return { ...d, status: st };
      } catch {
        return d;
      }
    })
  );
}

// Tomadas com medição (cur_power), para a coleta agendada (energia-coleta.mjs).
// A lista de tomadas é descoberta uma vez por dia e guardada em `cache`.
export async function tuyaPlugsEnergy(cache) {
  if (!CLIENT_ID() || !SECRET()) return [];
  let plugs = await cache.get();
  if (!plugs?.list || Date.now() - plugs.t > 24 * 3600e3) {
    const list = await discover();
    plugs = {
      t: Date.now(),
      list: list
        .filter((d) => Array.isArray(d.status) && d.status.some((x) => x.code === 'cur_power') && allowedDevice(d.id))
        .map((d) => ({ id: d.id, name: d.name })),
    };
    await cache.set(plugs);
  }
  return Promise.all(plugs.list.map(async (p) => {
    try {
      const st = await tuya('GET', `/v1.0/devices/${p.id}/status`);
      const cp = (st || []).find((x) => x.code === 'cur_power');
      return { id: p.id, name: p.name, w: typeof cp?.value === 'number' ? cp.value / 10 : null };
    } catch (e) {
      return { id: p.id, name: p.name, w: null, error: e.message };
    }
  }));
}

export default async (req, context) => {
  if (req.method !== 'POST') return json({ error: 'METHOD_NOT_ALLOWED' }, 405);

  // Só aceita chamadas vindas do próprio site (bloqueia uso a partir de outras páginas)
  const origin = req.headers.get('origin');
  if (origin) {
    let host = '';
    try { host = new URL(origin).host; } catch { /* ignore */ }
    if (host !== new URL(req.url).host) return json({ error: 'FORBIDDEN' }, 403);
  }

  const ip = context?.ip || req.headers.get('x-nf-client-connection-ip') || 'desconhecido';
  const wait = lockedFor(ip);
  if (wait) {
    return json({ error: 'LOCKED', message: `Muitas tentativas de PIN. Tente de novo em ${Math.ceil(wait / 60e3)} min.` }, 429);
  }

  const pin = env('APP_PIN');
  if (!CLIENT_ID() || !SECRET() || !pin) {
    return json(
      {
        error: 'NOT_CONFIGURED',
        message: 'Defina TUYA_CLIENT_ID, TUYA_CLIENT_SECRET e APP_PIN nas variáveis de ambiente do Netlify.',
      },
      503
    );
  }
  if (pin.length < 8) {
    return json({ error: 'WEAK_PIN', message: 'O APP_PIN precisa ter pelo menos 8 caracteres.' }, 503);
  }
  if (!safeEqual(req.headers.get('x-app-pin') || '', pin)) {
    registerFail(ip);
    await new Promise((r) => setTimeout(r, 1000));
    return json({ error: 'UNAUTHORIZED', message: 'PIN incorreto' }, 401);
  }
  fails.delete(ip);

  let body;
  try {
    body = await req.json();
  } catch {
    return json({ error: 'BAD_REQUEST' }, 400);
  }

  try {
    switch (body.action) {
      case 'ping':
        await getToken();
        return json({ ok: true });

      case 'status': {
        const ids = Array.isArray(body.ids) ? body.ids.filter((id) => ID_RE.test(id) && allowedDevice(id)).slice(0, 30) : [];
        const devices = await Promise.all(ids.map(deviceStatus));
        return json({ devices });
      }

      case 'command': {
        const { id, commands } = body;
        if (!ID_RE.test(id || '') || !allowedDevice(id)) return json({ error: 'BAD_DEVICE' }, 400);
        const valid =
          Array.isArray(commands) &&
          commands.length > 0 &&
          commands.length <= 10 &&
          commands.every(
            (c) => CODE_RE.test(c?.code || '') && ['boolean', 'number', 'string'].includes(typeof c.value)
          );
        if (!valid) return json({ error: 'BAD_COMMANDS' }, 400);
        const result = await tuya('POST', `/v1.0/devices/${id}/commands`, {
          commands: commands.map(({ code, value }) => ({ code, value })),
        });
        return json({ ok: !!result });
      }

      case 'events': {
        // Histórico de um sensor (ex.: aberturas da porta) desde "since" (máx. 7 dias)
        const { id, code } = body;
        if (!ID_RE.test(id || '') || !allowedDevice(id) || !CODE_RE.test(code || '')) return json({ error: 'BAD_REQUEST' }, 400);
        const end = Date.now();
        const since = Math.max(end - 7 * 864e5, Math.min(end, Number(body.since) || end - 864e5));
        const values = Array.isArray(body.values) ? body.values.map(String).slice(0, 5) : ['true'];
        return json(await sensorEvents(id, code, since, end, values));
      }

      case 'discover':
        // Depois de configurar tudo, crie ALLOW_DISCOVER = 0 no Netlify para desligar
        if (env('ALLOW_DISCOVER', '1') === '0') {
          return json({ error: 'DISABLED', message: 'Descoberta desligada (ALLOW_DISCOVER = 0).' }, 403);
        }
        return json({ devices: (await discover()).filter((d) => allowedDevice(d.id)) });

      default:
        return json({ error: 'UNKNOWN_ACTION' }, 400);
    }
  } catch (e) {
    console.error('tuya', e);
    return json({ error: 'TUYA_ERROR', message: String(e.message || 'erro').slice(0, 120) }, 502);
  }
};

export const config = { path: '/api/tuya' };
