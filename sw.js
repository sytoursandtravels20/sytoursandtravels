/* ============================================================
   sw.js — Service Worker for SY Tours & Travels PWA.
   Caches the app shell and key pages so mobile travelers can
   browse saved prices and reach our Panjim team in low signal.
   ============================================================ */

const CACHE_VERSION = "sy-pwa-v2";
const SHELL_CACHE = CACHE_VERSION + "-shell";
const RUNTIME_CACHE = CACHE_VERSION + "-runtime";

const CORE_ASSETS = [
  "/",
  "/offline/",
  "/rentals/",
  "/two-wheelers/",
  "/taxi/",
  "/activities/",
  "/yachts/",
  "/package/",
  "/contact/",
  "/offers/",
  "/faq/",
  "/components/header.html",
  "/components/footer.html",
  "/css/home.css",
  "/css/header.css",
  "/css/footer.css",
  "/css/theme.css",
  "/css/activities.css",
  "/css/yachts.css",
  "/css/rentals.css",
  "/css/taxi.css",
  "/css/package-detail.css",
  "/css/faq.css",
  "/js/config.js",
  "/js/data.js",
  "/js/components.js",
  "/js/main.js",
  "/js/rentals.js",
  "/js/taxi.js",
  "/js/package-detail.js",
  "/sy-logo.svg",
  "/site.webmanifest",
  "/assets/icons/icon-192.png",
  "/assets/icons/icon-512.png",
  "/assets/icons/icon-maskable-512.png",
  "/assets/icons/apple-touch-icon.png"
];

// Live data, blog, and map tile hosts bypass the service worker; Google Sheets already has
// localStorage + LOCAL_DATA offline fallback inside js/components.js.
const BYPASS_HOSTS = [
  "docs.google.com",
  "googleusercontent.com",
  "blogspot.com",
  "arcgisonline.com",
  "nominatim.openstreetmap.org"
];

const UI_CDN_HOSTS = [
  "cdn.jsdelivr.net",
  "fonts.googleapis.com",
  "fonts.gstatic.com"
];

function shouldBypassHost(hostname) {
  return BYPASS_HOSTS.some(function (domain) {
    return hostname === domain || hostname.endsWith("." + domain);
  });
}

function isUiCdnHost(hostname) {
  return UI_CDN_HOSTS.some(function (domain) {
    return hostname === domain || hostname.endsWith("." + domain);
  });
}

function cacheIfOk(cacheName, request, response) {
  if (response && (response.ok || response.type === "opaque")) {
    const copy = response.clone();
    caches.open(cacheName).then(function (cache) {
      cache.put(request, copy);
    });
  }
  return response;
}

self.addEventListener("install", function (event) {
  event.waitUntil((async function () {
    const cache = await caches.open(SHELL_CACHE);
    // Guarantee the home and offline fallback shells first so offline launch always succeeds.
    await cache.addAll(["/", "/offline/"]);
    // Cache remaining assets with allSettled so one missing optional file never aborts install.
    await Promise.allSettled(
      CORE_ASSETS.filter(function (path) {
        return path !== "/" && path !== "/offline/";
      }).map(async function (path) {
        const res = await fetch(path, { cache: "no-cache" });
        if (res.ok) await cache.put(path, res);
      })
    );
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", function (event) {
  event.waitUntil((async function () {
    const keys = await caches.keys();
    await Promise.all(
      keys
        .filter(function (key) { return key !== SHELL_CACHE && key !== RUNTIME_CACHE; })
        .map(function (key) { return caches.delete(key); })
    );
    await self.clients.claim();
  })());
});

async function staleWhileRevalidate(request) {
  // Check exact URL first, then ignoreSearch so versioned ?v=... assets match precached base paths offline.
  const exact = await caches.match(request);
  const cached = exact || await caches.match(request, { ignoreSearch: true });
  const networkPromise = fetch(request)
    .then(function (response) { return cacheIfOk(RUNTIME_CACHE, request, response); })
    .catch(function () { return null; });

  if (cached) {
    return cached;
  }
  const fresh = await networkPromise;
  return fresh || Response.error();
}

async function networkFirst(request) {
  try {
    const response = await fetch(request);
    if (response && response.ok) {
      return cacheIfOk(RUNTIME_CACHE, request, response);
    }
    const cachedOnBadStatus = (await caches.match(request)) || (await caches.match(request, { ignoreSearch: true }));
    return cachedOnBadStatus || response;
  } catch (error) {
    const cached = (await caches.match(request)) || (await caches.match(request, { ignoreSearch: true }));
    return cached || Response.error();
  }
}

function isFreshCodeAsset(pathname) {
  return (
    pathname.endsWith(".css") ||
    pathname.endsWith(".js") ||
    pathname.endsWith(".html") ||
    pathname.startsWith("/components/") ||
    pathname === "/site.webmanifest"
  );
}

self.addEventListener("fetch", function (event) {
  const request = event.request;
  if (request.method !== "GET") return;

  let url;
  try {
    url = new URL(request.url);
  } catch (error) {
    return;
  }

  if (url.protocol !== "http:" && url.protocol !== "https:") return;
  if (shouldBypassHost(url.hostname)) return;

  const isSameOrigin = url.origin === self.location.origin;

  // Cache trusted UI CDNs (Bootstrap, Bootstrap Icons, Poppins) so offline pages keep full styling.
  if (!isSameOrigin) {
    if (isUiCdnHost(url.hostname)) {
      event.respondWith(staleWhileRevalidate(request));
    }
    return;
  }

  // Same-origin HTML navigations: network-first so prices and updates stay fresh, with offline fallback.
  if (request.mode === "navigate") {
    event.respondWith((async function () {
      try {
        const response = await fetch(request);
        return cacheIfOk(RUNTIME_CACHE, request, response);
      } catch (error) {
        const exact = await caches.match(request);
        if (exact) return exact;
        // ignoreSearch lets /package/?type=...&slug=... and /yachts/?type=Yacht open cached shells offline.
        const ignored = await caches.match(request, { ignoreSearch: true });
        if (ignored) return ignored;
        const offlinePage = await caches.match("/offline/");
        return offlinePage || new Response("You are offline. Call +91 90219 54978 for help.", {
          status: 503,
          headers: { "Content-Type": "text/plain; charset=utf-8" }
        });
      }
    })());
    return;
  }

  // Keep CSS, JS, components, and manifest network-first so code updates appear on the next online load.
  if (isFreshCodeAsset(url.pathname)) {
    event.respondWith(networkFirst(request));
    return;
  }

  event.respondWith(staleWhileRevalidate(request));
});
