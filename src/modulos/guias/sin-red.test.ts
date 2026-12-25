import { runInNewContext } from "node:vm";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GET } from "@/app/guias/sw.js/route";
import { CACHE, debeGuardar } from "@/modulos/guias/sin-red";
import { CODIGO_SW, ESPERA_RED } from "@/modulos/guias/sw";

const ORIGEN = "https://paneles.lan";

function respuesta(cambios: Partial<{ status: number; type: ResponseType; redirected: boolean; tipo: string }> = {}) {
  const { status = 200, type = "basic", redirected = false, tipo = "text/html; charset=utf-8" } = cambios;
  return { status, type, redirected, headers: new Headers({ "content-type": tipo }) };
}

describe("debeGuardar", () => {
  it.each([
    ["una guía", `${ORIGEN}/guias/mna-cdmx`, respuesta()],
    ["el índice", `${ORIGEN}/guias`, respuesta()],
    ["un fichero de la aplicación", `${ORIGEN}/_next/static/chunks/app.js`, respuesta({ tipo: "application/javascript" })],
  ])("guarda %s que respondió 200", (_, url, r) => {
    expect(debeGuardar(new URL(url), r, ORIGEN)).toBe(true);
  });

  it.each([
    ["el 302 a Authentik (opaqueredirect)", `${ORIGEN}/guias/mna-cdmx`, respuesta({ status: 0, type: "opaqueredirect" })],
    ["un 302", `${ORIGEN}/guias/mna-cdmx`, respuesta({ status: 302 })],
    ["una respuesta tras una redirección", `${ORIGEN}/guias/mna-cdmx`, respuesta({ redirected: true })],
    ["un 404", `${ORIGEN}/guias/no-existe`, respuesta({ status: 404 })],
    ["un 500", `${ORIGEN}/guias/mna-cdmx`, respuesta({ status: 500 })],
    ["una respuesta opaca", `${ORIGEN}/guias/mna-cdmx`, respuesta({ type: "opaque" })],
    ["otro origen", "https://auth.lan/guias/mna-cdmx", respuesta()],
    ["la API", `${ORIGEN}/api/guias`, respuesta({ tipo: "application/json" })],
    ["el inicio de sesión de Authentik", `${ORIGEN}/outpost.goauthentik.io/start`, respuesta()],
    ["una petición RSC", `${ORIGEN}/guias/mna-cdmx?_rsc=1`, respuesta({ tipo: "text/x-component" })],
    ["el índice con parámetros", `${ORIGEN}/guias?x=1`, respuesta()],
    ["el worker", `${ORIGEN}/guias/sw.js`, respuesta({ tipo: "text/javascript" })],
    ["una guía que no es HTML", `${ORIGEN}/guias/mna-cdmx`, respuesta({ tipo: "application/json" })],
    ["la portada", `${ORIGEN}/`, respuesta()],
    ["compras", `${ORIGEN}/compras`, respuesta()],
  ])("no guarda %s", (_, url, r) => {
    expect(debeGuardar(new URL(url), r, ORIGEN)).toBe(false);
  });
});

interface Evento {
  readonly request: { readonly method: string; readonly mode: string; readonly url: string };
  readonly respondWith: ReturnType<typeof vi.fn>;
  readonly waitUntil: ReturnType<typeof vi.fn>;
}

// El worker de verdad, en node:vm, con dobles de self, caches y fetch.
function arrancar(guardadas: Record<string, Response>, red: (url: string) => Promise<Response>) {
  const oyentes = new Map<string, (e: Evento) => void>();
  const put = vi.fn();
  const borradas: string[] = [];
  const fetch = vi.fn((request: { url: string } | string) => red(typeof request === "string" ? request : request.url));
  const caches = {
    open: async (nombre: string) => ({
      match: async (url: string) => (nombre === CACHE ? guardadas[url]?.clone() : undefined),
      put,
    }),
    keys: async () => ["paneles-guias-v0", CACHE, "otra-app"],
    delete: async (nombre: string) => borradas.push(nombre),
  };
  const self = {
    location: new URL(`${ORIGEN}/guias/sw.js`),
    addEventListener: (tipo: string, f: (e: Evento) => void) => oyentes.set(tipo, f),
    skipWaiting: vi.fn(),
  };
  runInNewContext(CODIGO_SW, {
    self,
    caches,
    fetch,
    URL,
    Response,
    setTimeout: (f: () => void, ms: number) => setTimeout(f, ms),
  });

  function pedir(url: string, { method = "GET", mode = "navigate" } = {}) {
    const evento: Evento = { request: { method, mode, url }, respondWith: vi.fn(), waitUntil: vi.fn() };
    oyentes.get("fetch")?.(evento);
    const respondida = evento.respondWith.mock.calls[0]?.[0] as Promise<Response> | undefined;
    let resultado: Response | undefined;
    void respondida?.then((r) => (resultado = r));
    return { respondida, resultado: () => resultado };
  }

  return { oyentes, put, borradas, fetch, self, pedir };
}

const COPIA = () => new Response("<p>copia</p>", { headers: { "content-type": "text/html" } });
const RED = () => new Response("<p>red</p>", { headers: { "content-type": "text/html" } });
const nunca = () => new Promise<Response>(() => undefined);
const tras = (ms: number, r: () => Response) => () => new Promise<Response>((ok) => setTimeout(() => ok(r()), ms));
const sinRed = () => Promise.reject(new TypeError("Failed to fetch"));

describe("el worker", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  const GUIA = `${ORIGEN}/guias/mna-cdmx`;

  it("con red, devuelve la respuesta de la red aunque haya copia, y no escribe en la caché", async () => {
    const sw = arrancar({ [GUIA]: COPIA() }, async () => RED());
    const r = await sw.pedir(GUIA).respondida;
    expect(await r?.text()).toBe("<p>red</p>");
    expect(sw.put).not.toHaveBeenCalled();
  });

  it("un 302 antes de 4 s devuelve el 302, no la copia", async () => {
    const redireccion = () => new Response(null, { status: 302, headers: { location: "https://auth.lan/" } });
    const sw = arrancar({ [GUIA]: COPIA() }, tras(ESPERA_RED - 500, redireccion));
    const p = sw.pedir(GUIA);
    await vi.advanceTimersByTimeAsync(ESPERA_RED + 1000);
    expect(p.resultado()?.status).toBe(302);
  });

  it("red lenta con copia: a los 4 s devuelve la copia", async () => {
    const sw = arrancar({ [GUIA]: COPIA() }, nunca);
    const p = sw.pedir(GUIA);
    await vi.advanceTimersByTimeAsync(ESPERA_RED - 1);
    expect(p.resultado()).toBeUndefined();
    await vi.advanceTimersByTimeAsync(1);
    expect(await p.resultado()?.text()).toBe("<p>copia</p>");
    expect(sw.put).not.toHaveBeenCalled();
  });

  it("red lenta sin copia: sigue esperando y devuelve la respuesta de la red", async () => {
    const sw = arrancar({}, tras(ESPERA_RED + 3000, RED));
    const p = sw.pedir(GUIA);
    await vi.advanceTimersByTimeAsync(ESPERA_RED + 1000);
    expect(p.resultado()).toBeUndefined();
    await vi.advanceTimersByTimeAsync(2000);
    expect(await p.resultado()?.text()).toBe("<p>red</p>");
  });

  it("sin red devuelve la copia en el acto, también la del índice", async () => {
    const indice = `${ORIGEN}/guias`;
    const sw = arrancar({ [GUIA]: COPIA(), [indice]: COPIA() }, sinRed);
    expect(await (await sw.pedir(GUIA).respondida)?.text()).toBe("<p>copia</p>");
    expect(await (await sw.pedir(indice).respondida)?.text()).toBe("<p>copia</p>");
  });

  it("sin red y sin copia, Response.error()", async () => {
    const sw = arrancar({}, sinRed);
    expect((await sw.pedir(GUIA).respondida)?.type).toBe("error");
  });

  it("los ficheros de la aplicación salen de la caché y, si no están, de la red", async () => {
    const js = `${ORIGEN}/_next/static/chunks/app.js`;
    const sw = arrancar({ [js]: new Response("copia") }, async () => new Response("red"));
    expect(await (await sw.pedir(js, { mode: "no-cors" }).respondida)?.text()).toBe("copia");
    expect(sw.fetch).not.toHaveBeenCalled();
    expect(await (await sw.pedir(`${ORIGEN}/_next/static/chunks/otro.js`, { mode: "no-cors" }).respondida)?.text()).toBe("red");
  });

  it.each([
    ["la API", `${ORIGEN}/api/guias`, {}],
    ["el inicio de sesión de Authentik", `${ORIGEN}/outpost.goauthentik.io/start?rd=x`, {}],
    ["una navegación con parámetros", `${GUIA}?_rsc=1`, {}],
    ["una petición RSC", GUIA, { mode: "cors" }],
    ["otro origen", "https://auth.lan/guias/mna-cdmx", {}],
    ["un POST", GUIA, { method: "POST" }],
    ["el propio worker", `${ORIGEN}/guias/sw.js`, {}],
    ["compras", `${ORIGEN}/compras`, {}],
  ])("no responde a %s: la hace el navegador como siempre", (_, url, opciones) => {
    const sw = arrancar({ [url]: COPIA() }, async () => RED());
    expect(sw.pedir(url, opciones).respondida).toBeUndefined();
  });

  it("se activa en el acto y borra solo sus cachés viejas", async () => {
    const sw = arrancar({}, sinRed);
    sw.oyentes.get("install")?.({} as Evento);
    expect(sw.self.skipWaiting).toHaveBeenCalled();
    const evento: Evento = { request: { method: "", mode: "", url: "" }, respondWith: vi.fn(), waitUntil: vi.fn() };
    sw.oyentes.get("activate")?.(evento);
    await evento.waitUntil.mock.calls[0][0];
    expect(sw.borradas).toEqual(["paneles-guias-v0"]);
  });
});

describe("GET /guias/sw.js", () => {
  it("sirve el worker como JavaScript, sin caché y con Service-Worker-Allowed: /guias", async () => {
    const r = GET();
    expect(r.headers.get("content-type")).toBe("text/javascript; charset=utf-8");
    expect(r.headers.get("cache-control")).toBe("no-cache");
    expect(r.headers.get("service-worker-allowed")).toBe("/guias");
    expect(await r.text()).toBe(CODIGO_SW);
  });

  it("el worker no escribe nunca en la caché", () => {
    expect(CODIGO_SW).not.toMatch(/\.put\(|\.add\(|\.addAll\(/);
  });
});
