import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { createPreference } from "@/lib/mercadopago";
import { enPesos, getCotizacionUsd } from "@/lib/cotizacion";
import { DURATION_LABELS, PRECIO_INDIVIDUAL, getPlanBySlug } from "@/lib/plans-data";

// El precio nunca se confia al navegador: solo se aceptan precios de lista.
function getListPrice(planSlug: string, duration: string): number | null {
  // "plan-personalizado" es el plan que se ofrece dentro de la app de alumnos
  const prices = planSlug === "plan-personalizado" ? PRECIO_INDIVIDUAL : getPlanBySlug(planSlug)?.prices;
  return prices?.[duration as keyof typeof prices] || null;
}

// Solo vale el codigo de otro alumno que exista: ni inventado ni el propio.
async function esReferidoValido(code: string, userId: string, email: string): Promise<boolean> {
  const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!);
  const { data, error } = await db.from("profiles").select("id, email").eq("referral_code", code).maybeSingle();
  if (error) throw error;
  return !!data && data.id !== userId && data.email?.toLowerCase() !== email.trim().toLowerCase();
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { planName, planSlug, duration, price, email, name, userId } = body;
    const referralCode = String(body.referralCode || "").trim().toUpperCase();

    if (!planName || !planSlug || !duration || !price || !email) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    const list = getListPrice(planSlug, duration);
    if (!list || list !== Number(price)) {
      return NextResponse.json({ error: "Precio invalido" }, { status: 400 });
    }
    // Se rechaza en vez de cobrar el total: el cliente vio un precio con descuento.
    if (referralCode && !(await esReferidoValido(referralCode, userId || "", String(email)))) {
      return NextResponse.json({ error: "Codigo de referido invalido" }, { status: 400 });
    }
    // MercadoPago Uruguay cobra en pesos: el precio en dolares se convierte a la cotizacion del momento.
    // Sin cotizacion no se cobra (cobrar 150 pesos por US$150 seria peor).
    const cotizacion = await getCotizacionUsd();
    if (!cotizacion) {
      console.error("[create-preference] Sin cotizacion del dolar: no se puede cobrar");
      return NextResponse.json({ error: "Pago online no disponible" }, { status: 503 });
    }

    const durationLabel = DURATION_LABELS[duration] || duration;
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || request.nextUrl.origin;

    // 15% de descuento por referido (codigo ya validado)
    let finalPrice = list;
    if (referralCode) {
      finalPrice = Math.round(finalPrice * 0.85);
    }
    const priceUyu = enPesos(finalPrice, cotizacion);

    const preference = await createPreference({
      items: [
        {
          title: `Plan ${planName} - ${durationLabel}${referralCode ? " (15% OFF referido)" : ""}`,
          description: `Plan de entrenamiento y nutrición personalizado - Pablo Scarlatto Entrenamientos`,
          quantity: 1,
          unit_price: priceUyu,
          currency_id: "UYU",
        },
      ],
      payer: { email, name },
      backUrls: {
        success: `${appUrl}/compra-exitosa?plan=${planSlug}&duration=${duration}`,
        failure: `${appUrl}/planes/${planSlug}?error=payment_failed`,
        pending: `${appUrl}/planes/${planSlug}?status=pending`,
      },
      // Include referral code in external reference for webhook processing
      externalReference: `${planSlug}|${duration}|${userId || ""}|${Date.now()}${referralCode ? `|ref:${referralCode}` : ""}`,
      notificationUrl: `${appUrl}/api/mercadopago/webhook`,
    });

    return NextResponse.json({
      id: preference.id,
      init_point: preference.init_point,
      sandbox_init_point: preference.sandbox_init_point,
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to create payment preference" },
      { status: 500 }
    );
  }
}
