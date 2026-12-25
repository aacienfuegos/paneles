import { describe, expect, it } from "vitest";
import { EJEMPLO } from "@/modulos/guias/ejemplo";
import { Guia } from "@/modulos/guias/esquema";
import { conAcumulado, horas } from "@/modulos/guias/tiempos";
import {
  anterior,
  cambiarCorta,
  cambiarModo,
  claveEstado,
  empezarDeNuevo,
  type Estado,
  inicial,
  ir,
  leerEstado,
  marcar,
  posicion,
  siguiente,
  visibles,
} from "@/modulos/guias/visita";

const { tramos } = Guia.parse(EJEMPLO);
const visita = (cambios: Partial<Estado> = {}): Estado => ({ ...cambiarModo(inicial(tramos), "visita"), ...cambios });

describe("estado de la visita", () => {
  it("empieza en el modo guía, en el primer tramo, sin vistos ni versión corta", () => {
    expect(inicial(tramos)).toEqual({ v: 1, modo: "guia", actual: 0, vistos: [], corta: false });
    expect(claveEstado("mna-cdmx")).toBe("paneles:guias:mna-cdmx");
  });

  it("Siguiente y Anterior cambian de tramo y no se salen de los extremos", () => {
    const e = visita();
    expect(anterior(e, tramos)).toEqual(e);
    expect(siguiente(e, tramos).actual).toBe(1);
    expect(anterior(siguiente(siguiente(e, tramos), tramos), tramos).actual).toBe(1);
    const ultimo = visita({ actual: 8 });
    expect(siguiente(ultimo, tramos)).toEqual(ultimo);
    expect(posicion(ultimo, tramos)).toEqual({ indice: 8, total: 9 });
  });

  it("marca y desmarca el tramo actual", () => {
    const marcado = marcar(visita({ actual: 3, vistos: [5] }));
    expect(marcado.vistos).toEqual([3, 5]);
    expect(marcar(marcado).vistos).toEqual([5]);
  });

  it("un tramo marcado sigue marcado tras recargar (ida y vuelta por JSON)", () => {
    const e = marcar(siguiente(visita(), tramos));
    expect(leerEstado(JSON.stringify(e), tramos)).toEqual(e);
  });

  it("la versión corta deja los tramos 0, 3, 5 y 8 con el acumulado recalculado", () => {
    const corta = cambiarCorta(visita(), tramos);
    const lista = conAcumulado(visibles(tramos, corta));
    expect(lista.map((t) => t.numero)).toEqual([0, 3, 5, 8]);
    expect(lista.map((t) => horas(t.acumulado))).toEqual(["0:10", "0:22", "0:47", "1:02"]);
    expect(siguiente(corta, tramos).actual).toBe(3);
    expect(posicion(corta, tramos)).toEqual({ indice: 0, total: 4 });
  });

  it("al pasar a la corta desde un tramo que no está, va al siguiente que sí, o al último", () => {
    expect(cambiarCorta(visita({ actual: 4 }), tramos).actual).toBe(5);
    const sinFinal = tramos.map((t) => (t.numero === 8 ? { ...t, corta: false } : t));
    expect(cambiarCorta(visita({ actual: 6 }), sinFinal).actual).toBe(5);
    expect(cambiarCorta(cambiarCorta(visita({ actual: 4 }), tramos), tramos)).toMatchObject({ corta: false, actual: 5 });
  });

  it("sin tramos de la versión corta, el interruptor no la activa", () => {
    const sinCorta = tramos.map((t) => ({ ...t, corta: false }));
    expect(cambiarCorta(visita(), sinCorta).corta).toBe(false);
  });

  it("ir a un tramo solo si se ve", () => {
    expect(ir(visita(), tramos, 6).actual).toBe(6);
    expect(ir(cambiarCorta(visita(), tramos), tramos, 6).actual).toBe(0);
  });

  it("en el modo guía se ven todos los tramos aunque la corta esté puesta", () => {
    const e = cambiarModo(cambiarCorta(visita(), tramos), "guia");
    expect(visibles(tramos, e)).toHaveLength(9);
  });

  it("Empezar de nuevo lo deja como al principio", () => {
    const e = marcar(cambiarCorta(siguiente(visita(), tramos), tramos));
    expect(empezarDeNuevo(tramos)).toEqual(inicial(tramos));
    expect(empezarDeNuevo(tramos)).not.toEqual(e);
  });

  it.each([
    ["nada guardado", null],
    ["JSON roto", "{no"],
    ["otra versión", JSON.stringify({ ...visita(), v: 2 })],
    ["un campo de más", JSON.stringify({ ...visita(), extra: 1 })],
    ["un tramo actual que no existe", JSON.stringify(visita({ actual: 42 }))],
    ["vistos de otra guía", JSON.stringify(visita({ vistos: [1, 42] }))],
    ["vistos repetidos", JSON.stringify(visita({ vistos: [1, 1] }))],
    ["la corta con un actual que no está en ella", JSON.stringify(visita({ corta: true, actual: 1 }))],
    ["un modo desconocido", JSON.stringify({ ...visita(), modo: "otro" })],
  ])("descarta lo guardado con %s", (_, texto) => {
    expect(leerEstado(texto, tramos)).toEqual(inicial(tramos));
  });
});
