/*
 * Takes photos and PDFs shared to WebFarm from the phone's share sheet and
 * hands them to the page at /share. It keeps nothing else: pages and figures
 * always come fresh from the server.
 */
const BOX = 'wf-shared';

self.addEventListener('install', (e) => {
  self.skipWaiting();
  // Tells the browser to load everything else without asking this file first.
  if (e.addRoutes) e.waitUntil(e.addRoutes({ condition: { requestMethod: 'GET' }, source: 'network' }).catch(() => undefined));
});

self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

async function receive(request) {
  const form = await request.formData();
  const box = await caches.open(BOX);
  for (const old of await box.keys()) await box.delete(old);
  const files = form.getAll('photo').filter((f) => f instanceof File && f.size).slice(0, 6);
  await Promise.all(
    files.map((f, i) =>
      box.put(`/share/${i}`, new Response(f, { headers: { 'Content-Type': f.type || 'application/octet-stream', 'X-Name': encodeURIComponent(f.name || 'photo') } })),
    ),
  );
  return Response.redirect('/share', 303);
}

self.addEventListener('fetch', (e) => {
  const { request } = e;
  if (request.method !== 'POST') return;
  const url = new URL(request.url);
  if (url.origin === self.location.origin && url.pathname === '/share/in') e.respondWith(receive(request));
});
