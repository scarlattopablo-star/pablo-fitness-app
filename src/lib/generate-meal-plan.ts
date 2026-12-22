// Generador de plan nutricional personalizado
// Fuentes nutricionales:
// - USDA FoodData Central (valores nutricionales)
// - Academy of Nutrition and Dietetics (AND): Position Papers on Vegetarian/Vegan Diets (2016, updated 2021)
// - ADA (American Diabetes Association): Standards of Medical Care in Diabetes (2024)
// - Celiac Disease Foundation: Gluten-Free Diet Guidelines
// - NIH/NIDDK: Lactose Intolerance Management
// - ACSM: Nutrition and Athletic Performance Joint Position Statement (2016)
//
// Sustituciones basadas en equivalencia macro por grupo alimentario:
// - Vegetariano: reemplazar carnes por tofu, legumbres, huevos, lácteos (AND Position Paper)
// - Vegano: reemplazar todo animal por tofu, legumbres, semillas, leche vegetal (AND Position Paper)
// - Sin gluten: reemplazar avena/pan/pasta por arroz, quinoa, boniato (Celiac Disease Foundation)
// - Sin lactosa: reemplazar lácteos por alternativas vegetales o sin lactosa (NIH/NIDDK)
// - Sin frutos secos: reemplazar frutos secos por semillas (no tree nuts) (FARE Guidelines)
// - Diabetes: priorizar carbohidratos complejos, bajo IG, más fibra (ADA Standards of Care)

import { FOOD_DATABASE, calculateFoodMacros, getMaxGramsFor, formatFoodQuantity, type FoodItem, getMinGramsFor, gramStep, filterFoodsByRestrictions } from "./food-database";

export interface MealFood {
  name: string;
  grams: number;
  unit: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  /** Lo que indico el plan antes de que el alumno lo cambiara */
  base?: { id: string; grams: number };
}

export interface MealPlanMeal {
  name: string;
  time?: string;
  foods: string[];
  foodDetails: MealFood[];
  approxCalories: number;
  approxProtein: number;
  approxCarbs: number;
  approxFats: number;
}

function getFood(id: string): FoodItem {
  return FOOD_DATABASE.find(f => f.id === id)!;
}

function roundTo(n: number, step: number): number {
  return Math.round(Math.round(n / step) * step);
}

function round5(n: number): number {
  return Math.round(n / 5) * 5;
}

function buildFood(foodId: string, grams: number): MealFood {
  const food = getFood(foodId);
  const minGrams = getMinGramsFor(food);
  const maxGrams = getMaxGramsFor(food);
  // Cap a la porcion maxima realista — evita disparates como 190g de avena en una comida.
  // Si el target requiere mas, el algoritmo de la comida llena con un alimento secundario
  // (banana, otro carb, otra fuente de proteina, etc.) usando remaining().
  const g = Math.max(minGrams, Math.min(maxGrams, roundTo(grams, Math.max(5, gramStep(food)))));
  const macros = calculateFoodMacros(food, g);
  return { name: food.name, grams: g, unit: food.unit, ...macros };
}

function buildFoodByUnit(foodId: string, units: number, gramsPerUnit: number): MealFood {
  const food = getFood(foodId);
  const totalGrams = Math.max(1, units) * gramsPerUnit;
  const macros = calculateFoodMacros(food, totalGrams);
  return { name: `${Math.max(1, units)} ${food.name}`, grams: totalGrams, unit: food.unit, ...macros };
}

function gramsFor(food: FoodItem, target: number, macro: "protein" | "carbs" | "fat"): number {
  const per100 = food[macro];
  if (per100 <= 0 || target <= 0) return 0;
  return round5((target / per100) * 100);
}

function sumMacros(foods: MealFood[]) {
  return {
    calories: foods.reduce((s, f) => s + f.calories, 0),
    protein: Math.round(foods.reduce((s, f) => s + f.protein, 0)),
    carbs: Math.round(foods.reduce((s, f) => s + f.carbs, 0)),
    fat: Math.round(foods.reduce((s, f) => s + f.fat, 0)),
  };
}

function mealFromFoods(name: string, foodDetails: MealFood[]): MealPlanMeal {
  const totals = sumMacros(foodDetails);
  return {
    name,
    foods: foodDetails.map(f => formatFoodQuantity(f.name, f.grams, f.unit)),
    foodDetails,
    approxCalories: totals.calories,
    approxProtein: Math.round(totals.protein),
    approxCarbs: Math.round(totals.carbs),
    approxFats: Math.round(totals.fat),
  };
}

function remaining(target: { p: number; c: number; f: number }, placed: MealFood[]) {
  const totals = sumMacros(placed);
  return {
    p: Math.max(0, target.p - totals.protein),
    c: Math.max(0, target.c - totals.carbs),
    f: Math.max(0, target.f - totals.fat),
  };
}

// ============================================================
// Restriction-aware food selection
// Based on AND Position Papers, ADA Standards, Celiac Foundation, NIH/NIDDK
// ============================================================

interface RestrictionFlags {
  vegetarian: boolean;
  vegan: boolean;
  glutenFree: boolean;
  lactoseFree: boolean;
  nutFree: boolean;
  diabetes: boolean;
  eggFree: boolean;
  soyFree: boolean;
}

function parseRestrictions(restrictions: string[]): RestrictionFlags {
  const r = restrictions.map(s => s.toLowerCase());
  return {
    vegetarian: r.some(s => s.includes("vegetariano")),
    vegan: r.some(s => s.includes("vegano")),
    glutenFree: r.some(s => s.includes("gluten") || s.includes("celiaco") || s.includes("celíaco")),
    lactoseFree: r.some(s => s.includes("lactosa")),
    nutFree: r.some(s => s.includes("frutos secos")),
    diabetes: r.some(s => s.includes("diabetes")),
    eggFree: r.some(s => s.includes("huevo")),
    soyFree: r.some(s => s.includes("soja")),
  };
}

// Protein sources by restriction
// AND Position Paper: legumes + tofu provide complete amino acid profiles when combined
function getProteinMain(flags: RestrictionFlags): string {
  if (flags.vegan) return flags.soyFree ? "lentejas" : "tofu";
  if (flags.vegetarian) return !flags.eggFree ? "huevo-entero" : flags.soyFree ? "lentejas" : "tofu";
  return "pollo-pechuga";                      // Default: chicken breast
}

function getProteinAlt(flags: RestrictionFlags): string {
  if (flags.vegan) return "lentejas";          // Lentejas: 9g protein/100g + iron
  if (flags.vegetarian) return flags.soyFree ? "garbanzos" : "tofu";
  return "merluza";
}

// Carb sources - diabetes uses low-GI (ADA: prefer whole grains, IG < 55)
function getCarbMain(flags: RestrictionFlags): string {
  if (flags.glutenFree && flags.diabetes) return "quinoa";     // GF + low GI
  if (flags.glutenFree) return "arroz-integral";                // GF
  if (flags.diabetes) return "quinoa";                          // Low GI (53)
  return "arroz-integral";
}

function getCarbAlt(flags: RestrictionFlags): string {
  if (flags.glutenFree) return "boniato";  // GF carb source
  if (flags.diabetes) return "lentejas";   // Very low GI (32), high fiber
  return "boniato";
}

// Breakfast carb - avena contiene gluten por contaminación cruzada (Celiac Foundation)
function getBreakfastCarb(flags: RestrictionFlags): string {
  if (flags.glutenFree) return "galleta-arroz"; // GF safe
  if (flags.diabetes) return "avena";            // Oats: low GI, high fiber (ADA approved)
  return "avena";
}

// Dairy alternatives (NIH/NIDDK: lactose-free or plant-based fortified alternatives)
function getDairy(flags: RestrictionFlags): string {
  if (flags.vegan || flags.lactoseFree) return flags.soyFree ? "garbanzos" : "tofu"; // Calcium-set tofu (AND)
  return "yogurt-descremado";
}

function getCottage(flags: RestrictionFlags): string {
  if (flags.vegan || flags.lactoseFree) return flags.soyFree ? "garbanzos" : "tofu";
  return "queso-cottage";
}

// Fat sources (FARE: tree nut allergy → use seeds instead)
function getFatSource(flags: RestrictionFlags): string {
  if (flags.nutFree) return "semillas-girasol";  // No tree nuts
  return "almendras";
}

function getButterFat(flags: RestrictionFlags): string {
  if (flags.nutFree) return "semillas-chia";  // Seed-based fat
  return "mani";                                // Peanut butter (legume, not tree nut - FARE)
}

// Whey protein (dairy-derived)
function getProteinShake(flags: RestrictionFlags): string {
  if (flags.vegan || flags.lactoseFree) return flags.soyFree ? "garbanzos" : "tofu"; // Plant protein
  return "whey-protein";
}

// Frutas para desayuno — variedad diaria para evitar monotonia
// Diabetes: solo bajo IG (ADA: berries, manzana, pera, ciruela)
function getBreakfastFruit(flags: RestrictionFlags, dayVariant: number): string {
  if (flags.diabetes) {
    const options = ["arandanos", "frutilla", "manzana", "frambuesa", "pera", "ciruela", "arandanos"];
    return options[dayVariant % options.length];
  }
  const options = ["banana", "frutilla", "kiwi", "arandanos", "mango", "anana", "naranja", "melon", "frambuesa"];
  return options[dayVariant % options.length];
}

// Frutas para snacks — mas livianas que banana
function getSnackFruit(flags: RestrictionFlags, dayVariant: number): string {
  if (flags.diabetes) {
    const options = ["manzana", "pera", "arandanos", "frambuesa", "frutilla", "ciruela", "durazno"];
    return options[dayVariant % options.length];
  }
  const options = ["manzana", "pera", "naranja", "durazno", "ciruela", "mandarina", "kiwi", "uvas", "sandia"];
  return options[(dayVariant + 2) % options.length]; // offset para no repetir la fruta del desayuno
}

export function generateMealPlan(
  targetCalories: number,
  protein: number,
  carbs: number,
  fats: number,
  wakeHour: number = 7,
  sleepHour: number = 23,
  dietaryRestrictions: string[] = [],
  objective: string = "",
  nutritionalGoal: string = "",
  dayVariant: number = 0
): { meals: MealPlanMeal[]; importantNotes: string[] } {
  const flags = parseRestrictions(dietaryRestrictions);
  const awakeHours = (sleepHour > wakeHour ? sleepHour : sleepHour + 24) - wakeHour;
  const numMeals = Math.min(6, Math.max(4, Math.floor(awakeHours / 3) + 1));

  // Meal times
  const mealTimes: string[] = [];
  for (let i = 0; i < numMeals; i++) {
    if (i === numMeals - 1) {
      const lastHour = sleepHour - 2;
      mealTimes.push(`${lastHour < 10 ? "0" : ""}${lastHour}:00`);
    } else {
      const h = (wakeHour + i * 3) % 24;
      mealTimes.push(`${h < 10 ? "0" : ""}${h}:00`);
    }
  }

  const distTemplates: Record<number, number[]> = {
    4: [0.25, 0.00, 0.30, 0.15, 0.30, 0.00],
    5: [0.22, 0.12, 0.26, 0.12, 0.28, 0.00],
    6: [0.20, 0.10, 0.25, 0.10, 0.25, 0.10],
  };
  const dist = distTemplates[numMeals] || distTemplates[6];

  const targets = dist.map(d => ({
    p: Math.round(protein * d),
    c: Math.round(carbs * d),
    f: Math.round(fats * d),
  }));

  // === MEAL 1: DESAYUNO ===
  const t0 = targets[0];
  const allowedIds = new Set(filterFoodsByRestrictions(FOOD_DATABASE, dietaryRestrictions).map(f => f.id));
  const breakfastProteinId = ["huevo-entero", "tofu", "queso-cottage", "jamon-pavo", "porotos-negros"]
    .find(id => allowedIds.has(id))!;
  const desayunoFoods: MealFood[] = [];

  if (breakfastProteinId === "huevo-entero") {
    const numEggs = Math.max(1, Math.min(3, Math.round(t0.p / 6.5)));
    desayunoFoods.push(buildFoodByUnit("huevo-entero", numEggs, 50));
  } else {
    // Vegan: tofu scramble (AND Position Paper: tofu breakfast)
    desayunoFoods.push(buildFood(breakfastProteinId, gramsFor(getFood(breakfastProteinId), t0.p, "protein")));
  }

  const breakfastCarbId = getBreakfastCarb(flags);
  const r0 = remaining(t0, desayunoFoods);
  if (breakfastCarbId === "galleta-arroz") {
    const numCakes = Math.max(2, Math.min(5, Math.round(r0.c / 7.4)));
    desayunoFoods.push(buildFoodByUnit("galleta-arroz", numCakes, 9));
  } else {
    desayunoFoods.push(buildFood(breakfastCarbId, gramsFor(getFood(breakfastCarbId), r0.c, "carbs")));
  }

  // Siempre agregar fruta en el desayuno — varia segun dayVariant para evitar
  // la banana todos los dias. Minimo 50g (MIN_GRAMS[fruit]). Si no quedan carbos,
  // se agrega la porcion minima igual (fibra, vitaminas, variedad).
  const breakfastFruitId = getBreakfastFruit(flags, dayVariant);
  const r0b = remaining(t0, desayunoFoods);
  const bfFruitGrams = r0b.c > 5
    ? gramsFor(getFood(breakfastFruitId), r0b.c, "carbs")
    : 0; // no forzar fruta si el desayuno ya cubre todos los carbos (e.g. plan alto en grasas)
  if (bfFruitGrams > 0 || r0b.c > 3) {
    desayunoFoods.push(buildFood(breakfastFruitId, Math.max(bfFruitGrams, 50)));
  }

  const r0c = remaining(t0, desayunoFoods);
  if (r0c.f > 5) {
    const fatId = getButterFat(flags);
    desayunoFoods.push(buildFood(fatId, round5(r0c.f / (getFood(fatId).fat / 100))));
  }

  // === MEAL 2: COMIDA 2 - Snack ===
  const t1 = targets[1];
  const dairyId = getDairy(flags);
  const snack1Foods: MealFood[] = [buildFood(dairyId, getFood(dairyId).category === "dairy" ? 200 : gramsFor(getFood(dairyId), t1.p, "protein"))];
  const r1 = remaining(t1, snack1Foods);
  if (r1.c > 5) {
    const carbId = flags.glutenFree ? "galleta-arroz" : "avena";
    if (carbId === "galleta-arroz") {
      const n = Math.max(1, Math.min(3, Math.round(r1.c / 7.4)));
      snack1Foods.push(buildFoodByUnit("galleta-arroz", n, 9));
    } else {
      snack1Foods.push(buildFood(carbId, gramsFor(getFood(carbId), r1.c, "carbs")));
    }
  }
  const r1b = remaining(t1, snack1Foods);
  if (r1b.f > 3) {
    const fatId = getFatSource(flags);
    snack1Foods.push(buildFood(fatId, gramsFor(getFood(fatId), r1b.f, "fat")));
  }

  // === MEAL 3: ALMUERZO ===
  const t2 = targets[2];
  const m3Veg = buildFood("brocoli", 150);
  const r2 = remaining(t2, [m3Veg]);
  const mainProteinId = getProteinMain(flags);
  const m3Protein = buildFood(mainProteinId, gramsFor(getFood(mainProteinId), r2.p, "protein"));
  const r2b = remaining(t2, [m3Veg, m3Protein]);
  const mainCarbId = getCarbMain(flags);
  const m3Carb = buildFood(mainCarbId, gramsFor(getFood(mainCarbId), r2b.c, "carbs"));
  const almuerzoFoods: MealFood[] = [m3Protein, m3Carb, m3Veg];

  // Solo agregar carb secundario si falta una cantidad significativa (>30g) y la comida
  // no tiene demasiados alimentos ya. Evita comidas con 5+ items.
  const r2carbCheck = remaining(t2, almuerzoFoods);
  if (r2carbCheck.c > 30 && almuerzoFoods.length < 4) {
    const secondaryCarbId = mainCarbId === "boniato" ? "papa"
      : flags.glutenFree ? "boniato"
      : flags.diabetes ? "lentejas"
      : "boniato";
    almuerzoFoods.push(buildFood(secondaryCarbId, gramsFor(getFood(secondaryCarbId), r2carbCheck.c, "carbs")));
  }

  // Vegan: legumes for complementary amino acids, solo si la comida es simple (<=3 items)
  // y falta proteina significativa (AND Position Paper: tofu + legumes = complete profile)
  if (flags.vegan && mainProteinId === "tofu" && almuerzoFoods.length <= 3) {
    const r2extra = remaining(t2, almuerzoFoods);
    if (r2extra.p > 10) {
      almuerzoFoods.push(buildFood("garbanzos", gramsFor(getFood("garbanzos"), r2extra.p, "protein")));
    }
  }

  const r2c = remaining(t2, almuerzoFoods);
  if (r2c.f > 5 && almuerzoFoods.length < 5) {
    const oilGrams = Math.min(14, round5(r2c.f / 1.0 * 100 / 100));
    almuerzoFoods.push(buildFood("aceite-oliva", oilGrams));
  }

  // === MEAL 4: MERIENDA ===
  const t3 = targets[3];
  const shakeId = getProteinShake(flags);
  const m4Protein = buildFood(shakeId, gramsFor(getFood(shakeId), t3.p, "protein"));
  const snack2Foods: MealFood[] = [m4Protein];
  const r3 = remaining(t3, snack2Foods);
  if (r3.c > 5) {
    if (flags.glutenFree) {
      const n = Math.max(1, Math.min(4, Math.round(r3.c / 7.4)));
      snack2Foods.push(buildFoodByUnit("galleta-arroz", n, 9));
    } else {
      const numCakes = Math.max(1, Math.min(4, Math.round(r3.c / 7.4)));
      snack2Foods.push(buildFoodByUnit("galleta-arroz", numCakes, 9));
    }
  }
  // Fruta en merienda si quedan carbos disponibles — variada por dia
  const r3b = remaining(t3, snack2Foods);
  if (r3b.c > 8) {
    const snackFruitId = getSnackFruit(flags, dayVariant);
    snack2Foods.push(buildFood(snackFruitId, gramsFor(getFood(snackFruitId), r3b.c, "carbs")));
  }

  // === MEAL 5: CENA ===
  const t4 = targets[4];
  const m5Veg = buildFood("espinaca", 100);
  const r4 = remaining(t4, [m5Veg]);
  const altProteinId = getProteinAlt(flags);
  const m5Protein = buildFood(altProteinId, gramsFor(getFood(altProteinId), r4.p, "protein"));
  const r4b = remaining(t4, [m5Veg, m5Protein]);
  const altCarbId = getCarbAlt(flags);
  const m5Carb = buildFood(altCarbId, gramsFor(getFood(altCarbId), r4b.c, "carbs"));
  const cenaFoods: MealFood[] = [m5Protein, m5Carb, m5Veg];

  // Carbo secundario solo si el deficit es significativo (>30g) y la comida es simple
  const r4carbCheck = remaining(t4, cenaFoods);
  if (r4carbCheck.c > 30 && cenaFoods.length < 4) {
    const secondaryCarbId = altCarbId === "boniato" ? "papa"
      : altCarbId === "lentejas" ? "quinoa"
      : flags.glutenFree ? "quinoa"
      : "boniato";
    cenaFoods.push(buildFood(secondaryCarbId, gramsFor(getFood(secondaryCarbId), r4carbCheck.c, "carbs")));
  }

  // Vegan complementary protein solo si la comida es simple (<=3 items) y falta proteina
  if (flags.vegan && altProteinId === "lentejas" && cenaFoods.length <= 3) {
    const r4extra = remaining(t4, cenaFoods);
    if (r4extra.p > 10) {
      const extraId = flags.soyFree ? "garbanzos" : "tofu";
      cenaFoods.push(buildFood(extraId, gramsFor(getFood(extraId), r4extra.p, "protein")));
    }
  }

  const r4c = remaining(t4, cenaFoods);
  if (r4c.f > 3 && cenaFoods.length < 5) {
    const oilGrams = Math.min(14, round5(r4c.f / 1.0 * 100 / 100));
    cenaFoods.push(buildFood("aceite-oliva", oilGrams));
  }

  // === MEAL 6: COLACION NOCTURNA ===
  const t5 = targets[5];
  const cottageId = getCottage(flags);
  const m6Protein = buildFood(cottageId, gramsFor(getFood(cottageId), t5.p, "protein"));
  const snack3Foods: MealFood[] = [m6Protein];
  const r5 = remaining(t5, snack3Foods);
  if (r5.c > 5) {
    const numCakes = Math.max(1, Math.min(3, Math.round(r5.c / 7.4)));
    snack3Foods.push(buildFoodByUnit("galleta-arroz", numCakes, 9));
  }

  // Build all meal options
  const allMealOptions = [
    { name: "DESAYUNO", foods: desayunoFoods },
    { name: "COMIDA 2", foods: snack1Foods },
    { name: "ALMUERZO", foods: almuerzoFoods },
    { name: "MERIENDA", foods: snack2Foods },
    { name: "CENA", foods: cenaFoods },
    { name: "COLACION NOCTURNA", foods: snack3Foods },
  ];

  const picksByCount: Record<number, number[]> = {
    4: [0, 2, 3, 4],
    5: [0, 1, 2, 3, 4],
    6: [0, 1, 2, 3, 5, 4],
  };
  const picks = picksByCount[numMeals] || picksByCount[6];

  const selectedMeals: MealPlanMeal[] = picks.map((idx, i) => {
    const m = mealFromFoods(allMealOptions[idx].name, allMealOptions[idx].foods);
    m.time = mealTimes[i] || "";
    return m;
  });

  // Build restriction-specific notes
  // Determine caloric strategy
  const deficitObjectives = ["quema-grasa", "tonificacion", "recomposicion-corporal", "post-parto", "competicion"];
  const surplusObjectives = ["ganancia-muscular", "fuerza-funcional", "rendimiento-deportivo"];
  const isDeficit = nutritionalGoal === "perder-grasa" || deficitObjectives.includes(objective);
  const isSurplus = nutritionalGoal === "ganar-musculo" || surplusObjectives.includes(objective);
  const strategyLabel = isDeficit
    ? "DEFICIT CALORICO — Estas comiendo por debajo de tu mantenimiento para perder grasa"
    : isSurplus
    ? "SUPERAVIT CALORICO — Estas comiendo por encima de tu mantenimiento para ganar musculo"
    : "MANTENIMIENTO — Estas comiendo acorde a tu gasto calorico diario";

  const notes = [
    strategyLabel,
    "COMER CADA 3 HORAS",
    `OBJETIVO DIARIO: ${targetCalories} kcal | ${protein}g proteina | ${carbs}g carbos | ${fats}g grasas`,
    "TOMAR 3 LITROS DE AGUA AL DIA",
    "NO AZUCAR, ENDULZAR CON EDULCORANTE",
    "NO ALCOHOL",
  ];

  // Add restriction-specific medical notes
  if (flags.vegan) {
    notes.push("VEGANO: Suplementar vitamina B12 (2.4mcg/dia - AND). Combinar legumbres + cereales para aminoacidos completos.");
  }
  if (flags.vegetarian && !flags.vegan) {
    notes.push("VEGETARIANO: Asegurar variedad de fuentes proteicas (huevos, lacteos, legumbres, tofu).");
  }
  if (flags.glutenFree) {
    notes.push("SIN GLUTEN: Verificar etiquetas de todos los productos. Evitar contaminacion cruzada. La avena comun NO es apta.");
  }
  if (flags.lactoseFree) {
    notes.push("SIN LACTOSA: Asegurar ingesta de calcio (1000mg/dia) via vegetales verdes, tofu, o suplemento.");
  }
  if (flags.nutFree) {
    notes.push("SIN FRUTOS SECOS: Las semillas (girasol, chia, lino) son alternativas seguras. Verificar etiquetas.");
  }
  if (flags.diabetes) {
    notes.push("DIABETES: Priorizar carbohidratos de bajo indice glucemico. Distribuir carbos uniformemente. Monitorear glucemia (ADA).");
  }

  return {
    meals: selectedMeals,
    importantNotes: notes,
  };
}

// ============================================================
// KITESURF — Dual nutrition: gym day vs kitesurf day
// Kitesurf day: +15% carbs, -10% fats, +200 kcal for water sport energy demand
// ============================================================
export function generateKitesurfMealPlans(
  targetCalories: number,
  protein: number,
  carbs: number,
  fats: number,
  wakeHour: number = 7,
  sleepHour: number = 23,
  dietaryRestrictions: string[] = [],
  nutritionalGoal: string = "",
  dayVariant: number = 0
): { gymDay: { meals: MealPlanMeal[]; importantNotes: string[] }; kitesurfDay: { meals: MealPlanMeal[]; importantNotes: string[] } } {
  // Gym day: standard macros
  const gymDay = generateMealPlan(targetCalories, protein, carbs, fats, wakeHour, sleepHour, dietaryRestrictions, "kitesurf", nutritionalGoal, dayVariant);

  // Kitesurf day: higher carbs for energy, slightly less fat, more total calories
  const kiteCals = targetCalories + 200;
  const kiteCarbs = Math.round(carbs * 1.15);
  const kiteFats = Math.round(fats * 0.90);
  const kiteDay = generateMealPlan(kiteCals, protein, kiteCarbs, kiteFats, wakeHour, sleepHour, dietaryRestrictions, "kitesurf", nutritionalGoal, dayVariant);

  // Add kitesurf-specific hydration and electrolyte notes
  kiteDay.importantNotes = [
    "DIA DE KITESURF: +200 kcal y +15% carbohidratos para sostener la actividad en el agua.",
    "HIDRATACION PRE-SESION: 500ml de agua con electrolitos (sodio, potasio, magnesio) 1 hora antes de navegar.",
    "DURANTE LA SESION: Llevar botella con electrolitos. Beber cada 20-30 minutos.",
    "POST-SESION: Dentro de los 30 min, consumir carbohidratos rapidos + proteina (ej: banana + whey).",
    ...kiteDay.importantNotes,
  ];

  gymDay.importantNotes = [
    "DIA DE GYM: Macros estandar para entrenamiento de fuerza.",
    ...gymDay.importantNotes,
  ];

  return { gymDay, kitesurfDay: kiteDay };
}
