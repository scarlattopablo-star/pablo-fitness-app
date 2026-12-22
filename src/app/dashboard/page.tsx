"use client";

import Link from "next/link";
import {
  TrendingUp, Camera, 
  Calendar, Scale, 
  Loader2, ChevronRight, Zap, Crown,
  Trophy, Lightbulb, ClipboardCheck, Check,
} from "lucide-react";
import { getTodaysTip, CATEGORY_LABELS } from "@/lib/daily-tips";
import { getWeeklyChallenges, getDaysRemaining } from "@/lib/weekly-challenges";
import { RatLoader } from "@/components/rat-loader";
import { InstagramIcon } from "@/components/icons";
import { useAuth } from "@/lib/auth-context";
import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { OfflineBanner } from "@/components/offline-banner";
import { cacheData, getCachedData } from "@/lib/offline-cache";
import MuscleHeatmap from "@/components/muscle-heatmap";
import { Goal7dCard } from "@/components/goal-7d-card";
import { MonthlyChallengeCard } from "@/components/monthly-challenge-card";
import ExtraActivityLogger from "@/components/extra-activity-logger";
import { EXERCISES } from "@/lib/exercises-data";
import { DURATION_LABELS, PRECIO_INDIVIDUAL, formatPrice } from "@/lib/plans-data";

interface SurveyData {
  target_calories: number;
  protein: number;
  carbs: number;
  fats: number;
  weight: number;
  created_at: string;
}

interface GamificationData {
  xp: number;
  level: number;
  levelName: string;
  progress: number;
  streak: number;
  lastAchievement: { name: string; icon: string } | null;
  weekSessions: number;
  weekXp: number;
  weekRank: number | null;
}

const DAILY_MESSAGES = [
  "Los resultados se construyen dia a dia",
  "Cada entrenamiento te acerca a tu mejor version",
  "La disciplina supera a la motivacion",
  "Tu cuerpo puede, tu mente debe creerlo",
  "Hoy es un gran dia para superar tus limites",
  "El dolor de hoy es la fuerza de manana",
  "No busques excusas, busca resultados",
  "La constancia es la clave del exito",
  "Entrena como si no hubiera manana",
  "Cada gota de sudor cuenta",
  "Tu unico rival sos vos de ayer",
  "El progreso no es lineal, pero es progreso",
  "Confia en el proceso",
  "Hoy entrenas, manana agradeces",
  "Un dia mas cerca de tu objetivo",
  "La mejor inversion es en tu salud",
  "No pares hasta sentirte orgulloso",
  "El gimnasio nunca te falla",
  "Vos elegis si hoy cuenta o no",
  "Hacelo por vos, por tu mejor version",
];

export default function DashboardPage() {
  const { user, profile, isTrial, trialDaysLeft, hasActiveSubscription, isDirectClient } = useAuth();
  // F5: estado del check-in semanal
  const [checkInState, setCheckInState] = useState<{ canCheckIn: boolean; daysSinceLast: number; nextWeekNumber: number } | null>(null);
  const [survey, setSurvey] = useState<SurveyData | null>(null);
  const [loading, setLoading] = useState(true);
  const [daysActive, setDaysActive] = useState(0);
  const [currentWeight, setCurrentWeight] = useState<number | null>(null);
  const [weightLost, setWeightLost] = useState<number | null>(null);
  const [daysSinceProgress, setDaysSinceProgress] = useState(999);
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [gamification, setGamification] = useState<GamificationData | null>(null);
  const [diaDeHoy, setDiaDeHoy] = useState<{ titulo: string; ejercicios: number } | null>(null);
  const [diasEntrenados, setDiasEntrenados] = useState<number[]>([]);
  const hoyIdx = (new Date().getDay() + 6) % 7; // lunes = 0
  const [trainedMuscles, setTrainedMuscles] = useState<Record<string, number>>({});

  // Deterministic daily message
  const dailyMessage = (() => {
    const seed = new Date().toDateString();
    let hash = 0;
    for (let i = 0; i < seed.length; i++) hash = ((hash << 5) - hash) + seed.charCodeAt(i);
    return DAILY_MESSAGES[Math.abs(hash) % DAILY_MESSAGES.length];
  })();

  useEffect(() => {
    if (user) loadData();
    if (user) loadGamification();
    if (user) loadWeeklyMuscles();
    if (user) loadDiaDeHoy();
  }, [user, profile]);

  const loadGamification = async () => {
    if (!user) return;
    try {
      const res = await fetch(`/api/gamification?userId=${user.id}`);
      if (!res.ok) return;
      const data = await res.json();
      const lastAchievement = data.earnedAchievements?.length
        ? data.earnedAchievements[data.earnedAchievements.length - 1]
        : null;
      setGamification({
        xp: data.xp || 0,
        level: data.level || 1,
        levelName: data.levelName || "Novato",
        progress: data.progress || 0,
        streak: data.streak || 0,
        lastAchievement: lastAchievement ? { name: lastAchievement.name, icon: lastAchievement.icon } : null,
        weekSessions: data.ranking?.sessions_count || 0,
        weekXp: data.ranking?.xp_earned || 0,
        weekRank: data.rankPosition || null,
      });
    } catch { /* silently fail */ }
  };

  const loadData = async () => {
    if (!user) return;
    // Si Supabase no responde, no dejar el loader girando para siempre
    const safety = setTimeout(() => setLoading(false), 8000);
    try {
      const [surveyRes, progressRes] = await Promise.all([
        supabase.from("surveys").select("*").eq("user_id", user.id)
          .order("created_at", { ascending: false }).limit(1).single(),
        supabase.from("progress_entries").select("weight, date, created_at")
          .eq("user_id", user.id).order("date", { ascending: false }).limit(1),
      ]);

      const surveyData = surveyRes.data;
      if (surveyData) {
        setSurvey(surveyData);
        setDaysActive(Math.floor((Date.now() - new Date(surveyData.created_at).getTime()) / 86400000));
        cacheData("dashboard", { survey: surveyData });
      }

      const progressEntries = progressRes.data;
      if (progressEntries?.length && progressEntries[0].weight) {
        setCurrentWeight(progressEntries[0].weight);
        if (surveyData?.weight) setWeightLost(Number((surveyData.weight - progressEntries[0].weight).toFixed(1)));
        setDaysSinceProgress(Math.floor((Date.now() - new Date(progressEntries[0].date || progressEntries[0].created_at).getTime()) / 86400000));
      } else {
        if (surveyData?.weight) setCurrentWeight(surveyData.weight);
        setDaysSinceProgress(999);
      }
    } catch {
      const cached = getCachedData<{ survey: SurveyData }>("dashboard");
      if (cached?.survey) { setSurvey(cached.survey); if (cached.survey.weight) setCurrentWeight(cached.survey.weight); }
    }
    clearTimeout(safety);
    setLoading(false);
  };

  // "Hoy toca piernas": solo si el plan esta armado por dia de la semana ("Lunes - Piernas (Fuerza)")
  const loadDiaDeHoy = async () => {
    if (!user) return;
    const { data } = await supabase.from("training_plans").select("data").eq("user_id", user.id)
      .order("created_at", { ascending: false }).limit(1).maybeSingle();
    const limpio = (t: string) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
    const hoy = ["domingo", "lunes", "martes", "miercoles", "jueves", "viernes", "sabado"][new Date().getDay()];
    const dias = (data?.data?.days ?? []) as { day: string; exercises?: unknown[] }[];
    const dia = dias.find(d => limpio(d.day).startsWith(hoy));
    const titulo = dia?.day.split(/\s[-–—]\s|:\s/).slice(1).join(" ").replace(/\(.*?\)/g, "").trim().toLowerCase();
    // Un titulo largo no entra al lado de la foto
    if (dia?.exercises?.length && titulo && titulo.length <= 22) setDiaDeHoy({ titulo, ejercicios: dia.exercises.length });
  };

  const loadWeeklyMuscles = async () => {
    if (!user) return;
    try {
      const now = new Date();
      const day = now.getDay();
      const diff = now.getDate() - day + (day === 0 ? -6 : 1);
      const weekStart = new Date(now.getFullYear(), now.getMonth(), diff).toISOString().split("T")[0];

      const { data: logs } = await supabase
        .from("exercise_logs")
        .select("exercise_id, created_at")
        .eq("user_id", user.id)
        .gte("created_at", weekStart);

      if (logs && logs.length > 0) {
        setDiasEntrenados([...new Set(logs.map(l => (new Date(l.created_at).getDay() + 6) % 7))]);
        const muscleMap: Record<string, number> = {};
        const exerciseMap = new Map(EXERCISES.map(e => [e.id, e.muscleGroup]));
        for (const log of logs) {
          const group = exerciseMap.get(log.exercise_id);
          if (group) muscleMap[group] = (muscleMap[group] || 0) + 1;
        }
        setTrainedMuscles(muscleMap);
      }
    } catch { /* silently fail */ }
  };

  const displayName = profile?.full_name?.split(" ")[0] || "Cliente";
  const handleActivatePlan = async (duration: string, price: number) => {
    if (!user || !profile) return;
    setCheckoutLoading(true);
    try {
      const response = await fetch("/api/mercadopago/create-preference", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          planName: "Plan Personalizado",
          planSlug: "plan-personalizado",
          duration,
          price,
          email: profile.email || user.email,
          name: profile.full_name || "Cliente",
          userId: user.id,
        }),
      });
      const data = await response.json();
      if (data.init_point) {
        window.location.href = data.init_point;
      }
    } catch {
      // silently fail
    }
    setCheckoutLoading(false);
  };

  // F5: cargar estado de check-in
  useEffect(() => {
    if (!user) return;
    (async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        const token = session?.access_token;
        if (!token) return;
        const res = await fetch("/api/checkin", { headers: { Authorization: `Bearer ${token}` } });
        if (!res.ok) return;
        const data = await res.json();
        setCheckInState({
          canCheckIn: data.canCheckIn,
          daysSinceLast: data.daysSinceLast,
          nextWeekNumber: data.nextWeekNumber,
        });
      } catch { /* silent */ }
    })();
  }, [user]);

  if (loading) return <div className="flex items-center justify-center py-20"><RatLoader size={64} /></div>;

  return (
    <div>
      <OfflineBanner />

      {/* PORTADA */}
      <div className="app-hero">
        <img src="/images/app/pablo-trama.webp" alt="" className="pablo" width={520} height={582} />
        <p className="saludo">Hola, {displayName}</p>
        <h1>{diaDeHoy ? <><span>Hoy toca</span> {diaDeHoy.titulo}</> : <><span>Vamos a</span> entrenar</>}</h1>
        <p className="meta">{diaDeHoy ? `${diaDeHoy.ejercicios} ejercicios` : dailyMessage}</p>
        <Link href="/dashboard/plan?v=entrenamiento" className="app-cta">Empezar a entrenar</Link>
      </div>

      <section className="app-franja">
        <h2>Tu semana</h2>
        <div className="app-semana">
          {["L", "M", "M", "J", "V", "S", "D"].map((letra, i) => (
            <div key={i} className={diasEntrenados.includes(i) ? "hecho" : i === hoyIdx ? "hoy" : ""}>
              {letra}
              <i>{diasEntrenados.includes(i) && <Check className="h-6 w-6" strokeWidth={3.5} aria-label="Entrenado" />}</i>
            </div>
          ))}
        </div>
        <p className="mt-3">
          {diasEntrenados.length === 0 ? "Todavía no registraste entrenos esta semana" : `Llevás ${diasEntrenados.length} ${diasEntrenados.length === 1 ? "entreno" : "entrenos"} esta semana`}
          {gamification && gamification.streak > 1 ? ` y ${gamification.streak} días de racha.` : "."}
        </p>
      </section>

      {/* COMIDAS DE HOY */}
      {survey ? (
        <Link href="/dashboard/plan?v=nutricion" className="app-franja amarilla block mb-6">
          <h2>Comidas de hoy</h2>
          <p className="app-kcal"><b>{survey.target_calories.toLocaleString("es-UY")}</b> kcal</p>
          <div className="app-macros">
            <div><b>{survey.protein} g</b>proteína</div>
            <div><b>{survey.carbs} g</b>carbos</div>
            <div><b>{survey.fats} g</b>grasas</div>
          </div>
        </Link>
      ) : (
        <div className="app-franja amarilla mb-6">
          <h2>Tu entrenador está preparando tu plan</h2>
          <p>Pronto vas a ver tus comidas y tu plan personalizado.</p>
        </div>
      )}

      {/* F5: banner check-in semanal */}
      {checkInState?.canCheckIn && hasActiveSubscription && (
        <Link
          href="/dashboard/check-in"
          className="block glass-card border-l-4 border-primary rounded-2xl p-4 mb-4 hover:border-primary/80 transition-colors"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center shrink-0">
              <ClipboardCheck className="h-5 w-5 text-black" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-bold text-sm">
                {checkInState.nextWeekNumber === 1
                  ? "Hace tu primer check-in"
                  : `Tu check-in semana ${checkInState.nextWeekNumber} esta listo`}
              </p>
              <p className="text-xs text-muted">
                {checkInState.daysSinceLast >= 999
                  ? "2 minutos: peso + sensaciones para que Pablo ajuste tu plan"
                  : `Hace ${checkInState.daysSinceLast} dias del ultimo. Cargá tus datos en 2 min.`}
              </p>
            </div>
            <ChevronRight className="h-5 w-5 text-muted shrink-0" />
          </div>
        </Link>
      )}

      {/* Logger de actividad extra (correr, futbol, kitesurf, etc. por fuera del plan) */}
      {user && <ExtraActivityLogger userId={user.id} weightKg={currentWeight ?? survey?.weight ?? null} />}

      {/* 7-day goal from onboarding */}
      {user && <Goal7dCard userId={user.id} />}

      {/* Monthly group challenge — only for non-direct clients */}
      {!isDirectClient && <MonthlyChallengeCard />}

      {/* GAMIFICATION WIDGET */}
      {gamification && (
        <Link href="/dashboard/ranking" className="block mb-6 group">
          <div className="grid grid-cols-3 gap-2">
            {/* Streak */}
            <div className="card-premium rounded-2xl p-3 text-center group-hover:border-primary/20 transition-colors">
              <div className="text-2xl mb-1">{gamification.streak > 0 ? "🔥" : "💤"}</div>
              <p className="text-lg font-black text-primary">{gamification.streak}</p>
              <p className="text-[10px] text-muted uppercase tracking-wider">{gamification.streak === 1 ? "Dia" : "Dias"} racha</p>
            </div>
            {/* Level */}
            <div className="card-premium rounded-2xl p-3 text-center group-hover:border-primary/20 transition-colors">
              <div className="text-2xl mb-1">⚡</div>
              <p className="text-sm font-black truncate py-1">{gamification.levelName}</p>
              <div className="mt-1 h-1 bg-card-border/50 rounded-full overflow-hidden">
                <div className="h-full gradient-primary rounded-full" style={{ width: `${Math.round(gamification.progress * 100)}%` }} />
              </div>
              <p className="text-[10px] text-muted mt-1">{gamification.xp} XP</p>
            </div>
            {/* Last Achievement */}
            <div className="card-premium rounded-2xl p-3 text-center group-hover:border-primary/20 transition-colors">
              <div className="text-2xl mb-1">{gamification.lastAchievement?.icon || "🏆"}</div>
              <p className="text-xs font-bold truncate">{gamification.lastAchievement?.name || "Sin logros"}</p>
              <p className="text-[10px] text-muted uppercase tracking-wider mt-1">Ultimo logro</p>
            </div>
          </div>
        </Link>
      )}

      {/* WEEKLY SUMMARY */}
      {gamification && gamification.weekSessions > 0 && (
        <div className="card-premium rounded-2xl p-4 mb-6">
          <div className="flex items-center gap-2 mb-3">
            <Trophy className="h-4 w-4 text-primary" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-muted">Tus puntos de la semana</h3>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div className="text-center">
              <p className="text-xl font-black text-primary">{gamification.weekSessions}</p>
              <p className="text-[10px] text-muted">{gamification.weekSessions === 1 ? "Sesion" : "Sesiones"}</p>
            </div>
            <div className="text-center">
              <p className="text-xl font-black text-amber-400">+{gamification.weekXp}</p>
              <p className="text-[10px] text-muted">XP ganado</p>
            </div>
            <div className="text-center">
              <p className="text-xl font-black">{gamification.weekRank ? `#${gamification.weekRank}` : "-"}</p>
              <p className="text-[10px] text-muted">Ranking</p>
            </div>
          </div>
        </div>
      )}

      {/* WEEKLY CHALLENGES — only for non-direct clients */}
      {gamification && !isDirectClient && (() => {
        const challenges = getWeeklyChallenges();
        const daysLeft = getDaysRemaining();
        return (
          <div className="card-premium rounded-2xl p-4 mb-6 border border-accent/20">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <span className="text-lg">🏆</span>
                <h3 className="font-bold text-sm">Retos de la Semana</h3>
              </div>
              <span className="text-[10px] text-muted">{daysLeft} {daysLeft === 1 ? "dia" : "dias"} restantes</span>
            </div>
            <div className="space-y-2.5">
              {challenges.map(challenge => {
                // Calculate progress based on challenge type
                let current = 0;
                if (challenge.type === "sessions") current = gamification.weekSessions || 0;
                else if (challenge.type === "streak") current = gamification.streak || 0;
                else if (challenge.type === "chat_message") current = 0; // would need chat count
                const progress = Math.min(current / challenge.target, 1);
                const completed = progress >= 1;

                return (
                  <div key={challenge.id} className={`rounded-xl p-3 ${completed ? "bg-emerald-500/10 border border-emerald-500/20" : "bg-card-bg"}`}>
                    <div className="flex items-center gap-3">
                      <span className="text-xl">{challenge.icon}</span>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="font-bold text-sm">{challenge.title}</p>
                          {completed && <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-emerald-500 text-black font-bold">Completado!</span>}
                        </div>
                        <p className="text-[10px] text-muted">{challenge.description}</p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-xs font-bold text-accent">+{challenge.xpReward} XP</p>
                        <p className="text-[10px] text-muted">{current}/{challenge.target}</p>
                      </div>
                    </div>
                    {/* Progress bar */}
                    <div className="h-1.5 rounded-full bg-background overflow-hidden mt-2">
                      <div className={`h-full rounded-full transition-all duration-500 ${completed ? "bg-emerald-500" : "bg-accent"}`} style={{ width: `${progress * 100}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })()}

      {/* TRIAL COUNTDOWN BANNER */}
      {isTrial && !isDirectClient && trialDaysLeft <= 7 && trialDaysLeft > 0 && (
        <div className="rounded-2xl p-4 mb-6 flex items-center gap-4 border border-warning/30 bg-warning/5">
          <div className="w-10 h-10 rounded-xl bg-warning/10 flex items-center justify-center shrink-0">
            <Zap className="h-5 w-5 text-warning" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-bold text-warning">Tu prueba gratuita vence en {trialDaysLeft} {trialDaysLeft === 1 ? "dia" : "dias"}</p>
            <p className="text-xs text-muted">Activa tu plan para no perder tu progreso y rutinas.</p>
          </div>
        </div>
      )}

      {/* UPGRADE BANNER — only for non-direct users without active subscription */}
      {!hasActiveSubscription && !isDirectClient && (
        <div className="card-premium rounded-2xl p-5 mb-6 border border-primary/30 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -translate-y-1/2 translate-x-1/2" />
          <div className="relative">
            <div className="flex items-center gap-2 mb-3">
              <Crown className="h-5 w-5 text-primary" />
              <h3 className="font-bold text-sm">Activa tu plan personalizado</h3>
            </div>
            <p className="text-xs text-muted mb-4">Entrenamiento y comidas adaptados a tu cuerpo, con Pablo del otro lado del chat.</p>
            <div className="grid grid-cols-2 gap-2 mb-3">
              {(["3-meses", "1-mes"] as const).map((d) => (
                <button
                  key={d}
                  onClick={() => handleActivatePlan(d, PRECIO_INDIVIDUAL[d])}
                  disabled={checkoutLoading}
                  className={`py-3 px-3 text-center ${d === "3-meses" ? "gradient-primary" : "btn-outline-premium"}`}
                >
                  {checkoutLoading ? <Loader2 className="h-4 w-4 animate-spin mx-auto" /> : (
                    <>
                      <span className="block text-xl font-black">{formatPrice(PRECIO_INDIVIDUAL[d])}</span>
                      <span className="block text-sm">{DURATION_LABELS[d]}</span>
                    </>
                  )}
                </button>
              ))}
            </div>
            <p className="text-xs text-muted">Pagás en pesos con MercadoPago, a la cotización del momento. <Link href="/planes" className="underline">Ver todos los planes</Link></p>
          </div>
        </div>
      )}

      {/* ALERT */}
      {daysSinceProgress >= 7 && (
        <Link href="/dashboard/progreso"
          className="card-premium rounded-2xl p-4 mb-6 flex items-center gap-4 border-warning/20 group block"
        >
          <div className="w-10 h-10 rounded-xl bg-warning/10 flex items-center justify-center shrink-0">
            <Camera className="h-5 w-5 text-warning" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-bold text-warning">Actualiza tu progreso</p>
            <p className="text-xs text-muted">
              {daysSinceProgress >= 999 ? "Registra tu primer progreso" : `Hace ${daysSinceProgress} dias`}
            </p>
          </div>
          <ChevronRight className="h-4 w-4 text-warning group-hover:translate-x-1 transition-transform" />
        </Link>
      )}

      {/* STATS — horizontal scorecard */}
      <div className="grid grid-cols-3 gap-3 mb-8">
        {[
          { value: currentWeight ? `${currentWeight}` : "-", unit: "kg", label: "Peso", icon: Scale, color: "text-foreground" },
          { value: weightLost !== null ? `${weightLost > 0 ? "-" : "+"}${Math.abs(weightLost)}` : "-", unit: "kg", label: "Cambio", icon: TrendingUp, color: weightLost && weightLost > 0 ? "text-primary" : "text-foreground" },
          { value: `${daysActive}`, unit: "", label: "Dias", icon: Calendar, color: "text-foreground" },
        ].map(({ value, unit, label, icon: Icon, color }) => (
          <div key={label} className="card-premium rounded-2xl px-1 py-4 text-center">
            <Icon className="h-4 w-4 text-muted mx-auto mb-2" />
            <p className={`text-xl font-black whitespace-nowrap ${color}`}>{value}<span className="text-xs text-muted font-normal ml-0.5">{unit}</span></p>
            <p className="text-[10px] text-muted uppercase tracking-wider mt-1">{label}</p>
          </div>
        ))}
      </div>

      {/* DAILY TIP */}
      {(() => {
        const tip = getTodaysTip();
        const cat = CATEGORY_LABELS[tip.category];
        return (
          <div className="card-premium rounded-2xl p-4 mb-6 border border-accent/20">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center shrink-0">
                <Lightbulb className="h-5 w-5 text-accent" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-[10px] uppercase tracking-wider text-accent font-bold">Tip del dia</span>
                  <span className="text-[10px] text-muted">{cat.emoji} {cat.label}</span>
                </div>
                <p className="font-bold text-sm mb-1">{tip.title}</p>
                <p className="text-xs text-muted leading-relaxed">{tip.content}</p>
              </div>
            </div>
          </div>
        );
      })()}

      {/* MUSCLE HEATMAP */}
      {Object.values(trainedMuscles).some(v => v > 0) && (
        <MuscleHeatmap trainedMuscles={trainedMuscles} />
      )}

      {/* TRAINER — inline, subtle */}
      <div className="flex items-center gap-4 py-4 border-t border-card-border/50">
        <div className="w-10 h-10 rounded-full overflow-hidden bg-card-bg shrink-0">
          <img src="/icons/app-192.png" alt="" className="w-full h-full object-contain" />
        </div>
        <div className="flex-1">
          <p className="text-sm font-bold">Pablo Scarlatto</p>
          <p className="text-[10px] text-muted">Entrenador Personal</p>
        </div>
        <a href="https://instagram.com/pabloscarlattoentrenamientos" target="_blank" rel="noopener noreferrer"
          className="btn-outline-premium px-3 py-1.5 rounded-full text-xs flex items-center gap-1.5">
          <InstagramIcon className="h-3.5 w-3.5" /> Seguir
        </a>
      </div>
    </div>
  );
}
