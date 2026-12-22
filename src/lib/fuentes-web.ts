import { Alfa_Slab_One, Zilla_Slab } from "next/font/google";

// Tipografias de la web publica (portada, planes, ingreso). El panel de alumnos usa Inter y Outfit.
const alfa = Alfa_Slab_One({ variable: "--font-alfa", subsets: ["latin"], weight: "400" });
const zilla = Zilla_Slab({ variable: "--font-zilla", subsets: ["latin"], weight: ["400", "600"] });

export const fuentesWeb = `${alfa.variable} ${zilla.variable}`;
