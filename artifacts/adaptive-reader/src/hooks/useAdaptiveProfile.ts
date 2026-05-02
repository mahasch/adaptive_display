import { useCallback, useState } from "react";
import type { Email, EmailType } from "@/data/emailTemplates";

export type PresentationState = "expanded" | "collapsed" | "grouped" | "summarised";

interface TypePreference {
  state: PresentationState;
  confidence: number;
}

export interface UserProfile {
  typePreferences: Record<EmailType, TypePreference>;
  senderPreferences: Record<string, PresentationState>;
  behaviourHistory: Array<{
    timestamp: number;
    emailType: EmailType;
    action: string;
    resultedIn: PresentationState;
  }>;
  scores: {
    scannerScore: number;
    depthScore: number;
    overwhelmScore: number;
    urgencyBias: number;
  };
  lastAction: string | null;
}

export interface RecordInteractionParams {
  emailId: string;
  emailType: EmailType;
  senderEmail: string;
  action: "open-close-fast" | "read-deep" | "skim" | "archive-unread" | "manual-expand";
  timeSpentMs?: number;
  scrollDepth?: number;
  unreadCount?: number;
}

const DEFAULT_PROFILE: UserProfile = {
  typePreferences: {
    urgent:     { state: "expanded",   confidence: 0.8 },
    newsletter: { state: "summarised", confidence: 0.7 },
    promo:      { state: "grouped",    confidence: 0.8 },
    thread:     { state: "expanded",   confidence: 0.7 },
    oneliner:   { state: "collapsed",  confidence: 0.8 },
  },
  senderPreferences: {},
  behaviourHistory: [],
  scores: {
    scannerScore: 28,
    depthScore: 32,
    overwhelmScore: 15,
    urgencyBias: 25,
  },
  lastAction: null,
};

const DEFAULT_ARCHIVES: Record<EmailType, number> = {
  urgent: 0, newsletter: 0, promo: 0, thread: 0, oneliner: 0,
};

const TYPE_NAMES: Record<EmailType, string> = {
  urgent: "urgent",
  newsletter: "newsletter",
  thread: "thread",
  promo: "promo",
  oneliner: "one-liner",
};

function clamp(v: number): number {
  return Math.min(100, Math.max(0, v));
}

function updatePreference(current: TypePreference, signal: PresentationState): TypePreference {
  if (current.state === signal) {
    return { state: current.state, confidence: Math.min(1, current.confidence + 0.2) };
  }
  const newConf = current.confidence - 0.2;
  if (newConf <= 0) {
    return { state: signal, confidence: 0.2 };
  }
  return { state: current.state, confidence: newConf };
}

export function useAdaptiveProfile() {
  const [profile, setProfile] = useState<UserProfile>(DEFAULT_PROFILE);
  const [emailOverrides, setEmailOverrides] = useState<Record<string, PresentationState>>({});
  const [pendingArchives, setPendingArchives] = useState<Record<EmailType, number>>(DEFAULT_ARCHIVES);
  const [showAllExpanded, setShowAllExpanded] = useState(false);

  const getEmailState = useCallback(
    (email: Email): PresentationState => {
      if (showAllExpanded) return "expanded";
      const override = emailOverrides[email.id];
      if (override !== undefined) return override;
      const senderPref = profile.senderPreferences[email.fromEmail];
      if (senderPref !== undefined) return senderPref;
      return profile.typePreferences[email.type].state;
    },
    [showAllExpanded, emailOverrides, profile]
  );

  const recordInteraction = useCallback((params: RecordInteractionParams) => {
    const {
      emailId,
      emailType,
      senderEmail,
      action,
      timeSpentMs = 0,
      scrollDepth = 0,
      unreadCount = 0,
    } = params;

    if (action === "archive-unread") {
      setPendingArchives((prev) => {
        const newCount = (prev[emailType] ?? 0) + 1;
        if (newCount >= 3) {
          setProfile((p) => {
            const grouped = updatePreference(p.typePreferences[emailType], "grouped");
            return {
              ...p,
              typePreferences: { ...p.typePreferences, [emailType]: grouped },
              lastAction: `auto-grouped ${TYPE_NAMES[emailType]} · ${newCount} archives without opening`,
            };
          });
          return { ...prev, [emailType]: 0 };
        }
        return { ...prev, [emailType]: newCount };
      });
      return;
    }

    if (action === "manual-expand") {
      setEmailOverrides((prev) => ({ ...prev, [emailId]: "expanded" }));
      setProfile((prev) => {
        const updated = updatePreference(prev.typePreferences[emailType], "expanded");
        return {
          ...prev,
          typePreferences: { ...prev.typePreferences, [emailType]: updated },
          senderPreferences: { ...prev.senderPreferences, [senderEmail]: "expanded" },
          lastAction: `noted: manually expanded ${TYPE_NAMES[emailType]} from ${senderEmail}`,
          behaviourHistory: [
            { timestamp: Date.now(), emailType, action, resultedIn: "expanded" },
            ...prev.behaviourHistory.slice(0, 19),
          ],
        };
      });
      return;
    }

    setProfile((prev) => {
      const typePref = prev.typePreferences[emailType];
      let signal: PresentationState | null = null;
      let lastAction = prev.lastAction;
      const newScores = { ...prev.scores };

      if (action === "open-close-fast") {
        signal = "collapsed";
        newScores.scannerScore = clamp(newScores.scannerScore + 12);
        newScores.depthScore = clamp(newScores.depthScore - 6);
        lastAction = `auto-collapsed ${TYPE_NAMES[emailType]} · quick close (${Math.round(timeSpentMs / 1000)}s)`;
      } else if (action === "read-deep") {
        signal = "expanded";
        newScores.depthScore = clamp(newScores.depthScore + 14);
        newScores.scannerScore = clamp(newScores.scannerScore - 8);
        lastAction = `reinforced expanded for ${TYPE_NAMES[emailType]} · read ${Math.round(timeSpentMs / 1000)}s`;
      } else if (action === "skim") {
        signal = "summarised";
        newScores.scannerScore = clamp(newScores.scannerScore + 5);
        lastAction = `auto-summarised ${TYPE_NAMES[emailType]} · skim (${Math.round(scrollDepth)}% scroll)`;
      }

      if (emailType === "urgent") {
        newScores.urgencyBias = clamp(newScores.urgencyBias + (timeSpentMs < 5000 ? 10 : 4));
      } else {
        newScores.urgencyBias = clamp(newScores.urgencyBias - 2);
      }

      if (unreadCount > 20) newScores.overwhelmScore = clamp(newScores.overwhelmScore + 20);
      else if (unreadCount > 10) newScores.overwhelmScore = clamp(newScores.overwhelmScore + 8);
      else if (unreadCount < 4) newScores.overwhelmScore = clamp(newScores.overwhelmScore - 8);

      const newPref = signal ? updatePreference(typePref, signal) : typePref;

      return {
        ...prev,
        typePreferences: { ...prev.typePreferences, [emailType]: newPref },
        behaviourHistory: [
          { timestamp: Date.now(), emailType, action, resultedIn: newPref.state },
          ...prev.behaviourHistory.slice(0, 19),
        ],
        scores: newScores,
        lastAction: lastAction,
      };
    });
  }, []);

  const undoAutoState = useCallback((emailId: string, emailType: EmailType) => {
    setEmailOverrides((prev) => ({ ...prev, [emailId]: "expanded" }));
    setProfile((prev) => {
      const current = prev.typePreferences[emailType];
      const updated = { ...current, confidence: Math.max(0, current.confidence - 0.2) };
      return {
        ...prev,
        typePreferences: { ...prev.typePreferences, [emailType]: updated },
        lastAction: `undid auto-${current.state} for ${TYPE_NAMES[emailType]} · confidence ↓`,
      };
    });
  }, []);

  const resetProfile = useCallback(() => {
    setProfile(DEFAULT_PROFILE);
    setEmailOverrides({});
    setPendingArchives(DEFAULT_ARCHIVES);
  }, []);

  return {
    profile,
    emailOverrides,
    getEmailState,
    recordInteraction,
    undoAutoState,
    resetProfile,
    showAllExpanded,
    setShowAllExpanded,
  };
}
