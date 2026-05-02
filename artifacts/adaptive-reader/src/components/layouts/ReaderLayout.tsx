import { motion } from "framer-motion";
import type { Email } from "@/data/emailTemplates";

const TYPE_COLORS: Record<string, string> = {
  urgent: "#ef4444",
  newsletter: "#8b5cf6",
  thread: "#3b82f6",
  promo: "#6b7280",
  notification: "#9ca3af",
};

const TYPE_LABELS: Record<string, string> = {
  urgent: "Urgent",
  newsletter: "Newsletter",
  thread: "Thread",
  promo: "Promo",
  notification: "Notification",
};

function estimatedReadTime(body: string) {
  return Math.max(1, Math.round(body.split(" ").length / 200));
}

function timeAgo(d: Date) {
  const s = (Date.now() - d.getTime()) / 1000;
  if (s < 60) return `${Math.floor(s)}s ago`;
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  return `${Math.floor(s / 3600)}h ago`;
}

interface Props {
  emails: Email[];
  selectedId: string | null;
  onSelect: (e: Email) => void;
  onArchive: (id: string, e: React.MouseEvent) => void;
}

const container = { hidden: {}, show: { transition: { staggerChildren: 0.07 } } };
const card = { hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: [0.22,1,0.36,1] } } };

export default function ReaderLayout({ emails, selectedId, onSelect, onArchive }: Props) {
  return (
    <motion.div
      key="reader"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.35 }}
      className="h-full overflow-y-auto bg-[#fafafa]"
    >
      <div className="px-5 py-3 border-b border-[#eee] flex items-center justify-between">
        <span className="text-xs font-semibold text-[#111]">Inbox</span>
        <span className="text-xs text-[#9ca3af]">{emails.filter(e => !e.isRead).length} unread</span>
      </div>
      <motion.div className="p-3 space-y-2" variants={container} initial="hidden" animate="show">
        {emails.map((email) => (
          <motion.div
            key={email.id}
            variants={card}
            onClick={() => onSelect(email)}
            className={`group p-4 rounded-xl border cursor-pointer transition-all ${
              selectedId === email.id
                ? "border-[#3b82f6]/40 bg-[#eff6ff] shadow-sm"
                : email.isRead
                ? "border-[#f0f0f0] bg-white hover:border-[#ddd]"
                : "border-[#e5e7eb] bg-white shadow-sm hover:shadow-md hover:border-[#c0c0c0]"
            }`}
          >
            <div className="flex items-start justify-between gap-3 mb-2">
              <div className="flex items-center gap-2 min-w-0">
                {!email.isRead && (
                  <span className="flex-shrink-0 w-2 h-2 rounded-full" style={{ backgroundColor: TYPE_COLORS[email.type] }} />
                )}
                <span className={`text-sm truncate ${email.isRead ? "font-normal text-[#6b7280]" : "font-semibold text-[#111]"}`}>
                  {email.from}
                </span>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full" style={{ color: TYPE_COLORS[email.type], backgroundColor: TYPE_COLORS[email.type] + "15" }}>
                  {TYPE_LABELS[email.type]}
                </span>
                <span className="text-[10px] text-[#9ca3af]">{timeAgo(email.timestamp)}</span>
                <button
                  onClick={(e) => onArchive(email.id, e)}
                  className="opacity-0 group-hover:opacity-100 text-xs text-[#9ca3af] hover:text-[#374151] transition-all"
                >
                  ×
                </button>
              </div>
            </div>
            <p className={`text-sm font-medium leading-snug mb-1.5 ${email.isRead ? "text-[#6b7280]" : "text-[#1f2937]"}`}>
              {email.subject}
            </p>
            <p className="text-xs text-[#6b7280] line-clamp-2 leading-relaxed">{email.preview}</p>
            <div className="mt-2.5 flex items-center gap-3">
              <span className="text-[10px] text-[#9ca3af]">⏱ {estimatedReadTime(email.body)} min read</span>
            </div>
          </motion.div>
        ))}
      </motion.div>
    </motion.div>
  );
}
