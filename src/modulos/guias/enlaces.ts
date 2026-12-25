// Sin Zod: se usan en el esquema y al pintar, también en el cliente.

const SUFIJOS_INTERNOS = [".lan", ".local", ".localhost", ".internal", ".home.arpa", ".ts.net"] as const;

// URL ya normaliza las IPv4 escritas de otra forma (https://0x7f.1/ da 127.0.0.1).
const IPV4 = /^\d{1,3}(\.\d{1,3}){3}$/;

// Solo hosts públicos: un enlace de una guía no puede llevar a un servicio de casa ni del tailnet.
function hostPublico(host: string): boolean {
  return (
    host.includes(".") &&
    !host.endsWith(".") &&
    !host.startsWith("[") &&
    !IPV4.test(host) &&
    !SUFIJOS_INTERNOS.some((s) => host.endsWith(s))
  );
}

export function enlaceSeguro(enlace: string): boolean {
  if (enlace.length > 500 || !URL.canParse(enlace)) return false;
  const url = new URL(enlace);
  return (
    url.protocol === "https:" &&
    url.username === "" &&
    url.password === "" &&
    url.port === "" &&
    hostPublico(url.hostname)
  );
}

// Host exacto y ruta: /url?q= de Google es una redirección a cualquier sitio.
export function mapaSeguro(enlace: string): boolean {
  if (!enlaceSeguro(enlace)) return false;
  const { hostname, pathname } = new URL(enlace);
  const rutaMaps = pathname === "/maps" || pathname.startsWith("/maps/");
  switch (hostname) {
    case "www.google.com":
      return rutaMaps;
    case "maps.google.com":
      return rutaMaps || pathname === "/";
    case "maps.app.goo.gl":
    case "www.openstreetmap.org":
      return true;
    default:
      return false;
  }
}
