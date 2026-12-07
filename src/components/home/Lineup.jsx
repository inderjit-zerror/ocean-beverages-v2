"use client";

import { useRef } from "react";
import Bottle from "@/components/common/Bottle";
import { gsap, useGSAP } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/device";
import { flavours } from "@/data/home";

// Arch heights alternate so the row reads like a skyline rather than a shelf.
const ARCH = ["h-[72%]", "h-[88%]", "h-[64%]", "h-[82%]", "h-[70%]", "h-[90%]"];
const TILT = [-7, 5, -4, 6, -5, 4];

export default function Lineup() {
  const root = useRef(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;

      gsap.from("[data-heading] > span", {
        yPercent: 110,
        duration: 1.2,
        stagger: 0.1,
        ease: "expo.out",
        scrollTrigger: { trigger: "[data-heading]", start: "top 85%" },
      });

      // Bottles rise out of their arches, each at its own pace.
      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px)", () => {
        gsap.utils.toArray("[data-rise]").forEach((el, i) => {
          gsap.fromTo(
            el,
            // The resting tilt comes from the CSS `rotate` property; this adds extra lean on the way up.
            { yPercent: 46 + (i % 3) * 14, rotate: TILT[i] },
            {
              yPercent: 0,
              rotate: 0,
              ease: "none",
              scrollTrigger: { trigger: "[data-row]", start: "top 95%", end: "top 30%", scrub: 0.8 },
            }
          );
        });
        gsap.from("[data-arch]", {
          scaleY: 0,
          transformOrigin: "50% 100%",
          ease: "none",
          stagger: 0.06,
          scrollTrigger: { trigger: "[data-row]", start: "top 100%", end: "top 45%", scrub: 0.8 },
        });
      });

      return () => mm.revert();
    },
    { scope: root }
  );

  return (
    <section ref={root} id="lineup" data-header="light" className="relative overflow-clip bg-white pt-[2rem] lg:pt-[3rem]">
      <p className="mx-auto max-w-[34rem] px-[1rem] text-center text-[1.15rem] font-medium leading-[1.35] text-navy/55 lg:text-[1.55rem]">
        Hydration used to be the boring part of the day.
        <br />
        <span className="text-navy">Not anymore.</span>
      </p>

      <h2 className="display mt-[1.5rem] px-[1rem] text-center text-[17vw] text-navy lg:mt-[2rem] lg:text-[12.5rem]">
        <span data-heading className="line-mask">
          <span>Meet the line-up</span>
        </span>
      </h2>

      <div
        data-row
        className="scroller_none mt-[2.5rem] flex snap-x snap-mandatory items-end gap-[0.75rem] overflow-x-auto px-[1rem] lg:mt-[4rem] lg:snap-none lg:justify-center lg:gap-[1.25rem] lg:overflow-visible lg:px-[2.5rem]"
      >
        {flavours.map((flavour, i) => (
          <a
            key={flavour.id}
            href="#flavours"
            data-cursor="Explore"
            className="group relative flex h-[26rem] w-[44vw] shrink-0 snap-center flex-col justify-end lg:h-[34rem] lg:w-auto lg:flex-1"
          >
            <span
              data-arch
              className={`absolute inset-x-0 bottom-0 rounded-t-[10rem] ${ARCH[i]}`}
              style={{ backgroundColor: flavour.bg }}
            />
            <span className="relative flex h-full items-end justify-center overflow-hidden rounded-t-[10rem] pb-[5rem]">
              <span
                data-rise
                className="block h-[80%] transition-transform duration-500 ease-expo will-change-transform group-hover:-translate-y-[1rem]"
                style={{ rotate: `${TILT[i]}deg` }}
              >
                <Bottle
                  bottle={flavour.bottles[0]}
                  alt={`O’cean ${flavour.name}`}
                  sizes="(min-width: 1024px) 14vw, 40vw"
                  className="h-full w-auto drop-shadow-[0_1rem_1.2rem_rgba(1,33,105,0.25)]"
                />
              </span>
            </span>
            <span
              className="absolute inset-x-0 bottom-[1.1rem] z-10 flex flex-col items-center gap-[0.3rem] text-center"
              style={{ color: flavour.ink }}
            >
              <span className="eyebrow opacity-60">{flavour.index}</span>
              <span className="font-display text-[1.15rem] font-bold leading-none tracking-[-0.02em] lg:text-[1.25rem]">
                {flavour.name}
              </span>
            </span>
          </a>
        ))}
      </div>
    </section>
  );
}
