import { useState } from "react";
import type { UserProfile, PresentationState } from "@/hooks/useAdaptiveProfile";
import type { EmailType } from "@/data/emailTemplates";

interface Props {
  profile: UserProfile;
  onReset: () => void;
}

const STATE_COLOR: Record<PresentationState, string> = {
  expanded:   "bg-blue-100 text-blue-700",
  collapsed:  "bg-gray-100 text-gray-600",
  grouped:    "bg-orange-100 text-orange-700",
  summarised: "bg-green-100 text-green-700",
};

const EMAIL_TYPES: EmailType[] = ["urgent", "newsletter", "thread", "promo", "oneliner"];

const SCORE_COLOR: Record<string, string> = {
  scanner:   "#f59e0b",
  depth:     "#3b82f6",
  overwhelm: "#ef4444",
  urgency:   "#8b5cf6",
};

function ScoreBar({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-[10px] text-[#9ca3af] w-16 shrink-0">{label}</span>
      <div className="flex-1 h-1.5 rounded-full bg-[#f3f4f6] overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-700"
          style={{ width: `${value}%`, backgroundColor: SCORE_COLOR[label] }}
        />
      </div>
      <span className="text-[10px] font-semibold text-[#6b7280] w-6 text-right">{Math.round(value)}</span>
    </div>
  );
}

export default function LearningPanel({ profile, onReset }: Props) {
  const [open, setOpen] = useState(false);
  const { scores, typePreferences, lastAction } = profile;

  return (
    <div className="fixed bottom-4 right-4 z-50 font-sans">
      {open ? (
        <div className="w-72 rounded-xl bg-white border border-[#e5e7eb] shadow-xl overflow-hidden">
          <div className="flex items-center gap-2 px-3 py-2.5 border-b border-[#f3f4f6] bg-[#fafafa]">
            <div className="w-2 h-2 rounded-full bg-[#22c55e] animate-pulse" />
            <span className="text-[11px] font-bold text-[#374151] tracking-wide uppercase">Learning Panel</span>
            <button
              className="ml-auto text-[#9ca3af] hover:text-[#374151] transition-colors text-lg leading-none"
              onClick={() => setOpen(false)}
            >
              ×
            </button>
          </div>

          <div className="p-3 space-y-4">
            <div>
              <p className="text-[10px] font-bold text-[#9ca3af] uppercase tracking-wider mb-2">Scores</p>
              <div className="space-y-1.5">
                <ScoreBar label="scanner" value={scores.scannerScore} />
                <ScoreBar label="depth" value={scores.depthScore} />
                <ScoreBar label="overwhelm" value={scores.overwhelmScore} />
                <ScoreBar label="urgency" value={scores.urgencyBias} />
              </div>
            </div>

            <div>
              <p className="text-[10px] font-bold text-[#9ca3af] uppercase tracking-wider mb-2">Email preferences</p>
              <div className="space-y-1.5">
                {EMAIL_TYPES.map((type) => {
                  const pref = typePreferences[type];
                  return (
                    <div key={type} className="flex items-center gap-2">
                      <span className="text-[11px] text-[#6b7280] w-20 capitalize">{type}</span>
                      <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-full ${STATE_COLOR[pref.state]}`}>
                        {pref.state}
                      </span>
                      <div className="flex-1 h-1 rounded-full bg-[#f3f4f6] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#22c55e] transition-all duration-700"
                          style={{ width: `${pref.confidence * 100}%` }}
                        />
                      </div>
                      <span className="text-[10px] text-[#9ca3af]">{Math.round(pref.confidence * 100)}%</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {lastAction && (
              <div className="bg-[#f0fdf4] rounded-lg px-2.5 py-2 border border-[#86efac]/50">
                <p className="text-[10px] font-bold text-[#16a34a] mb-0.5">Last action</p>
                <p className="text-[11px] text-[#166534] leading-snug">{lastAction}</p>
              </div>
            )}

            <button
              className="w-full text-[11px] text-[#9ca3af] hover:text-[#ef4444] border border-[#f3f4f6] hover:border-[#fecaca] rounded-lg py-1.5 transition-colors"
              onClick={onReset}
            >
              Reset learning
            </button>
          </div>
        </div>
      ) : (
        <button
          className="flex items-center gap-2 px-3 py-2 bg-white border border-[#e5e7eb] shadow-lg rounded-full text-[12px] font-medium text-[#374151] hover:bg-[#f9fafb] transition-colors"
          onClick={() => setOpen(true)}
        >
          <div className="w-2 h-2 rounded-full bg-[#22c55e] animate-pulse" />
          Learning
        </button>
      )}
    </div>
  );
}
