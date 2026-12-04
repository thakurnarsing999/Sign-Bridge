import { useState } from "react";
import {
  Copy,
  Check,
  Sparkles,
  MessageSquare,
} from "lucide-react";

export default function TranscriptPanel({
  currentLetter,
  confidence,
  confidenceThreshold,
  transcript,
  onCopyTranscript,
  lastAddedLetter,
  autoSpaceProgress,
  isCameraActive,
  activeMode,
}) {
  const [copyConfirmed, setCopyConfirmed] = useState(false);

  const handleCopy = () => {
    if (!transcript) return;
    onCopyTranscript();
    setCopyConfirmed(true);
    setTimeout(() => setCopyConfirmed(false), 2000);
  };

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-border bg-surface p-4 sm:p-5 shadow-xs">
      {/* ── 1. Live Character Recognition Header ── */}
      <div className="rounded-xl border border-border bg-surface-subtle p-4 text-center relative overflow-hidden">
        <div className="flex items-center justify-between mb-1">
          <span className="text-xs font-bold uppercase tracking-wider text-secondary">
            Live Character Recognition
          </span>
          <span className="rounded-md border border-border bg-surface px-2 py-0.5 font-mono text-xs font-bold text-primary shadow-2xs">
            {activeMode === "alphabets" ? "A–Z Mode" : "1–9 Mode"}
          </span>
        </div>

        {/* Character Display */}
        <div className="my-1 flex items-center justify-center min-h-[72px]">
          {currentLetter && currentLetter !== "-" ? (
            <div className="flex items-baseline gap-2">
              <span className="text-6xl sm:text-7xl font-black text-primary tracking-tight transition-transform scale-105">
                {currentLetter}
              </span>
              <span className="text-sm font-bold text-teal font-mono">
                {confidence}%
              </span>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-2 text-muted">
              <span className="text-4xl font-light text-muted">—</span>
              <span className="text-xs text-secondary mt-1">
                {isCameraActive
                  ? "Hold a sign inside camera frame"
                  : "Camera is off"}
              </span>
            </div>
          )}
        </div>

        {/* Confidence Progress Bar */}
        <div className="mt-1">
          <div className="flex items-center justify-between text-[11px] text-secondary mb-1">
            <span>Detection Confidence</span>
            <span className="font-semibold text-foreground">
              {confidence > 0 ? `${confidence}%` : "0%"}
              <span className="text-muted font-normal ml-1">
                (Min: {confidenceThreshold}%)
              </span>
            </span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-border">
            <div
              className={`h-full rounded-full transition-all duration-150 ${
                confidence >= confidenceThreshold ? "bg-teal" : "bg-muted"
              }`}
              style={{ width: `${confidence}%` }}
            />
          </div>
        </div>

        {/* Letter Appended Visual Confirmation */}
        {lastAddedLetter && (
          <div className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-teal-soft border border-teal/30 px-2.5 py-0.5 text-xs font-bold text-teal-dark animate-pulse">
            <Sparkles className="h-3 w-3 text-teal" />
            <span>Added "{lastAddedLetter}" &amp; Spoke aloud</span>
          </div>
        )}
      </div>

      {/* ── 2. Sign to Text: Assembled Sentence & Word Builder ── */}
      <div className="flex flex-col flex-1">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <MessageSquare className="h-4 w-4 text-primary" />
            <h3 className="text-sm font-bold text-foreground">
              Sign to Text (Assembled Sentence)
            </h3>
          </div>

          {/* Auto-space indicator */}
          {transcript && !transcript.endsWith(" ") && autoSpaceProgress > 0 && (
            <div
              className="flex items-center gap-1 text-[11px] text-teal-dark font-medium"
              title="Auto-spacing after 1.5s pause"
            >
              <span>Auto-space</span>
              <div className="h-1 w-10 bg-border rounded-full overflow-hidden">
                <div
                  className="h-full bg-teal rounded-full transition-all duration-100"
                  style={{ width: `${autoSpaceProgress}%` }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Assembled Text Box — expands to fill panel, wraps text cleanly, Copy button in bottom-right */}
        <div
          tabIndex={0}
          className="relative flex-1 min-h-[240px] sm:min-h-[280px] rounded-xl border border-border bg-surface-subtle p-4 text-sm sm:text-base leading-relaxed font-medium transition-all focus-within:border-primary/50 focus-within:bg-surface shadow-inner flex flex-col justify-between"
          aria-label="Assembled sign transcript"
        >
          <div className="w-full overflow-y-auto max-h-[300px] pr-1">
            {transcript ? (
              <p className="text-foreground font-semibold break-words whitespace-pre-wrap select-all text-sm sm:text-base">
                {transcript}
                <span className="inline-block w-1.5 h-4 ml-1 bg-primary animate-pulse align-middle" />
              </p>
            ) : (
              <p className="text-muted text-xs sm:text-sm italic select-none">
                Your recognized signs will appear here and assemble into words.
                Hold each gesture steadily to build sentences.
              </p>
            )}
          </div>

          {/* Bottom bar inside text box: keyboard hint on left, Copy Text on bottom-right */}
          <div className="mt-4 pt-2.5 border-t border-border/60 flex items-center justify-between gap-2">
            <span className="text-[11px] text-muted select-none">
              Keys: Space · Backspace · Ctrl+Z (Undo) · Esc (Clear)
            </span>

            <button
              onClick={handleCopy}
              disabled={!transcript}
              className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition-all shadow-xs shrink-0 ${
                copyConfirmed
                  ? "bg-success text-white"
                  : "border border-border bg-surface text-secondary hover:text-foreground hover:bg-surface-hover disabled:opacity-40 disabled:pointer-events-none"
              }`}
            >
              {copyConfirmed ? (
                <Check className="h-3.5 w-3.5" />
              ) : (
                <Copy className="h-3.5 w-3.5 text-primary" />
              )}
              <span>{copyConfirmed ? "Copied!" : "Copy Text"}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
