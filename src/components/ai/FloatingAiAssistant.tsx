import { useState } from "react";
import { Bot, MessageCircle, Send, Sparkles, X } from "lucide-react";

import { askNutritionAssistant } from "../../api/nutrition-ai.api";
import { askShoppingAssistant } from "../../api/shopping-ai.api";

export type AiAssistantMode = "nutrition" | "shopping";

interface FloatingAiAssistantProps {
  mode: AiAssistantMode;
  contextName?: string;
}

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

const assistantConfig = {
  nutrition: {
    title: "Nutrition AI",
    subtitle: "Beslenme asistanınız",
    welcome:
      "Merhaba! Ürünlerin besin değerleri ve sağlıklı seçimler konusunda size yardımcı olabilirim.",
  },
  shopping: {
    title: "Shopping AI",
    subtitle: "Akıllı alışveriş asistanınız",
    welcome:
      "Merhaba! İhtiyaçlarınıza, bütçenize ve tercihlerinize uygun ürünleri bulmanıza yardımcı olabilirim.",
  },
};

export default function FloatingAiAssistant({ mode, contextName }: FloatingAiAssistantProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [error, setError] = useState("");

  const config = assistantConfig[mode];

  async function handleSend() {
    const text = message.trim();

    if (!text || isSending) return;

    setMessage("");
    setError("");

    setMessages((previous) => [...previous, { role: "user", content: text }]);

    setIsSending(true);

    try {
      let answer: string;

      switch (mode) {
        case "nutrition": {
          const response = await askNutritionAssistant(text);
          answer = response.answer;
          break;
        }
        case "shopping": {
          const response = await askShoppingAssistant(text);
          answer = response.answer;
          break;
        }
        default: {
          throw new Error("Unsupported AI assistant mode.");
        }
      }

      setMessages((previous) => [...previous, { role: "assistant", content: answer }]);
    } catch (err) {
      console.error(`${mode} AI error:`, err);
      setError("Mesajınız gönderilemedi. Lütfen tekrar deneyin.");
    } finally {
      setIsSending(false);
    }
  }

  function handleClose() {
    setIsOpen(false);
  }

  return (
    <>
      {isOpen && (
        <section
          className="fixed bottom-24 right-5 z-90 flex h-130 w-95 max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-[18px] border border-line bg-paper shadow-pop"
          aria-label={config.title}
        >
          {/* Header */}
          <header className="flex items-center justify-between bg-night-800 px-5 py-4 text-white">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-pine-700">
                <Sparkles size={19} />
              </span>

              <div>
                <h3 className="font-semibold">{config.title}</h3>
                <p className="text-xs text-white/60">
                  {contextName ? `${config.subtitle} · ${contextName}` : config.subtitle}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleClose}
              className="rounded-[10px] p-2 transition-colors hover:bg-white/10"
              aria-label="Asistanı kapat"
            >
              <X size={19} />
            </button>
          </header>

          {/* Messages */}
          <div
            className="scroll-slim flex flex-1 flex-col gap-4 overflow-y-auto bg-mist/60 p-4"
            aria-live="polite"
          >
            {/* Welcome */}
            <div className="flex items-start gap-2">
              <span className="rounded-[10px] bg-pine-100 p-2 text-pine-700">
                <Bot size={18} />
              </span>
              <div className="max-w-[85%] rounded-[14px] rounded-tl-sm bg-paper p-3 text-sm text-ink-soft shadow-soft">
                {config.welcome}
              </div>
            </div>

            {/* Conversation */}
            {messages.map((item, index) => (
              <div
                key={index}
                className={`flex ${item.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] whitespace-pre-wrap rounded-[14px] p-3 text-sm ${
                    item.role === "user"
                      ? "rounded-br-sm bg-pine-700 text-white"
                      : "rounded-bl-sm bg-paper text-ink-soft shadow-soft"
                  }`}
                >
                  {item.content}
                </div>
              </div>
            ))}

            {/* Loading */}
            {isSending && (
              <div className="flex items-center gap-2 text-xs text-ink-muted">
                <Sparkles size={13} className="animate-pulse text-pine-600" />
                Pazora AI yanıt hazırlıyor...
              </div>
            )}

            {/* Error */}
            {error && (
              <div
                role="alert"
                className="rounded-[10px] bg-danger-soft p-3 text-xs text-danger"
              >
                {error}
              </div>
            )}
          </div>

          {/* Input */}
          <form
            onSubmit={(event) => {
              event.preventDefault();
              void handleSend();
            }}
            className="flex items-center gap-2 border-t border-line bg-paper p-3"
          >
            <input
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              placeholder="Mesajınızı yazın..."
              disabled={isSending}
              maxLength={2000}
              className="min-w-0 flex-1 rounded-[10px] bg-mist px-4 py-3 text-sm text-ink outline-none transition-colors placeholder:text-ink-faint focus:ring-2 focus:ring-pine-500/30 disabled:opacity-60"
              aria-label="Mesajınız"
            />

            <button
              type="submit"
              disabled={!message.trim() || isSending}
              className="rounded-[10px] bg-pine-700 p-3 text-white transition-colors hover:bg-pine-800 disabled:cursor-not-allowed disabled:opacity-50"
              aria-label="Mesajı gönder"
            >
              <Send size={17} />
            </button>
          </form>
        </section>
      )}

      {/* Floating button */}
      <button
        type="button"
        onClick={() => setIsOpen((previous) => !previous)}
        className="fixed bottom-5 right-5 z-90 flex h-14 w-14 items-center justify-center rounded-full bg-pine-700 text-white shadow-raised transition-transform hover:scale-105 hover:bg-pine-800"
        aria-label={isOpen ? "AI asistanını kapat" : "AI asistanını aç"}
      >
        {isOpen ? <X size={23} /> : <MessageCircle size={23} />}
      </button>
    </>
  );
}
