import React from "react";
import { DEMO_SAMPLES } from "../../services/demoApi";
import GuideBeacon from "../ui/GuideBeacon";

export default function SampleTargets({ selected, onChange }) {
  const toggle = (slug) => onChange(selected.includes(slug) ? selected.filter((s) => s !== slug) : [...selected, slug]);
  const allSelected = selected.length === DEMO_SAMPLES.length;

  return (
    <div className="w-full max-w-4xl mt-14">
      <div className="flex items-center gap-4 mb-6">
        <div className="h-px flex-1 bg-white/10" />
        <span className="font-orbitron tracking-widest uppercase text-xs text-space-text/50">
          or choose targets from the Kepler archive
        </span>
        <div className="h-px flex-1 bg-white/10" />
      </div>

      <div className="flex justify-between items-center mb-4 px-1">
        <span className="text-sm text-space-text/60 flex items-center gap-3">
          <GuideBeacon title="Choosing targets">
            <p>Pick one star for a single-target report, or several to run a survey.</p>
            <p>
              For a realistic run, mix a famous system like Kepler-90 with the faint KOI candidates and the KOI-774
              binary. Real surveys are mostly weak signals.
            </p>
          </GuideBeacon>
          {selected.length === 0
            ? "Pick one star for a single-target report, or several for a survey."
            : `${selected.length} target${selected.length > 1 ? "s" : ""} selected`}
        </span>
        <div className="flex gap-4 text-xs font-orbitron tracking-widest uppercase">
          <button
            type="button"
            onClick={() => onChange(allSelected ? [] : DEMO_SAMPLES.map((s) => s.slug))}
            className="text-space-purple hover:text-white transition-colors"
          >
            {allSelected ? "Clear all" : "Select all"}
          </button>
          {selected.length > 0 && !allSelected && (
            <button
              type="button"
              onClick={() => onChange([])}
              className="text-space-text/50 hover:text-white transition-colors"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {DEMO_SAMPLES.map((s) => {
          const on = selected.includes(s.slug);
          return (
            <button
              key={s.slug}
              type="button"
              role="checkbox"
              aria-checked={on}
              onClick={() => toggle(s.slug)}
              className={`text-left flex items-start gap-4 p-4 rounded-2xl border backdrop-blur-md transition-all duration-200 ${
                on
                  ? "border-space-purple bg-space-purple/15 shadow-[0_0_18px_rgba(124,58,237,0.25)]"
                  : "border-white/10 bg-space-surface/50 hover:border-space-purple/50 hover:bg-space-surface/80"
              }`}
            >
              <span
                className={`mt-0.5 w-5 h-5 shrink-0 rounded-md border-2 flex items-center justify-center transition-colors ${
                  on ? "border-space-purple bg-space-purple" : "border-space-text/30"
                }`}
              >
                {on && (
                  <svg className="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3.5" d="M5 13l4 4L19 7" />
                  </svg>
                )}
              </span>
              <span className="flex flex-col min-w-0">
                <span className="font-orbitron text-white font-semibold text-sm tracking-wide">{s.name}</span>
                <span className="font-mono text-[11px] text-space-text/40 mt-0.5">KIC {s.kic}</span>
                <span className="text-xs text-space-text/70 mt-2 leading-snug">{s.hook}</span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
