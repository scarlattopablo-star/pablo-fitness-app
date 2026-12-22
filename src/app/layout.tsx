import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import Script from "next/script";
import "./globals.css";
import "./tema.css";
import { Providers } from "./providers";
import { CookieBanner } from "@/components/cookie-banner";

const FB_PIXEL_ID = process.env.NEXT_PUBLIC_FB_PIXEL_ID;

// Letras guardadas en el proyecto: bajarlas de Google al publicar hacia fallar la publicacion
const inter = localFont({ src: "../fonts/inter.woff2", weight: "100 900", variable: "--font-inter" });
const outfit = localFont({ src: "../fonts/outfit.woff2", weight: "100 900", variable: "--font-outfit" });

export const metadata: Metadata = {
  title: "Pablo Scarlatto Entrenamientos | Planes Personalizados",
  description:
    "Planes de entrenamiento y nutrición personalizados online. Transforma tu cuerpo con la guía de un profesional.",
  keywords: [
    "entrenamiento personalizado",
    "nutrición deportiva",
    "planes fitness",
    "entrenador personal",
    "Uruguay",
    "personalized training",
    "fitness plans",
    "online trainer",
  ],
  openGraph: {
    title: "Pablo Scarlatto Entrenamientos",
    description: "Planes de entrenamiento y nutrición personalizados online",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#e8392c",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      suppressHydrationWarning
      className={`${inter.variable} ${outfit.variable} h-full antialiased`}
    >
      <head>
        <link rel="manifest" href="/manifest.json" />
        <link rel="apple-touch-icon" href="/icons/app-180.png" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="mobile-web-app-capable" content="yes" />
      </head>
      <body suppressHydrationWarning className="min-h-full flex flex-col">
        <Providers>{children}</Providers>
        <CookieBanner />
        {FB_PIXEL_ID && (
          <>
            <Script id="fb-pixel" strategy="afterInteractive">
              {`!function(f,b,e,v,n,t,s)
              {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
              n.callMethod.apply(n,arguments):n.queue.push(arguments)};
              if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
              n.queue=[];t=b.createElement(e);t.async=!0;
              t.src=v;s=b.getElementsByTagName(e)[0];
              s.parentNode.insertBefore(t,s)}(window, document,'script',
              'https://connect.facebook.net/en_US/fbevents.js');
              fbq('init', '${FB_PIXEL_ID}');
              fbq('track', 'PageView');`}
            </Script>
            <noscript>
              <img
                height="1"
                width="1"
                style={{ display: "none" }}
                src={`https://www.facebook.com/tr?id=${FB_PIXEL_ID}&ev=PageView&noscript=1`}
                alt=""
              />
            </noscript>
          </>
        )}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){
  if('serviceWorker' in navigator){
    navigator.serviceWorker.register('/sw.js',{updateViaCache:'none'}).catch(function(){});
  }
  window.__pwaInstallPrompt=null;window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();window.__pwaInstallPrompt=e;});
})();`,
          }}
        />
      </body>
    </html>
  );
}
