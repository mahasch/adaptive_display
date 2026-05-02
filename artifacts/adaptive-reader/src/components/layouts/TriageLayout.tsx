import { motion } from "framer-motion";
import type { Email } from "@/data/emailTemplates";

const BUCKETS: { key: "now" | "later" | "ignore"; label: string; color: string; bg: string; types: string[] }[] = [
  { key: "now", label: "Handle Now", color: "#ef4444", bg: "#fef2f2", types: ["urgent"] },
  { key: "later", label: "Read Later", color: "#3b82f6", bg: "#eff6ff", types: ["thread", "newsletter"] },
  { key: "ignore", label: "Ignore", color: "#9ca3af", bg: "#f9fafb", types: ["promo", "notification"] },
];

function classify(email: Email): "now" | "later" | "ignore" {
  if (email.type === "urgent") return "now";
  if (email.type === "thread" || email.type === "newsletter") return "later";
  return "ignore";
}

interface Props {
  emails: Email[];
  selectedId: string | null;
  onSelect: (e: Email) => void;
  onArchive: (id: string, e: React.MouseEvent) => void;
}

const container = { hidden: {}, show: { transition: { staggerChildren: 0.06 } } };
const card = { hidden: { opacity: 0, scale: 0.95 }, show: { opacity: 1, scale: 1, transition: { duration: 0.25 } } };

export default function TriageLayout({ emails, selectedId, onSelect, onArchive }: Props) {
  const buckets = BUCKETS.map((b) => ({ ...b, emails: emails.filter((e) => classify(e) === b.key) }));

  return (
    <motion.div
      key="triage"
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.98 }}
      transition={{ duration: 0.3 }}
      className="h-full bg-[#f4f5f7] overflow-hidden"
    >
      <div className="px-4 py-3 bg-white border-b border-[#e5e7eb] flex items-center gap-3">
        <span className="text-xs font-semibold text-[#374151]">Triage Mode</span>
        <span className="text-xs text-[#9ca3af]">Sorted by priority</span>
      </div>
      <div className="flex gap-3 p-3 h-[calc(100%-44px)] overflow-x-auto">
        {buckets.map((bucket) => (
          <div key={bucket.key} className="flex-1 min-w-[200px] flex flex-col bg-white rounded-xl border border-[#e5e7eb] overflow-hidden">
            <div className="px-3 py-2.5 border-b flex items-center gap-2" style={{ borderColor: bucket.color + "30", backgroundColor: bucket.bg }}>
              <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: bucket.color }} />
              <span className="text-xs font-semibold" style={{ color: bucket.color }}>{bucket.label}</span>
              <span className="ml-auto text-xs text-[#9ca3af]">{bucket.emails.length}</span>
            </div>
            <motion.div className="flex-1 overflow-y-auto p-2 space-y-1.5" variants={container} initial="hidden" animate="show">
              {bucket.emails.map((email) => (
                <motion.div
                  key={email.id}
                  variants={card}
                  onClick={() => onSelect(email)}
                  className={`group p-2.5 rounded-lg border cursor-pointer transition-all ${
                    selectedId === email.id
                      ? "border-[#3b82f6]/40 bg-[#eff6ff]"
                      : "border-transparent hover:border-[#e5e7eb] hover:bg-[#fafafa]"
                  }`}
                >
                  <div className="flex items-start justify-between gap-1 mb-0.5">
                    <span className={`text-xs font-medium truncate ${email.isRead ? "text-[#9ca3af]" : "text-[#111]"}`}>
                      {email.from.split(" ")[0]}
                    </span>
                    <button
                      onClick={(e) => onArchive(email.id, e)}
                      className="flex-shrink-0 opacity-0 group-hover:opacity-100 text-[10px] text-[#9ca3af] hover:text-[#374151]"
                    >
                      ×
                    </button>
                  </div>
                  <p className={`text-[11px] leading-snug line-clamp-2 ${email.isRead ? "text-[#9ca3af]" : "text-[#374151]"}`}>
                    {email.subject}
                  </p>
                </motion.div>
              ))}
              {bucket.emails.length === 0 && (
                <p className="text-xs text-[#d1d5db] text-center py-6">Empty</p>
              )}
            </motion.div>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
