const V = 'jl-a1a3d60f82';
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(['./', 'index.html', 'vendor/ts-fsrs.js', 'vendor/wanakana.js', 'cards.json'])).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('jl-') && k !== V && k !== 'jl-fonts').map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.origin !== location.origin) {
    if (!/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) return;
    e.respondWith(caches.open('jl-fonts').then(c => c.match(r).then(hit => hit || fetch(r).then(res => { c.put(r, res.clone()); return res; }).catch(() => new Response('', {status: 503})))));
    return;
  }
  const fresh = /\.(html|json|webmanifest)$|\/$/.test(u.pathname);
  e.respondWith(caches.open(V).then(async c => {
    const hit = await c.match(r, {ignoreSearch: true}) || (u.pathname.endsWith('/') ? await c.match('index.html') : null);
    const net = fetch(r).then(res => { if (res.ok && res.type === 'basic') c.put(r, res.clone()); return res; });
    if (hit) { if (fresh) e.waitUntil(net.catch(() => {})); return hit; }
    return net.catch(() => new Response('', {status: 504}));
  }));
});
