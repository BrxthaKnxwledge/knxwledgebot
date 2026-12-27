'use strict';
const CACHE = 'knxwledgebot-rebuild-v60-candidate';
/* Audit v59/v60 candidate: CacheStorage is origin-wide and this origin is shared
   with sibling apps. Activation cleanup deletes ONLY this app's own
   obsolete caches (prefix allowlist), never sibling caches. */
const OWN_CACHE_PREFIXES = ['knxwledgebot-rebuild-', 'knxwledgebot-shell-'];
const SHELL = ['./', 'index.html', 'brain.png', 'manifest.webmanifest'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys =>
    Promise.all(keys.filter(k => k !== CACHE && OWN_CACHE_PREFIXES.some(p => k.startsWith(p))).map(k => caches.delete(k)))
  ).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  // Anti-stale #6: live feeds network-only, NEVER cached — cross-origin,
  // market/record hosts+paths, and anything outside the shell list.
  if (url.origin !== location.origin) return;
  if (/workers\.dev|coinbase\.com|kraken\.com|kalshi|okx\.com|deribit\.com|mempool\.space|llama\.fi|yahoo\.com|alternative\.me|faireconomy\.media|binance\.us|gemini\.com|bitstamp\.net|crypto\.com/.test(url.hostname) ||
      /\/(markets|orderbook|trades|record|ticker|candles)/.test(url.pathname)) return;
  if (!SHELL.some(u => url.pathname.endsWith(u.replace('./','/')) || url.pathname.endsWith('/'))) return;
  e.respondWith(
    fetch(e.request).then(r => {
      const copy = r.clone();
      caches.open(CACHE).then(c => c.put(e.request, copy));
      return r;
    }).catch(() => caches.match(e.request))
  );
});
