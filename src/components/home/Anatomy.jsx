"use client";

import Image from "next/image";
import { useRef } from "react";
import Bottle from "@/components/common/Bottle";
import { gsap, useGSAP } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/device";
import { anatomy, flavours, fruit } from "@/data/home";

const bottle = flavours[0].bottles[0];

// The bottle, annotated. Lines draw out from the bottle to each note as the section arrives.
export default function Anatomy() {
  const root = useRef(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;

      gsap.from("[data-head] > *", {
        y: 50,
        autoAlpha: 0,
        duration: 1.1,
        stagger: 0.1,
        ease: "expo.out",
        scrollTrigger: { trigger: "[data-head]", start: "top 82%" },
      });

      gsap
        .timeline({
          defaults: { ease: "expo.out" },
          scrollTrigger: { trigger: "[data-stage]", start: "top 62%" },
        })
        .from("[data-bottle]", { yPercent: 30, autoAlpha: 0, duration: 1.4 }, 0)
        .from("[data-splash]", { scale: 0.6, autoAlpha: 0, duration: 1.4, transformOrigin: "50% 100%" }, 0.2)
        .from("[data-dot]", { scale: 0, duration: 0.6, stagger: 0.12, ease: "back.out(3)" }, 0.6)
        .from("[data-rule]", { scaleX: 0, duration: 0.9, stagger: 0.12 }, 0.7)
        .from("[data-note]", { autoAlpha: 0, y: 14, duration: 0.8, stagger: 0.12 }, 0.9);

      // Slow turn of the bottle while the section is on screen.
      gsap.fromTo(
        "[data-turn]",
        { rotate: -4 },
        {
          rotate: 4,
          ease: "none",
          scrollTrigger: { trigger: "[data-stage]", start: "top bottom", end: "bottom top", scrub: true },
        }
      );
    },
    { scope: root }
  );

  return (
    <section
      ref={root}
      data-header="light"
      className="relative overflow-clip bg-foam px-[1rem] pb-[5rem] pt-[5rem] text-navy lg:px-[2.5rem] lg:pb-[8rem] lg:pt-[9rem]"
    >
      <div data-head className="grid gap-[1.2rem] lg:grid-cols-12 lg:items-end">
        <h2 className="display text-[13vw] lg:col-span-7 lg:text-[8rem]">
          Nothing here
          <br />
          by accident
        </h2>
        <p className="max-w-[28rem] text-[1.05rem] leading-[1.55] text-navy/75 lg:col-span-4 lg:col-start-9 lg:pb-[1rem] lg:text-[1.15rem]">
          Cap to base, <strong className="font-semibold text-navy">every detail on an O’cean bottle is doing a job</strong>. Here is
          how to read one.
        </p>
      </div>

      <div data-stage className="relative mx-auto mt-[3rem] lg:mt-[5rem] lg:h-[46rem] lg:max-w-[82rem]">
        {/* Bottle */}
        <div className="relative mx-auto h-[30rem] w-max lg:absolute lg:left-1/2 lg:top-0 lg:h-full lg:-translate-x-1/2">
          <Image
            data-splash
            src={fruit.splash.src}
            width={fruit.splash.w}
            height={fruit.splash.h}
            alt=""
            sizes="(min-width: 1024px) 46vw, 110vw"
            className="absolute bottom-[-4%] left-1/2 h-auto w-[300%] max-w-none -translate-x-1/2 opacity-80"
          />
          <div data-turn className="relative h-full">
            <div data-bottle className="h-full">
              <Bottle
                bottle={bottle}
                alt="O’cean Fruit Drink, Peach & Passion bottle"
                sizes="(min-width: 1024px) 24vw, 60vw"
                className="h-full w-auto drop-shadow-[0_2rem_2rem_rgba(1,33,105,0.25)]"
              />
            </div>
          </div>
        </div>

        {/* Notes */}
        <ul className="mt-[2.5rem] grid gap-[1.1rem] lg:mt-0 lg:block">
          {anatomy.map((note) => {
            const left = note.side === "left";
            return (
              <li
                key={note.title}
                style={{ "--top": note.top }}
                className={`flex items-start gap-[0.9rem] lg:absolute lg:top-[var(--top)] lg:items-center lg:gap-0 ${
                  left ? "lg:left-0 lg:right-[calc(50%+5.5rem)]" : "lg:left-[calc(50%+5.5rem)] lg:right-0 lg:flex-row-reverse"
                }`}
              >
                <div data-note className={`lg:w-[17rem] lg:shrink-0 ${left ? "lg:text-right" : ""}`}>
                  <p className="font-display text-[1.35rem] font-bold leading-[1.1] tracking-[-0.02em] lg:text-[1.5rem]">
                    {note.title}
                  </p>
                  <p className="mt-[0.35rem] text-[0.95rem] leading-[1.45] text-navy/70">{note.copy}</p>
                </div>
                <span
                  data-rule
                  className={`mx-[1rem] hidden h-px flex-1 bg-navy/40 lg:block ${left ? "origin-right" : "origin-left"}`}
                />
                <span data-dot className="order-first mt-[0.45rem] size-[0.7rem] shrink-0 rounded-full bg-ocean ring-[0.3rem] ring-ocean/20 lg:order-none lg:mt-0" />
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
