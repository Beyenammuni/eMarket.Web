import { useState } from "react";
import {
  BookOpen,
  CalendarDays,
  LoaderCircle,
  Plus,
  Search,
  ShoppingBasket,
} from "lucide-react";
import {
  createRecipe,
  createWeeklyMealPlan,
  getRecipe,
  getWeeklyMealPlanShoppingList,
  type RecipeIngredientInput,
} from "../../api/backend-extended.api";
import PageMotion from "../../components/animations/PageMotion";
import Button from "../../shared/ui/Button";
import Card from "../../shared/ui/Card";
import { Input } from "../../shared/ui/Input";
import { Banner } from "../../shared/ui/States";

type RecipeResult = {
  id: string;
  name: string;
  servings: number;
  ingredients?: Array<{ name: string; quantity: number; unit: string; productId?: string | null }>;
  [key: string]: unknown;
};

const FIELD_CLASS =
  "h-10.5 w-full rounded-[10px] border border-line bg-paper px-3.5 text-sm text-ink outline-none transition-colors placeholder:text-ink-faint focus:border-pine-500 focus:ring-4 focus:ring-pine-500/10";

export default function NutritionRecipesPage() {
  const [name, setName] = useState("");
  const [servings, setServings] = useState(2);
  const [ingredients, setIngredients] = useState<RecipeIngredientInput[]>([
    { name: "", quantity: 100, unit: "1", productId: null },
  ]);
  const [recipe, setRecipe] = useState<RecipeResult | null>(null);
  const [recipeId, setRecipeId] = useState("");
  const [weekStart, setWeekStart] = useState("");
  const [planEntries, setPlanEntries] = useState([
    { recipeId: "", date: "", mealType: "Breakfast", servings: 2 },
  ]);
  const [planId, setPlanId] = useState("");
  const [shoppingList, setShoppingList] = useState<unknown>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const run = async (action: () => Promise<void>, message: string) => {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await action();
      setNotice(message);
    } catch (e) {
      const apiError = (e as { response?: { data?: { detail?: string; message?: string } } })
        ?.response?.data;
      setError(
        apiError?.detail ||
          apiError?.message ||
          "İşlem tamamlanamadı. Alanları ve oturumunuzu kontrol edin.",
      );
    } finally {
      setBusy(false);
    }
  };

  const saveRecipe = () =>
    run(async () => {
      const payload = {
        name: name.trim(),
        servings,
        ingredients: ingredients.map((x) => ({
          name: x.name.trim(),
          quantity: Number(x.quantity),
          unit: x.unit,
          productId: x.productId?.trim() || null,
        })),
      };
      const result = (await createRecipe(payload)) as RecipeResult;
      setRecipe(result);
      setRecipeId(result.id);
    }, "Tarif kaydedildi. Tarif kimliğini haftalık plana ekleyebilirsiniz.");

  const loadRecipe = () =>
    run(async () => {
      const result = (await getRecipe(recipeId.trim())) as RecipeResult;
      setRecipe(result);
    }, "Tarif bilgileri yüklendi.");

  const savePlan = () =>
    run(async () => {
      const result = (await createWeeklyMealPlan(
        weekStart,
        planEntries.map((x) => ({
          recipeId: x.recipeId.trim(),
          date: x.date,
          mealType: x.mealType,
          servings: Number(x.servings),
        })),
      )) as { id?: string };
      if (result?.id) setPlanId(result.id);
    }, "Haftalık yemek planı kaydedildi.");

  const loadShoppingList = () =>
    run(async () => {
      setShoppingList(await getWeeklyMealPlanShoppingList(planId.trim()));
    }, "Alışveriş listesi hazır.");

  return (
    <PageMotion className="mx-auto max-w-5xl space-y-6">
      <header>
        <h1 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
          Tarifler ve Haftalık Yemek Planı
        </h1>
        <p className="mt-2 text-sm leading-6 text-ink-muted">
          Tariflerinizi katalog ürünlerine bağlayarak haftalık plan oluşturun. Tarif ve plan
          güvenlik kontrolleri Backend tarafından uygulanır.
        </p>
      </header>

      {error && <Banner tone="danger">{error}</Banner>}
      {notice && <Banner tone="ok">{notice}</Banner>}

      {/* New recipe */}
      <Card
        title={
          <span className="flex items-center gap-2">
            <BookOpen size={17} className="text-pine-700" />
            Yeni tarif oluştur
          </span>
        }
        scale="panel"
      >
        <div className="space-y-4 p-5 sm:p-6">
          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              label="Tarif adı"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={200}
            />
            <Input
              label="Porsiyon"
              type="number"
              min={1}
              value={servings}
              onChange={(e) => setServings(Number(e.target.value))}
            />
          </div>

          <div className="space-y-3">
            <h3 className="text-[13px] font-semibold text-ink-soft">Malzemeler</h3>
            {ingredients.map((item, index) => (
              <div key={index} className="grid gap-2 sm:grid-cols-[2fr_1fr_1fr_2fr]">
                <input
                  aria-label="Malzeme adı"
                  placeholder="Malzeme adı"
                  value={item.name}
                  onChange={(e) =>
                    setIngredients((s) =>
                      s.map((x, i) => (i === index ? { ...x, name: e.target.value } : x)),
                    )
                  }
                  className={FIELD_CLASS}
                />
                <input
                  aria-label="Miktar"
                  type="number"
                  min={0.01}
                  step="any"
                  value={item.quantity}
                  onChange={(e) =>
                    setIngredients((s) =>
                      s.map((x, i) => (i === index ? { ...x, quantity: Number(e.target.value) } : x)),
                    )
                  }
                  className={FIELD_CLASS}
                />
                <select
                  aria-label="Birim"
                  value={item.unit}
                  onChange={(e) =>
                    setIngredients((s) =>
                      s.map((x, i) => (i === index ? { ...x, unit: e.target.value } : x)),
                    )
                  }
                  className={FIELD_CLASS}
                >
                  <option value="1">Gram</option>
                  <option value="2">Mililitre</option>
                  <option value="3">Adet</option>
                </select>
                <input
                  aria-label="Katalog ürün kimliği"
                  placeholder="Katalog ürün ID (güvenlik kontrolü için)"
                  value={item.productId ?? ""}
                  onChange={(e) =>
                    setIngredients((s) =>
                      s.map((x, i) => (i === index ? { ...x, productId: e.target.value } : x)),
                    )
                  }
                  className={FIELD_CLASS}
                />
              </div>
            ))}
            <Button
              variant="secondary"
              size="sm"
              icon={<Plus size={14} />}
              onClick={() =>
                setIngredients((s) => [...s, { name: "", quantity: 100, unit: "1", productId: null }])
              }
            >
              Malzeme ekle
            </Button>
          </div>

          <Button
            disabled={busy || !name.trim() || ingredients.some((x) => !x.name.trim() || x.quantity <= 0)}
            loading={busy}
            icon={<BookOpen size={15} />}
            onClick={() => void saveRecipe()}
          >
            Tarifi kaydet
          </Button>

          {recipe && (
            <div className="rounded-[12px] border border-pine-200 bg-pine-50 p-3.5 text-sm">
              <strong className="text-ink">{recipe.name}</strong>
              <p className="mt-1 text-xs text-pine-800 tabular-nums">Tarif ID: {recipe.id}</p>
            </div>
          )}
        </div>
      </Card>

      {/* Load recipe */}
      <Card
        title={
          <span className="flex items-center gap-2">
            <Search size={16} className="text-pine-700" />
            Kayıtlı tarifi görüntüle
          </span>
        }
        scale="panel"
      >
        <div className="space-y-4 p-5 sm:p-6">
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              value={recipeId}
              onChange={(e) => setRecipeId(e.target.value)}
              placeholder="Tarif ID"
              aria-label="Tarif ID"
              className="h-10.5 min-w-0 flex-1 rounded-[10px] border border-line bg-paper px-3.5 text-sm text-ink outline-none transition-colors placeholder:text-ink-faint focus:border-pine-500"
            />
            <Button
              variant="secondary"
              disabled={busy || !recipeId.trim()}
              onClick={() => void loadRecipe()}
            >
              Tarifi getir
            </Button>
          </div>
          {recipe && (
            <pre className="scroll-slim max-h-64 overflow-auto rounded-[12px] bg-mist p-3 text-xs text-ink-soft">
              {JSON.stringify(recipe, null, 2)}
            </pre>
          )}
        </div>
      </Card>

      {/* Weekly plan */}
      <Card
        title={
          <span className="flex items-center gap-2">
            <CalendarDays size={16} className="text-pine-700" />
            Haftalık yemek planı
          </span>
        }
        scale="panel"
      >
        <div className="space-y-4 p-5 sm:p-6">
          <p className="text-xs leading-5 text-ink-muted">
            Hafta başlangıcı pazartesi olmalıdır. Plan güvenlik kontrolleri için her tarif
            malzemesinin katalog ürününe bağlı olması gerekir.
          </p>

          <div className="max-w-xs">
            <label htmlFor="week-start" className="mb-1.5 block text-[13px] font-semibold text-ink-soft">
              Hafta başlangıcı (Pazartesi)
            </label>
            <input
              id="week-start"
              type="date"
              value={weekStart}
              onChange={(e) => setWeekStart(e.target.value)}
              className={FIELD_CLASS}
            />
          </div>

          {planEntries.map((entry, index) => (
            <div key={index} className="grid gap-2 sm:grid-cols-4">
              <input
                aria-label="Tarif ID"
                placeholder="Tarif ID"
                value={entry.recipeId}
                onChange={(e) =>
                  setPlanEntries((s) => s.map((x, i) => (i === index ? { ...x, recipeId: e.target.value } : x)))
                }
                className={FIELD_CLASS}
              />
              <input
                aria-label="Tarih"
                type="date"
                value={entry.date}
                onChange={(e) =>
                  setPlanEntries((s) => s.map((x, i) => (i === index ? { ...x, date: e.target.value } : x)))
                }
                className={FIELD_CLASS}
              />
              <select
                aria-label="Öğün"
                value={entry.mealType}
                onChange={(e) =>
                  setPlanEntries((s) => s.map((x, i) => (i === index ? { ...x, mealType: e.target.value } : x)))
                }
                className={FIELD_CLASS}
              >
                <option value="Breakfast">Kahvaltı</option>
                <option value="Lunch">Öğle</option>
                <option value="Dinner">Akşam</option>
                <option value="Snack">Atıştırmalık</option>
              </select>
              <input
                aria-label="Porsiyon"
                type="number"
                min={1}
                value={entry.servings}
                onChange={(e) =>
                  setPlanEntries((s) =>
                    s.map((x, i) => (i === index ? { ...x, servings: Number(e.target.value) } : x)),
                  )
                }
                className={FIELD_CLASS}
              />
            </div>
          ))}

          <div className="flex flex-wrap gap-2">
            <Button
              variant="secondary"
              icon={<Plus size={14} />}
              onClick={() =>
                setPlanEntries((s) => [...s, { recipeId: "", date: "", mealType: "Breakfast", servings: 2 }])
              }
            >
              Öğün ekle
            </Button>
            <Button
              disabled={busy || !weekStart || planEntries.some((x) => !x.recipeId.trim() || !x.date)}
              loading={busy}
              onClick={() => void savePlan()}
            >
              Planı kaydet
            </Button>
          </div>

          {planId && (
            <p className="text-xs font-medium text-pine-700 tabular-nums">Plan ID: {planId}</p>
          )}
        </div>
      </Card>

      {/* Shopping list */}
      <Card
        title={
          <span className="flex items-center gap-2">
            <ShoppingBasket size={16} className="text-pine-700" />
            Plan alışveriş listesi
          </span>
        }
        scale="panel"
      >
        <div className="space-y-4 p-5 sm:p-6">
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              value={planId}
              onChange={(e) => setPlanId(e.target.value)}
              placeholder="Haftalık plan ID"
              aria-label="Haftalık plan ID"
              className="h-10.5 min-w-0 flex-1 rounded-[10px] border border-line bg-paper px-3.5 text-sm text-ink outline-none transition-colors placeholder:text-ink-faint focus:border-pine-500"
            />
            <Button
              variant="secondary"
              disabled={busy || !planId.trim()}
              onClick={() => void loadShoppingList()}
            >
              Listeyi getir
            </Button>
          </div>
          {shoppingList !== null && (
            <pre className="scroll-slim max-h-72 overflow-auto rounded-[12px] bg-mist p-3 text-xs text-ink-soft">
              {JSON.stringify(shoppingList, null, 2)}
            </pre>
          )}
        </div>
      </Card>

      {busy && (
        <p className="flex items-center justify-center gap-2 text-sm text-ink-muted">
          <LoaderCircle size={16} className="animate-spin text-pine-500" />
          İşlem sürüyor...
        </p>
      )}
    </PageMotion>
  );
}
