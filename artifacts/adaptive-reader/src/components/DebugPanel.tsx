import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { ProfileScores } from "@/hooks/useProfileScores";
import type { AdaptiveMode } from "@/hooks/useAdaptiveMode";
import { getModeLabel } from "@/hooks/useAdaptiveMode";

const MODE_COLORS: Record<AdaptiveMode, string> = {
  scanner: "#6c63ff",
  reader: "#10b981",
  triage: "#f59e0b",
  focus: "#ef4444",
};

const SCORE_COLORS: Record<string, string> = {
  scannerScore: "#6c63ff",
  depthScore: "#10b981",
  urgencyBias: "#ef4444",
  overwhelmScore: "#f59e0b",
};

interface Props {
  scores: ProfileScores;
  mode: AdaptiveMode;
}

function ScoreBar({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div>
      <div className="flex justify-between items-center mb-0.5">
        <span className="text-[10px] text-white/40 font-mono">{label}</span>
        <span className="text-[10px] text-white/70 font-mono tabular-nums">{Math.round(value)}</span>
      </div>
      <div className="h-1.5 rounded-full bg-white/6 overflow-hidden">
        <motion.div
          className="h-full rounded-full"
          style={{ backgroundColor: color }}
          animate={{ width: `${value}%` }}
          transition={{ duration: 0.5, ease: "easeOut" }}
        />
      </div>
    </div>
  );
}

export default function DebugPanel({ scores, mode }: Props) {
  const [open, setOpen] = useState(false);
  const color = MODE_COLORS[mode];

  return (
    <div className="fixed bottom-4 right-4 z-50 font-mono">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={{ duration: 0.2 }}
            className="mb-2 w-60 bg-[#0d0e14]/96 backdrop-blur border border-white/10 rounded-2xl p-4 shadow-2xl"
          >
            <p className="text-[10px] tracking-widest uppercase text-white/25 mb-3">Live Profile</p>
            <div className="space-y-3">
              {(Object.entries(scores) as [keyof ProfileScores, number][]).map(([key, val]) => (
                <ScoreBar
                  key={key}
                  label={key.replace(/([A-Z])/g, " $1").toLowerCase()}
                  value={val}
                  color={SCORE_COLORS[key] ?? "#6b7280"}
                />
              ))}
            </div>
            <div className="mt-3 pt-3 border-t border-white/6">
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: color }} />
                <span className="text-xs font-semibold" style={{ color }}>{getModeLabel(mode)}</span>
              </div>
              <p className="text-[10px] text-white/25 mt-1">
                Scores update after each interaction
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        onClick={() => setOpen((v) => !v)}
        whileHover={{ scale: 1.04 }}
        whileTap={{ scale: 0.96 }}
        className="flex items-center gap-2 px-3 py-2 rounded-full text-xs border shadow-lg"
        style={{ backgroundColor: "#0d0e14", borderColor: `${color}35`, color }}
      >
        <motion.span
          className="w-1.5 h-1.5 rounded-full"
          style={{ backgroundColor: color }}
          animate={{ opacity: [1, 0.4, 1] }}
          transition={{ duration: 1.8, repeat: Infinity }}
        />
        <span>{getModeLabel(mode)}</span>
        <span className="text-white/25">{open ? "▲" : "▼"}</span>
      </motion.button>
    </div>
  );
}
