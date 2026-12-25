import { CODIGO_SW } from "@/modulos/guias/sw";

export const dynamic = "force-dynamic";

// Route handler y no fichero de public/: la imagen no copia public/. Service-Worker-Allowed deja registrarlo
// con scope /guias, que sin ella sería como mucho /guias/ y dejaría fuera el índice.
export function GET(): Response {
  return new Response(CODIGO_SW, {
    headers: {
      "Content-Type": "text/javascript; charset=utf-8",
      "Cache-Control": "no-cache",
      "Service-Worker-Allowed": "/guias",
    },
  });
}
