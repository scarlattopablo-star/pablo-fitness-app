"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, Loader2, RefreshCw, Save } from "lucide-react";
import { supabase } from "@/lib/supabase";
import ImagenEjercicio from "@/components/imagen-ejercicio";
import type { TrainingDay } from "@/lib/generate-training-plan";
import { MODALIDADES, OBJETIVOS, diasPosibles, generarRutina, modalidadDeObjetivo, type Modalidad } from "@/lib/rutina-modalidad";

const ENFASIS = [
  ["ninguno", "Equilibrado"], ["pecho", "Pecho"], ["espalda", "Espalda"], ["piernas", "Piernas"],
  ["abdomen", "Abdomen"], ["tren-superior", "Tren superior"], ["tren-inferior", "Tren inferior"],
];
const CAMPO = "w-full bg-background border border-card-border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-primary";

/** Arma una rutina nueva para el cliente. No guarda nada hasta que Pablo la confirma. */
export default function CambiarRutina({ clientId, survey, diasActuales, onUsar, onGuardada, onCerrar }: {
  clientId: string;
  survey: { objective?: string; weight?: number; sex?: string; activity_level?: string } | null;
  diasActuales: number;
  /** Mientras se edita: carga la rutina en el editor en vez de guardarla. */
  onUsar?: (dias: TrainingDay[]) => void;
  onGuardada: (dias: TrainingDay[]) => void;
  onCerrar: () => void;
}) {
  const [modalidad, setModalidad] = useState<Modalidad>(modalidadDeObjetivo(survey?.objective));
  const [objetivo, setObjetivo] = useState(OBJETIVOS.some(o => o.value === survey?.objective) ? survey!.objective! : "ganancia-muscular");
  const [dias, setDias] = useState(Math.min(Math.max(diasActuales || 4, 3), 6));
  const [enfasis, setEnfasis] = useState("ninguno");
  const [rutina, setRutina] = useState<TrainingDay[] | null>(null);
  const [guardando, setGuardando] = useState(false);
  const [guardada, setGuardada] = useState(false);
  const [error, setError] = useState("");

  const posibles = diasPosibles(modalidad, objetivo);
  const diasReales = Math.min(dias, posibles[posibles.length - 1]);

  // Si cambia una opcion, la vista previa ya no corresponde
  const cambiar = (accion: () => void) => { accion(); setRutina(null); setGuardada(false); setError(""); };

  const generar = () => {
    setGuardada(false);
    setError("");
    setRutina(generarRutina({
      modalidad, objetivo, dias: diasReales, enfasis,
      peso: Number(survey?.weight) || 70,
      sexo: survey?.sex || "hombre",
      actividad: survey?.activity_level || "moderado",
    }).map(d => ({
      ...d,
      // El metodo ya se ve como etiqueta; los textos largos no van en la nota del cliente
      exercises: d.exercises.map(e => {
        const { methodExplanation: _m, pairedWith: _p, ...resto } = e;
        return e.method ? { ...resto, notes: "" } : resto;
      }),
    })));
  };

  const guardar = async () => {
    if (!rutina) return;
    setGuardando(true);
    setError("");
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.access_token) throw new Error("La sesión venció. Recargá la página.");
      const res = await fetch("/api/save-plan", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${session.access_token}` },
        body: JSON.stringify({ clientId, type: "training", data: { days: rutina } }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.error || "No se pudo guardar. Probá de nuevo.");
      setGuardada(true);
      onGuardada(rutina);
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo guardar. Probá de nuevo.");
    }
    setGuardando(false);
  };

  return (
    <div className="mb-6 glass-card rounded-xl p-4">
      <p className="font-bold text-base mb-3">Rutina nueva</p>

      <fieldset className="mb-4">
        <legend className="text-xs text-muted mb-2">Dónde y cómo entrena</legend>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
          {MODALIDADES.map(m => (
            <label key={m.value} className={`flex items-start gap-3 cursor-pointer border-2 p-3 ${modalidad === m.value ? "border-primary bg-primary/10" : "border-card-border"}`}>
              <input type="radio" name="modalidad" value={m.value} checked={modalidad === m.value}
                onChange={() => cambiar(() => setModalidad(m.value))} className="mt-1 shrink-0" />
              <span>
                <span className="block text-sm font-bold">{m.label}</span>
                <span className="block text-xs text-muted">{m.desc}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
        {modalidad !== "kitesurf" && (
          <label className="text-xs text-muted">Objetivo
            <select value={objetivo} onChange={e => cambiar(() => setObjetivo(e.target.value))} className={`${CAMPO} mt-1`}>
              {OBJETIVOS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </label>
        )}
        <label className="text-xs text-muted">Días por semana
          <select value={diasReales} onChange={e => cambiar(() => setDias(Number(e.target.value)))} className={`${CAMPO} mt-1`}>
            {posibles.map(d => <option key={d} value={d}>{d} días</option>)}
          </select>
        </label>
        {modalidad !== "kitesurf" && !(modalidad === "gimnasio" && objetivo === "principiante-total") && (
          <label className="text-xs text-muted">Zona a priorizar
            <select value={enfasis} onChange={e => cambiar(() => setEnfasis(e.target.value))} className={`${CAMPO} mt-1`}>
              {ENFASIS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          </label>
        )}
      </div>

      {rutina && (
        <div className="space-y-3 mb-4">
          {rutina.map((d, i) => (
            <div key={i} className="bg-card-bg border border-card-border p-3">
              <p className="font-bold text-sm text-primary">{d.day}</p>
              <p className="text-xs text-muted mb-2">{d.instructions}</p>
              <ol className="text-sm space-y-2">
                {d.exercises.map((e, k) => (
                  <li key={k} className="flex items-center gap-3">
                    <ImagenEjercicio id={e.id} nombre={e.name} />
                    <span className="flex-1 min-w-0">{k + 1}. {e.name}{e.notes && <span className="block text-xs text-muted">{e.notes}</span>}</span>
                    <span className="text-xs text-muted text-right shrink-0 max-w-[30%]">{e.rest === "-" ? e.reps : `${e.sets} x ${e.reps}`}</span>
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>
      )}

      {rutina && !guardada && (
        <p className="text-xs text-muted mb-3">
          {onUsar ? "La carga en el editor para que la ajustes. No se guarda ni le llega aviso hasta que toques Guardar Cambios." : (diasActuales > 0 ? "Reemplaza su rutina actual, que queda guardada en el Historial del editor. " : "") + "Su dieta no cambia. Al guardar le llega un aviso por chat, email y notificación."}
        </p>
      )}
      {error && <p role="alert" className="text-sm text-danger mb-3">{error}</p>}
      {guardada && (
        <p role="status" className="text-sm text-emerald-400 font-bold mb-3 flex items-center gap-2">
          <Check className="h-4 w-4 shrink-0" /> Rutina guardada. Tu cliente ya la tiene.
        </p>
      )}

      <div className="flex flex-wrap gap-2">
        {guardada ? (
          <Link href={`/admin/clientes/${clientId}/plan-editor`} className="gradient-primary text-black font-bold text-sm px-4 py-2.5 rounded-xl">
            Ajustar ejercicios
          </Link>
        ) : rutina ? (
          <>
            <button type="button" onClick={onUsar ? () => onUsar(rutina) : guardar} disabled={guardando}
              className="inline-flex items-center gap-2 gradient-primary text-black font-bold text-sm px-4 py-2.5 rounded-xl disabled:opacity-50">
              {guardando ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              {guardando ? "Guardando..." : onUsar ? "Usar esta rutina" : diasActuales > 0 ? "Guardar y reemplazar" : "Guardar rutina"}
            </button>
            <button type="button" onClick={generar} disabled={guardando}
              className="inline-flex items-center gap-2 border border-card-border text-sm font-semibold px-4 py-2.5 rounded-xl disabled:opacity-50">
              <RefreshCw className="h-4 w-4" /> Generar otra
            </button>
          </>
        ) : (
          <button type="button" onClick={generar} className="gradient-primary text-black font-bold text-sm px-4 py-2.5 rounded-xl">
            Generar rutina
          </button>
        )}
        <button type="button" onClick={onCerrar} disabled={guardando} className="text-sm text-muted border border-card-border px-4 py-2.5 rounded-xl">
          {guardada ? "Cerrar" : "Cancelar"}
        </button>
      </div>
    </div>
  );
}
