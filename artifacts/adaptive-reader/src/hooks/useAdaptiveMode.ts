import { useMemo } from "react";
import type { BehaviorMetrics } from "./useBehaviorTracker";

export type AdaptiveMode = "observing" | "scan" | "focus" | "executive" | "deep";

export interface ModeScores {
  scan: number;
  focus: number;
  executive: number;
  deep: number;
}

export function scoreMode(m: BehaviorMetrics): ModeScores {
  const { scrollVelocity, hoverDuration, tabSwitches, clicksPerMinute, deviceType, timeOfDay, referrer, avgSectionReadTime } = m;

  const isMobile = deviceType === "mobile";
  const isDesktop = deviceType === "desktop";
  const isMorning = timeOfDay >= 6 && timeOfDay < 12;
  const isEvening = timeOfDay >= 17 && timeOfDay < 22;
  const isLateNight = timeOfDay >= 22 || timeOfDay < 5;
  const fromLinkedIn = referrer.toLowerCase().includes("linkedin");
  const fromReddit = referrer.toLowerCase().includes("reddit");
  const fromTwitter = referrer.toLowerCase().includes("twitter") || referrer.toLowerCase().includes("x.com");

  const scores: ModeScores = { scan: 0, focus: 0, executive: 0, deep: 0 };

  // SCAN signals
  if (scrollVelocity > 600) scores.scan += 35;
  if (scrollVelocity > 1000) scores.scan += 20;
  if (isMobile) scores.scan += 25;
  if (isEvening) scores.scan += 15;
  if (hoverDuration < 600 && hoverDuration > 0) scores.scan += 20;
  if (clicksPerMinute > 6) scores.scan += 15;
  if (fromTwitter || fromReddit) scores.scan += 20;

  // FOCUS signals
  if (scrollVelocity > 0 && scrollVelocity < 300) scores.focus += 40;
  if (isDesktop) scores.focus += 15;
  if (isMorning) scores.focus += 25;
  if (hoverDuration > 1500) scores.focus += 20;
  if (avgSectionReadTime > 4) scores.focus += 20;

  // EXECUTIVE signals
  if (tabSwitches >= 2) scores.executive += 35;
  if (tabSwitches >= 4) scores.executive += 20;
  if (fromLinkedIn) scores.executive += 60;
  if (scrollVelocity > 500 && isDesktop) scores.executive += 15;
  if (clicksPerMinute > 4 && clicksPerMinute < 8) scores.executive += 15;

  // DEEP signals
  if (isLateNight) scores.deep += 45;
  if (hoverDuration > 2500) scores.deep += 35;
  if (isDesktop) scores.deep += 10;
  if (avgSectionReadTime > 8) scores.deep += 25;
  if (scrollVelocity > 0 && scrollVelocity < 200) scores.deep += 20;

  return scores;
}

export function classifyMode(m: BehaviorMetrics): AdaptiveMode {
  if (!m.isReady) return "observing";

  const scores = scoreMode(m);
  const entries = Object.entries(scores) as [AdaptiveMode, number][];
  const best = entries.reduce((a, b) => (b[1] > a[1] ? b : a));

  if (best[1] < 25) return "scan";
  return best[0];
}

export function getModeLabel(mode: AdaptiveMode): string {
  switch (mode) {
    case "scan": return "Scan Mode";
    case "focus": return "Focus Mode";
    case "executive": return "Executive Mode";
    case "deep": return "Deep Dive";
    case "observing": return "Observing…";
  }
}

export function getModeDescription(mode: AdaptiveMode): string {
  switch (mode) {
    case "scan": return "Fast scroll detected — showing headlines only";
    case "focus": return "Slow read pace — long-form layout enabled";
    case "executive": return "Tab switching / LinkedIn — summary mode";
    case "deep": return "Late night + long hovers — deep dive mode";
    case "observing": return "Reading your behaviour…";
  }
}

export function useAdaptiveMode(metrics: BehaviorMetrics): { mode: AdaptiveMode; scores: ModeScores } {
  const mode = useMemo(() => classifyMode(metrics), [metrics]);
  const scores = useMemo(() => scoreMode(metrics), [metrics]);
  return { mode, scores };
}
