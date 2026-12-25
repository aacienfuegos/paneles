import { describe, expect, it } from "vitest";
import { EJEMPLO } from "@/modulos/guias/ejemplo";
import { Guia } from "@/modulos/guias/esquema";
import { conAcumulado, horas, minutosCorta, minutosTotal } from "@/modulos/guias/tiempos";

const { tramos } = Guia.parse(EJEMPLO);

describe("tiempos de la guía de ejemplo", () => {
  it("da los acumulados del informe", () => {
    expect(conAcumulado(tramos).map((t) => horas(t.acumulado))).toEqual([
      "0:10", "0:25", "0:30", "0:42", "0:49", "1:14", "1:22", "1:32", "1:47",
    ]);
    expect(minutosTotal(tramos)).toBe(107);
  });

  it("la versión corta son los tramos 0, 3, 5 y 8, con el acumulado recalculado", () => {
    const corta = conAcumulado(tramos.filter((t) => t.corta));
    expect(corta.map((t) => t.numero)).toEqual([0, 3, 5, 8]);
    expect(corta.map((t) => horas(t.acumulado))).toEqual(["0:10", "0:22", "0:47", "1:02"]);
    expect(minutosCorta(tramos)).toBe(62);
  });

  it("sin tramos de la versión corta, null", () => {
    expect(minutosCorta(tramos.map((t) => ({ ...t, corta: false })))).toBeNull();
  });
});

describe("horas", () => {
  it.each([
    [0, "0:00"],
    [5, "0:05"],
    [60, "1:00"],
    [107, "1:47"],
    [600, "10:00"],
  ])("%i minutos son %s", (minutos, texto) => expect(horas(minutos)).toBe(texto));
});
