"use client";

import { ArrowUp } from "@/components/common/Icons";
import { scrollToTarget } from "@/lib/ready";

export default function BackToTop() {
  return (
    <button
      type="button"
      onClick={() => scrollToTarget(0, { duration: 2 })}
      className="group inline-flex items-center gap-[0.7rem] font-semibold uppercase tracking-[0.12em] text-white"
    >
      Back to top
      <span className="grid size-[2.4rem] place-items-center rounded-full border border-white/40 transition-colors duration-300 group-hover:bg-white group-hover:text-navy">
        <ArrowUp className="size-[1rem]" />
      </span>
    </button>
  );
}
