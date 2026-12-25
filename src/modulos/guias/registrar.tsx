"use client";

import { useEffect } from "react";
import { guardarParaSinRed } from "@/modulos/guias/sin-red";

// Registra el worker y guarda esta página para sin red. Si el navegador no puede, la página sigue igual.
export function Registrar() {
  useEffect(() => {
    if (!("serviceWorker" in navigator) || !("caches" in window)) return;
    navigator.serviceWorker.register("/guias/sw.js", { scope: "/guias", updateViaCache: "none" }).catch(() => undefined);
    guardarParaSinRed().catch(() => undefined);
  }, []);
  return null;
}
