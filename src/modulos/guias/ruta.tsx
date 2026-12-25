"use client";

import { type ReactNode, useEffect, useState } from "react";
import { mapaSeguro } from "@/modulos/guias/enlaces";
import type { Ampliacion, Apartado, Tramo } from "@/modulos/guias/esquema";
import { conAcumulado, horas } from "@/modulos/guias/tiempos";
import * as v from "@/modulos/guias/visita";

// Sin fetch ni formularios: el modo visita no hace ninguna petición. Su estado solo va a localStorage, tras montar.
// Antes de montar (y sin JavaScript) se pinta la guía entera, sin la barra.

function Lista({ titulo, elementos }: { readonly titulo: string; readonly elementos: readonly string[] }) {
  if (elementos.length === 0) return null;
  return (
    <>
      <p className="lista">{titulo}</p>
      <ul>
        {elementos.map((e, i) => (
          <li key={i}>{e}</li>
        ))}
      </ul>
    </>
  );
}

function Contenido({ seccion }: { readonly seccion: Tramo | Ampliacion }) {
  return (
    <>
      {seccion.contexto.map((p, i) => (
        <p key={i}>{p}</p>
      ))}
      {seccion.apartados.map((a: Apartado, i) => (
        <div key={i} className="apartado">
          {a.titulo !== undefined && <h3>{a.titulo}</h3>}
          {a.texto.map((p, j) => (
            <p key={j}>{p}</p>
          ))}
          <Lista titulo="Qué mirar" elementos={a.mirar} />
          <Lista titulo="Curiosidades" elementos={a.curiosidades} />
        </div>
      ))}
      {seccion.mapa !== undefined && mapaSeguro(seccion.mapa) && (
        <p>
          <a href={seccion.mapa} rel="noopener noreferrer nofollow" target="_blank">
            Abrir en el mapa
          </a>
        </p>
      )}
    </>
  );
}

export function Ruta({
  id,
  tramos,
  ampliacion,
  children,
}: {
  readonly id: string;
  readonly tramos: readonly Tramo[];
  readonly ampliacion: readonly Ampliacion[];
  readonly children: ReactNode;
}) {
  const [estado, setEstado] = useState<v.Estado | null>(null);
  const clave = v.claveEstado(id);

  useEffect(() => {
    setEstado(v.leerEstado(localStorage.getItem(clave), tramos));
  }, [clave, tramos]);

  useEffect(() => {
    if (estado !== null) localStorage.setItem(clave, JSON.stringify(estado));
  }, [clave, estado]);

  const visita = estado?.modo === "visita";
  const pasos = conAcumulado(estado === null ? tramos : v.visibles(tramos, estado));
  const vistos = new Set(estado?.vistos ?? []);

  function cambiar(nuevo: v.Estado, subir = false): void {
    setEstado(nuevo);
    if (subir) requestAnimationFrame(() => document.getElementById(`tramo-${nuevo.actual}`)?.scrollIntoView());
  }

  return (
    <>
      <section>
        <h2>Ruta</h2>
        <table className="resumen">
          <thead>
            <tr>
              <th>Tramo</th>
              <th>Tiempo</th>
              <th>Acumulado</th>
            </tr>
          </thead>
          <tbody>
            {pasos.map((t) => (
              <tr key={t.numero} className={vistos.has(t.numero) ? "visto" : undefined}>
                <td>
                  <a
                    href={`#tramo-${t.numero}`}
                    onClick={() => estado !== null && visita && cambiar(v.ir(estado, tramos, t.numero))}
                  >{`${t.numero}. ${t.titulo}`}</a>
                  {vistos.has(t.numero) && " (visto)"}
                </td>
                <td>{`${t.minutos} min`}</td>
                <td>{horas(t.acumulado)}</td>
              </tr>
            ))}
            {ampliacion.map((a, i) => (
              <tr key={`ampliacion-${i}`} className="ampliacion">
                <td>
                  <a href={`#ampliacion-${i}`}>{a.titulo}</a>
                </td>
                <td>{`${a.minutosMin}-${a.minutosMax} min`}</td>
                <td />
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      {pasos
        .filter((t) => estado === null || estado.modo === "guia" || t.numero === estado.actual)
        .map((t) => (
          <section key={t.numero} id={`tramo-${t.numero}`} className={vistos.has(t.numero) ? "tramo visto" : "tramo"}>
            <h2>
              {`${t.numero}. ${t.titulo}`}
              {vistos.has(t.numero) && <span className="marca"> Visto</span>}
            </h2>
            {t.lugar !== undefined && <p className="lugar">{t.lugar}</p>}
            <p className="tiempo">{`${t.minutos} min, acumulado ${horas(t.acumulado)}`}</p>
            <Contenido seccion={t} />
          </section>
        ))}
      {ampliacion.map((a, i) => (
        <section key={i} id={`ampliacion-${i}`} className="tramo">
          <h2>{a.titulo}</h2>
          {a.lugar !== undefined && <p className="lugar">{a.lugar}</p>}
          <p className="tiempo">{`${a.minutosMin}-${a.minutosMax} min`}</p>
          <Contenido seccion={a} />
        </section>
      ))}
      {children}
      {estado !== null && <Controles estado={estado} tramos={tramos} cambiar={cambiar} />}
    </>
  );
}

function Controles({
  estado,
  tramos,
  cambiar,
}: {
  readonly estado: v.Estado;
  readonly tramos: readonly Tramo[];
  readonly cambiar: (nuevo: v.Estado, subir?: boolean) => void;
}) {
  if (estado.modo === "guia") {
    return (
      <div className="controles">
        <button type="button" onClick={() => cambiar(v.cambiarModo(estado, "visita"), true)}>
          Empezar la visita
        </button>
      </div>
    );
  }
  const { indice, total } = v.posicion(estado, tramos);
  return (
    <div className="controles">
      <button type="button" disabled={indice <= 0} onClick={() => cambiar(v.anterior(estado, tramos), true)}>
        Anterior
      </button>
      <span>{`tramo ${indice + 1} de ${total}`}</span>
      <button type="button" disabled={indice >= total - 1} onClick={() => cambiar(v.siguiente(estado, tramos), true)}>
        Siguiente
      </button>
      <button type="button" aria-pressed={estado.vistos.includes(estado.actual)} onClick={() => cambiar(v.marcar(estado))}>
        Visto
      </button>
      {tramos.some((t) => t.corta) && (
        <button type="button" aria-pressed={estado.corta} onClick={() => cambiar(v.cambiarCorta(estado, tramos), true)}>
          Versión corta
        </button>
      )}
      <button type="button" onClick={() => cambiar(v.empezarDeNuevo(tramos))}>
        Empezar de nuevo
      </button>
      <button type="button" onClick={() => cambiar(v.cambiarModo(estado, "guia"))}>
        Ver la guía entera
      </button>
    </div>
  );
}
