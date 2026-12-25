import { beforeEach, describe, expect, it } from "vitest";
import { bd } from "@/nucleo/bd";
import { guardarGuia, listarResumenes, obtenerGuia } from "@/modulos/guias/datos";
import { Guia } from "@/modulos/guias/esquema";
import { guia, limpiar, RUN } from "@/pruebas/utiles";

const AUTOR = { agente: "investigador", run: RUN };
const EJEMPLO = Guia.parse(guia());

beforeEach(limpiar);

describe("guardarGuia", () => {
  it("crea la guía y devuelve el resumen con los minutos calculados", () => {
    const { creada, resumen } = guardarGuia(bd(), "mna-cdmx", EJEMPLO, AUTOR);
    expect(creada).toBe(true);
    expect(resumen).toMatchObject({ id: "mna-cdmx", tipo: "museo", fecha: "2026-12-03", minutos: 107, minutosCorta: 62 });
    expect(obtenerGuia(bd(), "mna-cdmx")).toEqual(EJEMPLO);
    expect(bd().prepare("SELECT count(*) FROM guias_historial").pluck().get()).toBe(0);
  });

  it("al sustituirla guarda la versión anterior entera en el historial, con agente y run", () => {
    guardarGuia(bd(), "mna-cdmx", EJEMPLO, AUTOR);
    const cambiada = { ...EJEMPLO, titulo: "Museo de Antropología" };
    const { creada } = guardarGuia(bd(), "mna-cdmx", cambiada, { agente: "otro", run: null });
    expect(creada).toBe(false);
    expect(obtenerGuia(bd(), "mna-cdmx")?.titulo).toBe("Museo de Antropología");
    const historial = bd().prepare("SELECT guia, agente, run, anterior FROM guias_historial").all() as {
      guia: string;
      agente: string;
      run: string | null;
      anterior: string;
    }[];
    expect(historial).toHaveLength(1);
    expect(historial[0]).toMatchObject({ guia: "mna-cdmx", agente: "otro", run: null });
    expect(JSON.parse(historial[0].anterior)).toEqual(EJEMPLO);
  });

  it("sin tramos de la versión corta, minutosCorta es null", () => {
    const sinCorta = { ...EJEMPLO, tramos: EJEMPLO.tramos.map((t) => ({ ...t, corta: false })) };
    expect(guardarGuia(bd(), "sin-corta", sinCorta, AUTOR).resumen.minutosCorta).toBeNull();
  });
});

describe("listarResumenes", () => {
  it("de la fecha más reciente a la más antigua, y por id a igual fecha", () => {
    guardarGuia(bd(), "vieja", { ...EJEMPLO, fecha: "2025-01-10" }, AUTOR);
    guardarGuia(bd(), "nueva-b", { ...EJEMPLO, fecha: "2026-12-20" }, AUTOR);
    guardarGuia(bd(), "nueva-a", { ...EJEMPLO, fecha: "2026-12-20" }, AUTOR);
    guardarGuia(bd(), "vieja", { ...EJEMPLO, fecha: "2026-12-25" }, AUTOR);
    expect(listarResumenes(bd()).map((r) => r.id)).toEqual(["vieja", "nueva-a", "nueva-b"]);
  });

  it("sin guías, lista vacía", () => {
    expect(listarResumenes(bd())).toEqual([]);
  });
});
