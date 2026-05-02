import { useCallback, useEffect, useRef, useState } from "react";
import type { Email } from "@/data/emailTemplates";

export type Zone = 1 | 2 | 3;

export interface SenderProfile {
  email: string;
  name: string;
  zone: Zone;
  confidence: number; // 0–1
  manualOverride: boolean; // user undid twice → stop auto-assigning
  undoCount: number;

  // Stats
  totalSeen: number;
  openCount: number;
  openRate: number;
  archiveWithoutOpenCount: number;
  archiveWithoutOpen: number;
  replyCount: number;
  replyRate: number;
  totalTimeToOpenMs: number;  // sum, divide by openCount
  avgTimeToOpenMs: number;
  totalReadDurationMs: number; // sum, divide by openCount
  avgReadDurationMs: number;

  // Internal
  interactionsSinceLastCalc: number;
  lastZoneChange: { fromZone: Zone; timestamp: number } | null;
  prevZone: Zone | null;
}

export interface PatternProfile {
  sessionStartTime: number;
  archivesSoFar: number;
  opensSoFar: number;
  sessionLength: "quick" | "deep" | "unknown";
  dominantPersona: "worker" | "researcher" | "casual" | "overwhelmed" | "unknown";
}

export interface RecordInteractionParams {
  email: Email;
  action: "opened" | "archived-unread" | "replied" | "closed";
  timeToOpenMs?: number;   // time from email arrival to open
  readDurationMs?: number; // how long they had it open
}

// ── Seeded initial profiles (makes the demo interesting from launch) ────────
const SEEDED_PROFILES: Record<string, Omit<SenderProfile, "lastZoneChange" | "prevZone">> = {
  "priya@work.com": {
    email: "priya@work.com", name: "Priya Nair",
    zone: 1, confidence: 0.72, manualOverride: false, undoCount: 0,
    totalSeen: 8, openCount: 7, openRate: 0.875,
    archiveWithoutOpenCount: 1, archiveWithoutOpen: 0.125,
    replyCount: 2, replyRate: 0.25,
    totalTimeToOpenMs: 420_000, avgTimeToOpenMs: 60_000,
    totalReadDurationMs: 56_000, avgReadDurationMs: 8_000,
    interactionsSinceLastCalc: 0,
  },
  "mum@gmail.com": {
    email: "mum@gmail.com", name: "Mum",
    zone: 1, confidence: 0.65, manualOverride: false, undoCount: 0,
    totalSeen: 5, openCount: 5, openRate: 1.0,
    archiveWithoutOpenCount: 0, archiveWithoutOpen: 0,
    replyCount: 2, replyRate: 0.4,
    totalTimeToOpenMs: 900_000, avgTimeToOpenMs: 180_000,
    totalReadDurationMs: 90_000, avgReadDurationMs: 18_000,
    interactionsSinceLastCalc: 0,
  },
  "tom@work.com": {
    email: "tom@work.com", name: "Tom Lee",
    zone: 2, confidence: 0.55, manualOverride: false, undoCount: 0,
    totalSeen: 6, openCount: 4, openRate: 0.67,
    archiveWithoutOpenCount: 1, archiveWithoutOpen: 0.17,
    replyCount: 1, replyRate: 0.17,
    totalTimeToOpenMs: 1_440_000, avgTimeToOpenMs: 360_000,
    totalReadDurationMs: 48_000, avgReadDurationMs: 12_000,
    interactionsSinceLastCalc: 0,
  },
  "sarah@personal.com": {
    email: "sarah@personal.com", name: "Sarah Park",
    zone: 2, confidence: 0.50, manualOverride: false, undoCount: 0,
    totalSeen: 4, openCount: 3, openRate: 0.75,
    archiveWithoutOpenCount: 0, archiveWithoutOpen: 0,
    replyCount: 1, replyRate: 0.25,
    totalTimeToOpenMs: 720_000, avgTimeToOpenMs: 240_000,
    totalReadDurationMs: 12_000, avgReadDurationMs: 4_000,
    interactionsSinceLastCalc: 0,
  },
  "noreply@medium.com": {
    email: "noreply@medium.com", name: "Medium Daily Digest",
    zone: 2, confidence: 0.45, manualOverride: false, undoCount: 0,
    totalSeen: 6, openCount: 2, openRate: 0.33,
    archiveWithoutOpenCount: 3, archiveWithoutOpen: 0.5,
    replyCount: 0, replyRate: 0,
    totalTimeToOpenMs: 7_200_000, avgTimeToOpenMs: 3_600_000,
    totalReadDurationMs: 60_000, avgReadDurationMs: 30_000,
    interactionsSinceLastCalc: 0,
  },
  "noreply@github.com": {
    email: "noreply@github.com", name: "GitHub",
    zone: 3, confidence: 0.68, manualOverride: false, undoCount: 0,
    totalSeen: 9, openCount: 2, openRate: 0.22,
    archiveWithoutOpenCount: 6, archiveWithoutOpen: 0.67,
    replyCount: 0, replyRate: 0,
    totalTimeToOpenMs: 5_400_000, avgTimeToOpenMs: 2_700_000,
    totalReadDurationMs: 8_000, avgReadDurationMs: 4_000,
    interactionsSinceLastCalc: 0,
  },
  "noreply@figma.com": {
    email: "noreply@figma.com", name: "Figma",
    zone: 3, confidence: 0.71, manualOverride: false, undoCount: 0,
    totalSeen: 7, openCount: 1, openRate: 0.14,
    archiveWithoutOpenCount: 5, archiveWithoutOpen: 0.71,
    replyCount: 0, replyRate: 0,
    totalTimeToOpenMs: 3_600_000, avgTimeToOpenMs: 3_600_000,
    totalReadDurationMs: 4_000, avgReadDurationMs: 4_000,
    interactionsSinceLastCalc: 0,
  },
};

function buildInitialProfiles(): Record<string, SenderProfile> {
  const result: Record<string, SenderProfile> = {};
  for (const [k, v] of Object.entries(SEEDED_PROFILES)) {
    result[k] = { ...v, lastZoneChange: null, prevZone: null };
  }
  return result;
}

// ── Zone assignment logic ──────────────────────────────────────────────────
function computeZone(p: SenderProfile): Zone {
  if (p.totalSeen < 3) return 2; // not enough data
  if (p.replyRate > 0.3) return 1; // always Act if replies often
  if (p.archiveWithoutOpen > 0.6 && p.openRate < 0.2) return 3;
  if (p.openRate > 0.7 && p.avgTimeToOpenMs < 120_000) return 1;
  return 2;
}

function inferPersona(profiles: Record<string, SenderProfile>): PatternProfile["dominantPersona"] {
  const vals = Object.values(profiles);
  if (vals.length < 3) return "unknown";
  const avgArchive = vals.reduce((s, p) => s + p.archiveWithoutOpen, 0) / vals.length;
  const avgOpen = vals.reduce((s, p) => s + p.openRate, 0) / vals.length;
  if (avgArchive > 0.5) return "overwhelmed";
  if (avgOpen > 0.7) return "researcher";
  if (avgOpen < 0.4) return "worker";
  return "casual";
}

const CALC_INTERVAL = 3; // recalculate zone every N interactions

// ── Hook ───────────────────────────────────────────────────────────────────
export function useAdaptiveProfile() {
  const [senderProfiles, setSenderProfiles] = useState<Record<string, SenderProfile>>(buildInitialProfiles);
  const [patternProfile, setPatternProfile] = useState<PatternProfile>({
    sessionStartTime: Date.now(),
    archivesSoFar: 0,
    opensSoFar: 0,
    sessionLength: "unknown",
    dominantPersona: "unknown",
  });

  // Clear ghost labels after 5s
  const ghostTimers = useRef<Record<string, ReturnType<typeof setTimeout>>>({});

  const clearGhost = useCallback((senderEmail: string) => {
    setSenderProfiles((prev) => {
      const p = prev[senderEmail];
      if (!p) return prev;
      return { ...prev, [senderEmail]: { ...p, lastZoneChange: null } };
    });
  }, []);

  // ── Ensure sender exists ─────────────────────────────────────────────────
  const ensureSender = useCallback((email: string, name: string): SenderProfile => {
    return senderProfiles[email] ?? {
      email, name,
      zone: 2, confidence: 0.3, manualOverride: false, undoCount: 0,
      totalSeen: 0, openCount: 0, openRate: 0,
      archiveWithoutOpenCount: 0, archiveWithoutOpen: 0,
      replyCount: 0, replyRate: 0,
      totalTimeToOpenMs: 0, avgTimeToOpenMs: 999_999,
      totalReadDurationMs: 0, avgReadDurationMs: 0,
      interactionsSinceLastCalc: 0,
      lastZoneChange: null, prevZone: null,
    };
  }, [senderProfiles]);

  // ── getZone ──────────────────────────────────────────────────────────────
  const getZone = useCallback(
    (senderEmail: string): Zone => senderProfiles[senderEmail]?.zone ?? 2,
    [senderProfiles]
  );

  // ── recordInteraction ────────────────────────────────────────────────────
  const recordInteraction = useCallback((params: RecordInteractionParams) => {
    const { email, action, timeToOpenMs, readDurationMs } = params;
    const senderEmail = email.fromEmail;
    const senderName = email.from;

    setSenderProfiles((prev) => {
      const p: SenderProfile = prev[senderEmail] ?? {
        email: senderEmail, name: senderName,
        zone: 2, confidence: 0.3, manualOverride: false, undoCount: 0,
        totalSeen: 0, openCount: 0, openRate: 0,
        archiveWithoutOpenCount: 0, archiveWithoutOpen: 0,
        replyCount: 0, replyRate: 0,
        totalTimeToOpenMs: 0, avgTimeToOpenMs: 999_999,
        totalReadDurationMs: 0, avgReadDurationMs: 0,
        interactionsSinceLastCalc: 0,
        lastZoneChange: null, prevZone: null,
      };

      let updated = { ...p };
      updated.totalSeen += 1;
      updated.interactionsSinceLastCalc += 1;

      if (action === "opened") {
        updated.openCount += 1;
        if (timeToOpenMs !== undefined) {
          updated.totalTimeToOpenMs += timeToOpenMs;
          updated.avgTimeToOpenMs = updated.totalTimeToOpenMs / updated.openCount;
        }
        if (readDurationMs !== undefined) {
          updated.totalReadDurationMs += readDurationMs;
          updated.avgReadDurationMs = updated.totalReadDurationMs / updated.openCount;
        }
      } else if (action === "archived-unread") {
        updated.archiveWithoutOpenCount += 1;
      } else if (action === "replied") {
        updated.openCount += 1;
        updated.replyCount += 1;
        if (readDurationMs !== undefined) {
          updated.totalReadDurationMs += readDurationMs;
          updated.avgReadDurationMs = updated.totalReadDurationMs / updated.openCount;
        }
      }

      updated.openRate = updated.totalSeen > 0 ? updated.openCount / updated.totalSeen : 0;
      updated.archiveWithoutOpen = updated.totalSeen > 0 ? updated.archiveWithoutOpenCount / updated.totalSeen : 0;
      updated.replyRate = updated.totalSeen > 0 ? updated.replyCount / updated.totalSeen : 0;

      // Zone recalculation every CALC_INTERVAL interactions
      if (!updated.manualOverride && updated.interactionsSinceLastCalc >= CALC_INTERVAL) {
        const newZone = computeZone(updated);
        updated.interactionsSinceLastCalc = 0;
        if (newZone !== updated.zone) {
          const fromZone = updated.zone;
          updated.prevZone = fromZone;
          updated.zone = newZone;
          updated.confidence = Math.min(1, updated.confidence + 0.15);
          updated.lastZoneChange = { fromZone, timestamp: Date.now() };

          // Schedule ghost label removal
          const existing = ghostTimers.current[senderEmail];
          if (existing) clearTimeout(existing);
          ghostTimers.current[senderEmail] = setTimeout(() => {
            clearGhost(senderEmail);
          }, 5000);
        } else {
          updated.confidence = Math.min(1, updated.confidence + 0.1);
        }
      }

      return { ...prev, [senderEmail]: updated };
    });

    // Update pattern profile
    setPatternProfile((prev) => {
      const a = action === "archived-unread" ? prev.archivesSoFar + 1 : prev.archivesSoFar;
      const o = action === "opened" || action === "replied" ? prev.opensSoFar + 1 : prev.opensSoFar;
      const total = a + o;
      const sessionLength: PatternProfile["sessionLength"] =
        total < 3 ? "unknown" : a / total > 0.7 ? "quick" : o / total > 0.6 ? "deep" : "unknown";
      return { ...prev, archivesSoFar: a, opensSoFar: o, sessionLength };
    });
  }, [clearGhost]);

  // Update persona periodically
  useEffect(() => {
    const persona = inferPersona(senderProfiles);
    setPatternProfile((prev) => ({ ...prev, dominantPersona: persona }));
  }, [senderProfiles]);

  // ── undoZoneAssignment ───────────────────────────────────────────────────
  const undoZoneAssignment = useCallback((senderEmail: string) => {
    setSenderProfiles((prev) => {
      const p = prev[senderEmail];
      if (!p) return prev;
      const undoCount = p.undoCount + 1;
      const reverted = p.prevZone ?? 2;
      return {
        ...prev,
        [senderEmail]: {
          ...p,
          zone: reverted,
          prevZone: p.zone,
          undoCount,
          manualOverride: undoCount >= 2,
          confidence: Math.max(0.1, p.confidence - 0.3),
          lastZoneChange: null,
          interactionsSinceLastCalc: 0,
        },
      };
    });
  }, []);

  // ── resetProfile ─────────────────────────────────────────────────────────
  const resetProfile = useCallback(() => {
    setSenderProfiles(buildInitialProfiles());
    setPatternProfile({
      sessionStartTime: Date.now(),
      archivesSoFar: 0,
      opensSoFar: 0,
      sessionLength: "unknown",
      dominantPersona: "unknown",
    });
  }, []);

  return {
    senderProfiles,
    patternProfile,
    getZone,
    recordInteraction,
    undoZoneAssignment,
    resetProfile,
  };
}
