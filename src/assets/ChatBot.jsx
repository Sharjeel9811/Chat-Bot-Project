import { ArrowDown, Bot, MessageCircle, SendHorizontal } from "lucide-react";
import { useState } from "react";

const ChatBot = () => {
  const [chatHistory, setChatHistory] = useState([]);
  const [input, setInput] = useState("");
  const [isThinking, setIsThinking] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  const getBotReply = async (message) => {
    const apiKey = import.meta.env.VITE_GEMINI_API_KEY;

    if (!apiKey) {
      return "Missing API key. Add VITE_GEMINI_API_KEY in .env";
    }

    const maxRetries = 3;
    let lastError = "API request failed.";

    for (let attempt = 0; attempt <= maxRetries; attempt += 1) {
      try {
        const response = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              contents: [{ parts: [{ text: message }] }],
            }),
          }
        );

        if (response.ok) {
          const data = await response.json();
          return (
            data?.candidates?.[0]?.content?.parts?.[0]?.text ||
            "No response generated."
          );
        }

        const errorText = await response.text();
        lastError = `API error ${response.status}: ${errorText}`;

        if (response.status !== 429) {
          return lastError;
        }

        if (attempt < maxRetries) {
          const retryAfterHeader = response.headers.get("retry-after");
          const retryAfterMs = retryAfterHeader
            ? Number.parseInt(retryAfterHeader, 10) * 1000
            : 0;
          const backoffMs = Math.min(1000 * 2 ** attempt, 8000);
          const waitMs = Math.max(retryAfterMs, backoffMs);
          await sleep(waitMs);
          continue;
        }
      } catch {
        lastError = "Network error. Please check internet and try again.";
        break;
      }
    }

    return `${lastError} Please retry in 20-30 seconds.`;
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();

    const userMessage = input.trim();
    if (!userMessage) return;

    setChatHistory((prev) => [...prev, { type: "user", text: userMessage }]);
    setInput("");
    setIsThinking(true);

    try {
      const [botReply] = await Promise.all([
        getBotReply(userMessage),
        sleep(1200),
      ]);

      setChatHistory((prev) => [...prev, { type: "bot", text: botReply }]);
    } catch {
      setChatHistory((prev) => [
        ...prev,
        { type: "bot", text: "Something went wrong." },
      ]);
    } finally {
      setIsThinking(false);
    }
  };

  return (
    <>
      {/* Floating Chat Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 bg-slate-800 text-white p-4 rounded-full shadow-lg hover:bg-slate-700 transition"
        >
          <MessageCircle size={26} />
        </button>
      )}

      {/* Chatbot Container */}
      {isOpen && (
        <section className="fixed bottom-6 right-6 w-80 h-125 bg-white border border-slate-200 rounded-2xl shadow-xl flex flex-col overflow-hidden">

          {/* Header */}
          <header className="bg-slate-800 text-white px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Bot size={20} />
              <h1 className="font-semibold">ChatBot</h1>
            </div>

            <button
              onClick={() => setIsOpen(false)}
              className="p-1 rounded hover:bg-slate-700"
            >
              <ArrowDown size={18} />
            </button>
          </header>

          {/* Messages */}
          <main className="flex-1 bg-slate-50 p-4 space-y-3 overflow-y-auto">

            <p className="bg-slate-700 text-white rounded-2xl rounded-tl-sm px-3 py-2 w-fit max-w-[80%]">
              Hey there! How can I help you today?
            </p>

            {chatHistory.map((message, index) => (
              <p
                key={index}
                className={`rounded-2xl px-3 py-2 w-fit max-w-[80%] ${
                  message.type === "user"
                    ? "bg-white border border-slate-200 rounded-tr-sm ml-auto text-slate-700"
                    : "bg-slate-700 text-white rounded-tl-sm"
                }`}
              >
                {message.text}
              </p>
            ))}

            {isThinking && (
              <div className="bg-slate-700 text-white rounded-2xl rounded-tl-sm px-3 py-2 w-fit">
                <span className="inline-flex gap-1">
                  <span className="w-2 h-2 bg-white rounded-full animate-bounce"></span>
                  <span
                    className="w-2 h-2 bg-white rounded-full animate-bounce"
                    style={{ animationDelay: "0.2s" }}
                  ></span>
                  <span
                    className="w-2 h-2 bg-white rounded-full animate-bounce"
                    style={{ animationDelay: "0.4s" }}
                  ></span>
                </span>
              </div>
            )}
          </main>

          {/* Input */}
          <footer className="border-t border-slate-200 bg-white p-3">
            <form
              onSubmit={handleFormSubmit}
              className="flex items-center gap-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Type your message..."
                className="flex-1 border border-slate-300 rounded-full px-4 py-2 text-sm outline-none focus:border-slate-500"
              />

              <button
                type="submit"
                disabled={isThinking}
                className="bg-slate-800 text-white p-2.5 rounded-full hover:bg-slate-700 transition disabled:opacity-60 disabled:cursor-not-allowed"
              >
                <SendHorizontal size={16} />
              </button>
            </form>
          </footer>
        </section>
      )}
    </>
  );
};

export default ChatBot;
