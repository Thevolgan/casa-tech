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
    // renderScenes();   // cenas escondidas: veja o comentário no index.html
    renderLights();
    renderClimate();
    if (typeof renderWeather === 'function' && wx.data) renderWeather();
    if (typeof renderEnergy === 'function' && en.data) renderEnergy();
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

  /* ---------------- Tempo lá fora (Open-Meteo, grátis e sem chave) ---------------- */
  // No config.js:  weather: { city: 'Nome da cidade', state: 'Estado' }
  //            ou  weather: { name: 'Casa', lat: -23.55, lon: -46.63 }   (mais preciso)
  const WX = C.weather && (C.weather.city || C.weather.lat != null) ? C.weather : null;
  const WX_SVG = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  const WX_ICONS = {
    sun: ICONS.sun,
    moon: ICONS.moon,
    partly: WX_SVG('<path d="M8 2.5V4M2.5 8H4M4.1 4.1l1 1M11.9 4.1l-1 1"/><path d="M5.2 10.6a3 3 0 0 1 5.3-3.4"/><path d="M8.5 20a3.5 3.5 0 0 1-.3-7 5 5 0 0 1 9.5-.4A3.7 3.7 0 0 1 17.3 20z"/>'),
    cloud: WX_SVG('<path d="M7 19a4.5 4.5 0 0 1-.4-9 6 6 0 0 1 11.6 1.2A4 4 0 0 1 17.5 19z"/>'),
    fog: WX_SVG('<path d="M5 9a5 5 0 0 1 14 0"/><path d="M3 13h18M5 17h14M8 21h8"/>'),
    rain: WX_SVG('<path d="M7 15a4.5 4.5 0 0 1-.4-9 6 6 0 0 1 11.6 1.2A4 4 0 0 1 17.5 15z"/><path d="M8 18l-1 3M12 18l-1 3M16 18l-1 3"/>'),
    storm: WX_SVG('<path d="M7 15a4.5 4.5 0 0 1-.4-9 6 6 0 0 1 11.6 1.2A4 4 0 0 1 17.5 15z"/><path d="M12.5 15l-2 3.5h3l-2 3.5"/>'),
    snow: ICONS.snow,
  };
  // Códigos WMO usados pelo Open-Meteo → [texto, ícone]
  function wmo(code, day = true) {
    const c = Number(code);
    if (c === 0) return ['Céu limpo', day ? 'sun' : 'moon'];
    if (c === 1) return [day ? 'Predomínio de sol' : 'Poucas nuvens', day ? 'sun' : 'moon'];
    if (c === 2) return ['Parcialmente nublado', day ? 'partly' : 'cloud'];
    if (c === 3) return ['Nublado', 'cloud'];
    if (c === 45 || c === 48) return ['Nevoeiro', 'fog'];
    if (c >= 51 && c <= 57) return ['Garoa', 'rain'];
    if (c === 61 || c === 66) return ['Chuva fraca', 'rain'];
    if (c === 63) return ['Chuva', 'rain'];
    if (c === 65 || c === 67) return ['Chuva forte', 'rain'];
    if ((c >= 71 && c <= 77) || c === 85 || c === 86) return ['Neve', 'snow'];
    if (c === 80) return ['Pancadas fracas', 'rain'];
    if (c === 81) return ['Pancadas de chuva', 'rain'];
    if (c === 82) return ['Pancadas fortes', 'rain'];
    if (c >= 95) return [c === 95 ? 'Trovoadas' : 'Trovoadas com granizo', 'storm'];
    return ['—', 'cloud'];
  }
  const isWet = (code) => (code >= 51 && code <= 67) || (code >= 80 && code <= 82) || code >= 95;
  const wx = { data: null, place: '', at: 0, err: '', loading: false };
  const norm = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

  async function wxPlace() {
    if (WX.lat != null && WX.lon != null) return { name: WX.name || WX.city || '', lat: +WX.lat, lon: +WX.lon };
    const key = `wxPlace:${norm(WX.city)}|${norm(WX.state)}`;
    try { const c = JSON.parse(store.get(key) || 'null'); if (c?.lat != null) return c; } catch { /* refaz */ }
    const u = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(WX.city)}&count=10&language=pt&format=json&countryCode=${encodeURIComponent(WX.country || 'BR')}`;
    const r = await fetch(u);
    if (!r.ok) throw new Error('cidade');
    const list = (await r.json()).results || [];
    const hit = list.find((x) => !WX.state || norm(x.admin1) === norm(WX.state) || norm(x.admin1).includes(norm(WX.state))) || list[0];
    if (!hit) throw new Error(`Cidade "${WX.city}" não encontrada`);
    const p = { name: hit.name, lat: hit.latitude, lon: hit.longitude };
    store.set(key, JSON.stringify(p));
    return p;
  }

  async function refreshWeather(force = false) {
    if (!WX || wx.loading) return;
    if (!force && wx.data && Date.now() - wx.at < 10 * 60_000) return;
    wx.loading = true;
    try {
      const p = await wxPlace();
      const q = new URLSearchParams({
        latitude: p.lat, longitude: p.lon, timezone: 'auto', forecast_days: '2', wind_speed_unit: 'kmh',
        current: 'temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m,is_day',
        hourly: 'temperature_2m,precipitation_probability,weather_code,is_day',
        daily: 'temperature_2m_max,temperature_2m_min,precipitation_probability_max,uv_index_max,sunrise,sunset',
      });
      const r = await fetch(`https://api.open-meteo.com/v1/forecast?${q}`);
      if (!r.ok) throw new Error(`Open-Meteo ${r.status}`);
      wx.data = await r.json(); wx.place = p.name; wx.at = Date.now(); wx.err = '';
      store.set('wxCache', JSON.stringify({ data: wx.data, place: wx.place, at: wx.at, key: JSON.stringify(WX) }));
    } catch (e) {
      wx.err = e.message === 'Failed to fetch' ? 'Sem conexão com o serviço do tempo' : e.message;
    } finally {
      wx.loading = false;
      renderWeather();
    }
  }

  const hh = (iso) => `${Number(iso.slice(11, 13))}h`;
  const hm = (iso) => iso.slice(11, 16);

  function wxTips(d, nowIdx) {
    const tips = [];
    const cur = d.current, day = d.daily;
    // chuva chegando nas próximas 6 horas
    if (isWet(cur.weather_code)) tips.push({ t: `Chovendo agora${wx.place ? ` em ${wx.place}` : ''}.`, k: 'rain' });
    else {
      for (let i = nowIdx; i < nowIdx + 6 && i < d.hourly.time.length; i++) {
        if ((d.hourly.precipitation_probability[i] ?? 0) >= 60) {
          tips.push({ t: `Chuva provável por volta das ${hh(d.hourly.time[i])}: vale fechar as janelas e recolher a roupa.`, k: 'rain' });
          break;
        }
      }
    }
    // ar ligado resfriando, mas lá fora já está mais fresco
    if (!isWet(cur.weather_code)) {
      for (const a of CLIMATES) {
        const c = acCurrent(a), mode = acSt(a)[a.codes.mode];
        if (acOn(a) && typeof c === 'number' && mode !== 'hot' && cur.temperature_2m <= 26 && cur.temperature_2m <= c - 3) {
          tips.push({ t: `Lá fora está ${Math.round(cur.temperature_2m)}°, mais fresco que no ${a.name} (${Math.round(c)}°): dá para desligar o ar e abrir a janela.`, k: 'leaf' });
          break;
        }
      }
    }
    const h = new Date().getHours();
    if (day.uv_index_max[0] >= 8 && h < 16) tips.push({ t: `UV muito alto hoje (${Math.round(day.uv_index_max[0])}): evite o sol das 10h às 16h.`, k: 'sun' });
    if (day.temperature_2m_max[0] >= 32) tips.push({ t: `Dia quente: máxima de ${Math.round(day.temperature_2m_max[0])}°.`, k: 'hot' });
    if (day.temperature_2m_min[1] <= 12 && h >= 15) tips.push({ t: `Madrugada fria: mínima de ${Math.round(day.temperature_2m_min[1])}°.`, k: 'cold' });
    return tips.slice(0, 2);
  }

  function renderWeather() {
    const col = $('#weatherCol');
    if (!col) return;
    col.hidden = !WX;
    if (!WX) return;
    $('#weatherTitle').textContent = wx.place ? `Tempo · ${wx.place}` : 'Tempo';
    const d = wx.data;
    $('#weatherUpd').textContent = d ? `atualizado ${new Date(wx.at).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}` : '';
    if (!d) {
      $('#weather').innerHTML = `<div class="wx-card wx-empty">${wx.err ? esc(wx.err) : 'Carregando o tempo…'}</div>`;
      return;
    }
    const cur = d.current, day = d.daily;
    const [txt, ico] = wmo(cur.weather_code, cur.is_day === 1);
    let nowIdx = d.hourly.time.findIndex((t) => t > cur.time);
    if (nowIdx < 0) nowIdx = 0;
    const hours = [];
    for (let i = nowIdx; i < d.hourly.time.length && hours.length < 5; i++) {
      const [, hi] = wmo(d.hourly.weather_code[i], d.hourly.is_day[i] === 1);
      const pr = d.hourly.precipitation_probability[i] ?? 0;
      hours.push(`<div class="wx-h"><small>${hh(d.hourly.time[i])}</small>${WX_ICONS[hi]}<b>${Math.round(d.hourly.temperature_2m[i])}°</b><small class="${pr >= 40 ? 'wet' : ''}">${pr}%</small></div>`);
    }
    const tips = wxTips(d, nowIdx).map((x) => `<p class="wx-tip ${x.k}">${esc(x.t)}</p>`).join('');
    const sunsetPassed = new Date().toTimeString().slice(0, 5) > hm(day.sunset[0]);
    const sunLbl = sunsetPassed ? `Nascer ${hm(day.sunrise[1])}` : `Pôr do sol ${hm(day.sunset[0])}`;
    $('#weather').innerHTML = `
      <div class="wx-card ${cur.is_day === 1 ? 'day' : 'night'} ${isWet(cur.weather_code) ? 'wet' : ''}">
        <div class="wx-now">
          <span class="wx-ico">${WX_ICONS[ico]}</span>
          <div class="wx-temp"><b>${Math.round(cur.temperature_2m)}°</b><small>${esc(txt)}</small></div>
          <div class="wx-hl"><span>Máx <b>${Math.round(day.temperature_2m_max[0])}°</b></span><span>Mín <b>${Math.round(day.temperature_2m_min[0])}°</b></span></div>
        </div>
        <div class="wx-chips">
          <span>Sensação ${Math.round(cur.apparent_temperature)}°</span>
          <span>${ICONS.drop} ${Math.round(cur.relative_humidity_2m)}%</span>
          <span>${ICONS.fan} ${Math.round(cur.wind_speed_10m)} km/h</span>
          <span>Chuva hoje ${day.precipitation_probability_max[0] ?? 0}%</span>
          <span>${sunLbl}</span>
        </div>
        <div class="wx-hours">${hours.join('')}</div>
        ${tips}
      </div>`;
  }

  if (WX) {
    try {
      const c = JSON.parse(store.get('wxCache') || 'null');
      if (c?.data && c.key === JSON.stringify(WX)) Object.assign(wx, { data: c.data, place: c.place, at: c.at });
    } catch { /* ignora cache ruim */ }
    renderWeather();
    refreshWeather();
    setInterval(() => { if (document.visibilityState === 'visible') refreshWeather(true); }, 15 * 60_000);
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') refreshWeather(); });
  }

  /* ---------------- Energia: consumo do dia e histórico ---------------- */
  // A tarifa, a bandeira e o dia da conta são editados no próprio card (botão "Editar"
  // no quadro da tarifa) e ficam salvos no Netlify, um registro por período da conta.
  // O config.js só serve de valor inicial:  energy: { tariff: 0.877, billDay: 28 }
  const EN = { tariff: 0, billDay: 1, ...(C.energy || {}) };
  // Bandeiras tarifárias e o adicional nacional sugerido (R$ por kWh); confira na sua conta
  const FLAGS = [
    { id: 'verde', name: 'Verde', extra: 0, cls: 'verde' },
    { id: 'amarela', name: 'Amarela', extra: 0.01885, cls: 'amarela' },
    { id: 'vermelha1', name: 'Vermelha · patamar 1', extra: 0.04463, cls: 'vermelha' },
    { id: 'vermelha2', name: 'Vermelha · patamar 2', extra: 0.07877, cls: 'vermelha' },
  ];
  const flagById = (id) => FLAGS.find((f) => f.id === id) || FLAGS.find((f) => String(id || '').toLowerCase().startsWith(f.id.slice(0, 5))) || null;
  const en = { data: null, at: 0, err: '', loading: false, sel: null, tab: store.get('enTab') === 'contas' ? 'contas' : 'coleta', bill: null };
  const enTz = () => en.data?.tz || EN.tz || 'America/Manaus';
  const enKey = (t, tz = enTz()) => new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(t));
  const addDays = (key, n) => { const d = new Date(`${key}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
  const fmtKwh = (v) => v.toLocaleString('pt-BR', { minimumFractionDigits: v < 10 ? 1 : 0, maximumFractionDigits: v < 10 ? 2 : 1 });
  const fmtR$ = (v) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  const dayTotal = (key) => Object.values(en.data?.days?.[key] || {}).reduce((a, b) => a + b, 0);
  const WEEK = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
  const dayLabel = (key) => { const d = new Date(`${key}T12:00:00Z`); return `${WEEK[d.getUTCDay()]} ${key.slice(8, 10)}/${key.slice(5, 7)}`; };
  function enName(id) {
    return CLIMATES.find((a) => a.device === id)?.name || C.lights.find((l) => l.device === id && l.power)?.name || en.data?.names?.[id] || 'Aparelho';
  }
  // Watts somados agora (ares + tomadas), com o que o painel já leu
  function wattsNow() {
    let sum = 0, any = false;
    CLIMATES.forEach((a) => { const w = acSt(a)[a.codes.watts]; if (typeof w === 'number' && acOnline(a)) { sum += w; any = true; } });
    C.lights.filter((l) => l.power).forEach((l) => { const w = watts(l); if (w != null) { sum += w; any = true; } });
    return any ? sum : null;
  }
  const billDay = () => Math.min(28, Math.max(1, Number(en.data?.tarifas?.billDay || EN.billDay) || 1));
  // Período da conta que contém `key` (começa em billDay)
  function cycleOf(key, bday = billDay()) {
    const bd = Math.min(28, Math.max(1, Number(bday) || 1));
    let [y, m] = key.split('-').map(Number);
    if (Number(key.slice(8, 10)) < bd) { m -= 1; if (!m) { m = 12; y -= 1; } }
    const start = `${y}-${String(m).padStart(2, '0')}-${String(bd).padStart(2, '0')}`;
    let ny = y, nm = m + 1; if (nm > 12) { nm = 1; ny += 1; }
    const end = addDays(`${ny}-${String(nm).padStart(2, '0')}-${String(bd).padStart(2, '0')}`, -1);
    return { start, end };
  }
  // Tarifa que vale para o período que começa em `start`: a gravada para ele, senão a do
  // período anterior mais recente, senão a do config.js
  function tariffFor(start) {
    const cycles = en.data?.tarifas?.cycles || {};
    const k = Object.keys(cycles).sort().filter((x) => x <= start).pop();
    const t = k ? cycles[k] : null;
    if (t) return { tariff: t.tariff, flag: t.flag, extra: Number(t.flagPerKwh) || 0, saved: k === start };
    const f = flagById(EN.flag);
    return { tariff: Number(EN.tariff) || 0, flag: f?.id || '', extra: EN.flagPerKwh != null ? Number(EN.flagPerKwh) || 0 : f?.extra || 0, saved: false };
  }
  const priceOn = (key) => { const t = tariffFor(cycleOf(key).start); return t.tariff ? t.tariff + t.extra : 0; };
  const daysBetween = (a, b) => Math.round((new Date(`${b}T12:00:00Z`) - new Date(`${a}T12:00:00Z`)) / 864e5) + 1;

  function seedEnergyDemo() {
    const days = {}, today = enKey(Date.now());
    const ids = [...CLIMATES.map((a) => a.device), ...C.lights.filter((l) => l.power).map((l) => l.device)];
    for (let i = 45; i >= 0; i--) {
      const k = addDays(today, -i), wk = new Date(`${k}T12:00:00Z`).getUTCDay();
      const f = i === 0 ? 0.55 : 1;
      days[k] = {};
      ids.forEach((id, j) => {
        const base = j === 0 ? 7.5 : j === 1 ? 3.2 : 0.45;
        const v = base * (0.75 + 0.5 * Math.abs(Math.sin(i * 1.7 + j))) * (wk === 0 || wk === 6 ? 1.25 : 1) * f;
        days[k][id] = Math.round(v * 100) / 100;
      });
    }
    en.data = { days, names: {}, now: {}, updated: Date.now() - 6 * 60e3, tz: EN.tz || 'America/Manaus', errors: [],
      tarifas: JSON.parse(store.get('demoTarifas') || 'null') || { billDay: null, cycles: {} },
      contas: JSON.parse(store.get('demoContas') || 'null') || seedBillsDemo() };
    en.at = Date.now();
  }

  async function refreshEnergy(force = false) {
    if (state.demo) { if (!en.data) seedEnergyDemo(); renderEnergy(); return; }
    if (!state.pin || en.loading) return;
    if (!force && en.data && Date.now() - en.at < 5 * 60e3) return;
    en.loading = true;
    try {
      en.data = await api('history', {}, '/api/energia');
      en.at = Date.now(); en.err = '';
    } catch (e) {
      en.err = e.status === 404 ? 'A coleta de energia ainda não foi publicada.' : e.message;
    } finally {
      en.loading = false;
      renderEnergy();
    }
  }

  function renderEnergy() {
    const col = $('#energyCol');
    if (!col) return;
    const d = en.data;
    const hasAny = d && Object.keys(d.days || {}).length;
    // aparece sempre que a API respondeu (mesmo sem dados ainda) ou deu erro
    col.hidden = !d && !en.err;
    if (col.hidden) return;
    const box = $('#energy');
    if (en.tab === 'contas') { box.innerHTML = `<div class="en-card">${enSeg()}${billsHTML()}</div>`; return; }
    const hhmm = (t) => new Date(t).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    $('#energyUpd').textContent = d?.updated ? `coleta ${hhmm(d.updated)}` : '';
    if (!hasAny) {
      const msg = en.err && !d ? en.err
        : !d?.updated ? 'A coleta automática ainda não rodou. Ela começa sozinha até 15 minutos depois do deploy e se repete a cada 15 minutos.'
        : `Primeira leitura às ${hhmm(d.updated)}. Os números aparecem depois da próxima, em até 15 minutos.`;
      const t = tariffFor(cycleOf(enKey(Date.now())).start);
      box.innerHTML = `
        <div class="en-card">${enSeg()}
          <p class="en-empty">${esc(msg)}</p>
          ${d?.errors?.length ? `<p class="en-note">Última coleta: ${esc(d.errors[0])}</p>` : ''}
          <div class="en-tiles"><button type="button" class="en-tile tariff" data-en-tariff aria-label="Editar tarifa e bandeira">
            <small>Tarifa da conta<em>Editar</em></small>
            <b>${t.tariff ? `R$ ${(t.tariff + t.extra).toLocaleString('pt-BR', { minimumFractionDigits: 3, maximumFractionDigits: 3 })}` : 'Definir'}<i>${t.tariff ? ' /kWh' : ''}</i></b>
            <span>${t.tariff && !t.saved ? '<u>confirmar</u>' : t.tariff ? 'salva' : 'Toque para informar'}</span>
          </button></div>
        </div>`;
      return;
    }
    const today = enKey(Date.now());
    const cyc = cycleOf(today);
    const cur = tariffFor(cyc.start);
    const BASE = cur.tariff, FLAGX = cur.extra;
    const T = BASE ? BASE + FLAGX : 0;   // R$/kWh deste período (tarifa + bandeira)
    const fl = flagById(cur.flag);
    const r3 = (v) => v.toLocaleString('pt-BR', { minimumFractionDigits: 3, maximumFractionDigits: 3 });
    // cada dia usa a tarifa do período dele
    const money = (kwh, key = today) => { const p = priceOn(key); return p ? fmtR$(kwh * p) : ''; };
    // 14 dias
    const keys = Array.from({ length: 14 }, (_, i) => addDays(today, i - 13));
    const vals = keys.map(dayTotal);
    const max = Math.max(...vals, 0.1);
    const past = vals.slice(0, -1).filter((v) => v > 0);
    const avg = past.length ? past.reduce((a, b) => a + b, 0) / past.length : 0;
    if (!keys.includes(en.sel)) en.sel = today;
    const sel = en.sel, selV = dayTotal(sel);
    // período da conta
    let cycKwh = 0, k = cyc.start, n = 0;
    while (k <= today) { cycKwh += dayTotal(k); k = addDays(k, 1); n++; }
    en.cycle = cyc;
    let cycMoney = 0;
    for (let x = cyc.start; x <= today; x = addDays(x, 1)) cycMoney += dayTotal(x) * priceOn(x);
    const fullDays = Math.max(1, n - 1 + Math.min(1, (Date.now() - new Date(new Date().toDateString())) / 864e5));
    const proj = (cycKwh / fullDays) * daysBetween(cyc.start, cyc.end);
    const wNow = wattsNow();
    // por aparelho, no dia escolhido
    const per = Object.entries(d.days[sel] || {}).sort((a, b) => b[1] - a[1]);
    const perMax = Math.max(...per.map((p) => p[1]), 0.01);
    const br = (key) => `${key.slice(8, 10)}/${key.slice(5, 7)}`;

    box.innerHTML = `
      <div class="en-card">${enSeg()}
        <div class="en-tiles">
          <div class="en-tile"><small>Hoje</small><b>${fmtKwh(dayTotal(today))}<i> kWh</i></b><span>${money(dayTotal(today), today)}</span></div>
          <div class="en-tile"><small>Conta desde ${br(cyc.start)}</small><b>${fmtKwh(cycKwh)}<i> kWh</i></b><span>${cycMoney ? fmtR$(cycMoney) : ''}</span></div>
          <div class="en-tile"><small>Previsão até ${br(cyc.end)}</small><b>${T ? fmtR$(proj * T) : `${fmtKwh(proj)}<i> kWh</i>`}</b><span>${T ? `${fmtKwh(proj)} kWh` : ''}</span></div>
          <button type="button" class="en-tile tariff" data-en-tariff aria-label="Editar tarifa e bandeira">
            <small>Tarifa · ${br(cyc.start)} a ${br(cyc.end)}<em>Editar</em></small>
            <b>${BASE ? `R$ ${r3(T)}` : 'Definir'}<i>${BASE ? ' /kWh' : ''}</i></b>
            <span>${!BASE ? 'Toque para informar' : fl ? `<span class="en-flag ${fl.cls}">${esc(fl.name)}${FLAGX ? ` +${r3(FLAGX)}` : ''}</span>` : 'Bandeira não informada'}${BASE && !cur.saved ? ' · <u>confirmar</u>' : ''}</span>
          </button>
        </div>
        <div class="en-body"><div class="en-graph">
        <div class="en-readout" aria-live="polite"><b>${dayLabel(sel)}${sel === today ? ' (até agora)' : ''}</b> · ${fmtKwh(selV)} kWh${priceOn(sel) ? ` · ${money(selV, sel)}` : ''}${wNow != null && sel === today ? ` · agora ${fmtW(wNow)} W` : ''}</div>
        <div class="en-chart" role="group" aria-label="Consumo dos últimos 14 dias">
          ${avg ? `<div class="en-avg" style="bottom:${(avg / max) * 100}%"><span>média ${fmtKwh(avg)}</span></div>` : ''}
          ${keys.map((key, i) => `
            <button type="button" class="en-bar ${key === today ? 'today' : ''} ${key === sel ? 'sel' : ''}" data-en-day="${key}"
              aria-label="${dayLabel(key)}: ${fmtKwh(vals[i])} kWh" title="${dayLabel(key)}: ${fmtKwh(vals[i])} kWh${priceOn(key) ? ' · ' + money(vals[i], key) : ''}">
              <span style="height:${vals[i] ? Math.max(2, (vals[i] / max) * 100) : 0}%"></span>
            </button>`).join('')}
        </div>
        <div class="en-axis"><span>${br(keys[0])}</span><span>${br(keys[7])}</span><span>hoje</span></div>
        </div>
        <div class="en-side"><h3>Por aparelho · ${sel === today ? 'hoje' : dayLabel(sel)}</h3>
        ${per.length ? `<div class="en-per">${per.map(([id, v]) => `
          <div class="en-row"><span class="en-name">${esc(enName(id))}</span>
            <span class="en-track"><span style="width:${(v / perMax) * 100}%"></span></span>
            <span class="en-val">${fmtKwh(v)} kWh${priceOn(sel) ? ` · ${money(v, sel)}` : ''}</span></div>`).join('')}</div>` : '<p class="en-note">Sem consumo registrado nesse dia.</p>'}
        </div></div>
        <p class="en-note">Estimativa só dos aparelhos medidos (ares e tomada), lida a cada 15 min. Não inclui iluminação pública${FLAGX ? '' : ' nem bandeira'}.${state.demo ? ' Dados de demonstração.' : ''}${d.errors?.length ? `<br>Última coleta: ${esc(d.errors[0])}` : ''}</p>
      </div>`;
  }

  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-en-day]');
    if (b) { en.sel = b.dataset.enDay; renderEnergy(); return; }
    if (e.target.closest('[data-en-tariff]')) { openTariff(); return; }
    const tb = e.target.closest('[data-en-tab]');
    if (tb) { en.tab = tb.dataset.enTab; store.set('enTab', en.tab); renderEnergy(); return; }
    const bm = e.target.closest('[data-bill-sel]');
    if (bm) { en.bill = bm.dataset.billSel; renderEnergy(); return; }
    const be = e.target.closest('[data-bill-edit]');
    if (be) { openBill(be.dataset.billEdit || null); return; }
    const ba = e.target.closest('[data-bill-all]');
    if (ba) { en.billAll = !en.billAll; renderEnergy(); }
  });

  /* ---------------- Energia: contas de luz e previsão ---------------- */
  const MES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
  const mLabel = (m, yr = true) => `${MES[Number(m.slice(5, 7)) - 1]}${yr ? '/' + m.slice(2, 4) : ''}`;
  const mAdd = (m, n) => { const d = new Date(Date.UTC(Number(m.slice(0, 4)), Number(m.slice(5, 7)) - 1 + n, 1)); return d.toISOString().slice(0, 7); };
  const bills = () => en.data?.contas?.bills || {};
  const enSeg = () => `
    <div class="en-seg" role="tablist" aria-label="Visão da energia">
      <button type="button" role="tab" aria-selected="${en.tab !== 'contas'}" data-en-tab="coleta">Coleta</button>
      <button type="button" role="tab" aria-selected="${en.tab === 'contas'}" data-en-tab="contas">Contas</button>
    </div>`;

  // exemplo para o modo demonstração (só os 447 kWh de out/26 são da conta real)
  function seedBillsDemo() {
    const ref = cycleOf(enKey(Date.now())).end.slice(0, 7);
    const kwh = [372, 355, 336, 345, 362, 381, 400, 410, 470, 490, 447, 430];
    const flags = ['verde', 'verde', 'verde', 'verde', 'verde', 'verde', 'amarela', 'verde', 'vermelha1', 'vermelha1', 'amarela', 'amarela'];
    const b = {};
    kwh.forEach((k, i) => {
      const m = mAdd(ref, i - kwh.length);
      const extra = flagById(flags[i])?.extra || 0;
      b[m] = { kwh: k, flag: flags[i], tariff: 0.87701, cosip: 32, total: Math.round((k * (0.87701 + extra) + 32) * 100) / 100 };
    });
    return { bills: b };
  }

  // Previsão da conta do período atual
  function billForecast() {
    const B = bills(), months = Object.keys(B).sort();
    const today = enKey(Date.now()), cyc = cycleOf(today), ref = cyc.end.slice(0, 7);
    const past = months.filter((m) => m < ref);
    if (!past.length) return null;
    const avgOf = (ms) => { const v = ms.filter((m) => B[m]).map((m) => B[m].kwh); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0; };
    const last3 = past.slice(-3);
    let hist = avgOf(last3), how = 'média dos últimos meses';
    // mesmo mês do ano passado, só se for um mês normal (mudança ou casa vazia não servem de base)
    const lyRaw = B[mAdd(ref, -12)];
    const ly = lyRaw && hist && lyRaw.kwh >= hist * 0.5 ? lyRaw : null;
    if (ly) {
      // mesmo mês do ano passado, corrigido pela tendência dos últimos 3 meses contra os mesmos meses do ano anterior
      const prev = avgOf(last3.map((m) => mAdd(m, -12)));
      const trend = prev ? Math.min(1.4, Math.max(0.7, hist / prev)) : 1;
      hist = ly.kwh * trend; how = `${mLabel(mAdd(ref, -12))} corrigido pela tendência`;
    }
    // parte medida pela coleta: quanto os aparelhos medidos representam da conta
    const total = daysBetween(cyc.start, cyc.end);
    let measured = 0, nd = 0;
    for (let x = cyc.start; x < today; x = addDays(x, 1)) { const v = dayTotal(x); if (v > 0) { measured += v; nd++; } }
    let share = null, w = 0, kwh = hist;
    const lastBill = B[past[past.length - 1]];
    const pc = cycleOf(addDays(cyc.start, -1));
    let pm = 0, pn = 0;
    for (let x = pc.start; x <= pc.end; x = addDays(x, 1)) { const v = dayTotal(x); if (v > 0) { pm += v; pn++; } }
    if (B[pc.end.slice(0, 7)] && pn >= daysBetween(pc.start, pc.end) * 0.8) share = pm / B[pc.end.slice(0, 7)].kwh;
    if (share && share > 0.05 && share < 0.95 && nd >= 3) {
      w = Math.min(0.85, nd / total);
      kwh = (1 - w) * hist + w * ((measured / nd) * total / share);
    }
    const t = tariffFor(cyc.start);
    const lastT = past.slice().reverse().map((m) => B[m].tariff).find((v) => v);
    const price = t.tariff ? t.tariff + t.extra : lastT || 0;
    const cs = past.slice(-3).map((m) => B[m].cosip).filter((v) => v != null).sort((a, b) => a - b);
    const cosip = cs.length ? cs[Math.floor(cs.length / 2)] : 0;
    const value = price ? kwh * price + cosip : null;
    const spread = 0.12 * (1 - 0.6 * w) * (past.length >= 12 ? 0.8 : 1);
    const elapsed = Math.max(0, daysBetween(cyc.start, today) - 1);
    return { ref, cyc, kwh, value, lo: value && value * (1 - spread), hi: value && value * (1 + spread), price, cosip, how, share, elapsed, total,
      conf: w > 0.5 ? 'alta' : w > 0 || past.length >= 12 ? 'média' : 'baixa', flag: t.flag };
  }

  function billsHTML() {
    const B = bills(), months = Object.keys(B).sort();
    const br = (k) => `${k.slice(8, 10)}/${k.slice(5, 7)}`;
    if (!months.length) {
      return `<p class="en-empty">Registre as contas de luz para ver o histórico do ano e a previsão da conta deste mês.</p>
        <div class="en-actions"><button type="button" class="btn primary" data-bill-edit="">Adicionar conta</button></div>`;
    }
    const f = billForecast();
    const last12 = months.slice(-12);
    const avgK = last12.reduce((a, m) => a + B[m].kwh, 0) / last12.length;
    const avgR = last12.reduce((a, m) => a + B[m].total, 0) / last12.length;
    const top = last12.reduce((a, m) => (B[m].total > B[a].total ? m : a), last12[0]);
    const lyM = f ? mAdd(f.ref, -12) : null, ly = lyM && B[lyM];
    const delta = f?.value && ly ? (f.value / ly.total - 1) * 100 : null;
    // gráfico: 12 contas + a previsão
    // meses seguidos até o período atual; mês sem conta fica como espaço vazio
    const endM = f?.value && !B[f.ref] ? f.ref : last12[last12.length - 1];
    const cols = [];
    for (let m = last12[0]; m <= endM && cols.length < 14; m = mAdd(m, 1)) {
      if (B[m]) cols.push({ m, v: B[m].total, kwh: B[m].kwh });
      else if (m === f?.ref && f?.value) cols.push({ m, v: f.value, kwh: f.kwh, fc: true });
      else cols.push({ m, v: 0, kwh: 0, none: true });
    }
    const max = Math.max(...cols.map((c) => c.v), 1) * 1.08;
    if (!cols.some((c) => c.m === en.bill && !c.none)) en.bill = null;
    const selC = cols.find((c) => c.m === en.bill);
    const sb = selC && !selC.fc ? B[selC.m] : null;
    const fl = (id) => flagById(id);
    const list = (en.billAll ? months.slice().reverse() : months.slice(-6).reverse());
    return `
      ${f?.value ? `<div class="bl-hero">
        <div><small>Conta prevista · ${br(f.cyc.start)} a ${br(f.cyc.end)}</small>
          <b>${fmtR$(f.value)}</b>
          <span>Faixa provável ${fmtR$(f.lo)} a ${fmtR$(f.hi)} · cerca de ${Math.round(f.kwh)} kWh</span></div>
        <div class="bl-prog"><div class="bl-prog-h"><span>Dia ${f.elapsed + 1} de ${f.total}</span><span>confiança ${f.conf}</span></div>
          <div class="bl-track"><span style="width:${Math.round(((f.elapsed + 1) / f.total) * 100)}%"></span></div>
          <p>Inclui ${fl(f.flag) ? 'bandeira ' + esc(fl(f.flag).name.toLowerCase()) : 'a tarifa atual'}${f.cosip ? ` e iluminação pública (${fmtR$(f.cosip)})` : ''}. Base: ${esc(f.how)}${f.share ? ` e a coleta (os aparelhos medidos são ${Math.round(f.share * 100)}% da conta)` : ''}.</p></div>
      </div>` : f ? `<p class="en-empty">Informe a tarifa (aba Coleta) para a previsão em reais. Consumo previsto: cerca de ${Math.round(f.kwh)} kWh.</p>` : ''}
      <div class="en-tiles">
        <div class="en-tile"><small>Média ${last12.length >= 12 ? 'dos 12 meses' : `de ${last12.length} meses`}</small><b>${fmtR$(avgR)}</b><span>${Math.round(avgK)} kWh</span></div>
        <div class="en-tile"><small>${ly ? `Vs. ${mLabel(lyM)}` : 'Contas registradas'}</small>${ly && delta != null ? `<b class="${delta > 0 ? 'up' : 'down'}">${delta > 0 ? '+' : ''}${Math.round(delta)}%</b><span>${fmtR$(ly.total)}</span>` : `<b>${months.length}</b><span>${mLabel(months[0])} a ${mLabel(months[months.length - 1])}</span>`}</div>
        <div class="en-tile"><small>Mês mais caro</small><b>${mLabel(top)}</b><span>${fmtR$(B[top].total)}</span></div>
        <div class="en-tile"><small>Preço médio</small><b>R$ ${(last12.reduce((a, m) => a + B[m].total, 0) / last12.reduce((a, m) => a + B[m].kwh, 0)).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}<i> /kWh</i></b><span>com impostos e taxas</span></div>
      </div>
      <div class="en-readout" aria-live="polite">${selC ? `<b>${mLabel(selC.m)}${selC.fc ? ' (previsão)' : ''}</b> · ${Math.round(selC.kwh)} kWh · ${fmtR$(selC.v)}${sb?.period ? ` · ${esc(sb.period)}` : ''}${sb?.flag ? ` · <span class="en-flag ${fl(sb.flag)?.cls}">${esc(fl(sb.flag)?.name || '')}</span>` : ''}${sb?.note ? ` · <i>${esc(sb.note)}</i>` : ''}${sb ? ` · <button type="button" class="link-btn" data-bill-edit="${selC.m}">Editar</button>` : ''}` : 'Toque numa barra para ver a conta do mês.'}</div>
      <div class="en-chart bl-chart" style="grid-template-columns:repeat(${cols.length},minmax(0,1fr))" role="group" aria-label="Valor das contas de luz por mês">
        <div class="en-avg" style="bottom:${(avgR / max) * 100}%"><span>média ${fmtR$(avgR)}</span></div>
        ${cols.map((c) => c.none ? `<button type="button" class="en-bar none" data-bill-edit="${c.m}" aria-label="${mLabel(c.m)}: sem conta registrada" title="${mLabel(c.m)}: sem conta · toque para adicionar"><span style="height:100%"></span></button>` : `<button type="button" class="en-bar ${c.fc ? 'fc' : ''} ${c.m === en.bill ? 'sel' : ''}" data-bill-sel="${c.m}"
            aria-label="${mLabel(c.m)}${c.fc ? ' previsão' : ''}: ${fmtR$(c.v)}" title="${mLabel(c.m)}${c.fc ? ' (previsão)' : ''}: ${fmtR$(c.v)} · ${Math.round(c.kwh)} kWh">
            <span style="height:${Math.max(2, (c.v / max) * 100)}%"></span></button>`).join('')}
      </div>
      <div class="bl-axis" style="grid-template-columns:repeat(${cols.length},minmax(0,1fr))">${cols.map((c, i) => `<span>${i === 0 || c.m.endsWith('-01') ? mLabel(c.m) : mLabel(c.m, false)}</span>`).join('')}</div>
      <div class="bl-head"><h3>Contas</h3><button type="button" class="link-btn" data-bill-edit="">+ Adicionar conta</button></div>
      <div class="bl-list">${list.map((m) => `
        <button type="button" class="bl-row" data-bill-edit="${m}" aria-label="Editar conta de ${mLabel(m)}">
          <span>${mLabel(m)}</span>
          <span>${B[m].flag ? `<span class="en-flag ${fl(B[m].flag)?.cls}">${esc(fl(B[m].flag)?.name || '')}</span>` : '<span class="muted">—</span>'}</span>
          <span class="muted">${Math.round(B[m].kwh)} kWh</span>
          <b>${fmtR$(B[m].total)}</b></button>`).join('')}</div>
      ${months.length > 6 ? `<button type="button" class="link-btn bl-more" data-bill-all>${en.billAll ? 'Mostrar menos' : `Ver as ${months.length} contas`}</button>` : ''}
      <p class="en-note">Previsão estimada com o histórico das contas${f?.share ? ' e o consumo medido neste período' : ''}; a conta real pode variar.${state.demo ? ' Dados de exemplo (só out/26 é da sua conta).' : ''}</p>`;
  }

  /* Diálogo da conta */
  function openBill(month) {
    const dlg = $('#billDlg');
    if (!dlg) return;
    const B = bills();
    const def = month || mAdd(cycleOf(enKey(Date.now())).end.slice(0, 7), -1);
    const b = B[def] || {};
    $('#blFlag').innerHTML = '<option value="">Não sei</option>' + FLAGS.map((f) => `<option value="${f.id}">${esc(f.name)}</option>`).join('');
    $('#blMonth').value = def;
    $('#blKwh').value = b.kwh ? String(b.kwh).replace('.', ',') : '';
    $('#blTotal').value = b.total ? fmtIn(b.total, 2) : '';
    $('#blFlag').value = b.flag || '';
    $('#blTariff').value = b.tariff ? fmtIn(b.tariff) : '';
    $('#blCosip').value = b.cosip != null ? fmtIn(b.cosip, 2) : '';
    $('#blTitle').textContent = B[def] ? `Conta de ${mLabel(def)}` : 'Adicionar conta';
    $('#blDelete').hidden = !B[def];
    $('#blErr').hidden = true;
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
    setTimeout(() => $(B[def] ? '#blTotal' : '#blKwh').focus(), 50);
  }
  function closeBill() { const dlg = $('#billDlg'); if (dlg?.close) dlg.close(); else dlg?.removeAttribute('open'); }
  async function sendBill(body) {
    if (state.demo) {
      const c = en.data.contas || { bills: {} };
      if (body.action === 'billDelete') delete c.bills[body.month];
      else c.bills[body.month] = { kwh: body.kwh, total: body.total, flag: body.flag || null, tariff: body.tariff ?? null, cosip: body.cosip ?? null, at: Date.now() };
      en.data.contas = c; store.set('demoContas', JSON.stringify(c));
      return;
    }
    const { action, ...rest } = body;
    const r = await api(action, rest, '/api/energia');
    en.data = { ...(en.data || {}), contas: r.contas };
  }
  async function saveBill(ev) {
    ev.preventDefault();
    const err = (m) => { $('#blErr').textContent = m; $('#blErr').hidden = false; };
    const month = $('#blMonth').value, kwh = num($('#blKwh').value), total = num($('#blTotal').value);
    const opt = (q) => ($(q).value.trim() === '' ? null : num($(q).value));
    const tariff = opt('#blTariff'), cosip = opt('#blCosip');
    if (!/^\d{4}-\d{2}$/.test(month)) return err('Escolha o mês de referência da conta.');
    if (!(kwh > 0 && kwh < 100000)) return err('Informe o consumo do mês em kWh, por exemplo 447.');
    if (!(total > 0 && total < 100000)) return err('Informe o valor total da conta, por exemplo 432,04.');
    if (tariff != null && !(tariff > 0 && tariff < 10)) return err('A tarifa vai em R$ por kWh, por exemplo 0,877010.');
    if (cosip != null && !(cosip >= 0 && cosip < 1000)) return err('Valor da iluminação pública inválido.');
    const btn = $('#blSave'); btn.disabled = true;
    try {
      await sendBill({ action: 'bill', month, kwh, total, flag: $('#blFlag').value || null, tariff, cosip });
      en.tab = 'contas'; en.bill = month; closeBill(); renderEnergy(); toast(`Conta de ${mLabel(month)} salva`);
    } catch (e) { err(e.status === 401 ? 'PIN incorreto: confira em Ajustes.' : e.message); }
    finally { btn.disabled = false; }
  }
  async function deleteBill() {
    const month = $('#blMonth').value;
    if (!confirm(`Apagar a conta de ${mLabel(month)}?`)) return;
    try { await sendBill({ action: 'billDelete', month }); en.bill = null; closeBill(); renderEnergy(); toast('Conta apagada'); }
    catch (e) { $('#blErr').textContent = e.message; $('#blErr').hidden = false; }
  }
  if ($('#billDlg')) {
    $('#billForm').addEventListener('submit', saveBill);
    $('#blDelete').addEventListener('click', deleteBill);
    $('#billDlg').addEventListener('click', (e) => { if (e.target.closest('[data-dlg-close]') || e.target === $('#billDlg')) closeBill(); });
  }

  /* Diálogo da tarifa */
  const num = (v) => Number(String(v ?? '').trim().replace(/\s/g, '').replace(',', '.'));
  const fmtIn = (v, d = 6) => (v ? Number(v).toLocaleString('pt-BR', { maximumFractionDigits: d, useGrouping: false }) : '');
  function openTariff() {
    const dlg = $('#tariffDlg');
    if (!dlg) return;
    const today = enKey(Date.now()), cyc = cycleOf(today), t = tariffFor(cyc.start);
    $('#tfFlag').innerHTML = FLAGS.map((f) => `<option value="${f.id}">${esc(f.name)}</option>`).join('');
    $('#tfTariff').value = fmtIn(t.tariff);
    $('#tfFlag').value = flagById(t.flag)?.id || 'verde';
    $('#tfExtra').value = fmtIn(t.extra, 5) || '0';
    $('#tfDay').value = billDay();
    $('#tfErr').hidden = true;
    updTariffHint();
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
    setTimeout(() => $('#tfTariff').focus(), 50);
  }
  function updTariffHint() {
    const today = enKey(Date.now()), bd = num($('#tfDay').value);
    const cyc = cycleOf(today, bd >= 1 && bd <= 28 ? bd : billDay());
    const br = (k) => `${k.slice(8, 10)}/${k.slice(5, 7)}/${k.slice(0, 4)}`;
    const total = num($('#tfTariff').value) + (num($('#tfExtra').value) || 0);
    $('#tfCycle').textContent = `Vale para o período de ${br(cyc.start)} a ${br(cyc.end)} e os seguintes, até você mudar de novo.`;
    $('#tfTotal').textContent = total > 0 ? `Preço usado nas contas: R$ ${total.toLocaleString('pt-BR', { minimumFractionDigits: 3, maximumFractionDigits: 5 })} por kWh` : '';
  }
  function closeTariff() { const dlg = $('#tariffDlg'); if (dlg?.close) dlg.close(); else dlg?.removeAttribute('open'); }
  async function saveTariff(ev) {
    ev.preventDefault();
    const tariff = num($('#tfTariff').value), flagPerKwh = num($('#tfExtra').value) || 0, bd = num($('#tfDay').value);
    const err = (m) => { $('#tfErr').textContent = m; $('#tfErr').hidden = false; };
    if (!(tariff > 0 && tariff < 10)) return err('Informe a tarifa em R$ por kWh, por exemplo 0,877010.');
    if (!(flagPerKwh >= 0 && flagPerKwh < 2)) return err('O adicional da bandeira parece errado (use R$ por kWh, ex.: 0,01885).');
    if (!(Number.isInteger(bd) && bd >= 1 && bd <= 28)) return err('O dia da conta vai de 1 a 28.');
    const body = { cycle: cycleOf(enKey(Date.now()), bd).start, tariff, flag: $('#tfFlag').value, flagPerKwh, billDay: bd };
    const btn = $('#tfSave'); btn.disabled = true;
    try {
      if (state.demo) {
        const t = en.data.tarifas || { cycles: {} };
        t.billDay = bd; t.cycles = { ...t.cycles, [body.cycle]: { tariff, flag: body.flag, flagPerKwh, at: Date.now() } };
        en.data.tarifas = t; store.set('demoTarifas', JSON.stringify(t));
      } else {
        const r = await api('settings', body, '/api/energia');
        en.data = { ...(en.data || {}), tarifas: r.tarifas };
      }
      closeTariff();
      renderEnergy();
      toast('Tarifa salva');
    } catch (e) {
      err(e.status === 401 ? 'PIN incorreto: confira em Ajustes.' : e.message);
    } finally { btn.disabled = false; }
  }
  if ($('#tariffDlg')) {
    $('#tariffForm').addEventListener('submit', saveTariff);
    $('#tfFlag').addEventListener('change', updTariffHint);
    ['#tfTariff', '#tfExtra', '#tfDay'].forEach((q) => $(q).addEventListener('input', updTariffHint));
    $('#tariffDlg').addEventListener('click', (e) => { if (e.target.closest('[data-dlg-close]') || e.target === $('#tariffDlg')) closeTariff(); });
  }
  refreshEnergy();
  setInterval(() => { if (document.visibilityState === 'visible') refreshEnergy(); }, 5 * 60e3);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') refreshEnergy(); });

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
