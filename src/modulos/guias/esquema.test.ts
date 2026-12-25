import { describe, expect, it } from "vitest";
import { ErrorApi } from "@/nucleo/api";
import { EJEMPLO } from "@/modulos/guias/ejemplo";
import { enlaceSeguro, mapaSeguro } from "@/modulos/guias/enlaces";
import { Guia, IdGuia, MAX_GUIA } from "@/modulos/guias/esquema";
import { RUTA_GUIA } from "@/modulos/guias/rutas";
import { validarGuia } from "@/modulos/guias/validar";
import { ENLACES_RECHAZADOS, MAPAS_RECHAZADOS } from "@/pruebas/enlaces";

// Copia del ejemplo con el valor de una ruta cambiado ("tramos.2.nota").
function con(ruta: string, valor: unknown): unknown {
  const guia: unknown = structuredClone(EJEMPLO);
  const claves = ruta.split(".");
  let objeto = guia as Record<string, unknown>;
  for (const clave of claves.slice(0, -1)) objeto = objeto[clave] as Record<string, unknown>;
  objeto[claves[claves.length - 1]] = valor;
  return guia;
}

function detalle(valor: unknown): string {
  try {
    validarGuia(valor);
  } catch (e) {
    if (e instanceof ErrorApi && e.estado === 400 && e.codigo === "validacion") return e.detalle;
    throw e;
  }
  throw new Error("la guía ha pasado la validación");
}

describe("la guía de ejemplo", () => {
  it("cumple el esquema y ocupa menos de 64 KB en JSON", () => {
    const guia = Guia.parse(EJEMPLO);
    expect(guia.tramos.map((t) => t.numero)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8]);
    expect(guia.tramos.filter((t) => t.corta).map((t) => t.numero)).toEqual([0, 3, 5, 8]);
    expect(Buffer.byteLength(JSON.stringify(EJEMPLO))).toBeLessThan(MAX_GUIA);
  });

  it("pone los valores por defecto", () => {
    const guia = Guia.parse({
      tipo: "ciudad",
      titulo: "Centro",
      ciudad: "Madrid",
      fecha: "2026-12-03",
      tramos: [{ numero: 1, titulo: "Sol", minutos: 10 }],
      fuentes: [{ descripcion: "Wikipedia", url: "https://es.wikipedia.org/wiki/Madrid", consultada: "2026-12-03" }],
    });
    expect(guia).toMatchObject({ practicos: [], avisos: [], ampliacion: [], sinComprobar: [] });
    expect(guia.tramos[0]).toMatchObject({ corta: false, contexto: [], apartados: [] });
  });
});

describe("rechazos, con la ruta del campo", () => {
  it.each<[string, string, unknown, string?]>([
    ["un campo desconocido", "extra", 1],
    ["un campo desconocido en un tramo", "tramos.2.nota", "x"],
    ["un campo desconocido en un apartado", "tramos.5.apartados.0.html", "x"],
    ["un tipo erróneo", "titulo", 5],
    ["un tipo que no está en la lista", "tipo", "playa"],
    ["un salto de línea", "tramos.5.apartados.0.mirar.0", "a\nb"],
    ["un tabulador", "practicos.1", "a\tb"],
    ["un carácter de control", "ciudad", "a\u0000b"],
    ["formato bidireccional U+202E", "titulo", "a\u202Eb"],
    ["formato bidireccional U+2066", "sinComprobar.0", "a\u2066b"],
    ["un texto vacío", "tramos.0.titulo", ""],
    ["un texto corto de más", "titulo", "x".repeat(121)],
    ["un texto largo de más", "practicos.0", "x".repeat(1001)],
    ["una fecha inexistente", "fecha", "2026-02-30"],
    ["una fecha con otro formato", "avisos.0.fecha", "24-11-2026"],
    ["un enlace http:", "fuentes.0.url", "http://mayacomunicacion.com.mx/"],
    ["un enlace javascript:", "avisos.0.fuente", "javascript:alert(1)"],
    ["un enlace con usuario", "fuentes.3.url", "https://u@arqueologiamexicana.mx/"],
    ["un mapa a otro dominio", "tramos.0.mapa", "https://evil.com/maps"],
    ["un mapa de la ampliación a otro dominio", "ampliacion.0.mapa", "https://evil.com/"],
    ["un número de tramo repetido", "tramos.1.numero", 0],
    ["tramos desordenados", "tramos.4.numero", 2],
    ["un número de tramo de más", "tramos.8.numero", 100],
    ["unos minutos a cero", "tramos.0.minutos", 0],
    ["unos minutos con decimales", "tramos.0.minutos", 1.5],
    ["minutosMin mayor que minutosMax", "ampliacion.0.minutosMin", 31, "ampliacion.0.minutosMax"],
    ["un apartado vacío", "tramos.1.apartados.0", {}],
    ["sin tramos", "tramos", []],
    ["más de 40 tramos", "tramos", Array.from({ length: 41 }, (_, i) => ({ numero: i, titulo: "t", minutos: 1 }))],
    ["sin fuentes", "fuentes", []],
    ["más de 15 datos prácticos", "practicos", Array(16).fill("x")],
  ])("400 con %s", (_, ruta, valor, rutaError = ruta) => {
    expect(detalle(con(ruta, valor)).startsWith(`${rutaError}: `)).toBe(true);
  });

  it("un cuerpo que no es un objeto, en la raíz", () => {
    expect(detalle([])).toMatch(/^cuerpo: /);
  });
});

describe("enlaceSeguro", () => {
  it.each(["https://es.wikipedia.org/wiki/Coatlicue_statue", "https://www.musa.guide/en/discover/x?y=1#z"])(
    "acepta %s",
    (url) => expect(enlaceSeguro(url)).toBe(true),
  );

  it.each(ENLACES_RECHAZADOS)("rechaza %s", (_, url) => {
    expect(enlaceSeguro(url)).toBe(false);
    expect(detalle(con("fuentes.0.url", url)).startsWith("fuentes.0.url: ")).toBe(true);
  });
});

describe("mapaSeguro", () => {
  it.each([
    "https://www.google.com/maps",
    "https://www.google.com/maps/place/Museo+Nacional+de+Antropolog%C3%ADa",
    "https://maps.google.com/?q=19.4260,-99.1863",
    "https://maps.google.com/maps?q=19.4260,-99.1863",
    "https://maps.app.goo.gl/abc123",
    "https://www.openstreetmap.org/#map=17/19.42600/-99.18630",
  ])("acepta %s", (url) => {
    expect(mapaSeguro(url)).toBe(true);
    expect(Guia.safeParse(con("tramos.0.mapa", url)).success).toBe(true);
  });

  it.each([...MAPAS_RECHAZADOS, ...ENLACES_RECHAZADOS])("rechaza %s", (_, url) => {
    expect(mapaSeguro(url)).toBe(false);
    expect(detalle(con("tramos.0.mapa", url)).startsWith("tramos.0.mapa: ")).toBe(true);
  });
});

describe("id y ruta de guía", () => {
  it.each(["mna-cdmx", "abc", "a".repeat(64)])("el id %s vale", (id) => expect(IdGuia.safeParse(id).success).toBe(true));
  it.each(["ab", "a".repeat(65), "MNA", "mna_cdmx", "mna.cdmx", "sw.js", "../x"])("el id %s no vale", (id) =>
    expect(IdGuia.safeParse(id).success).toBe(false),
  );
  it.each(["/guias", "/guias/mna-cdmx"])("la ruta %s se guarda para sin red", (ruta) => expect(RUTA_GUIA.test(ruta)).toBe(true));
  it.each(["/guias/", "/guias/sw.js", "/guias/ab", "/guias/mna-cdmx/x", "/guiasx", "/api/guias", "/guias?x=1"])(
    "la ruta %s no",
    (ruta) => expect(RUTA_GUIA.test(ruta)).toBe(false),
  );
});
