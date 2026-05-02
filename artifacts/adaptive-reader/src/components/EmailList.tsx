import type { Email, EmailType } from "@/data/emailTemplates";
import type { PresentationState } from "@/hooks/useAdaptiveProfile";
import EmailItem from "./EmailItem";
import GroupedCluster from "./GroupedCluster";

interface Props {
  emails: Email[];
  selectedId: string | null;
  emailOverrides: Record<string, PresentationState>;
  getEmailState: (email: Email) => PresentationState;
  onSelect: (email: Email) => void;
  onArchive: (id: string, e: React.MouseEvent) => void;
  onUndo: (emailId: string) => void;
  onManualExpand: (emailId: string) => void;
}

export default function EmailList({
  emails,
  selectedId,
  emailOverrides,
  getEmailState,
  onSelect,
  onArchive,
  onUndo,
  onManualExpand,
}: Props) {
  // Compute state for every email
  const withState = emails.map((e) => ({ email: e, state: getEmailState(e) }));

  // Split into sections:
  // 1. Urgents (always expanded, float to top)
  const urgents = withState.filter(({ email }) => email.type === "urgent");

  // 2. Grouped clusters (state === 'grouped') — sit at bottom, grouped by type
  const groupedItems = withState.filter(
    ({ email, state }) => email.type !== "urgent" && state === "grouped"
  );
  const groupedByType = groupedItems.reduce<Record<string, Email[]>>((acc, { email }) => {
    if (!acc[email.type]) acc[email.type] = [];
    acc[email.type].push(email);
    return acc;
  }, {});

  // 3. Normal emails (not urgent, not grouped) — newest first
  const normals = withState.filter(
    ({ email, state }) => email.type !== "urgent" && state !== "grouped"
  );

  const unreadCount = emails.filter((e) => !e.isRead).length;

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Header */}
      <div className="flex-shrink-0 flex items-center justify-between px-3 py-2.5 border-b border-[#f3f4f6]">
        <span className="text-[12px] font-semibold text-[#374151]">Inbox</span>
        {unreadCount > 0 && (
          <span className="text-[11px] text-[#9ca3af]">{unreadCount} unread</span>
        )}
      </div>

      {/* Scrollable list */}
      <div className="flex-1 overflow-y-auto">
        {/* Urgents section */}
        {urgents.length > 0 && (
          <div>
            {urgents.map(({ email, state }) => (
              <EmailItem
                key={email.id}
                email={email}
                state={state}
                isSelected={email.id === selectedId}
                wasAutoAssigned={emailOverrides[email.id] === undefined}
                onSelect={onSelect}
                onArchive={onArchive}
                onUndo={onUndo}
                onManualExpand={onManualExpand}
              />
            ))}
            {normals.length > 0 && (
              <div className="h-px bg-[#e5e7eb] mx-3 my-1" />
            )}
          </div>
        )}

        {/* Normal emails */}
        {normals.map(({ email, state }) => (
          <EmailItem
            key={email.id}
            email={email}
            state={state}
            isSelected={email.id === selectedId}
            wasAutoAssigned={emailOverrides[email.id] === undefined}
            onSelect={onSelect}
            onArchive={onArchive}
            onUndo={onUndo}
            onManualExpand={onManualExpand}
          />
        ))}

        {/* Grouped clusters at the bottom */}
        {Object.keys(groupedByType).length > 0 && (
          <div>
            {(normals.length > 0 || urgents.length > 0) && (
              <div className="h-px bg-[#e5e7eb] mx-3 my-1" />
            )}
            <div className="px-3 py-1">
              <span className="text-[10px] font-bold text-[#9ca3af] uppercase tracking-wider">Grouped</span>
            </div>
            {Object.entries(groupedByType).map(([type, typeEmails]) => (
              <GroupedCluster
                key={type}
                type={type as EmailType}
                emails={typeEmails}
                onSelect={onSelect}
                onArchive={onArchive}
                onUndo={onUndo}
              />
            ))}
          </div>
        )}

        {emails.length === 0 && (
          <div className="flex flex-col items-center justify-center h-48 text-center">
            <p className="text-2xl mb-2">✓</p>
            <p className="text-[13px] text-[#9ca3af]">All caught up</p>
          </div>
        )}
      </div>
    </div>
  );
}
