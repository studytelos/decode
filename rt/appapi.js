/* What an app made in the workshop can use: window.telos. The app runs in a locked frame; everything outside goes through here. */
(() => {
  'use strict';
  let seq = 0; const wait = new Map(), realFetch = window.fetch.bind(window), ROOT = new URL('..', document.currentScript.src).href;
  const host = (op, d) => new Promise((ok, no) => { const id = ++seq; wait.set(id, [ok, no]); parent.postMessage({ t: 'host', id, op, d }, '*'); });
  addEventListener('message', e => { if (e.source !== parent) return; const m = e.data || {}; if (m.t !== 'back') return; const w = wait.get(m.id); if (!w) return; wait.delete(m.id); m.e != null ? w[1](new Error(m.e)) : w[0](m.r); });
  const viaHost = async (input, init = {}) => { const url = String(input && input.url || input); let typed = null, body = init.body; if (body != null && typeof body !== 'string') body = body instanceof URLSearchParams ? String(body) : body instanceof ArrayBuffer || ArrayBuffer.isView(body) ? body : await (typed = new Response(body)).arrayBuffer(); const h = {}; new Headers(init.headers || {}).forEach((v, k) => { h[k] = v; }); if (typed && !h['content-type'] && typed.headers.get('content-type')) h['content-type'] = typed.headers.get('content-type'); const r = await host('fetch', { url: new URL(url, 'https://x.invalid/').href.replace(/^https:\/\/x\.invalid\//, ''), method: init.method || 'GET', headers: h, body }); return new Response([101, 204, 205, 304].includes(r.status) ? null : r.body, { status: r.status, statusText: r.statusText, headers: r.headers }); };
  window.fetch = (input, init) => { const url = String(input && input.url || input); return url.startsWith(ROOT) || /^(blob|data):/.test(url) ? realFetch(input, init) : viaHost(input, init); };
  window.telos = {
    host,
    cmd: line => host('cmd', String(line)), fetch: window.fetch, get: async u => (await window.fetch(u)).text(), getJSON: async u => (await window.fetch(u)).json(),
    read: name => host('read', String(name)), write: (name, text) => host('write', { name: String(name), text: String(text) }), files: () => host('files'), readFile: async path => (await host('readfile', { path: String(path), name: document.title })).body,
    // Kept between visits (the frame itself has no storage of its own).
    save: (key, value) => host('save', { key: String(key), value }), load: key => host('load', String(key)),
    title: t => host('title', String(t)), notify: t => host('notify', String(t)), close: () => host('close'), size: (w, h) => host('size', { w: +w, h: +h }),
  };
  const say = (k, a) => { try { parent.postMessage({ t: 'applog', k, s: a.map(x => typeof x === 'string' ? x : x instanceof Error ? x.stack || x.message : JSON.stringify(x)).join(' ').slice(0, 2000) }, '*'); } catch {} };
  for (const k of ['log', 'info', 'warn', 'error']) { const o = console[k].bind(console); console[k] = (...a) => { o(...a); say(k === 'warn' || k === 'error' ? 'err' : '', a); }; }
  addEventListener('error', e => say('err', [`${e.message}${e.lineno ? ' (line ' + e.lineno + ')' : ''}`])); addEventListener('unhandledrejection', e => say('err', [e.reason && (e.reason.message || String(e.reason))]));
})();
