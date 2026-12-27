import { useRef, useState } from "react";
import {
  ArrowUp,
  Bot,
  Leaf,
  LoaderCircle,
  MessageCircle,
  PackageSearch,
  Sparkles,
  User,
} from "lucide-react";
import { askNutritionAssistant, type NutritionProduct } from "../../api/nutrition-ai.api";
import PageMotion from "../../components/animations/PageMotion";
import Badge from "../../shared/ui/Badge";
import { formatMoney } from "../../shared/lib/format";

type Message = {
  id: number;
  role: "assistant" | "user";
  content: string;
  products?: NutritionProduct[];
};

const SUGGESTIONS = [
  "Protein açısından zengin ürünler arıyorum",
  "Şekeri düşük ürünleri bul",
  "Haftalık beslenme sepeti hazırlamama yardım et",
  "Bu ürünlerin besin değerleri arasındaki farklar neler?",
];

function NutritionValue({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-ink-faint">{label}</p>
      <p className="font-semibold text-ink-soft tabular-nums">{value}</p>
    </div>
  );
}

function NutritionProductCard({ product }: { product: NutritionProduct }) {
  const hasVerifiedNutrition =
    product.hasNutritionData &&
    product.isNutritionDataVerified &&
    Boolean(product.measurementBasis);

  return (
    <article className="overflow-hidden rounded-[16px] border border-line bg-paper shadow-soft">
      <div className="flex gap-4 p-4">
        <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-[12px] bg-mist-deep">
          {product.imageUrl ? (
            <img
              src={product.imageUrl}
              alt={product.name}
              loading="lazy"
              className="h-full w-full object-cover"
            />
          ) : (
            <PackageSearch className="text-ink-faint" size={28} />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <h3 className="font-semibold text-ink">{product.name}</h3>
            {hasVerifiedNutrition ? (
              <Badge tone="pine">Doğrulanmış</Badge>
            ) : (
              <Badge tone="neutral">Doğrulanmamış</Badge>
            )}
          </div>
          <p className="mt-1 text-sm font-bold text-pine-700 tabular-nums">
            {formatMoney(product.price)}
          </p>
          <p className="mt-1 text-xs text-ink-muted tabular-nums">
            {product.stockQuantity > 0 ? `Stokta: ${product.stockQuantity}` : "Stokta yok"}
          </p>
          {product.dietaryClassifications.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {product.dietaryClassifications.map((item) => (
                <span
                  key={item}
                  className="rounded-full bg-pine-50 px-2 py-1 text-[10px] font-medium text-pine-700"
                >
                  {item}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {hasVerifiedNutrition && (
        <div className="border-t border-line bg-mist/50 px-4 py-3">
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-ink-soft">Doğrulanmış besin değerleri</span>
            <span className="text-[10px] text-ink-faint">{product.measurementBasis}</span>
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
            {product.fat !== null && <NutritionValue label="Yağ" value={`${product.fat} g`} />}
            {product.salt !== null && <NutritionValue label="Tuz" value={`${product.salt} g`} />}
            {product.fiber !== null && <NutritionValue label="Lif" value={`${product.fiber} g`} />}
          </div>
          {product.dataSource && (
            <p className="mt-2 text-[10px] text-ink-faint">Veri kaynağı: {product.dataSource}</p>
          )}
        </div>
      )}

      {product.allergens.length > 0 && (
        <div className="border-t border-line px-4 py-2 text-xs text-warn">
          Alerjen bilgisi: {product.allergens.join(", ")}
        </div>
      )}
    </article>
  );
}

export default function NutritionAiPage() {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [isSending, setIsSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement | null>(null);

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
      requestAnimationFrame(() => bottomRef.current?.scrollIntoView({ behavior: "smooth" }));
    }
  };

  return (
    <PageMotion className="mx-auto flex w-full max-w-6xl flex-col gap-6">
      {/* Header */}
      <header className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-[16px] bg-pine-700 text-white">
            <Leaf size={24} />
          </span>
          <div>
            <h1 className="text-xl font-extrabold tracking-tight text-ink">
              Pazora <span className="text-pine-700">Nutrition AI</span>
            </h1>
            <p className="text-[13px] text-ink-muted">
              Alışveriş ve beslenme için akıllı asistanınız
            </p>
          </div>
        </div>

        <Badge tone="pine" dot className="hidden sm:inline-flex">
          Beslenme Asistanınız
        </Badge>
      </header>

      {/* Chat */}
      <section className="flex min-h-160 flex-col overflow-hidden rounded-[20px] border border-line bg-paper shadow-soft">
        <div className="border-b border-line px-6 py-5">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-[12px] bg-pine-50 text-pine-700">
              <Bot size={22} />
            </span>
            <div>
              <h2 className="font-bold tracking-tight text-ink">Pazora Beslenme Asistanı</h2>
              <p className="text-xs text-ink-muted">
                Ürünler, besin değerleri ve akıllı alışveriş hakkında sorun
              </p>
            </div>
          </div>
        </div>

        <div className="scroll-slim flex flex-1 flex-col overflow-y-auto p-6">
          {messages.length === 0 ? (
            <div className="m-auto flex w-full max-w-2xl flex-col items-center py-12 text-center">
              <span className="mb-6 flex h-20 w-20 items-center justify-center rounded-[24px] bg-pine-50 text-pine-700">
                <Sparkles size={34} />
              </span>
              <h2 className="mb-3 text-2xl font-extrabold tracking-tight text-ink">
                Pazora AI'ya Hoş Geldiniz
              </h2>
              <p className="mb-9 max-w-lg text-sm leading-7 text-ink-muted">
                Ne aradığınızı söyleyin. Pazora ürün kataloğundaki mevcut verilere dayanarak
                besin değerlerini karşılaştırmanıza ve ihtiyaçlarınıza uygun ürünleri keşfetmenize
                yardımcı olayım.
              </p>
              <div className="grid w-full gap-3 sm:grid-cols-2">
                {SUGGESTIONS.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    disabled={isSending}
                    onClick={() => void sendMessage(suggestion)}
                    className="rounded-[14px] border border-line p-4 text-left text-sm text-ink-soft transition-colors hover:border-pine-300 hover:bg-pine-50 hover:text-pine-800 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <MessageCircle size={16} className="mb-3 text-pine-700" />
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
                  className={`flex gap-3 ${item.role === "user" ? "flex-row-reverse" : ""}`}
                >
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] ${
                      item.role === "assistant"
                        ? "bg-pine-50 text-pine-700"
                        : "bg-mist-deep text-ink-muted"
                    }`}
                  >
                    {item.role === "assistant" ? <Bot size={18} /> : <User size={18} />}
                  </span>
                  <div className="flex min-w-0 max-w-[85%] flex-col gap-3">
                    <div
                      className={`whitespace-pre-wrap rounded-[14px] px-5 py-3 text-sm leading-7 ${
                        item.role === "assistant"
                          ? "bg-mist text-ink-soft"
                          : "bg-pine-700 text-white"
                      }`}
                    >
                      {item.content}
                    </div>
                    {item.role === "assistant" && item.products && item.products.length > 0 && (
                      <div className="flex flex-col gap-3">
                        <p className="text-xs font-semibold text-ink-muted tabular-nums">
                          Katalogdan bulunan ürünler ({item.products.length})
                        </p>
                        {item.products.map((product) => (
                          <NutritionProductCard key={product.productId} product={product} />
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}

              {isSending && (
                <div className="flex items-center gap-3 text-sm text-ink-muted">
                  <span className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-pine-50 text-pine-700">
                    <Bot size={18} />
                  </span>
                  <div className="flex items-center gap-2 rounded-[14px] bg-mist px-5 py-3">
                    <LoaderCircle size={15} className="animate-spin" />
                    Yanıt hazırlanıyor...
                  </div>
                </div>
              )}
              <div ref={bottomRef} />
            </div>
          )}
        </div>

        {/* Composer */}
        <div className="border-t border-line bg-paper p-5">
          <div className="mx-auto max-w-3xl">
            <div className="flex items-end gap-3 rounded-[14px] border border-line bg-mist/60 p-3 transition-colors focus-within:border-pine-500 focus-within:bg-paper">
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
                aria-label="Mesajınız"
                className="max-h-32 min-h-12 flex-1 resize-none bg-transparent py-2 text-sm text-ink outline-none placeholder:text-ink-faint disabled:opacity-60"
              />
              <button
                type="button"
                onClick={() => void sendMessage()}
                disabled={!message.trim() || isSending}
                aria-label="Mesaj gönder"
                className="mb-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-pine-700 text-white transition-colors hover:bg-pine-800 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {isSending ? (
                  <LoaderCircle size={19} className="animate-spin" />
                ) : (
                  <ArrowUp size={19} />
                )}
              </button>
            </div>
            <p className="mt-3 text-center text-[11px] text-ink-faint">
              Besin değerleri yalnızca katalogda doğrulanmış ürün verileri üzerinden sunulur.
            </p>
          </div>
        </div>
      </section>
    </PageMotion>
  );
}
