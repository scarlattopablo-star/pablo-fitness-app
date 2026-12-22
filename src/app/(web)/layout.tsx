import type { Viewport } from "next";
import { fuentesWeb } from "@/lib/fuentes-web";

export const viewport: Viewport = { themeColor: "#e8392c" };

// Paginas publicas: comparten el estilo rojo de la portada (ver src/app/tema.css)
export default function WebLayout({ children }: { children: React.ReactNode }) {
  return <div className={`tema ${fuentesWeb}`}>{children}</div>;
}
