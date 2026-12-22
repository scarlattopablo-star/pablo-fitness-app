// Cotizacion del dolar en Uruguay (pesos por dolar, venta), pedida en el momento.
// Devuelve null si no se consigue o si el dato es raro o viejo: en ese caso NO hay que cobrar.
export async function getCotizacionUsd(): Promise<number | null> {
  try {
    const res = await fetch("https://uy.dolarapi.com/v1/cotizaciones/usd", {
      cache: "no-store",
      signal: AbortSignal.timeout(6000),
    });
    if (!res.ok) return null;
    const { venta, fechaActualizacion } = await res.json();
    const dias = (Date.now() - new Date(fechaActualizacion).getTime()) / 86_400_000;
    // Hasta 5 dias por fines de semana largos, cuando no hay cotizacion nueva
    const valida = typeof venta === "number" && venta >= 30 && venta <= 60 && dias <= 5;
    return valida ? venta : null;
  } catch {
    return null;
  }
}

export const enPesos = (usd: number, cotizacion: number) => Math.round(usd * cotizacion);
