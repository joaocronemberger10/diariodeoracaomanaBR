import { useEffect, useRef, useState } from "react";
import { Send, X, Loader2, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { ATTENDANTS, getAttendantByName, type Attendant } from "@/lib/attendants";

type Msg = { role: "user" | "assistant"; content: string };

function renderAssistant(text: string) {
  // Strip **bold** markers.
  const cleaned = text.replace(/\*\*(.*?)\*\*/g, "$1");
  // Tokenize: markdown links [label](url) OR bare URLs.
  const regex = /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)|(https?:\/\/[^\s)]+)/g;
  const nodes: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let key = 0;
  const linkStyle = { color: "#c44569", textDecoration: "underline", fontWeight: 600, wordBreak: "break-all" as const };
  while ((match = regex.exec(cleaned)) !== null) {
    if (match.index > lastIndex) nodes.push(<span key={key++}>{cleaned.slice(lastIndex, match.index)}</span>);
    const url = match[2] ?? match[3]!;
    const label = match[1] ?? url;
    nodes.push(
      <a key={key++} href={url} target="_blank" rel="noopener noreferrer" style={linkStyle}>
        {label}
      </a>,
    );
    lastIndex = match.index + match[0].length;
  }
  if (lastIndex < cleaned.length) nodes.push(<span key={key++}>{cleaned.slice(lastIndex)}</span>);
  return nodes;
}

const WHATSAPP_URL =
  "https://wa.me/5511992268136?text=Olá!%20Tenho%20uma%20dúvida%20sobre%20o%20Diário%20de%20Oração%20Maná%20🙏";

const STORAGE_KEY = "mana-attendant";

function loadOrPickAttendant(): Attendant {
  if (typeof window === "undefined") return ATTENDANTS[0];
  try {
    const stored = window.sessionStorage.getItem(STORAGE_KEY);
    if (stored) return getAttendantByName(stored);
  } catch {
    // ignore
  }
  const picked = ATTENDANTS[Math.floor(Math.random() * ATTENDANTS.length)];
  try {
    window.sessionStorage.setItem(STORAGE_KEY, picked.name);
  } catch {
    // ignore
  }
  return picked;
}

function buildWelcome(name: string): Msg {
  return {
    role: "assistant",
    content: `Olá, que bênção te ver por aqui! 🌿 Sou a ${name}, assistente do Diário Maná. Posso tirar suas dúvidas sobre o diário, o acesso após a compra ou os métodos A.C.T.S. e S.O.A.P. Como posso te ajudar?`,
  };
}

export function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [attendant] = useState<Attendant>(() => loadOrPickAttendant());
  const [messages, setMessages] = useState<Msg[]>([]);

  useEffect(() => {
    setMessages([buildWelcome(attendant.name)]);
  }, [attendant.name]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [mobileKeyboardOffset, setMobileKeyboardOffset] = useState(0);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, loading]);

  useEffect(() => {
    if (!open || typeof window === "undefined") return;

    const previousOverflow = document.body.style.overflow;
    const previousBodyPosition = document.body.style.position;
    const previousBodyTop = document.body.style.top;
    const previousBodyLeft = document.body.style.left;
    const previousBodyRight = document.body.style.right;
    const previousBodyWidth = document.body.style.width;
    const previousHtmlOverflow = document.documentElement.style.overflow;
    const scrollY = window.scrollY;

    if (window.innerWidth < 640) {
      document.body.style.position = "fixed";
      document.body.style.top = `-${scrollY}px`;
      document.body.style.left = "0";
      document.body.style.right = "0";
      document.body.style.width = "100%";
      document.documentElement.style.overflow = "hidden";
    }

    document.body.style.overflow = "hidden";

    const syncViewport = () => {
      const viewportHeight = window.visualViewport?.height ?? window.innerHeight;
      document.documentElement.style.setProperty("--mana-vh", `${viewportHeight * 0.01}px`);

      if (window.innerWidth >= 640) {
        setMobileKeyboardOffset(0);
        return;
      }

      const viewport = window.visualViewport;
      const keyboardInset = viewport
        ? Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop)
        : 0;

      setMobileKeyboardOffset(keyboardInset);
    };

    syncViewport();

    const viewport = window.visualViewport;
    viewport?.addEventListener("resize", syncViewport);
    viewport?.addEventListener("scroll", syncViewport);
    window.addEventListener("resize", syncViewport);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.body.style.position = previousBodyPosition;
      document.body.style.top = previousBodyTop;
      document.body.style.left = previousBodyLeft;
      document.body.style.right = previousBodyRight;
      document.body.style.width = previousBodyWidth;
      document.documentElement.style.overflow = previousHtmlOverflow;
      viewport?.removeEventListener("resize", syncViewport);
      viewport?.removeEventListener("scroll", syncViewport);
      window.removeEventListener("resize", syncViewport);
      setMobileKeyboardOffset(0);
      if (window.innerWidth < 640) {
        window.scrollTo({ top: scrollY, behavior: "instant" as ScrollBehavior });
      }
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;

    const timer = window.setTimeout(() => {
      inputRef.current?.focus({ preventScroll: true });
    }, 60);

    return () => window.clearTimeout(timer);
  }, [open]);

  async function send() {
    const text = input.trim();
    if (!text || loading) return;
    const next: Msg[] = [...messages, { role: "user", content: text }];
    setMessages(next);
    setInput("");
    inputRef.current?.blur();
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next, assistantName: attendant.name }),
      });

      if (!res.ok || !res.body) {
        const errText = await res.text().catch(() => "");
        setMessages((m) => [
          ...m,
          {
            role: "assistant",
            content:
              errText ||
              "Tive um problema para responder agora. Por favor, tente novamente ou fale conosco pelo WhatsApp.",
          },
        ]);
        return;
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buf = "";
      let assistant = "";
      setMessages((m) => [...m, { role: "assistant", content: "" }]);

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buf += decoder.decode(value, { stream: true });
        const parts = buf.split("\n\n");
        buf = parts.pop() ?? "";
        for (const part of parts) {
          for (const line of part.split("\n")) {
            if (!line.startsWith("data:")) continue;
            const data = line.slice(5).trim();
            if (!data || data === "[DONE]") continue;
            try {
              const json = JSON.parse(data);
              const delta = json.choices?.[0]?.delta?.content;
              if (delta) {
                assistant += delta;
                setMessages((m) => {
                  const copy = m.slice();
                  copy[copy.length - 1] = { role: "assistant", content: assistant };
                  return copy;
                });
              }
            } catch {
              // ignore
            }
          }
        }
      }
    } catch {
      setMessages((m) => [
        ...m,
        {
          role: "assistant",
          content:
            "Tive um problema de conexão. Por favor, tente novamente ou fale conosco pelo WhatsApp.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      {!open && (
        <button
          onClick={() => setOpen(true)}
          className="fixed right-4 z-50 flex items-center gap-1.5 rounded-full px-4 py-2.5 text-[13px] font-semibold text-white shadow-2xl transition-transform hover:scale-105 animate-pulse sm:bottom-5 sm:right-5 sm:gap-2 sm:px-5 sm:py-3 sm:text-sm"
          style={{
            background: "linear-gradient(135deg, #e8a598, #f5c9b8)",
            boxShadow: "0 10px 30px -10px rgba(232, 165, 152, 0.6)",
            bottom: "calc(96px + env(safe-area-inset-bottom))",
          }}
          aria-label="Abrir chat"
        >
          <Sparkles className="h-4 w-4" />
          Falar com a Maná
        </button>
      )}

      {open && (
        <div
          className={cn(
            "fixed z-50 flex flex-col overflow-hidden shadow-2xl",
            "inset-x-0 bottom-0 h-[88vh] rounded-t-3xl",
            "sm:inset-auto sm:bottom-5 sm:right-5 sm:h-[620px] sm:w-[400px] sm:rounded-3xl",
          )}
          style={{
            background: "#fff",
            border: "1px solid #f3e7e1",
            color: "#3a2a25",
            boxShadow: "0 25px 60px -12px rgba(120,70,60,0.22)",
            ...(typeof window !== "undefined" && window.innerWidth < 640
              ? {
                  left: "8px",
                  right: "8px",
                  top: "8px",
                  bottom: "8px",
                  height: "auto",
                  maxHeight: "calc(var(--mana-vh, 1vh) * 100 - 16px)",
                  transform: mobileKeyboardOffset ? `translateY(-${Math.min(mobileKeyboardOffset, 320)}px)` : undefined,
                }
              : {}),
          }}
        >
          <div
            className="flex items-center gap-3 px-4 py-3"
            style={{
              background: "linear-gradient(135deg, #fbe4dc, #fdf1ea)",
              borderBottom: "1px solid #f5e3da",
            }}
          >
            <div
              className="relative flex h-10 w-10 flex-shrink-0 items-center justify-center overflow-hidden rounded-full"
              style={{
                background: "#fad3c4",
                boxShadow: "0 4px 12px -4px rgba(232,165,152,0.5)",
              }}
            >
              <img
                src={attendant.photo}
                alt={attendant.name}
                width={40}
                height={40}
                loading="lazy"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-[15px] font-semibold italic" style={{ color: "#4a3530", fontFamily: "Georgia, 'Times New Roman', serif" }}>
                {attendant.name}
              </div>
              <div className="mt-0.5 flex items-center gap-1.5 text-xs" style={{ color: "#8a6f66" }}>
                <span
                  className="inline-block h-1.5 w-1.5 rounded-full"
                  style={{ background: "#5eba7d", boxShadow: "0 0 0 2px rgba(94,186,125,0.2)" }}
                />
                Online · responde na hora
              </div>
            </div>
            <button
              onClick={() => setOpen(false)}
              className="rounded-full p-1.5 transition-colors hover:bg-black/5"
              style={{ color: "#8a6f66" }}
              aria-label="Fechar chat"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto p-4" style={{ background: "#fdf8f4" }}>
            {messages.map((m, i) => (
              <div
                key={i}
                className={cn("flex", m.role === "user" ? "justify-end" : "justify-start")}
              >
                <div
                  className={cn(
                    "max-w-[85%] whitespace-pre-wrap rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed",
                    m.role === "user" ? "rounded-br-md text-white" : "rounded-bl-md",
                  )}
                  style={
                    m.role === "user"
                      ? {
                          background: "linear-gradient(135deg, #f4b9a8, #f5c9b8)",
                          boxShadow: "0 2px 8px -2px rgba(232,165,152,0.4)",
                        }
                      : {
                          background: "#fff",
                          border: "1px solid #f3e7e1",
                          color: "#3a2a25",
                          boxShadow: "0 1px 3px rgba(120,70,60,0.04)",
                        }
                  }
                >
                  {m.role === "assistant"
                    ? (m.content ? renderAssistant(m.content) : (loading && i === messages.length - 1 ? "…" : ""))
                    : m.content}
                </div>
              </div>
            ))}
            {loading && messages[messages.length - 1]?.role === "user" && (
              <div className="flex justify-start">
                <div
                  className="rounded-2xl rounded-bl-md px-3.5 py-2.5"
                  style={{ background: "#fff", border: "1px solid #f3e7e1" }}
                >
                  <span className="inline-flex gap-1">
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full" style={{ background: "#f4b9a8" }} />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full [animation-delay:0.15s]" style={{ background: "#f4b9a8" }} />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full [animation-delay:0.3s]" style={{ background: "#f4b9a8" }} />
                  </span>
                </div>
              </div>
            )}
          </div>

          <a
            href={WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2.5 text-center text-xs font-medium transition-colors"
            style={{ background: "#fdf1ea", borderTop: "1px solid #f5e3da", color: "#8a6f66" }}
          >
            Prefere falar por WhatsApp? Toque aqui
          </a>

          <div className="flex items-center gap-2 p-3" style={{ background: "#fff", borderTop: "1px solid #f3e7e1" }}>
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  send();
                }
              }}
              placeholder="Digite sua mensagem..."
              className="flex-1 rounded-full px-4 py-2.5 text-base outline-none transition-all sm:text-sm"
              style={{
                background: "#fdf8f4",
                border: "1px solid #f3e7e1",
                color: "#3a2a25",
              }}
              disabled={loading}
            />
            <button
              onClick={send}
              disabled={loading || !input.trim()}
              className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full text-white transition-opacity disabled:opacity-50"
              style={{
                background: "linear-gradient(135deg, #f4b9a8, #e8a598)",
                boxShadow: "0 4px 10px -2px rgba(232,165,152,0.4)",
              }}
              aria-label="Enviar"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            </button>
          </div>
        </div>
      )}
    </>
  );
}

export default ChatWidget;