// BUILD is injected from the exported pages and worker source.
const prefix = "obocas-public-";
const version = prefix + BUILD;
const shell = path => "/_next/static/shell/" + BUILD + path;
const asset = /^\/_next\/static\/(chunks|css|media)\/.+\.(js|css|woff2?)$/;
const pending = new Map();

self.addEventListener("install", event => event.waitUntil(self.skipWaiting()));
self.addEventListener("activate", event => event.waitUntil((async () => {
  for (const name of await caches.keys())
    if (name.startsWith(prefix) && name !== version) await caches.delete(name);
  await self.clients.claim();
})()));

function refresh(cache, key, html) {
  if (!pending.has(key)) {
    const task = (async () => {
      const r = await fetch(key, {credentials:"omit", redirect:"error", cache:html?"no-cache":"default"});
      const policy = r.headers.get("cache-control") || "";
      if (!r.ok || /private|no-store/i.test(policy) ||
          !(html ? r.headers.get("x-obocas-shell") === BUILD : policy.includes("immutable"))) {
        if (html && r.status === 404) {
          await cache.delete(key);
          await self.registration.update();
        }
        return;
      }
      await cache.put(key, r);
    })().finally(() => pending.delete(key));
    pending.set(key, task);
  }
  return pending.get(key);
}

// Only warm anonymous HTML without store data. Never fetch a slug or an API here.
self.addEventListener("message", event => {
  if (!["bn","ar","en"].includes(event.data)) return;
  event.waitUntil((async () => {
    const cache = await caches.open(version);
    const files = new Set();
    for (const page of ["","templates/","detail/","edit/"]) {
      const key = shell("/" + event.data + "/" + page);
      if (!await cache.match(key)) await refresh(cache,key,true);
      const r = await cache.match(key);
      if (!r) continue;
      for (const [,url] of (await r.text()).matchAll(/(?:src|href)="(\/_next\/static\/[^"]+)"/g))
        if (asset.test(url)) files.add(url);
    }
    const warm = async () => {
      for (const key of files) {
        files.delete(key);
        if (!await cache.match(key)) await refresh(cache,key,false).catch(()=>{});
      }
    };
    await Promise.all([warm(),warm()]);
  })().catch(()=>{}));
});

self.addEventListener("fetch", event => {
  const r = event.request, u = new URL(r.url);
  if (r.method !== "GET" || u.origin !== location.origin || u.search ||
      r.headers.has("authorization") || r.headers.has("range")) return;
  const page = r.mode === "navigate" &&
    /^\/(bn|en|ar)\/(?:(templates|edit)\/(?:([a-z0-9][a-z0-9-]*)\/)?)?$/.exec(u.pathname);
  if (!page && !asset.test(u.pathname)) return;
  const route = page && (page[2]==="templates" && page[3] ? "detail" : page[2]);
  const key = page ? shell("/"+page[1]+"/"+(route?route+"/":"")) : u.pathname;
  const cache = caches.open(version);
  const hit = cache.then(c=>c.match(key));
  const update = cache.then(c=>refresh(c,key,!!page)).catch(()=>{});
  event.waitUntil(update);
  event.respondWith((async()=>{
    // Revalidate the actual route online. Only anonymous shells are cached for offline use.
    if (page) {
      try { return await fetch(r, {cache:"no-cache"}); }
      catch (error) {
        const fallback = await hit;
        if (!fallback) throw error;
        return new Response(fallback.body, fallback);
      }
    }
    const cached = await hit.catch(()=>null);
    if (cached) return cached;
    await update;
    const fresh = await cache.then(c=>c.match(key)).catch(()=>null);
    if (fresh) return fresh;
    return fetch(r);
  })());
});
