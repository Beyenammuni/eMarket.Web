import { useState } from "react";
import { BookOpen, CalendarDays, LoaderCircle, Plus, Search, ShoppingBasket } from "lucide-react";
import {
  createRecipe,
  createWeeklyMealPlan,
  getRecipe,
  getWeeklyMealPlanShoppingList,
  type RecipeIngredientInput,
} from "../../api/backend-extended.api";

type RecipeResult = { id: string; name: string; servings: number; ingredients?: Array<{ name: string; quantity: number; unit: string; productId?: string | null }>; [key: string]: unknown };

export default function NutritionRecipesPage() {
  const [name, setName] = useState("");
  const [servings, setServings] = useState(2);
  const [ingredients, setIngredients] = useState<RecipeIngredientInput[]>([{ name: "", quantity: 100, unit: "1", productId: null }]);
  const [recipe, setRecipe] = useState<RecipeResult | null>(null);
  const [recipeId, setRecipeId] = useState("");
  const [weekStart, setWeekStart] = useState("");
  const [planEntries, setPlanEntries] = useState([{ recipeId: "", date: "", mealType: "Breakfast", servings: 2 }]);
  const [planId, setPlanId] = useState("");
  const [shoppingList, setShoppingList] = useState<unknown>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const run = async (action: () => Promise<void>, message: string) => {
    setBusy(true); setError(""); setNotice("");
    try { await action(); setNotice(message); }
    catch (e) {
      const apiError = (e as { response?: { data?: { detail?: string; message?: string } } })?.response?.data;
      setError(apiError?.detail || apiError?.message || "İşlem tamamlanamadı. Alanları ve oturumunuzu kontrol edin.");
    } finally { setBusy(false); }
  };

  const saveRecipe = () => run(async () => {
    const payload = {
      name: name.trim(), servings,
      ingredients: ingredients.map(x => ({
        name: x.name.trim(), quantity: Number(x.quantity), unit: x.unit,
        productId: x.productId?.trim() || null,
      })),
    };
    const result = await createRecipe(payload) as RecipeResult;
    setRecipe(result); setRecipeId(result.id);
  }, "Tarif kaydedildi. Tarif kimliğini haftalık plana ekleyebilirsiniz.");

  const loadRecipe = () => run(async () => {
    const result = await getRecipe(recipeId.trim()) as RecipeResult;
    setRecipe(result);
  }, "Tarif bilgileri yüklendi.");

  const savePlan = () => run(async () => {
    const result = await createWeeklyMealPlan(weekStart, planEntries.map(x => ({
      recipeId: x.recipeId.trim(), date: x.date, mealType: x.mealType, servings: Number(x.servings),
    }))) as { id?: string };
    if (result?.id) setPlanId(result.id);
  }, "Haftalık yemek planı kaydedildi.");

  const loadShoppingList = () => run(async () => {
    setShoppingList(await getWeeklyMealPlanShoppingList(planId.trim()));
  }, "Alışveriş listesi hazır.");

  return <main className="pazora-nutrition-recipes mx-auto max-w-5xl space-y-6">
    <header><h1 className="text-2xl font-bold text-gray-900">Tarifler ve Haftalık Yemek Planı</h1><p className="mt-2 text-sm text-gray-500">Tariflerinizi katalog ürünlerine bağlayarak haftalık plan oluşturun. Tarif ve plan güvenlik kontrolleri Backend tarafından uygulanır.</p></header>
    {error && <p role="alert" className="border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
    {notice && <p role="status" className="border border-green-200 bg-green-50 p-3 text-sm text-green-700">{notice}</p>}

    <section className="space-y-4 border border-gray-200 bg-white p-5">
      <div className="flex items-center gap-2"><BookOpen className="text-green-700"/><h2 className="text-lg font-semibold">Yeni tarif oluştur</h2></div>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="space-y-1 text-sm">Tarif adı<input value={name} onChange={e=>setName(e.target.value)} maxLength={200} className="w-full border px-3 py-2"/></label>
        <label className="space-y-1 text-sm">Porsiyon<input type="number" min="1" value={servings} onChange={e=>setServings(Number(e.target.value))} className="w-full border px-3 py-2"/></label>
      </div>
      <div className="space-y-3">
        <h3 className="text-sm font-semibold">Malzemeler</h3>
        {ingredients.map((item,index)=><div key={index} className="grid gap-2 sm:grid-cols-[2fr_1fr_1fr_2fr]">
          <input aria-label="Malzeme adı" placeholder="Malzeme adı" value={item.name} onChange={e=>setIngredients(s=>s.map((x,i)=>i===index?{...x,name:e.target.value}:x))} className="border px-3 py-2 text-sm"/>
          <input aria-label="Miktar" type="number" min="0.01" step="any" value={item.quantity} onChange={e=>setIngredients(s=>s.map((x,i)=>i===index?{...x,quantity:Number(e.target.value)}:x))} className="border px-3 py-2 text-sm"/>
          <select aria-label="Birim" value={item.unit} onChange={e=>setIngredients(s=>s.map((x,i)=>i===index?{...x,unit:e.target.value}:x))} className="border px-3 py-2 text-sm"><option value="1">Gram</option><option value="2">Mililitre</option><option value="3">Adet</option></select>
          <input aria-label="Katalog ürün kimliği" placeholder="Katalog ürün ID (güvenlik kontrolü için)" value={item.productId ?? ""} onChange={e=>setIngredients(s=>s.map((x,i)=>i===index?{...x,productId:e.target.value}:x))} className="border px-3 py-2 text-sm"/>
        </div>)}
        <button type="button" onClick={()=>setIngredients(s=>[...s,{name:"",quantity:100,unit:"1",productId:null}])} className="inline-flex items-center gap-2 border px-3 py-2 text-sm"><Plus size={15}/> Malzeme ekle</button>
      </div>
      <button type="button" disabled={busy || !name.trim() || ingredients.some(x=>!x.name.trim()||x.quantity<=0)} onClick={()=>void saveRecipe()} className="inline-flex items-center gap-2 bg-green-700 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50">{busy?<LoaderCircle size={16} className="animate-spin"/>:<BookOpen size={16}/>} Tarifi kaydet</button>
      {recipe && <div className="border border-green-200 bg-green-50 p-3 text-sm"><strong>{recipe.name}</strong><p className="mt-1 text-xs text-green-800">Tarif ID: {recipe.id}</p></div>}
    </section>

    <section className="space-y-4 border border-gray-200 bg-white p-5">
      <div className="flex items-center gap-2"><Search className="text-green-700"/><h2 className="text-lg font-semibold">Kayıtlı tarifi görüntüle</h2></div>
      <div className="flex flex-col gap-2 sm:flex-row"><input value={recipeId} onChange={e=>setRecipeId(e.target.value)} placeholder="Tarif ID" className="min-w-0 flex-1 border px-3 py-2 text-sm"/><button type="button" disabled={busy||!recipeId.trim()} onClick={()=>void loadRecipe()} className="border px-4 py-2 text-sm font-semibold disabled:opacity-50">Tarifi getir</button></div>
      {recipe && <pre className="max-h-64 overflow-auto bg-gray-50 p-3 text-xs">{JSON.stringify(recipe,null,2)}</pre>}
    </section>

    <section className="space-y-4 border border-gray-200 bg-white p-5">
      <div className="flex items-center gap-2"><CalendarDays className="text-green-700"/><h2 className="text-lg font-semibold">Haftalık yemek planı</h2></div>
      <p className="text-xs text-gray-500">Hafta başlangıcı pazartesi olmalıdır. Plan güvenlik kontrolleri için her tarif malzemesinin katalog ürününe bağlı olması gerekir.</p>
      <label className="block space-y-1 text-sm">Hafta başlangıcı (Pazartesi)<input type="date" value={weekStart} onChange={e=>setWeekStart(e.target.value)} className="block border px-3 py-2"/></label>
      {planEntries.map((entry,index)=><div key={index} className="grid gap-2 sm:grid-cols-4">
        <input placeholder="Tarif ID" value={entry.recipeId} onChange={e=>setPlanEntries(s=>s.map((x,i)=>i===index?{...x,recipeId:e.target.value}:x))} className="border px-3 py-2 text-sm"/>
        <input type="date" value={entry.date} onChange={e=>setPlanEntries(s=>s.map((x,i)=>i===index?{...x,date:e.target.value}:x))} className="border px-3 py-2 text-sm"/>
        <select value={entry.mealType} onChange={e=>setPlanEntries(s=>s.map((x,i)=>i===index?{...x,mealType:e.target.value}:x))} className="border px-3 py-2 text-sm"><option value="Breakfast">Kahvaltı</option><option value="Lunch">Öğle</option><option value="Dinner">Akşam</option><option value="Snack">Atıştırmalık</option></select>
        <input type="number" min="1" value={entry.servings} onChange={e=>setPlanEntries(s=>s.map((x,i)=>i===index?{...x,servings:Number(e.target.value)}:x))} className="border px-3 py-2 text-sm"/>
      </div>)}
      <div className="flex flex-wrap gap-2"><button type="button" onClick={()=>setPlanEntries(s=>[...s,{recipeId:"",date:"",mealType:"Breakfast",servings:2}])} className="border px-3 py-2 text-sm">Öğün ekle</button><button type="button" disabled={busy||!weekStart||planEntries.some(x=>!x.recipeId.trim()||!x.date)} onClick={()=>void savePlan()} className="bg-green-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">Planı kaydet</button></div>
      {planId && <p className="text-xs text-green-700">Plan ID: {planId}</p>}
    </section>

    <section className="space-y-4 border border-gray-200 bg-white p-5">
      <div className="flex items-center gap-2"><ShoppingBasket className="text-green-700"/><h2 className="text-lg font-semibold">Plan alışveriş listesi</h2></div>
      <div className="flex flex-col gap-2 sm:flex-row"><input value={planId} onChange={e=>setPlanId(e.target.value)} placeholder="Haftalık plan ID" className="min-w-0 flex-1 border px-3 py-2 text-sm"/><button type="button" disabled={busy||!planId.trim()} onClick={()=>void loadShoppingList()} className="border px-4 py-2 text-sm font-semibold disabled:opacity-50">Listeyi getir</button></div>
      {shoppingList!==null && <pre className="max-h-72 overflow-auto bg-gray-50 p-3 text-xs">{JSON.stringify(shoppingList,null,2)}</pre>}
    </section>
  </main>;
}
