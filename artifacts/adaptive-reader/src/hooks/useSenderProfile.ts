import { useCallback, useEffect, useState } from "react";

export interface SenderRecord {
  email: string;
  name: string;
  skims: number;
  reads: number;
  totalTime: number;
}

export type LearnedBehavior = "skimmer" | "reader" | "unknown";

const STORAGE_KEY = "adaptive_email_profiles";
const MIN_INTERACTIONS = 2;

function load(): Record<string, SenderRecord> {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
  } catch {
    return {};
  }
}

function save(profiles: Record<string, SenderRecord>) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(profiles));
}

export function getLearnedBehavior(record: SenderRecord | undefined): LearnedBehavior {
  if (!record) return "unknown";
  const total = record.skims + record.reads;
  if (total < MIN_INTERACTIONS) return "unknown";
  const skimRate = record.skims / total;
  if (skimRate >= 0.6) return "skimmer";
  if (skimRate <= 0.35) return "reader";
  return "unknown";
}

export function useSenderProfile() {
  const [profiles, setProfiles] = useState<Record<string, SenderRecord>>(load);

  useEffect(() => {
    save(profiles);
  }, [profiles]);

  const recordInteraction = useCallback(
    (senderEmail: string, senderName: string, timeSpentMs: number, wasSkimmed: boolean) => {
      setProfiles((prev) => {
        const existing = prev[senderEmail] || { email: senderEmail, name: senderName, skims: 0, reads: 0, totalTime: 0 };
        return {
          ...prev,
          [senderEmail]: {
            ...existing,
            skims: existing.skims + (wasSkimmed ? 1 : 0),
            reads: existing.reads + (wasSkimmed ? 0 : 1),
            totalTime: existing.totalTime + timeSpentMs,
          },
        };
      });
    },
    []
  );

  const getProfile = useCallback(
    (senderEmail: string): SenderRecord | undefined => profiles[senderEmail],
    [profiles]
  );

  const getLearnedBehaviorForSender = useCallback(
    (senderEmail: string): LearnedBehavior => getLearnedBehavior(profiles[senderEmail]),
    [profiles]
  );

  const clearProfiles = useCallback(() => {
    setProfiles({});
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  return { profiles, recordInteraction, getProfile, getLearnedBehaviorForSender, clearProfiles };
}
