"use client";

import { useState, useMemo } from "react";
import { X, Search, Loader2, ArrowRight } from "lucide-react";
import {
  type FoodItem,
  FOOD_DATABASE,
  getFoodById,
  findFoodByName,
  calculateSwap,
  calculateFoodMacros,
  formatFoodQuantity,
  mealNameToType,
  filterFoodsByRestrictions,
} from "@/lib/food-database";

interface MealFood {
  name: string;
  grams: number;
  unit: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  base?: { id: string; grams: number };
}

interface FoodSwapModalProps {
  mealName: string;
  currentFood: MealFood;
  onSwap: (newFoodId: string) => Promise<void>;
  onClose: () => void;
  dietaryRestrictions?: string[];
}

export function FoodSwapModal({ mealName, currentFood, onSwap, onClose, dietaryRestrictions = [] }: FoodSwapModalProps) {
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<string | null>(null);
  const [swapping, setSwapping] = useState(false);

  // Se compara siempre contra lo que indico el plan, aunque ya se haya cambiado antes
  const planFood = useMemo(
    () => currentFood.base ? getFoodById(currentFood.base.id) : findFoodByName(currentFood.name),
    [currentFood]
  );
  const planGrams = currentFood.base?.grams ?? currentFood.grams;
  const planMacros = planFood ? calculateFoodMacros(planFood, planGrams) : currentFood;
  const currentId = findFoodByName(currentFood.name)?.id;

  // Solo se ofrecen los que equivalen de verdad y respetan alergias y dieta
  const options = useMemo(() => {
    if (!planFood) return [];
    const mealType = mealNameToType(mealName);
    const rank = (f: FoodItem) =>
      (f.id === planFood.id ? -4 : 0) + (f.mealTypes.includes(mealType) ? 0 : 2) + (f.category === planFood.category ? 0 : 1);
    return filterFoodsByRestrictions(FOOD_DATABASE, dietaryRestrictions)
      .filter(f => f.id !== currentId && calculateSwap(planFood, planGrams, f).equivalent)
      .sort((a, b) => rank(a) - rank(b));
  }, [planFood, planGrams, currentId, mealName, dietaryRestrictions]);

  const plain = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const visible = options.filter(f => plain(f.name).includes(plain(search.trim())));

  const selectedFood = selected ? getFoodById(selected) : null;
  const preview = selectedFood && planFood ? calculateSwap(planFood, planGrams, selectedFood) : null;
  const portion = (food: FoodItem, grams: number) =>
    /^(unidad|rebanada|scoop|cucharada)/.test(food.unit)
      ? `${formatFoodQuantity(food.name, grams, food.unit)} (${grams} g)`
      : formatFoodQuantity(food.name, grams, food.unit);

  const handleConfirm = async () => {
    if (!selected) return;
    setSwapping(true);
    await onSwap(selected);
    setSwapping(false);
  };

  const renderFoodItem = (food: FoodItem) => {
    const isSelected = selected === food.id;
    if (!planFood) return null;
    const macros = calculateSwap(planFood, planGrams, food);
    return (
      <button
        key={food.id}
        onClick={() => setSelected(isSelected ? null : food.id)}
        className={`w-full text-left rounded-xl p-3 transition-all ${
          isSelected
            ? "bg-primary/10 border border-primary/40"
            : "bg-card-bg border border-transparent hover:border-card-border"
        }`}
      >
        <div className="flex items-center justify-between">
          <p className="font-medium text-sm">{portion(food, macros.grams)}</p>
          {food.id === planFood.id && <span className="text-xs text-primary font-bold shrink-0">El de tu plan</span>}
        </div>
        <div className="flex gap-2 mt-1">
          <span className="text-[10px] text-muted">{macros.calories} kcal</span>
          <span className="text-[10px] text-red-400">P:{macros.protein}g</span>
          <span className="text-[10px] text-yellow-400">C:{macros.carbs}g</span>
          <span className="text-[10px] text-blue-400">G:{macros.fat}g</span>
        </div>
      </button>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80" onClick={onClose}>
      <div
        className="bg-background w-full sm:max-w-md sm:rounded-2xl rounded-t-2xl max-h-[85vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 border-b border-card-border shrink-0">
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-bold text-sm">Cambiar alimento</h3>
            <button onClick={onClose} className="text-muted hover:text-white">
              <X className="h-5 w-5" />
            </button>
          </div>
          <div className="bg-card-bg rounded-xl p-3">
            <p className="text-xs text-muted mb-1">Alimento actual</p>
            <p className="font-bold text-sm">{currentFood.name}</p>
            <div className="flex flex-wrap gap-1.5 mt-1.5">
              <span className="text-[10px] px-1.5 py-0.5 bg-white/5 rounded">{currentFood.grams}g</span>
              <span className="text-[10px] px-1.5 py-0.5 bg-white/5 rounded">{currentFood.calories} kcal</span>
              <span className="text-[10px] px-1.5 py-0.5 bg-red-500/10 text-red-400 rounded">P:{currentFood.protein}g</span>
              <span className="text-[10px] px-1.5 py-0.5 bg-yellow-500/10 text-yellow-400 rounded">C:{currentFood.carbs}g</span>
              <span className="text-[10px] px-1.5 py-0.5 bg-blue-500/10 text-blue-400 rounded">G:{currentFood.fat}g</span>
            </div>
          </div>
        </div>

        {/* Search */}
        <div className="px-4 pt-3 shrink-0">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar alimento..."
              className="w-full bg-card-bg border border-card-border rounded-xl pl-9 pr-3 py-2.5 text-sm focus:outline-none focus:border-primary"
            />
          </div>
          {options.length > 0 && (
            <p className="text-xs text-muted mt-2">
              Estos alimentos equivalen al de tu plan en calorias, proteinas, carbos y grasas. La cantidad ya esta ajustada.
            </p>
          )}
        </div>

        {/* Food list */}
        <div className="flex-1 overflow-y-auto px-4 py-2">
          {!planFood ? (
            <p className="text-sm text-muted text-center py-6">
              Este alimento no esta en la base de datos. Escribile a Pablo si queres cambiarlo.
            </p>
          ) : visible.length === 0 ? (
            <p className="text-sm text-muted text-center py-6">
              {search.trim()
                ? "Ese alimento no equivale al de tu plan, no va con tu dieta o no esta en la lista. Consultalo con Pablo."
                : "No hay un reemplazo equivalente para este alimento. Escribile a Pablo si queres cambiarlo."}
            </p>
          ) : (
            <div className="space-y-1.5">{visible.map(renderFoodItem)}</div>
          )}
        </div>

        {/* Preview + Confirm */}
        {selected && preview && selectedFood && (
          <div className="p-4 border-t border-card-border shrink-0">
            <div className="bg-card-bg rounded-xl p-3 mb-3">
              <p className="text-xs text-muted mb-1">Vas a comer</p>
              <p className="font-bold text-sm text-primary">{portion(selectedFood, preview.grams)}</p>
              <div className="flex items-center gap-3 mt-2 text-xs">
                <div className="text-center">
                  <p className="text-muted">Tu plan</p>
                  <p className="font-bold">{planMacros.calories} kcal</p>
                </div>
                <ArrowRight className="h-4 w-4 text-primary shrink-0" />
                <div className="text-center">
                  <p className="text-muted">Nuevo</p>
                  <p className="font-bold">{preview.calories} kcal</p>
                </div>
                <div className="text-center">
                  <p className="text-muted">Dif.</p>
                  <p className={`font-bold ${Math.abs(preview.calories - planMacros.calories) > 20 ? "text-warning" : "text-primary"}`}>
                    {preview.calories - planMacros.calories > 0 ? "+" : ""}
                    {preview.calories - planMacros.calories}
                  </p>
                </div>
              </div>
              {/* Macro comparison */}
              <div className="grid grid-cols-3 gap-2 mt-2 pt-2 border-t border-white/5">
                <div className="text-center">
                  <p className="text-[10px] text-red-400">Proteina</p>
                  <p className="text-[11px] font-bold">{planMacros.protein}g <span className="text-muted">&rarr;</span> {preview.protein}g</p>
                </div>
                <div className="text-center">
                  <p className="text-[10px] text-yellow-400">Carbos</p>
                  <p className="text-[11px] font-bold">{planMacros.carbs}g <span className="text-muted">&rarr;</span> {preview.carbs}g</p>
                </div>
                <div className="text-center">
                  <p className="text-[10px] text-blue-400">Grasas</p>
                  <p className="text-[11px] font-bold">{planMacros.fat}g <span className="text-muted">&rarr;</span> {preview.fat}g</p>
                </div>
              </div>
            </div>
            <button
              onClick={handleConfirm}
              disabled={swapping}
              className="w-full gradient-primary text-black font-bold py-3 rounded-xl disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {swapping ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <>Cambiar a {selectedFood.name}</>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
