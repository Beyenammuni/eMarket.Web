import { useState } from "react";
import {
  ArrowUp,
  Bot,
  Leaf,
  LoaderCircle,
  MessageCircle,
  Sparkles,
  User,
  PackageSearch,
} from "lucide-react";
import {
  askNutritionAssistant,
  type NutritionProduct,
} from "../../api/nutrition-ai.api";

type Message = {
  id: number;
  role: "assistant" | "user";
  content: string;
  products?: NutritionProduct[];
};

const suggestions = [
  "Protein açısından zengin ürünler arıyorum",
  "Şekeri düşük ürünleri bul",
  "Haftalık beslenme sepeti hazırlamama yardım et",
  "Bu ürünlerin besin değerleri arasındaki farklar neler?",
];

function NutritionProductCard({ product }: { product: NutritionProduct }) {
  const hasVerifiedNutrition =
    product.hasNutritionData &&
    product.isNutritionDataVerified &&
    Boolean(product.measurementBasis);

  return (
    <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex gap-4 p-4">
        <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-slate-100">
          {product.imageUrl ? (
            <img
              src={product.imageUrl}
              alt={product.name}
              className="h-full w-full object-cover"
              loading="lazy"
            />
          ) : (
            <PackageSearch className="text-slate-400" size={30} />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="font-semibold text-slate-900">{product.name}</h3>
          <p className="mt-1 text-sm font-bold text-green-700">
            {product.price.toFixed(2)} {product.currency}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {product.stockQuantity > 0
              ? `Stokta: ${product.stockQuantity}`
              : "Stokta yok"}
          </p>
          {product.dietaryClassifications.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1">
              {product.dietaryClassifications.map((item) => (
                <span
                  key={item}
                  className="rounded-full bg-green-50 px-2 py-1 text-[10px] text-green-800"
                >
                  {item}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {hasVerifiedNutrition && (
        <div className="border-t border-slate-100 bg-slate-50 px-4 py-3">
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-700">
              Doğrulanmış besin değerleri
            </span>
            <span className="text-[10px] text-slate-500">
              {product.measurementBasis}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs sm:grid-cols-4">
            {product.energyKcal !== null && (
              <NutritionValue label="Enerji" value={`${product.energyKcal} kcal`} />
            )}
            {product.protein !== null && (
              <NutritionValue label="Protein" value={`${product.protein} g`} />
            )}
            {product.carbohydrates !== null && (
              <NutritionValue label="Karbonhidrat" value={`${product.carbohydrates} g`} />
            )}
            {product.sugars !== null && (
              <NutritionValue label="Şeker" value={`${product.sugars} g`} />
            )}
            {product.fat !== null && (
              <NutritionValue label="Yağ" value={`${product.fat} g`} />
            )}
            {product.salt !== null && (
              <NutritionValue label="Tuz" value={`${product.salt} g`} />
            )}
            {product.fiber !== null && (
              <NutritionValue label="Lif" value={`${product.fiber} g`} />
            )}
          </div>
          {product.dataSource && (
            <p className="mt-2 text-[10px] text-slate-400">
              Veri kaynağı: {product.dataSource}
            </p>
          )}
        </div>
      )}

      {product.allergens.length > 0 && (
        <div className="border-t border-slate-100 px-4 py-2 text-xs text-amber-800">
          Alerjen bilgisi: {product.allergens.join(", ")}
        </div>
      )}
    </article>
  );
}

function NutritionValue({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-slate-500">{label}</p>
      <p className="font-semibold text-slate-800">{value}</p>
    </div>
  );
}

export default function NutritionAiPage() {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [isSending, setIsSending] = useState(false);

  const sendMessage = async (value = message) => {
    const trimmedValue = value.trim();

    if (!trimmedValue || isSending) return;

    setMessages((previous) => [
      ...previous,
      { id: Date.now(), role: "user", content: trimmedValue },
    ]);
    setMessage("");
    setIsSending(true);

    try {
      const response = await askNutritionAssistant(trimmedValue);

      setMessages((previous) => [
        ...previous,
        {
          id: Date.now() + 1,
          role: "assistant",
          content: response.answer,
          products: response.products ?? [],
        },
      ]);
    } catch (error) {
      const apiMessage = (
        error as { response?: { data?: { message?: string } } }
      )?.response?.data?.message;

      setMessages((previous) => [
        ...previous,
        {
          id: Date.now() + 1,
          role: "assistant",
          content:
            apiMessage ??
            "Beslenme asistanına şu anda ulaşılamıyor. Lütfen bağlantınızı kontrol edip tekrar deneyin.",
        },
      ]);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <main
      dir="ltr"
      className="min-h-screen bg-[#f7f9f6] px-4 py-8 text-slate-800"
    >
      <div className="mx-auto flex max-w-6xl flex-col gap-7">
        <header className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-green-700 text-white">
              <Leaf size={25} />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900">
                Pazora <span className="text-green-700">Nutrition AI</span>
              </h1>
              <p className="text-sm text-slate-500">
                Alışveriş ve beslenme için akıllı asistanınız
              </p>
            </div>
          </div>

          <span className="flex items-center gap-2 rounded-full border border-green-100 bg-white px-4 py-2 text-xs font-medium text-green-700">
            <span className="h-2 w-2 rounded-full bg-green-500" />
            Beslenme Asistanınız
          </span>
        </header>

        <section className="flex min-h-170 flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 px-6 py-5">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-50 text-green-700">
                <Bot size={23} />
              </div>
              <div>
                <h2 className="font-semibold text-slate-900">
                  Pazora Beslenme Asistanı
                </h2>
                <p className="text-xs text-slate-500">
                  Ürünler, besin değerleri ve akıllı alışveriş hakkında sorun
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-1 flex-col overflow-y-auto p-6">
            {messages.length === 0 ? (
              <div className="m-auto flex w-full max-w-2xl flex-col items-center py-12 text-center">
                <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-3xl bg-green-50 text-green-700">
                  <Sparkles size={36} />
                </div>
                <h2 className="mb-3 text-2xl font-bold text-slate-900">
                  Pazora AI'ya Hoş Geldiniz
                </h2>
                <p className="mb-9 max-w-lg text-sm leading-7 text-slate-500">
                  Ne aradığınızı söyleyin. Pazora ürün kataloğundaki mevcut
                  verilere dayanarak besin değerlerini karşılaştırmanıza ve
                  ihtiyaçlarınıza uygun ürünleri keşfetmenize yardımcı olayım.
                </p>
                <div className="grid w-full gap-3 sm:grid-cols-2">
                  {suggestions.map((suggestion) => (
                    <button
                      key={suggestion}
                      type="button"
                      disabled={isSending}
                      onClick={() => void sendMessage(suggestion)}
                      className="rounded-2xl border border-slate-200 p-4 text-left text-sm text-slate-600 transition hover:border-green-300 hover:bg-green-50 hover:text-green-800 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <MessageCircle
                        size={17}
                        className="mb-3 text-green-700"
                      />
                      {suggestion}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
                {messages.map((item) => (
                  <div
                    key={item.id}
                    className={`flex gap-3 ${
                      item.role === "user" ? "flex-row-reverse" : ""
                    }`}
                  >
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                        item.role === "assistant"
                          ? "bg-green-50 text-green-700"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {item.role === "assistant" ? (
                        <Bot size={19} />
                      ) : (
                        <User size={19} />
                      )}
                    </div>
                    <div className="flex min-w-0 max-w-[85%] flex-col gap-3">
                      <div
                        className={`whitespace-pre-wrap rounded-2xl px-5 py-3 text-sm leading-7 ${
                          item.role === "assistant"
                            ? "bg-slate-50 text-slate-700"
                            : "bg-green-700 text-white"
                        }`}
                      >
                        {item.content}
                      </div>
                      {item.role === "assistant" &&
                        item.products &&
                        item.products.length > 0 && (
                          <div className="flex flex-col gap-3">
                            <p className="text-xs font-semibold text-slate-600">
                              Katalogdan bulunan ürünler ({item.products.length})
                            </p>
                            {item.products.map((product) => (
                              <NutritionProductCard
                                key={product.productId}
                                product={product}
                              />
                            ))}
                          </div>
                        )}
                    </div>
                  </div>
                ))}

                {isSending && (
                  <div className="flex items-center gap-3 text-sm text-slate-500">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-green-50 text-green-700">
                      <Bot size={19} />
                    </div>
                    <div className="flex items-center gap-2 rounded-2xl bg-slate-50 px-5 py-3">
                      <LoaderCircle size={16} className="animate-spin" />
                      Yanıt hazırlanıyor...
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="border-t border-slate-100 bg-white p-5">
            <div className="mx-auto max-w-3xl">
              <div className="flex items-end gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-3 transition focus-within:border-green-500 focus-within:bg-white">
                <textarea
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" && !event.shiftKey) {
                      event.preventDefault();
                      void sendMessage();
                    }
                  }}
                  placeholder="Beslenme veya ürünler hakkında sorunuzu yazın..."
                  rows={2}
                  maxLength={2000}
                  disabled={isSending}
                  className="max-h-32 min-h-12 flex-1 resize-none bg-transparent py-2 text-sm outline-none placeholder:text-slate-400 disabled:opacity-60"
                />
                <button
                  type="button"
                  onClick={() => void sendMessage()}
                  disabled={!message.trim() || isSending}
                  aria-label="Mesaj gönder"
                  className="mb-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-green-700 text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {isSending ? (
                    <LoaderCircle size={20} className="animate-spin" />
                  ) : (
                    <ArrowUp size={20} />
                  )}
                </button>
              </div>
              <p className="mt-3 text-center text-[11px] text-slate-400">
                Besin değerleri yalnızca katalogda doğrulanmış ürün verileri
                üzerinden sunulur.
              </p>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}