"use client";

import { useRef } from "react";
import Button from "@/components/common/Button";
import Bottle from "@/components/common/Bottle";
import FizzCanvas from "@/components/common/FizzCanvas";
import { gsap, useGSAP } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/device";
import { flavours, ORDER_ANCHOR } from "@/data/home";

const LINES = ["Chilled.", "Smart.", "Hydrated.", "Yours in minutes."];
const cast = [flavours[2], flavours[0], flavours[1]];

// Sign-off: the brand line lands one beat at a time, then the page melts into the footer.
export default function Closing() {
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
          scrollTrigger: { trigger: "[data-beats]", start: "top 72%", end: "bottom 50%", scrub: 0.6 },
        }
      );

      gsap.from("[data-ask] > *", {
        y: 50,
        autoAlpha: 0,
        duration: 1.1,
        stagger: 0.1,
        ease: "expo.out",
        scrollTrigger: { trigger: "[data-ask]", start: "top 80%" },
      });

      gsap.utils.toArray("[data-pop]").forEach((el, i) => {
        gsap.from(el, {
          yPercent: 60 + i * 12,
          ease: "none",
          scrollTrigger: { trigger: "[data-cast]", start: "top bottom", end: "bottom bottom", scrub: 0.8 },
        });
      });
    },
    { scope: root }
  );

  return (
    <section
      ref={root}
      data-header="light"
      className="relative overflow-clip bg-[linear-gradient(180deg,#ffffff_0%,#ffffff_55%,#d5f0f7_80%,#0241ce_100%)] text-navy"
    >
      {/* Interactive fizz behind everything: stir it with the pointer, click or tap to pop */}
      <FizzCanvas className="absolute inset-0 h-full w-full" />

      <div className="relative px-[1rem] pt-[2rem] lg:px-[2.5rem] lg:pt-[4rem]">
        <p className="mx-auto max-w-[36rem] text-center text-[1.1rem] leading-[1.5] text-navy/70 lg:text-[1.3rem]">
          A lighter choice, a smarter habit, a colder fridge. That is the whole idea, and it fits in one line.
        </p>

        <h2 data-beats className="display mx-auto mt-[3rem] w-max max-w-full text-[15vw] lg:mt-[5rem] lg:text-[11.5rem]">
          {LINES.map((line, i) => (
            <span key={line} data-beat className={`block ${i === LINES.length - 1 ? "text-ocean" : ""}`}>
              {line}
            </span>
          ))}
        </h2>

        <div data-ask className="mt-[5rem] flex flex-col items-center text-center lg:mt-[9rem]">
          <p className="text-[1.05rem] font-medium text-navy/70 lg:text-[1.2rem]">The fridge is closer than you think.</p>
          <p className="display mt-[1rem] text-[22vw] lg:text-[16rem]">Thirsty?</p>
          <Button href={ORDER_ANCHOR} variant="ocean" className="mt-[2rem]">
            Order O’cean in minutes
          </Button>
          <p className="mt-[1.4rem] flex items-center gap-[0.5rem] text-[0.85rem] font-medium uppercase tracking-[0.12em] text-navy/50">
            <span className="inline-block size-[0.45rem] animate-pulse rounded-full bg-ocean/60" />
            Stir the bubbles, or tap to fizz
          </p>
        </div>
      </div>

      {/* Bottles peek up over the footer edge */}
      <div data-cast className="relative mt-[4rem] flex h-[22rem] items-end justify-center gap-[5vw] overflow-hidden lg:mt-[6rem] lg:h-[30rem] lg:gap-[4rem]">
        {cast.map((flavour, i) => (
          <div
            key={flavour.id}
            data-pop
            className={`will-change-transform ${i === 1 ? "h-[118%] translate-y-[22%]" : "h-[96%] translate-y-[28%]"} ${
              i === 0 ? "rotate-[-10deg]" : i === 2 ? "rotate-[10deg]" : ""
            }`}
          >
            <Bottle
              bottle={flavour.bottles[0]}
              alt=""
              sizes="(min-width: 1024px) 18vw, 30vw"
              className="h-full w-auto drop-shadow-[0_1.4rem_1.6rem_rgba(1,33,105,0.3)]"
            />
          </div>
        ))}
      </div>
    </section>
  );
}
