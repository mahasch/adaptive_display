import { useState } from "react";
import type { Email, EmailType } from "@/data/emailTemplates";

interface Props {
  type: EmailType;
  emails: Email[];
  onSelect: (email: Email) => void;
  onArchive: (id: string, e: React.MouseEvent) => void;
  onUndo: (emailId: string) => void;
}

const TYPE_COLOR: Record<EmailType, string> = {
  urgent: "#ef4444",
  newsletter: "#3b82f6",
  thread: "#8b5cf6",
  promo: "#f97316",
  oneliner: "#9ca3af",
};

const TYPE_LABEL: Record<EmailType, string> = {
  urgent: "urgent emails",
  newsletter: "newsletters",
  thread: "threads",
  promo: "promotions",
  oneliner: "quick replies",
};

function getInitials(name: string): string {
  return name.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase();
}

function formatTime(date: Date): string {
  const diff = Date.now() - date.getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h`;
  return `${Math.floor(hrs / 24)}d`;
}

function AvatarStack({ emails, color }: { emails: Email[]; color: string }) {
  const unique = Array.from(new Map(emails.map((e) => [e.from, e])).values()).slice(0, 3);
  const colors = ["#6366f1", "#8b5cf6", "#ec4899", "#14b8a6", "#f59e0b", "#3b82f6"];
  return (
    <div className="flex -space-x-1.5">
      {unique.map((e, i) => {
        const idx = e.from.charCodeAt(0) % colors.length;
        return (
          <div
            key={e.from}
            className="w-6 h-6 rounded-full flex items-center justify-center text-white text-[9px] font-bold border-2 border-white"
            style={{ backgroundColor: colors[idx], zIndex: unique.length - i }}
          >
            {getInitials(e.from)}
          </div>
        );
      })}
    </div>
  );
}

export default function GroupedCluster({ type, emails, onSelect, onArchive, onUndo }: Props) {
  const [expanded, setExpanded] = useState(false);
  const color = TYPE_COLOR[type];
  const unread = emails.filter((e) => !e.isRead).length;

  return (
    <div className="border-b border-[#f3f4f6]" style={{ borderLeft: `3px solid ${color}20` }}>
      <button
        className="w-full flex items-center gap-3 px-3 py-2.5 hover:bg-[#fafafa] transition-colors text-left"
        onClick={() => setExpanded((v) => !v)}
      >
        <AvatarStack emails={emails} color={color} />
        <div className="flex-1 min-w-0">
          <span className="text-[12px] text-[#374151]">
            <span
              className="font-semibold"
              style={{ color }}
            >
              {emails.length}
            </span>
            {" "}
            {TYPE_LABEL[type]}
          </span>
          {unread > 0 && (
            <span
              className="ml-2 text-[10px] font-bold px-1.5 py-0.5 rounded-full text-white"
              style={{ backgroundColor: color }}
            >
              {unread} unread
            </span>
          )}
        </div>
        <div className="text-[11px] text-[#9ca3af]">
          {formatTime(emails[0]?.timestamp ?? new Date())} ago
        </div>
        <svg
          className={`w-3.5 h-3.5 text-[#9ca3af] transition-transform ${expanded ? "rotate-180" : ""}`}
          viewBox="0 0 12 12" fill="none"
        >
          <path d="M2 4l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      {expanded && (
        <div className="border-t border-[#f3f4f6] bg-[#fafafa]">
          {emails.map((email) => (
            <div
              key={email.id}
              className="group flex items-center gap-2.5 px-4 py-2 hover:bg-[#f3f4f6] cursor-pointer transition-colors border-b border-[#f0f0f0] last:border-b-0"
              onClick={() => onSelect(email)}
            >
              {!email.isRead && (
                <div className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ backgroundColor: color }} />
              )}
              <span className="text-[12px] font-medium text-[#374151] w-24 truncate flex-shrink-0">
                {email.from}
              </span>
              <span className="text-[12px] text-[#6b7280] flex-1 truncate">{email.subject}</span>
              <span className="text-[11px] text-[#9ca3af] flex-shrink-0">{formatTime(email.timestamp)}</span>
              <button
                className="text-[11px] text-[#9ca3af] hover:text-[#ef4444] transition-colors opacity-0 group-hover:opacity-100"
                onClick={(e) => onArchive(email.id, e)}
              >
                ×
              </button>
            </div>
          ))}
          <div className="px-4 py-1.5">
            <button
              className="text-[10px] text-[#9ca3af] hover:text-[#374151] transition-colors"
              onClick={(e) => { e.stopPropagation(); onUndo(emails[0]?.id ?? ""); }}
            >
              auto-grouped · undo all
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
