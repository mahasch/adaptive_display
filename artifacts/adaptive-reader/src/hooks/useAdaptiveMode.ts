import { useMemo } from "react";
import type { ProfileScores } from "./useProfileScores";

export type AdaptiveMode = "scanner" | "reader" | "triage" | "focus";

export interface ModeChange {
  mode: AdaptiveMode;
  reason: string;
}

export function deriveMode(scores: ProfileScores): AdaptiveMode {
  const { scannerScore, depthScore, urgencyBias, overwhelmScore } = scores;
  // Priority order: overwhelm > focus > scanner > reader
  if (overwhelmScore > 60) return "triage";
  if (urgencyBias > 70) return "focus";
  if (scannerScore > 60) return "scanner";
  if (depthScore > 60) return "reader";
  return "reader";
}

export function getModeReason(mode: AdaptiveMode, scores: ProfileScores): string {
  switch (mode) {
    case "scanner":
      return `scanner score ${scores.scannerScore} — you've been reading fast`;
    case "reader":
      return `depth score ${scores.depthScore} — you're reading carefully`;
    case "triage":
      return `overwhelm score ${scores.overwhelmScore} — inbox needs sorting`;
    case "focus":
      return `urgency bias ${scores.urgencyBias} — you keep opening urgent emails first`;
  }
}

export function getModeLabel(mode: AdaptiveMode): string {
  switch (mode) {
    case "scanner": return "Scanner Mode";
    case "reader": return "Reader Mode";
    case "triage": return "Triage Mode";
    case "focus": return "Focus Mode";
  }
}

export function useAdaptiveMode(scores: ProfileScores) {
  return useMemo(() => deriveMode(scores), [scores]);
}
