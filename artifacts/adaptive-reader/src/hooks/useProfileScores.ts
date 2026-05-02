import { useCallback, useRef, useState } from "react";
import type { EmailType } from "@/data/emailTemplates";

export interface ProfileScores {
  scannerScore: number;
  depthScore: number;
  urgencyBias: number;
  overwhelmScore: number;
}

export interface Interaction {
  timeSpentMs: number;
  scrollDepth: number;
  emailType: EmailType;
  wasArchived: boolean;
  unreadCount: number;
}

const INITIAL: ProfileScores = {
  scannerScore: 28,
  depthScore: 32,
  urgencyBias: 25,
  overwhelmScore: 22,
};

function clamp(v: number) { return Math.min(100, Math.max(0, v)); }

function applyInteraction(scores: ProfileScores, i: Interaction): ProfileScores {
  let { scannerScore, depthScore, urgencyBias, overwhelmScore } = scores;
  const { timeSpentMs, scrollDepth, emailType, wasArchived, unreadCount } = i;

  const secs = timeSpentMs / 1000;

  // Time-based
  if (secs < 1.5) {
    scannerScore += 14;
    depthScore -= 7;
  } else if (secs < 4) {
    scannerScore += 7;
    depthScore -= 3;
  } else if (secs > 18 && scrollDepth > 45) {
    depthScore += 16;
    scannerScore -= 9;
  } else if (secs > 10) {
    depthScore += 8;
    scannerScore -= 4;
  }

  // Scroll depth bonus
  if (scrollDepth > 70) {
    depthScore += 8;
  }

  // Urgency behaviour
  if (emailType === "urgent") {
    if (secs < 10) urgencyBias += 12;
    else urgencyBias += 5;
  } else {
    urgencyBias = Math.max(0, urgencyBias - 2);
  }

  // Quick archive
  if (wasArchived && secs < 2) {
    scannerScore += 8;
    overwhelmScore = Math.max(0, overwhelmScore - 3);
  }

  // Inbox size pressure
  if (unreadCount > 14) {
    overwhelmScore += 18;
  } else if (unreadCount > 8) {
    overwhelmScore += 9;
  } else if (unreadCount < 4) {
    overwhelmScore -= 8;
  }

  // Newsletter/promo quick close → reinforce scanner
  if ((emailType === "newsletter" || emailType === "promo") && secs < 3) {
    scannerScore += 6;
  }

  return {
    scannerScore: clamp(scannerScore),
    depthScore: clamp(depthScore),
    urgencyBias: clamp(urgencyBias),
    overwhelmScore: clamp(overwhelmScore),
  };
}

export function useProfileScores() {
  const [scores, setScores] = useState<ProfileScores>(INITIAL);
  const interactionCount = useRef(0);

  const recordInteraction = useCallback((i: Interaction) => {
    interactionCount.current += 1;
    setScores((prev) => applyInteraction(prev, i));
  }, []);

  return { scores, recordInteraction };
}
