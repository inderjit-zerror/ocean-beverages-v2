"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import Bottle from "@/components/common/Bottle";
import { gsap, useGSAP } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/device";
import { scrollToTarget } from "@/lib/ready";
import { flavours } from "@/data/home";

const TOTAL = String(flavours.length).padStart(2, "0");

function Panel({ flavour }) {
  const dark = Boolean(flavour.dark);
  const [first, second] = flavour.title;

  return (
    <article
      data-panel
      data-header={dark ? "dark" : "light"}
      id={`flavour-${flavour.id}`}
      className="relative flex min-h-[100svh] w-full shrink-0 flex-col overflow-hidden px-[1rem] pb-[6rem] pt-[6rem] lg:h-full lg:min-h-0 lg:w-screen lg:px-0 lg:py-0"
      style={{ backgroundColor: flavour.bg, color: flavour.ink }}
    >
      {/* Oversized index in the background */}
      <span
        aria-hidden="true"
        className="display pointer-events-none absolute -right-[2vw] top-[4rem] text-[52vw] leading-none opacity-[0.07] lg:-bottom-[6rem] lg:right-[1vw] lg:top-auto lg:text-[38rem]"
      >
        {flavour.index}
      </span>

      {/* Range + counter */}
      <div className="relative flex items-center gap-[0.9rem] lg:absolute lg:left-[4vw] lg:top-[17svh]">
        <span
          className="rounded-full px-[0.9rem] py-[0.4rem] text-[0.78rem] font-semibold uppercase tracking-[0.14em]"
          style={{ backgroundColor: flavour.accent, color: dark ? "#012169" : "#ffffff" }}
        >
          {flavour.range}
        </span>
        <span className="eyebrow opacity-60">
          {flavour.index} / {TOTAL}
        </span>
      </div>

      {/* Title */}
      <h3
        data-title
        className="display relative mt-[1.4rem] text-[19vw] lg:absolute lg:left-[4vw] lg:top-[24svh] lg:mt-0 lg:text-[16.5rem] lg:leading-[0.84]"
      >
        <span className="block">{first}</span>
        <span className="block" style={{ color: flavour.accent }}>
          {second}
        </span>
      </h3>

      {/* Bottle + fruit */}
      <div className="relative mx-auto mt-[2rem] h-[46svh] lg:absolute lg:bottom-[9svh] lg:right-[17vw] lg:mt-0 lg:h-[74svh]">
        <div data-bottles className="flex h-full items-end justify-center gap-[1.5rem] will-change-transform">
          {flavour.bottles.map((bottle, i) => (
            <Bottle
              key={bottle.src}
              bottle={bottle}
              alt={`O’cean ${flavour.name} bottle`}
              sizes="(min-width: 1024px) 26vw, 50vw"
              className={`w-auto drop-shadow-[0_1.6rem_1.8rem_rgba(0,13,51,0.28)] ${
                flavour.bottles.length > 1 ? (i === 0 ? "h-[78%] rotate-[-6deg]" : "h-[72%] rotate-[6deg]") : "h-full"
              }`}
            />
          ))}
        </div>
        {flavour.fruits.map((item, i) => (
          <div
            key={item.src}
            data-fruit
            className={`absolute w-[38%] lg:w-[46%] ${i === 0 ? "-left-[34%] bottom-[6%]" : "-right-[30%] top-[10%]"}`}
          >
            <Image src={item.src} width={item.w} height={item.h} alt="" sizes="(min-width: 1024px) 14vw, 24vw" className="h-auto w-full" />
          </div>
        ))}
      </div>

      {/* Copy */}
      <div className="relative mt-[2rem] lg:absolute lg:bottom-[14svh] lg:left-[4vw] lg:mt-0 lg:w-[27rem]">
        <p className="text-[1.1rem] font-medium leading-[1.5] lg:text-[1.25rem]">{flavour.line}</p>
      </div>

      {/* Facts */}
      <ul className="relative mt-[1.5rem] flex flex-wrap gap-[0.5rem] lg:absolute lg:right-[4vw] lg:top-[24svh] lg:mt-0 lg:w-[12rem] lg:flex-col lg:items-end">
        {flavour.facts.map((fact) => (
          <li
            key={fact}
            className="rounded-full border px-[0.95rem] py-[0.5rem] text-[0.82rem] font-semibold lg:text-right"
            style={{ borderColor: dark ? "rgba(255,255,255,0.35)" : "rgba(1,33,105,0.25)" }}
          >
            {fact}
          </li>
        ))}
      </ul>
    </article>
  );
}

/*
  The signature section. On desktop the page pins and the six flavour worlds
  slide past sideways; on phones and tablets they stack as normal full-height
  panels, which is far cheaper for small devices than a pinned horizontal scroll.
*/
export default function FlavourJourney() {
  const root = useRef(null);
  const trigger = useRef(null);
  const [active, setActive] = useState(0);

  useGSAP(
    () => {
      // The sideways slide is driven directly by the user's scroll, so it stays on for
      // reduced-motion users (otherwise the panels would be unreachable); the extra
      // parallax layers are what gets switched off.
      const reduced = prefersReducedMotion();
      const mm = gsap.matchMedia();

      mm.add("(min-width: 1024px)", () => {
        const pin = root.current.querySelector("[data-pin]");
        const track = root.current.querySelector("[data-track]");
        const bar = root.current.querySelector("[data-progress]");
        const panels = gsap.utils.toArray("[data-panel]", track);
        const distance = () => track.scrollWidth - window.innerWidth;
        let current = 0;

        const slide = gsap.to(track, {
          x: () => -distance(),
          ease: "none",
          scrollTrigger: {
            trigger: pin,
            pin: true,
            scrub: 0.6,
            start: "top top",
            end: () => `+=${distance() * 0.85}`,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              gsap.set(bar, { scaleX: self.progress });
              const index = Math.round(self.progress * (panels.length - 1));
              if (index !== current) {
                current = index;
                setActive(index);
              }
            },
          },
        });
        trigger.current = slide.scrollTrigger;

        // Inside each panel, layers travel at different speeds as it crosses the screen.
        (reduced ? [] : panels).forEach((panel) => {
          const within = { trigger: panel, containerAnimation: slide, start: "left right", end: "right left", scrub: true };

          gsap.fromTo(
            panel.querySelector("[data-bottles]"),
            { xPercent: 34, rotate: 9 },
            { xPercent: -34, rotate: -9, ease: "none", scrollTrigger: within }
          );
          gsap.fromTo(
            panel.querySelector("[data-title]"),
            { xPercent: 9 },
            { xPercent: -9, ease: "none", scrollTrigger: { ...within } }
          );
          panel.querySelectorAll("[data-fruit]").forEach((el, i) => {
            gsap.fromTo(
              el,
              { xPercent: 120, rotate: 35 + i * 20 },
              { xPercent: -120, rotate: -35 - i * 20, ease: "none", scrollTrigger: { ...within } }
            );
          });
        });

        return () => {
          trigger.current = null;
        };
      });

      // Stacked layout: a light lift as each panel arrives.
      mm.add("(max-width: 1023.98px)", () => {
        if (reduced) return;
        gsap.utils.toArray("[data-panel]").forEach((panel) => {
          gsap.from(panel.querySelector("[data-bottles]"), {
            yPercent: 14,
            rotate: -6,
            ease: "none",
            scrollTrigger: { trigger: panel, start: "top 85%", end: "top 15%", scrub: 0.6 },
          });
        });
      });

      return () => mm.revert();
    },
    { scope: root }
  );

  const goTo = (index) => {
    const st = trigger.current;
    if (st) {
      const ratio = index / (flavours.length - 1);
      scrollToTarget(st.start + (st.end - st.start) * ratio, { duration: 1.2 });
    } else {
      scrollToTarget(`#flavour-${flavours[index].id}`);
    }
  };

  return (
    <section ref={root} id="flavours" className="relative">
      <div data-pin className="relative lg:h-[100svh] lg:overflow-hidden">
        <div data-track className="flex flex-col will-change-transform lg:h-full lg:w-max lg:flex-row">
          {flavours.map((flavour) => (
            <Panel key={flavour.id} flavour={flavour} />
          ))}
        </div>

        {/* Flavour tabs + progress: desktop only */}
        <div className="pointer-events-none absolute inset-x-0 top-[1.35rem] z-10 hidden justify-center lg:flex">
          <div
            role="tablist"
            aria-label="Flavours"
            className="pointer-events-auto flex gap-[0.25rem] rounded-full bg-white/85 p-[0.3rem] shadow-[0_0.4rem_1.4rem_rgba(1,33,105,0.12)]"
          >
            {flavours.map((flavour, i) => {
              const on = i === active;
              return (
                <button
                  key={flavour.id}
                  type="button"
                  role="tab"
                  aria-selected={on}
                  onClick={() => goTo(i)}
                  className={`flex items-center gap-[0.5rem] rounded-full px-[0.95rem] py-[0.55rem] text-[0.8rem] font-semibold transition-colors duration-300 ${
                    on ? "bg-navy text-white" : "text-navy hover:bg-navy/10"
                  }`}
                >
                  <span className="size-[0.55rem] rounded-full" style={{ backgroundColor: flavour.tab }} />
                  {flavour.name}
                </button>
              );
            })}
          </div>
        </div>

        <div className="absolute inset-x-0 bottom-0 z-10 hidden h-[0.3rem] bg-navy/10 lg:block">
          <div data-progress className="h-full origin-left scale-x-0 bg-ocean" />
        </div>
      </div>
    </section>
  );
}
