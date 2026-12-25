import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { bd } from "@/nucleo/bd";
import { obtenerGuia } from "@/modulos/guias/datos";
import { IdGuia } from "@/modulos/guias/esquema";
import { Registrar } from "@/modulos/guias/registrar";
import { PaginaGuia } from "@/modulos/guias/vista";

export const metadata: Metadata = { title: "Guía - Paneles" };

export default async function Guia({ params }: { readonly params: Promise<{ id: string }> }) {
  await connection();
  const { id } = await params;
  const guia = IdGuia.safeParse(id).success ? obtenerGuia(bd(), id) : undefined;
  if (guia === undefined) notFound();
  return (
    <main>
      <PaginaGuia id={id} guia={guia} />
      <Registrar />
    </main>
  );
}
