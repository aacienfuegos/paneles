import { RUTA_GUIA } from "@/modulos/guias/rutas";
import { CACHE } from "@/modulos/guias/sin-red";

export const ESPERA_RED = 4000;

// El worker solo lee de la caché; quien guarda es la página (sin-red.ts). Con red, manda la red, también el 302
// de Authentik. Si la red tarda más de ESPERA_RED y hay copia, sale la copia; sin copia, se sigue esperando.
export const CODIGO_SW = `"use strict";
const CACHE = ${JSON.stringify(CACHE)};
const RUTA = ${RUTA_GUIA.toString()};
const ESPERA = ${ESPERA_RED};

function copia(url) {
  return caches
    .open(CACHE)
    .then((c) => c.match(url, { ignoreVary: true }))
    .catch(() => undefined);
}

function navegar(request, url) {
  return new Promise((resolver) => {
    let hecho = false;
    const responder = (r) => {
      if (!hecho) {
        hecho = true;
        resolver(r);
      }
    };
    fetch(request).then(responder, () => copia(url).then((c) => responder(c || Response.error())));
    setTimeout(() => copia(url).then((c) => c && responder(c)), ESPERA);
  });
}

function estatico(request) {
  return copia(request.url).then((c) => c || fetch(request));
}

self.addEventListener("install", () => self.skipWaiting());

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((claves) => Promise.all(claves.filter((k) => k.startsWith("paneles-guias-") && k !== CACHE).map((k) => caches.delete(k)))),
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (request.mode === "navigate" && url.search === "" && RUTA.test(url.pathname)) {
    event.respondWith(navegar(request, url.origin + url.pathname));
  } else if (url.pathname.startsWith("/_next/static/")) {
    event.respondWith(estatico(request));
  }
});
`;
