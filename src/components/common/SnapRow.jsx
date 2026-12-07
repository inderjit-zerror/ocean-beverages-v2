"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "@/components/common/Icons";

/*
  Horizontal card rail built on native scrolling + CSS scroll-snap.
  Touch, trackpad and keyboard all work without any JavaScript; the arrows
  are a convenience for mouse users.
*/
export default function SnapRow({ heading, children, label, tone = "light", className = "", railClassName = "" }) {
  const rail = useRef(null);
  const [edge, setEdge] = useState({ start: true, end: false });

  useEffect(() => {
    const el = rail.current;
    if (!el) return;
    let frame = 0;
    const measure = () => {
      frame = 0;
      const max = el.scrollWidth - el.clientWidth;
      setEdge({ start: el.scrollLeft <= 4, end: el.scrollLeft >= max - 4 });
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    measure();
    el.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const move = (direction) => {
    const el = rail.current;
    if (!el) return;
    const card = el.firstElementChild;
    const gap = parseFloat(getComputedStyle(el).columnGap) || 0;
    const step = card ? card.getBoundingClientRect().width + gap : el.clientWidth * 0.8;
    el.scrollBy({ left: direction * step, behavior: "smooth" });
  };

  const arrow =
    tone === "dark"
      ? "border-white/30 text-white hover:bg-white hover:text-navy"
      : "border-navy/25 text-navy hover:bg-navy hover:text-white";

  return (
    <div className={className}>
      <div className="flex items-end justify-between gap-[1.5rem] px-[1rem] lg:px-[2.5rem]">
        <div className="min-w-0">{heading}</div>
        <div className="hidden shrink-0 gap-[0.6rem] lg:flex">
          <button
            type="button"
            aria-label="Previous"
            disabled={edge.start}
            onClick={() => move(-1)}
            className={`grid size-[3.4rem] place-items-center rounded-full border transition-colors duration-300 disabled:pointer-events-none disabled:opacity-30 ${arrow}`}
          >
            <ArrowLeft className="size-[1.2rem]" />
          </button>
          <button
            type="button"
            aria-label="Next"
            disabled={edge.end}
            onClick={() => move(1)}
            className={`grid size-[3.4rem] place-items-center rounded-full border transition-colors duration-300 disabled:pointer-events-none disabled:opacity-30 ${arrow}`}
          >
            <ArrowRight className="size-[1.2rem]" />
          </button>
        </div>
      </div>

      <div
        ref={rail}
        role="group"
        aria-label={label}
        tabIndex={0}
        className={`scroller_none mt-[2rem] flex snap-x snap-mandatory gap-[1rem] overflow-x-auto overscroll-x-contain px-[1rem] pb-[0.5rem] [scroll-padding-inline:1rem] lg:mt-[3rem] lg:gap-[1.25rem] lg:px-[2.5rem] lg:[scroll-padding-inline:2.5rem] ${railClassName}`}
      >
        {children}
      </div>
    </div>
  );
}
