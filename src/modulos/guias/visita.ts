import { z } from "zod";

// Estado del modo visita: vive solo en el localStorage del navegador y nunca sale de él.
export interface TramoVisita {
  readonly numero: number;
  readonly corta: boolean;
}

const EstadoGuardado = z.strictObject({
  v: z.literal(1),
  modo: z.enum(["guia", "visita"]),
  actual: z.int(),
  vistos: z.array(z.int()).max(40),
  corta: z.boolean(),
});
export type Estado = z.infer<typeof EstadoGuardado>;

export function claveEstado(id: string): string {
  return `paneles:guias:${id}`;
}

export function inicial(tramos: readonly TramoVisita[]): Estado {
  return { v: 1, modo: "guia", actual: tramos[0].numero, vistos: [], corta: false };
}

export const empezarDeNuevo = inicial;

// La versión corta solo filtra en el modo visita: "Ver la guía entera" enseña todos los tramos.
export function visibles<T extends TramoVisita>(tramos: readonly T[], estado: Estado): readonly T[] {
  return estado.modo === "visita" && estado.corta ? tramos.filter((t) => t.corta) : tramos;
}

// Lo guardado puede estar roto o ser de otra versión de la guía: si no cuadra, se empieza de cero.
export function leerEstado(texto: string | null, tramos: readonly TramoVisita[]): Estado {
  if (texto === null) return inicial(tramos);
  let valor: unknown;
  try {
    valor = JSON.parse(texto);
  } catch {
    return inicial(tramos);
  }
  const r = EstadoGuardado.safeParse(valor);
  if (!r.success) return inicial(tramos);
  const estado = r.data;
  const numeros = new Set(tramos.map((t) => t.numero));
  const coherente =
    estado.vistos.every((n) => numeros.has(n)) &&
    new Set(estado.vistos).size === estado.vistos.length &&
    (!estado.corta || tramos.some((t) => t.corta)) &&
    visibles(tramos, estado).some((t) => t.numero === estado.actual);
  return coherente ? estado : inicial(tramos);
}

export function cambiarModo(estado: Estado, modo: Estado["modo"]): Estado {
  return { ...estado, modo };
}

function mover(estado: Estado, tramos: readonly TramoVisita[], paso: 1 | -1): Estado {
  const lista = visibles(tramos, estado);
  const i = lista.findIndex((t) => t.numero === estado.actual) + paso;
  return i < 0 || i >= lista.length ? estado : { ...estado, actual: lista[i].numero };
}

export function siguiente(estado: Estado, tramos: readonly TramoVisita[]): Estado {
  return mover(estado, tramos, 1);
}

export function anterior(estado: Estado, tramos: readonly TramoVisita[]): Estado {
  return mover(estado, tramos, -1);
}

export function ir(estado: Estado, tramos: readonly TramoVisita[], numero: number): Estado {
  return visibles(tramos, estado).some((t) => t.numero === numero) ? { ...estado, actual: numero } : estado;
}

export function marcar(estado: Estado): Estado {
  const visto = estado.vistos.includes(estado.actual);
  return {
    ...estado,
    vistos: visto ? estado.vistos.filter((n) => n !== estado.actual) : [...estado.vistos, estado.actual].sort((a, b) => a - b),
  };
}

// Al pasar a la corta, si el tramo actual no está en ella, el siguiente que sí, o el último.
export function cambiarCorta(estado: Estado, tramos: readonly TramoVisita[]): Estado {
  const corta = !estado.corta;
  const enCorta = tramos.filter((t) => t.corta);
  if (!corta || enCorta.length === 0) return { ...estado, corta: false };
  if (enCorta.some((t) => t.numero === estado.actual)) return { ...estado, corta };
  const despues = enCorta.find((t) => t.numero > estado.actual) ?? enCorta[enCorta.length - 1];
  return { ...estado, corta, actual: despues.numero };
}

export function posicion(estado: Estado, tramos: readonly TramoVisita[]): { readonly indice: number; readonly total: number } {
  const lista = visibles(tramos, estado);
  return { indice: lista.findIndex((t) => t.numero === estado.actual), total: lista.length };
}
