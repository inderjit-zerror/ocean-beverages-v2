"use client";

import Image from "next/image";
import { useRef } from "react";
import Button from "@/components/common/Button";
import FizzCanvas from "@/components/common/FizzCanvas";
import { gsap, useGSAP } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/device";
import { ORDER_ANCHOR } from "@/data/home";
import { cutouts, finale, flavourById } from "@/data/story";

// Sign-off: the stance, one line at a time, then three bottles rise out of the water
// and the page runs into the footer.
export default function Finale() {
  const root = useRef(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;

      gsap.fromTo(
        "[data-beat]",
        { opacity: 0.12 },
        {
          opacity: 1,
          ease: "none",
          stagger: 0.5,
          scrollTrigger: { trigger: "[data-beats]", start: "top 74%", end: "bottom 52%", scrub: 0.5 },
        }
      );

      gsap.from("[data-ask] > *", {
        y: 40,
        autoAlpha: 0,
        duration: 1.1,
        stagger: 0.1,
        ease: "expo.out",
        scrollTrigger: { trigger: "[data-ask]", start: "top 82%" },
      });

      gsap.fromTo(
        "[data-riser]",
        { yPercent: (i) => 55 + i * 12, rotate: (i) => [-14, 0, 14][i] },
        {
          yPercent: (i) => [16, 0, 20][i],
          rotate: (i) => [-7, 0, 8][i],
          ease: "none",
          stagger: 0.06,
          scrollTrigger: { trigger: "[data-pool]", start: "top bottom", end: "bottom bottom", scrub: 0.6 },
        }
      );
    },
    { scope: root }
  );

  return (
    <section ref={root} data-header="light" className="relative overflow-clip bg-white text-navy">
      {/* Interactive fizz behind everything: stir it with the pointer, click or tap to pop */}
      <FizzCanvas lightFrom={0.66} className="absolute inset-0 h-full w-full" />

      {/* Vertical brand line down the edges, desktop only */}
      <p aria-hidden="true" className="eyebrow absolute left-[2.5rem] top-[11rem] hidden origin-top-left translate-y-[22rem] -rotate-90 whitespace-nowrap text-navy/40 lg:block">
        {finale.side}
      </p>

      <div className="relative px-[1rem] pt-[6rem] text-center lg:px-[2.5rem] lg:pt-[11rem]">
        <p className="mx-auto max-w-[32rem] text-[1.15rem] leading-[1.5] text-navy/65 lg:text-[1.3rem]">{finale.lead}</p>

        <p data-beats className="display mx-auto mt-[2.5rem] text-[13.5vw] lg:mt-[4rem] lg:text-[10rem]">
          {finale.lines.map((line, i) => (
            <span key={line} data-beat className={`block ${i > 1 ? "text-ocean" : ""}`}>
              {line}
            </span>
          ))}
        </p>

        <div data-ask className="mt-[3rem] flex flex-col items-center gap-[1.2rem] lg:mt-[5rem]">
          <p className="text-[1.05rem] text-navy/65 lg:text-[1.15rem]">{finale.outro}</p>
          <p className="display text-[12vw] lg:text-[5.4rem]">{finale.ask}</p>
          <Button href={ORDER_ANCHOR} variant="ocean">
            Order in minutes
          </Button>
          <p className="flex items-center gap-[0.5rem] text-[0.85rem] font-medium uppercase tracking-[0.12em] text-navy/50">
            <span className="inline-block size-[0.45rem] animate-pulse rounded-full bg-ocean/60" />
            Stir the bubbles, or tap to fizz
          </p>
        </div>
      </div>

      {/* Bottles rising out of the water that becomes the footer */}
      <div data-pool data-header="dark" className="relative mt-[3rem] h-[30rem] lg:mt-[4rem] lg:h-[46rem]">
        <div className="absolute inset-x-0 bottom-0 top-[42%] bg-[linear-gradient(180deg,rgba(2,65,206,0)_0%,#3974fd_38%,#0241ce_100%)]" />
        <div className="absolute inset-x-0 bottom-[-8%] top-0 flex items-end justify-center gap-[2vw] lg:gap-[3rem]">
          {finale.bottles.map((id, i) => {
            const bottle = cutouts[id];
            return (
              <Image
                key={id}
                data-riser
                src={bottle.src}
                width={bottle.w}
                height={bottle.h}
                alt={`O’cean ${flavourById(id).name}`}
                sizes="(min-width: 1024px) 22vw, 34vw"
                className={`w-auto drop-shadow-[0_2rem_2rem_rgba(0,13,51,0.35)] will-change-transform ${i === 1 ? "h-[100%]" : "h-[84%]"}`}
              />
            );
          })}
        </div>
        {/* Water in front of the bottles */}
        <div className="absolute inset-x-0 bottom-0 h-[34%] bg-[linear-gradient(180deg,rgba(2,65,206,0)_0%,rgba(2,65,206,0.85)_60%,#0241ce_100%)]" />
      </div>
    </section>
  );
}
