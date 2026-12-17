import React from "react";
import { useGuide } from "../../demo/GuideContext";
import { STAR_NOTES } from "../../demo/notes";

// Per-star "What to notice" narration shown while the demo guide is on.
export default function StarNote({ starName }) {
  const { guideOn } = useGuide();
  const note = STAR_NOTES[starName];
  if (!guideOn || !note) return null;

  return (
    <div className="w-full bg-space-teal/5 border border-space-teal/30 rounded-3xl px-8 py-7 backdrop-blur-md shadow-[0_0_30px_rgba(6,182,212,0.08)] animate-fade-in">
      <p className="font-orbitron text-xs uppercase tracking-widest text-space-teal mb-3 flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-space-teal shadow-[0_0_8px_rgba(6,182,212,0.9)]" />
        What to notice · {starName}
      </p>
      <p className="text-white text-lg font-medium mb-4">{note.headline}</p>
      <ul className="space-y-2 text-space-text/80 text-sm leading-relaxed list-none">
        {note.points.map((pt) => (
          <li key={pt} className="pl-5 relative">
            <span className="absolute left-0 top-[0.6em] w-1.5 h-1.5 rounded-full bg-space-teal/70" />
            {pt}
          </li>
        ))}
      </ul>
    </div>
  );
}
