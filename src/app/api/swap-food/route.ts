import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import {
  getFoodById,
  findFoodByName,
  calculateSwap,
  parseFoodText,
  combineRestrictions,
  filterFoodsByRestrictions,
} from "@/lib/food-database";
import { WEEK_DAYS, flattenWeekMealsForShopping } from "@/lib/generate-week-meal-plan";
import { buildNutritionExtras } from "@/lib/persist-nutrition-extras";

export async function POST(request: NextRequest) {
  const authHeader = request.headers.get("authorization");
  if (!authHeader?.startsWith("Bearer ")) {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }

  const token = authHeader.slice(7);
  const { mealIndex, foodIndex, newFoodId, day } = await request.json();

  if (mealIndex == null || foodIndex == null || !newFoodId) {
    return NextResponse.json({ error: "Datos incompletos" }, { status: 400 });
  }

  const adminClient = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { autoRefreshToken: false, persistSession: false } }
  );

  // Get user from token
  const {
    data: { user },
    error: authError,
  } = await adminClient.auth.getUser(token);
  if (authError || !user) {
    return NextResponse.json({ error: "Token invalido" }, { status: 401 });
  }

  const [{ data: plan }, { data: survey, error: surveyError }] = await Promise.all([
    adminClient
      .from("nutrition_plans")
      .select("id, data, original_data")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
    adminClient
      .from("surveys")
      .select("dietary_restrictions, intolerances, country, city, food_budget_monthly, shopping_frequency")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
  ]);

  // Sin poder leer las alergias no se cambia nada
  if (surveyError) {
    return NextResponse.json({ error: "No pudimos revisar tus alergias. Proba de nuevo." }, { status: 503 });
  }

  if (!plan) {
    return NextResponse.json({ error: "Plan no encontrado" }, { status: 404 });
  }

  // original_data guarda el plan tal como lo entrego el entrenador
  const originalData = plan.original_data ?? structuredClone(plan.data);
  const data = plan.data ?? {};

  // El plan puede ser de un dia, semanal o gym/kitesurf: se edita el que ve el alumno
  const isWeekDay = data.weekMenu && WEEK_DAYS.includes(day);
  const isKiteDay = data.gymDay && (day === "gymDay" || day === "kitesurfDay");
  if ((data.weekMenu && !isWeekDay) || (!data.meals && !isWeekDay && !isKiteDay)) {
    return NextResponse.json({ error: "Actualiza la app para cambiar alimentos" }, { status: 400 });
  }
  const meals = isWeekDay ? data.weekMenu[day]?.meals : isKiteDay ? data[day]?.meals : data.meals;
  if (!meals || !meals[mealIndex]) {
    return NextResponse.json({ error: "Comida no encontrada" }, { status: 400 });
  }

  const meal = meals[mealIndex];

  // If plan has no foodDetails, build them from food strings
  if (!meal.foodDetails || meal.foodDetails.length === 0) {
    meal.foodDetails = (meal.foods || []).map(parseFoodText);
  }

  if (!meal.foodDetails[foodIndex]) {
    return NextResponse.json({ error: "Alimento no encontrado" }, { status: 400 });
  }

  const originalFoodDetail = meal.foodDetails[foodIndex];
  const newFood = getFoodById(newFoodId);
  if (!newFood) {
    return NextResponse.json({ error: "Alimento nuevo no existe en la base de datos" }, { status: 400 });
  }

  const allowed = filterFoodsByRestrictions(
    [newFood],
    combineRestrictions(survey?.dietary_restrictions, survey?.intolerances)
  );
  if (allowed.length === 0) {
    return NextResponse.json({ error: "Ese alimento no va con tus alergias o tu dieta" }, { status: 400 });
  }

  // Siempre se compara contra lo que indico el plan, no contra el ultimo cambio:
  // asi varios cambios seguidos no van corriendo las calorias.
  const originalFood = originalFoodDetail.base
    ? getFoodById(originalFoodDetail.base.id)
    : findFoodByName(originalFoodDetail.name);
  if (!originalFood) {
    return NextResponse.json({ error: "No se pudo identificar el alimento original" }, { status: 400 });
  }
  const base = { id: originalFood.id, grams: originalFoodDetail.base?.grams ?? originalFoodDetail.grams };

  const { equivalent, ...swap } = calculateSwap(originalFood, base.grams, newFood);
  if (!equivalent) {
    return NextResponse.json({ error: "Ese alimento no equivale al de tu plan" }, { status: 400 });
  }

  meal.foodDetails[foodIndex] = {
    name: newFood.name,
    unit: newFood.unit,
    ...swap,
    ...(newFood.id !== base.id ? { base } : {}),
  };

  // Update foods display string
  if (meal.foods && meal.foods[foodIndex] !== undefined) {
    meal.foods[foodIndex] = `${swap.grams}g ${newFood.name}`;
  }

  // Recalculate meal totals
  meal.approxCalories = Math.round(
    meal.foodDetails.reduce((sum: number, f: { calories: number }) => sum + f.calories, 0)
  );
  meal.approxProtein = Math.round(
    meal.foodDetails.reduce((sum: number, f: { protein: number }) => sum + f.protein, 0)
  );
  meal.approxCarbs = Math.round(
    meal.foodDetails.reduce((sum: number, f: { carbs: number }) => sum + f.carbs, 0)
  );
  meal.approxFats = Math.round(
    meal.foodDetails.reduce((sum: number, f: { fat: number }) => sum + f.fat, 0)
  );

  // El lunes es tambien el dia base del plan
  if (isWeekDay && day === "lunes") data.meals = meals;

  // La lista de compras y el presupuesto tienen que seguir al cambio
  if (data.shoppingList) {
    try {
      const extras = await buildNutritionExtras(adminClient, {
        meals: data.weekMenu ? flattenWeekMealsForShopping(data.weekMenu) : (data.gymDay?.meals ?? data.meals),
        country: survey?.country,
        city: survey?.city,
        userBudgetMonthly: survey?.food_budget_monthly,
        daysInWeek: data.weekMenu ? 7 : 1,
        shoppingFrequency: survey?.shopping_frequency,
      });
      if (extras.shoppingList) data.shoppingList = extras.shoppingList;
      if (extras.budget) data.budget = extras.budget;
    } catch (e) {
      console.error("[swap-food] no se pudo actualizar la lista de compras:", e);
    }
  }

  const updateFields = { data, original_data: originalData };

  const { error: updateError } = await adminClient
    .from("nutrition_plans")
    .update(updateFields)
    .eq("id", plan.id);

  if (updateError) {
    return NextResponse.json({ error: updateError.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true, meal });
}
