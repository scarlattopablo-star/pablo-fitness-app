import type { Viewport } from "next";
import Link from "next/link";
import { Alfa_Slab_One, Zilla_Slab } from "next/font/google";
import WhatsAppButton from "@/components/whatsapp-button";
import { LanguageSelector } from "@/components/language-selector";
import { TrackLink } from "@/components/track-link";
import { PLANS, DURATION_LABELS, getDiscountPercentage } from "@/lib/plans-data";
import s from "./landing.module.css";

const alfa = Alfa_Slab_One({ variable: "--font-alfa", subsets: ["latin"], weight: "400" });
const zilla = Zilla_Slab({ variable: "--font-zilla", subsets: ["latin"], weight: ["400", "600"] });

export const viewport: Viewport = { themeColor: "#e8392c" };

const IMG = "/images/landing";
const IG_URL = "https://instagram.com/pabloscarlattoentrenamientos";
const WA_URL =
  "https://wa.me/59897336318?text=" + encodeURIComponent("Hola Pablo, quiero un plan a medida");

const INCLUYE = [
  "En casa o en el gimnasio",
  "Comidas con tus macros",
  "Video de cada ejercicio",
  "Chat directo con Pablo",
];

const TRAYECTORIA = [
  { dato: "20 años", desc: "como entrenador personal" },
  { dato: "Atletas", desc: "preparados para competir" },
  { dato: "2019", desc: "campeón de fisicoculturismo" },
];

const PASOS = [
  { title: "Contás", desc: "Qué querés lograr, cuántos días tenés, qué comés, si hay lesiones y dónde vas a entrenar." },
  { title: "Entrenás", desc: "Abrís la app y está la rutina del día, con sus videos, sus cargas y las comidas." },
  { title: "Ajustamos", desc: "Pablo ve tu progreso, contesta tus dudas y cambia lo que haga falta cambiar." },
];

const RESULTADOS = [
  { src: "ganancia-muscular", label: "Ganancia muscular" },
  { src: "recomposicion", label: "Recomposición" },
  { src: "definicion", label: "Definición" },
  { src: "quema-grasa-1", label: "Quema de grasa" },
  { src: "quema-grasa-2", label: "Quema de grasa" },
  { src: "tonificacion", label: "Tonificación" },
];

const TESTIMONIOS = [
  { name: "María L.", result: "−12 kg en 3 meses", quote: "Pablo me cambió la forma de entrenar. Nunca pensé que iba a lograr estos resultados." },
  { name: "Juan R.", result: "+8 kg de músculo", quote: "El plan de nutrición fue clave. Todo súper personalizado y fácil de seguir." },
  { name: "Martín S.", result: "Recomposición", quote: "Pasé de no hacer nada a entrenar 5 veces por semana. El chat directo con Pablo es un golazo." },
];

// Bajada corta de cada plan; nombre, link y precio salen de plans-data
const OBJETIVOS: Record<string, string> = {
  "quema-grasa": "Bajar grasa sin perder músculo",
  "ganancia-muscular": "Sumar volumen de forma progresiva",
  tonificacion: "Definir sin ganar volumen de más",
  "recomposicion-corporal": "Bajar grasa y ganar músculo a la vez",
  "principiante-total": "Para arrancar de cero",
  "entrenamiento-casa": "Sin gym ni equipamiento",
  "fuerza-funcional": "Movilidad y fuerza para todos los días",
  "rendimiento-deportivo": "Fútbol, running, bici y más",
  "post-parto": "Vuelta progresiva y segura",
  "plan-pareja": "Dos planes coordinados",
  kitesurf: "Core, agarre y resistencia",
  competicion: "Preparación de fisicoculturismo",
};
const objetivos = Object.entries(OBJETIVOS).flatMap(([slug, desc]) => {
  const plan = PLANS.find((p) => p.slug === slug);
  return plan ? [{ slug, desc, name: plan.name }] : [];
});

// Todos los planes individuales comparten precio: se toma uno como referencia
const individual = PLANS.find((p) => p.slug === "quema-grasa")!;
const miles = (n: number) => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, ".");
const precios = ([["1-mes", 1], ["3-meses", 3], ["6-meses", 6], ["1-ano", 12]] as const).map(([id, meses]) => ({
  id,
  label: DURATION_LABELS[id],
  mensual: miles(individual.prices[id] / meses),
  total: miles(individual.prices[id]),
  descuento: getDiscountPercentage(id),
}));

const PREGUNTAS = [
  { q: "¿Necesito ir a un gimnasio?", a: "No. El plan se arma con lo que tengas: gimnasio completo, unas mancuernas o solo tu cuerpo." },
  { q: "Nunca entrené, ¿sirve igual?", a: "Sí. Arrancás con ejercicios básicos, cada uno con su video, y la carga sube de a poco." },
  { q: "¿La comida está incluida?", a: "Sí. Recibís un plan con tus calorías y macros, y podés cambiar alimentos sin romperlo." },
  { q: "¿Cómo pago?", a: "Con MercadoPago. Apenas se acredita, tenés acceso a la app." },
];

export default function HomePage() {
  return (
    <main className={`${s.page} ${alfa.variable} ${zilla.variable}`}>
      <a href="#contenido" className={s.skip}>Saltar al contenido</a>

      <header className={s.hero}>
        <nav className={`${s.wrap} ${s.nav}`} aria-label="Principal">
          <img src={`${IMG}/logo-negro.webp`} alt="Pablo Scarlatto, entrenador personal" width={720} height={295} className={s.logo} />
          <a href="#resultados" className={s.navLink}>Resultados</a>
          <a href="#planes" className={s.navLink}>Planes</a>
          <a href="#precios" className={s.navLink}>Precios</a>
          <Link href="/login" className={s.login}>Ingresar</Link>
          <TrackLink href={WA_URL} event="whatsapp_click" data={{ variant: "landing_nav" }} className={`${s.btn} ${s.btnWhite} ${s.navBtn}`}>
            Escribile a Pablo
          </TrackLink>
        </nav>

        <picture>
          <source media="(max-width: 860px)" srcSet={`${IMG}/pablo-portada-movil.webp`} />
          <img
            src={`${IMG}/pablo-portada.webp`}
            alt="Pablo Scarlatto en el gimnasio, mirando a cámara"
            width={1300}
            height={2031}
            fetchPriority="high"
            className={s.figure}
          />
        </picture>

        <div id="contenido" className={`${s.wrap} ${s.heroCopy}`}>
          <h1>
            <span className={s.white}>Entrenamiento</span> <span>a tu medida</span>
          </h1>
          <p>
            Un plan de entrenamiento y comidas hecho para tu cuerpo, tus horarios y tu objetivo. Lo arma y lo sigue
            Pablo: 20 años de entrenador, preparador de atletas y campeón de fisicoculturismo 2019.
          </p>
          <TrackLink href="#planes" event="cta_hero_click" data={{ destino: "planes" }} className={s.btn}>
            Quiero mi plan
          </TrackLink>
        </div>
      </header>

      <ul className={`${s.wrap} ${s.band}`}>
        {INCLUYE.map((t) => <li key={t}>{t}</li>)}
      </ul>

      <section id="pablo" className={`${s.wrap} ${s.yellow} ${s.about}`}>
        <div>
          <h2>20 años cambiando vidas</h2>
          <p>
            Pablo preparó atletas para competir y también se subió él al escenario. Con esa misma exigencia acompañó a
            muchísima gente común a lograr cambios que la hicieron feliz. Hoy pone toda esa experiencia en tu plan.
          </p>
          <ul>
            {TRAYECTORIA.map((x) => (
              <li key={x.dato}>
                <b>{x.dato}</b> {x.desc}
              </li>
            ))}
          </ul>
        </div>
        <img src={`${IMG}/pablo-remo.webp`} alt="Pablo Scarlatto haciendo remo con mancuerna" width={1200} height={818} loading="lazy" />
      </section>

      <section className={`${s.wrap} ${s.section}`}>
        <h2>Así trabajamos</h2>
        <ol className={s.steps}>
          {PASOS.map((p) => (
            <li key={p.title}>
              <h3>{p.title}</h3>
              <p>{p.desc}</p>
            </li>
          ))}
        </ol>
      </section>

      <section id="resultados" className={`${s.wrap} ${s.section} ${s.black}`}>
        <h2>Resultados de gente común</h2>
        <div className={s.results}>
          {RESULTADOS.map((r) => (
            <figure key={r.src}>
              <img src={`${IMG}/${r.src}.webp`} alt={`Antes y después de un alumno: ${r.label}`} width={800} height={760} loading="lazy" />
              <figcaption>{r.label}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section className={`${s.wrap} ${s.section} ${s.yellow}`} aria-label="Testimonios">
        <figure className={s.bigQuote}>
          <blockquote>“Empecé sin saber nada y hoy entreno con confianza. Pablo explica todo clarísimo.”</blockquote>
          <figcaption>Lucía M., −15 kg en 4 meses</figcaption>
        </figure>
        <ul className={s.quotes}>
          {TESTIMONIOS.map((t) => (
            <li key={t.name}>
              <b>{t.result}</b>
              <p>{t.quote}</p>
              <span>{t.name}</span>
            </li>
          ))}
        </ul>
      </section>

      <section id="planes" className={`${s.wrap} ${s.section}`}>
        <h2>¿Cuál es tu objetivo?</h2>
        <ul className={s.goals}>
          {objetivos.map((o) => (
            <li key={o.slug}>
              <TrackLink href={`/planes/${o.slug}`} event="cta_oferta_click" data={{ origen: `landing_${o.slug}` }}>
                <h3>{o.name}</h3>
                <span>{o.desc}</span>
              </TrackLink>
            </li>
          ))}
        </ul>
      </section>

      <section id="precios" className={`${s.wrap} ${s.section} ${s.red}`}>
        <h2>Entrenamiento y comida, todo junto</h2>
        <ul className={s.prices}>
          {precios.map((p) => (
            <li key={p.id}>
              <h3>{p.label}</h3>
              <b>${p.mensual}</b>
              <span>por mes</span>
              <hr />
              <span>Total ${p.total}</span>
              <span>{p.descuento ? `${p.descuento}% menos` : "Ideal para probar"}</span>
            </li>
          ))}
        </ul>
        <p className={s.note}>Planes individuales, en pesos uruguayos. Pagás con MercadoPago.</p>
        <TrackLink href="/planes" event="cta_oferta_click" data={{ origen: "landing_precios" }} className={s.btn}>
          Elegir mi plan
        </TrackLink>
      </section>

      <section className={`${s.wrap} ${s.section} ${s.faq}`}>
        <h2>Dudas comunes</h2>
        <div>
          {PREGUNTAS.map((f) => (
            <details key={f.q}>
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      <section className={`${s.wrap} ${s.section} ${s.black} ${s.end}`}>
        <h2>Tu cuerpo, tu plan</h2>
        <TrackLink href={WA_URL} event="cta_final_click" data={{ destino: "whatsapp" }} className={`${s.btn} ${s.btnYellow}`}>
          Escribile a Pablo
        </TrackLink>
      </section>

      <footer className={`${s.wrap} ${s.footer}`}>
        <span>© 2026 Pablo Scarlatto Entrenamientos</span>
        <Link href="/login">Ingresar</Link>
        <Link href="/planes">Planes</Link>
        <Link href="/terminos">Términos</Link>
        <Link href="/privacidad">Privacidad</Link>
        <a href={IG_URL} target="_blank" rel="noopener noreferrer">Instagram</a>
        <div className={s.lang}><LanguageSelector /></div>
      </footer>

      <WhatsAppButton />
    </main>
  );
}
