import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { BehaviorMetrics } from "@/hooks/useBehaviorTracker";
import type { AdaptiveMode, ModeScores } from "@/hooks/useAdaptiveMode";
import { getModeLabel, getModeDescription } from "@/hooks/useAdaptiveMode";

const MODE_COLORS: Record<AdaptiveMode, string> = {
  observing: "#6b7280",
  scan: "#6c63ff",
  focus: "#2d6a4f",
  executive: "#0070f3",
  deep: "#f59e0b",
};

interface Props {
  metrics: BehaviorMetrics;
  mode: AdaptiveMode;
  scores: ModeScores;
}

function SignalBar({ label, value, max, color }: { label: string; value: number; max: number; color: string }) {
  const pct = Math.min(100, (value / max) * 100);
  return (
    <div>
      <div className="flex justify-between items-center mb-0.5">
        <span className="text-[10px] text-white/40 font-mono">{label}</span>
        <span className="text-[10px] text-white/60 font-mono tabular-nums">{value}</span>
      </div>
      <div className="h-1 rounded-full bg-white/5 overflow-hidden">
        <motion.div
          className="h-full rounded-full"
          style={{ backgroundColor: color }}
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.6 }}
        />
      </div>
    </div>
  );
}

export default function DebugPanel({ metrics, mode, scores }: Props) {
  const [open, setOpen] = useState(false);
  const color = MODE_COLORS[mode];
  const progress = Math.min(100, (metrics.observingSeconds / 20) * 100);

  return (
    <div className="fixed bottom-5 right-5 z-50 font-mono">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="mb-2 w-64 bg-[#0d0e14]/95 backdrop-blur border border-white/10 rounded-xl p-4 shadow-2xl"
          >
            <p className="text-[10px] tracking-widest uppercase text-white/30 mb-3">Signal Monitor</p>

            <div className="space-y-2.5 mb-4">
              <SignalBar label="scroll velocity (px/s)" value={metrics.scrollVelocity} max={1500} color="#6c63ff" />
              <SignalBar label="hover duration (ms)" value={metrics.hoverDuration} max={4000} color="#10b981" />
              <SignalBar label="tab switches" value={metrics.tabSwitches} max={8} color="#f59e0b" />
              <SignalBar label="clicks/min" value={metrics.clicksPerMinute} max={15} color="#ef4444" />
              <SignalBar label="section read time (s)" value={metrics.avgSectionReadTime} max={20} color="#06b6d4" />
            </div>

            <div className="border-t border-white/5 pt-3 space-y-1 mb-4">
              <div className="flex justify-between">
                <span className="text-[10px] text-white/30">device</span>
                <span className="text-[10px] text-white/60">{metrics.deviceType}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[10px] text-white/30">time of day</span>
                <span className="text-[10px] text-white/60">{String(metrics.timeOfDay).padStart(2, "0")}:xx</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[10px] text-white/30">referrer</span>
                <span className="text-[10px] text-white/60 truncate ml-2 max-w-[120px]">
                  {metrics.referrer ? new URL(metrics.referrer).hostname : "direct"}
                </span>
              </div>
            </div>

            <div className="border-t border-white/5 pt-3">
              <p className="text-[10px] text-white/30 mb-2">mode scores</p>
              {(Object.entries(scores) as [string, number][]).map(([m, s]) => (
                <div key={m} className="flex justify-between items-center mb-1">
                  <span className="text-[10px] text-white/40">{m}</span>
                  <div className="flex items-center gap-2">
                    <div className="w-20 h-1 rounded-full bg-white/5 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-white/30 transition-all duration-500"
                        style={{ width: `${Math.min(100, (s / 120) * 100)}%` }}
                      />
                    </div>
                    <span className="text-[10px] text-white/50 tabular-nums w-6 text-right">{s}</span>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 px-3 py-2 rounded-full border text-xs shadow-lg transition-all"
        style={{
          backgroundColor: "#0d0e14",
          borderColor: `${color}40`,
          color: color,
        }}
        whileHover={{ scale: 1.04 }}
        whileTap={{ scale: 0.97 }}
      >
        {mode === "observing" ? (
          <>
            <span className="w-1.5 h-1.5 rounded-full bg-white/40 animate-pulse" />
            <span>observing ({metrics.observingSeconds}s / 20s)</span>
          </>
        ) : (
          <>
            <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ backgroundColor: color }} />
            <span>{getModeLabel(mode)}</span>
          </>
        )}
        <span className="text-white/30">{open ? "▲" : "▼"}</span>
      </motion.button>

      {mode === "observing" && (
        <div className="mt-1.5 h-0.5 rounded-full bg-white/5 overflow-hidden">
          <motion.div
            className="h-full rounded-full bg-white/30"
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.5 }}
          />
        </div>
      )}
    </div>
  );
}
