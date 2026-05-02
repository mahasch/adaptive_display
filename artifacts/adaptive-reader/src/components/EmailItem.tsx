import { useEffect, useRef, useState } from "react";
import type { Email } from "@/data/emailTemplates";
import type { PresentationState } from "@/hooks/useAdaptiveProfile";

interface Props {
  email: Email;
  state: PresentationState;
  isSelected: boolean;
  wasAutoAssigned: boolean;
  onSelect: (email: Email) => void;
  onArchive: (id: string, e: React.MouseEvent) => void;
  onUndo: (emailId: string) => void;
  onManualExpand: (emailId: string) => void;
}

const TYPE_COLOR: Record<string, string> = {
  urgent:     "#ef4444",
  newsletter: "#3b82f6",
  thread:     "#8b5cf6",
  promo:      "#f97316",
  oneliner:   "#9ca3af",
};

const TYPE_LABEL: Record<string, string> = {
  urgent: "Urgent", newsletter: "Newsletter", thread: "Thread", promo: "Promo", oneliner: "Reply",
};

function formatTime(date: Date): string {
  const diff = Date.now() - date.getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

function getInitials(name: string): string {
  return name.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase();
}

function AvatarDot({ name, size = 28 }: { name: string; size?: number }) {
  const colors = ["#6366f1","#8b5cf6","#ec4899","#14b8a6","#f59e0b","#3b82f6","#10b981"];
  const idx = name.charCodeAt(0) % colors.length;
  return (
    <div
      className="rounded-full flex items-center justify-center text-white font-semibold flex-shrink-0"
      style={{ width: size, height: size, fontSize: size * 0.35, backgroundColor: colors[idx] }}
    >
      {getInitials(name)}
    </div>
  );
}

function InlineSummary({ email }: { email: Email }) {
  const [summary, setSummary] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const fetched = useRef(false);

  useEffect(() => {
    if (fetched.current) return;
    fetched.current = true;
    if (email.body.length <= 200) {
      setSummary(null);
      setLoading(false);
      return;
    }
    fetch("/api/summarize", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ body: email.body }),
    })
      .then((r) => r.json())
      .then((d) => { setSummary(d.summary ?? null); setLoading(false); })
      .catch(() => { setSummary(null); setLoading(false); });
  }, [email.id, email.body]);

  if (!loading && !summary) return null;

  return (
    <div className="mt-2 px-3 py-2 rounded-lg bg-[#f0fdf4] border border-[#86efac]/60">
      <div className="flex items-center gap-1.5 mb-1">
        <span className="text-[10px] font-bold text-[#16a34a] tracking-wide">✦ AI</span>
      </div>
      {loading ? (
        <div className="flex gap-1 items-center">
          {[0,1,2].map((i) => (
            <div
              key={i}
              className="w-1 h-1 rounded-full bg-[#16a34a]/40 animate-pulse"
              style={{ animationDelay: `${i * 0.15}s` }}
            />
          ))}
          <span className="text-[11px] text-[#16a34a]/50 ml-1">Summarizing…</span>
        </div>
      ) : (
        <p className="text-[12px] text-[#166534] leading-snug">{summary}</p>
      )}
    </div>
  );
}

export default function EmailItem({
  email,
  state,
  isSelected,
  wasAutoAssigned,
  onSelect,
  onArchive,
  onUndo,
  onManualExpand,
}: Props) {
  const [hovered, setHovered] = useState(false);
  const color = TYPE_COLOR[email.type] ?? "#9ca3af";

  if (state === "collapsed") {
    return (
      <div
        className={`group relative flex items-center gap-2.5 px-3 cursor-pointer transition-colors
          ${isSelected ? "bg-[#eff6ff]" : "bg-[#f9fafb] hover:bg-[#f3f4f6]"}
          ${email.isNew ? "animate-pulse" : ""}`}
        style={{ height: 40, borderLeft: `3px solid ${color}` }}
        onClick={() => onSelect(email)}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        {!email.isRead && (
          <div className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ backgroundColor: color }} />
        )}
        <span className="text-[12px] font-medium text-[#374151] w-24 truncate flex-shrink-0">
          {email.from}
        </span>
        <span className="text-[12px] text-[#6b7280] flex-1 truncate">{email.subject}</span>
        <span className="text-[11px] text-[#9ca3af] flex-shrink-0">{formatTime(email.timestamp)}</span>

        {wasAutoAssigned && hovered && (
          <button
            className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] text-[#9ca3af] hover:text-[#374151] bg-white border border-[#e5e7eb] rounded px-1.5 py-0.5 transition-colors z-10"
            onClick={(e) => { e.stopPropagation(); onUndo(email.id); }}
          >
            auto-collapsed · undo
          </button>
        )}

        <button
          className="ml-1 flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity text-[#9ca3af] hover:text-[#374151] p-0.5 rounded"
          onClick={(e) => { e.stopPropagation(); onManualExpand(email.id); }}
          title="Expand"
        >
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
            <path d="M2 4l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
      </div>
    );
  }

  if (state === "summarised") {
    return (
      <div
        className={`group relative px-3 py-2.5 cursor-pointer border-b border-[#f3f4f6] transition-colors
          ${isSelected ? "bg-[#eff6ff]" : "bg-white hover:bg-[#fafafa]"}
          ${email.isNew ? "ring-1 ring-inset ring-blue-200" : ""}`}
        style={{ borderLeft: `3px solid ${color}` }}
        onClick={() => onSelect(email)}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        <div className="flex items-center gap-2 mb-0.5">
          {!email.isRead && (
            <div className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ backgroundColor: color }} />
          )}
          <span className="text-[12px] font-semibold text-[#111] flex-1 truncate">{email.from}</span>
          <span className="text-[11px] text-[#9ca3af]">{formatTime(email.timestamp)}</span>
        </div>
        <p className="text-[12px] text-[#374151] font-medium truncate mb-0.5">{email.subject}</p>

        <InlineSummary email={email} />

        <button
          className="mt-1.5 text-[11px] text-[#6b7280] hover:text-[#374151] transition-colors"
          onClick={(e) => { e.stopPropagation(); onSelect(email); }}
        >
          read full email ↓
        </button>

        {wasAutoAssigned && hovered && (
          <div className="mt-1">
            <button
              className="text-[10px] text-[#9ca3af] hover:text-[#374151] transition-colors"
              onClick={(e) => { e.stopPropagation(); onUndo(email.id); }}
            >
              auto-summarised · undo
            </button>
          </div>
        )}
      </div>
    );
  }

  // expanded
  return (
    <div
      className={`group relative px-3 py-3 cursor-pointer border-b border-[#f3f4f6] transition-colors
        ${isSelected ? "bg-[#eff6ff]" : "bg-white hover:bg-[#fafafa]"}
        ${email.isNew ? "ring-1 ring-inset ring-blue-200" : ""}`}
      onClick={() => onSelect(email)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div className="flex items-start gap-2.5">
        <AvatarDot name={email.from} />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-0.5">
            <span className={`text-[13px] font-semibold truncate flex-1 ${email.isRead ? "text-[#6b7280]" : "text-[#111]"}`}>
              {email.from}
            </span>
            <span
              className="text-[10px] font-bold tracking-wider uppercase flex-shrink-0"
              style={{ color }}
            >
              {TYPE_LABEL[email.type]}
            </span>
            <span className="text-[11px] text-[#9ca3af] flex-shrink-0">{formatTime(email.timestamp)}</span>
          </div>
          <p className={`text-[13px] truncate mb-1 ${email.isRead ? "text-[#9ca3af]" : "font-medium text-[#374151]"}`}>
            {email.subject}
          </p>
          <p className="text-[12px] text-[#6b7280] leading-snug line-clamp-2">{email.preview}</p>
        </div>
      </div>

      <div className="flex items-center gap-3 mt-2 ml-9">
        {email.isNew && (
          <span className="text-[10px] font-semibold text-[#3b82f6] bg-[#eff6ff] px-1.5 py-0.5 rounded-full">new</span>
        )}
        <button
          className="text-[11px] text-[#9ca3af] hover:text-[#ef4444] transition-colors opacity-0 group-hover:opacity-100"
          onClick={(e) => onArchive(email.id, e)}
        >
          archive
        </button>
      </div>
    </div>
  );
}
