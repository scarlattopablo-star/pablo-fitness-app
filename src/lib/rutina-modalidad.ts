// Rutinas segun DONDE y COMO entrena el cliente. Gimnasio y kitesurf usan el generador
// de siempre; casa y funcional se arman aca, solo con lo que hay en cada lugar.
import { EXERCISES } from "@/lib/exercises-data";
import { estimateSessionCalories, generateTrainingPlan, type TrainingDay, type TrainingExercise } from "@/lib/generate-training-plan";

export type Modalidad = "gimnasio" | "casa" | "casa-mancuernas" | "funcional" | "kitesurf";

export const MODALIDADES: { value: Modalidad; label: string; desc: string }[] = [
  { value: "gimnasio", label: "Gimnasio", desc: "Máquinas, barras, poleas y mancuernas" },
  { value: "casa", label: "Casa sin equipo", desc: "Peso corporal, silla, mesa y mochila" },
  { value: "casa-mancuernas", label: "Casa con mancuernas", desc: "Mancuernas, bandas y peso corporal" },
  { value: "funcional", label: "Funcional", desc: "Circuitos con mancuernas, cajón y soga" },
  { value: "kitesurf", label: "Kitesurf", desc: "Core, agarre, equilibrio y tracción" },
];

export const OBJETIVOS = [
  { value: "ganancia-muscular", label: "Ganancia Muscular" },
  { value: "quema-grasa", label: "Quema Grasa" },
  { value: "tonificacion", label: "Tonificación" },
  { value: "fuerza-funcional", label: "Fuerza" },
  { value: "recomposicion-corporal", label: "Recomposición Corporal" },
  { value: "rendimiento-deportivo", label: "Rendimiento Deportivo" },
  { value: "competicion", label: "Competición" },
  { value: "principiante-total", label: "Principiante" },
  { value: "post-parto", label: "Post-Parto" },
];

/** Los planes de casa y kitesurf ya dicen donde entrena; el resto arranca en gimnasio. */
export function modalidadDeObjetivo(objetivo?: string | null): Modalidad {
  if (objetivo === "entrenamiento-casa") return "casa";
  if (objetivo === "kitesurf") return "kitesurf";
  return "gimnasio";
}

/** El plan de gimnasio para principiantes llega hasta 4 dias. */
export function diasPosibles(modalidad: Modalidad, objetivo: string): number[] {
  return modalidad === "gimnasio" && objetivo === "principiante-total" ? [3, 4] : [3, 4, 5, 6];
}

type Patron = "rodilla" | "cadera" | "empuje" | "tiron" | "hombro" | "biceps" | "triceps" | "core" | "global";
type Lista = Partial<Record<Patron | "cardio", string>>;

// Marcas: * = exigente (no va para principiantes ni sedentarios), ! = no va en post-parto.
const CASA: Lista = {
  rodilla: "sentadilla-cuerpo zancadas-atras zancadas-laterales zancadas-caminando curtsy-lunge wall-sit step-up",
  cadera: "puente-gluteo puente-gluteo-unilateral glute-bridge-pausa frog-pump donkey-kicks fire-hydrants abduccion-cuerpo elevacion-cadera-banco hip-thrust-unipodal*",
  empuje: "flexiones flexiones-abiertas flexiones-declinadas*! dips-silla",
  tiron: "remo-invertido remo-mancuerna superman superman-alterno",
  hombro: "pike-push-up*! plancha-lateral-con-elevacion",
  triceps: "flexiones-triceps flexiones-diamante* fondos-triceps-suelo",
  core: "plancha! plancha-lateral dead-bug bird-dog mountain-climbers! crunch-bicicleta! crunch-suelo! toe-touches! flutter-kicks! scissor-kicks! hollow-hold*! v-up*!",
  cardio: "jumping-jacks! high-knees! burpees*! hiit-casa*!",
};
const MANCUERNAS: Lista = {
  rodilla: "sentadilla-goblet split-squat-mancuerna step-up zancadas-atras zancadas-laterales curtsy-lunge",
  cadera: "peso-muerto-mancuerna single-leg-rdl hip-thrust-banda puente-gluteo-unilateral glute-bridge-pausa",
  empuje: "press-mancuernas-plano apertura-mancuerna-plano flexiones flexiones-abiertas",
  tiron: "remo-mancuerna pullover-mancuerna renegade-row*! superman",
  hombro: "press-arnold elevaciones-laterales elevaciones-frontales elevacion-posterior-mancuerna band-pull-apart external-rotation",
  biceps: "curl-martillo curl-concentrado",
  triceps: "kickback-triceps flexiones-diamante* fondos-triceps-suelo",
  core: CASA.core,
  cardio: CASA.cardio,
};
const FUNCIONAL: Lista = {
  rodilla: "sentadilla-goblet zancadas-caminando zancadas-laterales step-up zancadas-atras split-squat-mancuerna",
  cadera: "peso-muerto-mancuerna single-leg-rdl puente-gluteo-unilateral glute-bridge-pausa",
  empuje: "flexiones flexiones-abiertas press-mancuernas-plano pike-push-up*!",
  tiron: "remo-mancuerna remo-invertido band-pull-apart superman",
  hombro: "press-arnold elevaciones-laterales plancha-lateral-con-elevacion",
  global: "farmer-walk renegade-row*! turkish-getup*! box-jump*! sentadilla-cuerpo mountain-climbers!",
  core: "plancha! plancha-lateral dead-bug bird-dog russian-twist! crunch-bicicleta! hollow-hold*! v-up*!",
  cardio: "saltar-cuerda! jumping-jacks! high-knees! burpees*!",
};

const TIEMPO = new Set(["plancha", "plancha-lateral", "hollow-hold", "wall-sit"]);

// Aclaraciones cortas donde hace falta improvisar el equipo
const NOTAS: Record<string, string> = {
  flexiones: "Si te cuesta, apoyá las rodillas",
  "farmer-walk": "Caminá 30 metros por serie",
};
const NOTAS_SIN_EQUIPO: Record<string, string> = {
  "remo-invertido": "Debajo de una mesa firme",
  "remo-mancuerna": "Con una mochila cargada",
  "step-up": "En un escalón o banco firme, sin peso",
  "dips-silla": "Con una silla firme contra la pared",
  "fondos-triceps-suelo": "Con una silla firme contra la pared",
  "elevacion-cadera-banco": "Con los pies en el sillón o una silla",
  "hip-thrust-unipodal": "Con la espalda en el sillón",
};
const CON_MANCUERNAS = "Con mancuernas en las manos";
const PIERNAS_CON_PESO: Record<string, string> = {
  "step-up": CON_MANCUERNAS,
  "zancadas-atras": CON_MANCUERNAS,
  "zancadas-laterales": CON_MANCUERNAS,
  "zancadas-caminando": CON_MANCUERNAS,
  "curtsy-lunge": CON_MANCUERNAS,
};
const NOTAS_MANCUERNAS: Record<string, string> = {
  "press-mancuernas-plano": "Si no tenés banco, acostado en el piso",
  "apertura-mancuerna-plano": "Si no tenés banco, acostado en el piso",
  "pullover-mancuerna": "Si no tenés banco, acostado en el piso",
};

type Dia = [string, Partial<Record<Patron, number>>];
const SUPERIOR: Dia = ["Tren superior", { empuje: 2, tiron: 2, hombro: 1, biceps: 1, triceps: 1, core: 1 }];
const INFERIOR: Dia = ["Piernas y glúteos", { rodilla: 3, cadera: 3, core: 2 }];
const EMPUJE: Dia = ["Pecho, hombros y tríceps", { empuje: 3, hombro: 2, triceps: 1, core: 2 }];
const TIRON: Dia = ["Espalda, bíceps y core", { tiron: 3, biceps: 2, cadera: 1, core: 2 }];
const COMPLETO_A: Dia = ["Cuerpo completo A", { rodilla: 2, empuje: 2, tiron: 1, cadera: 1, core: 2 }];
const COMPLETO_B: Dia = ["Cuerpo completo B", { cadera: 2, tiron: 2, rodilla: 1, empuje: 1, core: 2 }];
const COMPLETO_C: Dia = ["Cuerpo completo C", { rodilla: 2, hombro: 1, cadera: 1, tiron: 1, triceps: 1, biceps: 1, core: 1 }];
const SEMANA_CASA: Record<number, Dia[]> = {
  3: [COMPLETO_A, COMPLETO_B, COMPLETO_C],
  4: [SUPERIOR, INFERIOR, SUPERIOR, INFERIOR],
  5: [SUPERIOR, INFERIOR, COMPLETO_A, SUPERIOR, INFERIOR],
  6: [EMPUJE, INFERIOR, TIRON, EMPUJE, INFERIOR, TIRON],
};

// Funcional: 2 circuitos de 4, en el orden en que se hacen
const C_TOTAL: [string, Patron[]] = ["Circuito cuerpo completo", ["rodilla", "empuje", "tiron", "core", "cadera", "hombro", "global", "core"]];
const C_INFERIOR: [string, Patron[]] = ["Circuito piernas y core", ["rodilla", "cadera", "tiron", "core", "rodilla", "cadera", "global", "core"]];
const C_SUPERIOR: [string, Patron[]] = ["Circuito tren superior y core", ["empuje", "tiron", "hombro", "core", "empuje", "tiron", "global", "core"]];
const C_POTENCIA: [string, Patron[]] = ["Circuito potencia y resistencia", ["global", "rodilla", "empuje", "core", "global", "cadera", "tiron", "core"]];
const SEMANA_FUNCIONAL: Record<number, [string, Patron[]][]> = {
  3: [C_TOTAL, C_POTENCIA, C_TOTAL],
  4: [C_TOTAL, C_INFERIOR, C_SUPERIOR, C_POTENCIA],
  5: [C_TOTAL, C_INFERIOR, C_SUPERIOR, C_POTENCIA, C_TOTAL],
  6: [C_INFERIOR, C_SUPERIOR, C_TOTAL, C_INFERIOR, C_SUPERIOR, C_POTENCIA],
};

const ENFASIS: Record<string, Patron[]> = {
  pecho: ["empuje"],
  espalda: ["tiron", "hombro"],
  piernas: ["rodilla", "cadera"],
  abdomen: ["core"],
  "tren-superior": ["empuje", "tiron", "hombro"],
  "tren-inferior": ["rodilla", "cadera"],
};

function dosis(objetivo: string, conPeso: boolean): { series: number; reps: string; descanso: string; texto: string } {
  switch (objetivo) {
    case "ganancia-muscular":
      return conPeso
        ? { series: 4, reps: "8-12", descanso: "75s", texto: "Bajá lento, en 3 segundos. La última repetición tiene que costar." }
        : { series: 4, reps: "12-15", descanso: "60s", texto: "Bajá lento, en 3 segundos. Cuando llegues cómodo a 15, sumá una pausa abajo." };
    case "fuerza-funcional":
    case "rendimiento-deportivo":
    case "competicion":
      return conPeso
        ? { series: 4, reps: "6-8", descanso: "2min", texto: "Usá el peso más alto que puedas con buena técnica." }
        : { series: 4, reps: "8-10", descanso: "90s", texto: "Bajá en 4 segundos, pausa abajo y subí fuerte. Sumá peso con una mochila cuando te quede fácil." };
    case "quema-grasa":
    case "recomposicion-corporal":
      return { series: 4, reps: conPeso ? "12-15" : "15-20", descanso: "40s", texto: "Ritmo alto y descansos cortos para mantener las pulsaciones arriba." };
    case "principiante-total":
      return { series: 3, reps: "10-12", descanso: "75s", texto: "Primero la técnica. Terminá cada serie sintiendo que podías hacer 2 o 3 más." };
    case "post-parto":
      return { series: 3, reps: "10-12", descanso: "60s", texto: "Solo con el alta médica. Movimientos lentos, soltá el aire al hacer fuerza y pará si hay dolor." };
    default:
      return { series: 4, reps: "12-15", descanso: "45s", texto: "Movimientos controlados, apretando el músculo en cada repetición." };
  }
}

const PROHIBIDO_POST_PARTO = new Set([
  "elevacion-piernas", "rueda-abdominal", "crunch-polea",
  ...[CASA, MANCUERNAS, FUNCIONAL].flatMap(l => Object.values(l).flatMap(t => t!.split(" ")))
    .filter(t => t.includes("!")).map(t => t.replace(/[*!]/g, "")),
]);
const CORE_SUAVE = ["dead-bug", "bird-dog", "plancha-lateral", "puente-gluteo", "glute-bridge-pausa", "abduccion-cuerpo", "fire-hydrants"];

// Con peso corporal, 6-8 o 8-12 repeticiones quedan cortas
const PESO_CORPORAL = new Set([
  ...CASA.core!.split(" ").map(t => t.replace(/[*!]/g, "")), "russian-twist", "superman", "band-pull-apart", "external-rotation",
  "plancha-lateral-con-elevacion", "puente-gluteo-unilateral", "glute-bridge-pausa", "sentadilla-cuerpo", "mountain-climbers",
]);

const nombre = (id: string) => EXERCISES.find(e => e.id === id)?.name || id;

export interface OpcionesRutina {
  modalidad: Modalidad;
  objetivo: string;
  dias: number;
  enfasis?: string;
  peso?: number;
  sexo?: string;
  actividad?: string;
}

export function generarRutina({ modalidad, objetivo, dias, enfasis = "ninguno", peso = 70, sexo = "hombre", actividad = "moderado" }: OpcionesRutina): TrainingDay[] {
  const posibles = diasPosibles(modalidad, objetivo);
  const n = Math.min(Math.max(dias, posibles[0]), posibles[posibles.length - 1]);

  if (modalidad === "kitesurf") return generateTrainingPlan(n, "kitesurf", "ninguno", peso, sexo, actividad);
  if (modalidad === "gimnasio") {
    const plan = generateTrainingPlan(n, objetivo, enfasis, peso, sexo, actividad);
    if (objetivo !== "post-parto") return plan;
    return plan.map(d => {
      const usados = new Set(d.exercises.map(e => e.id));
      const exercises = d.exercises.flatMap((e): TrainingExercise[] => {
        if (e.id === "hiit-cinta" || e.id === "saltar-cuerda") return [];
        if (!PROHIBIDO_POST_PARTO.has(e.id)) return [e];
        const id = CORE_SUAVE.find(x => !usados.has(x));
        if (!id) return [];
        usados.add(id);
        return [{ ...e, id, name: nombre(id), reps: TIEMPO.has(id) ? "20s" : "10-12" }];
      });
      return { ...d, instructions: dosis(objetivo, true).texto, exercises, estimatedCalories: estimateSessionCalories(exercises, peso) };
    });
  }

  const funcional = modalidad === "funcional";
  const lista = modalidad === "casa" ? CASA : funcional ? FUNCIONAL : MANCUERNAS;
  const suave = objetivo === "principiante-total" || objetivo === "post-parto" || actividad === "sedentario" || actividad === "poco-activo";
  const d = dosis(objetivo, modalidad !== "casa");
  const series = suave ? 3 : d.series;
  const foco = ENFASIS[enfasis] || [];
  const notas = { ...NOTAS, ...(modalidad === "casa" ? NOTAS_SIN_EQUIPO : { ...PIERNAS_CON_PESO, ...(funcional ? {} : NOTAS_MANCUERNAS) }) };

  const opciones = (p: Patron | "cardio") =>
    (lista[p] || "").split(" ").filter(t => t && !(suave && t.includes("*")) && !(objetivo === "post-parto" && t.includes("!")))
      .map(t => t.replace(/[*!]/g, ""));

  // Entre los que quedan, elige el menos repetido en la semana
  const veces = new Map<string, number>();
  const elegir = (p: Patron | "cardio", delDia: Set<string>): string | undefined => {
    const libres = opciones(p).filter(id => !delDia.has(id));
    if (!libres.length) return undefined;
    const minimo = Math.min(...libres.map(id => veces.get(id) || 0));
    const mejores = libres.filter(id => (veces.get(id) || 0) === minimo);
    const id = mejores[Math.floor(Math.random() * mejores.length)];
    delDia.add(id);
    veces.set(id, (veces.get(id) || 0) + 1);
    return id;
  };

  const armar = (id: string, descanso: string): TrainingExercise => ({
    id,
    name: id === "remo-mancuerna" && modalidad === "casa" ? "Remo con Mochila" : nombre(id),
    sets: series,
    reps: TIEMPO.has(id) ? (suave ? "20s" : "40s") : id === "farmer-walk" ? "30 m" : id === "turkish-getup" ? "3" : id === "box-jump" ? "8" : PESO_CORPORAL.has(id) && ["6-8", "8-12"].includes(d.reps) ? "12-15" : d.reps,
    rest: descanso,
    ...(notas[id] ? { notes: notas[id] } : {}),
  });

  const orden: [string, Patron[]][] = funcional
    ? SEMANA_FUNCIONAL[n]
    : SEMANA_CASA[n].map(([titulo, partes]) => [titulo, (Object.entries(partes) as [Patron, number][]).flatMap(([p, k]) => Array<Patron>(k).fill(p))]);

  return orden.map(([titulo, base], i) => {
    const patrones = [...base];
    const extra = foco.length ? foco[i % foco.length] : undefined;
    if (extra) {
      // Suma un ejercicio de la zona elegida en lugar de otro que no lo es
      const cambia = patrones.findLastIndex(p => !foco.includes(p) && (p !== "core" || patrones.filter(x => x === "core").length > 1));
      if (cambia >= 0) {
        if (funcional) patrones[cambia] = extra;
        else { patrones.splice(cambia, 1); patrones.unshift(extra); }
      }
    }
    const total = suave && !funcional ? 6 : 8;
    if (total < patrones.length) {
      const sobra = patrones.lastIndexOf("core");
      patrones.splice(sobra, 1);
      patrones.splice(patrones.findLastIndex((p, k) => p !== "core" && patrones.indexOf(p) !== k), 1);
    }

    const delDia = new Set<string>();
    const ids = patrones.map(p => elegir(p, delDia) || elegir("tiron", delDia) || elegir("cadera", delDia) || elegir("core", delDia)).filter((x): x is string => !!x);
    const exercises = ids.map((id, k) => armar(id, funcional ? (k % 4 === 3 ? (suave ? "2min" : "90s") : "15s") : d.descanso));

    const final = elegir("cardio", delDia);
    if (final) exercises.push({ id: final, name: nombre(final), sets: 1, reps: suave ? "8 x 20s, pausa 40s" : "10 x 30s, pausa 30s", rest: "-" });

    return {
      day: `Dia ${i + 1} - ${titulo}`,
      instructions: funcional
        ? `Hacé los ejercicios 1 a 4 seguidos y descansá al final: eso es una vuelta. Completá ${series} vueltas y pasá a los ejercicios 5 a 8, igual. ${d.texto}`
        : d.texto,
      exercises,
      estimatedCalories: estimateSessionCalories(exercises, peso),
    };
  });
}
