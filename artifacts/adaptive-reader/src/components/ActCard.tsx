import { useState } from "react";
import type { Email } from "@/data/emailTemplates";

interface Props {
  email: Email;
  isSelected: boolean;
  onSelect: (email: Email) => void;
  onArchive: (id: string, e: React.MouseEvent) => void;
  ghostLabel: string | null;
  onUndo: () => void;
}

const TYPE_BORDER: Record<string, string> = {
  urgent: "#ef4444",
  thread: "#3b82f6",
  newsletter: "#8b5cf6",
  notification: "#f59e0b",
  personal: "#10b981",
  promo: "#9ca3af",
};

function getInitials(name: string): string {
  return name.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase();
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

function Avatar({ name }: { name: string }) {
  const colors = ["#6366f1", "#8b5cf6", "#ec4899", "#14b8a6", "#f59e0b", "#3b82f6", "#10b981"];
  const color = colors[name.charCodeAt(0) % colors.length];
  return (
    <div
      className="w-8 h-8 rounded-full flex items-center justify-center text-white text-[11px] font-bold flex-shrink-0"
      style={{ backgroundColor: color }}
    >
      {getInitials(name)}
    </div>
  );
}

export default function ActCard({ email, isSelected, onSelect, onArchive, ghostLabel, onUndo }: Props) {
  const [hovered, setHovered] = useState(false);
  const border = TYPE_BORDER[email.type] ?? "#9ca3af";

  return (
    <div className="relative">
      <div
        className={`group px-3 py-3 cursor-pointer transition-colors border-b border-[#f0f0f0]
          ${isSelected ? "bg-[#eff6ff]" : "bg-white hover:bg-[#fafafa]"}
          ${email.isNew ? "ring-1 ring-inset ring-blue-200" : ""}`}
        style={{ borderLeft: `3px solid ${border}` }}
        onClick={() => onSelect(email)}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        <div className="flex items-start gap-2.5">
          <Avatar name={email.from} />
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-0.5">
              <span className={`text-[13px] truncate flex-1 ${email.isRead ? "text-[#6b7280]" : "font-semibold text-[#111]"}`}>
                {email.from}
              </span>
              {email.isNew && (
                <span className="text-[9px] font-bold text-[#3b82f6] bg-[#eff6ff] px-1.5 py-0.5 rounded-full flex-shrink-0">new</span>
              )}
              <span className="text-[11px] text-[#9ca3af] flex-shrink-0">{formatTime(email.timestamp)}</span>
            </div>
            <p className={`text-[12px] truncate mb-1 ${email.isRead ? "text-[#9ca3af]" : "font-medium text-[#374151]"}`}>
              {email.subject}
            </p>
            <p className="text-[12px] text-[#6b7280] leading-snug line-clamp-2">
              {email.preview}
            </p>
          </div>
        </div>

        {hovered && (
          <button
            className="absolute top-2 right-2 text-[11px] text-[#9ca3af] hover:text-[#ef4444] transition-colors opacity-0 group-hover:opacity-100 bg-white border border-[#f3f4f6] rounded px-1.5 py-0.5"
            onClick={(e) => onArchive(email.id, e)}
          >
            archive
          </button>
        )}
      </div>

      {ghostLabel && (
        <div className="px-3 py-1 bg-[#fffbeb] border-b border-[#fef3c7] flex items-center gap-2">
          <span className="text-[10px] text-[#92400e] flex-1">{ghostLabel}</span>
          <button
            className="text-[10px] text-[#92400e] underline hover:no-underline"
            onClick={onUndo}
          >
            undo
          </button>
        </div>
      )}
    </div>
  );
}
