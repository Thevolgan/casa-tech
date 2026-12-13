// Ponte com a nuvem Midea (app "SmartHome" / MSmartHome) para ar-condicionado.
// Protocolo não oficial, o mesmo usado pela biblioteca comunitária midea-beautiful-air.
//
// Variáveis de ambiente no Netlify:
//   APP_PIN          o mesmo PIN do painel
//   MIDEA_ACCOUNT    e-mail da conta do app SmartHome
//   MIDEA_PASSWORD   senha dessa conta (marque como secret)
//
//   POST /api/midea {action: 'discover' | 'status' | 'command'}
//   O estado volta com os mesmos nomes do painel: switch, temp_set, temp_current, mode.

import crypto from 'node:crypto';

/* ---------- Constantes do app MSmartHome ---------- */
const APP_KEY = 'ac21b9f9cbfe4ca5a88562ef25e2b768';
const APP_ID = '1010';
const IOT_KEY = 'meicloud';
const HMAC_KEY = 'PROD_VnoClJI9aikS8dyy';
const DEFAULT_API = 'https://mp-prod.appsmb.com/mas/v5/app/proxy?alias=';
// ID de "celular" próprio desta conta (o ID fixo da biblioteca é usado por todo mundo
// e a Midea recusa com 65027). Estável: o mesmo login sempre ocupa a mesma vaga.
const deviceId = () => crypto.createHash('sha256').update('casa-painel:' + String(env('MIDEA_ACCOUNT', '')).trim().toLowerCase()).digest('hex').slice(0, 16);
const APP_VERSION = '2.22.0';
const SYS_VERSION = '8.1.0';

const ID_RE = /^[0-9]{6,24}$/;
const MODES = { 1: 'auto', 2: 'cold', 3: 'wet', 4: 'hot', 5: 'wind' };
const MODE_NUM = Object.fromEntries(Object.entries(MODES).map(([k, v]) => [v, Number(k)]));
const FAN_NUM = { auto: 102, low: 40, mid: 60, high: 80 };
const fanName = (n) => (n >= 101 ? 'auto' : n <= 50 ? 'low' : n <= 70 ? 'mid' : 'high');
const SWINGS = ['off', 'vertical', 'horizontal', 'both'];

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

/* ---------- Sessão guardada (Netlify Blobs; memória se indisponível) ---------- */
let memory = null;
async function kv() {
  try {
    const { getStore } = await import('@netlify/blobs');
    const s = getStore({ name: 'casa-midea', consistency: 'strong' });
    return { get: () => s.get('session', { type: 'json' }), set: (v) => s.setJSON('session', v), del: () => s.delete('session') };
  } catch {
    return { get: async () => memory, set: async (v) => { memory = v; }, del: async () => { memory = null; } };
  }
}

/* ---------- Criptografia ---------- */
const sha256hex = (s) => crypto.createHash('sha256').update(s, 'utf8').digest('hex');
const md5hex = (s) => crypto.createHash('md5').update(s, 'utf8').digest('hex');
const sign = (body, random) => crypto.createHmac('sha256', HMAC_KEY).update(IOT_KEY + body + random, 'utf8').digest('hex');
const encryptPassword = (loginId, pw) => sha256hex(loginId + sha256hex(pw) + APP_KEY);
const encryptIamPassword = (loginId, pw) => sha256hex(loginId + md5hex(md5hex(pw)) + APP_KEY);

function aesCbc(decrypt, hexOrText, key, iv) {
  const algo = `aes-${key.length * 8}-cbc`;
  if (decrypt) {
    const d = crypto.createDecipheriv(algo, key, iv);
    return Buffer.concat([d.update(Buffer.from(hexOrText, 'hex')), d.final()]).toString('utf8');
  }
  const c = crypto.createCipheriv(algo, key, iv);
  return Buffer.concat([c.update(Buffer.from(hexOrText, 'utf8')), c.final()]).toString('hex');
}

// Chaves de dados da sessão: derivadas do accessToken e do randomData do login
function dataKeys(accessToken, randomData) {
  const sha = sha256hex(APP_KEY);
  const key = Buffer.from(sha.slice(0, 16), 'ascii');
  const iv = Buffer.from(sha.slice(16, 32), 'ascii');
  return { dataKey: aesCbc(true, accessToken, key, iv), dataIv: aesCbc(true, randomData, key, iv) };
}

const toCsv = (bytes) => Array.from(bytes, (b) => (b >= 128 ? b - 256 : b)).join(',');
const fromCsv = (s) => Uint8Array.from(String(s).split(',').filter((x) => x !== '').map((x) => { const n = Number(x); return n < 0 ? n + 256 : n; }));

/* ---------- Chamadas à nuvem ---------- */
const stamp = () => {
  const d = new Date();
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getUTCFullYear()}${p(d.getUTCMonth() + 1)}${p(d.getUTCDate())}${p(d.getUTCHours())}${p(d.getUTCMinutes())}${p(d.getUTCSeconds())}`;
};

class MideaError extends Error {
  constructor(msg, code) { super(msg); this.code = code; }
}

async function request(api, endpoint, data, session = null) {
  const body = JSON.stringify(data);
  const random = String(Math.floor(Date.now() / 1000));
  const headers = {
    'content-type': 'application/json',
    'accept-encoding': 'identity',
    'x-recipe-app': APP_ID,
    authorization: 'Basic ' + Buffer.from(`${APP_KEY}:${IOT_KEY}`).toString('base64'),
    sign: sign(body, random),
    secretVersion: '1',
    random,
    version: APP_VERSION,
    systemVersion: SYS_VERSION,
    platform: '0',
  };
  if (session) { headers.uid = session.uid; headers.accessToken = session.accessToken; }
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 9000);
  let res;
  try {
    res = await fetch(api + endpoint, { method: 'POST', headers, body, signal: ctrl.signal });
  } finally {
    clearTimeout(timer);
  }
  const out = await res.json().catch(() => ({}));
  const code = Number(out.code ?? out.errorCode ?? -1);
  if (code !== 0) throw new MideaError(out.msg || out.message || `Midea respondeu ${res.status}`, code);
  return out.data ?? {};
}

const baseBody = (extra = {}, session = null) => ({
  appId: APP_ID, format: 2, clientType: 1, language: 'en_US', src: APP_ID, stamp: stamp(), deviceId: deviceId(),
  appVNum: APP_VERSION, appVersion: APP_VERSION, clientVersion: APP_VERSION, platformId: '1',
  reqId: crypto.randomBytes(16).toString('hex'), retryCount: '3', uid: session?.uid || '', userType: '0',
  ...extra,
});

async function login() {
  const account = env('MIDEA_ACCOUNT', '');
  const password = env('MIDEA_PASSWORD', '');
  let api = DEFAULT_API;
  try {
    const route = await request(api, '/v1/multicloud/platform/user/route', baseBody({ userName: account }));
    if (typeof route?.masUrl === 'string' && route.masUrl.includes('alias=')) api = route.masUrl;
  } catch { /* usa o servidor padrão */ }

  const { loginId } = await request(api, '/v1/user/login/id/get', baseBody({ loginAccount: account }));
  const reqId = crypto.randomBytes(16).toString('hex');
  const st = stamp();
  const data = await request(api, '/mj/user/login', {
    data: { appKey: APP_KEY, appVersion: APP_VERSION, osVersion: SYS_VERSION, deviceId: deviceId(), platform: '2' },
    iotData: {
      appId: APP_ID, appVNum: APP_VERSION, appVersion: APP_VERSION, clientType: 1, clientVersion: APP_VERSION,
      format: 2, language: 'en_US', iampwd: encryptIamPassword(loginId, password), loginAccount: account,
      password: encryptPassword(loginId, password), pushToken: crypto.randomBytes(120).toString('base64url'),
      pushType: '4', reqId, retryCount: '3', src: '10', stamp: st,
    },
    reqId, stamp: st,
  });
  const accessToken = data?.mdata?.accessToken;
  if (!accessToken) throw new MideaError('Login da Midea não retornou acesso', -2);
  return { api, uid: data.uid, accessToken, ...dataKeys(String(data.accessToken), String(data.randomData)), t: Date.now() };
}

// Login é caro e a Midea limita quantos "aparelhos" ficam logados na conta:
// reaproveita a sessão por até 20 h e, se o login falhar, espera 10 min antes de tentar de novo.
let loggingIn = null;
const LOGIN_BACKOFF_MS = 10 * 60e3;
async function session(store, force = false) {
  const saved = await store.get();
  if (!force && saved?.accessToken && Date.now() - saved.t < 20 * 3600e3) return saved;
  // conta/senha trocadas no Netlify liberam nova tentativa na hora
  const credKey = sha256hex(`v2\n${env('MIDEA_ACCOUNT', '')}\n${env('MIDEA_PASSWORD', '')}`).slice(0, 16);
  if (saved?.failedAt && saved.credKey === credKey && Date.now() - saved.failedAt < LOGIN_BACKOFF_MS) {
    throw new MideaError(saved.failMsg || 'Login da Midea falhou há pouco', saved.failCode ?? -4);
  }
  loggingIn ||= login()
    .then(async (s) => { await store.set(s); return s; })
    .catch(async (e) => { await store.set({ failedAt: Date.now(), failMsg: e.message, failCode: e.code, credKey }); throw e; })
    .finally(() => { loggingIn = null; });
  return loggingIn;
}

// Mensagens da Midea em português (algumas vêm em chinês)
const FRIENDLY = {
  65027: 'A conta Midea atingiu o limite de aparelhos conectados. Use uma conta só para o painel (veja o passo a passo) ou saia da conta em outros celulares.',
  3101: 'Login da Midea recusado. Confira MIDEA_ACCOUNT e MIDEA_PASSWORD.',
  3102: 'Login da Midea recusado. Confira MIDEA_ACCOUNT e MIDEA_PASSWORD.',
  3301: 'Login da Midea recusado. Confira MIDEA_ACCOUNT e MIDEA_PASSWORD.',
  7610: 'A Midea pediu para tentar mais tarde.',
};

// Chama a nuvem; se a sessão caiu (3004/3106/3144), refaz o login uma vez
async function call(store, endpoint, extra) {
  let s = await session(store);
  try {
    return { s, data: await request(s.api, endpoint, baseBody(extra, s), s) };
  } catch (e) {
    if (![3004, 3106, 3144].includes(e.code)) throw e;
    s = await session(store, true);
    return { s, data: await request(s.api, endpoint, baseBody(extra, s), s) };
  }
}

/* ---------- Protocolo do ar-condicionado (0xAC) ---------- */
const CRC8 = [
  0x00, 0x5E, 0xBC, 0xE2, 0x61, 0x3F, 0xDD, 0x83, 0xC2, 0x9C, 0x7E, 0x20, 0xA3, 0xFD, 0x1F, 0x41,
  0x9D, 0xC3, 0x21, 0x7F, 0xFC, 0xA2, 0x40, 0x1E, 0x5F, 0x01, 0xE3, 0xBD, 0x3E, 0x60, 0x82, 0xDC,
  0x23, 0x7D, 0x9F, 0xC1, 0x42, 0x1C, 0xFE, 0xA0, 0xE1, 0xBF, 0x5D, 0x03, 0x80, 0xDE, 0x3C, 0x62,
  0xBE, 0xE0, 0x02, 0x5C, 0xDF, 0x81, 0x63, 0x3D, 0x7C, 0x22, 0xC0, 0x9E, 0x1D, 0x43, 0xA1, 0xFF,
  0x46, 0x18, 0xFA, 0xA4, 0x27, 0x79, 0x9B, 0xC5, 0x84, 0xDA, 0x38, 0x66, 0xE5, 0xBB, 0x59, 0x07,
  0xDB, 0x85, 0x67, 0x39, 0xBA, 0xE4, 0x06, 0x58, 0x19, 0x47, 0xA5, 0xFB, 0x78, 0x26, 0xC4, 0x9A,
  0x65, 0x3B, 0xD9, 0x87, 0x04, 0x5A, 0xB8, 0xE6, 0xA7, 0xF9, 0x1B, 0x45, 0xC6, 0x98, 0x7A, 0x24,
  0xF8, 0xA6, 0x44, 0x1A, 0x99, 0xC7, 0x25, 0x7B, 0x3A, 0x64, 0x86, 0xD8, 0x5B, 0x05, 0xE7, 0xB9,
  0x8C, 0xD2, 0x30, 0x6E, 0xED, 0xB3, 0x51, 0x0F, 0x4E, 0x10, 0xF2, 0xAC, 0x2F, 0x71, 0x93, 0xCD,
  0x11, 0x4F, 0xAD, 0xF3, 0x70, 0x2E, 0xCC, 0x92, 0xD3, 0x8D, 0x6F, 0x31, 0xB2, 0xEC, 0x0E, 0x50,
  0xAF, 0xF1, 0x13, 0x4D, 0xCE, 0x90, 0x72, 0x2C, 0x6D, 0x33, 0xD1, 0x8F, 0x0C, 0x52, 0xB0, 0xEE,
  0x32, 0x6C, 0x8E, 0xD0, 0x53, 0x0D, 0xEF, 0xB1, 0xF0, 0xAE, 0x4C, 0x12, 0x91, 0xCF, 0x2D, 0x73,
  0xCA, 0x94, 0x76, 0x28, 0xAB, 0xF5, 0x17, 0x49, 0x08, 0x56, 0xB4, 0xEA, 0x69, 0x37, 0xD5, 0x8B,
  0x57, 0x09, 0xEB, 0xB5, 0x36, 0x68, 0x8A, 0xD4, 0x95, 0xCB, 0x29, 0x77, 0xF4, 0xAA, 0x48, 0x16,
  0xE9, 0xB7, 0x55, 0x0B, 0x88, 0xD6, 0x34, 0x6A, 0x2B, 0x75, 0x97, 0xC9, 0x4A, 0x14, 0xF6, 0xA8,
  0x74, 0x2A, 0xC8, 0x96, 0x15, 0x4B, 0xA9, 0xF7, 0xB6, 0xE8, 0x0A, 0x54, 0xD7, 0x89, 0x6B, 0x35,
];
const crc8 = (bytes) => bytes.reduce((c, b) => CRC8[c ^ b], 0);
let seq = 0;

function finalize(frame) {
  seq = (seq + 1) & 0xff;
  frame[30] = seq;
  frame[frame.length - 2] = crc8(frame.slice(10, frame.length - 2));
  const sum = frame.slice(1, frame.length - 1).reduce((a, b) => a + b, 0);
  frame[frame.length - 1] = (-sum) & 0xff;
  return frame;
}

// Quadro genérico: cabeçalho + corpo + sequência + crc + soma
function frameOf(msgType, body) {
  const f = [0xAA, 0, 0xAC, 0, 0, 0, 0, 0, 0, msgType, ...body, 0, 0, 0];
  f[1] = f.length - 1;
  seq = (seq + 1) & 0xff;
  f[f.length - 3] = seq;
  f[f.length - 2] = crc8(f.slice(10, f.length - 2));
  f[f.length - 1] = (-f.slice(1, f.length - 1).reduce((a, b) => a + b, 0)) & 0xff;
  return f;
}
// Consumo instantâneo (mesma consulta do "Monitor de energia" do app)
const powerFrame = () => frameOf(0x03, [0x41, 0x21, 0x01, 0x44, 0x00, 0x01]);
function parsePower(p) {
  if (!p || p[0] !== 0xC1 || p[3] !== 0x44 || p.length < 19) return null;
  const [a, b, c] = [p[16], p[17], p[18]];
  const isBcd = [a, b, c].every((x) => (x >> 4) <= 9 && (x & 15) <= 9);
  const bcd = (x) => (x >> 4) * 10 + (x & 15);
  const w = isBcd ? (bcd(a) * 10000 + bcd(b) * 100 + bcd(c)) / 10 : ((a << 16) | (b << 8) | c) / 10;
  return w >= 0 && w < 20000 ? w : null;
}
const noPower = new Map(); // aparelhos que não respondem consumo: não pergunta de novo por 30 min

function statusFrame() {
  const f = new Array(33).fill(0);
  [0xAA, 0x20, 0xAC].forEach((b, i) => { f[i] = b; });
  f[9] = 0x03;
  [0x41, 0x81, 0x00, 0xFF, 0x03, 0xFF, 0x00, 0x02].forEach((b, i) => { f[10 + i] = b; });
  return finalize(f);
}

// Comando completo a partir do estado atual (a Midea exige mandar tudo de uma vez)
function setFrame(st) {
  const f = new Array(36).fill(0);
  [0xAA, 0x23, 0xAC].forEach((b, i) => { f[i] = b; });
  f[9] = 0x02;
  f[10] = 0x40;
  f[11] = (st.running ? 0x01 : 0) | 0x40; // liga/desliga + bipe de confirmação
  const t = Math.min(30, Math.max(16, Number(st.target)));
  const ti = Math.floor(t);
  f[12] = ((st.modeNum & 0x07) << 5) | ((ti - 16) & 0x0f) | (t - ti >= 0.5 ? 0x10 : 0);
  f[13] = st.fan & 0x7f;
  f[17] = 0x30 | (st.vswing ? 0x0c : 0) | (st.hswing ? 0x03 : 0);
  f[18] = (st.turboFan ? 0x20 : 0);
  f[19] = (st.dryer ? 0x04 : 0) | (st.purifier ? 0x20 : 0) | (st.eco ? 0x80 : 0);
  f[20] = (st.turbo ? 0x02 : 0) | (st.fahrenheit ? 0x04 : 0);
  return finalize(f);
}

// Lê a resposta 0xC0 (a partir do byte 0xC0)
function parseStatus(p) {
  if (!p || p[0] !== 0xC0 || p.length < 17) return null;
  const temp = (raw, dec) => {
    if (raw === 0 || raw === 0xff) return null;
    const v = (raw - 50) / 2;
    return Math.round((v < 0 ? v - dec : v + dec) * 10) / 10;
  };
  return {
    running: (p[1] & 0x01) !== 0,
    modeNum: (p[2] & 0xe0) >> 5,
    target: (p[2] & 0x0f) + 16 + ((p[2] & 0x10) ? 0.5 : 0),
    fan: p[3] & 0x7f,
    vswing: (p[7] & 0x0c) >> 2,
    hswing: p[7] & 0x03,
    turboFan: (p[8] & 0x20) !== 0,
    eco: (p[9] & 0x10) !== 0,
    purifier: (p[9] & 0x20) !== 0,
    dryer: (p[9] & 0x04) !== 0,
    turbo: (p[10] & 0x02) !== 0,
    fahrenheit: (p[10] & 0x04) !== 0,
    indoor: temp(p[11], 0.1 * (p[15] & 0x0f)),
  };
}

// Embrulha o quadro no pacote "LAN" (0x5A5A) que a nuvem repassa ao ar
const SIGN_KEY = 'xhdiwjnchekd4d512chdjx5d8e4c394D2D7S';
function lanPacket(applianceId, frame) {
  const p = Buffer.alloc(40 + frame.length);
  p.set([0x5a, 0x5a, 0x01, 0x11], 0);
  p.writeUInt16LE(p.length + 16, 4);
  p[6] = 0x20;
  const d = new Date();
  p.set([Math.floor(d.getUTCMilliseconds() / 10), d.getUTCSeconds(), d.getUTCMinutes(), d.getUTCHours(),
    d.getUTCDate(), d.getUTCMonth() + 1, d.getUTCFullYear() % 100, Math.floor(d.getUTCFullYear() / 100)], 12);
  p.writeBigUInt64LE(BigInt(applianceId), 20);
  p.set(frame, 40);
  const fp = crypto.createHash('md5').update(Buffer.concat([p, Buffer.from(SIGN_KEY)])).digest();
  return Buffer.concat([p, fp]);
}

// Manda um quadro e devolve a carga útil da resposta (a partir do 0xC0)
async function transparent(store, applianceId, frame) {
  let { s } = { s: await session(store) };
  const send = async (sess) => {
    const order = aesCbc(false, toCsv(lanPacket(applianceId, frame)), Buffer.from(sess.dataKey, 'utf8'), Buffer.from(sess.dataIv, 'utf8'));
    // este endpoint aceita só campos conhecidos (recusa appVNum etc.) e usa applianceCode
    const body = {
      appId: APP_ID, src: APP_ID, format: '2', clientType: '1', language: 'en_US', stamp: stamp(), deviceId: deviceId(),
      reqId: crypto.randomBytes(16).toString('hex'), uid: sess.uid || '',
      order, funId: '0000', applianceCode: String(applianceId),
    };
    return request(sess.api, '/v1/appliance/transparent/send', body, sess);
  };
  let data;
  try {
    data = await send(s);
  } catch (e) {
    if (![3004, 3106, 3144].includes(e.code)) throw e;
    s = await session(store, true);
    data = await send(s);
  }
  const reply = fromCsv(aesCbc(true, data.reply, Buffer.from(s.dataKey, 'utf8'), Buffer.from(s.dataIv, 'utf8')));
  if (reply.length < 50) throw new MideaError('Resposta curta do ar', -3);
  return reply.slice(40).slice(10);
}

const toPanel = (st, watts) => ({
  switch: st.running,
  temp_set: st.target,
  temp_current: st.indoor,
  mode: MODES[st.modeNum] || 'auto',
  fan_speed_enum: fanName(st.fan),
  swing: SWINGS[(st.vswing ? 1 : 0) + (st.hswing ? 2 : 0)],
  eco: !!st.eco,
  ...(watts !== undefined ? { power_w: watts } : {}),
});

async function readPower(store, id) {
  if (noPower.get(id) > Date.now()) return null;
  try {
    const w = parsePower(await transparent(store, id, powerFrame()));
    if (w === null) noPower.set(id, Date.now() + 30 * 60e3);
    return w;
  } catch (e) {
    if ([3101, 3102, 3301].includes(e.code)) throw e;
    noPower.set(id, Date.now() + 30 * 60e3);
    return null;
  }
}

/* ---------- Leitura de energia para a coleta agendada (energia-coleta.mjs) ---------- */
// Contador total do ar (kWh), no mesmo quadro de consumo; nem todo modelo informa
function parseTotal(p) {
  if (!p || p[0] !== 0xC1 || p[3] !== 0x44 || p.length < 8) return null;
  const b = [p[4], p[5], p[6], p[7]];
  const isBcd = b.every((x) => (x >> 4) <= 9 && (x & 15) <= 9);
  const v = isBcd
    ? b.reduce((acc, x) => acc * 100 + (x >> 4) * 10 + (x & 15), 0) / 100
    : (b[0] * 2 ** 24 + (b[1] << 16) + (b[2] << 8) + b[3]) / 100;
  return v > 0 && v < 1e6 ? v : null;
}

// Lista os ares da conta e lê o consumo de cada um: [{id, name, w, kwhTotal}]
export async function mideaEnergy() {
  if (!env('MIDEA_ACCOUNT') || !env('MIDEA_PASSWORD')) return [];
  const store = await kv();
  const { data } = await call(store, '/v1/appliance/user/list/get', {});
  const acs = (data.list || []).filter((d) => String(d.type).toLowerCase() === '0xac' || String(d.type) === '172');
  return Promise.all(acs.map(async (d) => {
    const id = String(d.id);
    try {
      const p = await transparent(store, id, powerFrame());
      return { id, name: d.name, w: parsePower(p), kwhTotal: parseTotal(p) };
    } catch (e) {
      if ([3101, 3102, 3301].includes(e.code)) throw e;
      return { id, name: d.name, w: null, error: e.message };
    }
  }));
}

/* ---------- Entrada ---------- */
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

  if (!env('MIDEA_ACCOUNT') || !env('MIDEA_PASSWORD')) {
    return json({ error: 'NOT_CONFIGURED', message: 'Defina MIDEA_ACCOUNT e MIDEA_PASSWORD no Netlify.' }, 503);
  }

  let body;
  try { body = await req.json(); } catch { return json({ error: 'BAD_REQUEST' }, 400); }
  const store = await kv();

  try {
    switch (body.action) {
      case 'discover': {
        const { s, data } = await call(store, '/v1/appliance/user/list/get', {});
        const list = (data.list || []).map((d) => {
          let sn = '';
          try { sn = d.sn ? aesCbc(true, d.sn, Buffer.from(s.dataKey, 'utf8'), Buffer.from(s.dataIv, 'utf8')) : ''; } catch { /* ignore */ }
          return {
            id: String(d.id), name: d.name, type: d.type, model: d.modelNumber || d.model || '',
            online: d.onlineStatus === undefined ? null : String(d.onlineStatus) === '1', sn: sn ? `…${sn.slice(-4)}` : '',
          };
        });
        // testa a leitura de cada ar, para mostrar na tela
        const devices = await Promise.all(list.map(async (d) => {
          if (String(d.type).toLowerCase() !== '0xac' && String(d.type) !== '172') return d;
          try {
            const st = parseStatus(await transparent(store, d.id, statusFrame()));
            if (!st) return { ...d, error: 'resposta inesperada' };
            return { ...d, status: toPanel(st, await readPower(store, d.id)) };
          } catch (e) { return { ...d, error: `${e.message} (${e.code})` }; }
        }));
        return json({ devices });
      }

      case 'status': {
        const ids = Array.isArray(body.ids) ? body.ids.filter((id) => ID_RE.test(String(id))).slice(0, 10) : [];
        const devices = await Promise.all(ids.map(async (id) => {
          try {
            const st = parseStatus(await transparent(store, id, statusFrame()));
            if (!st) return { id, error: 'resposta inesperada' };
            return { id, online: true, status: toPanel(st, await readPower(store, id)) };
          } catch (e) {
            if (e.code === 3101 || e.code === 3102 || e.code === 3301) throw e;
            return { id, online: false, error: `${e.message}` };
          }
        }));
        return json({ devices });
      }

      case 'command': {
        const { id, commands } = body;
        if (!ID_RE.test(String(id || '')) || !Array.isArray(commands) || !commands.length) return json({ error: 'BAD_REQUEST' }, 400);
        const st = parseStatus(await transparent(store, id, statusFrame()));
        if (!st) return json({ error: 'MIDEA_ERROR', message: 'Não consegui ler o estado do ar' }, 502);
        for (const c of commands) {
          if (c.code === 'switch' && typeof c.value === 'boolean') st.running = c.value;
          else if (c.code === 'temp_set' && typeof c.value === 'number') st.target = Math.min(30, Math.max(16, Math.round(c.value * 2) / 2));
          else if (c.code === 'mode' && MODE_NUM[c.value]) st.modeNum = MODE_NUM[c.value];
          else if (c.code === 'fan_speed_enum' && FAN_NUM[c.value]) st.fan = FAN_NUM[c.value];
          else if (c.code === 'swing' && SWINGS.includes(c.value)) { const i = SWINGS.indexOf(c.value); st.vswing = i & 1 ? 3 : 0; st.hswing = i & 2 ? 3 : 0; }
          else if (c.code === 'eco' && typeof c.value === 'boolean') st.eco = c.value;
        }
        const after = parseStatus(await transparent(store, id, setFrame(st)));
        return json({ ok: true, status: toPanel(after || st, await readPower(store, id)) });
      }

      default:
        return json({ error: 'UNKNOWN_ACTION' }, 400);
    }
  } catch (e) {
    console.error('midea', e);
    if (e.code === 3101 || e.code === 3102 || e.code === 3301) {
      return json({ error: 'MIDEA_LOGIN', message: `${FRIENDLY[e.code]} (${e.code})` }, 502);
    }
    const msg = FRIENDLY[e.code] || String(e.message || 'erro').slice(0, 100);
    return json({ error: 'MIDEA_ERROR', message: `${msg}${e.code !== undefined ? ` (${e.code})` : ''}` }, 502);
  }
};

export const config = { path: '/api/midea' };
