"use client";

import { useEffect, useRef, useState } from "react";
import Bottle from "@/components/common/Bottle";
import Button from "@/components/common/Button";
import Logo from "@/components/common/Logo";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/device";
import { flavours, moments, ORDER_ANCHOR } from "@/data/home";

// A tiny conversation: tell us about your day, get a bottle back.
export default function Finder() {
  const root = useRef(null);
  const [choice, setChoice] = useState(null);

  const moment = moments.find((item) => item.id === choice);
  const flavour = moment ? flavours.find((item) => item.id === moment.pick) : null;

  // The answer changes the page height, so scroll positions below need re-measuring.
  useEffect(() => {
    if (!choice) return;
    const id = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(id);
  }, [choice]);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.from("[data-in]", {
        y: 50,
        autoAlpha: 0,
        duration: 1.1,
        stagger: 0.1,
        ease: "expo.out",
        scrollTrigger: { trigger: root.current, start: "top 70%" },
      });
    },
    { scope: root }
  );

  return (
    <section
      ref={root}
      data-header="light"
      className="relative bg-white px-[1rem] pb-[5rem] pt-[5rem] text-navy lg:px-[2.5rem] lg:pb-[9rem] lg:pt-[10rem]"
    >
      <h2 data-in className="display text-center text-[14vw] lg:text-[9.5rem]">
        What’s your
        <br />
        move today?
      </h2>

      <div className="mx-auto mt-[3rem] flex max-w-[58rem] flex-col gap-[1rem] lg:mt-[5rem]">
        {/* O'cean asks */}
        <div data-in className="flex items-start gap-[0.8rem]">
          <span className="grid size-[3.2rem] shrink-0 place-items-center rounded-[1rem] bg-ocean text-white">
            <Logo tagline={false} className="text-[0.95rem]" />
          </span>
          <p className="rounded-[1.4rem] rounded-tl-[0.4rem] bg-foam px-[1.3rem] py-[1rem] text-[1.05rem] leading-[1.5] lg:max-w-[30rem] lg:text-[1.15rem]">
            Hey! Tell us what your day looks like and we’ll pour the right one.
          </p>
        </div>

        {/* Choices */}
        <div data-in className="rounded-[1.6rem] bg-foam/60 p-[0.8rem] lg:ml-[4rem] lg:p-[1rem]">
          <div role="radiogroup" aria-label="Pick the moment that fits your day" className="grid grid-cols-2 gap-[0.5rem] lg:grid-cols-3 lg:gap-[0.6rem]">
            {moments.map((item) => {
              const on = item.id === choice;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => setChoice(item.id)}
                  className={`rounded-[1rem] px-[1rem] py-[1rem] text-left text-[0.98rem] font-semibold leading-[1.25] transition-colors duration-300 lg:px-[1.2rem] lg:py-[1.2rem] lg:text-[1.05rem] ${
                    on ? "bg-navy text-white" : "bg-white text-navy hover:bg-ocean hover:text-white"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Answer */}
        <div aria-live="polite" className="min-h-[1px]">
          {moment && flavour && (
            <div key={moment.id} className="flex flex-col gap-[1rem]">
              <p className="animate-bubble self-end rounded-[1.4rem] rounded-tr-[0.4rem] bg-navy px-[1.3rem] py-[1rem] text-[1.05rem] font-medium text-white lg:text-[1.15rem]">
                {moment.label}
              </p>

              <div className="flex animate-bubble items-start gap-[0.8rem] [animation-delay:0.25s]">
                <span className="grid size-[3.2rem] shrink-0 place-items-center rounded-[1rem] bg-ocean text-white">
                  <Logo tagline={false} className="text-[0.95rem]" />
                </span>
                <div
                  className="flex flex-1 flex-col gap-[1.5rem] overflow-hidden rounded-[1.6rem] rounded-tl-[0.4rem] p-[1.4rem] lg:flex-row lg:items-center lg:gap-[2.5rem] lg:p-[2rem]"
                  style={{ backgroundColor: flavour.bg, color: flavour.ink }}
                >
                  <div className="flex h-[15rem] shrink-0 items-end justify-center lg:h-[18rem] lg:w-[11rem]">
                    <Bottle
                      bottle={flavour.bottles[0]}
                      alt={`O’cean ${flavour.name}`}
                      sizes="(min-width: 1024px) 12vw, 40vw"
                      className="h-full w-auto rotate-[6deg] drop-shadow-[0_1rem_1.2rem_rgba(0,13,51,0.28)]"
                    />
                  </div>
                  <div>
                    <p className="eyebrow opacity-70">We’d pour you</p>
                    <p className="display mt-[0.7rem] text-[3rem] lg:text-[4.4rem]" style={{ color: flavour.accent }}>
                      {flavour.name}
                    </p>
                    <p className="mt-[0.9rem] max-w-[26rem] text-[1.05rem] leading-[1.5] lg:text-[1.15rem]">{moment.reply}</p>
                    <Button href={ORDER_ANCHOR} variant={flavour.dark ? "gold" : "navy"} className="mt-[1.4rem]">
                      Order in minutes
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
