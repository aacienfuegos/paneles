import { z } from "zod";
import { enlaceSeguro, mapaSeguro } from "@/modulos/guias/enlaces";
import { PATRON_ID } from "@/modulos/guias/rutas";

// Contrato: documento contrato-api-guias de CIE-1682. Cambiarlo es cambiar también la skill del Investigador.
export const MAX_GUIA = 64 * 1024;

export const IdGuia = z.string().regex(new RegExp(`^${PATRON_ID}$`), "formato de id");
export const ParamsGuia = z.strictObject({ id: IdGuia });

function esFechaReal(fecha: string): boolean {
  const t = Date.parse(`${fecha}T00:00:00Z`);
  return !Number.isNaN(t) && new Date(t).toISOString().startsWith(fecha);
}

const PERMITIDOS = /^[^\p{Cc}\u202A-\u202E\u2066-\u2069]*$/u;

function texto(max: number) {
  return z.string().min(1).max(max).regex(PERMITIDOS, "caracteres de control o de formato bidireccional");
}

function lista<T extends z.ZodType>(elemento: T, max: number) {
  return z.array(elemento).max(max).default([]);
}

const Largo = texto(1000);
const Fecha = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "fecha YYYY-MM-DD")
  .refine(esFechaReal, "fecha inexistente");
const Minutos = z.int().min(1).max(600);
const Enlace = z.string().refine(enlaceSeguro, "enlace: https, sin usuario ni puerto y con un host público");
const EnlaceMapa = z.string().refine(mapaSeguro, "enlace de mapa: solo Google Maps u OpenStreetMap");

const Apartado = z
  .strictObject({
    titulo: texto(120).optional(),
    texto: lista(Largo, 10),
    mirar: lista(Largo, 20),
    curiosidades: lista(Largo, 20),
  })
  .refine(
    (a) => a.titulo !== undefined || a.texto.length + a.mirar.length + a.curiosidades.length > 0,
    "apartado sin título y sin contenido",
  );

const comunes = {
  titulo: texto(120),
  lugar: texto(120).optional(),
  contexto: lista(Largo, 10),
  apartados: lista(Apartado, 20),
  mapa: EnlaceMapa.optional(),
};

const Tramo = z.strictObject({
  numero: z.int().min(0).max(99),
  ...comunes,
  minutos: Minutos,
  corta: z.boolean().default(false),
});

const Ampliacion = z
  .strictObject({ ...comunes, minutosMin: Minutos, minutosMax: Minutos })
  .refine((a) => a.minutosMin <= a.minutosMax, { message: "minutosMin es mayor que minutosMax", path: ["minutosMax"] });

const Tramos = z
  .array(Tramo)
  .min(1)
  .max(40)
  .superRefine((tramos, ctx) => {
    tramos.forEach((t, i) => {
      if (i > 0 && t.numero <= tramos[i - 1].numero) {
        ctx.addIssue({ code: "custom", message: "los tramos van en orden creciente y sin repetir", path: [i, "numero"] });
      }
    });
  });

export const Guia = z.strictObject({
  tipo: z.enum(["museo", "ciudad"]),
  titulo: texto(120),
  ciudad: texto(80),
  fecha: Fecha,
  practicos: lista(Largo, 15),
  avisos: lista(z.strictObject({ texto: Largo, fecha: Fecha, fuente: Enlace }), 10),
  tramos: Tramos,
  ampliacion: lista(Ampliacion, 5),
  sinComprobar: lista(Largo, 20),
  fuentes: z.array(z.strictObject({ descripcion: texto(200), url: Enlace, consultada: Fecha })).min(1).max(50),
});
export type Guia = z.output<typeof Guia>;
export type Tramo = Guia["tramos"][number];
export type Ampliacion = Guia["ampliacion"][number];
export type Apartado = Tramo["apartados"][number];
