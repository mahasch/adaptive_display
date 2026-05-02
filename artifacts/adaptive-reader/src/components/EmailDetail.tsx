import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { Email } from "@/data/emailTemplates";

interface Props {
  email: Email;
  onClose: (action?: "archive") => void;
  onScrollDepth: (pct: number) => void;
}

const TYPE_COLOR: Record<string, string> = {
  urgent: "#ef4444",
  newsletter: "#3b82f6",
  thread: "#8b5cf6",
  promo: "#f97316",
  oneliner: "#9ca3af",
};

export default function EmailDetail({ email, onClose, onScrollDepth }: Props) {
  const [summary, setSummary] = useState<string | null>(null);
  const [loadingSummary, setLoadingSummary] = useState(false);
  const [showFull, setShowFull] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const shouldSummarize = email.body.length > 200 && email.type !== "urgent" && email.type !== "oneliner";

  useEffect(() => {
    setSummary(null);
    setShowFull(false);
    setLoadingSummary(false);
    if (shouldSummarize) {
      setLoadingSummary(true);
      fetch("/api/summarize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ body: email.body }),
      })
        .then((r) => r.json())
        .then((d) => { setSummary(d.summary ?? null); setLoadingSummary(false); })
        .catch(() => { setSummary(null); setLoadingSummary(false); });
    }
  }, [email.id, shouldSummarize]);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTop = 0;
    const handler = () => {
      const pct = (el.scrollTop / (el.scrollHeight - el.clientHeight)) * 100;
      onScrollDepth(isNaN(pct) ? 0 : pct);
    };
    el.addEventListener("scroll", handler, { passive: true });
    return () => el.removeEventListener("scroll", handler);
  }, [email.id, onScrollDepth]);

  const color = TYPE_COLOR[email.type] ?? "#9ca3af";

  return (
    <div className="h-full flex flex-col bg-white">
      <div className="flex-shrink-0 flex items-center gap-3 px-4 py-3 border-b border-[#e5e7eb]">
        <button
          onClick={() => onClose()}
          className="text-sm text-[#6b7280] hover:text-[#111] transition-colors"
        >
          ← Back
        </button>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-[#111] truncate">{email.subject}</p>
          <p className="text-xs text-[#6b7280]">{email.from} · {email.fromEmail}</p>
        </div>
        <button
          onClick={() => onClose("archive")}
          className="flex-shrink-0 text-xs px-3 py-1.5 rounded-lg bg-[#f3f4f6] text-[#374151] hover:bg-[#e5e7eb] transition-colors"
        >
          Archive
        </button>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-5">
        <div className="max-w-2xl">
          <div className="flex items-center gap-2 mb-4">
            <span
              className="text-xs font-bold tracking-widest uppercase"
              style={{ color }}
            >
              {email.type}
            </span>
            <span className="text-xs text-[#9ca3af]">
              · {new Date(email.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
            </span>
          </div>

          <AnimatePresence>
            {(loadingSummary || summary) && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="mb-5 p-4 rounded-xl bg-[#f0fdf4] border border-[#86efac]"
              >
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xs font-bold text-[#16a34a] tracking-wide">✦ AI Summary</span>
                  {summary && (
                    <button
                      onClick={() => setShowFull((v) => !v)}
                      className="ml-auto text-xs text-[#16a34a] hover:underline"
                    >
                      {showFull ? "Hide full email" : "Read full →"}
                    </button>
                  )}
                </div>
                {loadingSummary ? (
                  <div className="flex items-center gap-2">
                    <div className="flex gap-1">
                      {[0, 1, 2].map((i) => (
                        <motion.span
                          key={i}
                          className="w-1.5 h-1.5 rounded-full bg-[#16a34a]/40"
                          animate={{ opacity: [0.3, 1, 0.3] }}
                          transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.2 }}
                        />
                      ))}
                    </div>
                    <span className="text-xs text-[#16a34a]/60">Summarizing…</span>
                  </div>
                ) : (
                  <p className="text-sm text-[#166534] leading-relaxed">{summary}</p>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {(!summary || showFull || email.type === "urgent" || email.type === "oneliner") && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                {email.body.split("\n").map((line, i) =>
                  line.trim() === "" ? (
                    <div key={i} className="h-3" />
                  ) : (
                    <p key={i} className="text-sm text-[#374151] leading-relaxed">{line}</p>
                  )
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
