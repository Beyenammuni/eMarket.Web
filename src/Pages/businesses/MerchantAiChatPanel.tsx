import { useState } from "react";
import type { FormEvent } from "react";
import { Bot, Send, User } from "lucide-react";
import Button from "../../shared/ui/Button";
import { Banner } from "../../shared/ui/States";
import { askMerchantAiQuestion } from "../../api/merchant-ai.api";

type Message = { role: "user" | "assistant"; content: string };

type Props = {
  businessId: string;
  fromUtc: string;
  toUtc: string;
};

export default function MerchantAiChatPanel({ businessId, fromUtc, toUtc }: Props) {
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const prompt = question.trim();
    if (!prompt || prompt.length > 1000 || sending || !businessId) return;

    setMessages(current => [...current, { role: "user", content: prompt }]);
    setQuestion("");
    setError("");
    setSending(true);

    try {
      const response = await askMerchantAiQuestion(businessId, prompt, fromUtc, toUtc);
      setMessages(current => [...current, { role: "assistant", content: response.answer }]);
    } catch (e) {
      const status = (e as { response?: { status?: number } })?.response?.status;
      setError(status === 403
        ? "Bu mağaza için aktif PRO yetkisi bulunamadı."
        : "Yanıt alınamadı. Lütfen tekrar deneyin.");
    } finally {
      setSending(false);
    }
  }

  return (
    <section className="overflow-hidden rounded-2xl border border-line bg-paper shadow-soft">
      <div className="flex items-center gap-3 border-b border-line p-5">
        <span className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-pine-50 text-pine-700">
          <Bot size={20} aria-hidden="true" />
        </span>
        <div>
          <h2 className="text-[15px] font-bold tracking-tight text-ink">
            Mağaza verileriniz hakkında soru sorun
          </h2>
          <p className="mt-1 text-xs text-ink-muted">
            Yanıtlar yalnızca seçili mağazanın seçili dönem verilerine dayanır.
          </p>
        </div>
      </div>
      <div aria-live="polite" className="scroll-slim flex max-h-96 flex-col gap-3 overflow-y-auto p-5">
        {messages.length === 0 && (
          <p className="text-sm text-ink-muted">
            Örnek: "En çok satan ürünlerime göre hangi ürünleri yeniden sipariş etmeliyim?"
          </p>
        )}
        {messages.map((message, index) => (
          <div key={index} className={`flex gap-2 ${message.role === "user" ? "justify-end" : "justify-start"}`}>
            {message.role === "assistant" && (
              <span className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-pine-50 text-pine-700">
                <Bot size={15} aria-hidden="true" />
              </span>
            )}
            <p className={`max-w-[85%] whitespace-pre-wrap rounded-[12px] px-4 py-3 text-sm leading-6 ${
              message.role === "user" ? "bg-pine-700 text-white" : "bg-mist text-ink-soft"
            }`}>
              {message.content}
            </p>
            {message.role === "user" && (
              <span className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-mist-deep text-ink-muted">
                <User size={15} aria-hidden="true" />
              </span>
            )}
          </div>
        ))}
        {sending && (
          <div className="flex items-center gap-2 text-xs text-ink-muted">
            <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-pine-600 border-r-transparent" />
            Verileriniz değerlendiriliyor…
          </div>
        )}
      </div>
      {error && <div className="mx-5 mb-3"><Banner tone="danger">{error}</Banner></div>}
      <form onSubmit={handleSubmit} className="flex flex-col gap-2 border-t border-line p-4 sm:flex-row">
        <label className="sr-only" htmlFor="merchant-ai-question">Sorunuz</label>
        <textarea
          id="merchant-ai-question"
          value={question}
          onChange={event => setQuestion(event.target.value)}
          maxLength={1000}
          rows={2}
          placeholder="Mağazanız hakkında bir soru yazın…"
          className="min-h-12 flex-1 resize-y rounded-[10px] border border-line bg-paper px-3 py-2.5 text-sm text-ink placeholder:text-ink-faint outline-none transition-colors focus:border-pine-500 focus:ring-4 focus:ring-pine-500/10"
        />
        <Button
          type="submit"
          icon={<Send size={15} />}
          disabled={!question.trim() || sending}
          loading={sending}
          className="self-end"
        >
          Gönder
        </Button>
      </form>
      <p className="px-5 pb-4 text-[11px] text-ink-faint">
        En fazla 1000 karakter. Konuşma geçmişi bu sayfa oturumu boyunca tutulur; sunucuda kalıcı sohbet kaydı oluşturulmaz.
      </p>
    </section>
  );
}
