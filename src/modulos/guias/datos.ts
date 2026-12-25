import type { Autor } from "@/nucleo/api";
import type { Bd, Migracion } from "@/nucleo/bd";
import { Guia } from "@/modulos/guias/esquema";
import { minutosCorta, minutosTotal } from "@/modulos/guias/tiempos";

export const MIGRACIONES: readonly Migracion[] = [
  {
    id: "guias-001",
    sql: `
      CREATE TABLE guias_guias (
        id TEXT PRIMARY KEY,
        datos TEXT NOT NULL,
        fecha TEXT NOT NULL,
        agente TEXT NOT NULL,
        run TEXT,
        creado TEXT NOT NULL,
        actualizado TEXT NOT NULL
      );
      CREATE TABLE guias_historial (
        id INTEGER PRIMARY KEY,
        guia TEXT NOT NULL REFERENCES guias_guias (id),
        hora TEXT NOT NULL,
        agente TEXT NOT NULL,
        run TEXT,
        anterior TEXT NOT NULL
      );
    `,
  },
];

export interface Resumen {
  readonly id: string;
  readonly tipo: Guia["tipo"];
  readonly titulo: string;
  readonly ciudad: string;
  readonly fecha: string;
  readonly minutos: number;
  readonly minutosCorta: number | null;
  readonly actualizada: string;
}

function resumir(id: string, guia: Guia, actualizada: string): Resumen {
  return {
    id,
    tipo: guia.tipo,
    titulo: guia.titulo,
    ciudad: guia.ciudad,
    fecha: guia.fecha,
    minutos: minutosTotal(guia.tramos),
    minutosCorta: minutosCorta(guia.tramos),
    actualizada,
  };
}

// En una sola transacción: dos PUT a la vez no pierden ninguna versión.
export function guardarGuia(bd: Bd, id: string, guia: Guia, autor: Autor): { readonly creada: boolean; readonly resumen: Resumen } {
  const ahora = new Date().toISOString();
  const datos = JSON.stringify(guia);
  const creada = bd
    .transaction(() => {
      const anterior = bd.prepare<[string], { datos: string }>("SELECT datos FROM guias_guias WHERE id = ?").get(id);
      if (anterior === undefined) {
        bd.prepare(
          "INSERT INTO guias_guias (id, datos, fecha, agente, run, creado, actualizado) VALUES (?, ?, ?, ?, ?, ?, ?)",
        ).run(id, datos, guia.fecha, autor.agente, autor.run, ahora, ahora);
        return true;
      }
      bd.prepare("INSERT INTO guias_historial (guia, hora, agente, run, anterior) VALUES (?, ?, ?, ?, ?)").run(
        id,
        ahora,
        autor.agente,
        autor.run,
        anterior.datos,
      );
      bd.prepare("UPDATE guias_guias SET datos = ?, fecha = ?, agente = ?, run = ?, actualizado = ? WHERE id = ?").run(
        datos,
        guia.fecha,
        autor.agente,
        autor.run,
        ahora,
        id,
      );
      return false;
    })
    .immediate();
  return { creada, resumen: resumir(id, guia, ahora) };
}

export function obtenerGuia(bd: Bd, id: string): Guia | undefined {
  const fila = bd.prepare<[string], { datos: string }>("SELECT datos FROM guias_guias WHERE id = ?").get(id);
  return fila === undefined ? undefined : Guia.parse(JSON.parse(fila.datos));
}

export function listarResumenes(bd: Bd): readonly Resumen[] {
  return bd
    .prepare<[], { id: string; datos: string; actualizado: string }>(
      "SELECT id, datos, actualizado FROM guias_guias ORDER BY fecha DESC, id",
    )
    .all()
    .map((f) => resumir(f.id, Guia.parse(JSON.parse(f.datos)), f.actualizado));
}
