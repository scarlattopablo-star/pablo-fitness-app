"use client";

import Link from "next/link";
import { use, useEffect, useState } from "react";
import Glutes360Timeline from "@/components/glutes-360-timeline";
import { SiteFooter, SiteHeader, waLink } from "@/components/site-chrome";
import { TotalEnPesos } from "@/components/total-en-pesos";
import {
  DURATION_LABELS, DURATION_MONTHS, formatPrice, getAvailableDurations, getDiscountPercentage, getPlanBySlug,
} from "@/lib/plans-data";
import type { Duration } from "@/types";
import s from "../planes.module.css";

const PASOS = [
  "Elegís la duración que prefieras.",
  "Completás una encuesta corta: edad, peso, altura y nivel de actividad.",
  "Creás tu cuenta y pagás de forma segura.",
  "Recibís tu plan de entrenamiento y comidas en la app.",
  "Entrenás con los videos y seguís tu progreso con Pablo.",
];

export default function PlanDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ duration?: string }>;
}) {
  const plan = getPlanBySlug(use(params).slug);
  const pedida = use(searchParams).duration as Duration | undefined;
  // Solo las duraciones que el plan comercializa
  const durations = (plan ? getAvailableDurations(plan) : []) as Duration[];
  const [selected, setSelected] = useState<Duration>(
    pedida && durations.includes(pedida) ? pedida : durations.includes("3-meses") ? "3-meses" : durations[0]
  );
  const [referralCode, setReferralCode] = useState("");
  const [referrerName, setReferrerName] = useState("");

  useEffect(() => {
    const code = localStorage.getItem("referralCode");
    if (code) {
      setReferralCode(code);
      fetch(`/api/referral?code=${code}`)
        .then((r) => r.json())
        .then((d) => { if (d.valid) setReferrerName(d.referrerName); })
        .catch(() => {});
    }
  }, []);

  if (!plan) {
    return (
      <main className="min-h-screen flex items-center justify-center px-4">
        <div className="text-center">
          <h1 className="text-4xl mb-4">No encontramos ese plan</h1>
          <Link href="/planes" className="underline">Ver todos los planes</Link>
        </div>
      </main>
    );
  }

  const price = plan.prices[selected] ?? 0;
  const finalPrice = referralCode ? Math.round(price * 0.85) : price;

  return (
    <main>
      <SiteHeader />

      <div className={`${s.wrap} ${s.top}`}>
        <Link href="/planes" className={s.back}>Todos los planes</Link>
        <h1>{plan.name}</h1>
        <p className={s.lead}>{plan.description}</p>
      </div>

      <div className={`${s.wrap} ${s.detail}`}>
        <div>
          <section>
            <h2>Qué incluye</h2>
            <ul className={s.includes}>
              {plan.includes.map((item) => <li key={item}>{item}</li>)}
            </ul>
          </section>
          <section>
            <h2>Cómo funciona</h2>
            <ol className={s.steps}>
              {PASOS.map((paso, i) => (
                <li key={paso}><b>{i + 1}</b> {paso}</li>
              ))}
            </ol>
          </section>
        </div>

        {durations.length === 0 ? (
          <aside className={s.ticket}>
            <h2>Precio a consultar</h2>
            <p className="mt-3">Contale a Pablo qué buscan y para cuánto tiempo, y les pasa el precio.</p>
            <a href={waLink(`Hola Pablo, quiero saber el precio del ${plan.name}`)} target="_blank" rel="noopener noreferrer" className={s.cta}>
              Escribile a Pablo
            </a>
          </aside>
        ) : (
          <aside className={s.ticket}>
            <h2>Elegí la duración</h2>
            <div className={s.options} role="group" aria-label="Duración del plan">
              {durations.map((d) => {
                const descuento = getDiscountPercentage(d);
                const meses = DURATION_MONTHS[d];
                return (
                  <button key={d} type="button" aria-pressed={selected === d} onClick={() => setSelected(d)}>
                    <span>
                      <strong>{DURATION_LABELS[d]}</strong>
                      {meses > 1 && (
                        <small>{formatPrice(plan.prices[d] / meses, plan.currency)} por mes, {descuento}% menos</small>
                      )}
                    </span>
                    <b>{formatPrice(plan.prices[d], plan.currency)}</b>
                  </button>
                );
              })}
            </div>

            {referralCode && referrerName && (
              <p className={s.referral}>15% de descuento por invitación de {referrerName}</p>
            )}

            <div className={s.total}>
              <span>Total</span>
              <span>
                {referralCode && <s>{formatPrice(price, plan.currency)}</s>}
                <b>{formatPrice(finalPrice, plan.currency)}</b>
              </span>
            </div>

            <Link
              href={`/encuesta?plan=${plan.slug}&duration=${selected}${referralCode ? `&ref=${referralCode}` : ""}`}
              className={s.cta}
            >
              Quiero este plan
            </Link>
            {plan.currency === "UYU"
              ? <p className={s.pay}>Pago seguro con MercadoPago</p>
              : <TotalEnPesos usd={finalPrice} className={s.pay} />}
          </aside>
        )}
      </div>

      {plan.slug === "reto-transformacion" && <Glutes360Timeline />}

      <SiteFooter />
    </main>
  );
}
