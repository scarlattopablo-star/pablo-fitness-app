import localFont from "next/font/local";

// Tipografias del diseño rojo (web, app y panel). Van en el proyecto para no depender de Google al publicar.
const alfa = localFont({ src: "../fonts/alfa-slab-one.woff2", weight: "400", variable: "--font-alfa", adjustFontFallback: "Times New Roman" });
const zilla = localFont({
  src: [
    { path: "../fonts/zilla-slab-400.woff2", weight: "400" },
    { path: "../fonts/zilla-slab-600.woff2", weight: "600" },
  ],
  variable: "--font-zilla",
  adjustFontFallback: "Times New Roman",
});

export const fuentesWeb = `${alfa.variable} ${zilla.variable}`;
