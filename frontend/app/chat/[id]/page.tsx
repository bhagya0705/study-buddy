"use client";

import { useState, useRef, useEffect, FormEvent } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { chatWithDocument, getDocument, getChatHistory } from "../../lib/api";
import { TextGenerateEffect } from "../../../components/ui/text-generate-effect";

import {
  ArrowLeft,
  Bot,
  User,
  FileText,
  Sparkles,
  MessageSquare,
} from "lucide-react";

type Message = {
  role: "user" | "assistant";
  text: string;
  sources?: string[];
  animated?: boolean;
};

export default function ChatPage() {
  const { id } = useParams();

  const [docTitle, setDocTitle] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    async function loadChat() {
      try {
        const [doc, history] = await Promise.all([
          getDocument(Number(id)),
          getChatHistory(Number(id)),
        ]);

        setDocTitle(doc.title);

        setMessages(
          history.map((msg: any) => ({
            role: msg.role,
            text: msg.text,
            sources: msg.sources,
            // Don't replay animation for old messages
            animated: true,
          })),
        );
      } catch (err) {
        console.error(err);
      }
    }

    loadChat();
  }, [id]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages]);

  async function handleSend(e: FormEvent) {
    e.preventDefault();

    const question = input.trim();

    if (!question || loading) return;

    setMessages((prev) => [
      ...prev,
      {
        role: "user",
        text: question,
      },
    ]);

    setInput("");

    setLoading(true);

    try {
      const data = await chatWithDocument(Number(id), question);

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: data.answer,
          sources: data.sources,
          animated: false,
        },
      ]);
    } catch (err: any) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: err?.response?.data?.detail ?? "Something went wrong.",
          animated: false,
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-paper">
      {/* Background */}

      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/2 h-[650px] w-[850px] -translate-x-1/2 rounded-full bg-rust/5 blur-[140px]" />
      </div>

      <div className="relative z-10 max-w-6xl mx-auto h-screen flex flex-col">
        {/* Header */}

        <header className="border-b border-border">
          <div className="px-8 py-6 flex items-center justify-between">
            <div>
              <Link
                href="/"
                className="inline-flex items-center gap-2 text-sm text-ink-muted hover:text-rust transition-colors mb-4"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to Dashboard
              </Link>

              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-2xl bg-rust/10 flex items-center justify-center">
                  <MessageSquare className="w-6 h-6 text-rust" />
                </div>

                <div>
                  <p className="uppercase tracking-[0.25em] text-xs text-rust font-semibold">
                    AI Study Assistant
                  </p>

                  <h1 className="font-heading text-3xl text-ink font-bold">
                    {docTitle}
                  </h1>
                </div>
              </div>
            </div>

            <div className="hidden md:flex items-center gap-3 rounded-2xl border border-border bg-surface px-5 py-3">
              <FileText className="w-5 h-5 text-rust" />

              <div>
                <p className="text-xs text-ink-muted">Document Loaded</p>

                <p className="font-medium text-ink">Ready for Questions</p>
              </div>
            </div>
          </div>
        </header>

        {/* Chat */}

        <div className="flex-1 overflow-y-auto px-8 py-8">
          {messages.length === 0 && (
            <div className="max-w-3xl mx-auto">
              <div className="rounded-3xl border border-border bg-surface p-10 shadow-xl">
                <div className="flex items-center gap-4 mb-8">
                  <div className="h-16 w-16 rounded-2xl bg-rust/10 flex items-center justify-center">
                    <Bot className="w-8 h-8 text-rust" />
                  </div>

                  <div>
                    <h2 className="font-heading text-3xl text-ink font-semibold">
                      Hi, I'm your AI study assistant.
                    </h2>

                    <p className="text-ink-muted mt-2">
                      Ask me anything about this document.
                    </p>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  {[
                    "Summarize this document",
                    "Explain the main concepts",
                    "Generate revision notes",
                    "Ask me a quiz question",
                  ].map((suggestion) => (
                    <button
                      key={suggestion}
                      onClick={() => setInput(suggestion)}
                      className="
                        text-left
                        rounded-2xl
                        border
                        border-border
                        bg-paper
                        p-5
                        hover:border-rust
                        hover:-translate-y-1
                        transition-all
                      "
                    >
                      <Sparkles className="w-5 h-5 text-rust mb-3" />

                      <p className="text-ink">{suggestion}</p>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          <div className="max-w-4xl mx-auto space-y-8">
            {messages.map((msg, i) => (
              <div
                key={i}
                className={`flex items-start gap-4 ${
                  msg.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                {/* AI Avatar */}

                {msg.role === "assistant" && (
                  <div className="h-11 w-11 shrink-0 rounded-2xl bg-rust/10 flex items-center justify-center">
                    <Bot className="w-5 h-5 text-rust" />
                  </div>
                )}

                {/* Message */}

                <div
                  className={`max-w-[78%] rounded-3xl px-6 py-5 shadow-lg transition-all duration-300 ${
                    msg.role === "user"
                      ? "bg-rust text-paper"
                      : "bg-surface border border-border text-ink"
                  }`}
                >
                  {/* Message Header */}

                  <div className="flex items-center gap-2 mb-3">
                    {msg.role === "assistant" ? (
                      <>
                        <p className="font-semibold">AI Assistant</p>

                        <span className="h-1 w-1 rounded-full bg-ink-muted" />

                        <p className="text-xs text-ink-muted">Just now</p>
                      </>
                    ) : (
                      <>
                        <p className="font-semibold">You</p>

                        <span className="h-1 w-1 rounded-full bg-paper/60" />

                        <p className="text-xs opacity-70">Just now</p>
                      </>
                    )}
                  </div>

                  {/* Text */}

                  {msg.role === "assistant" && !msg.animated ? (
                    <div className="leading-8">
                      <TextGenerateEffect words={msg.text} />
                    </div>
                  ) : (
                    <p className="leading-8 whitespace-pre-wrap">{msg.text}</p>
                  )}

                  {/* Sources */}

                  {msg.sources && msg.sources.length > 0 && (
                    <div className="mt-6">
                      <details>
                        <summary className="cursor-pointer text-sm text-rust font-medium">
                          View Sources
                        </summary>

                        <div className="mt-4 space-y-3">
                          {msg.sources.map((source, idx) => (
                            <div
                              key={idx}
                              className="rounded-2xl border border-border bg-paper px-4 py-3"
                            >
                              <div className="flex items-start gap-3">
                                <FileText className="w-5 h-5 text-rust mt-0.5 shrink-0" />

                                <p className="text-sm text-ink-muted leading-7">
                                  {source}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </details>
                    </div>
                  )}
                </div>

                {/* User Avatar */}

                {msg.role === "user" && (
                  <div className="h-11 w-11 shrink-0 rounded-2xl bg-rust flex items-center justify-center">
                    <User className="w-5 h-5 text-paper" />
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div className="flex items-start gap-4">
                <div className="h-11 w-11 rounded-2xl bg-rust/10 flex items-center justify-center">
                  <Bot className="w-5 h-5 text-rust" />
                </div>

                <div className="rounded-3xl border border-border bg-surface px-6 py-5">
                  <div className="flex items-center gap-2">
                    <div className="h-2 w-2 rounded-full bg-rust animate-bounce" />

                    <div
                      className="h-2 w-2 rounded-full bg-rust animate-bounce"
                      style={{ animationDelay: "0.15s" }}
                    />

                    <div
                      className="h-2 w-2 rounded-full bg-rust animate-bounce"
                      style={{ animationDelay: "0.3s" }}
                    />
                  </div>

                  <p className="text-sm text-ink-muted mt-3">Thinking...</p>
                </div>
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          {/* Composer */}

          <div className="sticky bottom-0 border-t border-border bg-paper/80 backdrop-blur-xl">
            <div className="max-w-4xl mx-auto px-8 py-6">
              <form onSubmit={handleSend}>
                <div className="rounded-3xl border border-border bg-surface shadow-xl">
                  {/* Input */}

                  <textarea
                    rows={1}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Ask anything about this document..."
                    className="
                    w-full
                    resize-none
                    bg-transparent
                    px-6
                    pt-5
                    pb-3
                    text-[15px]
                    text-ink
                    placeholder:text-ink-muted
                    outline-none
                  "
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();

                        handleSend(e as unknown as FormEvent);
                      }
                    }}
                  />

                  {/* Bottom Toolbar */}

                  <div className="flex items-center justify-between px-4 pb-4">
                    <div className="flex items-center gap-3 text-sm text-ink-muted">
                      <Sparkles className="w-4 h-4 text-rust" />

                      <span>AI answers are generated from this document.</span>
                    </div>

                    <button
                      type="submit"
                      disabled={loading || !input.trim()}
                      className="
                      h-12
                      w-12
                      rounded-2xl
                      bg-rust
                      text-paper
                      flex
                      items-center
                      justify-center
                      hover:scale-105
                      hover:bg-rust/90
                      transition-all
                      disabled:opacity-40
                      disabled:hover:scale-100
                    "
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-5 w-5"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={2}
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M5 12h14M12 5l7 7-7 7"
                        />
                      </svg>
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

// "use client";

// import { useState, useRef, useEffect, FormEvent } from "react";
// import { useParams } from "next/navigation";
// import { chatWithDocument, getDocument } from "../../lib/api";
// import { TextGenerateEffect } from "../../../components/ui/text-generate-effect";

// type Message = {
//   role: "user" | "assistant";
//   text: string;
//   sources?: string[];
//   animated?: boolean; // tracks whether this message has already played its animation
// };

// export default function ChatPage() {
//   const { id } = useParams();
//   const [docTitle, setDocTitle] = useState("");
//   const [messages, setMessages] = useState<Message[]>([]);
//   const [input, setInput] = useState("");
//   const [loading, setLoading] = useState(false);
//   const bottomRef = useRef<HTMLDivElement>(null);

//   useEffect(() => {
//     getDocument(Number(id)).then((doc) => setDocTitle(doc.title));
//   }, [id]);

//   useEffect(() => {
//     bottomRef.current?.scrollIntoView({ behavior: "smooth" });
//   }, [messages]);

//   async function handleSend(e: FormEvent) {
//     e.preventDefault();
//     const question = input.trim();
//     if (!question || loading) return;

//     setMessages((prev) => [...prev, { role: "user", text: question }]);
//     setInput("");
//     setLoading(true);

//     try {
//       const data = await chatWithDocument(Number(id), question);
//       setMessages((prev) => [
//         ...prev,
//         { role: "assistant", text: data.answer, sources: data.sources, animated: false },
//       ]);
//     } catch (err: any) {
//       setMessages((prev) => [
//         ...prev,
//         {
//           role: "assistant",
//           text: err?.response?.data?.detail || "Something went wrong answering that.",
//           animated: false,
//         },
//       ]);
//     } finally {
//       setLoading(false);
//     }
//   }

//   return (
//     <main className="max-w-2xl mx-auto pt-10 px-6 pb-6 flex flex-col h-screen">
//       <div className="mb-6">
//         <p className="text-xs tracking-[0.2em] uppercase text-rust font-semibold mb-1">
//           Chat
//         </p>
//         <h1 className="font-heading text-2xl font-semibold text-ink">{docTitle}</h1>
//       </div>

//       <div className="flex-1 overflow-y-auto space-y-4 pb-4">
//         {messages.length === 0 && (
//           <p className="text-ink-muted text-sm italic">
//             Ask anything about this document — e.g. "explain the second section" or "what does X mean?"
//           </p>
//         )}

//         {messages.map((msg, i) => (
//           <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
//             <div
//               className={`max-w-[80%] rounded-sm px-4 py-3 ${
//                 msg.role === "user"
//                   ? "bg-ink text-paper"
//                   : "bg-surface border border-border text-ink"
//               }`}
//             >
//               {msg.role === "assistant" && !msg.animated ? (
//                 <TextGenerateEffect words={msg.text} />
//               ) : (
//                 <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.text}</p>
//               )}

//               {msg.sources && msg.sources.length > 0 && (
//                 <details className="mt-2">
//                   <summary className="text-xs text-ink-muted cursor-pointer">Sources</summary>
//                   <div className="mt-1 space-y-1">
//                     {msg.sources.map((s, j) => (
//                       <p key={j} className="text-xs text-ink-muted border-l-2 border-border pl-2">
//                         {s}
//                       </p>
//                     ))}
//                   </div>
//                 </details>
//               )}
//             </div>
//           </div>
//         ))}

//         {loading && (
//           <div className="flex justify-start">
//             <div className="bg-surface border border-border rounded-sm px-4 py-3">
//               <p className="text-sm text-ink-muted">Thinking...</p>
//             </div>
//           </div>
//         )}

//         <div ref={bottomRef} />
//       </div>

//       <form onSubmit={handleSend} className="flex gap-2 pt-4 border-t border-border">
//         <input
//           type="text"
//           value={input}
//           onChange={(e) => setInput(e.target.value)}
//           placeholder="Ask a question about this document..."
//           className="flex-1 border border-border rounded-sm px-4 py-2 text-ink bg-surface focus:outline-none focus:border-rust"
//         />
//         <button
//           type="submit"
//           disabled={loading || !input.trim()}
//           className="bg-ink text-paper px-5 py-2 rounded-sm font-medium disabled:opacity-30 hover:bg-rust transition-colors"
//         >
//           Send
//         </button>
//       </form>
//     </main>
//   );
// }
