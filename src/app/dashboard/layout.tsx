"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  Dumbbell, LayoutDashboard, ClipboardList, TrendingUp,
  User, BookOpen, House, UtensilsCrossed, LogOut, Menu, X, Download, Smartphone, Share, MessageCircle, Gift, Trophy, Clock, Crown, GraduationCap, Users,
} from "lucide-react";
import { Suspense, useState, useEffect, useRef } from "react";
import { InstagramIcon } from "@/components/icons";
import { useAuth } from "@/lib/auth-context";
import { getPhotoUrl } from "@/lib/upload-photo";
import { syncPushSubscription, isPushSupported, requestPushPermission } from "@/lib/push-notifications";
import { supabase } from "@/lib/supabase";
import ChatNotificationToast, { triggerChatNotification } from "@/components/chat-notification-toast";
import WhatsAppButton from "@/components/whatsapp-button";
import AchievementToast from "@/components/achievement-toast";
import { PresenceProvider } from "@/hooks/use-presence";
import { NovedadApp } from "@/components/novedad-app";
import { fuentesWeb } from "@/lib/fuentes-web";
import "./app.css";

const NAV_ITEMS = [
  { href: "/dashboard", icon: LayoutDashboard, label: "Resumen" },
  { href: "/dashboard/plan", icon: ClipboardList, label: "Mi Plan" },
  { href: "/dashboard/progreso", icon: TrendingUp, label: "Progreso" },
  { href: "/dashboard/ejercicios", icon: BookOpen, label: "Ejercicios" },
  { href: "/dashboard/educacion", icon: GraduationCap, label: "Aprende" },
  { href: "/dashboard/ranking", icon: Trophy, label: "Ranking" },
  { href: "/dashboard/chat", icon: MessageCircle, label: "Gym Bro" },
  { href: "/dashboard/referidos", icon: Gift, label: "Invitar" },
  { href: "/dashboard/perfil", icon: User, label: "Perfil" },
];

// Barra de abajo en el celular: lo que se usa todos los dias. El resto esta en el menu.
const NAV_ABAJO = [
  { href: "/dashboard", icon: House, label: "Inicio" },
  { href: "/dashboard/plan?v=entrenamiento", icon: Dumbbell, label: "Entreno" },
  { href: "/dashboard/plan?v=nutricion", icon: UtensilsCrossed, label: "Comidas" },
  { href: "/dashboard/progreso", icon: TrendingUp, label: "Progreso" },
];

function BarraAbajo() {
  const pathname = usePathname();
  const vista = useSearchParams().get("v");
  return (
    <nav className="app-abajo" aria-label="Principal">
      {NAV_ABAJO.map(({ href, icon: Icon, label }) => {
        const [ruta, query] = href.split("?v=");
        const activa = pathname === ruta && (!query || query === vista);
        return (
          <Link key={href} href={href} aria-current={activa ? "page" : undefined}>
            <Icon /> {label}
          </Link>
        );
      })}
      <WhatsAppButton variant="barra" />
    </nav>
  );
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const { user, profile, loading, signOut, hasActiveSubscription, isTrial, trialDaysLeft, isDirectClient, isTrainer, accessLoading, inGracePeriod, graceDaysLeft } = useAuth();
  const [deferredPrompt, setDeferredPrompt] = useState<Event | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [showPushBanner, setShowPushBanner] = useState(false);


  // Redirect to login if no session (fixes iOS standalone PWA)
  useEffect(() => {
    if (!loading && !user) {
      window.location.href = "/login";
    }
  }, [loading, user]);

  // Sin pago ni acceso dado por Pablo → no puede usar la app
  const blocked = !loading && !accessLoading && !!user && !hasActiveSubscription && !profile?.is_admin;
  useEffect(() => {
    if (blocked) window.location.href = "/sin-plan";
  }, [blocked]);

  // Show onboarding splash on first open (once per device)
  useEffect(() => {
    if (loading || !user) return;
    const hasSeen = localStorage.getItem("hasSeenOnboarding") === "true";
    if (!hasSeen) {
      router.replace("/onboarding?next=/dashboard/bienvenida");
    }
  }, [loading, user, router]);

  // Global realtime listener for chat notifications (toast + sound)
  const pathnameRef = useRef(pathname);
  useEffect(() => { pathnameRef.current = pathname; }, [pathname]);

  useEffect(() => {
    if (!user) return;

    const channel = supabase
      .channel("layout-notifications")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "messages" },
        async (payload) => {
          const msg = payload.new as { sender_id: string; conversation_id: string; content: string };
          if (msg.sender_id === user.id) return;
          if (pathnameRef.current?.includes(msg.conversation_id)) return;

          const { data: p } = await supabase.from("profiles").select("full_name").eq("id", msg.sender_id).single();
          triggerChatNotification({
            senderName: p?.full_name || "Gym Bro",
            message: msg.content.substring(0, 80),
            url: `/dashboard/chat/${msg.conversation_id}`,
          });
        }
      )
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "general_messages" },
        async (payload) => {
          const msg = payload.new as { sender_id: string; content: string };
          if (msg.sender_id === user.id) return;
          if (pathnameRef.current?.includes("/chat/general")) return;

          const { data: p } = await supabase.from("profiles").select("full_name").eq("id", msg.sender_id).single();
          triggerChatNotification({
            senderName: p?.full_name || "Gym Bro",
            message: msg.content.substring(0, 80),
            url: "/dashboard/chat/general",
          });
        }
      )
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [user]);

  useEffect(() => {
    if (profile?.avatar_url) {
      getPhotoUrl(profile.avatar_url).then(url => { if (url) setAvatarUrl(url); });
    }
  }, [profile]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const ua = navigator.userAgent;
    setIsIOS(/iPad|iPhone|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1));
    const standalone = window.matchMedia("(display-mode: standalone)").matches
      || ("standalone" in navigator && (navigator as unknown as { standalone: boolean }).standalone);
    if (standalone) setIsInstalled(true);

    // Push notifications setup
    try {
      const notifAvailable = "Notification" in window;
      if (notifAvailable && Notification.permission === "granted") {
        syncPushSubscription();
      } else {
        // Always show banner unless dismissed
        if (!localStorage.getItem("push-banner-dismissed")) {
          setShowPushBanner(true);
        }
      }
    } catch {
      // If anything fails, still show banner
      if (!localStorage.getItem("push-banner-dismissed")) {
        setShowPushBanner(true);
      }
    }

    // Pick up prompt captured globally (fires before React mounts)
    const win = window as unknown as Record<string,unknown>;
    if (win.__pwaInstallPrompt) {
      setDeferredPrompt(win.__pwaInstallPrompt as Event);
    }
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
      (window as unknown as Record<string,unknown>).__pwaInstallPrompt = e;
    };
    window.addEventListener("beforeinstallprompt", handler);

    // Poll briefly in case the global event arrives slightly after mount
    const poll = setInterval(() => {
      const p = (window as unknown as Record<string,unknown>).__pwaInstallPrompt;
      if (p) { setDeferredPrompt(p as Event); clearInterval(poll); }
    }, 500);
    const stopPoll = setTimeout(() => clearInterval(poll), 5000);

    return () => {
      window.removeEventListener("beforeinstallprompt", handler);
      clearInterval(poll);
      clearTimeout(stopPoll);
    };
  }, []);

  const handleInstallApp = async () => {
    if (deferredPrompt) {
      (deferredPrompt as unknown as { prompt: () => Promise<void> }).prompt();
      const { outcome } = await (deferredPrompt as unknown as { userChoice: Promise<{ outcome: string }> }).userChoice;
      if (outcome === "accepted") setIsInstalled(true);
      setDeferredPrompt(null);
    } else if (isIOS) {
      setShowIOSGuide(!showIOSGuide);
    } else {
      // Android: try to pick up the global prompt one more time
      const win = window as unknown as Record<string,unknown>;
      if (win.__pwaInstallPrompt) {
        const p = win.__pwaInstallPrompt as unknown as { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };
        p.prompt();
        const { outcome } = await p.userChoice;
        if (outcome === "accepted") setIsInstalled(true);
        win.__pwaInstallPrompt = null;
        setDeferredPrompt(null);
      } else {
        // Last resort: reload to trigger beforeinstallprompt fresh
        window.location.reload();
      }
    }
  };

  const handleSignOut = async () => { await signOut(); router.push("/"); };

  if (blocked) return null;

  // En una conversacion abierta el teclado y el mensaje ocupan el lugar de la barra
  const enChat = /^\/dashboard\/chat\/./.test(pathname);

  return (
    <div className={`tema app min-h-screen flex ${fuentesWeb}`}>
      {/* SIDEBAR Desktop — slim, elegant */}
      <aside className="hidden md:flex w-60 flex-col fixed h-screen app-lateral">
        {/* Logo */}
        <div className="p-5 pb-4">
          <Link href="/" className="flex items-center">
            <img src="/images/landing/logo-negro.webp" alt="Pablo Scarlatto" className="w-44 h-auto" />
          </Link>
        </div>

        <div className="line-accent mx-5" />

        {/* User */}
        {profile && (
          <div className="px-5 py-3 flex items-center gap-3">
            <div className="w-9 h-9 rounded-full overflow-hidden shrink-0">
              {avatarUrl ? (
                <img src={avatarUrl} alt="" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full gradient-primary flex items-center justify-center">
                  <span className="text-xs font-black text-black">{profile.full_name?.charAt(0) || "U"}</span>
                </div>
              )}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-medium truncate">{profile.full_name}</p>
              <p className="text-[10px] text-muted truncate">{profile.email}</p>
            </div>
          </div>
        )}

        {/* Nav (scrollable cuando la pantalla es chica para que el boton Salir
            del bottom siempre quede visible) */}
        <nav className="flex-1 overflow-y-auto min-h-0 px-3 py-2 space-y-0.5">
          {NAV_ITEMS.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all ${
                  isActive
                    ? "font-semibold"
                    : "text-muted hover:text-foreground"
                }`}
              >
                <item.icon className="h-[18px] w-[18px]" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Bottom */}
        <div className="p-3 space-y-0.5">
          <div className="line-accent mb-2" />
          {hasActiveSubscription && !isInstalled && (
            <>
              <button onClick={handleInstallApp}
                className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm w-full text-primary font-semibold hover:bg-primary/5 transition-all">
                <Download className="h-[18px] w-[18px]" /> Descargar App
              </button>
              {showIOSGuide && (
                <div className="ml-3 p-3 bg-primary/5 border border-primary/15 rounded-lg text-[10px] text-muted space-y-1 mb-1">
                  <p className="font-bold text-primary"><Share className="h-3 w-3 inline" /> iPhone/iPad:</p>
                  <p>1. Compartir (⬆) en Safari</p>
                  <p>2. Agregar a pantalla de inicio</p>
                </div>
              )}
            </>
          )}
          {isInstalled && (
            <div className="flex items-center gap-3 px-3 py-2.5 text-xs text-primary/60">
              <Smartphone className="h-4 w-4" /> App instalada
            </div>
          )}
          {isTrainer && (
            <Link href="/entrenador" className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-accent font-semibold hover:bg-accent/5 transition-all">
              <Users className="h-[18px] w-[18px]" /> Clientes a entrenar
            </Link>
          )}
          <Link href="/manual" className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-muted hover:text-foreground transition-all">
            <BookOpen className="h-[18px] w-[18px]" /> Manual
          </Link>
          <a href="https://instagram.com/pabloscarlattoentrenamientos" target="_blank" rel="noopener noreferrer"
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-muted hover:text-foreground transition-all">
            <InstagramIcon className="h-[18px] w-[18px]" /> Instagram
          </a>
          <button onClick={handleSignOut}
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-muted hover:text-danger w-full transition-all">
            <LogOut className="h-[18px] w-[18px]" /> Salir
          </button>
        </div>
      </aside>

      {/* MOBILE NAV — clean */}
      <div className="md:hidden fixed top-0 w-full z-50 app-barra">
        <div className="px-4 h-15 flex items-center justify-between">
          <Link href="/" className="flex items-center">
            <img src="/images/landing/logo-negro.webp" alt="Pablo Scarlatto" className="logo" />
          </Link>
          <button onClick={() => setMenuOpen(!menuOpen)} aria-label={menuOpen ? "Cerrar menú" : "Abrir menú"} aria-expanded={menuOpen} className="p-2 -mr-2">
            {menuOpen ? <X className="h-7 w-7" /> : <Menu className="h-7 w-7" />}
          </button>
        </div>
        {menuOpen && (
          <nav className="p-3 space-y-0.5 app-menu">
            {profile && (
              <div className="px-3 py-2.5 mb-2">
                <p className="text-sm font-medium">{profile.full_name}</p>
                <p className="text-[10px] text-muted">{profile.email}</p>
              </div>
            )}
            {NAV_ITEMS.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link key={item.href} href={item.href} onClick={() => setMenuOpen(false)}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm ${isActive ? "text-primary font-semibold" : "text-muted"}`}>
                  <item.icon className="h-[18px] w-[18px]" /> {item.label}
                </Link>
              );
            })}
            <div className="line-accent my-2" />
            {hasActiveSubscription && !isInstalled && (
              <button onClick={() => { handleInstallApp(); setMenuOpen(false); }}
                className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm w-full text-primary font-semibold">
                <Download className="h-[18px] w-[18px]" /> Descargar App
              </button>
            )}
            {isTrainer && (
              <Link href="/entrenador" onClick={() => setMenuOpen(false)}
                className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-accent font-semibold">
                <Users className="h-[18px] w-[18px]" /> Clientes a entrenar
              </Link>
            )}
            <Link href="/manual" onClick={() => setMenuOpen(false)}
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-muted">
              <BookOpen className="h-[18px] w-[18px]" /> Manual
            </Link>
            <button onClick={handleSignOut}
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-muted hover:text-danger w-full">
              <LogOut className="h-[18px] w-[18px]" /> Salir
            </button>
          </nav>
        )}
      </div>

      {/* Push notification permission banner (iOS PWA) */}
      {showPushBanner && (
        <div className="fixed bottom-20 left-2 right-2 z-50 md:left-auto md:right-4 md:max-w-sm md:bottom-4">
          <div className="glass-card rounded-2xl p-4 border border-primary/30 shadow-lg shadow-black/30">
            <p className="text-sm font-semibold mb-2">Activar notificaciones</p>
            <p className="text-xs text-muted mb-3">Recibí alertas de mensajes con sonido aunque no estés en la app</p>
            <div className="flex gap-2">
              <button
                onClick={async () => {
                  if (!("Notification" in window) || !("PushManager" in window)) {
                    // iOS Safari: can't do push, need PWA
                    alert("Para recibir notificaciones con la app cerrada, instalá la app: Compartir (⬆) > Agregar a pantalla de inicio. Después abrila desde ahí y tocá Activar.");
                    setShowPushBanner(false);
                    return;
                  }
                  const granted = await requestPushPermission();
                  if (granted) await syncPushSubscription();
                  setShowPushBanner(false);
                }}
                className="flex-1 gradient-primary text-black font-bold text-sm py-2.5 rounded-xl"
              >
                Activar
              </button>
              <button
                onClick={() => { setShowPushBanner(false); localStorage.setItem("push-banner-dismissed", "true"); }}
                className="px-4 py-2.5 text-sm text-muted hover:text-white rounded-xl"
              >
                Ahora no
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MAIN */}
      <main className={`flex-1 min-w-0 md:ml-60 pt-15 md:pt-0 ${enChat ? "" : "pb-20 md:pb-0"}`}>
        {/* Grace period banner (clientes viejos sin acceso vigente) */}
        {inGracePeriod && (
          <div className="bg-warning/10 border-b border-warning/30 px-4 py-3">
            <div className="max-w-4xl flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 min-w-0">
                <Clock className="h-4 w-4 text-warning flex-shrink-0" />
                <p className="text-sm">
                  <span className="font-semibold">Tu acceso vence en {graceDaysLeft} {graceDaysLeft === 1 ? "día" : "días"}</span>
                  <span className="text-muted"> — elegí un plan para seguir entrenando</span>
                </p>
              </div>
              <Link
                href="/planes"
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-warning text-black hover:opacity-90 transition-opacity flex-shrink-0"
              >
                <Crown className="h-3 w-3" />
                Elegir Plan
              </Link>
            </div>
          </div>
        )}
        {/* Trial banner */}
        {isTrial && !isDirectClient && (
          <div className="bg-emerald-500/10 border-b border-emerald-500/20 px-4 py-3">
            <div className="max-w-4xl flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 min-w-0">
                <Clock className="h-4 w-4 text-emerald-400 flex-shrink-0" />
                <p className="text-sm truncate">
                  <span className="font-semibold">Prueba gratuita</span>
                  <span className="text-muted"> — {trialDaysLeft} {trialDaysLeft === 1 ? "día" : "días"} restantes</span>
                </p>
              </div>
              <Link
                href="/planes"
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-emerald-500 text-black hover:bg-emerald-400 transition-colors flex-shrink-0"
              >
                <Crown className="h-3 w-3" />
                Elegir Plan
              </Link>
            </div>
          </div>
        )}
        <PresenceProvider userId={user?.id || ""} fullName={profile?.full_name || ""}>
          <div className="p-4 sm:p-6 lg:p-8 max-w-4xl">{children}</div>
        </PresenceProvider>
      </main>

      {!enChat && <Suspense><BarraAbajo /></Suspense>}
      <NovedadApp />

      {/* WhatsApp floating button */}
      {!enChat && <WhatsAppButton className="max-md:hidden" />}

      {/* In-app notification toasts */}
      <ChatNotificationToast />
      <AchievementToast />
    </div>
  );
}
