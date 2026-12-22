"use client";

import { useEffect, useState } from "react";
import { enPesos } from "@/lib/cotizacion";
import { formatPrice } from "@/lib/plans-data";

// "Hoy son $14.000 pesos uruguayos": lo que MercadoPago va a cobrar por un precio en dolares.
export function TotalEnPesos({ usd, className }: { usd: number; className?: string }) {
  const [venta, setVenta] = useState<number | null>(null);

  useEffect(() => {
    fetch("/api/cotizacion")
      .then((r) => r.json())
      .then((d) => setVenta(d.venta ?? null))
      .catch(() => {});
  }, []);

  return (
    <p className={className} aria-live="polite">
      {venta
        ? `Pagás en pesos con MercadoPago: hoy son ${formatPrice(enPesos(usd, venta), "UYU")} (dólar a ${venta.toLocaleString("es-UY")}).`
        : "Pagás en pesos con MercadoPago, a la cotización del momento."}
    </p>
  );
}
