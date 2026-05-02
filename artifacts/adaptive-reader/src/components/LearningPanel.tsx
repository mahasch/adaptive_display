import { motion, AnimatePresence } from "framer-motion";
import type { SenderRecord } from "@/hooks/useSenderProfile";
import { getLearnedBehavior } from "@/hooks/useSenderProfile";

interface Props {
  profiles: Record<string, SenderRecord>;
  onClear: () => void;
}

export default function LearningPanel({ profiles, onClear }: Props) {
  const entries = Object.values(profiles).filter((p) => p.skims + p.reads > 0);

  if (entries.length === 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="border-t border-[#e5e7eb] px-4 py-3 bg-[#fafafa]"
    >
      <div className="flex items-center justify-between mb-2">
        <span className="text-[10px] font-semibold tracking-widest uppercase text-[#9ca3af]">
          Learned so far
        </span>
        <button
          onClick={onClear}
          className="text-[10px] text-[#d1d5db] hover:text-[#6b7280] transition-colors"
        >
          reset
        </button>
      </div>
      <div className="space-y-1.5">
        <AnimatePresence initial={false}>
          {entries.map((record) => {
            const behavior = getLearnedBehavior(record);
            const total = record.skims + record.reads;
            return (
              <motion.div
                key={record.email}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex items-center justify-between"
              >
                <span className="text-xs text-[#374151] truncate max-w-[130px]">{record.name}</span>
                <div className="flex items-center gap-1.5 flex-shrink-0 ml-2">
                  <span className="text-[10px] text-[#9ca3af]">{total}×</span>
                  {behavior === "skimmer" && (
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#faf5ff] text-[#7c3aed] font-medium">
                      skimmer
                    </span>
                  )}
                  {behavior === "reader" && (
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#eff6ff] text-[#2563eb] font-medium">
                      reader
                    </span>
                  )}
                  {behavior === "unknown" && (
                    <span className="text-[10px] text-[#d1d5db]">learning…</span>
                  )}
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
