/* Caches the app shell and the Firebase SDK so VibeDeck opens without a network. Media lives in IndexedDB. */
const CACHE = 'vibedeck-shell-v4';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icon.svg'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('vibedeck-') && n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  const shell = url.origin === location.origin && SHELL.some(p => new URL(p, location).pathname === url.pathname);
  const sdk = url.href.startsWith('https://www.gstatic.com/firebasejs/');
  if (e.request.method !== 'GET' || (!shell && !sdk)) return; // never intercept media or radio streams
  const fresh = () => fetch(e.request).then(r => { if (r.ok || r.type === 'opaque') { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); } return r; });
  e.respondWith(sdk ? caches.match(e.request).then(c => c || fresh()) : fresh().catch(() => caches.match(e.request, { ignoreSearch: true })));
});
