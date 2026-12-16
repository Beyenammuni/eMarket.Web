
import { useState } from "react";
import {
  ArrowUp,
  Bot,
  Leaf,
  MessageCircle,
  Plus,
  Sparkles,
  User,
} from "lucide-react";

type Message = {
  id: number;
  role: "assistant" | "user";
  content: string;
};

const suggestions = [
  "Protein açısından zengin ürünler arıyorum",
  "Şekeri düşük ürünleri bul",
  "Haftalık beslenme sepeti hazırlamama yardım et",
  "Bu ürünlerin besin değerleri arasındaki farklar neler?",
];

export default function NutritionAiPage() {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);

  const sendMessage = () => {
    const value = message.trim();

    if (!value) return;

    setMessages((previous) => [
      ...previous,
      {
        id: Date.now(),
        role: "user",
        content: value,
      },
    ]);

    setMessage("");
  };

  return (
    <main
      dir="ltr"
      className="min-h-screen bg-[#f7f9f6] px-4 py-8 text-slate-800"
    >
      <div className="mx-auto flex max-w-6xl flex-col gap-7">
        {/* Header */}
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

        {/* Chat Container */}
        <section className="flex min-h-170 flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">

          {/* Chat Header */}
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

          {/* Messages */}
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
                  Ne aradığınızı söyleyin. Mevcut ürün verilerine dayanarak
                  besin değerlerini karşılaştırmanıza ve ihtiyaçlarınıza
                  uygun ürünleri keşfetmenize yardımcı olayım.
                </p>

                {/* Suggestions */}
                <div className="grid w-full gap-3 sm:grid-cols-2">
                  {suggestions.map((suggestion) => (
                    <button
                      key={suggestion}
                      onClick={() => setMessage(suggestion)}
                      className="rounded-2xl border border-slate-200 p-4 text-left text-sm text-slate-600 transition hover:border-green-300 hover:bg-green-50 hover:text-green-800"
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

                    <div
                      className={`max-w-[85%] rounded-2xl px-5 py-3 text-sm leading-7 ${
                        item.role === "assistant"
                          ? "bg-slate-50 text-slate-700"
                          : "bg-green-700 text-white"
                      }`}
                    >
                      {item.content}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Message Input */}
          <div className="border-t border-slate-100 bg-white p-5">
            <div className="mx-auto max-w-3xl">
              <div className="flex items-end gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-3 transition focus-within:border-green-500 focus-within:bg-white">
                <button
                  type="button"
                  aria-label="Dosya ekle"
                  className="mb-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-slate-400 transition hover:bg-white hover:text-green-700"
                >
                  <Plus size={20} />
                </button>

                <textarea
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" && !event.shiftKey) {
                      event.preventDefault();
                      sendMessage();
                    }
                  }}
                  placeholder="Beslenme veya ürünler hakkında sorunuzu yazın..."
                  rows={2}
                  className="max-h-32 min-h-12 flex-1 resize-none bg-transparent py-2 text-sm outline-none placeholder:text-slate-400"
                />

                <button
                  type="button"
                  onClick={sendMessage}
                  disabled={!message.trim()}
                  aria-label="Mesaj gönder"
                  className="mb-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-green-700 text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ArrowUp size={20} />
                </button>
              </div>

              <p className="mt-3 text-center text-[11px] text-slate-400">
                Besin bilgilerinin ürün verileri ve kaynakları üzerinden
                doğrulanması gerekebilir.
              </p>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
