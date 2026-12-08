/* Service worker — Décodeur Voyants
   Stratégie : tout est mis en cache à l’installation, puis servi depuis le cache
   (hors ligne OK). En ligne, le cache est rafraîchi en arrière-plan.
   Pour publier une mise à jour : changez le numéro de VERSION ci-dessous. */
const VERSION = "v2.0.0";
const CACHE = "voyants-" + VERSION;
const FICHIERS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./icon-192.png",
  "./icon-512.png",
  "./icon-maskable-512.png"
];

// Installation : pré-cache de tous les fichiers essentiels
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FICHIERS)).then(() => self.skipWaiting()));
});

// Activation : suppression des anciens caches
self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(noms => Promise.all(noms.filter(n => n !== CACHE).map(n => caches.delete(n))))
      .then(() => self.clients.claim())
  );
});

// Requêtes : cache d’abord, réseau en secours, mise à jour en arrière-plan
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then(enCache => {
      const reseau = fetch(req).then(rep => {
        if (rep && rep.ok) { const copie = rep.clone(); caches.open(CACHE).then(c => c.put(req, copie)); }
        return rep;
      }).catch(() => enCache || caches.match("./index.html"));
      return enCache || reseau;
    })
  );
});
