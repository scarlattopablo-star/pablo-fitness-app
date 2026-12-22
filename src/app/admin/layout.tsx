"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard, Users, ClipboardList,
  CreditCard, BookOpen, LogOut, Menu, X, Gift, Download, Smartphone, Share, Trash2,
  MessageCircle, Wand2, Apple, UserCog,
} from "lucide-react";
import { useState, useEffect } from "react";
import { useAuth } from "@/lib/auth-context";
import { useRouter } from "next/navigation";
import { fuentesWeb } from "@/lib/fuentes-web";
import "../dashboard/app.css";
import "./admin.css";
import { syncPushSubscription, requestPushPermission, isPushSupported } from "@/lib/push-notifications";

const NAV_ITEMS = [
  { href: "/admin", icon: LayoutDashboard, label: "Dashboard" },
  { href: "/admin/clientes", icon: Users, label: "Clientes" },
  { href: "/admin/equipo", icon: UserCog, label: "Equipo" },
  { href: "/admin/planes", icon: ClipboardList, label: "Planes" },
  { href: "/admin/ejercicios", icon: BookOpen, label: "Ejercicios" },
  { href: "/admin/alimentos", icon: Apple, label: "Alimentos" },
  { href: "/admin/pagos", icon: CreditCard, label: "Pagos" },
  { href: "/admin/chat", icon: MessageCircle, label: "Chat" },
  { href: "/admin/acceso-gratis", icon: Gift, label: "Acceso Gratis" },
  { href: "/admin/contenido", icon: Wand2, label: "Contenido" },
  { href: "/admin/papelera", icon: Trash2, label: "Papelera" },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<Event | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [verified, setVerified] = useState<boolean | null>(null);
  const { signOut, user, profile, loading: authLoading } = useAuth();

  // Check 2FA verification AND is_admin
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (authLoading) return;

    // Sin sesion: mandar a iniciar sesion (antes mostraba el panel con todo en cero)
    if (!user) {
      router.push("/login");
      return;
    }

    // If user is not admin, redirect away
    if (profile && !profile.is_admin) {
      router.push("/dashboard");
      return;
    }

    const lastVerified = localStorage.getItem("admin-2fa-verified");
    const isVerified = lastVerified && (Date.now() - Number(lastVerified)) < 24 * 60 * 60 * 1000;
    if (!isVerified && pathname !== "/admin/verify") {
      router.push("/admin/verify");
    } else {
      setVerified(true);
    }
  }, [pathname, router, user, profile, authLoading]);

  // Register push notifications for admin so messages arrive as notifications
  useEffect(() => {
    if (typeof window === "undefined" || pathname === "/admin/verify") return;
    if (!isPushSupported()) return;
    if (Notification.permission === "granted") {
      syncPushSubscription();
    } else if (Notification.permission === "default") {
      requestPushPermission().then((granted) => {
        if (granted) syncPushSubscription();
      });
    }
  }, [pathname]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    setIsIOS(/iPad|iPhone|iPod/.test(navigator.userAgent));
    const standalone = window.matchMedia("(display-mode: standalone)").matches;
    if (standalone) setIsInstalled(true);
    const handler = (e: Event) => { e.preventDefault(); setDeferredPrompt(e); };
    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  const handleInstallApp = async () => {
    if (deferredPrompt) {
      (deferredPrompt as unknown as { prompt: () => Promise<void> }).prompt();
      const { outcome } = await (deferredPrompt as unknown as { userChoice: Promise<{ outcome: string }> }).userChoice;
      if (outcome === "accepted") setIsInstalled(true);
      setDeferredPrompt(null);
    } else if (isIOS) {
      setShowIOSGuide(!showIOSGuide);
    }
  };

  // Show nothing while checking 2FA or redirecting to verify page
  if (pathname !== "/admin/verify" && !verified) {
    return null;
  }

  // If on verify page, render children directly without the admin layout
  if (pathname === "/admin/verify") {
    return <div className={`tema app admin ${fuentesWeb}`}>{children}</div>;
  }

  return (
    <div className={`tema app admin min-h-screen flex ${fuentesWeb}`}>
      {/* SIDEBAR */}
      <aside className="app-lateral hidden md:flex w-64 flex-col fixed h-screen overflow-y-auto">
        <div className="p-6 border-b border-card-border">
          <Link href="/admin" className="block">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/landing/logo-negro.webp" alt="Pablo Scarlatto" className="w-44 h-auto" />
            <p className="text-xs text-muted mt-2">Panel de administración</p>
          </Link>
        </div>
        <nav className="flex-1 p-4 space-y-1">
          {NAV_ITEMS.map((item) => {
            const isActive = pathname === item.href || (item.href !== "/admin" && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm transition-all ${
                  isActive
                    ? ""
                    : "text-muted hover:text-white hover:bg-white/5"
                }`}
              >
                <item.icon className="h-5 w-5" />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="p-4 border-t border-card-border space-y-1">
          <button
            onClick={handleInstallApp}
            className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm w-full gradient-primary text-black font-semibold transition-all hover:opacity-90"
          >
            <Download className="h-5 w-5" />
            Descargar App
          </button>
          {showIOSGuide && (
            <div className="p-3 bg-primary/5 border border-primary/20 rounded-xl text-xs space-y-2">
              <p className="font-bold text-primary text-sm">Instalar en iPhone/iPad</p>
              <div className="space-y-1.5 text-muted">
                <p>1. Toca el icono <strong className="text-white">Compartir</strong> <span className="text-primary text-lg">⬆</span> en la barra de Safari (abajo)</p>
                <p>2. Desplaza y toca <strong className="text-white">&quot;Agregar a pantalla de inicio&quot;</strong></p>
                <p>3. Toca <strong className="text-white">&quot;Agregar&quot;</strong> arriba a la derecha</p>
              </div>
              <p className="text-primary text-[10px]">La app aparecera en tu pantalla de inicio como cualquier otra app.</p>
            </div>
          )}
          <Link
            href="/"
            className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm text-muted hover:text-white hover:bg-white/5 transition-all"
          >
            <LogOut className="h-5 w-5" />
            Ir al Sitio
          </Link>
          <button
            onClick={() => { signOut().finally(() => { window.location.href = "/login"; }); }}
            className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm text-muted hover:text-danger hover:bg-danger/5 w-full transition-all"
          >
            <LogOut className="h-5 w-5" />
            Cerrar Sesión
          </button>
        </div>
      </aside>

      {/* MOBILE NAV */}
      <div className="app-barra md:hidden fixed top-0 w-full z-50">
        <div className="px-4 h-14 flex items-center justify-between">
          <Link href="/admin" className="flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/landing/logo-negro.webp" alt="Pablo Scarlatto" className="logo" />
            <span className="font-bold text-sm">Admin</span>
          </Link>
          <button onClick={() => setMenuOpen(!menuOpen)} aria-label={menuOpen ? "Cerrar menú" : "Abrir menú"}>
            {menuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
        {menuOpen && (
          <nav className="app-menu p-4 space-y-1">
            {NAV_ITEMS.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm ${
                    isActive ? "bg-primary/10 text-primary font-semibold" : "text-muted"
                  }`}
                >
                  <item.icon className="h-5 w-5" />
                  {item.label}
                </Link>
              );
            })}
            <div className="border-t border-card-border mt-2 pt-2">
              <Link
                href="/"
                onClick={() => setMenuOpen(false)}
                className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm text-muted"
              >
                <LogOut className="h-5 w-5" />
                Ir al Sitio
              </Link>
              <button
                onClick={() => { signOut().finally(() => { window.location.href = "/login"; }); }}
                className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm text-muted hover:text-danger w-full"
              >
                <LogOut className="h-5 w-5" />
                Cerrar Sesión
              </button>
            </div>
          </nav>
        )}
      </div>

      <main className="flex-1 min-w-0 md:ml-64 pt-14 md:pt-0">
        <div className="p-4 sm:p-6 lg:p-8">{children}</div>
      </main>
    </div>
  );
}
