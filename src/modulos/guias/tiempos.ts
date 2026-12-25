interface ConMinutos {
  readonly minutos: number;
}

export function conAcumulado<T extends ConMinutos>(tramos: readonly T[]): readonly (T & { readonly acumulado: number })[] {
  let acumulado = 0;
  return tramos.map((t) => {
    acumulado += t.minutos;
    return { ...t, acumulado };
  });
}

export function minutosTotal(tramos: readonly ConMinutos[]): number {
  return tramos.reduce((suma, t) => suma + t.minutos, 0);
}

// null si la guía no tiene versión corta.
export function minutosCorta(tramos: readonly (ConMinutos & { readonly corta: boolean })[]): number | null {
  const corta = tramos.filter((t) => t.corta);
  return corta.length === 0 ? null : minutosTotal(corta);
}

export function horas(minutos: number): string {
  return `${Math.floor(minutos / 60)}:${String(minutos % 60).padStart(2, "0")}`;
}
