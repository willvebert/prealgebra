/**
 * service-worker.js — Offline-First Cache for Prealgebra Self-Study Suite
 * Shared by index.html and drill.html with { scope: "./" }
 */
"use strict";

const CACHE_NAME = "pa-suite-v2.4.1";

const PRECACHE_URLS = [
  "./",
  "./index.html",
  "./drill.html",
  "./styles.css",
  "./engine.js",
  "./lessons-data.js",
  "./lessons-u0-u2.js",
  "./lessons-u3-u5.js",
  "./lessons-u6-u9.js",
  "./widgets.js",
  "./arith-drill.js",
  "./sync.js",
  "./optional-content.js",
  "./vendor/qr-svg.min.js",
  "./manifest-desktop.json",
  "./manifest-drill.json",
  "./assets/katex/katex.min.css",
  "./assets/katex/katex.min.js",
  "./assets/katex/fonts/KaTeX_AMS-Regular.woff2",
  "./assets/katex/fonts/KaTeX_Caligraphic-Bold.woff2",
  "./assets/katex/fonts/KaTeX_Caligraphic-Regular.woff2",
  "./assets/katex/fonts/KaTeX_Fraktur-Bold.woff2",
  "./assets/katex/fonts/KaTeX_Fraktur-Regular.woff2",
  "./assets/katex/fonts/KaTeX_Main-Bold.woff2",
  "./assets/katex/fonts/KaTeX_Main-BoldItalic.woff2",
  "./assets/katex/fonts/KaTeX_Main-Italic.woff2",
  "./assets/katex/fonts/KaTeX_Main-Regular.woff2",
  "./assets/katex/fonts/KaTeX_Math-BoldItalic.woff2",
  "./assets/katex/fonts/KaTeX_Math-Italic.woff2",
  "./assets/katex/fonts/KaTeX_SansSerif-Bold.woff2",
  "./assets/katex/fonts/KaTeX_SansSerif-Italic.woff2",
  "./assets/katex/fonts/KaTeX_SansSerif-Regular.woff2",
  "./assets/katex/fonts/KaTeX_Script-Regular.woff2",
  "./assets/katex/fonts/KaTeX_Size1-Regular.woff2",
  "./assets/katex/fonts/KaTeX_Size2-Regular.woff2",
  "./assets/katex/fonts/KaTeX_Size3-Regular.woff2",
  "./assets/katex/fonts/KaTeX_Size4-Regular.woff2",
  "./assets/katex/fonts/KaTeX_Typewriter-Regular.woff2"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      cache.addAll(PRECACHE_URLS.map((u) => new Request(u, { cache: "reload" })))
    )
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((k) => k.startsWith("pa-suite-") && k !== CACHE_NAME)
          .map((k) => caches.delete(k))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
  if (event.data && event.data.type === "GET_CACHE_NAME" && event.ports && event.ports[0]) {
    event.ports[0].postMessage({ cacheName: CACHE_NAME });
  }
});

self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);

  // Network-only bypass for external origins (strictly never cache Apps Script endpoints)
  if (
    url.origin !== self.location.origin ||
    url.hostname === "script.google.com" ||
    url.hostname === "script.googleusercontent.com" ||
    url.hostname.endsWith(".googleusercontent.com")
  ) {
    event.respondWith(fetch(event.request));
    return;
  }

  // Only cache GET requests
  if (event.request.method !== "GET") {
    event.respondWith(fetch(event.request));
    return;
  }

  // Cache-first with { ignoreSearch: true } so ?review=... and ?sync=... resolve cleanly offline
  event.respondWith(
    caches.match(event.request, { ignoreSearch: true }).then((cached) => {
      if (cached) return cached;
      return fetch(event.request).then((networkRes) => {
        if (networkRes && networkRes.ok && networkRes.type === "basic") {
          const clone = networkRes.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return networkRes;
      });
    })
  );
});
