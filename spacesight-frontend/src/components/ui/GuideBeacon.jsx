import React, { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import { useGuide } from "../../demo/GuideContext";

const WIDTH = 320;

// A pulsing dot that opens a short explanation: on hover, or pinned open by click/tap.
export default function GuideBeacon({ title, children, className = "" }) {
  const { guideOn } = useGuide();
  const [pos, setPos] = useState(null);
  const [pinned, setPinned] = useState(false);
  const dotRef = useRef(null);
  const popRef = useRef(null);

  const open = () => {
    const r = dotRef.current.getBoundingClientRect();
    const left = Math.min(Math.max(8, r.left + r.width / 2 - WIDTH / 2), window.innerWidth - WIDTH - 8);
    setPos({ left: left + window.scrollX, top: r.bottom + window.scrollY + 10 });
  };
  const close = () => {
    setPinned(false);
    setPos(null);
  };

  useEffect(() => {
    if (!pinned) return;
    const onDown = (e) => {
      if (!dotRef.current?.contains(e.target) && !popRef.current?.contains(e.target)) close();
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [pinned]);

  if (!guideOn) return null;

  return (
    <>
      <button
        ref={dotRef}
        type="button"
        aria-label={`Guide: ${title}`}
        onMouseEnter={() => !pinned && open()}
        onMouseLeave={() => !pinned && setPos(null)}
        onClick={(e) => {
          e.stopPropagation();
          if (pinned) close();
          else {
            open();
            setPinned(true);
          }
        }}
        className={`relative inline-flex w-4 h-4 shrink-0 align-middle cursor-pointer ${className}`}
      >
        <span className="absolute inset-0 rounded-full bg-space-teal/60 animate-ping" />
        <span className="relative m-auto w-2.5 h-2.5 rounded-full bg-space-teal shadow-[0_0_10px_rgba(6,182,212,0.9)]" />
      </button>
      {pos &&
        createPortal(
          <div
            ref={popRef}
            className="absolute z-[9999] bg-[#0d0d1a] border border-space-teal/50 rounded-2xl px-5 py-4 shadow-[0_0_30px_rgba(6,182,212,0.25)] text-left normal-case tracking-normal font-inter animate-fade-in"
            style={{ left: pos.left, top: pos.top, width: WIDTH }}
          >
            <p className="font-orbitron text-xs uppercase tracking-widest text-space-teal mb-2">{title}</p>
            <div className="text-[13px] leading-relaxed text-space-text/85 font-normal space-y-2">{children}</div>
          </div>,
          document.body,
        )}
    </>
  );
}
