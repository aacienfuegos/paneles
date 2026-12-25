import type { ReactNode } from "react";
import type { Resumen } from "@/modulos/guias/datos";
import { enlaceSeguro } from "@/modulos/guias/enlaces";
import type { Guia } from "@/modulos/guias/esquema";
import { Ruta } from "@/modulos/guias/ruta";
import { horas, minutosCorta, minutosTotal } from "@/modulos/guias/tiempos";

// Todo lo que pinta esta página lo escribió un agente a partir de webs: va como texto y cada enlace se vuelve a comprobar.

const TIPOS: Record<Guia["tipo"], string> = { museo: "Museo", ciudad: "Ciudad" };

function duracion(minutos: number, corta: number | null): string {
  return corta === null ? horas(minutos) : `${horas(minutos)} (corta ${horas(corta)})`;
}

// Si el enlace guardado no pasa la comprobación, sale el texto sin enlace.
export function Enlace({ url, children }: { readonly url: string; readonly children: ReactNode }) {
  return enlaceSeguro(url) ? (
    <a href={url} rel="noopener noreferrer nofollow">
      {children}
    </a>
  ) : (
    <>{children}</>
  );
}

// <a> y no next/link: abrir una guía es una carga de documento, la que se guarda para sin red.
export function Indice({ guias }: { readonly guias: readonly Resumen[] }) {
  if (guias.length === 0) return <p>No hay ninguna guía.</p>;
  return (
    <ul className="guias">
      {guias.map((g) => (
        <li key={g.id}>
          <a href={`/guias/${g.id}`}>{g.titulo}</a>
          <span>{`${TIPOS[g.tipo]} en ${g.ciudad}. Guía del ${g.fecha}. ${duracion(g.minutos, g.minutosCorta)}`}</span>
        </li>
      ))}
    </ul>
  );
}

export function PaginaGuia({ id, guia }: { readonly id: string; readonly guia: Guia }) {
  return (
    <>
      <h1>{guia.titulo}</h1>
      <p>
        {`${TIPOS[guia.tipo]} en ${guia.ciudad}. Guía del ${guia.fecha}. ${duracion(minutosTotal(guia.tramos), minutosCorta(guia.tramos))}`}
      </p>
      {guia.practicos.length > 0 && (
        <section>
          <h2>Datos prácticos</h2>
          <ul>
            {guia.practicos.map((p, i) => (
              <li key={i}>{p}</li>
            ))}
          </ul>
        </section>
      )}
      {guia.avisos.length > 0 && (
        <section>
          <h2>Avisos</h2>
          <ul>
            {guia.avisos.map((a, i) => (
              <li key={i}>
                {`${a.texto} (dato del ${a.fecha}, `}
                <Enlace url={a.fuente}>fuente</Enlace>)
              </li>
            ))}
          </ul>
        </section>
      )}
      <Ruta id={id} tramos={guia.tramos} ampliacion={guia.ampliacion}>
        {guia.sinComprobar.length > 0 && (
          <section>
            <h2>Sin comprobar</h2>
            <ul>
              {guia.sinComprobar.map((s, i) => (
                <li key={i}>{s}</li>
              ))}
            </ul>
          </section>
        )}
        <section>
          <h2>Fuentes</h2>
          <ul>
            {guia.fuentes.map((f, i) => (
              <li key={i}>
                <Enlace url={f.url}>{f.descripcion}</Enlace>
                {` (consultada el ${f.consultada})`}
              </li>
            ))}
          </ul>
        </section>
      </Ruta>
    </>
  );
}
