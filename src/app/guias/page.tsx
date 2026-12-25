import type { Metadata } from "next";
import { connection } from "next/server";
import { bd } from "@/nucleo/bd";
import { listarResumenes } from "@/modulos/guias/datos";
import { Registrar } from "@/modulos/guias/registrar";
import { Indice } from "@/modulos/guias/vista";

export const metadata: Metadata = { title: "Guías - Paneles" };

export default async function Guias() {
  await connection();
  return (
    <main>
      <h1>Guías</h1>
      <Indice guias={listarResumenes(bd())} />
      <Registrar />
    </main>
  );
}
