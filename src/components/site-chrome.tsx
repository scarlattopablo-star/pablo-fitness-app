import Link from "next/link";
import s from "./site-chrome.module.css";

// Menu y pie de las paginas publicas. La portada tiene los suyos sobre la foto.
export const waLink = (texto: string) => "https://wa.me/59897336318?text=" + encodeURIComponent(texto);

export function SiteHeader() {
  return (
    <header className={s.header}>
      <Link href="/" className={s.logo}>
        <img src="/images/landing/logo-negro.webp" alt="Pablo Scarlatto, ir al inicio" width={720} height={295} />
      </Link>
      <nav aria-label="Principal">
        <Link href="/planes">Planes</Link>
        <Link href="/login">Ingresar</Link>
      </nav>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className={s.footer}>
      <span>© 2026 Pablo Scarlatto Entrenamientos</span>
      <Link href="/planes">Planes</Link>
      <Link href="/login">Ingresar</Link>
      <Link href="/terminos">Términos</Link>
      <Link href="/privacidad">Privacidad</Link>
      <a href="https://instagram.com/pabloscarlattoentrenamientos" target="_blank" rel="noopener noreferrer">Instagram</a>
    </footer>
  );
}
