import { motion } from "framer-motion";
import type { Email } from "@/data/emailTemplates";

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

const container = { hidden: {}, show: { transition: { staggerChildren: 0.1 } } };
const card = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.22,1,0.36,1] } } };

export default function FocusLayout({ emails, selectedId, onSelect, onArchive }: Props) {
  const urgent = emails.filter((e) => e.type === "urgent");
  const rest = emails.filter((e) => e.type !== "urgent");

  return (
    <motion.div
      key="focus"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35 }}
      className="h-full overflow-y-auto bg-[#fafafa]"
    >
      <div className="px-4 py-3 border-b border-[#e5e7eb] bg-[#fff7ed] flex items-center gap-2">
        <span className="text-xs font-bold text-[#ef4444]">⚡ Focus Mode</span>
        <span className="text-xs text-[#92400e]">— showing urgent only</span>
        <span className="ml-auto text-xs text-[#9ca3af]">{rest.length} hidden</span>
      </div>

      <motion.div className="p-3 space-y-2" variants={container} initial="hidden" animate="show">
        {urgent.map((email) => (
          <motion.div
            key={email.id}
            variants={card}
            onClick={() => onSelect(email)}
            className={`group p-4 rounded-xl border-2 cursor-pointer transition-all ${
              selectedId === email.id
                ? "border-[#ef4444]/50 bg-[#fef2f2] shadow-md"
                : "border-[#fca5a5]/40 bg-white hover:border-[#ef4444]/50 hover:shadow-md"
            }`}
          >
            <div className="flex items-start justify-between mb-2">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-[#ef4444] tracking-wide uppercase">Urgent</span>
                <span className="text-xs text-[#6b7280]">· {timeAgo(email.timestamp)}</span>
              </div>
              <button
                onClick={(e) => onArchive(email.id, e)}
                className="opacity-0 group-hover:opacity-100 text-xs text-[#9ca3af] hover:text-[#374151]"
              >
                Done ×
              </button>
            </div>
            <p className="text-sm font-semibold text-[#111] mb-1 leading-snug">{email.subject}</p>
            <p className="text-xs text-[#6b7280]">{email.from}</p>
            <p className="text-xs text-[#374151] mt-2 line-clamp-2 leading-relaxed">{email.preview}</p>
          </motion.div>
        ))}

        {urgent.length === 0 && (
          <div className="text-center py-12">
            <p className="text-2xl mb-2">✓</p>
            <p className="text-sm text-[#9ca3af]">No urgent emails</p>
          </div>
        )}

        {rest.length > 0 && (
          <div className="mt-4 pt-3 border-t border-dashed border-[#e5e7eb]">
            <p className="text-xs text-[#9ca3af] mb-2 px-1">{rest.length} non-urgent emails hidden</p>
            <div className="space-y-0.5">
              {rest.map((email) => (
                <div key={email.id} className="flex items-center gap-2 px-2 py-1.5 rounded opacity-30">
                  <span className="text-[10px] text-[#9ca3af] truncate flex-1">{email.from} · {email.subject}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}
