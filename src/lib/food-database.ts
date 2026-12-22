// Base de datos nutricional basada en USDA FoodData Central (SR Legacy)
// Revision dic-2026: valores contrastados con la API del USDA. Sin equivalente
// directo contrastado: fiambres, quesos dambo/magro, polvos de proteina
// (valores tipicos por medida de 30 g), granola, polenta y carnes vacunas.
// SIEMPRE por 100 g, tambien los polvos de proteina.
// Valores por 100g de alimento
// Fuente: https://fdc.nal.usda.gov/
//
// maxGrams: porcion maxima realista por comida segun estandares de fisicoculturismo
// (porciones tipicas de planes profesionales en sus distintas etapas: volumen, definicion,
// mantenimiento). Calibrado para Uruguay/region rioplatense — alimentos accesibles localmente.

export interface FoodItem {
  id: string;
  name: string;
  category: "protein" | "carb" | "fat" | "vegetable" | "fruit" | "dairy" | "snack";
  calories: number; // kcal per 100g
  protein: number;  // grams per 100g
  carbs: number;    // grams per 100g
  fat: number;      // grams per 100g
  fiber?: number;   // grams per 100g
  unit: string;     // display unit (g, unidad, cucharada, etc.)
  mealTypes: string[]; // which meals this food is good for
  maxGrams?: number;   // porcion maxima realista por comida (gramos)
  minGrams?: number;   // porcion minima, si difiere de la de su categoria
}

export const FOOD_DATABASE: FoodItem[] = [
  // === PROTEINAS (22) ===
  { id: "pollo-pechuga", name: "Pechuga de pollo (cocida)", category: "protein", calories: 165, protein: 31, carbs: 0, fat: 3.6, unit: "g", mealTypes: ["almuerzo", "cena"], maxGrams: 200 },
  { id: "pollo-muslo", name: "Muslo de pollo (cocido)", category: "protein", calories: 179, protein: 24.8, carbs: 0, fat: 8.2, unit: "g", mealTypes: ["almuerzo", "cena"], maxGrams: 200 },
  { id: "carne-magra", name: "Carne vacuna magra (cocida)", category: "protein", calories: 175, protein: 29, carbs: 0, fat: 6, unit: "g", mealTypes: ["almuerzo", "cena"], maxGrams: 200 },
  { id: "carne-molida", name: "Carne molida magra (cocida)", category: "protein", calories: 231, protein: 28, carbs: 0, fat: 12, unit: "g", mealTypes: ["almuerzo", "cena"], maxGrams: 200 },
  { id: "cerdo-lomo", name: "Lomo de cerdo (cocido)", category: "protein", calories: 143, protein: 26.2, carbs: 0, fat: 3.5, unit: "g", mealTypes: ["almuerzo", "cena"], maxGrams: 200 },
  { id: "pavo-pechuga", name: "Pechuga de pavo (cocida)", category: "protein", calories: 136, protein: 29.5, carbs: 0, fat: 2, unit: "g", mealTypes: ["almuerzo", "cena"], maxGrams: 200 },
  { id: "salmon", name: "Salmon (cocido)", category: "protein", calories: 206, protein: 22.1, carbs: 0, fat: 12.4, unit: "g", mealTypes: ["almuerzo", "cena"], maxGrams: 180 },
  { id: "atun", name: "Atun en agua (enlatado)", category: "protein", calories: 116, protein: 26, carbs: 0, fat: 1, unit: "g", mealTypes: ["almuerzo", "cena", "snack"], maxGrams: 150, minGrams: 60 },
  { id: "merluza", name: "Merluza (cocida)", category: "protein", calories: 116, protein: 23.5, carbs: 0, fat: 1.7, unit: "g", mealTypes: ["almuerzo", "cena"], maxGrams: 220 },
  { id: "tilapia", name: "Tilapia (cocida)", category: "protein", calories: 128, protein: 26, carbs: 0, fat: 2.7, unit: "g", mealTypes: ["almuerzo", "cena"], maxGrams: 200 },
  { id: "camarones", name: "Camarones (cocidos)", category: "protein", calories: 99, protein: 24, carbs: 0.2, fat: 0.3, unit: "g", mealTypes: ["almuerzo", "cena"], maxGrams: 150 },
  { id: "sardina", name: "Sardinas en aceite (escurridas)", category: "protein", calories: 208, protein: 25, carbs: 0, fat: 11, unit: "g", mealTypes: ["almuerzo", "cena", "snack"], maxGrams: 100 },
  { id: "huevo-entero", name: "Huevo entero", category: "protein", calories: 155, protein: 13, carbs: 1.1, fat: 10.6, unit: "unidad (50g)", mealTypes: ["desayuno", "almuerzo", "snack"], maxGrams: 200, minGrams: 50 },
  { id: "clara-huevo", name: "Clara de huevo", category: "protein", calories: 52, protein: 11, carbs: 0.7, fat: 0.2, unit: "unidad (33g)", mealTypes: ["desayuno", "snack"], maxGrams: 200, minGrams: 33 },
  { id: "whey-protein", name: "Proteina whey (scoop)", category: "protein", calories: 400, protein: 80, carbs: 10, fat: 5, unit: "scoop (30g)", mealTypes: ["desayuno", "snack"], maxGrams: 60, minGrams: 15 },
  { id: "tofu", name: "Tofu firme", category: "protein", calories: 78, protein: 9, carbs: 2.9, fat: 4.2, unit: "g", mealTypes: ["desayuno", "almuerzo", "cena", "snack"], maxGrams: 250 },
  { id: "jamon-pavo", name: "Jamon de pavo", category: "protein", calories: 104, protein: 18, carbs: 2, fat: 2.5, unit: "g", mealTypes: ["desayuno", "snack"], maxGrams: 80, minGrams: 30 },
  { id: "jamon-cocido", name: "Jamon cocido", category: "protein", calories: 145, protein: 18, carbs: 1, fat: 8, unit: "g", mealTypes: ["desayuno", "snack"], maxGrams: 80, minGrams: 30 },
  { id: "bondiola", name: "Bondiola de cerdo (cocida)", category: "protein", calories: 269, protein: 23.1, carbs: 0, fat: 18.9, unit: "g", mealTypes: ["almuerzo", "cena"], maxGrams: 180 },
  { id: "caballa", name: "Caballa (cocida)", category: "protein", calories: 201, protein: 25.7, carbs: 0, fat: 10.1, unit: "g", mealTypes: ["almuerzo", "cena"], maxGrams: 150 },
  { id: "caseina", name: "Proteina caseina (scoop)", category: "protein", calories: 367, protein: 80, carbs: 10, fat: 1.7, unit: "scoop (30g)", mealTypes: ["snack"], maxGrams: 60, minGrams: 15 },
  { id: "queso-dambo-light", name: "Queso dambo light", category: "protein", calories: 240, protein: 25, carbs: 1, fat: 15, unit: "g", mealTypes: ["desayuno", "snack"], maxGrams: 60, minGrams: 20 },
  { id: "queso-magro", name: "Queso magro", category: "protein", calories: 240, protein: 32, carbs: 2, fat: 12, unit: "g", mealTypes: ["desayuno", "snack", "almuerzo"], maxGrams: 60, minGrams: 20 },

  // === CARBOHIDRATOS (19) ===
  { id: "arroz-blanco", name: "Arroz blanco (cocido)", category: "carb", calories: 130, protein: 2.7, carbs: 28, fat: 0.3, unit: "g", mealTypes: ["almuerzo", "cena"], maxGrams: 250 },
  { id: "arroz-integral", name: "Arroz integral (cocido)", category: "carb", calories: 123, protein: 2.7, carbs: 25.6, fat: 1, fiber: 1.8, unit: "g", mealTypes: ["almuerzo", "cena"], maxGrams: 250 },
  { id: "avena", name: "Avena (cruda)", category: "carb", calories: 389, protein: 17, carbs: 66, fat: 7, fiber: 10, unit: "g", mealTypes: ["desayuno"], maxGrams: 80, minGrams: 20 },
  { id: "boniato", name: "Boniato/Batata (cocido)", category: "carb", calories: 90, protein: 2, carbs: 21, fat: 0.1, fiber: 3, unit: "g", mealTypes: ["almuerzo", "cena"], maxGrams: 300 },
  { id: "papa", name: "Papa (cocida)", category: "carb", calories: 87, protein: 1.9, carbs: 20, fat: 0.1, unit: "g", mealTypes: ["almuerzo", "cena"], maxGrams: 300 },
  { id: "pan-integral", name: "Pan integral (rebanada)", category: "carb", calories: 252, protein: 12.4, carbs: 42.7, fat: 3.5, fiber: 7, unit: "rebanada (30g)", mealTypes: ["desayuno", "snack"], maxGrams: 90, minGrams: 30 },
  { id: "pan-blanco", name: "Pan blanco (rebanada)", category: "carb", calories: 265, protein: 9, carbs: 49, fat: 3.2, unit: "rebanada (30g)", mealTypes: ["desayuno", "snack"], maxGrams: 90, minGrams: 30 },
  { id: "fideos", name: "Fideos/Pasta (cocida)", category: "carb", calories: 158, protein: 5.8, carbs: 30.9, fat: 0.9, unit: "g", mealTypes: ["almuerzo", "cena"], maxGrams: 250 },
  { id: "fideos-integrales", name: "Pasta integral (cocida)", category: "carb", calories: 149, protein: 6, carbs: 30.1, fat: 1.7, fiber: 3.2, unit: "g", mealTypes: ["almuerzo", "cena"], maxGrams: 250 },
  { id: "galleta-arroz", name: "Galleta de arroz", category: "carb", calories: 387, protein: 8, carbs: 82, fat: 2.8, unit: "unidad (9g)", mealTypes: ["snack"], maxGrams: 27, minGrams: 9 },
  { id: "quinoa", name: "Quinoa (cocida)", category: "carb", calories: 120, protein: 4.4, carbs: 21, fat: 1.9, fiber: 2.8, unit: "g", mealTypes: ["almuerzo", "cena"], maxGrams: 200 },
  { id: "lentejas", name: "Lentejas (cocidas)", category: "carb", calories: 116, protein: 9, carbs: 20, fat: 0.4, fiber: 8, unit: "g", mealTypes: ["almuerzo", "cena"], maxGrams: 200 },
  { id: "garbanzos", name: "Garbanzos (cocidos)", category: "carb", calories: 164, protein: 9, carbs: 27, fat: 2.6, fiber: 8, unit: "g", mealTypes: ["almuerzo", "cena"], maxGrams: 200 },
  { id: "porotos-negros", name: "Porotos negros (cocidos)", category: "carb", calories: 132, protein: 9, carbs: 24, fat: 0.5, fiber: 8.7, unit: "g", mealTypes: ["almuerzo", "cena"], maxGrams: 200 },
  { id: "choclo", name: "Choclo/Maiz (cocido)", category: "carb", calories: 96, protein: 3.4, carbs: 21, fat: 1.5, fiber: 2.4, unit: "g", mealTypes: ["almuerzo", "cena"], maxGrams: 200 },
  { id: "mandioca", name: "Mandioca/Yuca (cocida)", category: "carb", calories: 160, protein: 1.4, carbs: 38, fat: 0.3, unit: "g", mealTypes: ["almuerzo", "cena"], maxGrams: 250 },
  { id: "tortilla-trigo", name: "Tortilla de trigo", category: "carb", calories: 312, protein: 8, carbs: 52, fat: 8, unit: "unidad (40g)", mealTypes: ["almuerzo", "cena", "snack"], maxGrams: 80, minGrams: 40 },
  { id: "granola", name: "Granola", category: "carb", calories: 471, protein: 10, carbs: 64, fat: 20, fiber: 5, unit: "g", mealTypes: ["desayuno"], maxGrams: 60, minGrams: 20 },
  { id: "polenta", name: "Polenta (cocida)", category: "carb", calories: 70, protein: 1.6, carbs: 15, fat: 0.4, unit: "g", mealTypes: ["almuerzo", "cena"], maxGrams: 250 },

  // === GRASAS SALUDABLES (12) ===
  { id: "aceite-oliva", name: "Aceite de oliva", category: "fat", calories: 884, protein: 0, carbs: 0, fat: 100, unit: "cucharada (14g)", mealTypes: ["almuerzo", "cena"], maxGrams: 21 },
  { id: "aceite-coco", name: "Aceite de coco", category: "fat", calories: 862, protein: 0, carbs: 0, fat: 100, unit: "cucharada (14g)", mealTypes: ["desayuno", "almuerzo", "cena"], maxGrams: 21 },
  { id: "palta", name: "Palta/Aguacate", category: "fat", calories: 160, protein: 2, carbs: 8.5, fat: 15, fiber: 7, unit: "g", mealTypes: ["desayuno", "almuerzo", "snack"], maxGrams: 150, minGrams: 30 },
  { id: "almendras", name: "Almendras", category: "fat", calories: 579, protein: 21, carbs: 22, fat: 50, fiber: 12, unit: "g", mealTypes: ["snack"], maxGrams: 30 },
  { id: "nueces", name: "Nueces", category: "fat", calories: 654, protein: 15, carbs: 14, fat: 65, unit: "g", mealTypes: ["snack"], maxGrams: 30 },
  { id: "castanas-caju", name: "Castanas de caju", category: "fat", calories: 553, protein: 18, carbs: 30, fat: 44, unit: "g", mealTypes: ["snack"], maxGrams: 30 },
  { id: "pistachos", name: "Pistachos", category: "fat", calories: 560, protein: 20, carbs: 28, fat: 45, fiber: 10, unit: "g", mealTypes: ["snack"], maxGrams: 30 },
  { id: "mani", name: "Mantequilla de mani", category: "fat", calories: 588, protein: 25, carbs: 20, fat: 50, unit: "cucharada (16g)", mealTypes: ["desayuno", "snack"], maxGrams: 32 },
  { id: "mantequilla-almendras", name: "Mantequilla de almendras", category: "fat", calories: 614, protein: 21, carbs: 19, fat: 56, unit: "cucharada (16g)", mealTypes: ["desayuno", "snack"], maxGrams: 32 },
  { id: "semillas-chia", name: "Semillas de chia", category: "fat", calories: 486, protein: 17, carbs: 42, fat: 31, fiber: 34, unit: "cucharada (12g)", mealTypes: ["desayuno", "snack"], maxGrams: 24 },
  { id: "semillas-lino", name: "Semillas de lino", category: "fat", calories: 534, protein: 18, carbs: 29, fat: 42, fiber: 27, unit: "cucharada (10g)", mealTypes: ["desayuno", "snack"], maxGrams: 20 },
  { id: "semillas-girasol", name: "Semillas de girasol", category: "fat", calories: 584, protein: 21, carbs: 20, fat: 51, fiber: 9, unit: "g", mealTypes: ["snack"], maxGrams: 30 },

  // === LACTEOS (8) ===
  { id: "yogurt-descremado", name: "Yogurt descremado", category: "dairy", calories: 56, protein: 5.7, carbs: 7.7, fat: 0.1, unit: "g (200g)", mealTypes: ["desayuno", "snack"], maxGrams: 300 },
  { id: "yogurt-griego", name: "Yogurt griego (entero)", category: "dairy", calories: 97, protein: 9, carbs: 3.6, fat: 5, unit: "g (170g)", mealTypes: ["desayuno", "snack"], maxGrams: 250 },
  { id: "leche-descremada", name: "Leche descremada", category: "dairy", calories: 34, protein: 3.4, carbs: 5, fat: 0.1, unit: "ml (200ml)", mealTypes: ["desayuno"], maxGrams: 500 },
  { id: "leche-entera", name: "Leche entera", category: "dairy", calories: 61, protein: 3.2, carbs: 4.8, fat: 3.3, unit: "ml (200ml)", mealTypes: ["desayuno"], maxGrams: 500 },
  { id: "queso-cottage", name: "Queso cottage", category: "dairy", calories: 98, protein: 11, carbs: 3.4, fat: 4.3, unit: "g", mealTypes: ["desayuno", "snack"], maxGrams: 200 },
  { id: "queso-ricota", name: "Ricota descremada", category: "dairy", calories: 138, protein: 11, carbs: 5, fat: 8, unit: "g", mealTypes: ["desayuno", "snack"], maxGrams: 150 },
  { id: "queso-untable", name: "Queso crema light", category: "dairy", calories: 208, protein: 7.9, carbs: 6.7, fat: 16.7, unit: "g", mealTypes: ["desayuno", "snack"], maxGrams: 60, minGrams: 15 },
  { id: "queso-muzzarella", name: "Muzzarella", category: "dairy", calories: 299, protein: 22.2, carbs: 2.4, fat: 22.1, unit: "g", mealTypes: ["almuerzo", "cena", "snack"], maxGrams: 60, minGrams: 20 },

  // === FRUTAS (19) ===
  { id: "banana", name: "Banana", category: "fruit", calories: 89, protein: 1.1, carbs: 23, fat: 0.3, unit: "unidad (120g)", mealTypes: ["desayuno", "snack"], maxGrams: 120 },
  { id: "manzana", name: "Manzana", category: "fruit", calories: 52, protein: 0.3, carbs: 14, fat: 0.2, unit: "unidad (180g)", mealTypes: ["desayuno", "snack"], maxGrams: 180 },
  { id: "arandanos", name: "Arandanos", category: "fruit", calories: 57, protein: 0.7, carbs: 14, fat: 0.3, unit: "g", mealTypes: ["desayuno", "snack"], maxGrams: 150 },
  { id: "frutilla", name: "Frutillas/Fresas", category: "fruit", calories: 32, protein: 0.7, carbs: 7.7, fat: 0.3, unit: "g", mealTypes: ["desayuno", "snack"], maxGrams: 200 },
  { id: "naranja", name: "Naranja", category: "fruit", calories: 47, protein: 0.9, carbs: 12, fat: 0.1, unit: "unidad (130g)", mealTypes: ["desayuno", "snack"], maxGrams: 130 },
  { id: "mandarina", name: "Mandarina", category: "fruit", calories: 53, protein: 0.8, carbs: 13, fat: 0.3, unit: "unidad (90g)", mealTypes: ["desayuno", "snack"], maxGrams: 180 },
  { id: "pera", name: "Pera", category: "fruit", calories: 57, protein: 0.4, carbs: 15, fat: 0.1, unit: "unidad (180g)", mealTypes: ["desayuno", "snack"], maxGrams: 180 },
  { id: "durazno", name: "Durazno", category: "fruit", calories: 39, protein: 0.9, carbs: 10, fat: 0.3, unit: "unidad (150g)", mealTypes: ["desayuno", "snack"], maxGrams: 150 },
  { id: "sandia", name: "Sandia", category: "fruit", calories: 30, protein: 0.6, carbs: 8, fat: 0.2, unit: "g", mealTypes: ["desayuno", "snack"], maxGrams: 250 },
  { id: "mango", name: "Mango", category: "fruit", calories: 60, protein: 0.8, carbs: 15, fat: 0.4, unit: "g", mealTypes: ["desayuno", "snack"], maxGrams: 200 },
  { id: "anana", name: "Anana/Piña", category: "fruit", calories: 50, protein: 0.5, carbs: 13, fat: 0.1, unit: "g", mealTypes: ["desayuno", "snack"], maxGrams: 200 },
  { id: "kiwi", name: "Kiwi", category: "fruit", calories: 61, protein: 1.1, carbs: 15, fat: 0.5, unit: "unidad (75g)", mealTypes: ["desayuno", "snack"], maxGrams: 150 },
  { id: "uvas", name: "Uvas", category: "fruit", calories: 69, protein: 0.7, carbs: 18, fat: 0.2, unit: "g", mealTypes: ["desayuno", "snack"], maxGrams: 150 },
  { id: "ciruela", name: "Ciruela", category: "fruit", calories: 46, protein: 0.7, carbs: 11, fat: 0.3, unit: "unidad (65g)", mealTypes: ["desayuno", "snack"], maxGrams: 130 },
  { id: "pomelo", name: "Pomelo", category: "fruit", calories: 42, protein: 0.8, carbs: 11, fat: 0.1, unit: "unidad (200g)", mealTypes: ["desayuno", "snack"], maxGrams: 200 },
  { id: "melon", name: "Melon", category: "fruit", calories: 34, protein: 0.8, carbs: 8, fat: 0.2, unit: "g", mealTypes: ["desayuno", "snack"], maxGrams: 250 },
  { id: "frambuesa", name: "Frambuesa", category: "fruit", calories: 52, protein: 1.2, carbs: 12, fat: 0.7, fiber: 6.5, unit: "g", mealTypes: ["desayuno", "snack"], maxGrams: 150 },
  { id: "higo", name: "Higo", category: "fruit", calories: 74, protein: 0.7, carbs: 19, fat: 0.3, unit: "unidad (50g)", mealTypes: ["desayuno", "snack"], maxGrams: 150 },
  { id: "datil", name: "Datil", category: "fruit", calories: 282, protein: 2.5, carbs: 75, fat: 0.4, fiber: 8, unit: "unidad (8g)", mealTypes: ["desayuno", "snack"], maxGrams: 30, minGrams: 8 },

  // === VERDURAS (20) ===
  { id: "brocoli", name: "Brocoli (cocido)", category: "vegetable", calories: 35, protein: 2.4, carbs: 7, fat: 0.4, fiber: 3.3, unit: "g", mealTypes: ["almuerzo", "cena"], maxGrams: 300 },
  { id: "espinaca", name: "Espinaca (cruda)", category: "vegetable", calories: 23, protein: 2.9, carbs: 3.6, fat: 0.4, fiber: 2.2, unit: "g", mealTypes: ["almuerzo", "cena"], maxGrams: 200 },
  { id: "tomate", name: "Tomate", category: "vegetable", calories: 18, protein: 0.9, carbs: 3.9, fat: 0.2, unit: "unidad (120g)", mealTypes: ["almuerzo", "cena"], maxGrams: 240 },
  { id: "zapallo", name: "Zapallo (cocido)", category: "vegetable", calories: 26, protein: 1, carbs: 6.5, fat: 0.1, unit: "g", mealTypes: ["almuerzo", "cena"], maxGrams: 300 },
  { id: "zanahoria", name: "Zanahoria (cocida)", category: "vegetable", calories: 35, protein: 0.8, carbs: 8, fat: 0.2, unit: "g", mealTypes: ["almuerzo", "cena"], maxGrams: 200 },
  { id: "lechuga", name: "Lechuga", category: "vegetable", calories: 15, protein: 1.4, carbs: 2.9, fat: 0.2, unit: "g", mealTypes: ["almuerzo", "cena"], maxGrams: 100 },
  { id: "pepino", name: "Pepino", category: "vegetable", calories: 15, protein: 0.7, carbs: 3.6, fat: 0.1, unit: "g", mealTypes: ["almuerzo", "cena"], maxGrams: 200 },
  { id: "cebolla", name: "Cebolla", category: "vegetable", calories: 40, protein: 1.1, carbs: 9, fat: 0.1, unit: "g", mealTypes: ["almuerzo", "cena"], maxGrams: 100 },
  { id: "morron", name: "Morron/Pimiento", category: "vegetable", calories: 26, protein: 1, carbs: 6, fat: 0.3, unit: "unidad (120g)", mealTypes: ["almuerzo", "cena"], maxGrams: 240 },
  { id: "coliflor", name: "Coliflor (cocida)", category: "vegetable", calories: 23, protein: 1.8, carbs: 4.1, fat: 0.5, fiber: 2.3, unit: "g", mealTypes: ["almuerzo", "cena"], maxGrams: 300 },
  { id: "chauchas", name: "Chauchas/Judias verdes (cocidas)", category: "vegetable", calories: 35, protein: 1.8, carbs: 7, fat: 0.4, fiber: 3.4, unit: "g", mealTypes: ["almuerzo", "cena"], maxGrams: 250 },
  { id: "berenjena", name: "Berenjena (cocida)", category: "vegetable", calories: 35, protein: 0.8, carbs: 8.7, fat: 0.2, fiber: 2.5, unit: "g", mealTypes: ["almuerzo", "cena"], maxGrams: 250 },
  { id: "zucchini", name: "Zucchini/Zapallito (cocido)", category: "vegetable", calories: 15, protein: 1.1, carbs: 2.7, fat: 0.4, unit: "g", mealTypes: ["almuerzo", "cena"], maxGrams: 250 },
  { id: "champinones", name: "Champinones (cocidos)", category: "vegetable", calories: 28, protein: 2.2, carbs: 5, fat: 0.5, unit: "g", mealTypes: ["almuerzo", "cena"], maxGrams: 200 },
  { id: "rucula", name: "Rucula", category: "vegetable", calories: 25, protein: 2.6, carbs: 3.7, fat: 0.7, fiber: 1.6, unit: "g", mealTypes: ["almuerzo", "cena"], maxGrams: 100 },
  { id: "esparragos", name: "Esparragos (cocidos)", category: "vegetable", calories: 22, protein: 2.4, carbs: 4, fat: 0.2, fiber: 2, unit: "g", mealTypes: ["almuerzo", "cena"], maxGrams: 200 },
  { id: "acelga", name: "Acelga (cocida)", category: "vegetable", calories: 19, protein: 1.8, carbs: 4, fat: 0.2, fiber: 1.6, unit: "g", mealTypes: ["almuerzo", "cena"], maxGrams: 250 },
  { id: "remolacha", name: "Remolacha (cocida)", category: "vegetable", calories: 44, protein: 1.7, carbs: 10, fat: 0.2, fiber: 2, unit: "g", mealTypes: ["almuerzo", "cena"], maxGrams: 150 },
  { id: "palmitos", name: "Palmitos", category: "vegetable", calories: 28, protein: 2.6, carbs: 5, fat: 0.6, unit: "g", mealTypes: ["almuerzo", "cena"], maxGrams: 150 },
  { id: "repollo", name: "Repollo (cocido)", category: "vegetable", calories: 23, protein: 1.3, carbs: 5.4, fat: 0.1, fiber: 2.5, unit: "g", mealTypes: ["almuerzo", "cena"], maxGrams: 200 },
];

// ============================================================
// Dietary restriction blocklists
// Based on AND Position Papers, ADA, Celiac Foundation, NIH/NIDDK, FARE Guidelines
// ============================================================

const VEGAN_BLOCKED_IDS = new Set([
  "pollo-pechuga", "pollo-muslo", "carne-magra", "carne-molida", "cerdo-lomo",
  "pavo-pechuga", "salmon", "atun", "merluza", "tilapia", "camarones", "sardina",
  "caballa", "huevo-entero", "clara-huevo", "whey-protein", "jamon-pavo",
  "jamon-cocido", "bondiola", "caseina", "queso-dambo-light", "queso-magro",
  "yogurt-descremado", "yogurt-griego", "leche-descremada", "leche-entera",
  "queso-cottage", "queso-ricota", "queso-untable", "queso-muzzarella",
]);

const VEGETARIAN_BLOCKED_IDS = new Set([
  "pollo-pechuga", "pollo-muslo", "carne-magra", "carne-molida", "cerdo-lomo",
  "pavo-pechuga", "salmon", "atun", "merluza", "tilapia", "camarones", "sardina",
  "caballa", "jamon-pavo", "jamon-cocido", "bondiola",
]);

const GLUTEN_FREE_BLOCKED_IDS = new Set([
  "avena", "pan-integral", "pan-blanco", "fideos", "fideos-integrales",
  "tortilla-trigo", "granola",
]);

const LACTOSE_FREE_BLOCKED_IDS = new Set([
  "yogurt-descremado", "yogurt-griego", "leche-descremada", "leche-entera",
  "queso-cottage", "queso-ricota", "queso-untable", "queso-muzzarella",
  "whey-protein", "caseina", "queso-dambo-light", "queso-magro",
]);

// Frutos secos (tree nuts) — mani (mani mantequilla) es legumbre, no fruto seco (FARE)
const NUT_FREE_BLOCKED_IDS = new Set([
  "almendras", "nueces", "castanas-caju", "pistachos", "mantequilla-almendras",
]);

const SHELLFISH_BLOCKED_IDS = new Set(["camarones"]);
const SOY_BLOCKED_IDS = new Set(["tofu"]);
const EGG_BLOCKED_IDS = new Set(["huevo-entero", "clara-huevo"]);

// La encuesta guarda la dieta y las intolerancias en campos separados.
export function combineRestrictions(...lists: (string[] | null | undefined)[]): string[] {
  return [...new Set(lists.flatMap(l => l ?? []))];
}

export function filterFoodsByRestrictions(foods: FoodItem[], restrictions: string[]): FoodItem[] {
  if (!restrictions.length) return foods;
  const r = restrictions.map(s => s.toLowerCase());
  const isVegan = r.some(s => s.includes("vegano"));
  const isVegetarian = r.some(s => s.includes("vegetariano"));
  const isGlutenFree = r.some(s => s.includes("gluten") || s.includes("celiaco") || s.includes("celíaco"));
  const isLactoseFree = r.some(s => s.includes("lactosa"));
  const isNutFree = r.some(s => s.includes("frutos secos"));
  const isShellfishFree = r.some(s => s.includes("marisco"));
  const isSoyFree = r.some(s => s.includes("soja"));
  const isEggFree = r.some(s => s.includes("huevo"));

  return foods.filter(food => {
    if (isVegan && VEGAN_BLOCKED_IDS.has(food.id)) return false;
    if (isVegetarian && !isVegan && VEGETARIAN_BLOCKED_IDS.has(food.id)) return false;
    if (isGlutenFree && GLUTEN_FREE_BLOCKED_IDS.has(food.id)) return false;
    if (isLactoseFree && LACTOSE_FREE_BLOCKED_IDS.has(food.id)) return false;
    if (isNutFree && NUT_FREE_BLOCKED_IDS.has(food.id)) return false;
    if (isShellfishFree && SHELLFISH_BLOCKED_IDS.has(food.id)) return false;
    if (isSoyFree && SOY_BLOCKED_IDS.has(food.id)) return false;
    if (isEggFree && EGG_BLOCKED_IDS.has(food.id)) return false;
    return true;
  });
}

// Get food by ID
export function getFoodById(id: string): FoodItem | undefined {
  return FOOD_DATABASE.find(f => f.id === id);
}

// Get foods by category
export function getFoodsByCategory(category: FoodItem["category"]): FoodItem[] {
  return FOOD_DATABASE.filter(f => f.category === category);
}

// Get foods suitable for a meal type
export function getFoodsForMeal(mealType: string): FoodItem[] {
  return FOOD_DATABASE.filter(f => f.mealTypes.includes(mealType));
}

// Calculate grams needed to hit a target macro
export function gramsForProtein(food: FoodItem, targetProtein: number): number {
  if (food.protein <= 0) return 0;
  return Math.round(targetProtein / food.protein * 100 / 10) * 10; // round to 10g
}

export function gramsForCarbs(food: FoodItem, targetCarbs: number): number {
  if (food.carbs <= 0) return 0;
  return Math.round(targetCarbs / food.carbs * 100 / 10) * 10;
}

export function gramsForFat(food: FoodItem, targetFat: number): number {
  if (food.fat <= 0) return 0;
  return Math.round(targetFat / food.fat * 100 / 10) * 10;
}

// Calculate actual macros for a given amount of food
export function calculateFoodMacros(food: FoodItem, grams: number) {
  const factor = grams / 100;
  return {
    calories: Math.round(food.calories * factor),
    protein: Math.round(food.protein * factor),
    carbs: Math.round(food.carbs * factor),
    fat: Math.round(food.fat * factor),
  };
}

// Default max grams per category (fallback si el food no especifica maxGrams)
// Calibrado para porciones realistas de fisicoculturismo en sus distintas etapas.
export const DEFAULT_MAX_GRAMS: Record<string, number> = {
  protein: 200, // ~62g de proteina (pechuga 200g cocida)
  carb: 250,    // arroz/pasta cocida — porcion grande pero realista
  fat: 30,      // frutos secos un punado / aceite ~2 cucharadas
  dairy: 250,   // 1 yogurt grande o pote de cottage
  fruit: 200,   // 1 fruta grande o porcion de berries
  vegetable: 250, // ensalada generosa o vegetal cocido
  snack: 30,    // crackers, galletas pequenas
};

// Devuelve la maxima cantidad realista de un food por comida
export function getMaxGramsFor(food: FoodItem): number {
  return food.maxGrams ?? DEFAULT_MAX_GRAMS[food.category] ?? 200;
}

// Format food quantity for display: show units instead of grams for unit-based foods
export function formatFoodQuantity(name: string, grams: number, unit: string): string {
  if (/^\d+(\.\d+)?\s+/.test(name)) return name;

  const unitMatch = unit.match(/^(unidad|rebanada|scoop|cucharada)\s*\((\d+)\s*g\)/);
  if (unitMatch && grams > 0) {
    const unitType = unitMatch[1];
    const gramsPerUnit = parseInt(unitMatch[2]);
    const numUnits = Math.round(grams / gramsPerUnit * 2) / 2; // round to 0.5
    const display = numUnits === Math.floor(numUnits) ? String(numUnits) : numUnits.toFixed(1);

    if (unitType === "unidad") {
      return `${display} ${name}`;
    }
    const plural = numUnits !== 1 ? "s" : "";
    return `${display} ${unitType}${plural} ${name}`;
  }

  if (unit.startsWith("ml")) {
    return `${grams}ml ${name}`;
  }

  return grams > 0 ? `${grams}g ${name}` : name;
}

// Find food by display name (fuzzy match for stored plan names)
export function findFoodByName(name: string): FoodItem | undefined {
  const n = name.toLowerCase().trim();
  // Exact match
  const exact = FOOD_DATABASE.find(f => f.name.toLowerCase() === n);
  if (exact) return exact;
  // Match by ID (e.g., "pollo-pechuga")
  const byId = FOOD_DATABASE.find(f => f.id === n || n.includes(f.id));
  if (byId) return byId;
  // Search term contains food base name (e.g., "pechuga de pollo cocida" contains "pechuga de pollo")
  // Gana el nombre mas largo: "mantequilla de almendras" no es "almendras"
  const baseLen = (f: FoodItem) => f.name.split(" (")[0].length;
  const containsName = FOOD_DATABASE
    .filter(f => n.includes(f.name.toLowerCase().split(" (")[0]))
    .sort((a, b) => baseLen(b) - baseLen(a))[0];
  if (containsName) return containsName;
  // Food base name contains search term (e.g., "Pechuga de pollo" contains "pollo")
  // Only match if search term is 4+ chars to avoid false positives
  if (n.length >= 4) {
    const nameContains = FOOD_DATABASE.find(f => {
      const baseName = f.name.toLowerCase().split(" (")[0];
      return baseName.includes(n);
    });
    if (nameContains) return nameContains;
  }
  // Match common short names
  const aliases: Record<string, string> = {
    "pollo": "pollo-pechuga", "pechuga": "pollo-pechuga", "muslo": "pollo-muslo",
    "carne": "carne-magra", "bife": "carne-magra", "molida": "carne-molida",
    "cerdo": "cerdo-lomo", "lomo": "cerdo-lomo", "pavo": "pavo-pechuga",
    "salmon": "salmon", "atun": "atun", "merluza": "merluza", "tilapia": "tilapia",
    "camarones": "camarones", "sardina": "sardina", "caballa": "caballa",
    "huevo": "huevo-entero", "huevos": "huevo-entero", "clara": "clara-huevo", "claras": "clara-huevo",
    "whey": "whey-protein", "proteina": "whey-protein", "caseina": "caseina",
    "tofu": "tofu", "jamon": "jamon-pavo", "jamon cocido": "jamon-cocido",
    "dambo": "queso-dambo-light", "queso magro": "queso-magro", "magro": "queso-magro",
    "arroz": "arroz-blanco", "arroz blanco": "arroz-blanco", "arroz integral": "arroz-integral",
    "avena": "avena", "batata": "boniato", "boniato": "boniato", "papa": "papa",
    "pan": "pan-integral", "pan integral": "pan-integral", "pan blanco": "pan-blanco",
    "fideos": "fideos", "pasta": "fideos", "pasta integral": "fideos-integrales",
    "quinoa": "quinoa", "lentejas": "lentejas", "garbanzos": "garbanzos",
    "porotos": "porotos-negros", "choclo": "choclo", "maiz": "choclo",
    "mandioca": "mandioca", "yuca": "mandioca", "tortilla": "tortilla-trigo", "granola": "granola",
    "polenta": "polenta", "harina de maiz": "polenta",
    "aceite": "aceite-oliva", "aceite de coco": "aceite-coco", "coco": "aceite-coco",
    "palta": "palta", "aguacate": "palta",
    "almendras": "almendras", "nueces": "nueces", "castanas": "castanas-caju", "caju": "castanas-caju",
    "pistachos": "pistachos", "mani": "mani", "girasol": "semillas-girasol",
    "chia": "semillas-chia", "lino": "semillas-lino", "linaza": "semillas-lino",
    "yogurt": "yogurt-descremado", "yogur": "yogurt-descremado", "leche": "leche-descremada",
    "cottage": "queso-cottage", "ricota": "queso-ricota", "muzzarella": "queso-muzzarella",
    "queso crema": "queso-untable",
    "banana": "banana", "manzana": "manzana", "naranja": "naranja",
    "mandarina": "mandarina", "pera": "pera", "durazno": "durazno",
    "sandia": "sandia", "mango": "mango", "anana": "anana", "piña": "anana",
    "kiwi": "kiwi", "uvas": "uvas", "ciruela": "ciruela",
    "pomelo": "pomelo", "toronja": "pomelo",
    "melon": "melon", "frambuesa": "frambuesa", "higo": "higo", "higos": "higo",
    "datil": "datil", "datiles": "datil",
    "brocoli": "brocoli", "espinaca": "espinaca", "tomate": "tomate",
    "morron": "morron", "pimiento": "morron", "coliflor": "coliflor",
    "chauchas": "chauchas", "berenjena": "berenjena", "zucchini": "zucchini",
    "zapallito": "zucchini", "champinones": "champinones", "hongos": "champinones",
    "rucula": "rucula", "esparragos": "esparragos",
    "acelga": "acelga", "remolacha": "remolacha", "betabel": "remolacha",
    "palmitos": "palmitos", "palmito": "palmitos",
    "repollo": "repollo", "col": "repollo",
    "galleta": "galleta-arroz", "galletas": "galleta-arroz",
  };
  for (const [alias, foodId] of Object.entries(aliases)) {
    if (n.includes(alias)) return getFoodById(foodId);
  }
  return undefined;
}

// Map meal names to mealType keys used in food database
export function mealNameToType(mealName: string): string {
  const name = mealName.toLowerCase();
  if (name.includes("desayuno")) return "desayuno";
  if (name.includes("almuerzo")) return "almuerzo";
  if (name.includes("cena")) return "cena";
  return "snack";
}

// Get swap alternatives: same category, suitable for the meal type
export function getSwapAlternatives(currentFoodId: string, mealName: string): FoodItem[] {
  const current = getFoodById(currentFoodId);
  if (!current) return FOOD_DATABASE;
  const mealType = mealNameToType(mealName);
  return FOOD_DATABASE.filter(f =>
    f.id !== currentFoodId &&
    f.category === current.category &&
    f.mealTypes.includes(mealType)
  );
}

// Minimum realistic portions per food category (sports nutrition standards)
const MIN_SWAP_GRAMS: Record<string, number> = {
  protein: 80, carb: 50, fat: 5, dairy: 100, fruit: 50, vegetable: 50, snack: 20,
};

export function getMinGramsFor(food: FoodItem): number {
  return food.minGrams ?? MIN_SWAP_GRAMS[food.category] ?? 20;
}

export interface FoodSwap {
  grams: number;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  /** true solo si calorias Y macros quedan dentro de tolerancia con una porcion realista */
  equivalent: boolean;
}

// Paso con el que se puede medir la porcion en la cocina
export function gramStep(food: FoodItem): number {
  const unit = food.unit.match(/^(unidad|rebanada|scoop|cucharada)\s*\((\d+)\s*g\)/);
  if (unit) {
    const g = parseInt(unit[2]);
    return food.id === "huevo-entero" || food.id === "clara-huevo" || food.id === "galleta-arroz" || food.id === "datil" ? g : g / 2;
  }
  return food.category === "fat" ? 1 : 5;
}

// Iguala las calorias del alimento original con una porcion medible y realista,
// y controla que proteina, carbos y grasas no se corran.
// Tolerancias: 7% de kcal (min 20) y 20% de cada macro (min 4-6 g).
export function calculateSwap(original: FoodItem, originalGrams: number, newFood: FoodItem): FoodSwap {
  const factor = originalGrams / 100;
  const target = {
    calories: original.calories * factor,
    protein: original.protein * factor,
    carbs: original.carbs * factor,
    fat: original.fat * factor,
  };

  let grams = originalGrams;
  if (newFood.id !== original.id && newFood.calories > 0) {
    const step = gramStep(newFood);
    const min = Math.ceil(getMinGramsFor(newFood) / step) * step;
    const max = Math.max(min, Math.floor(getMaxGramsFor(newFood) / step) * step);
    const ideal = (target.calories / newFood.calories) * 100;
    grams = Math.round(Math.min(max, Math.max(min, Math.round(ideal / step) * step)));
  }

  const k = grams / 100;
  const off = (key: "calories" | "protein" | "carbs" | "fat") => Math.abs(newFood[key] * k - target[key]);
  const minKcal = original.category === "vegetable" && newFood.category === "vegetable" ? 40 : 20;
  const equivalent =
    off("calories") <= Math.max(minKcal, target.calories * 0.07) &&
    off("protein") <= Math.max(4, target.protein * 0.2) &&
    off("carbs") <= Math.max(6, target.carbs * 0.2) &&
    off("fat") <= Math.max(4, target.fat * 0.2);

  return { grams, ...calculateFoodMacros(newFood, grams), equivalent };
}

export function calculateSwapGrams(original: FoodItem, originalGrams: number, newFood: FoodItem): number {
  return calculateSwap(original, originalGrams, newFood).grams;
}

// Interpreta un alimento guardado como texto: "150g Pollo", "2 Huevo entero"
export function parseFoodText(text: string) {
  const inGrams = text.match(/^(\d+)\s*(?:g|ml)\s+(.+)/i);
  const inUnits = text.match(/^(\d+(?:\.\d+)?)\s+(.+)/i);
  let name = text;
  let grams = 100;
  if (inGrams) {
    grams = parseInt(inGrams[1]);
    name = inGrams[2];
  } else if (inUnits) {
    name = inUnits[2].replace(/^(rebanadas?|scoops?|cucharadas?|unidad(es)?)\s+/i, "");
    const perUnit = findFoodByName(name)?.unit.match(/\((\d+)\s*g\)/);
    if (perUnit) grams = Math.round(parseFloat(inUnits[1]) * parseInt(perUnit[1]));
  }
  const food = findFoodByName(name);
  if (!food) return { name: text, grams: 0, unit: "g", calories: 0, protein: 0, carbs: 0, fat: 0 };
  return { name: food.name, grams, unit: food.unit, ...calculateFoodMacros(food, grams) };
}
