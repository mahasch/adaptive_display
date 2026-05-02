import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { AdaptiveMode } from "@/hooks/useAdaptiveMode";
import { getModeLabel, getModeReason } from "@/hooks/useAdaptiveMode";
import type { ProfileScores } from "@/hooks/useProfileScores";

const MODE_COLORS: Record<AdaptiveMode, string> = {
  scanner: "#6c63ff",
  reader: "#2d6a4f",
  triage: "#f59e0b",
  focus: "#ef4444",
};

interface Props {
  mode: AdaptiveMode;
  scores: ProfileScores;
  prevMode: AdaptiveMode | null;
}

export default function ModeBadge({ mode, scores, prevMode }: Props) {
  const [visible, setVisible] = useState(false);
  const [displayMode, setDisplayMode] = useState<AdaptiveMode>(mode);

  useEffect(() => {
    if (prevMode !== null && prevMode !== mode) {
      setDisplayMode(mode);
      setVisible(true);
      const t = setTimeout(() => setVisible(false), 4000);
      return () => clearTimeout(t);
    }
  }, [mode, prevMode]);

  const color = MODE_COLORS[displayMode];

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.92 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 12, scale: 0.95 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="fixed bottom-16 right-4 z-50 max-w-xs"
        >
          <div
            className="flex items-start gap-3 px-4 py-3 rounded-2xl shadow-2xl border text-sm"
            style={{ backgroundColor: "#0d0e14", borderColor: `${color}30` }}
          >
            <motion.span
              className="flex-shrink-0 w-2 h-2 rounded-full mt-0.5"
              style={{ backgroundColor: color }}
              animate={{ scale: [1, 1.3, 1] }}
              transition={{ duration: 0.6, repeat: 2 }}
            />
            <div>
              <p className="font-semibold" style={{ color }}>
                Switched to {getModeLabel(displayMode)}
              </p>
              <p className="text-xs text-white/40 mt-0.5 capitalize">
                {getModeReason(displayMode, scores)}
              </p>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
