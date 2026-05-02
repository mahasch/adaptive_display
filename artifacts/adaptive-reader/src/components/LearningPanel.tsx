import { useState } from "react";
import type { SenderProfile, PatternProfile, Zone } from "@/hooks/useAdaptiveProfile";

interface Props {
  senderProfiles: Record<string, SenderProfile>;
  patternProfile: PatternProfile;
  onReset: () => void;
}

const ZONE_STYLE: Record<Zone, { label: string; bg: string; text: string }> = {
  1: { label: "Act",    bg: "bg-blue-100",   text: "text-blue-700" },
  2: { label: "Later",  bg: "bg-gray-100",   text: "text-gray-600" },
  3: { label: "Ignore", bg: "bg-red-50",     text: "text-red-500"  },
};

const PERSONA_LABEL: Record<string, string> = {
  worker:     "Busy worker",
  researcher: "Deep reader",
  casual:     "Casual",
  overwhelmed:"Overwhelmed",
  unknown:    "Learning…",
};

function ConfidenceBar({ value }: { value: number }) {
  return (
    <div className="flex-1 h-1 rounded-full bg-[#f3f4f6] overflow-hidden">
      <div
        className="h-full rounded-full bg-[#22c55e] transition-all duration-700"
        style={{ width: `${value * 100}%` }}
      />
    </div>
  );
}

export default function LearningPanel({ senderProfiles, patternProfile, onReset }: Props) {
  const [open, setOpen] = useState(false);
  const profiles = Object.values(senderProfiles);

  // Find the last RL decision (most recent zone change)
  const lastDecision = profiles
    .filter((p) => p.lastZoneChange !== null)
    .sort((a, b) => (b.lastZoneChange?.timestamp ?? 0) - (a.lastZoneChange?.timestamp ?? 0))[0];

  return (
    <div className="fixed bottom-4 right-4 z-50 font-sans">
      {open ? (
        <div className="w-80 rounded-xl bg-white border border-[#e5e7eb] shadow-xl overflow-hidden">
          <div className="flex items-center gap-2 px-3 py-2.5 border-b border-[#f3f4f6] bg-[#fafafa]">
            <div className="w-2 h-2 rounded-full bg-[#22c55e] animate-pulse" />
            <span className="text-[11px] font-bold text-[#374151] tracking-wide uppercase">
              Learning Panel
            </span>
            <button
              className="ml-auto text-[#9ca3af] hover:text-[#374151] transition-colors text-lg leading-none"
              onClick={() => setOpen(false)}
            >
              ×
            </button>
          </div>

          <div className="p-3 space-y-4 max-h-96 overflow-y-auto">
            {/* Persona */}
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold text-[#9ca3af] uppercase tracking-wider">Inferred persona</span>
              <span className="ml-auto text-[11px] font-semibold text-[#374151]">
                {PERSONA_LABEL[patternProfile.dominantPersona]}
              </span>
            </div>

            {/* Last RL decision */}
            {lastDecision?.lastZoneChange && (
              <div className="bg-[#f0fdf4] rounded-lg px-2.5 py-2 border border-[#86efac]/50">
                <p className="text-[10px] font-bold text-[#16a34a] mb-0.5">Last decision</p>
                <p className="text-[11px] text-[#166534] leading-snug">
                  Moved {lastDecision.name} from Zone {lastDecision.lastZoneChange.fromZone} → Zone {lastDecision.zone}
                  {" · "}
                  {lastDecision.zone === 3
                    ? `opened ${Math.round(lastDecision.openRate * 100)}% of emails`
                    : lastDecision.zone === 1
                    ? `replies ${Math.round(lastDecision.replyRate * 100)}% of the time`
                    : "mixed behaviour"}
                </p>
              </div>
            )}

            {/* Per-sender profiles */}
            <div>
              <p className="text-[10px] font-bold text-[#9ca3af] uppercase tracking-wider mb-2">Sender zones</p>
              <div className="space-y-2">
                {profiles.map((p) => {
                  const zs = ZONE_STYLE[p.zone];
                  return (
                    <div key={p.email}>
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="text-[12px] text-[#374151] flex-1 truncate">{p.name}</span>
                        <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-full ${zs.bg} ${zs.text}`}>
                          {zs.label}
                        </span>
                        {p.manualOverride && (
                          <span className="text-[9px] text-[#9ca3af]">locked</span>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <ConfidenceBar value={p.confidence} />
                        <span className="text-[10px] text-[#9ca3af] w-6 text-right">
                          {Math.round(p.confidence * 100)}%
                        </span>
                      </div>
                      <div className="flex gap-3 mt-0.5">
                        <span className="text-[10px] text-[#9ca3af]">
                          open {Math.round(p.openRate * 100)}%
                        </span>
                        <span className="text-[10px] text-[#9ca3af]">
                          skip {Math.round(p.archiveWithoutOpen * 100)}%
                        </span>
                        {p.replyRate > 0 && (
                          <span className="text-[10px] text-[#9ca3af]">
                            reply {Math.round(p.replyRate * 100)}%
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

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
