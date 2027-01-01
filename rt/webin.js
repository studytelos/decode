/* Inside an overlay that is online, after the other scripts: what it can do in any browser. What needs Telosphere itself says so. */
'use strict';
(() => {
  const T = window.telos, no = () => Promise.reject(new Error('This part only works in Telosphere.')), pop = u => { const w = window.open(u, '_blank', 'noopener'); return Promise.resolve(w !== undefined); };
  T.online = true; T.item = (window.__ov || {}).item || ''; T.open = u => /^https?:\/\//i.test(u) ? pop(String(u)) : Promise.reject(new Error('Only web addresses can be opened.'));
  T.cmd = line => { const m = /^\s*map-at\s+(-?[\d.]+)[\s,]+(-?[\d.]+)(?:\s+(\d+))?/.exec(String(line)); if (!m) return no(); return pop(`https://www.openstreetmap.org/?mlat=${m[1]}&mlon=${m[2]}#map=${m[3] || 15}/${m[1]}/${m[2]}`); };
  T.openChat = T.toggleChat = T.openMenu = () => T.notify('The AI chat is only in Telosphere.'); T.closeChat = () => Promise.resolve(); T.ask = () => T.openChat();
  // The page around this one brings in a newer version by itself when you are not busy here.
  let last = 0; const act = () => { const t = Date.now(); if (t - last > 2000) { last = t; parent.postMessage({ t: 'act' }, '*'); } }; for (const k of ['pointerdown', 'pointermove', 'keydown', 'wheel', 'touchmove', 'scroll']) addEventListener(k, act, { capture: true, passive: true });
})();
