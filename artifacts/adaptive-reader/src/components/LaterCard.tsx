import { useRef, useState } from "react";
import type { Email } from "@/data/emailTemplates";
import type { Zone } from "@/hooks/useAdaptiveProfile";

interface Props {
  email: Email;
  isSelected: boolean;
  onSelect: (email: Email) => void;
  onArchive: (id: string, e: React.MouseEvent) => void;
  onMoveToAct: (email: Email) => void;
  ghostLabel: string | null;
  onUndo: () => void;
}

function formatTime(date: Date): string {
  const diff = Date.now() - date.getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

type SummaryState = "idle" | "loading" | "done" | "error";

export default function LaterCard({ email, isSelected, onSelect, onArchive, onMoveToAct, ghostLabel, onUndo }: Props) {
  const [summaryState, setSummaryState] = useState<SummaryState>("idle");
  const [summary, setSummary] = useState<string | null>(null);
  const [hovered, setHovered] = useState(false);
  const fetched = useRef(false);

  const fetchSummary = async (e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (summaryState !== "idle" || fetched.current) return;
    if (email.body.length <= 80) {
      setSummary(email.preview);
      setSummaryState("done");
      return;
    }
    fetched.current = true;
    setSummaryState("loading");
    try {
      const res = await fetch("/api/summarize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ body: email.body }),
      });
      const data = await res.json();
      setSummary(data.summary ?? null);
      setSummaryState("done");
    } catch {
      setSummaryState("error");
      fetched.current = false;
    }
  };

  return (
    <div className="relative">
      <div
        className={`group px-3 py-2.5 cursor-pointer transition-colors border-b border-[#f3f4f6]
          ${isSelected ? "bg-[#eff6ff]" : "bg-[#fafafa] hover:bg-[#f5f5f5]"}
          ${email.isNew ? "ring-1 ring-inset ring-blue-100" : ""}`}
        onClick={() => onSelect(email)}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        <div className="flex items-start gap-2">
          {!email.isRead && (
            <div className="w-1.5 h-1.5 rounded-full bg-[#3b82f6] mt-1.5 flex-shrink-0" />
          )}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-0.5">
              <span className={`text-[12px] flex-1 truncate ${email.isRead ? "text-[#9ca3af]" : "font-semibold text-[#374151]"}`}>
                {email.from}
              </span>
              {email.isNew && (
                <span className="text-[9px] font-bold text-[#3b82f6] bg-[#eff6ff] px-1 py-0.5 rounded-full flex-shrink-0">new</span>
              )}
              <span className="text-[10px] text-[#9ca3af] flex-shrink-0">{formatTime(email.timestamp)}</span>
            </div>
            <p className="text-[12px] text-[#374151] truncate mb-1">{email.subject}</p>

            {summaryState === "idle" && (
              <button
                className="text-[11px] text-[#6b7280] hover:text-[#3b82f6] transition-colors"
                onClick={fetchSummary}
              >
                Summarise →
              </button>
            )}
            {summaryState === "loading" && (
              <div className="flex items-center gap-1.5">
                {[0, 1, 2].map((i) => (
                  <div
                    key={i}
                    className="w-1 h-1 rounded-full bg-[#9ca3af] animate-pulse"
                    style={{ animationDelay: `${i * 0.15}s` }}
                  />
                ))}
                <span className="text-[11px] text-[#9ca3af]">Summarising…</span>
              </div>
            )}
            {summaryState === "done" && summary && (
              <p className="text-[11px] text-[#6b7280] italic leading-snug mt-0.5">{summary}</p>
            )}
            {summaryState === "error" && (
              <button className="text-[11px] text-[#ef4444]" onClick={fetchSummary}>
                Failed · retry
              </button>
            )}
          </div>
        </div>

        {hovered && (
          <div className="flex items-center gap-2 mt-1.5 ml-3.5">
            <button
              className="text-[11px] text-[#9ca3af] hover:text-[#374151] transition-colors"
              onClick={(e) => { e.stopPropagation(); onMoveToAct(email); }}
            >
              → Move to Act
            </button>
            <span className="text-[#e5e7eb]">·</span>
            <button
              className="text-[11px] text-[#9ca3af] hover:text-[#ef4444] transition-colors"
              onClick={(e) => onArchive(email.id, e)}
            >
              archive
            </button>
          </div>
        )}
      </div>

      {ghostLabel && (
        <div className="px-3 py-1 bg-[#fffbeb] border-b border-[#fef3c7] flex items-center gap-2">
          <span className="text-[10px] text-[#92400e] flex-1">{ghostLabel}</span>
          <button className="text-[10px] text-[#92400e] underline hover:no-underline" onClick={onUndo}>
            undo
          </button>
        </div>
      )}
    </div>
  );
}
