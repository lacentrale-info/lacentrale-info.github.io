/* Service worker du Studio : reçoit ce qui est partagé depuis une autre appli (Facebook, galerie…) :
   texte, lien et captures d'écran sont gardés un instant, puis le Studio les met dans « Confier à Claude ». */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'POST' || !u.pathname.endsWith('/partage')) return;
  e.respondWith((async () => {
    try {
      const f = await e.request.formData(), c = await caches.open('partage');
      for (const k of await c.keys()) await c.delete(k);
      const fichiers = f.getAll('fichiers').filter(x => x && x.size);
      for (let i = 0; i < fichiers.length; i++)
        await c.put('fichier-' + i, new Response(fichiers[i], { headers: { 'Content-Type': fichiers[i].type || 'image/jpeg', 'X-Nom': encodeURIComponent(fichiers[i].name || '') } }));
      await c.put('infos', new Response(JSON.stringify({ titre: f.get('title') || '', texte: f.get('text') || '', lien: f.get('lien') || '', n: fichiers.length })));
    } catch (err) {}
    return Response.redirect(new URL('./?partage=1', self.registration.scope).href, 303);
  })());
});
