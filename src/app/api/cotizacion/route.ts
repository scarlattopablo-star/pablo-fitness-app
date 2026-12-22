import { NextResponse } from "next/server";
import { getCotizacionUsd } from "@/lib/cotizacion";

export const dynamic = "force-dynamic";

// Cotizacion para mostrar el total en pesos antes de pagar. El monto que se cobra
// lo calcula siempre create-preference, nunca el navegador.
export async function GET() {
  const venta = await getCotizacionUsd();
  return NextResponse.json({ venta }, { status: venta ? 200 : 503 });
}
