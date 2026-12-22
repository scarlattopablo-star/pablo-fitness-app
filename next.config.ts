import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  compress: true,
  productionBrowserSourceMaps: false,
  images: {
    formats: ["image/webp"],
    minimumCacheTTL: 60 * 60 * 24 * 30, // 30 days
  },
  async redirects() {
    return [
      // El reto de 30 dias ya no se vende: los links viejos van a los planes
      { source: "/planes/:reto(reto-transformacion|glutes-360)", destination: "/planes", permanent: false },
      ...["/encuesta", "/registro"].map((source) => ({
        source,
        has: [{ type: "query" as const, key: "plan", value: "reto-transformacion" }],
        destination: "/planes",
        permanent: false,
      })),
      { source: "/reto-briefing", destination: "/dashboard", permanent: false },
      // Emails y notificaciones viejas apuntaban a esta ruta, que nunca existio
      {
        source: "/dashboard/nutricion",
        destination: "/dashboard/plan?v=nutricion",
        permanent: false,
      },
    ];
  },
  experimental: {
    optimizeCss: true,
  },
};

export default nextConfig;
