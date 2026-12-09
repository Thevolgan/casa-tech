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

export default async (req) => {
  if (req.method !== 'POST') return json({ error: 'METHOD_NOT_ALLOWED' }, 405);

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
  if (!safeEqual(req.headers.get('x-app-pin') || '', pin)) {
    return json({ error: 'UNAUTHORIZED', message: 'PIN incorreto' }, 401);
  }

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
        const ids = Array.isArray(body.ids) ? body.ids.filter((id) => ID_RE.test(id)).slice(0, 30) : [];
        const devices = await Promise.all(ids.map(deviceStatus));
        return json({ devices });
      }

      case 'command': {
        const { id, commands } = body;
        if (!ID_RE.test(id || '')) return json({ error: 'BAD_DEVICE' }, 400);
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
        if (!ID_RE.test(id || '') || !CODE_RE.test(code || '')) return json({ error: 'BAD_REQUEST' }, 400);
        const end = Date.now();
        const since = Math.max(end - 7 * 864e5, Math.min(end, Number(body.since) || end - 864e5));
        const values = Array.isArray(body.values) ? body.values.map(String).slice(0, 5) : ['true'];
        return json(await sensorEvents(id, code, since, end, values));
      }

      case 'discover':
        return json({ devices: await discover() });

      default:
        return json({ error: 'UNKNOWN_ACTION' }, 400);
    }
  } catch (e) {
    return json({ error: 'TUYA_ERROR', message: e.message }, 502);
  }
};

export const config = { path: '/api/tuya' };
