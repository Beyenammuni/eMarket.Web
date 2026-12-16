
import { useState } from "react";
import {
  Bot,
  X,
  Send,
  Sparkles,
  MessageCircle,
} from "lucide-react";

import { askNutritionAssistant } from "../../api/nutrition-ai.api";
import { askShoppingAssistant } from "../../api/shopping-ai.api";
import { askMerchantAssistant } from "../../api/merchant-ai.api";

export type AiAssistantMode =
  | "nutrition"
  | "shopping"
  | "merchant";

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

  merchant: {
    title: "Merchant AI",
    subtitle: "İşletme asistanınız",
    welcome:
      "Merhaba! Mağazanızın satışları, stokları, ürün performansı ve işletme yönetimi hakkında size yardımcı olabilirim.",
  },
};

export default function FloatingAiAssistant({
  mode,
  contextName,
}: FloatingAiAssistantProps) {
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

    setMessages((previous) => [
      ...previous,
      {
        role: "user",
        content: text,
      },
    ]);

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

        case "merchant": {
          const response = await askMerchantAssistant(text);
          answer = response.answer;
          break;
        }

        default: {
          throw new Error("Unsupported AI assistant mode.");
        }
      }

      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          content: answer,
        },
      ]);
    } catch (err) {
      console.error(`${mode} AI error:`, err);

      setError(
        "Mesajınız gönderilemedi. Lütfen tekrar deneyin."
      );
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
          className="fixed bottom-24 right-5 z-100 flex h-130 w-95 max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xl"
          aria-label={config.title}
        >
          {/* Header */}
          <header className="flex items-center justify-between bg-gray-950 px-5 py-4 text-white">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600">
                <Sparkles size={20} />
              </div>

              <div>
                <h3 className="font-semibold">
                  {config.title}
                </h3>

                <p className="text-xs text-gray-300">
                  {contextName
                    ? `${config.subtitle} · ${contextName}`
                    : config.subtitle}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleClose}
              className="rounded-lg p-2 transition hover:bg-white/10"
              aria-label="Close assistant"
            >
              <X size={20} />
            </button>
          </header>

          {/* Messages */}
          <div
            className="flex flex-1 flex-col gap-4 overflow-y-auto bg-gray-50 p-4"
            aria-live="polite"
          >
            {/* Welcome message */}
            <div className="flex items-start gap-2">
              <div className="rounded-xl bg-emerald-100 p-2 text-emerald-700">
                <Bot size={20} />
              </div>

              <div className="max-w-[85%] rounded-2xl rounded-tl-sm bg-white p-3 text-sm text-gray-700 shadow-sm">
                {config.welcome}
              </div>
            </div>

            {/* Conversation */}
            {messages.map((item, index) => (
              <div
                key={index}
                className={`flex ${
                  item.role === "user"
                    ? "justify-end"
                    : "justify-start"
                }`}
              >
                <div
                  className={`max-w-[85%] whitespace-pre-wrap rounded-2xl p-3 text-sm ${
                    item.role === "user"
                      ? "rounded-br-sm bg-emerald-600 text-white"
                      : "rounded-bl-sm bg-white text-gray-700 shadow-sm"
                  }`}
                >
                  {item.content}
                </div>
              </div>
            ))}

            {/* Loading */}
            {isSending && (
              <div className="flex items-center gap-2 text-xs text-gray-500">
                <Sparkles
                  size={14}
                  className="animate-pulse text-emerald-600"
                />
                Pazora AI yanıt hazırlıyor...
              </div>
            )}

            {/* Error */}
            {error && (
              <div
                role="alert"
                className="rounded-lg bg-red-50 p-3 text-xs text-red-600"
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
            className="flex items-center gap-2 border-t border-gray-200 bg-white p-3"
          >
            <input
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              placeholder="Mesajınızı yazın..."
              disabled={isSending}
              maxLength={2000}
              className="min-w-0 flex-1 rounded-xl bg-gray-100 px-4 py-3 text-sm outline-none transition focus:ring-2 focus:ring-emerald-500 disabled:opacity-60"
              aria-label="Your message"
            />

            <button
              type="submit"
              disabled={!message.trim() || isSending}
              className="rounded-xl bg-emerald-600 p-3 text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
              aria-label="Send message"
            >
              <Send size={18} />
            </button>
          </form>
        </section>
      )}

      {/* Floating button */}
      <button
        type="button"
        onClick={() => setIsOpen((previous) => !previous)}
        className="fixed bottom-5 right-5 z-100 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-600 text-white shadow-xl transition hover:scale-105 hover:bg-emerald-700"
        aria-label={
          isOpen ? "Close AI assistant" : "Open AI assistant"
        }
      >
        {isOpen ? (
          <X size={24} />
        ) : (
          <MessageCircle size={24} />
        )}
      </button>
    </>
  );
}
