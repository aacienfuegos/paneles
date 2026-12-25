import { ErrorApi } from "@/nucleo/api";
import { Guia } from "@/modulos/guias/esquema";

// Como validar() del núcleo, pero con el campo desconocido en la ruta: Zod lo da en la del objeto que lo contiene.
export function validarGuia(valor: unknown): Guia {
  const r = Guia.safeParse(valor);
  if (r.success) return r.data;
  const [problema] = r.error.issues;
  const ruta = problema.code === "unrecognized_keys" ? [...problema.path, problema.keys[0]] : problema.path;
  throw new ErrorApi(400, "validacion", `${ruta.join(".") || "cuerpo"}: ${problema.message}`);
}
