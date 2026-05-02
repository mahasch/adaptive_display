import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence } from "framer-motion";
import { useEmailStream } from "@/hooks/useEmailStream";
import { useProfileScores } from "@/hooks/useProfileScores";
import { useAdaptiveMode } from "@/hooks/useAdaptiveMode";
import type { AdaptiveMode } from "@/hooks/useAdaptiveMode";
import type { Email } from "@/data/emailTemplates";
import ScannerLayout from "@/components/layouts/ScannerLayout";
import ReaderLayout from "@/components/layouts/ReaderLayout";
import TriageLayout from "@/components/layouts/TriageLayout";
import FocusLayout from "@/components/layouts/FocusLayout";
import EmailDetail from "@/components/EmailDetail";
import ModeBadge from "@/components/ModeBadge";
import DebugPanel from "@/components/DebugPanel";

const MODE_BG: Record<AdaptiveMode, string> = {
  scanner: "#0f0f13",
  reader: "#fafafa",
  triage: "#f4f5f7",
  focus: "#fafafa",
};

export default function App() {
  const { emails, markRead, archiveEmail } = useEmailStream();
  const { scores, recordInteraction } = useProfileScores();
  const mode = useAdaptiveMode(scores);
  const prevMode = useRef<AdaptiveMode | null>(null);

  const [selectedEmail, setSelectedEmail] = useState<Email | null>(null);
  const openedAt = useRef<number | null>(null);
  const scrollDepth = useRef(0);

  // Track mode changes for badge
  const [prevModeState, setPrevModeState] = useState<AdaptiveMode | null>(null);
  useEffect(() => {
    if (prevMode.current !== mode) {
      setPrevModeState(prevMode.current);
      prevMode.current = mode;
    }
  }, [mode]);

  const handleSelect = useCallback((email: Email) => {
    // Record leaving previous email
    if (selectedEmail && openedAt.current) {
      const timeSpentMs = Date.now() - openedAt.current;
      recordInteraction({
        timeSpentMs,
        scrollDepth: scrollDepth.current,
        emailType: selectedEmail.type,
        wasArchived: false,
        unreadCount: emails.filter((e) => !e.isRead).length,
      });
    }
    setSelectedEmail(email);
    markRead(email.id);
    openedAt.current = Date.now();
    scrollDepth.current = 0;
  }, [selectedEmail, emails, markRead, recordInteraction]);

  const handleClose = useCallback((action?: "archive") => {
    if (!selectedEmail || !openedAt.current) {
      setSelectedEmail(null);
      return;
    }
    const timeSpentMs = Date.now() - openedAt.current;
    if (action === "archive") {
      archiveEmail(selectedEmail.id);
    }
    recordInteraction({
      timeSpentMs,
      scrollDepth: scrollDepth.current,
      emailType: selectedEmail.type,
      wasArchived: action === "archive",
      unreadCount: emails.filter((e) => !e.isRead).length,
    });
    setSelectedEmail(null);
    openedAt.current = null;
    scrollDepth.current = 0;
  }, [selectedEmail, emails, archiveEmail, recordInteraction]);

  const handleArchiveFromList = useCallback((id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (selectedEmail?.id === id) setSelectedEmail(null);
    archiveEmail(id);
    recordInteraction({
      timeSpentMs: 800,
      scrollDepth: 0,
      emailType: emails.find((em) => em.id === id)?.type ?? "notification",
      wasArchived: true,
      unreadCount: emails.filter((em) => !em.isRead).length,
    });
  }, [selectedEmail, emails, archiveEmail, recordInteraction]);

  const handleScrollDepth = useCallback((pct: number) => {
    scrollDepth.current = Math.max(scrollDepth.current, pct);
  }, []);

  const listProps = {
    emails,
    selectedId: selectedEmail?.id ?? null,
    onSelect: handleSelect,
    onArchive: handleArchiveFromList,
  };

  return (
    <div className="h-screen flex flex-col overflow-hidden font-sans transition-colors duration-500"
      style={{ backgroundColor: MODE_BG[mode] }}>
      {/* Top bar */}
      <div className={`flex-shrink-0 flex items-center gap-3 px-4 py-2.5 border-b transition-colors duration-500 ${
        mode === "scanner" ? "bg-[#0f0f13] border-white/8" : "bg-white border-[#e5e7eb]"
      }`}>
        <span className={`text-sm font-semibold ${mode === "scanner" ? "text-white/90" : "text-[#111]"}`}>
          Adaptive Mail
        </span>
        <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-[#eff6ff] text-[#3b82f6] border border-[#bfdbfe]">
          beta
        </span>
        <span className={`ml-auto text-xs hidden sm:block ${mode === "scanner" ? "text-white/25" : "text-[#9ca3af]"}`}>
          Watches how you read · {emails.filter(e => !e.isRead).length} unread
        </span>
      </div>

      {/* Main two-panel layout */}
      <div className="flex-1 flex overflow-hidden min-h-0">
        {/* Left: inbox list */}
        <div className={`flex flex-col overflow-hidden transition-all duration-500 ${
          selectedEmail ? "hidden sm:flex sm:w-72 md:w-80 lg:w-96" : "flex w-full sm:w-72 md:w-80 lg:w-96"
        } border-r ${mode === "scanner" ? "border-white/8" : "border-[#e5e7eb]"}`}>
          <AnimatePresence mode="wait">
            {mode === "scanner" && <ScannerLayout key="scanner" {...listProps} />}
            {mode === "reader" && <ReaderLayout key="reader" {...listProps} />}
            {mode === "triage" && <TriageLayout key="triage" {...listProps} />}
            {mode === "focus" && <FocusLayout key="focus" {...listProps} />}
          </AnimatePresence>
        </div>

        {/* Right: email detail */}
        <div className={`flex-1 overflow-hidden ${selectedEmail ? "block" : "hidden sm:block"}`}>
          {selectedEmail ? (
            <EmailDetail
              key={selectedEmail.id}
              email={selectedEmail}
              onClose={handleClose}
              onScrollDepth={handleScrollDepth}
            />
          ) : (
            <div className={`h-full flex items-center justify-center ${mode === "scanner" ? "bg-[#0f0f13]" : "bg-[#fafafa]"}`}>
              <div className="text-center">
                <p className="text-3xl mb-3">✉</p>
                <p className={`text-sm ${mode === "scanner" ? "text-white/30" : "text-[#9ca3af]"}`}>
                  Select an email
                </p>
                <p className={`text-xs mt-1 ${mode === "scanner" ? "text-white/15" : "text-[#d1d5db]"}`}>
                  The UI adapts to how you read
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      <ModeBadge mode={mode} scores={scores} prevMode={prevModeState} />
      <DebugPanel scores={scores} mode={mode} />
    </div>
  );
}
