// Automatické sdílení výsledků mezi spárovanými telefony – WebRTC přes PeerJS (bez vlastního serveru).
// Každý telefon má stálý kód; spárované telefony se při otevření aplikace samy najdou a vymění si snímky profilů.
import { store, profiles } from './store.js';
import { snapshot, mergeSnap } from './profile.js';

const PREFIX = 'kotoba-v1-';
const ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
let loading = null, peer = null, onChange = () => {}, timer = null;
let accepting = 0; // do kdy (čas) se smí spárovat nový telefon – jen když je otevřené okno párování
const conns = new Map(); // kód zařízení → spojení
export const online = new Set();

function loadPeer() {
  if (window.Peer) return Promise.resolve();
  if (!loading) loading = new Promise((res, rej) => {
    const s = document.createElement('script');
    s.src = 'vendor/peerjs.min.js'; // PeerJS 1.5.4 přímo v aplikaci
    s.onload = res; s.onerror = () => { loading = null; rej(new Error('Nepodařilo se načíst spojení (je internet?)')); };
    document.head.appendChild(s);
  });
  return loading;
}

export function myCode() {
  let c = store.get('device', null);
  if (!c) { c = Array.from({ length: 6 }, () => ABC[Math.floor(Math.random() * ABC.length)]).join(''); store.set('device', c); }
  return c;
}
export const pairs = () => store.get('pairs', []);
function savePair(code, name) {
  const l = pairs(), p = l.find(x => x.code === code);
  if (p) { if (name) p.name = name; p.t = Date.now(); } else l.push({ code, name: name || '', t: Date.now() });
  store.set('pairs', l);
}
export function unpair(code) {
  store.set('pairs', pairs().filter(p => p.code !== code));
  const c = conns.get(code); if (c) try { c.close(); } catch { }
  conns.delete(code); online.delete(code); onChange();
}

const hello = () => ({ k: 'kotoba', v: 1, from: myCode(), names: profiles.list().map(p => p.name).join(', '), snaps: profiles.list().map(p => snapshot(p.id)) });

function attach(c, code) {
  c.on('open', () => { c.send(hello()); });
  c.on('data', d => {
    if (!d || d.k !== 'kotoba' || !d.from || d.from === myCode()) return;
    const known = pairs().some(p => p.code === d.from);
    if (!known) { // cizí telefon pustíme jen během párování a jen se zprávou o párování
      const pairing = Date.now() < accepting;
      if (!pairing) { c.close(); return; }
      if (!d.pair) return; // běžný pozdrav, potvrzení párování přijde vzápětí
    }
    savePair(d.from, String(d.names || '').slice(0, 60));
    if (!conns.has(d.from) || conns.get(d.from) !== c) { const old = conns.get(d.from); conns.set(d.from, c); if (old && old !== c) try { old.close(); } catch { } }
    online.add(d.from);
    let n = 0;
    for (const s of d.snaps || []) if (mergeSnap(s)) n++;
    if (d.pair && !d.ack) c.send({ ...hello(), pair: true, ack: true });
    onChange({ from: d.from, names: d.names, updated: n, paired: !!d.pair });
  });
  const gone = () => { for (const [k, v] of conns) if (v === c) { conns.delete(k); online.delete(k); } onChange(); };
  c.on('close', gone); c.on('error', gone);
}

async function ensurePeer() {
  await loadPeer();
  if (peer && !peer.destroyed && !peer.disconnected) return peer;
  if (peer && peer.disconnected && !peer.destroyed) { try { peer.reconnect(); } catch { } return peer; }
  return new Promise((res, rej) => {
    peer = new window.Peer(PREFIX + myCode());
    peer.on('open', () => res(peer));
    peer.on('connection', c => attach(c));
    peer.on('disconnected', () => { try { peer.reconnect(); } catch { } });
    peer.on('error', e => {
      if (e.type === 'unavailable-id') { // kód obsazený (stará záložka) – zkusit za chvíli
        try { peer.destroy(); } catch { } peer = null; rej(new Error('Spojení je otevřené v jiném okně'));
      } else if (e.type !== 'peer-unavailable') rej(e);
    });
  });
}

function dial(code, pair = false) {
  if (conns.has(code) && conns.get(code).open) return conns.get(code);
  const c = peer.connect(PREFIX + code, { reliable: true });
  if (pair) c.on('open', () => c.send({ ...hello(), pair: true }));
  attach(c, code);
  return c;
}

// Spustit (jen když jsou spárované telefony) a znovu se spojit po návratu do aplikace
export async function startSync(cb) {
  if (cb) onChange = cb;
  if (!pairs().length) return;
  try { await ensurePeer(); } catch { return; }
  for (const p of pairs()) dial(p.code);
  clearInterval(timer);
  timer = setInterval(pushNow, 45000);
}
export function pushNow() {
  for (const c of conns.values()) if (c.open) try { c.send(hello()); } catch { }
}
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && pairs().length) startSync();
  else pushNow();
});

// Párování: zadám kód druhého telefonu. Druhý musí mít otevřenou aplikaci.
export async function pairWith(code) {
  code = String(code).toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (code.length !== 6) throw new Error('Kód má 6 znaků.');
  if (code === myCode()) throw new Error('To je kód tohoto telefonu.');
  accepting = Date.now() + 60000;
  await ensurePeer();
  return new Promise((res, rej) => {
    const t = setTimeout(() => { off(); rej(new Error('Druhý telefon se neozval. Má otevřenou Kotobu?')); }, 15000);
    const prev = onChange;
    const off = () => { clearTimeout(t); onChange = prev; accepting = 0; };
    onChange = info => { prev(info); if (info && info.from === code) { off(); startSync(); res(info); } };
    const c = dial(code, true);
    peer.once?.('error', e => { if (e.type === 'peer-unavailable') { off(); try { c.close(); } catch { } rej(new Error('Telefon s tímto kódem teď není online. Má otevřenou Kotobu?')); } });
  });
}
// Telefon, který ukazuje svůj kód, musí poslouchat i bez párování
export async function listenForPair() { accepting = Date.now() + 10 * 60000; await ensurePeer(); }
export function stopPairing() { accepting = 0; }
