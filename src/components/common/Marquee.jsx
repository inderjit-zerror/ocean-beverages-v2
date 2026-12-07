import { Bolt } from "@/components/common/Icons";

// Pure-CSS ticker: one transform animation on a single layer, no JavaScript.
export default function Marquee({ text, className = "", repeat = 8 }) {
  const run = Array.from({ length: repeat });
  return (
    <div className={`overflow-hidden ${className}`} aria-hidden="true">
      <div className="flex w-max animate-marquee will-change-transform">
        {[0, 1].map((half) => (
          <div key={half} className="flex shrink-0 items-center">
            {run.map((_, i) => (
              <span key={i} className="flex items-center gap-[1.6rem] pr-[1.6rem]">
                <span className="display text-[1.5rem] tracking-[-0.01em] lg:text-[1.7rem]">{text}</span>
                <Bolt className="size-[1.1rem] text-ocean" />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
