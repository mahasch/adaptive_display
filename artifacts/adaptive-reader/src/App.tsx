import { useCallback, useRef, useState } from "react";
import { useEmailStream } from "@/hooks/useEmailStream";
import { useAdaptiveProfile } from "@/hooks/useAdaptiveProfile";
import type { Email } from "@/data/emailTemplates";
import EmailList from "@/components/EmailList";
import EmailDetail from "@/components/EmailDetail";
import LearningPanel from "@/components/LearningPanel";

type Folder = "inbox" | "sent" | "archived";

const FOLDER_ICONS: Record<Folder, string> = {
  inbox: "M",
  sent: "→",
  archived: "⌁",
};

export default function App() {
  const { emails, archivedEmails, markRead, archiveEmail } = useEmailStream();
  const {
    profile,
    emailOverrides,
    getEmailState,
    recordInteraction,
    undoAutoState,
    resetProfile,
    showAllExpanded,
    setShowAllExpanded,
  } = useAdaptiveProfile();

  const [selectedEmail, setSelectedEmail] = useState<Email | null>(null);
  const [folder, setFolder] = useState<Folder>("inbox");
  const openedAt = useRef<number | null>(null);
  const scrollDepth = useRef(0);

  const visibleEmails = folder === "archived" ? archivedEmails : emails;
  const unreadCount = emails.filter((e) => !e.isRead).length;

  const handleSelect = useCallback(
    (email: Email) => {
      if (selectedEmail && openedAt.current) {
        const timeSpentMs = Date.now() - openedAt.current;
        const depth = scrollDepth.current;
        let action: "open-close-fast" | "read-deep" | "skim" = "skim";
        if (timeSpentMs < 2000) action = "open-close-fast";
        else if (timeSpentMs >= 10000 && depth > 45) action = "read-deep";
        else if (depth < 30) action = "skim";
        else action = "read-deep";

        recordInteraction({
          emailId: selectedEmail.id,
          emailType: selectedEmail.type,
          senderEmail: selectedEmail.fromEmail,
          action,
          timeSpentMs,
          scrollDepth: depth,
          unreadCount: emails.filter((e) => !e.isRead).length,
        });
      }
      setSelectedEmail(email);
      markRead(email.id);
      openedAt.current = Date.now();
      scrollDepth.current = 0;
    },
    [selectedEmail, emails, markRead, recordInteraction]
  );

  const handleClose = useCallback(
    (action?: "archive") => {
      if (selectedEmail && openedAt.current) {
        const timeSpentMs = Date.now() - openedAt.current;
        const depth = scrollDepth.current;
        let interactionAction: "open-close-fast" | "read-deep" | "skim" = "skim";
        if (timeSpentMs < 2000) interactionAction = "open-close-fast";
        else if (timeSpentMs >= 10000 && depth > 45) interactionAction = "read-deep";
        else if (depth < 30) interactionAction = "skim";
        else interactionAction = "read-deep";

        if (action === "archive") archiveEmail(selectedEmail.id);

        recordInteraction({
          emailId: selectedEmail.id,
          emailType: selectedEmail.type,
          senderEmail: selectedEmail.fromEmail,
          action: interactionAction,
          timeSpentMs,
          scrollDepth: depth,
          unreadCount: emails.filter((e) => !e.isRead).length,
        });
      }
      setSelectedEmail(null);
      openedAt.current = null;
      scrollDepth.current = 0;
    },
    [selectedEmail, emails, archiveEmail, recordInteraction]
  );

  const handleArchiveFromList = useCallback(
    (id: string, e: React.MouseEvent) => {
      e.stopPropagation();
      const email = emails.find((em) => em.id === id);
      if (!email) return;
      if (selectedEmail?.id === id) setSelectedEmail(null);
      archiveEmail(id);
      recordInteraction({
        emailId: id,
        emailType: email.type,
        senderEmail: email.fromEmail,
        action: "archive-unread",
        unreadCount: emails.filter((em) => !em.isRead).length,
      });
    },
    [selectedEmail, emails, archiveEmail, recordInteraction]
  );

  const handleManualExpand = useCallback(
    (emailId: string) => {
      const email = emails.find((e) => e.id === emailId);
      if (!email) return;
      recordInteraction({
        emailId,
        emailType: email.type,
        senderEmail: email.fromEmail,
        action: "manual-expand",
      });
    },
    [emails, recordInteraction]
  );

  const handleScrollDepth = useCallback((pct: number) => {
    scrollDepth.current = Math.max(scrollDepth.current, pct);
  }, []);

  return (
    <div className="h-screen flex flex-col overflow-hidden font-sans bg-[#fafafa]">
      {/* Top bar */}
      <div className="flex-shrink-0 flex items-center gap-3 px-4 py-2.5 border-b border-[#e5e7eb] bg-white">
        <span className="text-sm font-semibold text-[#111]">Adaptive Mail</span>
        <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-[#eff6ff] text-[#3b82f6] border border-[#bfdbfe]">
          beta
        </span>
        <span className="ml-auto text-xs text-[#9ca3af] hidden sm:block">
          Watches how you read
        </span>
        <button
          onClick={() => setShowAllExpanded(!showAllExpanded)}
          className={`flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-1 rounded-lg border transition-colors ${
            showAllExpanded
              ? "bg-[#111] text-white border-[#111]"
              : "bg-white text-[#6b7280] border-[#e5e7eb] hover:border-[#d1d5db]"
          }`}
        >
          {showAllExpanded ? "✓ " : ""}show all expanded
        </button>
      </div>

      {/* Main layout */}
      <div className="flex-1 flex overflow-hidden min-h-0">
        {/* Light sidebar */}
        <div className="w-44 flex-shrink-0 bg-[#f9fafb] border-r border-[#e5e7eb] flex flex-col py-4 px-2 gap-0.5">
          <div className="px-2 mb-3">
            <p className="text-[10px] font-bold text-[#9ca3af] uppercase tracking-wider">Mail</p>
          </div>
          {(["inbox", "archived"] as Folder[]).map((f) => (
            <button
              key={f}
              onClick={() => { setFolder(f); setSelectedEmail(null); }}
              className={`flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-left transition-colors ${
                folder === f
                  ? "bg-white text-[#111] shadow-sm border border-[#e5e7eb]"
                  : "text-[#6b7280] hover:text-[#111] hover:bg-white/70"
              }`}
            >
              <span className="text-[13px] w-4 text-center leading-none">
                {f === "inbox" ? "✉" : "⌁"}
              </span>
              <span className="text-[12px] font-medium capitalize">{f}</span>
              {f === "inbox" && unreadCount > 0 && (
                <span className="ml-auto text-[10px] font-bold bg-[#3b82f6] text-white rounded-full px-1.5 py-0.5 leading-none">
                  {unreadCount}
                </span>
              )}
            </button>
          ))}

          {/* Bottom of sidebar */}
          <div className="mt-auto px-2">
            <div className="h-px bg-[#e5e7eb] mb-3" />
            <p className="text-[10px] text-[#9ca3af] leading-snug">
              UI adapts to how you read
            </p>
          </div>
        </div>

        {/* Email list — 40% of remaining space */}
        <div
          className={`flex flex-col overflow-hidden border-r border-[#e5e7eb] bg-white transition-all ${
            selectedEmail ? "hidden sm:flex sm:w-2/5" : "flex w-full sm:w-2/5"
          }`}
        >
          <EmailList
            emails={visibleEmails}
            selectedId={selectedEmail?.id ?? null}
            emailOverrides={emailOverrides}
            getEmailState={getEmailState}
            onSelect={handleSelect}
            onArchive={handleArchiveFromList}
            onUndo={undoAutoState}
            onManualExpand={handleManualExpand}
          />
        </div>

        {/* Email detail — 60% of remaining space */}
        <div className={`flex-1 overflow-hidden ${selectedEmail ? "block" : "hidden sm:block"}`}>
          {selectedEmail ? (
            <EmailDetail
              key={selectedEmail.id}
              email={selectedEmail}
              onClose={handleClose}
              onScrollDepth={handleScrollDepth}
            />
          ) : (
            <div className="h-full flex items-center justify-center bg-[#fafafa]">
              <div className="text-center">
                <p className="text-4xl mb-3 text-[#e5e7eb]">✉</p>
                <p className="text-sm text-[#9ca3af]">Select an email</p>
                <p className="text-xs mt-1 text-[#d1d5db]">The UI adapts to how you read</p>
              </div>
            </div>
          )}
        </div>
      </div>

      <LearningPanel profile={profile} onReset={resetProfile} />
    </div>
  );
}
