import { bd } from "@/nucleo/bd";
import { ErrorApi, leerJson, protegida, validar } from "@/nucleo/api";
import { guardarGuia, obtenerGuia } from "@/modulos/guias/datos";
import { MAX_GUIA, ParamsGuia } from "@/modulos/guias/esquema";
import { validarGuia } from "@/modulos/guias/validar";

export const dynamic = "force-dynamic";

export const GET = protegida<{ id: string }>("guias", (_req, _autor, params) => {
  const { id } = validar(ParamsGuia, params);
  const guia = obtenerGuia(bd(), id);
  if (guia === undefined) throw new ErrorApi(404, "no_existe", "no hay ninguna guía con ese id");
  return Response.json(guia);
});

// Crea o sustituye la guía entera: no hay POST, PATCH ni DELETE.
export const PUT = protegida<{ id: string }>("guias", async (req, autor, params) => {
  const { id } = validar(ParamsGuia, params);
  const guia = validarGuia(await leerJson(req, MAX_GUIA));
  const { creada, resumen } = guardarGuia(bd(), id, guia, autor);
  return Response.json(resumen, { status: creada ? 201 : 200 });
});
