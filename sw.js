"use strict";

importScripts("./emoji-catalog.js");

const CACHE = "bumpmessage-v9";
const SIMPLE_CSS = "https://cdn.simplecss.org/simple.min.css";
const APP_SHELL = [
  "./",
  "./index.html",
  "./styles.css",
  "./emoji-catalog.js",
  "./install.js",
  "./app.js",
  "./manifest.webmanifest",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/maskable-512.png",
  ...emojiCategories.flatMap(category => category.emojis.map(([emoji]) => emojiAssetPath(emoji)))
];

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(APP_SHELL);

    // The local stylesheet is sufficient for the UI, even if the CDN is unavailable.
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);
    try {
      const response = await fetch(SIMPLE_CSS, { mode: "no-cors", signal: controller.signal });
      if (response.ok || response.type === "opaque") {
        await cache.put(SIMPLE_CSS, response);
      }
    } catch {
      // Offline installation does not depend on the optional CDN stylesheet.
    } finally {
      clearTimeout(timeout);
    }
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys
      .filter((key) => key.startsWith("bumpmessage-") && key !== CACHE)
      .map((key) => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin && request.url !== SIMPLE_CSS) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const cached = await cache.match(request);
    if (cached) return cached;

    try {
      const response = await fetch(request);
      if (response.ok || response.type === "opaque") {
        if (request.url === SIMPLE_CSS) await cache.put(request, response.clone());
      }
      return response;
    } catch {
      if (request.mode === "navigate") {
        return cache.match("./index.html");
      }
      if (request.url === SIMPLE_CSS) {
        return new Response("", { headers: { "Content-Type": "text/css" } });
      }
      return Response.error();
    }
  })());
});
