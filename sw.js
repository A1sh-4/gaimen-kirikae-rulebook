/* Offline support for the Gaimen Kirikae Rulebook and mock test.
   Pages are always fetched from the network first, so visitors never see an old copy while online;
   the saved copy is used only when the network fails. Stamped assets (?v=...) never change, so they come from the cache. */
const CACHE = "gk-v1";

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(
  caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())
));

/* Keep one copy per file: drop older ?v= versions of the same path. */
async function put(cache, request, response) {
  const url = new URL(request.url || request);
  if (url.search) {
    const old = await cache.keys();
    await Promise.all(old.filter(r => { const u = new URL(r.url); return u.pathname === url.pathname && u.search !== url.search; }).map(r => cache.delete(r)));
  }
  await cache.put(request, response);
}

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  if (url.search.startsWith("?v=")) {
    e.respondWith(caches.open(CACHE).then(async cache => {
      const hit = await cache.match(req);
      if (hit) return hit;
      try {
        const res = await fetch(req);
        if (res.ok) e.waitUntil(put(cache, req, res.clone()));
        return res;
      } catch (err) {
        /* offline and this exact version isn't saved: an older copy of the same file is better than none */
        return (await cache.match(req, { ignoreSearch: true })) || Response.error();
      }
    }));
    return;
  }
  e.respondWith(
    fetch(req).then(res => {
      if (res.ok) { const copy = res.clone(); e.waitUntil(caches.open(CACHE).then(c => put(c, req, copy))); }
      return res;
    }).catch(async () => (await caches.match(req, { ignoreSearch: req.mode === "navigate" })) || Response.error())
  );
});

/* A page asks us to save itself and its sister page (rulebook <-> mock test) with everything they load. */
self.addEventListener("message", e => {
  const pages = e.data && e.data.save;
  if (!Array.isArray(pages)) return;
  e.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    for (const page of pages.slice(0, 4)) {
      try {
        const pageUrl = new URL(page, location.href);
        if (pageUrl.origin !== location.origin) continue;
        /* no-cache: check with the server, so the saved page and the files it names always match */
        const res = await fetch(pageUrl.href, { cache: "no-cache" });
        if (!res.ok) continue;
        const html = await res.clone().text();
        await put(cache, pageUrl.href, res);
        const files = [...html.matchAll(/<(?:script[^>]*\ssrc|link[^>]*rel="(?:stylesheet|icon|manifest)"[^>]*\shref)="([^"]+)"/g)].map(m => new URL(m[1], pageUrl).href)
          .filter(u => new URL(u).origin === location.origin);
        for (const f of files) {
          if (await cache.match(f)) continue;
          try { const r = await fetch(f); if (r.ok) await put(cache, f, r); } catch (err) {}
        }
      } catch (err) {}
    }
  })());
});
