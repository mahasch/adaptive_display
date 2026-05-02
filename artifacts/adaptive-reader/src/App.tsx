import { useState, useCallback } from "react";
import { emails as initialEmails, type Email } from "@/data/emails";
import { useEmailTimer } from "@/hooks/useEmailTimer";
import { useSenderProfile } from "@/hooks/useSenderProfile";
import Inbox from "@/components/Inbox";
import EmailPane from "@/components/EmailPane";
import LearningPanel from "@/components/LearningPanel";

export default function App() {
  const [emailList, setEmailList] = useState<Email[]>(initialEmails);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [summarizedIds, setSummarizedIds] = useState<Set<string>>(new Set());
  const [showMobile, setShowMobile] = useState<"inbox" | "email">("inbox");

  const { profiles, recordInteraction, getProfile, getLearnedBehaviorForSender, clearProfiles } = useSenderProfile();

  const handleAutoRead = useCallback(
    (emailId: string, timeMs: number) => {
      const email = emailList.find((e) => e.id === emailId);
      if (!email) return;
      setSummarizedIds((prev) => new Set([...prev, emailId]));
      setEmailList((prev) =>
        prev.map((e) => (e.id === emailId ? { ...e, isRead: true } : e))
      );
      recordInteraction(email.fromEmail, email.from, timeMs, true);
    },
    [emailList, recordInteraction]
  );

  const { viewState, countdown, onScroll, getTimeSpent } = useEmailTimer({
    emailId: selectedId,
    onAutoRead: handleAutoRead,
  });

  const handleSelect = useCallback(
    (id: string) => {
      // Record leaving the previous email
      if (selectedId && selectedId !== id) {
        const prevEmail = emailList.find((e) => e.id === selectedId);
        const wasSkimmed = summarizedIds.has(selectedId);
        const timeSpent = getTimeSpent();
        if (prevEmail && timeSpent > 1000) {
          recordInteraction(prevEmail.fromEmail, prevEmail.from, timeSpent, wasSkimmed || timeSpent < 5000);
        }
      }

      setSelectedId(id);
      setShowMobile("email");

      // Mark as read on open (for already-read emails, keep state)
      setEmailList((prev) =>
        prev.map((e) => (e.id === id ? { ...e, isRead: e.isRead || false } : e))
      );
    },
    [selectedId, emailList, summarizedIds, getTimeSpent, recordInteraction]
  );

  const selectedEmail = emailList.find((e) => e.id === selectedId) ?? null;
  const isSummarized = selectedId ? summarizedIds.has(selectedId) : false;
  const learnedBehavior = selectedEmail ? getLearnedBehaviorForSender(selectedEmail.fromEmail) : "unknown";
  const senderRecord = selectedEmail ? getProfile(selectedEmail.fromEmail) : undefined;

  return (
    <div className="h-screen flex flex-col bg-white overflow-hidden font-sans">
      {/* Top bar */}
      <div className="flex-shrink-0 flex items-center gap-3 px-4 py-2.5 bg-white border-b border-[#e5e7eb]">
        {showMobile === "email" && (
          <button
            className="sm:hidden text-[#3b82f6] text-sm mr-1"
            onClick={() => setShowMobile("inbox")}
          >
            ← Back
          </button>
        )}
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-[#111]">Adaptive Mail</span>
          <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-[#eff6ff] text-[#3b82f6] border border-[#bfdbfe]">
            beta
          </span>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <span className="text-xs text-[#9ca3af] hidden sm:block">
            Watches how you read. Adapts silently.
          </span>
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 flex overflow-hidden min-h-0">
        {/* Sidebar */}
        <div
          className={`flex-shrink-0 w-full sm:w-72 md:w-80 flex flex-col overflow-hidden border-r border-[#e5e7eb] ${
            showMobile === "email" ? "hidden sm:flex" : "flex"
          }`}
        >
          <div className="flex-1 overflow-hidden">
            <Inbox
              emails={emailList}
              selectedId={selectedId}
              summarizedIds={summarizedIds}
              getLearnedBehavior={getLearnedBehaviorForSender}
              onSelect={handleSelect}
            />
          </div>
          <LearningPanel profiles={profiles} onClear={clearProfiles} />
        </div>

        {/* Email pane */}
        <div
          className={`flex-1 overflow-hidden ${
            showMobile === "inbox" ? "hidden sm:block" : "block"
          }`}
        >
          <EmailPane
            email={selectedEmail}
            viewState={viewState}
            countdown={countdown}
            isSummarized={isSummarized}
            learnedBehavior={learnedBehavior}
            senderRecord={senderRecord}
            onScroll={onScroll}
          />
        </div>
      </div>
    </div>
  );
}
