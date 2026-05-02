import { motion } from "framer-motion";
import type { Email } from "@/data/emails";
import type { LearnedBehavior } from "@/hooks/useSenderProfile";

interface Props {
  emails: Email[];
  selectedId: string | null;
  summarizedIds: Set<string>;
  getLearnedBehavior: (email: string) => LearnedBehavior;
  onSelect: (id: string) => void;
}

function categoryDot(cat: Email["category"]) {
  const colors: Record<string, string> = {
    work: "#3b82f6",
    newsletter: "#8b5cf6",
    personal: "#10b981",
    notification: "#9ca3af",
    calendar: "#f59e0b",
  };
  return colors[cat] ?? "#9ca3af";
}

export default function Inbox({ emails, selectedId, summarizedIds, getLearnedBehavior, onSelect }: Props) {
  return (
    <div className="h-full flex flex-col bg-white border-r border-[#e5e7eb]">
      <div className="px-4 py-4 border-b border-[#e5e7eb]">
        <h1 className="text-base font-semibold text-[#111]">Inbox</h1>
        <p className="text-xs text-[#6b7280] mt-0.5">
          {emails.filter((e) => !e.isRead && !summarizedIds.has(e.id)).length} unread
        </p>
      </div>

      <div className="flex-1 overflow-y-auto">
        {emails.map((email) => {
          const isSelected = selectedId === email.id;
          const isSummarized = summarizedIds.has(email.id);
          const isRead = email.isRead || isSummarized;
          const learned = getLearnedBehavior(email.fromEmail);

          return (
            <motion.button
              key={email.id}
              onClick={() => onSelect(email.id)}
              className={`w-full text-left px-4 py-3 border-b border-[#f3f4f6] transition-colors relative ${
                isSelected ? "bg-[#eff6ff]" : "hover:bg-[#f9fafb]"
              }`}
              whileTap={{ scale: 0.99 }}
            >
              <div className="flex items-start gap-2.5">
                <div className="flex-shrink-0 mt-1">
                  {!isRead ? (
                    <span
                      className="block w-2 h-2 rounded-full"
                      style={{ backgroundColor: categoryDot(email.category) }}
                    />
                  ) : (
                    <span className="block w-2 h-2 rounded-full bg-transparent" />
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-0.5">
                    <span
                      className={`text-sm truncate ${
                        isRead ? "font-normal text-[#6b7280]" : "font-semibold text-[#111]"
                      }`}
                    >
                      {email.from}
                    </span>
                    <span className="flex-shrink-0 text-xs text-[#9ca3af] ml-2">{email.time}</span>
                  </div>

                  <p
                    className={`text-xs truncate mb-0.5 ${
                      isRead ? "text-[#9ca3af]" : "text-[#374151]"
                    }`}
                  >
                    {isSummarized ? (
                      <span className="italic">summarized · auto-read</span>
                    ) : (
                      email.subject
                    )}
                  </p>

                  <div className="flex items-center gap-1.5 mt-0.5">
                    {isSummarized && (
                      <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-[#f0fdf4] text-[#16a34a] border border-[#bbf7d0]">
                        auto-read
                      </span>
                    )}
                    {learned === "skimmer" && !isSummarized && (
                      <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-[#faf5ff] text-[#7c3aed] border border-[#e9d5ff]">
                        usually skim
                      </span>
                    )}
                    {learned === "reader" && !isSummarized && (
                      <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-[#eff6ff] text-[#2563eb] border border-[#bfdbfe]">
                        you read these
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
