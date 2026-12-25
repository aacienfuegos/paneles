import { beforeEach, describe, expect, it } from "vitest";
import * as productos from "@/app/api/compras/productos/route";
import * as unaGuia from "@/app/api/guias/[id]/route";
import * as guias from "@/app/api/guias/route";
import { bd } from "@/nucleo/bd";
import { MAX_GUIA } from "@/modulos/guias/esquema";
import { guia, limpiar, params, peticion, RUN, SIN_PARAMS, token } from "@/pruebas/utiles";

const ID = "mna-cdmx";
let t = "";

beforeEach(() => {
  limpiar();
  t = token(["guias"]);
});

function escribir(cuerpo: unknown, { id = ID, quien = t }: { id?: string; quien?: string } = {}): Promise<Response> {
  return unaGuia.PUT(peticion("PUT", `/api/guias/${id}`, { token: quien, cuerpo }), params({ id }));
}

function leer(id = ID, quien = t): Promise<Response> {
  return unaGuia.GET(peticion("GET", `/api/guias/${id}`, { token: quien }), params({ id }));
}

function listar(quien = t): Promise<Response> {
  return guias.GET(peticion("GET", "/api/guias", { token: quien }), SIN_PARAMS);
}

function escrituras(): unknown[] {
  return bd().prepare("SELECT agente, run, metodo, ruta, codigo FROM escrituras ORDER BY id").all();
}

function guardadas(): unknown[] {
  return [
    bd().prepare("SELECT id, datos FROM guias_guias ORDER BY id").all(),
    bd().prepare("SELECT guia, anterior FROM guias_historial ORDER BY id").all(),
  ];
}

describe("PUT /api/guias/:id", () => {
  it("crea la guía de ejemplo con 201 y la sustituye con 200, con la anterior en el historial", async () => {
    const creada = await escribir(guia());
    expect(creada.status).toBe(201);
    expect(await creada.json()).toMatchObject({
      id: ID,
      tipo: "museo",
      titulo: "Museo Nacional de Antropología: visita guiada",
      ciudad: "Ciudad de México",
      fecha: "2026-12-03",
      minutos: 107,
      minutosCorta: 62,
    });
    const cambiada = await escribir(guia({ titulo: "Museo de Antropología: visita corta" }));
    expect(cambiada.status).toBe(200);
    expect(await cambiada.json()).toMatchObject({ id: ID, titulo: "Museo de Antropología: visita corta" });

    expect(await (await leer()).json()).toMatchObject({ titulo: "Museo de Antropología: visita corta" });
    const historial = bd().prepare("SELECT guia, agente, run, anterior FROM guias_historial").all() as {
      anterior: string;
    }[];
    expect(historial).toHaveLength(1);
    expect(historial[0]).toMatchObject({ guia: ID, agente: "investigador", run: RUN });
    expect(JSON.parse(historial[0].anterior)).toMatchObject({ titulo: "Museo Nacional de Antropología: visita guiada" });
  });

  it("registra la escritura aceptada y la rechazada, sin cuerpo ni token", async () => {
    await escribir(guia());
    await escribir(guia({ extra: true }));
    expect(escrituras()).toEqual([
      { agente: "investigador", run: RUN, metodo: "PUT", ruta: `/api/guias/${ID}`, codigo: 201 },
      { agente: "investigador", run: RUN, metodo: "PUT", ruta: `/api/guias/${ID}`, codigo: 400 },
    ]);
    const todo = JSON.stringify(bd().prepare("SELECT * FROM escrituras").all());
    expect(todo).not.toContain(t);
    expect(todo).not.toContain("Antropología");
  });

  it.each([
    ["un campo desconocido", guia({ extra: true }), "extra: "],
    ["un tipo erróneo", guia({ titulo: 5 }), "titulo: "],
    ["un texto con caracteres de control", guia({ ciudad: "a\u0007b" }), "ciudad: "],
    ["un enlace http:", guia({ fuentes: [{ descripcion: "x", url: "http://x.com/", consultada: "2026-12-03" }] }), "fuentes.0.url: "],
    ["un enlace interno", guia({ fuentes: [{ descripcion: "x", url: "https://nas.lan/", consultada: "2026-12-03" }] }), "fuentes.0.url: "],
  ])("400 con %s, y no se guarda nada", async (_, cuerpo, ruta) => {
    await escribir(guia());
    const antes = guardadas();
    const r = await escribir(cuerpo);
    expect(r.status).toBe(400);
    const json = (await r.json()) as { error: string; detalle: string };
    expect(json.error).toBe("validacion");
    expect(json.detalle.startsWith(ruta)).toBe(true);
    expect(guardadas()).toEqual(antes);
  });

  it("400 si el cuerpo no es JSON", async () => {
    const r = await escribir("{no");
    expect(r.status).toBe(400);
    expect(await r.json()).toMatchObject({ error: "json_invalido" });
  });

  it("413 con un byte más de 64 KB, y 201 justo en el límite", async () => {
    const json = JSON.stringify(guia());
    const relleno = (bytes: number) => json + " ".repeat(bytes - Buffer.byteLength(json));
    const grande = await escribir(relleno(MAX_GUIA + 1));
    expect(grande.status).toBe(413);
    expect(await grande.json()).toMatchObject({ error: "demasiado_grande" });
    expect(guardadas()).toEqual([[], []]);
    expect((await escribir(relleno(MAX_GUIA))).status).toBe(201);
  });

  it("400 con un id mal formado, también al leer", async () => {
    for (const r of [await escribir(guia(), { id: "MNA_cdmx" }), await leer("ab")]) {
      expect(r.status).toBe(400);
      expect(await r.json()).toEqual({ error: "validacion", detalle: "id: formato de id" });
    }
    expect(guardadas()).toEqual([[], []]);
  });
});

describe("GET /api/guias y /api/guias/:id", () => {
  it("la lista va de la fecha más reciente a la más antigua", async () => {
    await escribir(guia({ fecha: "2025-06-01" }), { id: "vieja" });
    await escribir(guia(), { id: ID });
    const lista = await listar();
    expect(lista.status).toBe(200);
    expect(((await lista.json()) as { id: string }[]).map((r) => r.id)).toEqual([ID, "vieja"]);
  });

  it("la guía, con los valores por defecto puestos", async () => {
    await escribir(guia());
    const r = await leer();
    expect(r.status).toBe(200);
    const leida = (await r.json()) as { tramos: { corta: boolean }[] };
    expect(leida.tramos[1].corta).toBe(false);
  });

  it("404 si no existe", async () => {
    const r = await leer("no-existe");
    expect(r.status).toBe(404);
    expect(await r.json()).toMatchObject({ error: "no_existe" });
  });

  it("las lecturas no se registran", async () => {
    await listar();
    await leer();
    expect(escrituras()).toEqual([]);
  });
});

describe("autenticación", () => {
  it("sin token, 401 en las tres rutas, y no se registra", async () => {
    const sin = [
      guias.GET(peticion("GET", "/api/guias"), SIN_PARAMS),
      unaGuia.GET(peticion("GET", `/api/guias/${ID}`), params({ id: ID })),
      unaGuia.PUT(peticion("PUT", `/api/guias/${ID}`, { cuerpo: guia() }), params({ id: ID })),
    ];
    for (const r of await Promise.all(sin)) {
      expect(r.status).toBe(401);
      expect(await r.json()).toMatchObject({ error: "no_autenticado" });
    }
    expect(escrituras()).toEqual([]);
  });

  it("con un token revocado, 401", async () => {
    bd().prepare("UPDATE tokens SET revocado = ?").run(new Date().toISOString());
    expect((await listar()).status).toBe(401);
    expect((await escribir(guia())).status).toBe(401);
  });

  it("con un token de compras, 403 al leer y al escribir, y la escritura se registra", async () => {
    await escribir(guia());
    const deCompras = token(["compras"], "otro-agente");
    for (const r of [await listar(deCompras), await leer(ID, deCompras), await escribir(guia(), { quien: deCompras })]) {
      expect(r.status).toBe(403);
      expect(await r.json()).toMatchObject({ error: "prohibido" });
    }
    expect(escrituras()).toContainEqual({
      agente: "otro-agente",
      run: RUN,
      metodo: "PUT",
      ruta: `/api/guias/${ID}`,
      codigo: 403,
    });
  });

  it("con un token de guias, 403 en compras", async () => {
    const r = await productos.GET(peticion("GET", "/api/compras/productos", { token: t }), SIN_PARAMS);
    expect(r.status).toBe(403);
  });

  it("no hay POST, PATCH ni DELETE (Next.js responde 405)", () => {
    for (const ruta of [guias, unaGuia]) {
      for (const metodo of ["POST", "PATCH", "DELETE"]) expect(Object.keys(ruta)).not.toContain(metodo);
    }
  });
});
