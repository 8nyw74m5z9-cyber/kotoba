// Síť napřed, při výpadku z mezipaměti – nová verze se projeví po znovuotevření aplikace.
const CACHE = 'kotoba-v60';
const SHELL = ['./', 'index.html', 'css/style.css', 'js/app.js', 'js/data.js', 'js/srs.js', 'js/speech.js', 'js/chat.js', 'js/store.js', 'js/profile.js', 'js/sync.js', 'js/glass.js', 'js/emoji.js', 'js/extra.js', 'js/scenes.js', 'js/garden.js', 'js/sounds.js', 'js/lesson.js', 'js/course.js', 'js/course2.js', 'js/course3.js', 'js/course4.js', 'js/course5.js', 'js/course6.js', 'js/course7.js', 'js/course8.js', 'js/course9.js', 'js/course10.js', 'js/course11.js', 'js/addwords.js', 'js/practice.js', 'js/course12.js', 'js/course13.js', 'js/course14.js', 'js/course15.js', 'js/program.js', 'js/tenses.js', 'js/sitsents.js', 'js/grammarinfo.js', 'js/verbs.js', 'js/typing.js', 'js/weak.js', 'js/placement.js', 'js/week.js', 'js/texts.js', 'js/recorder.js', 'js/kanjiparts.js', 'js/dialogs.js', 'js/packs.js', 'vendor/peerjs.min.js', 'vendor/anthropic-sdk.js', 'icons/pom.svg', 'manifest.json', 'icons/icon-192.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
// staré verze mezipaměti smazat (jinak se jich v telefonu hromadí desítky)
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && k !== 'kotoba-img').map(k => caches.delete(k)))).then(() => self.clients.claim())));

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  // 3D obrázky z CDN: uložit natrvalo, ať fungují i offline
  if (url.hostname === 'cdn.jsdelivr.net' && url.pathname.includes('fluent-emoji')) {
    e.respondWith(caches.open('kotoba-img').then(c => c.match(e.request).then(r => r || fetch(e.request).then(res => { if (res.ok) c.put(e.request, res.clone()); return res; }))));
    return;
  }
  if (url.origin !== location.origin) return;
  e.respondWith(
    fetch(e.request, { cache: 'no-cache' })
      .then(res => { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return res; })
      .catch(() => caches.match(e.request).then(r => r || caches.match('index.html')))
  );
});
