import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { Email } from "@/data/emailTemplates";

interface Props {
  email: Email;
  onClose: (action?: "archive") => void;
  onScrollDepth: (pct: number) => void;
  onReply?: () => void;
}

const TYPE_COLOR: Record<string, string> = {
  urgent: "#ef4444",
  newsletter: "#8b5cf6",
  thread: "#3b82f6",
  notification: "#f59e0b",
  personal: "#10b981",
  promo: "#9ca3af",
};

export default function EmailDetail({ email, onClose, onScrollDepth, onReply }: Props) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTop = 0;
    const handler = () => {
      const pct = (el.scrollTop / Math.max(1, el.scrollHeight - el.clientHeight)) * 100;
      onScrollDepth(isNaN(pct) ? 0 : pct);
    };
    el.addEventListener("scroll", handler, { passive: true });
    return () => el.removeEventListener("scroll", handler);
  }, [email.id, onScrollDepth]);

  const color = TYPE_COLOR[email.type] ?? "#9ca3af";

  return (
    <div className="h-full flex flex-col bg-white">
      {/* Header */}
      <div className="flex-shrink-0 flex items-center gap-3 px-4 py-3 border-b border-[#e5e7eb]">
        <button
          onClick={() => onClose()}
          className="text-sm text-[#6b7280] hover:text-[#111] transition-colors flex-shrink-0"
        >
          ←
        </button>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-[#111] truncate">{email.subject}</p>
          <p className="text-xs text-[#6b7280]">{email.from} · {email.fromEmail}</p>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          {onReply && (
            <button
              onClick={onReply}
              className="text-xs px-3 py-1.5 rounded-lg bg-[#111] text-white hover:bg-[#333] transition-colors"
            >
              Reply
            </button>
          )}
          <button
            onClick={() => onClose("archive")}
            className="text-xs px-3 py-1.5 rounded-lg bg-[#f3f4f6] text-[#374151] hover:bg-[#e5e7eb] transition-colors"
          >
            Archive
          </button>
        </div>
      </div>

      {/* Body */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-5">
        <div className="max-w-2xl">
          <div className="flex items-center gap-2 mb-5">
            <span className="text-xs font-bold tracking-widest uppercase" style={{ color }}>
              {email.type}
            </span>
            <span className="text-xs text-[#9ca3af]">
              · {new Date(email.timestamp).toLocaleString([], {
                month: "short", day: "numeric",
                hour: "2-digit", minute: "2-digit",
              })}
            </span>
          </div>

          {email.body.split("\n").map((line, i) =>
            line.trim() === "" ? (
              <div key={i} className="h-3" />
            ) : (
              <p key={i} className="text-sm text-[#374151] leading-relaxed">{line}</p>
            )
          )}
        </div>
      </div>
    </div>
  );
}
