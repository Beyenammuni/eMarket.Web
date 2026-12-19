import { useState } from "react";
import type { FormEvent } from "react";
import { Bot, Loader2, Send, User } from "lucide-react";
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
    <section className="border border-[#DCE9DF] bg-white">
      <div className="flex items-center gap-3 border-b border-[#EDF2EE] p-5">
        <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#EAF5ED] text-[#176B45]"><Bot size={20}/></span>
        <div><h2 className="font-semibold text-[#173C2B]">Mağaza verileriniz hakkında soru sorun</h2><p className="mt-1 text-xs text-[#82958A]">Yanıtlar yalnızca seçili mağazanın seçili dönem verilerine dayanır.</p></div>
      </div>
      <div aria-live="polite" className="max-h-96 space-y-3 overflow-y-auto p-5">
        {messages.length === 0 && <p className="text-sm text-[#82958A]">Örnek: “En çok satan ürünlerime göre hangi ürünleri yeniden sipariş etmeliyim?”</p>}
        {messages.map((message, index) => <div key={index} className={`flex gap-2 ${message.role === "user" ? "justify-end" : "justify-start"}`}>
          {message.role === "assistant" && <span className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#EAF5ED] text-[#176B45]"><Bot size={15}/></span>}
          <p className={`max-w-[85%] whitespace-pre-wrap rounded-xl px-4 py-3 text-sm leading-6 ${message.role === "user" ? "bg-[#176B45] text-white" : "bg-[#F4F8F5] text-[#365443]"}`}>{message.content}</p>
          {message.role === "user" && <span className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#EEF1EF] text-[#53685A]"><User size={15}/></span>}
        </div>)}
        {sending && <div className="flex items-center gap-2 text-xs text-[#82958A]"><Loader2 size={14} className="animate-spin"/> Verileriniz değerlendiriliyor…</div>}
      </div>
      {error && <p role="alert" className="mx-5 mb-3 text-sm text-red-700">{error}</p>}
      <form onSubmit={handleSubmit} className="flex flex-col gap-2 border-t border-[#EDF2EE] p-4 sm:flex-row">
        <label className="sr-only" htmlFor="merchant-ai-question">Sorunuz</label>
        <textarea id="merchant-ai-question" value={question} onChange={event => setQuestion(event.target.value)} maxLength={1000} rows={2} placeholder="Mağazanız hakkında bir soru yazın…" className="min-h-12 flex-1 resize-y border border-[#DCE7DF] px-3 py-2.5 text-sm outline-none focus:border-[#27805A]" />
        <button type="submit" disabled={!question.trim() || sending} className="inline-flex items-center justify-center gap-2 self-end bg-[#176B45] px-5 py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"><Send size={15}/> Gönder</button>
      </form>
      <p className="px-5 pb-4 text-[11px] text-[#91A096]">En fazla 1000 karakter. Konuşma geçmişi bu sayfa oturumu boyunca tutulur; sunucuda kalıcı sohbet kaydı oluşturulmaz.</p>
    </section>
  );
}
