import { bd } from "@/nucleo/bd";
import { protegida } from "@/nucleo/api";
import { listarResumenes } from "@/modulos/guias/datos";

export const dynamic = "force-dynamic";

export const GET = protegida("guias", () => Response.json(listarResumenes(bd())));
