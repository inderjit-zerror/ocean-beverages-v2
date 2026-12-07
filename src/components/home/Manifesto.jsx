"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/device";
import { manifesto } from "@/data/home";

// Words that get the brand blue once they light up.
const ACCENT = new Set(["Electrolytes", "vitamins", "B3,", "B5", "B7,", "works."]);

// Big statement that "fills in" word by word as you scroll, with picture pills between phrases.
export default function Manifesto() {
  const root = useRef(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;

      const items = gsap.utils.toArray("[data-item]");
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: "[data-statement]",
          start: "top 78%",
          end: "bottom 52%",
          scrub: 0.6,
        },
      });

      items.forEach((el, i) => {
        if (el.dataset.item === "pill") {
          tl.fromTo(el, { scale: 0, rotate: -10 }, { scale: 1, rotate: 0, duration: 3, ease: "back.out(2)" }, i);
        } else {
          tl.fromTo(el, { opacity: 0.13 }, { opacity: 1, duration: 2 }, i);
        }
      });
    },
    { scope: root }
  );

  return (
    <section
      ref={root}
      id="story"
      data-header="light"
      className="relative bg-white px-[1rem] pb-[6rem] pt-[6rem] lg:px-[2.5rem] lg:pb-[11rem] lg:pt-[10rem]"
    >
      <div className="grid gap-[2rem] lg:grid-cols-12">
        <p className="eyebrow text-ocean lg:col-span-2 lg:pt-[1.2rem]">The idea</p>

        <p data-statement className="display text-[10.2vw] leading-[0.94] text-navy lg:col-span-10 lg:text-[6.1rem]">
          {manifesto.map((part, p) =>
            typeof part === "string" ? (
              part.split(" ").map((word, w) => (
                <span key={`${p}-${w}`}>
                  <span data-item="word" className={`inline-block ${ACCENT.has(word) ? "text-ocean" : ""}`}>
                    {word}
                  </span>{" "}
                </span>
              ))
            ) : (
              <span key={p}>
                <span
                  data-item="pill"
                  className="relative mx-[0.06em] inline-block h-[0.7em] w-[1.5em] overflow-hidden rounded-full align-[-0.04em]"
                >
                  <Image src={part.pill} alt={part.alt} fill sizes="(min-width: 1024px) 10vw, 16vw" className="object-cover" />
                </span>{" "}
              </span>
            )
          )}
        </p>
      </div>
    </section>
  );
}
