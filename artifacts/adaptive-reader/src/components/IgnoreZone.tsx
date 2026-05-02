import { useState } from "react";
import type { Email } from "@/data/emailTemplates";

interface Props {
  emails: Email[];
  onSelect: (email: Email) => void;
  onMoveToLater: (email: Email) => void;
  recentlyMoved: Record<string, { name: string; timestamp: number }>;
  onUndo: (senderEmail: string) => void;
}

function formatTime(date: Date): string {
  const diff = Date.now() - date.getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m`;
  return `${Math.floor(mins / 60)}h`;
}

export default function IgnoreZone({ emails, onSelect, onMoveToLater, recentlyMoved, onUndo }: Props) {
  const [expanded, setExpanded] = useState(false);
  const unread = emails.filter((e) => !e.isRead).length;

  // Group by sender for the summary line
  const senderGroups = emails.reduce<Record<string, number>>((acc, e) => {
    acc[e.from] = (acc[e.from] ?? 0) + 1;
    return acc;
  }, {});
  const senderSummary = Object.entries(senderGroups)
    .slice(0, 2)
    .map(([name, count]) => (count > 1 ? `${count}× ${name}` : name))
    .join(", ");

  // Ghost label for recently moved senders
  const ghostEntries = Object.entries(recentlyMoved).filter(
    ([, { timestamp }]) => Date.now() - timestamp < 5000
  );

  if (emails.length === 0) return null;

  return (
    <div className="border-t border-[#f3f4f6] mt-auto">
      {/* Ghost labels */}
      {ghostEntries.map(([senderEmail, { name }]) => (
        <div
          key={senderEmail}
          className="px-3 py-1 bg-[#fffbeb] border-b border-[#fef3c7] flex items-center gap-2"
        >
          <span className="text-[10px] text-[#92400e] flex-1">
            {name} moved to Ignore automatically
          </span>
          <button
            className="text-[10px] text-[#92400e] underline hover:no-underline"
            onClick={() => onUndo(senderEmail)}
          >
            undo
          </button>
        </div>
      ))}

      {/* Collapsed badge row */}
      <button
        className="w-full flex items-center gap-2.5 px-3 py-2 hover:bg-[#f9fafb] transition-colors text-left"
        onClick={() => setExpanded((v) => !v)}
      >
        <div className="flex items-center gap-1.5 flex-1 min-w-0">
          <span className="text-[11px] font-semibold text-[#9ca3af]">
            {emails.length} ignored
          </span>
          {unread > 0 && (
            <span className="text-[10px] text-[#9ca3af]">({unread} unread)</span>
          )}
          <span className="text-[11px] text-[#d1d5db] truncate">· {senderSummary}</span>
        </div>
        <svg
          className={`w-3 h-3 text-[#d1d5db] flex-shrink-0 transition-transform ${expanded ? "rotate-180" : ""}`}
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
              className="group flex items-center gap-2 px-3 py-1.5 hover:bg-[#f3f4f6] cursor-pointer transition-colors border-b border-[#f0f0f0] last:border-b-0"
              onClick={() => onSelect(email)}
            >
              {!email.isRead && (
                <div className="w-1.5 h-1.5 rounded-full bg-[#d1d5db] flex-shrink-0" />
              )}
              <span className="text-[11px] text-[#6b7280] w-20 truncate flex-shrink-0">
                {email.from.split(" ")[0]}
              </span>
              <span className="text-[11px] text-[#9ca3af] flex-1 truncate">{email.subject}</span>
              <span className="text-[10px] text-[#d1d5db] flex-shrink-0">{formatTime(email.timestamp)}</span>
              <button
                className="text-[10px] text-[#9ca3af] hover:text-[#374151] transition-colors opacity-0 group-hover:opacity-100 flex-shrink-0 ml-1"
                onClick={(e) => { e.stopPropagation(); onMoveToLater(email); }}
              >
                → Later
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
