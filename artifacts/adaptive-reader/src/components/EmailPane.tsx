import { useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { Email } from "@/data/emails";
import { getSummary } from "@/data/emails";
import type { EmailViewState } from "@/hooks/useEmailTimer";
import type { SenderRecord, LearnedBehavior } from "@/hooks/useSenderProfile";

interface Props {
  email: Email | null;
  viewState: EmailViewState;
  countdown: number | null;
  isSummarized: boolean;
  learnedBehavior: LearnedBehavior;
  senderRecord: SenderRecord | undefined;
  onScroll: () => void;
}

function categoryColor(cat: Email["category"]) {
  const colors: Record<string, string> = {
    work: "#3b82f6",
    newsletter: "#8b5cf6",
    personal: "#10b981",
    notification: "#6b7280",
    calendar: "#f59e0b",
  };
  return colors[cat] ?? "#6b7280";
}

function SenderInsight({ record, learned }: { record: SenderRecord; learned: LearnedBehavior }) {
  const total = record.skims + record.reads;
  if (total < 2) return null;

  return (
    <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[#f8fafc] border border-[#e2e8f0] text-xs text-[#475569]">
      <span className="text-[#94a3b8]">◎</span>
      <span>
        {learned === "skimmer" && (
          <>You've glanced at {total} emails from this sender — <span className="font-medium text-[#7c3aed]">auto-read is likely</span></>
        )}
        {learned === "reader" && (
          <>You've read {total} emails from this sender carefully — <span className="font-medium text-[#2563eb]">full view kept</span></>
        )}
        {learned === "unknown" && (
          <>{total} interaction{total > 1 ? "s" : ""} tracked — learning your pattern</>
        )}
      </span>
    </div>
  );
}

export default function EmailPane({ email, viewState, countdown, isSummarized, learnedBehavior, senderRecord, onScroll }: Props) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTop = 0;
    const handler = () => onScroll();
    el.addEventListener("scroll", handler, { passive: true });
    return () => el.removeEventListener("scroll", handler);
  }, [email?.id, onScroll]);

  if (!email) {
    return (
      <div className="h-full flex items-center justify-center bg-[#fafafa]">
        <div className="text-center">
          <p className="text-4xl mb-3">✉</p>
          <p className="text-sm text-[#9ca3af]">Select an email to read</p>
          <p className="text-xs text-[#d1d5db] mt-1">The interface will adapt to how you read</p>
        </div>
      </div>
    );
  }

  const accentColor = categoryColor(email.category);
  const summary = getSummary(email);

  return (
    <div className="h-full flex flex-col bg-white relative">
      {/* Auto-read countdown banner */}
      <AnimatePresence>
        {viewState === "auto-reading" && countdown !== null && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="absolute top-0 left-0 right-0 z-10 flex items-center justify-between px-4 py-2 bg-[#fefce8] border-b border-[#fde68a] text-sm"
          >
            <div className="flex items-center gap-2">
              <span className="text-[#d97706]">⚡</span>
              <span className="text-[#92400e] font-medium">
                Auto-reading in {countdown}s
              </span>
              <span className="text-[#a16207] text-xs">— scroll to keep it unread</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-16 h-1 rounded-full bg-[#fde68a] overflow-hidden">
                <motion.div
                  className="h-full rounded-full bg-[#f59e0b]"
                  initial={{ width: "100%" }}
                  animate={{ width: "0%" }}
                  transition={{ duration: countdown, ease: "linear" }}
                />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Summarized view */}
      {isSummarized ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex-1 overflow-y-auto p-6 pt-8"
        >
          <div className="max-w-2xl">
            <div className="flex items-center gap-2 mb-5">
              <span
                className="text-xs font-semibold tracking-widest uppercase"
                style={{ color: accentColor }}
              >
                {email.category}
              </span>
              <span className="text-xs text-[#9ca3af]">· auto-read · {email.time}</span>
            </div>

            <h2 className="text-xl font-semibold text-[#374151] mb-1 leading-snug">{email.subject}</h2>
            <p className="text-sm text-[#9ca3af] mb-5">From {email.from} &lt;{email.fromEmail}&gt;</p>

            <div className="p-4 rounded-xl bg-[#f0fdf4] border border-[#bbf7d0]">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xs font-semibold text-[#16a34a] tracking-wide uppercase">Auto-summary</span>
                <span className="text-xs text-[#86efac]">· glanced for &lt;5s</span>
              </div>
              <p className="text-sm text-[#166534] leading-relaxed">{summary}</p>
            </div>

            <button className="mt-4 text-sm text-[#3b82f6] hover:underline">
              Read full email →
            </button>

            {senderRecord && (
              <div className="mt-5">
                <SenderInsight record={senderRecord} learned={learnedBehavior} />
              </div>
            )}
          </div>
        </motion.div>
      ) : (
        <div
          ref={scrollRef}
          className="flex-1 overflow-y-auto p-6"
          style={{ paddingTop: viewState === "auto-reading" ? "3.5rem" : "1.5rem" }}
        >
          <div className="max-w-2xl">
            <div className="flex items-center gap-2 mb-4">
              <span
                className="text-xs font-semibold tracking-widest uppercase"
                style={{ color: accentColor }}
              >
                {email.category}
              </span>
              <span className="text-xs text-[#9ca3af]">· {email.date} · {email.time}</span>
              {viewState === "engaged" && (
                <motion.span
                  initial={{ opacity: 0, x: 4 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="text-xs text-[#6b7280] bg-[#f3f4f6] px-2 py-0.5 rounded"
                >
                  reading
                </motion.span>
              )}
            </div>

            <h2 className="text-2xl font-semibold text-[#111] mb-1 leading-snug">{email.subject}</h2>
            <p className="text-sm text-[#6b7280] mb-6">
              {email.from} &lt;{email.fromEmail}&gt;
            </p>

            {/* Learned behavior pre-notice */}
            {learnedBehavior === "skimmer" && viewState === "reading" && (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-5 p-3 rounded-lg bg-[#faf5ff] border border-[#e9d5ff] text-xs text-[#7c3aed]"
              >
                <span className="font-semibold">Learned:</span> You usually skim emails from {email.from}. Auto-read will kick in if you don't scroll.
              </motion.div>
            )}

            <div className="prose prose-sm max-w-none">
              {email.body.split("\n").map((line, i) => (
                line.trim() === "" ? (
                  <div key={i} className="h-3" />
                ) : (
                  <p key={i} className="text-sm text-[#374151] leading-relaxed mb-0">{line}</p>
                )
              ))}
            </div>

            {senderRecord && (
              <div className="mt-8 pt-5 border-t border-[#f3f4f6]">
                <SenderInsight record={senderRecord} learned={learnedBehavior} />
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
