import { useEffect, useRef } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { PYTHON_CODE_LINES } from './pythonScriptData';

interface PythonCodePanelProps {
  stage: 1 | 2 | 3;
  mobileExpanded: boolean;
  onToggleMobile: () => void;
}

function highlightPythonLine(code: string) {
  if (!code) return <span>&nbsp;</span>;
  if (code.trim().startsWith('#')) {
    return <span className="text-roseCode-muted/85">{code}</span>;
  }

  const parts = code.split(/(".*?"|\b(?:from|import|def|return|True)\b|\b\d+\b)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('"') && part.endsWith('"')) {
      return (
        <span key={idx} className="text-gold-light">
          {part}
        </span>
      );
    }
    if (/^(from|import|def|return|True)$/.test(part)) {
      return (
        <span key={idx} className="text-roseCode font-medium">
          {part}
        </span>
      );
    }
    if (/^\d+$/.test(part)) {
      return (
        <span key={idx} className="text-emerald-300">
          {part}
        </span>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

export function PythonCodePanel({ stage, mobileExpanded, onToggleMobile }: PythonCodePanelProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const firstActive = el.querySelector(`[data-stage="${stage}"]`) as HTMLElement | null;
    if (firstActive) {
      firstActive.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [stage]);

  return (
    <div
      className={`relative z-20 flex flex-col border-t border-obsidian-border bg-obsidian-panel text-roseCode-ivory transition-all duration-300 ${
        mobileExpanded ? 'h-[40dvh]' : 'h-[52px]'
      } md:h-[34dvh]`}
    >
      {/* Header bar (clickable toggle on mobile) */}
      <div className="flex h-[52px] shrink-0 items-center justify-between border-b border-obsidian-border px-4">
        <div className="flex items-center gap-2.5">
          <span className="font-mono text-xs font-semibold text-roseCode">
            love_letter_rima.py
          </span>
          <span className="rounded bg-white/10 px-2 py-0.5 font-mono text-[10px] text-roseCode-muted">
            Stage {stage}/3
          </span>
        </div>

        <button
          type="button"
          onClick={onToggleMobile}
          aria-expanded={mobileExpanded}
          aria-label={mobileExpanded ? 'Tutup panel kode Python' : 'Buka panel kode Python'}
          className="flex min-h-[44px] items-center gap-1.5 rounded-lg px-2.5 text-xs font-mono text-roseCode-ivory md:hidden"
        >
          <span>{mobileExpanded ? 'Sembunyikan Kode' : 'Lihat Kode'}</span>
          {mobileExpanded ? <ChevronDown className="h-4 w-4" /> : <ChevronUp className="h-4 w-4" />}
        </button>
      </div>

      {/* Scrollable Syntax-Highlighted Python Code */}
      <div
        ref={containerRef}
        className={`flex-1 overflow-y-auto px-3 py-3 font-mono text-[11px] sm:text-xs leading-6 ${
          mobileExpanded ? 'block' : 'hidden md:block'
        }`}
      >
        {PYTHON_CODE_LINES.map((line) => {
          const isActive = line.stage === stage;
          return (
            <div
              key={line.lineNo}
              data-stage={line.stage}
              className={`flex gap-3 rounded px-2 transition-colors ${
                isActive ? 'bg-roseCode/12 text-roseCode-ivory' : 'opacity-65'
              }`}
            >
              <span className="w-6 shrink-0 select-none text-right text-roseCode-muted/70">
                {line.lineNo}
              </span>
              <code className="whitespace-pre-wrap break-words">{highlightPythonLine(line.code)}</code>
            </div>
          );
        })}
      </div>
    </div>
  );
}
