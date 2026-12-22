"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Dumbbell, X } from "lucide-react";
import { EXERCISES } from "@/lib/exercises-data";
import { useExerciseGifs } from "@/lib/custom-exercise-gifs";

/** Animacion chica de un ejercicio. Al tocarla se abre en grande. */
export default function ImagenEjercicio({ id, nombre, className = "w-14 h-14" }: { id?: string; nombre?: string; className?: string }) {
  const gif = useExerciseGifs();
  const [abierta, setAbierta] = useState(false);
  // Los planes viejos pueden traer solo el nombre
  const porNombre = nombre ? EXERCISES.find(e => e.name.toLowerCase() === nombre.toLowerCase())?.id : undefined;
  const src = (id && gif(id)) || (porNombre && gif(porNombre)) || undefined;

  useEffect(() => {
    if (!abierta) return;
    const tecla = (e: KeyboardEvent) => { if (e.key === "Escape") setAbierta(false); };
    document.addEventListener("keydown", tecla);
    return () => document.removeEventListener("keydown", tecla);
  }, [abierta]);

  if (!src) {
    return (
      <span className={`${className} shrink-0 bg-white border border-card-border flex items-center justify-center`} title="Sin imagen">
        <Dumbbell className="h-5 w-5 text-muted" aria-hidden="true" />
      </span>
    );
  }

  return (
    <>
      <button type="button" onClick={() => setAbierta(true)} aria-label={`Ver en grande: ${nombre || "ejercicio"}`}
        className={`${className} shrink-0 bg-white border border-card-border overflow-hidden`}>
        <img src={src} alt="" loading="lazy" decoding="async" className="w-full h-full object-contain" />
      </button>
      {abierta && createPortal(
        <div role="dialog" aria-modal="true" aria-label={nombre || "Ejercicio"} onClick={() => setAbierta(false)}
          className="fixed inset-0 z-[100] flex items-center justify-center p-4" style={{ background: "rgba(20,17,16,.85)" }}>
          <div onClick={e => e.stopPropagation()} className="w-full max-w-md p-4" style={{ background: "#fff", color: "#141110" }}>
            <div className="flex items-center justify-between gap-3 mb-2">
              <p className="font-bold text-lg">{nombre}</p>
              <button type="button" autoFocus onClick={() => setAbierta(false)} aria-label="Cerrar" className="p-2 shrink-0">
                <X className="h-6 w-6" />
              </button>
            </div>
            <img src={src} alt={`Cómo se hace: ${nombre || "ejercicio"}`} className="w-full max-h-[70vh] object-contain" />
          </div>
        </div>,
        document.body
      )}
    </>
  );
}
