import { motion } from "framer-motion";
import type { Email } from "@/data/emailTemplates";

const TYPE_COLORS: Record<string, string> = {
  urgent: "#ef4444",
  newsletter: "#8b5cf6",
  thread: "#3b82f6",
  promo: "#6b7280",
  notification: "#9ca3af",
};

function timeAgo(d: Date) {
  const s = (Date.now() - d.getTime()) / 1000;
  if (s < 60) return `${Math.floor(s)}s`;
  if (s < 3600) return `${Math.floor(s / 60)}m`;
  return `${Math.floor(s / 3600)}h`;
}

interface Props {
  emails: Email[];
  selectedId: string | null;
  onSelect: (e: Email) => void;
  onArchive: (id: string, e: React.MouseEvent) => void;
}

const container = { hidden: {}, show: { transition: { staggerChildren: 0.02 } } };
const row = { hidden: { opacity: 0, x: -8 }, show: { opacity: 1, x: 0, transition: { duration: 0.15 } } };

export default function ScannerLayout({ emails, selectedId, onSelect, onArchive }: Props) {
  return (
    <motion.div
      key="scanner"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      className="h-full overflow-y-auto bg-[#0f0f13]"
    >
      <div className="px-3 py-1.5 border-b border-white/5 flex items-center gap-2">
        <span className="text-[10px] font-bold tracking-widest uppercase text-[#6c63ff]">Scanner</span>
        <span className="text-[10px] text-white/20">{emails.filter(e => !e.isRead).length} unread</span>
      </div>
      <motion.div variants={container} initial="hidden" animate="show">
        {emails.map((email) => (
          <motion.div
            key={email.id}
            variants={row}
            onClick={() => onSelect(email)}
            className={`group flex items-center gap-2 px-3 py-1.5 border-b border-white/4 cursor-pointer transition-colors ${
              selectedId === email.id ? "bg-white/8" : "hover:bg-white/5"
            }`}
          >
            <span
              className="flex-shrink-0 w-1.5 h-1.5 rounded-full"
              style={{ backgroundColor: email.isRead ? "transparent" : TYPE_COLORS[email.type] }}
            />
            <span className={`flex-shrink-0 text-[10px] font-bold w-14 truncate ${email.isRead ? "text-white/20" : "text-white/40"}`}>
              {email.from.split(" ")[0]}
            </span>
            <span className={`flex-1 text-xs truncate min-w-0 ${email.isRead ? "text-white/30" : "text-white/80"} ${email.type === "urgent" ? "font-semibold" : ""}`}>
              {email.subject}
            </span>
            <span className="flex-shrink-0 text-[10px] text-white/20 font-mono">{timeAgo(email.timestamp)}</span>
            <button
              onClick={(e) => onArchive(email.id, e)}
              className="flex-shrink-0 opacity-0 group-hover:opacity-100 text-[10px] text-white/30 hover:text-white/60 transition-all px-1"
            >
              ×
            </button>
          </motion.div>
        ))}
      </motion.div>
    </motion.div>
  );
}
