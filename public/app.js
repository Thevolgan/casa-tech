(() => {
  'use strict';

  const C = window.HOME_CONFIG;
  const $ = (s) => document.querySelector(s);
  const params = new URLSearchParams(location.search);
  const EDIT = params.has('editar');

  const ICONS = {
    bulb: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.6 10.8c.6.5 1 1.2 1.1 2V17h5v-1.2c.1-.8.5-1.5 1.1-2A6 6 0 0 0 12 3z"/></svg>',
    plug: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 2v6M15 2v6"/><path d="M6 8h12v4a6 6 0 0 1-12 0V8z"/><path d="M12 18v4"/></svg>',
    power: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 3v9"/><path d="M6.4 6.4a8 8 0 1 0 11.2 0"/></svg>',
    sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
    moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>',
    dinner: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 2v8M4 2v5a3 3 0 0 0 6 0V2M7 10v12"/><path d="M17 22V2c-2.5 1.5-4 4-4 8h4"/></svg>',
    film: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 4v16M17 4v16M3 9h4M3 15h4M17 9h4M17 15h4"/></svg>',
    link: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/></svg>',
    refresh: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-2.6-6.4L21 8"/><path d="M21 3v5h-5"/></svg>',
    gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
    snow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v20M4.2 7l15.6 10M4.2 17L19.8 7"/><path d="M9.5 4L12 6.5 14.5 4M9.5 20l2.5-2.5 2.5 2.5M3.3 10.2l3.4-.9-.9-3.4M20.7 13.8l-3.4.9.9 3.4M3.3 13.8l3.4.9-.9 3.4M20.7 10.2l-3.4-.9.9-3.4"/></svg>',
    flame: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22a7 7 0 0 0 7-7c0-4-3-6.5-4-10-1.5 2-2.2 3.5-2.5 5.5C11 9 10 8 9.5 6.5 7 9 5 11.5 5 15a7 7 0 0 0 7 7z"/></svg>',
    fan: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="2"/><path d="M12 10c-1-3 0-7 3-7 2.5 0 3 3 0 5.5M14 12c3-1 7 0 7 3 0 2.5-3 3-5.5 0M12 14c1 3 0 7-3 7-2.5 0-3-3 0-5.5M10 12c-3 1-7 0-7-3 0-2.5 3-3 5.5 0"/></svg>',
    drop: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/></svg>',
    auto: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 18L10 5h1l6 13M6.5 13h8"/><path d="M19 4v4M17 6h4"/></svg>',
    minus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M5 12h14"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
    door: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 21h16"/><path d="M6 21V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17"/><circle cx="14.5" cy="12" r=".9" fill="currentColor"/></svg>',
    doorOpen: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21h18"/><path d="M14 4h4a1 1 0 0 1 1 1v16"/><path d="M5 21V4.5L14 3v18"/><circle cx="11" cy="12" r=".9" fill="currentColor"/></svg>',
    battery: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="17" height="10" rx="2"/><path d="M22 11v2"/></svg>',
  };
  const MODE_ICON = { cold: 'snow', hot: 'flame', wind: 'fan', wet: 'drop', auto: 'auto' };
  const APP_NAMES = { mibo: 'Mibo Smart', midea: 'Midea', elgin: 'Elgin' };

  const isPlaceholder = (id) => !id || /^COLE_/i.test(id);
  // Aparelhos acionados pela Alexa (ponte /api/alexa): device = 'alexa', code = nome curto
  const ALEXA = 'alexa';
  const viaAlexa = (x) => x.device === ALEXA;
  // Aparelhos do Samsung SmartThings (ponte /api/smartthings): code = componente (main, switch1…)
  const viaST = (x) => x.via === 'smartthings';
  // Ares Midea pela nuvem do app SmartHome (ponte /api/midea): device = id do aparelho na Midea
  const viaMidea = (x) => x.via === 'midea';
  // localStorage pode estar bloqueado (aba privada, página incorporada): nunca quebra o app
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch { /* sem armazenamento */ } },
  };

  // Ar-condicionados (com os códigos padrão) e sensores
  const CLIMATES = (C.climates || []).map((a) => {
    const d = C.climateDefaults || {};
    return { tempDivisor: 1, min: 16, max: 30, ...d, ...a, codes: { swing: 'swing', eco: 'eco', watts: 'power_w', ...(d.codes || {}), ...(a.codes || {}) }, modes: a.modes || d.modes || [], fans: a.fans || d.fans || [] };
  });
  const SENSORS = C.sensors || [];
  const climateById = Object.fromEntries(CLIMATES.map((a) => [a.id, a]));
  const sensorById = Object.fromEntries(SENSORS.map((s) => [s.id, s]));

  const state = {
    floor: store.get('floor') || C.floors[0].id,
    devices: {},           // id -> { online, status: {code: value} }
    busy: new Set(),       // light ids aguardando resposta
    demo: params.has('demo') || [...C.lights, ...CLIMATES, ...SENSORS].filter((l) => !l.app && !viaAlexa(l)).every((l) => isPlaceholder(l.device)),
    pin: store.get('pin') || '',
    loading: false,
    lastError: null,
    updatedAt: 0,
    events: {},            // sensor id -> { count, last, times, day } aberturas de hoje
  };
  if (!C.floors.some((f) => f.id === state.floor)) state.floor = C.floors[0].id;

  const external = (l) => !!l.app; // controlada só por outro app (ex.: Mibo, Midea)
  const deviceIds = () => [...new Set([...C.lights, ...CLIMATES, ...SENSORS].filter((l) => !external(l) && !viaAlexa(l) && !viaST(l) && !viaMidea(l)).map((l) => l.device).filter((d) => !isPlaceholder(d)))];
  const mideaIds = () => [...new Set(CLIMATES.filter((a) => viaMidea(a) && !external(a)).map((a) => a.device).filter((d) => !isPlaceholder(d)))];
  const stDeviceIds = () => [...new Set(C.lights.filter(viaST).map((l) => l.device).filter((d) => !isPlaceholder(d)))];
  const lightById = Object.fromEntries(C.lights.map((l) => [l.id, l]));
  const floorById = Object.fromEntries(C.floors.map((f) => [f.id, f]));

  /* ---------------- API ---------------- */
  async function api(action, payload = {}, path = '/api/tuya') {
    const res = await fetch(path, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-app-pin': state.pin },
      body: JSON.stringify({ action, ...payload }),
    });
    let data = {};
    try { data = await res.json(); } catch { /* resposta não-JSON */ }
    if (!res.ok) {
      const err = new Error(data.message || data.error || `Erro ${res.status}`);
      err.status = res.status;
      err.code = data.error;
      throw err;
    }
    return data;
  }

  function enterDemo(reason) {
    if (state.demo) return;
    state.demo = true;
    seedDemo();
    toast(`Modo demonstração — ${reason}`);
  }

  // Consumo da tomada em watts (null se o aparelho não informa)
  function watts(l) {
    if (!l.power || !isOnline(l)) return null;
    const v = state.devices[l.device]?.status?.[l.power];
    if (typeof v !== 'number') return null;
    return isOn(l) ? v / (l.powerDivisor || 1) : 0;
  }
  const fmtW = (w) => w.toLocaleString('pt-BR', { maximumFractionDigits: w >= 100 ? 0 : 1 });

  function seedDemo() {
    C.lights.filter((l) => !external(l)).forEach((l, i) => {
      const d = (state.devices[l.device] ||= { online: true, status: {} });
      if (d.status[l.code] === undefined) d.status[l.code] = i % 3 === 1;
      if (l.power && d.status[l.power] === undefined) d.status[l.power] = 716;
    });
    CLIMATES.filter((a) => !external(a)).forEach((a, i) => {
      const d = (state.devices[a.device] ||= { online: true, status: {} });
      const c = a.codes;
      if (d.status[c.power] !== undefined) return;
      Object.assign(d.status, {
        [c.power]: i === 0, [c.temp]: (i === 0 ? 23 : 22) * a.tempDivisor,
        [c.current]: (i === 0 ? 25 : 27) * a.tempDivisor, [c.mode]: 'cold', [c.fan]: 'auto',
        [c.swing]: 'off', [c.eco]: false, [c.watts]: i === 0 ? 1011.5 : 2.1,
      });
    });
    SENSORS.filter((s) => !external(s)).forEach((s) => {
      const d = (state.devices[s.device] ||= { online: true, status: {} });
      if (s.battery && d.status[s.battery] === undefined) d.status[s.battery] = 87;
      if (state.events[s.id]) return;
      const now = Date.now(), day = startOfDay();
      const times = [42 * 60e3, 3.2 * 3600e3, 7.5 * 3600e3].map((m) => now - m).filter((t) => t >= day);
      state.events[s.id] = { count: times.length, last: times[0] || null, times, day };
    });
  }

  async function refresh({ silent = false } = {}) {
    if (state.demo) { render(); return; }
    if (state.loading || state.busy.size || Object.keys(pending).length) return;
    const ids = deviceIds();
    const hasAlexa = [...C.lights, ...SENSORS].some(viaAlexa);
    const stIds = stDeviceIds();
    const mIds = mideaIds();
    if (!ids.length && !hasAlexa && !stIds.length && !mIds.length) return;
    state.loading = true;
    if (!silent) $('#btnRefresh').classList.add('spin');
    try {
      if (ids.length) {
        const { devices } = await api('status', { ids });
        devices.forEach((d) => {
          if (d.error) state.devices[d.id] = { online: false, status: state.devices[d.id]?.status || {}, error: d.error };
          else state.devices[d.id] = { online: d.online, status: d.status };
        });
        await refreshEvents();
      }
      if (hasAlexa) await refreshAlexa();
      if (stIds.length) await refreshST(stIds);
      if (mIds.length) await refreshMidea(mIds);
      state.lastError = null;
      state.updatedAt = Date.now();
      hideBanner();
      if (state.stMsg || state.mideaMsg) showBanner(state.stMsg || state.mideaMsg, true);
    } catch (e) {
      handleApiError(e);
    } finally {
      state.loading = false;
      $('#btnRefresh').classList.remove('spin');
      render();
    }
  }

  function handleApiError(e) {
    state.lastError = e;
    if (e.status === 401) {
      showBanner('Digite o PIN de acesso em Ajustes ⚙️', true);
      openSheet();
    } else if (e.status === 404 || e.status === 405) {
      enterDemo('a função /api/tuya não está disponível aqui (rode no Netlify).');
    } else if (e.code === 'NOT_CONFIGURED') {
      showBanner(e.message, true);
    } else {
      showBanner(`Não foi possível falar com a nuvem: ${e.message}`, true);
    }
  }

  /* ------------- Estado das luzes ------------- */
  const isOn = (l) => !external(l) && state.devices[l.device]?.status?.[l.code] === true;
  const isOnline = (l) => state.demo || state.devices[l.device]?.online !== false;
  const known = (l) => state.demo || typeof state.devices[l.device]?.status?.[l.code] === 'boolean';

  async function setLights(lights, value) {
    lights = lights.filter((l) => !external(l) && (state.demo || (isOnline(l) && !isPlaceholder(l.device))));
    // Alexa: luz sem gatilho próprio para apagar (offViaGroup) usa o do grupo ("terreo_off"),
    // que apaga todas as luzes do grupo juntas
    const viaGroup = (l) => !value && viaAlexa(l) && l.group && l.offViaGroup;
    if (!value) {
      const groups = new Set(lights.filter(viaGroup).map((l) => l.group));
      C.lights.filter((l) => viaAlexa(l) && groups.has(l.group) && !lights.includes(l)).forEach((l) => lights.push(l));
      const sendGroup = new Set(lights.filter(viaGroup).map((l) => l.group));
      lights.forEach((l) => { l._g = viaAlexa(l) && sendGroup.has(l.group) ? l.group : null; });
    } else lights.forEach((l) => { l._g = null; });
    if (!lights.length) return;

    // Atualização otimista
    const previous = lights.map((l) => [l, state.devices[l.device]?.status?.[l.code]]);
    lights.forEach((l) => {
      const d = (state.devices[l.device] ||= { online: true, status: {} });
      d.status[l.code] = value;
      state.busy.add(l.id);
    });
    haptic();
    render();

    if (state.demo) {
      await new Promise((r) => setTimeout(r, 250));
      lights.forEach((l) => state.busy.delete(l.id));
      render();
      return;
    }

    // Agrupa por dispositivo para mandar um único comando por interruptor;
    // luzes da Alexa vão uma a uma (cada uma tem a sua rotina)
    const keyOf = (l) => (viaAlexa(l) ? `${ALEXA}:${l._g ? `grupo:${l._g}` : l.code}` : viaST(l) ? `st:${l.device}` : l.device);
    const tasks = {};
    const stCmds = {};
    lights.forEach((l) => {
      if (l._g) {
        const members = C.lights.filter((x) => viaAlexa(x) && x.group === l._g).map((x) => x.code);
        tasks[keyOf(l)] = () => api('set', { id: l._g, on: false, members }, '/api/alexa');
      } else if (viaAlexa(l)) tasks[keyOf(l)] = () => api('set', { id: l.code, on: value }, '/api/alexa');
      else if (viaST(l)) {
        const list = (stCmds[l.device] ||= []);
        list.push({ component: l.code, on: value });
        tasks[keyOf(l)] = () => api('command', { id: l.device, commands: list }, '/api/smartthings');
      } else {
        const t = (tasks[l.device] ||= { commands: [] });
        t.commands.push({ code: l.code, value });
      }
    });
    const keys = Object.keys(tasks);
    const results = await Promise.allSettled(keys.map((k) =>
      typeof tasks[k] === 'function' ? tasks[k]() : api('command', { id: k, commands: tasks[k].commands })));
    const failed = new Set();
    results.forEach((r, i) => { if (r.status === 'rejected') failed.add(keys[i]); });

    previous.forEach(([l, prev]) => {
      state.busy.delete(l.id);
      if (failed.has(keyOf(l))) state.devices[l.device].status[l.code] = prev;
    });
    if (failed.size) {
      const err = results.find((r) => r.status === 'rejected').reason;
      if (err.status === 401) handleApiError(err);
      else toast(`Falhou: ${err.message}`);
    }
    render();
    // confirma estado real alguns segundos depois
    clearTimeout(setLights.t);
    setLights.t = setTimeout(() => refresh({ silent: true }), 2500);
  }

  const miboMsg = (l) => toast(`${l ? l.name + ': ' : ''}esta luz só é controlada pelo app Mibo Smart`);

  function toggleLights(lights) {
    if (!lights.length) return;
    if (lights.every(external)) { miboMsg(lights.length === 1 ? lights[0] : null); return; }
    lights = lights.filter((l) => !external(l));
    const anyOn = lights.some(isOn);
    setLights(lights, !anyOn);
  }

  const extMsg = (x) => toast(`${x.name}: só pelo app ${APP_NAMES[x.app] || x.app}`);

  /* ------------- Ar-condicionado ------------- */
  const acSt = (a) => state.devices[a.device]?.status || {};
  const acOnline = (a) => state.demo || state.devices[a.device]?.online !== false;
  const acKnown = (a) => state.demo || typeof acSt(a)[a.codes.power] === 'boolean';
  const acOn = (a) => !external(a) && acSt(a)[a.codes.power] === true;
  const acNum = (a, code) => { const v = acSt(a)[code]; return typeof v === 'number' ? v / a.tempDivisor : null; };
  const acTemp = (a) => acNum(a, a.codes.temp);
  const acCurrent = (a) => acNum(a, a.codes.current);
  const optLabel = (list, v) => (list.find(([k]) => k === v) || [null, v ?? '—'])[1];

  // Monta os comandos a partir de { power, temp, mode, fan }
  function acPatch(a, o) {
    const p = {};
    if (o.power !== undefined) p[a.codes.power] = !!o.power;
    if (o.temp !== undefined) p[a.codes.temp] = Math.round(Math.min(a.max, Math.max(a.min, o.temp)) * a.tempDivisor);
    if (o.mode !== undefined && a.codes.mode) p[a.codes.mode] = o.mode;
    if (o.fan !== undefined && a.codes.fan) p[a.codes.fan] = o.fan;
    if (o.swing !== undefined) p[a.codes.swing] = o.swing;
    if (o.eco !== undefined) p[a.codes.eco] = !!o.eco;
    return p;
  }

  // Comandos do ar são agrupados por 0,6 s (ex.: tocar várias vezes no "+")
  const pending = {};
  function acSet(a, o) {
    if (external(a)) { extMsg(a); return; }
    if (!state.demo && (isPlaceholder(a.device) || !acOnline(a))) { toast(`${a.name}: ${isPlaceholder(a.device) ? 'cole o ID em config.js' : 'offline'}`); return; }
    const patch = acPatch(a, o);
    const d = (state.devices[a.device] ||= { online: true, status: {} });
    const p = (pending[a.device] ||= { prev: { ...d.status }, cmds: {} });
    Object.assign(d.status, patch);
    Object.assign(p.cmds, patch);
    haptic();
    render();
    clearTimeout(p.t);
    p.t = setTimeout(() => flushAc(a), 600);
  }

  async function flushAc(a) {
    const p = pending[a.device];
    delete pending[a.device];
    if (!p || state.demo) return;
    state.busy.add(a.id);
    render();
    try {
      const commands = Object.entries(p.cmds).map(([code, value]) => ({ code, value }));
      if (viaMidea(a)) {
        const r = await api('command', { id: a.device, commands: commands.map((c) => (c.code === a.codes.temp ? { ...c, value: c.value / a.tempDivisor } : c)) }, '/api/midea');
        if (r.status) state.devices[a.device] = { online: true, status: r.status };
      } else {
        await api('command', { id: a.device, commands });
      }
    } catch (e) {
      state.devices[a.device].status = p.prev;
      if (e.status === 401) handleApiError(e); else toast(`${a.name}: falhou (${e.message})`);
    }
    state.busy.delete(a.id);
    render();
    clearTimeout(setLights.t);
    setLights.t = setTimeout(() => refresh({ silent: true }), 2500);
  }

  /* ------------- Sensores (só avisam que a porta FOI aberta) ------------- */
  const senSt = (s) => state.devices[s.device]?.status || {};
  const sensorOnline = (s) => state.demo || state.devices[s.device]?.online !== false;
  const startOfDay = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d.getTime(); };
  const hhmm = (t) => new Date(t).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  // aberturas de hoje (zera sozinho na virada do dia)
  const todays = (s) => {
    const e = state.events[s.id];
    if (!e) return null;
    if (e.day === startOfDay()) return e;
    return { count: 0, last: e.last, times: [], day: startOfDay() };
  };
  const RECENT_MS = 5 * 60e3;
  const recent = (s) => { const e = state.events[s.id]; return !!e?.last && Date.now() - e.last < RECENT_MS; };

  async function refreshEvents() {
    const list = SENSORS.filter((s) => !external(s) && !viaAlexa(s) && !isPlaceholder(s.device));
    await Promise.all(list.map(async (s) => {
      try {
        const r = await api('events', { id: s.device, code: s.code, since: startOfDay(), values: s.values || ['true'] });
        const prev = state.events[s.id];
        if (prev?.last && r.last && r.last > prev.last) { toast(`${s.name} foi aberta às ${hhmm(r.last)}`); haptic(); }
        state.events[s.id] = { ...r, day: startOfDay() };
      } catch { /* mantém o último histórico conhecido */ }
    }));
  }

  // Midea: estado real dos ares (ligado, temperatura desejada e ambiente)
  async function refreshMidea(ids) {
    try {
      const { devices } = await api('status', { ids }, '/api/midea');
      state.mideaMsg = null;
      devices.forEach((d) => {
        if (pending[d.id]) return; // não sobrescreve um ajuste ainda não enviado
        if (d.error) state.devices[d.id] = { online: false, status: state.devices[d.id]?.status || {}, error: d.error };
        else state.devices[d.id] = { online: d.online, status: d.status };
      });
    } catch (e) {
      if (e.status === 401) throw e;
      state.mideaMsg = `Ares Midea: ${e.message}`;
      ids.forEach((id) => { state.devices[id] = { online: false, status: state.devices[id]?.status || {} }; });
    }
  }

  // SmartThings: estado real das teclas (componentes com "switch")
  async function refreshST(ids) {
    try {
      const { devices } = await api('status', { ids }, '/api/smartthings');
      state.stMsg = null;
      devices.forEach((d) => {
        if (d.error) state.devices[d.id] = { online: false, status: state.devices[d.id]?.status || {}, error: d.error };
        else state.devices[d.id] = { online: d.online, status: d.status };
      });
    } catch (e) {
      if (e.status === 401) throw e;
      state.stMsg = e.code === 'ST_NOT_CONNECTED' || e.code === 'NOT_CONFIGURED' ? e.message : `SmartThings: ${e.message}`;
      ids.forEach((id) => { state.devices[id] = { online: false, status: state.devices[id]?.status || {} }; });
    }
  }

  // Ponte Alexa: estado das luzes (último comando enviado) e aberturas registradas
  async function refreshAlexa() {
    try {
      const r = await api('state', {}, '/api/alexa');
      const d = (state.devices[ALEXA] ||= { online: true, status: {} });
      d.online = true;
      C.lights.filter(viaAlexa).forEach((l) => {
        if (typeof r.lights?.[l.code] === 'boolean') d.status[l.code] = r.lights[l.code];
      });
      const day = startOfDay();
      SENSORS.filter(viaAlexa).forEach((s) => {
        const all = r.events?.[s.code] || [];
        const times = all.filter((t) => t >= day);
        const prev = state.events[s.id];
        const last = all[0] || null;
        if (prev?.last && last && last > prev.last) { toast(`${s.name} foi aberta às ${hhmm(last)}`); haptic(); }
        state.events[s.id] = { count: times.length, last, times, day };
      });
    } catch (e) {
      if (e.status === 401) throw e;
      const d = (state.devices[ALEXA] ||= { online: true, status: {} });
      if (e.status === 404 || e.status === 405) d.online = false;
    }
  }

  // Demonstração: registra uma abertura agora
  function simulateOpen(s) {
    const e = todays(s) || { count: 0, times: [], day: startOfDay() };
    const now = Date.now();
    state.events[s.id] = { count: e.count + 1, last: now, times: [now, ...e.times], day: startOfDay() };
    toast(`${s.name} foi aberta às ${hhmm(now)}`);
    render();
  }

  function ago(t) {
    const s = Math.round((Date.now() - t) / 1000);
    return s < 60 ? 'agora' : s < 3600 ? `há ${Math.round(s / 60)} min` : `há ${Math.round(s / 3600)} h`;
  }

  function resolveIds(ids, includePlugs) {
    if (!ids) return [];
    if (ids.includes('*')) return C.lights.filter((l) => includePlugs || l.type !== 'plug');
    return ids.map((id) => lightById[id]).filter(Boolean);
  }

  // Como a casa estava antes de cada cena (para desfazer no 2º toque)
  const sceneSnaps = {};

  async function runScene(scene) {
    if (sceneActive(scene)) return undoScene(scene);
    const on = resolveIds(scene.on, scene.includePlugs);
    const off = resolveIds(scene.off, scene.includePlugs).filter((l) => !on.includes(l));
    const { acOff, acOnList } = sceneAcs(scene);
    sceneSnaps[scene.id] = {
      lights: [...on, ...off].filter((l) => !external(l) && known(l)).map((l) => [l, isOn(l)]),
      acs: [...acOff, ...acOnList.map(([a]) => a)].filter((a) => acKnown(a)).map((a) => [a, { power: acOn(a), ...(acTemp(a) != null ? { temp: acTemp(a) } : {}) }]),
    };
    acOff.forEach((a) => acSet(a, { power: false }));
    acOnList.forEach(([a, o]) => acSet(a, { power: true, ...o }));
    await Promise.all([on.length && setLights(on, true), off.length && setLights(off, false)]);
    toast(`Cena “${scene.name}” ativada · toque de novo para desfazer`);
  }

  // 2º toque: volta ao que estava antes da cena (ou, sem esse registro, desliga o que a cena ligou)
  async function undoScene(scene) {
    const snap = sceneSnaps[scene.id];
    delete sceneSnaps[scene.id];
    let backOn = [], backOff = [];
    if (snap) {
      snap.lights.forEach(([l, was]) => (was ? backOn : backOff).push(l));
      snap.acs.forEach(([a, was]) => acSet(a, was));
    } else {
      backOff = resolveIds(scene.on, scene.includePlugs);
      sceneAcs(scene).acOnList.forEach(([a]) => acSet(a, { power: false }));
    }
    backOn = backOn.filter((l) => !isOn(l));
    backOff = backOff.filter((l) => isOn(l));
    if (!backOn.length && !backOff.length && !(snap?.acs.length) && !sceneAcs(scene).acOnList.length) {
      toast(`Cena “${scene.name}”: nada para desfazer`);
      return;
    }
    await Promise.all([backOn.length && setLights(backOn, true), backOff.length && setLights(backOff, false)]);
    toast(`Cena “${scene.name}” desativada`);
  }

  function sceneAcs(s) {
    const acOnList = Object.entries(s.acOn || {}).map(([id, o]) => [climateById[id], o || {}]).filter(([a]) => a && !external(a));
    const onIds = acOnList.map(([a]) => a.id);
    const offSrc = s.acOff ? (s.acOff.includes('*') ? CLIMATES : s.acOff.map((id) => climateById[id])) : [];
    const acOff = offSrc.filter((a) => a && !external(a) && !onIds.includes(a.id));
    return { acOff, acOnList };
  }

  /* ---------------- Render ---------------- */
  function render() {
    renderHeader();
    renderTabs();
    renderPlan();
    renderScenes();
    renderLights();
    renderClimate();
  }

  function greeting() {
    const h = new Date().getHours();
    const g = h < 5 ? 'Boa noite' : h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite';
    return C.ownerName ? `${g}, ${C.ownerName}` : g;
  }

  function renderHeader() {
    $('#homeName').textContent = C.homeName;
    $('#greeting').textContent = greeting();
    const d = new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
    $('#summary').textContent = d.charAt(0).toUpperCase() + d.slice(1);

    // Resumo em blocos: luzes, clima e porta (de toda a casa)
    const lamps = C.lights.filter((l) => l.type !== 'plug' && !external(l));
    const onCount = lamps.filter(isOn).length;
    const tiles = [`
      <button type="button" class="stat ${onCount ? 'lit' : ''}" data-stat="lights">
        <span class="stat-ico">${ICONS.bulb}</span>
        <span class="stat-val">${onCount}<small>/${lamps.length}</small></span>
        <span class="stat-lbl">${onCount === 1 ? 'Luz acesa' : 'Luzes acesas'}</span>
      </button>`];

    const acsAll = CLIMATES.filter((a) => !external(a));
    if (acsAll.length) {
      const on = acsAll.filter(acOn);
      const first = on[0] || acsAll[0];
      const m = on[0] ? acSt(on[0])[on[0].codes.mode] : '';
      const t = on[0] ? acTemp(on[0]) : null;
      const val = !on.length ? 'Off' : on.length === 1 && t != null ? `${t}°` : `${on.length}<small> ligados</small>`;
      const lbl = !on.length ? 'Ares desligados' : on.length === 1 ? on[0].name : 'Ares ligados';
      tiles.push(`
      <button type="button" class="stat ${on.length ? `cool mode-${esc(m)}` : ''}" data-stat="ac" data-ac="${first.id}">
        <span class="stat-ico">${ICONS[(on.length && MODE_ICON[m]) || 'snow']}</span>
        <span class="stat-val">${val}</span>
        <span class="stat-lbl">${esc(lbl)}</span>
      </button>`);
    }

    const sens = SENSORS.filter((x) => !external(x));
    if (sens.length) {
      const s0 = sens.find(recent) || sens.slice().sort((a, b) => (todays(b)?.last || 0) - (todays(a)?.last || 0))[0];
      const e = todays(s0);
      const total = sens.reduce((n, x) => n + (todays(x)?.count || 0), 0);
      const val = e ? `${total}<small>× hoje</small>` : '—';
      const lbl = !e ? s0.name : e.last && e.count ? `Última às ${hhmm(e.last)}` : 'Nenhuma abertura';
      tiles.push(`
      <button type="button" class="stat ${recent(s0) ? 'alarm' : e ? 'safe' : ''}" data-stat="door" data-sensor="${s0.id}">
        <span class="stat-ico">${recent(s0) ? ICONS.doorOpen : ICONS.door}</span>
        <span class="stat-val">${val}</span>
        <span class="stat-lbl">${esc(lbl)}</span>
      </button>`);
    }
    const st = $('#stats');
    st.style.setProperty('--n', tiles.length);
    st.innerHTML = tiles.join('');
    renderStatus();
  }

  function renderStatus() {
    const el = $('#status');
    let cls = 'ok', txt;
    if (state.demo) { cls = 'demo'; txt = 'Modo demonstração'; }
    else if (!state.pin) { cls = 'err'; txt = 'Toque para digitar o PIN'; }
    else if (state.lastError) { cls = 'err'; txt = 'Sem conexão com a nuvem'; }
    else if (!state.updatedAt) { cls = 'loading'; txt = 'Conectando…'; }
    else {
      const s = Math.round((Date.now() - state.updatedAt) / 1000);
      txt = `Conectado · ${s < 20 ? 'agora' : s < 90 ? `há ${s} s` : `há ${Math.round(s / 60)} min`}`;
    }
    el.className = `status ${cls}`;
    $('#statusText').textContent = txt;
  }

  function renderTabs() {
    const el = $('#floorTabs');
    el.innerHTML = C.floors.map((f) => {
      const n = C.lights.filter((l) => l.floor === f.id && isOn(l)).length;
      return `<button class="tab" role="tab" data-floor="${f.id}" aria-selected="${f.id === state.floor}">${esc(f.name)}${n ? `<span class="count" aria-label="${n} acesa(s)">${n}</span>` : ''}</button>`;
    }).join('');
  }

  /* ---- Geometria da planta: coordenadas em METROS, como no projeto ---- */
  function geometry(f) {
    const size = f.size || { w: 100, h: 64 };
    const b = f.bounds || { x: 0, y: 0, w: size.w, h: size.h };
    // Plantas "em pé" são giradas 90° (frente da casa à esquerda) para caber melhor na tela
    const rot = f.rotate === 'none' ? false : f.rotate === 'ccw' ? true : b.h > b.w;
    const vw = rot ? b.h : b.w, vh = rot ? b.w : b.h;
    const K = 100 / vw; // desenhamos sempre numa largura de 100
    const T = ([x, y]) => (rot ? [(y - b.y) * K, (b.x + b.w - x) * K] : [(x - b.x) * K, (y - b.y) * K]);
    const inv = (X, Y) => (rot ? [b.x + b.w - Y / K, b.y + X / K] : [b.x + X / K, b.y + Y / K]);
    const matrix = rot ? `matrix(0,${-K},${K},0,${-K * b.y},${K * (b.x + b.w)})` : `matrix(${K},0,0,${K},${-K * b.x},${-K * b.y})`;
    return { size, b, rot, K, T, inv, matrix, W: 100, H: vh * K };
  }
  const roomPoints = (r) => r.points || [[r.x, r.y], [r.x + r.w, r.y], [r.x + r.w, r.y + r.h], [r.x, r.y + r.h]];
  const bboxOf = (pts) => {
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    const x = Math.min(...xs), y = Math.min(...ys);
    return { x, y, w: Math.max(...xs) - x, h: Math.max(...ys) - y };
  };
  const ptsAttr = (pts) => pts.map((p) => p.map((n) => n.toFixed(2)).join(',')).join(' ');

  function stairsLines(r, T) {
    const bb = bboxOf(roomPoints(r));
    const alongY = bb.h >= bb.w;
    const len = alongY ? bb.h : bb.w;
    const n = Math.max(3, Math.round(len / 0.28));
    let d = '';
    for (let i = 1; i < n; i++) {
      const t = (len * i) / n;
      const a = alongY ? [bb.x, bb.y + t] : [bb.x + t, bb.y];
      const c = alongY ? [bb.x + bb.w, bb.y + t] : [bb.x + t, bb.y + bb.h];
      const [x1, y1] = T(a), [x2, y2] = T(c);
      d += `M${x1.toFixed(2)} ${y1.toFixed(2)}L${x2.toFixed(2)} ${y2.toFixed(2)}`;
    }
    return `<path class="stairs-line" d="${d}"/>`;
  }

  /* ---------- Carrossel de andares ---------- */
  function floorSVG(f) {
    const g = geometry(f);
    const { T, W, H } = g;
    const lights = C.lights.filter((l) => l.floor === f.id);
    const roomLights = (rid) => lights.filter((l) => l.room === rid);
    const roomGeo = {};
    const hasImg = !!f.image;

    const rooms = f.rooms.map((r) => {
      const pts = roomPoints(r).map(T);
      const bb = bboxOf(pts);
      roomGeo[r.id] = bb;
      const ls = roomLights(r.id);
      const on = ls.some(isOn);
      const busy = ls.some((l) => state.busy.has(l.id));
      const ext = ls.length > 0 && ls.every(external);
      const [lx, ly] = r.labelAt ? T(r.labelAt) : [bb.x + 1.3, bb.y + 3.4];
      const cls = ['room', r.kind && `kind-${r.kind}`, ls.length && 'has-lights', ext && 'external', on && 'on', busy && 'busy'].filter(Boolean).join(' ');
      return `
        <g class="${cls}" data-room="${r.id}" data-floor-id="${f.id}">
          <polygon class="room-floor" points="${ptsAttr(pts)}"/>
          ${r.kind === 'stairs' && !hasImg ? stairsLines(r, T) : ''}
          <polygon class="room-glow" points="${ptsAttr(pts)}" fill="url(#glow)"/>
          <text class="room-label" x="${lx.toFixed(2)}" y="${ly.toFixed(2)}">${esc(r.name)}</text>
        </g>`;
    }).join('');

    const outline = f.outline || [[0, 0], [g.size.w, 0], [g.size.w, g.size.h], [0, g.size.h]];
    const walls = hasImg ? '' : `<polygon class="walls" points="${ptsAttr(outline.map(T))}"/>`;

    const bulbs = lights.map((l) => {
      // spots: vários pontos acionados pela mesma tecla (ligados por um tracejado)
      let pts;
      if (Array.isArray(l.spots) && l.spots.length) pts = l.spots.map(T);
      else if (l.x !== undefined && l.y !== undefined) pts = [T([l.x, l.y])];
      else if (roomGeo[l.room]) {
        const bb = roomGeo[l.room];
        const siblings = roomLights(l.room).filter((s) => s.x === undefined && !s.spots);
        const idx = siblings.indexOf(l), n = siblings.length;
        pts = [[bb.x + (bb.w * (idx + 1)) / (n + 1), bb.y + bb.h / 2 + 1.2]];
      } else return '';
      const cls = ['bulb', external(l) && 'external', isOn(l) && 'on', !external(l) && !isOnline(l) && 'offline'].filter(Boolean).join(' ');
      let link = '';
      if (pts.length > 1) {
        const bb = bboxOf(pts), m = 2.6;
        link = `<rect class="link" x="${(bb.x - m).toFixed(2)}" y="${(bb.y - m).toFixed(2)}" width="${(bb.w + 2 * m).toFixed(2)}" height="${(bb.h + 2 * m).toFixed(2)}" rx="1.2"/>`;
      }
      return `
        <g class="${cls}" data-light="${l.id}">
          ${link}
          ${pts.map(([x, y]) => `
          <circle class="hit" cx="${x}" cy="${y}" r="5"/>
          <circle class="halo" cx="${x}" cy="${y}" r="6" fill="url(#halo)"/>
          <circle class="dot" cx="${x}" cy="${y}" r="1.5"/>`).join('')}
        </g>`;
    }).join('');

    // Ar-condicionado: pílula com a temperatura
    const acMarks = CLIMATES.filter((a) => a.floor === f.id && a.x !== undefined).map((a) => {
      const [x, y] = T([a.x, a.y]);
      const on = acOn(a), t = acTemp(a), m = acSt(a)[a.codes.mode];
      const txt = external(a) ? 'Midea' : on && t != null ? `${t}°` : 'off';
      const cls = ['ac-mark', on && 'on', on && `mode-${m}`, external(a) && 'external', !external(a) && !acOnline(a) && 'offline'].filter(Boolean).join(' ');
      return `
        <g class="${cls}" data-ac="${a.id}" transform="translate(${x.toFixed(2)} ${y.toFixed(2)})">
          <circle class="hit" r="5"/>
          <circle class="wave" r="3.4"/>
          <rect class="pill" x="-5.2" y="-2.5" width="10.4" height="5" rx="2.5"/>
          <path class="glyph" d="M-2.9 -1.5V1.5M-4.2 -.75L-1.6 .75M-4.2 .75L-1.6 -.75"/>
          <text class="val" x="1.1" y=".95">${txt}</text>
        </g>`;
    }).join('');

    // Sensor de porta
    const doorMarks = SENSORS.filter((s) => s.floor === f.id && s.x !== undefined).map((s) => {
      const [x, y] = T([s.x, s.y]);
      const e = todays(s);
      const cls = ['door-mark', recent(s) && 'open', !e && 'unknown'].filter(Boolean).join(' ');
      const badge = e && e.count ? `<g class="count"><circle cx="2.3" cy="-2.1" r="1.45"/><text x="2.3" y="-1.45">${e.count > 99 ? '99' : e.count}</text></g>` : '';
      return `
        <g class="${cls}" data-sensor="${s.id}" transform="translate(${x.toFixed(2)} ${y.toFixed(2)})">
          <circle class="hit" r="4.5"/>
          <circle class="pulse" r="2.6"/>
          <circle class="base" r="2.3"/>
          <path class="glyph" d="M-.9 1.1V-1.2L.9 -1.5V1.1M-1.3 1.1H1.3"/>
          ${badge}
        </g>`;
    }).join('');

    const img = hasImg
      ? `<image href="${esc(f.image)}" x="0" y="0" width="${g.size.w}" height="${g.size.h}" preserveAspectRatio="none" transform="${g.matrix}"/>`
      : `<rect class="lawn" x="-4" y="-4" width="${W + 8}" height="${(H + 8).toFixed(2)}" rx="3"/>
         <rect x="0" y="0" width="${W}" height="${H.toFixed(2)}" fill="url(#grid)"/>`;
    const pad = hasImg ? 0 : 4;

    return `
      <svg class="plan-svg ${hasImg ? 'has-image' : ''} ${EDIT ? 'flat' : ''}" data-plan="${f.id}"
           viewBox="${-pad} ${-pad} ${W + 2 * pad} ${(H + 2 * pad).toFixed(2)}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Planta ${esc(f.name)}">
        ${img}
        ${rooms}
        ${walls}
        ${bulbs}
        ${doorMarks}
        ${acMarks}
        <g class="edit-layer"></g>
      </svg>`;
  }

  const SVG_DEFS = `
    <svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
      <radialGradient id="glow" cx="50%" cy="55%" r="65%">
        <stop offset="0%" stop-color="#ffd27a" stop-opacity=".95"/>
        <stop offset="45%" stop-color="#ffb347" stop-opacity=".55"/>
        <stop offset="100%" stop-color="#ff9f43" stop-opacity=".08"/>
      </radialGradient>
      <radialGradient id="halo">
        <stop offset="0%" stop-color="#fff2c2" stop-opacity="1"/>
        <stop offset="100%" stop-color="#ffb347" stop-opacity="0"/>
      </radialGradient>
      <pattern id="grid" width="4" height="4" patternUnits="userSpaceOnUse">
        <path d="M4 0H0V4" fill="none" stroke="rgba(255,255,255,.05)" stroke-width=".2"/>
      </pattern>
      <pattern id="hatch" width="1.6" height="1.6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <path d="M0 0V1.6" stroke="rgba(169,163,234,.35)" stroke-width=".35"/>
      </pattern>
    </defs></svg>`;

  const floorIndex = () => Math.max(0, C.floors.findIndex((f) => f.id === state.floor));

  function renderPlan() {
    const stage = $('#planStage');
    let track = stage.querySelector('.plan-track');
    if (!track) {
      stage.innerHTML = `${SVG_DEFS}
        <div class="plan-track">${C.floors.map((f) => `<div class="plan-slide" data-slide="${f.id}"></div>`).join('')}</div>`;
      track = stage.querySelector('.plan-track');
      track.style.transform = `translateX(${-floorIndex() * 100}%)`;
    }
    C.floors.forEach((f) => {
      const slide = track.querySelector(`[data-slide="${f.id}"]`);
      slide.innerHTML = floorSVG(f);
      slide.setAttribute('aria-hidden', String(f.id !== state.floor));
    });
    if (!drag?.active) track.style.transform = `translateX(${-floorIndex() * 100}%)`;
  }

  function goFloor(i) {
    i = Math.max(0, Math.min(C.floors.length - 1, i));
    state.floor = C.floors[i].id;
    store.set('floor', state.floor);
    render();
  }

  // Arrastar para o lado troca de andar (como um carrossel)
  let drag = null, justSwiped = false;
  (() => {
    const stage = $('#planStage');
    const track = () => stage.querySelector('.plan-track');
    stage.addEventListener('pointerdown', (e) => {
      if (EDIT || (e.pointerType === 'mouse' && e.button !== 0)) return;
      if (drag?.active) end(e); // gesto anterior sem pointerup
      drag = { x: e.clientX, y: e.clientY, dx: 0, active: false, id: e.pointerId };
    });
    stage.addEventListener('pointermove', (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!drag.active) {
        if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy) * 1.2) {
          drag.active = true;
          track().classList.add('dragging');
          try { stage.setPointerCapture(e.pointerId); } catch { /* ok */ }
        } else if (Math.abs(dy) > 12) { drag = null; return; } else return;
      }
      const i = floorIndex();
      const atEdge = (i === 0 && dx > 0) || (i === C.floors.length - 1 && dx < 0);
      drag.dx = atEdge ? dx * 0.3 : dx;
      track().style.transform = `translateX(calc(${-i * 100}% + ${drag.dx}px))`;
    });
    const end = (e) => {
      if (!drag || (e.pointerId !== drag.id && e.type !== 'pointerdown')) return;
      const d = drag; drag = null;
      if (!d.active) return;
      track().classList.remove('dragging');
      justSwiped = true;
      setTimeout(() => (justSwiped = false), 60);
      const limit = stage.clientWidth * 0.18;
      const i = floorIndex();
      if (d.dx < -limit) goFloor(i + 1);
      else if (d.dx > limit) goFloor(i - 1);
      else track().style.transform = `translateX(${-i * 100}%)`;
    };
    window.addEventListener('pointerup', end);
    window.addEventListener('pointercancel', end);
    document.addEventListener('click', (e) => {
      if (justSwiped) { e.stopPropagation(); e.preventDefault(); justSwiped = false; }
    }, true);
  })();

  // Uma cena está "ativa" quando a casa já está no estado que ela produz
  function sceneActive(s) {
    // aparelhos ainda sem ID (ex.: interruptor não instalado) não contam
    const usable = (x) => state.demo || !isPlaceholder(x.device);
    const on = resolveIds(s.on, s.includePlugs).filter((l) => !external(l) && usable(l));
    const off = resolveIds(s.off, s.includePlugs).filter((l) => !external(l) && usable(l) && !on.includes(l));
    const acs = sceneAcs(s);
    const acOff = acs.acOff.filter(usable), acOnList = acs.acOnList.filter(([a]) => usable(a));
    if (!on.length && !off.length && !acOff.length && !acOnList.length) return false;
    if (on.some((l) => !known(l)) || off.some((l) => !known(l))) return false;
    if ([...acOff, ...acOnList.map(([a]) => a)].some((a) => !acKnown(a))) return false;
    const acOk = acOff.every((a) => !acOn(a)) && acOnList.every(([a, o]) =>
      acOn(a) && (o.temp === undefined || acTemp(a) === o.temp) && (o.mode === undefined || acSt(a)[a.codes.mode] === o.mode));
    return acOk && on.every(isOn) && off.every((l) => !isOn(l));
  }

  function renderScenes() {
    $('#scenes').innerHTML = (C.scenes || []).map((s) => {
      const active = sceneActive(s);
      return `
      <button class="scene ${active ? 'active' : ''}" data-id="${s.id}" aria-pressed="${active}">
        <span class="ico">${ICONS[s.icon] || ICONS.bulb}</span>
        <span class="txt"><b>${esc(s.name)}</b><small>${esc(s.subtitle || '')}</small></span>
      </button>`;
    }).join('');
  }

  function renderLights() {
    const f = floorById[state.floor];
    $('#lightsTitle').textContent = `Luzes · ${f.name}`;
    const all = C.lights.filter((l) => l.floor === f.id);
    const lights = all.filter((l) => !external(l));
    const mibo = all.filter(external);
    const roomName = (l) => f.rooms.find((r) => r.id === l.room)?.name;

    $('#btnFloorOff').hidden = !lights.some((l) => l.type !== 'plug');
    $('#lights').innerHTML = all.length
      ? all.map((l) => {
        if (external(l)) {
          const rn = roomName(l);
          return `
          <button class="light external" data-light="${l.id}">
            <span class="ico">${ICONS.bulb}</span>
            <span class="badge">${ICONS.link}Mibo</span>
            <span class="txt"><b>${esc(l.name)}</b><small>${esc(rn && rn !== l.name ? `${rn} · ` : '')}Só pelo app Mibo</small></span>
          </button>`;
        }
        const on = isOn(l), online = isOnline(l);
        const plug = l.type === 'plug';
        const st0 = !online ? 'Offline' : !known(l) ? (viaAlexa(l) ? 'Toque para acionar' : 'Sem informação') : on ? (plug ? 'Ligada' : 'Acesa') : (plug ? 'Desligada' : 'Apagada');
        const st = viaAlexa(l) && online ? `${st0} · Alexa` : st0;
        const rn = roomName(l);
        const w = watts(l);
        const cls = ['light', on && 'on', !online && 'offline', state.busy.has(l.id) && 'busy'].filter(Boolean).join(' ');
        return `
          <button class="${cls}" data-light="${l.id}" role="switch" aria-checked="${on}" ${!online ? 'disabled' : ''}>
            <span class="ico">${plug ? ICONS.plug : ICONS.bulb}</span>
            <span class="txt"><b>${esc(l.name)}</b><small>${esc(rn && rn !== l.name ? `${rn} · ${st}` : st)}</small></span>
            ${w != null ? `<span class="watts" title="Consumo agora"><b>${fmtW(w)}</b> W</span>` : ''}
            <span class="toggle" aria-hidden="true"></span>
          </button>`;
      }).join('')
      : `<div class="empty">Nenhuma luz configurada neste andar.</div>`;

    const box = $('#mibo');
    box.hidden = !mibo.length;
    if (mibo.length) {
      box.innerHTML = `
        <div class="mibo-head">${ICONS.link}<span>${mibo.map((l) => esc(l.name)).join(', ')}: só pelo app Mibo Smart</span></div>
        <p>Esse interruptor não conecta na nuvem Tuya, então o painel não consegue ligar, desligar nem ver o estado dele.</p>`;
    }
  }

  function acCard(a) {
    if (external(a)) {
      const app = APP_NAMES[a.app] || a.app;
      return `
        <div class="ac external" data-ac-card="${a.id}">
          <div class="ac-top">
            <span class="ico">${ICONS.snow}</span>
            <span class="txt"><b>${esc(a.name)}</b><small>Só pelo app ${esc(app)}</small></span>
            <span class="badge">${ICONS.link}${esc(app)}</span>
          </div>
        </div>`;
    }
    const on = acOn(a), online = acOnline(a), k = acKnown(a);
    const t = acTemp(a), cur = acCurrent(a);
    const mode = acSt(a)[a.codes.mode];
    const w = acSt(a)[a.codes.watts];
    const st = (!online ? 'Offline' : !k ? 'Sem informação' : on ? 'Ligado' : 'Desligado') + (online && typeof w === 'number' ? ` · ${fmtW(w)} W` : '');
    const cls = ['ac', on && 'on', on && `mode-${mode}`, !online && 'offline', state.busy.has(a.id) && 'busy'].filter(Boolean).join(' ');
    const dis = !online ? 'disabled' : '';
    return `
      <div class="${cls}" data-ac-card="${a.id}">
        <div class="ac-top">
          <span class="ico">${ICONS[(on && MODE_ICON[mode]) || 'snow']}</span>
          <span class="txt"><b>${esc(a.name)}</b><small>${esc(st)}</small></span>
          <button type="button" class="power" data-ac="${a.id}" data-ac-act="power" aria-pressed="${on}" aria-label="${on ? 'Desligar' : 'Ligar'} ${esc(a.name)}" ${dis}>${ICONS.power}</button>
        </div>
        <div class="ac-temp">
          <button type="button" class="round" data-ac="${a.id}" data-ac-act="minus" aria-label="Diminuir temperatura" ${dis || (t != null && t <= a.min ? 'disabled' : '')}>${ICONS.minus}</button>
          <div class="ac-read">
            <span class="big">${t != null ? t : '--'}<sup>°C</sup></span>
            <small>${cur != null ? `Ambiente ${cur}°` : 'Temperatura desejada'}</small>
          </div>
          <button type="button" class="round" data-ac="${a.id}" data-ac-act="plus" aria-label="Aumentar temperatura" ${dis || (t != null && t >= a.max ? 'disabled' : '')}>${ICONS.plus}</button>
        </div>
      </div>`;
  }


  function sensorCard(s) {
    const app = APP_NAMES[s.app] || s.app;
    if (external(s)) {
      return `
      <div class="sensor unknown" data-sensor-card="${s.id}">
        <div class="sensor-top">
          <span class="ico">${ICONS.door}</span>
          <span class="txt"><b>${esc(s.name)}</b><small>Só pelo app ${esc(app)}</small></span>
        </div>
      </div>`;
    }
    const e = todays(s), online = sensorOnline(s), rec = recent(s);
    const bat = s.battery ? senSt(s)[s.battery] : undefined;
    const st = !e ? (isPlaceholder(s.device) ? 'Cole o ID em config.js' : !online ? 'Offline' : 'Carregando histórico…')
      : e.last && e.count ? `Última abertura às ${hhmm(e.last)} · ${ago(e.last)}`
      : e.last ? `Nenhuma abertura hoje · última ${new Date(e.last).toLocaleDateString('pt-BR')}` : 'Nenhuma abertura hoje';
    const times = e ? e.times.slice(0, 8).reverse() : [];
    return `
      <div class="sensor ${rec ? 'open' : ''} ${!e ? 'unknown' : ''}" data-sensor-card="${s.id}">
        <div class="sensor-top">
          <span class="ico">${rec ? ICONS.doorOpen : ICONS.door}</span>
          <span class="txt"><b>${esc(s.name)}</b><small>${esc(st)}</small></span>
          <span class="count-big"><b>${e ? e.count : '—'}</b><small>${e && e.count === 1 ? 'abertura' : 'aberturas'}<br>hoje</small></span>
        </div>
        ${times.length ? `<div class="times" aria-label="Horários das aberturas de hoje">${times.map((t, i) =>
          `<span class="${i === times.length - 1 ? 'last' : ''}">${hhmm(t)}</span>`).join('')}</div>` : ''}
        <div class="sensor-foot">
          <span>Mostra quando a porta foi aberta, não se ela está aberta agora.</span>
          ${typeof bat === 'number' ? `<span class="bat ${bat < 20 ? 'low' : ''}">${ICONS.battery}${bat}%</span>` : ''}
        </div>
        ${state.demo ? `<button type="button" class="link-btn sim" data-sim="${s.id}">Simular abertura (demonstração)</button>` : ''}
      </div>`;
  }

  function renderClimate() {
    const f = floorById[state.floor];
    const acs = CLIMATES.filter((a) => a.floor === f.id);
    const sens = SENSORS.filter((s) => s.floor === f.id);
    const box = $('#climateCol');
    box.hidden = !acs.length && !sens.length;
    $('#climateTitle').textContent = `Clima e sensores · ${f.name}`;
    $('#climate').innerHTML = sens.map(sensorCard).join('') + acs.map(acCard).join('');
  }

  function onAcAction(btn) {
    const a = climateById[btn.dataset.ac];
    if (!a) return;
    const act = btn.dataset.acAct;
    const t = acTemp(a) ?? 24;
    if (act === 'power') acSet(a, { power: !acOn(a) });
    else if (act === 'minus') acSet(a, { temp: t - 1 });
    else if (act === 'plus') acSet(a, { temp: t + 1 });
    else if (act === 'mode') acSet(a, { mode: btn.dataset.v, ...(acOn(a) ? {} : { power: true }) });
    else if (act === 'fan') acSet(a, { fan: btn.dataset.v });
  }

  function focusCard(sel) {
    const el = document.querySelector(sel);
    if (!el) return;
    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash');
  }

  /* ---------------- Eventos ---------------- */
  document.addEventListener('click', (ev) => {
    const tab = ev.target.closest('[data-floor]');
    if (tab) {
      state.floor = tab.dataset.floor;
      store.set('floor', state.floor);
      render();
      return;
    }

    if (EDIT && ev.target.closest('.plan-svg')) {
      const svg = ev.target.closest('.plan-svg');
      const pt = svg.createSVGPoint();
      pt.x = ev.clientX; pt.y = ev.clientY;
      const p = pt.matrixTransform(svg.getScreenCTM().inverse());
      const [mx, my] = geometry(floorById[svg.dataset.plan]).inv(p.x, p.y);
      const txt = `x: ${Math.round(mx)}, y: ${Math.round(my)}`;
      svg.querySelector('.edit-layer').innerHTML = `<circle class="edit-dot" cx="${p.x}" cy="${p.y}" r=".9"/>`;
      toast(txt);
      console.log(txt);
      return;
    }

    if (ev.target.closest('.stat[data-stat="lights"]')) { focusCard('.rooms-col'); return; }

    const acBtn = ev.target.closest('[data-ac-act]');
    if (acBtn) { onAcAction(acBtn); return; }

    // Ícone do ar (planta) ou aviso do topo → vai para o card do ar no andar certo
    const acMark = ev.target.closest('.ac-mark[data-ac], .stat[data-ac]');
    if (acMark) {
      const a = climateById[acMark.dataset.ac];
      if (a && a.floor !== state.floor) goFloor(C.floors.findIndex((f) => f.id === a.floor));
      setTimeout(() => focusCard(`[data-ac-card="${acMark.dataset.ac}"]`), 30);
      return;
    }

    const sim = ev.target.closest('[data-sim]');
    if (sim) { const s = sensorById[sim.dataset.sim]; if (s) simulateOpen(s); return; }

    // Bloco do topo / ícone na planta → mostra o card do sensor
    const sen = ev.target.closest('[data-sensor]');
    if (sen) {
      const s = sensorById[sen.dataset.sensor];
      if (!s) return;
      if (s.floor !== state.floor) goFloor(C.floors.findIndex((f) => f.id === s.floor));
      setTimeout(() => focusCard(`[data-sensor-card="${s.id}"]`), 30);
      return;
    }

    const bulb = ev.target.closest('.bulb[data-light]');
    if (bulb || ev.target.closest('.room.has-lights')) ripple(ev);
    if (bulb) {
      const l = lightById[bulb.dataset.light];
      if (l && (external(l) || isOnline(l))) toggleLights([l]);
      return;
    }

    const room = ev.target.closest('.room.has-lights');
    if (room) {
      const ls = C.lights.filter((l) => l.floor === state.floor && l.room === room.dataset.room && (external(l) || isOnline(l)));
      toggleLights(ls);
      return;
    }

    const card = ev.target.closest('.light[data-light], .chip[data-light]');
    if (card) { toggleLights([lightById[card.dataset.light]]); return; }

    const scene = ev.target.closest('.scene');
    if (scene) {
      scene.classList.add('flash');
      setTimeout(() => scene.classList.remove('flash'), 400);
      runScene(C.scenes.find((s) => s.id === scene.dataset.id));
      return;
    }

    if (ev.target.closest('[data-close]')) closeSheet();
  });

  $('#btnFloorOff').addEventListener('click', () => {
    const ls = C.lights.filter((l) => l.floor === state.floor && l.type !== 'plug');
    setLights(ls, false);
    toast(`${floorById[state.floor].name}: luzes apagadas`);
  });

  $('#btnRefresh').innerHTML = ICONS.refresh;
  $('#btnSettings').innerHTML = ICONS.gear;
  $('#btnRefresh').addEventListener('click', () => refresh());
  $('#btnSettings').addEventListener('click', openSheet);
  $('#status').addEventListener('click', () => {
    if (state.demo) toast(params.has('demo') ? 'Demonstração: nada é enviado aos dispositivos' : 'Demonstração: cole os IDs dos dispositivos em config.js');
    else if (!state.pin || state.lastError?.status === 401) openSheet();
    else refresh();
  });

  $('#btnSavePin').addEventListener('click', async () => {
    state.pin = $('#pinInput').value.trim();
    store.set('pin', state.pin);
    try {
      await api('ping');
      toast('PIN salvo. Conectado à nuvem ✓');
      closeSheet();
      if (state.demo && !C.lights.every((l) => isPlaceholder(l.device)) && !params.has('demo')) state.demo = false;
      refresh();
    } catch (e) {
      toast(e.status === 401 ? 'PIN incorreto' : `Erro: ${e.message}`);
    }
  });

  $('#btnDiscover').addEventListener('click', async () => {
    const out = $('#discoverOut');
    out.hidden = false;
    out.textContent = 'Procurando dispositivos na Tuya e na Midea…';
    const parts = [];
    try {
      const { devices } = await api('discover');
      parts.push('== TUYA ==\n' + (devices.length ? devices.map((d) => {
        const codes = (d.status || []).map((s) => `    ${s.code} = ${JSON.stringify(s.value)}`).join('\n');
        return `${d.name}  ${d.online ? '🟢' : '⚪️ offline'}\n  id: ${d.id}\n  tipo: ${d.category || '?'} ${d.product ? '(' + d.product + ')' : ''}\n${codes}`;
      }).join('\n\n') : 'Nenhum dispositivo. Confira se vinculou a conta do app no projeto Tuya.'));
    } catch (e) {
      parts.push(`== TUYA ==\nErro: ${e.message}`);
    }
    try {
      const { devices } = await api('discover', {}, '/api/midea');
      parts.push('== MIDEA (app SmartHome) ==\n' + (devices.length ? devices.map((d) => {
        const s = d.status;
        const st = d.error ? `  leitura: erro ${d.error}` : s ? `  agora: ${s.switch ? 'ligado' : 'desligado'} · ${s.temp_set}° · ambiente ${s.temp_current ?? '?'}°` : '';
        return `${d.name}${d.model ? ' (' + d.model + ')' : ''}\n  id: ${d.id}\n  tipo: ${d.type}\n${st}`;
      }).join('\n\n') : 'Nenhum aparelho na conta Midea.'));
    } catch (e) {
      if (e.code !== 'NOT_CONFIGURED') parts.push(`== MIDEA ==\nErro: ${e.message}`);
    }
    // (SmartThings: ponte guardada; a API passou a ser paga)
    out.textContent = parts.join('\n\n');
  });

  $('#btnST')?.addEventListener('click', async () => {
    try {
      const { url } = await api('login', {}, '/api/smartthings');
      location.href = url;
    } catch (e) {
      toast(e.status === 401 ? 'Salve o PIN primeiro' : `Erro: ${e.message}`);
    }
  });
  if (params.has('st')) {
    toast(params.get('st') === 'ok' ? 'SmartThings conectado ✓' : 'Não foi possível conectar o SmartThings. Tente de novo.');
    history.replaceState(null, '', location.pathname);
  }

  function openSheet() {
    $('#pinInput').value = state.pin;
    $('#sheet').hidden = false;
  }
  function closeSheet() { $('#sheet').hidden = true; }

  /* ---------------- Utilidades ---------------- */
  function esc(s) {
    return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
  function showBanner(msg, error = false) {
    const b = $('#banner');
    b.textContent = msg;
    b.classList.toggle('error', error);
    b.hidden = false;
  }
  function hideBanner() { $('#banner').hidden = true; }
  let toastT;
  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastT);
    toastT = setTimeout(() => t.classList.remove('show'), 2200);
  }
  function ripple(ev) {
    const stage = $('#planStage');
    const r = stage.getBoundingClientRect();
    const el = document.createElement('span');
    const target = ev.target.closest('.room, .bulb');
    el.className = 'ripple' + (target?.classList.contains('on') ? ' off' : '');
    el.style.left = `${ev.clientX - r.left}px`;
    el.style.top = `${ev.clientY - r.top}px`;
    stage.appendChild(el);
    setTimeout(() => el.remove(), 750);
  }
  function haptic() { try { navigator.vibrate?.(10); } catch { /* iOS não suporta */ } }

  function tickClock() {
    $('#clock').textContent = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  }

  /* ---------------- Início ---------------- */
  document.title = C.homeName;
  tickClock();
  setInterval(() => { tickClock(); renderHeader(); if (SENSORS.length) renderClimate(); }, 10_000);

  if (state.demo) seedDemo();
  render();
  if (!state.demo && state.pin) refresh();

  setInterval(() => {
    if (document.visibilityState === 'visible' && state.pin) refresh({ silent: true });
  }, Math.max(15, C.refreshSeconds || 60) * 1000);
  // Ares Midea ligados: atualiza consumo e temperatura a cada 15 s
  setInterval(async () => {
    if (state.demo || document.visibilityState !== 'visible' || !state.pin) return;
    const ids = CLIMATES.filter((a) => viaMidea(a) && acOn(a) && !pending[a.device]).map((a) => a.device).filter((d) => !isPlaceholder(d));
    if (!ids.length) return;
    try { await refreshMidea([...new Set(ids)]); renderClimate(); } catch { /* o ciclo normal mostra o erro */ }
  }, 15_000);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && state.pin) refresh({ silent: true });
  });
})();
