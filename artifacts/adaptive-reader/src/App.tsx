import { useCallback, useRef, useState } from "react";
import { useEmailStream } from "@/hooks/useEmailStream";
import { useAdaptiveProfile } from "@/hooks/useAdaptiveProfile";
import type { Email } from "@/data/emailTemplates";
import type { Zone } from "@/hooks/useAdaptiveProfile";
import ActCard from "@/components/ActCard";
import LaterCard from "@/components/LaterCard";
import IgnoreZone from "@/components/IgnoreZone";
import EmailDetail from "@/components/EmailDetail";
import LearningPanel from "@/components/LearningPanel";

// ── Column header helpers ──────────────────────────────────────────────────
function actHeader(emails: Email[]): string {
  const hasUrgent = emails.some((e) => e.type === "urgent");
  const hasMeeting = emails.some((e) => e.subject.toLowerCase().includes("meeting") || e.subject.toLowerCase().includes("call"));
  if (hasUrgent) return "Reply needed";
  if (hasMeeting) return "Today";
  return "Act";
}

function laterHeader(emails: Email[]): string {
  const allNewsletters = emails.length > 0 && emails.every((e) => e.type === "newsletter");
  const hasThread = emails.some((e) => e.type === "thread");
  if (allNewsletters) return "Reading";
  if (hasThread) return "When you have time";
  return "Later";
}

function formatTime(date: Date): string {
  const diff = Date.now() - date.getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  return `${Math.floor(mins / 60)}h ago`;
}

// ── Manual zone overrides (per email session) ──────────────────────────────
// User can "move to Act" or "move to Later" for individual emails this session
type EmailZoneOverride = Record<string, Zone>; // emailId → zone

export default function App() {
  const { emails, archivedEmails, markRead, archiveEmail } = useEmailStream();
  const {
    senderProfiles,
    patternProfile,
    getZone,
    recordInteraction,
    undoZoneAssignment,
    resetProfile,
  } = useAdaptiveProfile();

  const [selectedEmail, setSelectedEmail] = useState<Email | null>(null);
  const [emailOverrides, setEmailOverrides] = useState<EmailZoneOverride>({});
  const [folder, setFolder] = useState<"inbox" | "archived">("inbox");
  const [recentlyMovedToIgnore, setRecentlyMovedToIgnore] = useState<
    Record<string, { name: string; timestamp: number }>
  >({});

  const openedAt = useRef<number | null>(null);
  const scrollDepth = useRef(0);

  // Determine effective zone for an email (manual override wins)
  const getEffectiveZone = useCallback(
    (email: Email): Zone => {
      if (emailOverrides[email.id] !== undefined) return emailOverrides[email.id];
      return getZone(email.fromEmail);
    },
    [emailOverrides, getZone]
  );

  // Ghost label for an email: show "moved automatically · undo" if zone recently changed
  const getGhostLabel = useCallback(
    (email: Email): string | null => {
      const p = senderProfiles[email.fromEmail];
      if (!p?.lastZoneChange) return null;
      const age = Date.now() - p.lastZoneChange.timestamp;
      if (age > 5000) return null;
      return `moved to Zone ${p.zone} automatically`;
    },
    [senderProfiles]
  );

  const visibleEmails = folder === "archived" ? archivedEmails : emails;

  // Partition emails into zones
  const actEmails = visibleEmails.filter((e) => getEffectiveZone(e) === 1);
  const laterEmails = visibleEmails.filter((e) => getEffectiveZone(e) === 2);
  const ignoreEmails = visibleEmails.filter((e) => getEffectiveZone(e) === 3);

  const unreadCount = emails.filter((e) => !e.isRead).length;

  // ── Event handlers ─────────────────────────────────────────────────────
  const handleSelect = useCallback(
    (email: Email) => {
      // Record close of previous email
      if (selectedEmail && openedAt.current) {
        const readDurationMs = Date.now() - openedAt.current;
        recordInteraction({
          email: selectedEmail,
          action: "closed",
          readDurationMs,
        });
      }
      setSelectedEmail(email);
      markRead(email.id);
      const timeToOpenMs = Date.now() - email.timestamp.getTime();
      openedAt.current = Date.now();
      scrollDepth.current = 0;
      recordInteraction({ email, action: "opened", timeToOpenMs });
    },
    [selectedEmail, markRead, recordInteraction]
  );

  const handleClose = useCallback(
    (action?: "archive") => {
      if (selectedEmail && openedAt.current) {
        const readDurationMs = Date.now() - openedAt.current;
        if (action === "archive") {
          archiveEmail(selectedEmail.id);
          recordInteraction({ email: selectedEmail, action: "archived-unread", readDurationMs });
        } else {
          recordInteraction({ email: selectedEmail, action: "closed", readDurationMs });
        }
      }
      setSelectedEmail(null);
      openedAt.current = null;
      scrollDepth.current = 0;
    },
    [selectedEmail, archiveEmail, recordInteraction]
  );

  const handleArchiveFromList = useCallback(
    (id: string, e: React.MouseEvent) => {
      e.stopPropagation();
      const email = emails.find((em) => em.id === id);
      if (!email) return;
      if (selectedEmail?.id === id) setSelectedEmail(null);
      archiveEmail(id);
      if (!email.isRead) {
        recordInteraction({ email, action: "archived-unread" });
        // Track recently moved to ignore for ghost labels
        const newZone = getZone(email.fromEmail);
        if (newZone === 3) {
          setRecentlyMovedToIgnore((prev) => ({
            ...prev,
            [email.fromEmail]: { name: email.from, timestamp: Date.now() },
          }));
          setTimeout(() => {
            setRecentlyMovedToIgnore((prev) => {
              const next = { ...prev };
              delete next[email.fromEmail];
              return next;
            });
          }, 5000);
        }
      }
    },
    [selectedEmail, emails, archiveEmail, recordInteraction, getZone]
  );

  const handleReply = useCallback(() => {
    if (!selectedEmail || !openedAt.current) return;
    const readDurationMs = Date.now() - openedAt.current;
    recordInteraction({ email: selectedEmail, action: "replied", readDurationMs });
    // Simulate reply — just close
    setSelectedEmail(null);
    openedAt.current = null;
  }, [selectedEmail, recordInteraction]);

  const handleScrollDepth = useCallback((pct: number) => {
    scrollDepth.current = Math.max(scrollDepth.current, pct);
  }, []);

  const handleMoveToAct = useCallback((email: Email) => {
    setEmailOverrides((prev) => ({ ...prev, [email.id]: 1 }));
  }, []);

  const handleMoveToLater = useCallback((email: Email) => {
    setEmailOverrides((prev) => ({ ...prev, [email.id]: 2 }));
  }, []);

  const handleUndo = useCallback((senderEmail: string) => {
    undoZoneAssignment(senderEmail);
    // Also clear any email-level overrides for this sender this session
    setEmailOverrides((prev) => {
      const next = { ...prev };
      emails.forEach((e) => {
        if (e.fromEmail === senderEmail) delete next[e.id];
      });
      return next;
    });
  }, [undoZoneAssignment, emails]);

  // ── Column layout logic ────────────────────────────────────────────────
  const hasAct = actEmails.length > 0;
  const hasIgnore = ignoreEmails.length > 0;

  // Single column mode: sprint (lots of archiving, no Act emails)
  const inSprint = patternProfile.archivesSoFar > 5 &&
    patternProfile.archivesSoFar / Math.max(1, patternProfile.archivesSoFar + patternProfile.opensSoFar) > 0.7;

  const singleColumn = inSprint && !hasAct;

  // Column width classes
  const actColClass = hasAct ? "w-72 flex-shrink-0" : "";
  const laterColClass = hasAct ? "flex-1" : "flex-1 max-w-sm";
  const detailColClass = "flex-1";

  const aHeader = actHeader(actEmails);
  const lHeader = laterHeader(laterEmails);

  return (
    <div className="h-screen flex flex-col overflow-hidden font-sans bg-white">
      {/* ── Top bar ─────────────────────────────────────────────────────── */}
      <div className="flex-shrink-0 flex items-center gap-3 px-4 py-2.5 border-b border-[#e5e7eb] bg-white">
        <span className="text-sm font-semibold text-[#111]">Adaptive Mail</span>
        <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-[#eff6ff] text-[#3b82f6] border border-[#bfdbfe]">
          beta
        </span>

        {/* Folder tabs */}
        <div className="flex items-center gap-1 ml-4">
          {(["inbox", "archived"] as const).map((f) => (
            <button
              key={f}
              onClick={() => { setFolder(f); setSelectedEmail(null); }}
              className={`text-[12px] px-2.5 py-1 rounded-md capitalize transition-colors ${
                folder === f
                  ? "bg-[#f3f4f6] text-[#111] font-medium"
                  : "text-[#9ca3af] hover:text-[#374151]"
              }`}
            >
              {f}
              {f === "inbox" && unreadCount > 0 && (
                <span className="ml-1.5 text-[10px] font-bold bg-[#3b82f6] text-white rounded-full px-1.5 py-0.5">
                  {unreadCount}
                </span>
              )}
            </button>
          ))}
        </div>

        <span className="ml-auto text-[11px] text-[#9ca3af] hidden sm:block">
          Learns from how you read
        </span>
      </div>

      {/* ── Zone column headers ──────────────────────────────────────────── */}
      {!singleColumn && (
        <div className="flex-shrink-0 flex border-b border-[#f3f4f6] bg-[#fafafa]">
          {hasAct && (
            <div className="w-72 flex-shrink-0 px-4 py-1.5 border-r border-[#f3f4f6]">
              <span className="text-[10px] font-bold text-[#374151] uppercase tracking-wider">
                {aHeader}
              </span>
              <span className="ml-2 text-[10px] text-[#9ca3af]">{actEmails.length}</span>
            </div>
          )}
          <div className={`${hasAct ? "flex-1" : "flex-1"} px-4 py-1.5 ${selectedEmail || !hasAct ? "border-r border-[#f3f4f6]" : ""}`}>
            <span className="text-[10px] font-bold text-[#9ca3af] uppercase tracking-wider">
              {lHeader}
            </span>
            <span className="ml-2 text-[10px] text-[#d1d5db]">{laterEmails.length}</span>
          </div>
          {(selectedEmail || !hasAct) && (
            <div className="flex-1 px-4 py-1.5">
              <span className="text-[10px] font-bold text-[#d1d5db] uppercase tracking-wider">
                {selectedEmail ? "Reading" : ""}
              </span>
            </div>
          )}
        </div>
      )}

      {/* ── Main zone columns ────────────────────────────────────────────── */}
      <div className="flex-1 flex overflow-hidden min-h-0">
        {singleColumn ? (
          /* Sprint / single column mode */
          <div className="flex-1 flex overflow-hidden min-h-0">
            <div className="flex-1 overflow-y-auto border-r border-[#f3f4f6]">
              <div className="px-4 py-2 border-b border-[#f3f4f6] bg-[#fafafa]">
                <span className="text-[10px] font-bold text-[#374151] uppercase tracking-wider">
                  Clear inbox
                </span>
              </div>
              {[...actEmails, ...laterEmails].map((email) => (
                <ActCard
                  key={email.id}
                  email={email}
                  isSelected={selectedEmail?.id === email.id}
                  onSelect={handleSelect}
                  onArchive={handleArchiveFromList}
                  ghostLabel={getGhostLabel(email)}
                  onUndo={() => handleUndo(email.fromEmail)}
                />
              ))}
              <IgnoreZone
                emails={ignoreEmails}
                onSelect={handleSelect}
                onMoveToLater={handleMoveToLater}
                recentlyMoved={recentlyMovedToIgnore}
                onUndo={handleUndo}
              />
            </div>
            <div className="flex-1 overflow-hidden">
              {selectedEmail ? (
                <EmailDetail
                  key={selectedEmail.id}
                  email={selectedEmail}
                  onClose={handleClose}
                  onScrollDepth={handleScrollDepth}
                  onReply={handleReply}
                />
              ) : (
                <EmptyDetail />
              )}
            </div>
          </div>
        ) : (
          /* Normal 2-or-3 zone layout */
          <>
            {/* Zone 1: Act */}
            {hasAct && (
              <div className="w-72 flex-shrink-0 flex flex-col overflow-hidden border-r border-[#e5e7eb]">
                <div className="flex-1 overflow-y-auto">
                  {actEmails.map((email) => (
                    <ActCard
                      key={email.id}
                      email={email}
                      isSelected={selectedEmail?.id === email.id}
                      onSelect={handleSelect}
                      onArchive={handleArchiveFromList}
                      ghostLabel={getGhostLabel(email)}
                      onUndo={() => handleUndo(email.fromEmail)}
                    />
                  ))}
                  {actEmails.length === 0 && (
                    <div className="flex flex-col items-center justify-center h-32 text-center px-4">
                      <p className="text-[12px] text-[#d1d5db]">No action needed</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Zone 2: Later */}
            <div className={`${hasAct ? "flex-1" : "w-80 flex-shrink-0"} flex flex-col overflow-hidden border-r border-[#e5e7eb]`}>
              <div className="flex-1 overflow-y-auto">
                {laterEmails.map((email) => (
                  <LaterCard
                    key={email.id}
                    email={email}
                    isSelected={selectedEmail?.id === email.id}
                    onSelect={handleSelect}
                    onArchive={handleArchiveFromList}
                    onMoveToAct={handleMoveToAct}
                    ghostLabel={getGhostLabel(email)}
                    onUndo={() => handleUndo(email.fromEmail)}
                  />
                ))}
                {laterEmails.length === 0 && (
                  <div className="flex flex-col items-center justify-center h-32 text-center px-4">
                    <p className="text-[12px] text-[#d1d5db]">All caught up</p>
                  </div>
                )}
              </div>
              {/* Zone 3: Ignore badge — lives at the bottom of Later */}
              <IgnoreZone
                emails={ignoreEmails}
                onSelect={handleSelect}
                onMoveToLater={handleMoveToLater}
                recentlyMoved={recentlyMovedToIgnore}
                onUndo={handleUndo}
              />
            </div>

            {/* Right pane: email detail */}
            <div className="flex-1 overflow-hidden">
              {selectedEmail ? (
                <EmailDetail
                  key={selectedEmail.id}
                  email={selectedEmail}
                  onClose={handleClose}
                  onScrollDepth={handleScrollDepth}
                  onReply={handleReply}
                />
              ) : (
                <EmptyDetail />
              )}
            </div>
          </>
        )}
      </div>

      <LearningPanel
        senderProfiles={senderProfiles}
        patternProfile={patternProfile}
        onReset={resetProfile}
      />
    </div>
  );
}

function EmptyDetail() {
  return (
    <div className="h-full flex items-center justify-center bg-[#fafafa]">
      <div className="text-center">
        <p className="text-4xl mb-3 text-[#e5e7eb]">✉</p>
        <p className="text-sm text-[#9ca3af]">Select an email to read</p>
        <p className="text-xs mt-1 text-[#d1d5db]">Zones are earned by behaviour, not email type</p>
      </div>
    </div>
  );
}
