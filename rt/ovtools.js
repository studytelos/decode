/* What an overlay can reach in Telosphere besides itself: the map, the music, the website it is pinned in, code, the terminal, notes and live streams.
   Runs in the locked frame, after appapi.js. Everything is asked from Telosphere (overpin.js), which decides what is allowed. */
'use strict';
(() => {
  const T = window.telos, use = (f, ...a) => T.host('use', { f, a }), subs = new Map(); let n = 0;
  const on = (name, f, o) => { let s = subs.get(name); if (!s) { subs.set(name, s = new Set()); use('on', name, o || null).catch(e => { console.warn(e.message); }); } else if (o) use('on', name, o).catch(() => {}); s.add(f); return () => { s.delete(f); if (!s.size) { subs.delete(name); use('off', name).catch(() => {}); } }; };
  addEventListener('message', e => { if (e.source !== parent) return; const m = e.data || {}; if (m.t !== 'event') return; for (const f of [...subs.get(m.n) || []]) try { f(m.d); } catch (x) { console.error(x); } if (m.n === 'pin') dispatchEvent(new CustomEvent('telos-pin', { detail: m.d })); });
  const all = (t, l) => Object.fromEntries(l.map(k => [k, (...a) => use(t + '.' + k, ...a)]));
  // Output that comes while something runs: run(..., { onData: text => ... })
  const live = async (f, args, o = {}) => { const id = 'run' + ++n, off = o.onData ? on(id, o.onData) : null; try { return await use(f, ...args, { ...o, onData: undefined, id }); } finally { if (off) off(); } };
  T.map = { ...all('map', ['open', 'getView', 'flyTo', 'fit', 'addMarkers', 'addLayer', 'drawLine', 'drawArea', 'remove', 'clear', 'getLayerItems', 'layers', 'turnLayer', 'base', 'search']), onMove: f => on('map.move', f), onReady: f => on('map.ready', f), onClick: (f, o) => on('map.click', f, o), onItemClick: f => on('map.item', f) };
  T.music = { ...all('music', ['status', 'play', 'pause', 'toggle', 'next', 'previous', 'seek', 'volume', 'queue', 'find', 'levels']), onTrackChange: f => on('music.track', f), onChange: f => on('music.change', f), onLevels: f => on('music.levels', f) };
  T.tab = { ...all('tab', ['url', 'title', 'text']), open: u => T.open(u), onNavigate: f => on('tab.nav', f) };
  T.code = { run: (lang, code, args, o) => typeof args === 'object' && args ? live('code.run', [lang, code, ''], args) : live('code.run', [lang, code, args || ''], o) };
  T.workshop = { list: () => T.host('files'), run: (name, args, o) => typeof args === 'object' && args ? live('workshop.run', [name, ''], args) : live('workshop.run', [name, args || ''], o) };
  T.terminal = { run: (line, o) => live('terminal.run', [line], o) };
  T.memory = all('memory', ['list']); T.notes = all('notes', ['list', 'read']); T.cases = all('cases', ['list', 'read']);
  // Files the person picks. They stay in this overlay.
  T.pickFiles = (o = {}) => new Promise(ok => { const i = document.createElement('input'); i.type = 'file'; i.accept = o.accept || ''; i.multiple = !!o.multiple; i.hidden = true; i.onchange = () => { ok([...i.files]); i.remove(); }; i.addEventListener('cancel', () => { ok([]); i.remove(); }); document.body.append(i); i.click(); });
  // A live stream: a WebSocket (wss://), server-sent events, or a long answer that comes line by line (kind: 'lines').
  T.stream = async (url, o = {}) => { const f = typeof o === 'function' ? { onMessage: o } : o, id = 'str' + ++n, off = on(id, d => { if (d.open) f.onOpen && f.onOpen(); else if (d.end) { off(); f.onClose && f.onClose(d.why || ''); } else f.onMessage && f.onMessage(d.m, d.name); }); try { await use('stream.open', id, String(url), f.kind || ''); } catch (e) { off(); throw e; } return { send: x => use('stream.send', id, typeof x === 'string' ? x : JSON.stringify(x)), close: () => { off(); return use('stream.close', id); } }; };
  // For buttons of your own instead of those of the frame. close() is in appapi.js. They work when the person presses something.
  T.openChat = on => T.host('chat', on === undefined ? true : on); T.closeChat = () => T.host('chat', false); T.toggleChat = () => T.host('chat', 'toggle'); T.openMenu = () => T.host('menu');
  // A chat of your own instead of the one beside the page. The messages come as Markdown; markdown(text) makes them safe page parts.
  T.chat = { ...all('chat', ['send', 'stop', 'history', 'status', 'press']), onMessage: f => on('chat.message', f), onChange: f => on('chat.change', f), markdown: t => { const d = document.createDocumentFragment(); d.append(...(T.markdown ? T.markdown(t) : [String(t)])); return d; } };
  // The link of one item (a card, a place) of an overlay that is online. It is copied, or a phone opens its share menu. telos.item says which item such a link asked for.
  T.share = (id, title) => T.host('share', { id: String(id), title: title ? String(title) : '' }); T.item = '';
  T.pin = { info: () => use('pin.info'), size: (w, h) => use('pin.size', w, h), fold: () => use('pin.fold') };
  // Every so many seconds, but not while the window or the tab cannot be seen, unless you say always.
  T.every = (s, f, o = {}) => { const go = () => { if (o.always || !document.hidden) Promise.resolve().then(f).catch(e => console.error(e)); }, t = setInterval(go, Math.max(.2, +s || 1) * 1000); if (o.now !== false) go(); return () => clearInterval(t); };
})();
