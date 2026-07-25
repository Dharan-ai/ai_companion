import { useEffect, useRef, useState } from "react";
import { Send, Loader2, GraduationCap } from "lucide-react";
import ReactMarkdown from "react-markdown";
import SourceTab from "./SourceTab";
import { askQuestion } from "../api";

export default function ChatWindow({ token, standard, subjectFilter, hasDocuments }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  async function handleSend(e) {
    e.preventDefault();
    const question = input.trim();
    if (!question || loading) return;
    setInput("");
    setMessages((m) => [...m, { role: "student", text: question }]);
    setLoading(true);
    try {
      const res = await askQuestion({ question, standard, subjectFilter, token });
      setMessages((m) => [...m, { role: "tutor", text: res.answer, sources: res.sources }]);
    } catch (err) {
      setMessages((m) => [
        ...m,
        { role: "tutor", text: `Something went wrong: ${err.message}`, error: true },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-paper">
      <div className="flex-1 overflow-y-auto scrollbar-thin notebook-lines">
        <div className="max-w-3xl mx-auto px-6 py-8 space-y-6">
          {messages.length === 0 && (
            <div className="text-center py-20">
              <div className="w-14 h-14 rounded-2xl bg-marker/10 flex items-center justify-center mx-auto mb-4">
                <GraduationCap size={26} className="text-marker" />
              </div>
              <h1 className="font-display text-2xl font-semibold text-ink mb-2">
                Ask about your syllabus or textbooks
              </h1>
              <p className="text-ink-soft text-sm max-w-md mx-auto">
                {hasDocuments
                  ? "Ask a question and I'll answer using only what's in this class's uploaded materials, with sources you can check."
                  : "Upload a textbook chapter, syllabus, or notes from the sidebar first — then ask away."}
              </p>
            </div>
          )}

          {messages.map((msg, i) => (
            <div key={i} className={`flex ${msg.role === "student" ? "justify-end" : "justify-start"}`}>
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 shadow-sm ${
                  msg.role === "student"
                    ? "bg-marker text-white rounded-br-sm"
                    : `bg-surface border border-paper-line rounded-bl-sm ${msg.error ? "border-red-200" : ""}`
                }`}
              >
                {msg.role === "tutor" ? (
                  <div className="prose prose-sm max-w-none prose-p:my-1.5 prose-ul:my-1.5 text-ink">
                    <ReactMarkdown>{msg.text}</ReactMarkdown>
                  </div>
                ) : (
                  <p className="text-sm">{msg.text}</p>
                )}

                {msg.sources && msg.sources.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-paper-line flex flex-wrap gap-1.5">
                    {msg.sources.map((s, idx) => (
                      <SourceTab key={idx} source={s} index={idx + 1} />
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex justify-start">
              <div className="rounded-2xl rounded-bl-sm bg-surface border border-paper-line px-4 py-3 flex items-center gap-2 text-ink-soft text-sm">
                <Loader2 size={14} className="animate-spin" /> Reading your materials…
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>
      </div>

      <form onSubmit={handleSend} className="border-t border-paper-line bg-paper px-6 py-4">
        <div className="max-w-3xl mx-auto flex items-end gap-2">
          <textarea
            rows={1}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSend(e);
              }
            }}
            placeholder="Ask a question about your syllabus, textbook chapter, or notes…"
            className="flex-1 resize-none rounded-xl border border-paper-line bg-surface px-4 py-3 text-sm text-ink outline-none focus:ring-2 focus:ring-marker max-h-32"
          />
          <button
            type="submit"
            disabled={!input.trim() || loading}
            className="shrink-0 rounded-xl bg-marker hover:bg-marker-dark transition-colors text-white p-3 disabled:opacity-40"
          >
            <Send size={18} />
          </button>
        </div>
      </form>
    </div>
  );
}
