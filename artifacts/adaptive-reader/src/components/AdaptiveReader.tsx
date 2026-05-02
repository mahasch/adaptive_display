import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useBehaviorTracker } from "@/hooks/useBehaviorTracker";
import { useAdaptiveMode, getModeDescription, type AdaptiveMode } from "@/hooks/useAdaptiveMode";
import ScanLayout from "@/components/layouts/ScanLayout";
import FocusLayout from "@/components/layouts/FocusLayout";
import ExecutiveLayout from "@/components/layouts/ExecutiveLayout";
import DeepDiveLayout from "@/components/layouts/DeepDiveLayout";
import DebugPanel from "@/components/DebugPanel";

function ObservingLayout() {
  return (
    <div className="min-h-screen bg-[#faf8f3] font-sans flex flex-col">
      <header className="max-w-2xl mx-auto w-full px-6 pt-12 pb-6">
        <div className="flex items-center gap-2 mb-8">
          <span className="w-2 h-2 rounded-full bg-[#1a1a1a]/20 animate-pulse" />
          <span className="text-xs font-semibold tracking-widest uppercase text-[#1a1a1a]/40">
            Reading you
          </span>
        </div>
        <h1 className="text-4xl font-serif font-light text-[#1a1a1a] leading-tight">
          The interface is watching.<br />
          <span className="text-[#1a1a1a]/40">You won't notice when it changes.</span>
        </h1>
        <p className="mt-4 text-base text-[#5a5248] leading-relaxed max-w-lg">
          No questions. No toggles. Just read. Within 20 seconds, your scroll speed, hover patterns, and reading pace will reshape this page around you — automatically.
        </p>
      </header>

      <div className="max-w-2xl mx-auto w-full px-6 space-y-6 pb-20">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="space-y-2 animate-pulse">
            <div className="h-3 bg-[#1a1a1a]/8 rounded w-24" />
            <div className="h-5 bg-[#1a1a1a]/10 rounded w-full" />
            <div className="h-5 bg-[#1a1a1a]/10 rounded w-4/5" />
            <div className="h-4 bg-[#1a1a1a]/6 rounded w-3/4" />
          </div>
        ))}
      </div>
    </div>
  );
}

function MorphToast({ mode, description }: { mode: AdaptiveMode; description: string }) {
  const colors: Record<AdaptiveMode, string> = {
    observing: "#6b7280",
    scan: "#6c63ff",
    focus: "#2d6a4f",
    executive: "#0070f3",
    deep: "#f59e0b",
  };
  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -12, scale: 0.96 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className="fixed top-5 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 px-4 py-2.5 rounded-full shadow-xl text-sm font-sans border border-white/10"
      style={{ backgroundColor: "#0d0e14", color: colors[mode] }}
    >
      <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ backgroundColor: colors[mode] }} />
      <span className="font-medium">✦ Adapting to you</span>
      <span className="text-white/30 text-xs">·</span>
      <span className="text-white/50 text-xs">{description}</span>
    </motion.div>
  );
}

export default function AdaptiveReader() {
  const metrics = useBehaviorTracker();
  const { mode, scores } = useAdaptiveMode(metrics);
  const prevMode = useRef<AdaptiveMode>("observing");
  const [showToast, setShowToast] = useState(false);

  useEffect(() => {
    if (mode !== "observing" && prevMode.current === "observing") {
      setShowToast(true);
      const t = setTimeout(() => setShowToast(false), 3500);
      prevMode.current = mode;
      return () => clearTimeout(t);
    }
  }, [mode]);

  return (
    <>
      <AnimatePresence>
        {showToast && (
          <MorphToast key="toast" mode={mode} description={getModeDescription(mode)} />
        )}
      </AnimatePresence>

      <AnimatePresence mode="wait">
        <motion.div
          key={mode}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35 }}
        >
          {mode === "observing" && <ObservingLayout />}
          {mode === "scan" && <ScanLayout />}
          {mode === "focus" && <FocusLayout />}
          {mode === "executive" && <ExecutiveLayout />}
          {mode === "deep" && <DeepDiveLayout />}
        </motion.div>
      </AnimatePresence>

      <DebugPanel metrics={metrics} mode={mode} scores={scores} />
    </>
  );
}
