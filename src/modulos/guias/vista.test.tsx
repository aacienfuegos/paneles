import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { MODULOS } from "@/modulos";
import type { Resumen } from "@/modulos/guias/datos";
import { EJEMPLO } from "@/modulos/guias/ejemplo";
import { Guia } from "@/modulos/guias/esquema";
import { Indice, PaginaGuia } from "@/modulos/guias/vista";
import { ENLACES_RECHAZADOS, MAPAS_RECHAZADOS } from "@/pruebas/enlaces";

const GUIA = Guia.parse(EJEMPLO);
const pintar = (guia: Guia) => renderToStaticMarkup(<PaginaGuia id="mna-cdmx" guia={guia} />);

function enlaces(html: string): { readonly href: string; readonly etiqueta: string }[] {
  return [...html.matchAll(/<a [^>]*>/g)].map(([etiqueta]) => ({ etiqueta, href: /href="([^"]*)"/.exec(etiqueta)?.[1] ?? "" }));
}

const ATAQUES = ["<script>alert(1)</script>", '<img src=x onerror="alert(1)">', "[x](javascript:alert(1))"];

// La guía de ejemplo con el texto en cada tipo de campo de texto.
function conTexto(texto: string): Guia {
  const [primero, ...resto] = GUIA.tramos;
  const apartado = { titulo: texto, texto: [texto], mirar: [texto], curiosidades: [texto] };
  return {
    ...GUIA,
    titulo: texto,
    ciudad: texto,
    practicos: [texto],
    avisos: [{ ...GUIA.avisos[0], texto }],
    tramos: [{ ...primero, titulo: texto, lugar: texto, contexto: [texto], apartados: [apartado] }, ...resto],
    ampliacion: [{ ...GUIA.ampliacion[0], titulo: texto, lugar: texto, contexto: [texto], apartados: [apartado] }],
    sinComprobar: [texto],
    fuentes: [{ ...GUIA.fuentes[0], descripcion: texto }],
  };
}

describe("contenido no fiable", () => {
  it.each(ATAQUES)("pinta %s como texto en todos los campos", (texto) => {
    const html = pintar(conTexto(texto));
    expect(html).not.toContain("<script");
    expect(html).not.toContain("<img");
    expect(html).not.toContain("javascript:alert(1)\"");
    expect(enlaces(html).every((a) => a.href.startsWith("#") || a.href.startsWith("https://"))).toBe(true);
    const escapado = texto.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
    // título, ciudad, práctico, aviso, lugar y contexto de tramo y ampliación, apartado (4) en los dos, sin comprobar y fuente.
    expect(html.split(escapado).length - 1).toBeGreaterThanOrEqual(17);
  });

  it.each(ENLACES_RECHAZADOS)("un enlace guardado que no pasa (%s) sale como texto, en avisos y fuentes", (_, url) => {
    const html = pintar({
      ...GUIA,
      avisos: [{ ...GUIA.avisos[0], fuente: url }],
      fuentes: [{ ...GUIA.fuentes[0], url }],
    });
    expect(enlaces(html).every((a) => a.href.startsWith("#"))).toBe(true);
    expect(html).toContain("Prensa: horario, precio y exposiciones");
  });

  it.each([...MAPAS_RECHAZADOS, ...ENLACES_RECHAZADOS])("un enlace de mapa guardado que no pasa (%s) no sale", (_, mapa) => {
    const html = pintar({ ...GUIA, avisos: [], fuentes: [], tramos: GUIA.tramos.map((t) => ({ ...t, mapa })) });
    expect(enlaces(html).every((a) => a.href.startsWith("#"))).toBe(true);
    expect(html).not.toContain("Abrir en el mapa");
  });

  it("todos los enlaces externos llevan rel noopener noreferrer nofollow, y el de mapa abre otra pestaña", () => {
    const mapa = "https://www.google.com/maps/place/Museo+Nacional+de+Antropolog%C3%ADa";
    const html = pintar({ ...GUIA, tramos: GUIA.tramos.map((t) => ({ ...t, mapa })) });
    const externos = enlaces(html).filter((a) => !a.href.startsWith("#"));
    expect(externos).toHaveLength(GUIA.avisos.length + GUIA.fuentes.length + GUIA.tramos.length);
    for (const a of externos) expect(a.etiqueta).toContain('rel="noopener noreferrer nofollow"');
    const deMapa = externos.filter((a) => a.etiqueta.includes('target="_blank"'));
    expect(deMapa).toHaveLength(GUIA.tramos.length);
    expect(html).toContain("Abrir en el mapa");
  });

  it("no carga nada de otro origen ni lleva formularios", () => {
    const html = pintar(GUIA);
    for (const etiqueta of ["<img", "<iframe", "<link", "<script", "<object", "<embed", "<form", "<video", "<audio"]) {
      expect(html).not.toContain(etiqueta);
    }
    expect(html).not.toMatch(/ src=/);
  });
});

describe("la página de la guía de ejemplo", () => {
  const html = pintar(GUIA);

  it("enseña los datos prácticos y los avisos (con fecha y fuente) antes de la ruta, y las fuentes al final", () => {
    const practicos = html.indexOf("<h2>Datos prácticos</h2>");
    const avisos = html.indexOf("<h2>Avisos</h2>");
    const ruta = html.indexOf("<h2>Ruta</h2>");
    const fuentes = html.indexOf("<h2>Fuentes</h2>");
    expect(practicos).toBeGreaterThan(-1);
    expect(practicos).toBeLessThan(avisos);
    expect(avisos).toBeLessThan(ruta);
    expect(html).toContain("(dato del 2026-11-24, ");
    expect(fuentes).toBeGreaterThan(html.lastIndexOf('id="tramo-'));
    expect(fuentes).toBeGreaterThan(html.indexOf("<h2>Sin comprobar</h2>"));
    expect(html).toContain('href="https://es.wikipedia.org/wiki/Atlantes_de_Tula"');
    expect(html).toContain("(consultada el 2026-12-03)");
  });

  it("el resumen da los acumulados del informe, con la ampliación aparte", () => {
    const tabla = html.slice(html.indexOf('<table class="resumen">'), html.indexOf("</table>"));
    expect([...tabla.matchAll(/<td>(\d+:\d\d)<\/td>/g)].map((m) => m[1])).toEqual([
      "0:10", "0:25", "0:30", "0:42", "0:49", "1:14", "1:22", "1:32", "1:47",
    ]);
    expect(tabla).toContain("15-30 min");
    expect(html).toContain("1:47 (corta 1:02)");
  });

  it("sin JavaScript se lee entera: los nueve tramos y la ampliación, sin la barra del modo visita", () => {
    expect(html.match(/<section id="tramo-\d+"/g)).toHaveLength(9);
    expect(html).toContain('id="ampliacion-0"');
    expect(html).toContain("<h3>Piedra del Sol</h3>");
    expect(html).toContain("Qué mirar");
    expect(html).not.toContain('class="controles"');
  });

  it("sin versión corta no la enseña en la cabecera", () => {
    const sinCorta = pintar({ ...GUIA, tramos: GUIA.tramos.map((t) => ({ ...t, corta: false })) });
    expect(sinCorta).not.toContain("corta");
  });
});

describe("el índice", () => {
  const resumen = (id: string, fecha: string): Resumen => ({
    id,
    tipo: "museo",
    titulo: `Guía ${id}`,
    ciudad: "Ciudad de México",
    fecha,
    minutos: 107,
    minutosCorta: 62,
    actualizada: "2026-12-03T18:02:11.000Z",
  });

  it("sin guías dice que no hay ninguna", () => {
    expect(renderToStaticMarkup(<Indice guias={[]} />)).toContain("No hay ninguna guía");
  });

  it("una fila por guía, en el orden de la lista, con tipo, título, ciudad, fecha y duración", () => {
    const html = renderToStaticMarkup(<Indice guias={[resumen("mna-cdmx", "2026-12-03"), resumen("vieja", "2025-01-10")]} />);
    expect(html.indexOf("mna-cdmx")).toBeLessThan(html.indexOf("vieja"));
    expect(html).toContain('<a href="/guias/mna-cdmx">Guía mna-cdmx</a>');
    expect(html).toContain("Museo en Ciudad de México. Guía del 2026-12-03. 1:47 (corta 1:02)");
  });

  it("la portada enlaza a Guías", () => {
    expect(MODULOS).toContainEqual(expect.objectContaining({ id: "guias", titulo: "Guías" }));
  });
});
