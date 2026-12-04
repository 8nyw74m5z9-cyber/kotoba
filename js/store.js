// Úložiště v telefonu, rozdělené po profilech. Klíče profilu: kotoba.p.<id>.<klíč>
const LS = 'kotoba.';
const GLOBAL = new Set(['profiles', 'profile', 'friends', 'device', 'pairs']);
const LEGACY = ['lang', 'settings', 'srs.en', 'srs.ja', 'new.en', 'new.ja', 'days', 'kana', 'chat.en', 'chat.ja', 'memo.best.en', 'memo.best.ja'];

function rawGet(k, d) {
  try { const v = localStorage.getItem(LS + k); return v == null ? d : JSON.parse(v); } catch { return d; }
}
function rawSet(k, v) { localStorage.setItem(LS + k, JSON.stringify(v)); }

let pid = rawGet('profile', null);
const full = (k, id = pid) => GLOBAL.has(k) ? k : 'p.' + id + '.' + k;

export const store = {
  get: (k, d) => rawGet(full(k), d),
  set: (k, v) => rawSet(full(k), v),
  remove: k => localStorage.removeItem(LS + full(k)),
  getFor: (id, k, d) => rawGet(full(k, id), d),
};

export const profiles = {
  list: () => rawGet('profiles', []),
  current() { return this.list().find(p => p.id === pid) || null; },
  create(name, avatar) {
    const list = this.list();
    const id = Math.random().toString(36).slice(2, 10);
    list.push({ id, name, avatar, created: Date.now() });
    rawSet('profiles', list);
    // první profil převezme data z doby před profily
    if (list.length === 1) {
      for (const k of LEGACY) {
        const v = localStorage.getItem(LS + k);
        if (v != null) { localStorage.setItem(LS + 'p.' + id + '.' + k, v); localStorage.removeItem(LS + k); }
      }
    }
    this.use(id);
    return id;
  },
  use(id) { pid = id; rawSet('profile', id); },
  update(id, patch) {
    rawSet('profiles', this.list().map(p => p.id === id ? { ...p, ...patch } : p));
  },
  remove(id) {
    rawSet('profiles', this.list().filter(p => p.id !== id));
    Object.keys(localStorage).filter(k => k.startsWith(LS + 'p.' + id + '.')).forEach(k => localStorage.removeItem(k));
    if (pid === id) { const first = this.list()[0]; pid = first ? first.id : null; rawSet('profile', pid); }
  },
};
