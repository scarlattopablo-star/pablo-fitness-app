"use client";

import Link from "next/link";
import { useState } from "react";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import { PLANS, DURATION_LABELS, DURATION_MONTHS, formatPrice, getDiscountPercentage } from "@/lib/plans-data";
import type { Duration } from "@/types";
import s from "./planes.module.css";

const DURATIONS: Duration[] = ["1-mes", "3-meses", "6-meses", "1-ano"];

const INCLUYEN = [
  "Rutina hecha para tu nivel, en casa o en el gimnasio",
  "Plan de comidas con tus calorías y macros",
  "Video de cada ejercicio",
  "Seguimiento de tu progreso",
  "Chat directo con Pablo",
  "Todo en la app, desde tu celular",
];

// Todos los planes individuales valen lo mismo: se elige la duracion una vez y despues el objetivo.
const individual = PLANS.find((p) => p.slug === "quema-grasa")!;
const planes = PLANS.filter((p) => p.slug !== "reto-transformacion");

export default function PlanesPage() {
  const [duration, setDuration] = useState<Duration>("3-meses");

  return (
    <main>
      <SiteHeader />

      <div className={`${s.wrap} ${s.top}`}>
        <h1><span>Elegí</span> tu plan</h1>
        <p className={s.lead}>
          Primero cuánto tiempo querés entrenar, después tu objetivo. Todos los planes individuales valen lo mismo.
        </p>
        <div className={s.durations} role="group" aria-label="Duración del plan">
          {DURATIONS.map((d) => {
            const descuento = getDiscountPercentage(d);
            return (
              <button key={d} type="button" aria-pressed={duration === d} onClick={() => setDuration(d)}>
                <strong>{DURATION_LABELS[d]}</strong>
                <b>{formatPrice(individual.prices[d] / DURATION_MONTHS[d])}</b>
                <span>por mes</span>
                <small>
                  Total {formatPrice(individual.prices[d])}
                  {descuento > 0 && `, ${descuento}% menos`}
                </small>
              </button>
            );
          })}
        </div>
      </div>

      <section className={`${s.wrap} ${s.list}`}>
        <h2>¿Cuál es tu objetivo?</h2>
        <div className={s.cards}>
          {planes.map((plan) => (
            <Link key={plan.slug} href={`/planes/${plan.slug}?duration=${duration}`} className={s.card}>
              <h3>{plan.name}</h3>
              <p>{plan.shortDescription}</p>
              <span>{plan.isCouple ? "Consultar precio" : `Elegir por ${formatPrice(plan.prices[duration], plan.currency)}`}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className={`${s.wrap} ${s.all}`}>
        <h2>Todos los planes incluyen</h2>
        <ul>
          {INCLUYEN.map((t) => <li key={t}>{t}</li>)}
        </ul>
      </section>

      <SiteFooter />
    </main>
  );
}
