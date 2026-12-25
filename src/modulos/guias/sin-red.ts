import { RUTA_GUIA } from "@/modulos/guias/rutas";

export const CACHE = "paneles-guias-v1";

type Respuesta = Pick<Response, "status" | "type" | "redirected" | "headers">;

// La única regla de qué se guarda: páginas de guías y ficheros de la aplicación que respondieron 200 desde el
// mismo origen. Con redirect: "manual", el 302 de Authentik llega como opaqueredirect y no pasa.
export function debeGuardar(url: URL, respuesta: Respuesta, origen: string): boolean {
  if (respuesta.status !== 200 || respuesta.type !== "basic" || respuesta.redirected) return false;
  if (url.origin !== origen || url.search !== "") return false;
  if (url.pathname.startsWith("/_next/static/")) return true;
  return RUTA_GUIA.test(url.pathname) && (respuesta.headers.get("content-type") ?? "").startsWith("text/html");
}

// La guarda la página y no el worker, que nunca escribe en la caché. Si algo falla (sin red), no borra nada.
export async function guardarParaSinRed(): Promise<void> {
  const cache = await caches.open(CACHE);
  const origen = location.origin;
  const estaticos = performance
    .getEntriesByType("resource")
    .map((e) => new URL(e.name))
    .filter((u) => u.origin === origen && u.pathname.startsWith("/_next/static/"))
    .map((u) => u.href);
  const urls = [new URL(location.pathname, origen).href, ...new Set(estaticos)];
  await Promise.allSettled(
    urls.map(async (href) => {
      const url = new URL(href);
      const respuesta = await fetch(url, { redirect: "manual", cache: "no-cache", credentials: "same-origin" });
      if (debeGuardar(url, respuesta, origen)) await cache.put(url, respuesta);
    }),
  );
}
