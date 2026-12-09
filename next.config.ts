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
