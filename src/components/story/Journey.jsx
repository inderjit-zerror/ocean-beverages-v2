"use client";

import Image from "next/image";
import { Fragment, useRef, useState } from "react";
import Bottle3D from "@/components/story/Bottle3D";
import { ArrowRight } from "@/components/common/Icons";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { scrollToTarget } from "@/lib/ready";
import { isLowEndDevice, prefersReducedMotion } from "@/lib/device";
import { chapters, cutouts, flavourById } from "@/data/story";

/*
  The story itself: six chapters laid out side by side. The section is tall, its
  inner frame sticks to the screen (plain CSS sticky, so pinning costs nothing),
  and vertical scrolling slides the track sideways.

  A 3D bottle floats along a tide line at the bottom the whole way, turning as it
  travels and changing flavour as each chapter arrives.
*/

function TitleCard({ chapter, index }) {
  const flavour = flavourById(chapter.id);
  const number = String(index + 1).padStart(2, "0");

  return (
    <article
      data-card
      data-header="dark"
      className="relative h-full w-screen shrink-0 overflow-hidden text-white"
      style={{ background: `radial-gradient(120% 95% at 72% 38%, ${flavour.studio[0]} 0%, ${flavour.studio[1]} 72%)` }}
    >
      {/* Outlined chapter number */}
      <span
        aria-hidden="true"
        className="display pointer-events-none absolute -bottom-[2svh] right-[-2vw] text-[58vw] leading-[0.75] text-transparent opacity-30 lg:right-[1vw] lg:text-[36rem]"
        style={{ WebkitTextStroke: "2px #ffffff" }}
      >
        {number}
      </span>

      {/* Arched window onto the flavour's world */}
      <div className="absolute inset-x-[1rem] top-[5.2rem] h-[44svh] overflow-hidden rounded-b-[1.4rem] rounded-t-[14rem] lg:inset-x-auto lg:right-[9vw] lg:top-[9svh] lg:h-[70svh] lg:w-[27rem] lg:rounded-t-[20rem]">
        <div data-window className="absolute inset-y-0 -inset-x-[9%]">
          <Image src={flavour.shot} alt={`O’cean ${flavour.name}`} fill sizes="(min-width: 1024px) 34vw, 100vw" className="object-cover" />
        </div>
      </div>

      <div className="absolute bottom-[11.5rem] left-[1rem] right-[1rem] lg:bottom-auto lg:left-[6vw] lg:right-auto lg:top-1/2 lg:-translate-y-[58%]">
        <p className="flex items-center gap-[0.9rem] text-[0.8rem] font-semibold uppercase tracking-[0.5em] text-white/80 lg:text-[0.9rem]">
          Chapter {number}
          <span className="h-px w-[3rem] bg-white/50" />
          <span className="tracking-[0.22em]">{chapter.short}</span>
        </p>
        <h3 className="display mt-[1rem] text-[14.5vw] lg:mt-[1.4rem] lg:text-[9.6rem]">
          {chapter.title.map((line) => (
            <span key={line} data-rise className="line-mask">
              <span>{line}</span>
            </span>
          ))}
        </h3>
      </div>
    </article>
  );
}

function Block({ block, flavour, dark }) {
  const soft = dark ? "text-white/70" : "text-navy/70";

  switch (block.type) {
    case "lead":
      return <p className="w-[76vw] shrink-0 text-[1.4rem] font-medium leading-[1.35] lg:w-[25rem] lg:text-[1.7rem]">{block.text}</p>;

    case "shout":
      return <p className="display w-[88vw] shrink-0 text-[12.5vw] lg:w-[50rem] lg:text-[6.6rem]">{block.text}</p>;

    case "figure":
      return (
        <div className="w-[80vw] shrink-0 lg:w-[30rem]">
          <p className="display text-[44vw] normal-case leading-[0.78] lg:text-[21rem]" style={{ color: flavour.accent }}>
            {block.figure}
          </p>
          <p className="display mt-[1.2rem] text-[7.5vw] lg:text-[2.7rem]">{block.caption}</p>
          <p className={`mt-[0.8rem] max-w-[22rem] text-[1.05rem] leading-[1.5] ${soft}`}>{block.copy}</p>
        </div>
      );

    case "photo":
      return (
        <figure className="shrink-0">
          <div className="relative aspect-[4/5] h-[50svh] overflow-hidden rounded-[1.6rem] lg:h-[60svh]">
            <Image src={block.src} alt={block.caption} fill sizes="(min-width: 1024px) 36vw, 80vw" className="object-cover" />
          </div>
          <figcaption className={`mt-[0.9rem] max-w-[20rem] text-[0.95rem] leading-[1.4] ${soft}`}>{block.caption}</figcaption>
        </figure>
      );

    case "cards":
      return (
        <div className="shrink-0">
          <p className="eyebrow mb-[1.2rem]" style={{ color: flavour.accent }}>
            {block.title}
          </p>
          <ul className="flex gap-[0.8rem] lg:gap-[1rem]">
            {block.items.map((item) => (
              <li
                key={item.title}
                className="flex h-[44svh] w-[58vw] flex-col justify-between rounded-[1.5rem] p-[1.3rem] text-navy lg:h-[50svh] lg:w-[19rem] lg:p-[1.6rem]"
                style={{ backgroundColor: flavour.bg }}
              >
                <span className="eyebrow opacity-60">{item.tag}</span>
                <span>
                  <span className={`display block ${block.big ? "text-[34vw] lg:text-[11rem]" : "text-[9vw] lg:text-[3rem]"}`} style={block.big ? { color: flavour.accent } : undefined}>
                    {item.title}
                  </span>
                  <span className="mt-[0.7rem] block text-[1rem] leading-[1.45] opacity-75">{item.copy}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      );

    case "bottles":
      return (
        <div className="shrink-0">
          <p className="eyebrow mb-[1.2rem]" style={{ color: flavour.accent }}>
            {block.title}
          </p>
          <ul className="flex gap-[0.8rem] lg:gap-[1rem]">
            {block.items.map((item, i) => (
              <li
                key={item.id}
                className="relative flex h-[46svh] w-[56vw] flex-col items-center justify-end overflow-hidden rounded-[1.5rem] p-[1.3rem] text-navy lg:h-[54svh] lg:w-[20rem]"
                style={{ backgroundColor: i === 0 ? "#edf2d8" : "#fbe3ea" }}
              >
                <Image
                  src={cutouts[item.id].src}
                  width={cutouts[item.id].w}
                  height={cutouts[item.id].h}
                  alt={`O’cean Plus ${item.name}`}
                  sizes="(min-width: 1024px) 12vw, 30vw"
                  className="absolute left-1/2 top-[8%] h-[66%] w-auto -translate-x-1/2 drop-shadow-[0_1.2rem_1.4rem_rgba(1,33,105,0.2)]"
                />
                <span className="display text-[6.4vw] lg:text-[2rem]">{item.name}</span>
              </li>
            ))}
          </ul>
        </div>
      );

    case "end":
      return (
        <div className="w-[90vw] shrink-0 lg:w-[58rem]">
          <p className="eyebrow" style={{ color: flavour.accent }}>
            {block.lead}
          </p>
          <p className="display mt-[1rem] text-[17vw] text-ocean lg:text-[10.5rem]">{block.text}</p>
          <p className={`mt-[1.4rem] flex items-center gap-[0.7rem] text-[1rem] font-semibold uppercase tracking-[0.12em] ${soft}`}>
            Keep scrolling
            <ArrowRight className="size-[1.1rem] rotate-90" />
          </p>
        </div>
      );

    default:
      return null;
  }
}

export default function Journey() {
  const root = useRef(null);
  const track = useRef(null);
  const bottle = useRef(null);
  const starts = useRef([]);
  const [active, setActive] = useState(0);

  useGSAP(
    () => {
      const section = root.current;
      const rail = track.current;
      const html = document.documentElement;
      const reduced = prefersReducedMotion();
      const cards = gsap.utils.toArray("[data-card]");
      const floater = section.querySelector("[data-floater]");
      const fill = section.querySelector("[data-fill]");
      const setFloat = gsap.quickSetter(floater, "x", "px");
      const setFill = gsap.quickSetter(fill, "scaleX");

      let max = 0;
      let travel = 0;
      let current = -1;

      // The track's width sets how far there is to scroll: one pixel down, one pixel across.
      const measure = () => {
        max = Math.max(0, rail.scrollWidth - window.innerWidth);
        section.style.height = `${max + window.innerHeight}px`;
        starts.current = cards.map((card) => card.offsetLeft);
        travel = window.innerWidth - floater.offsetWidth;
      };

      const update = (progress) => {
        const state = bottle.current?.state;
        setFloat(travel * (0.03 + progress * 0.94));
        setFill(progress);
        if (state) {
          state.spin = progress * 16;
          bottle.current.invalidate();
        }

        // The chapter whose title card has reached the middle of the screen.
        const x = progress * max + window.innerWidth * 0.5;
        let index = 0;
        for (let i = 0; i < starts.current.length; i++) if (starts.current[i] <= x) index = i;
        if (index !== current) {
          current = index;
          setActive(index);
          bottle.current?.setLook(chapters[index].id);
        }
      };

      measure();
      ScrollTrigger.addEventListener("refreshInit", measure);

      const move = gsap.to(rail, {
        x: () => -max,
        ease: "none",
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "bottom bottom",
          scrub: true,
          invalidateOnRefresh: true,
          onUpdate: (self) => update(self.progress),
          onRefresh: (self) => update(self.progress),
          // While the story plays, the menu dock moves up out of the bottle's way.
          onToggle: (self) => {
            if (self.isActive) html.dataset.dock = "top";
            else delete html.dataset.dock;
            section.toggleAttribute("data-live", self.isActive);
          },
        },
      });

      const cleanup = () => {
        ScrollTrigger.removeEventListener("refreshInit", measure);
        delete html.dataset.dock;
      };
      if (reduced) return cleanup;

      const lowEnd = isLowEndDevice();

      cards.forEach((card, i) => {
        // Title lines rise as each card slides in (the first one on normal vertical scroll).
        gsap.from(card.querySelectorAll("[data-rise] > span"), {
          yPercent: 110,
          duration: 1.2,
          stagger: 0.09,
          ease: "expo.out",
          scrollTrigger:
            i === 0
              ? { trigger: section, start: "top 55%" }
              : { trigger: card, containerAnimation: move, start: "left 70%", toggleActions: "play none none reverse" },
        });

        if (lowEnd) return;
        gsap.fromTo(
          card.querySelector("[data-window]"),
          { xPercent: -7 },
          {
            xPercent: 7,
            ease: "none",
            scrollTrigger: { trigger: card, containerAnimation: move, start: "left right", end: "right left", scrub: true },
          }
        );
      });

      return cleanup;
    },
    { scope: root }
  );

  const jump = (index) => {
    const section = root.current;
    if (!section) return;
    const top = section.getBoundingClientRect().top + window.scrollY;
    scrollToTarget(top + (starts.current[index] || 0) + 2);
  };

  return (
    <section ref={root} id="chapters" className="group/journey relative bg-abyss" aria-label="The O’cean story in six chapters">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <div ref={track} className="flex h-full w-max will-change-transform">
          {chapters.map((chapter, index) => {
            const flavour = flavourById(chapter.id);
            return (
              <Fragment key={chapter.id}>
                <TitleCard chapter={chapter} index={index} />
                <div
                  data-header={chapter.dark ? "dark" : "light"}
                  className={`flex h-full shrink-0 items-center gap-[3.5rem] px-[1.5rem] pb-[10.5rem] pt-[5.5rem] lg:gap-[8rem] lg:px-[10rem] lg:pb-[12rem] lg:pt-[6rem] ${
                    chapter.dark ? "bg-abyss text-white" : "bg-white text-navy"
                  }`}
                >
                  {chapter.blocks.map((block, b) => (
                    <Block key={b} block={block} flavour={flavour} dark={chapter.dark} />
                  ))}
                </div>
              </Fragment>
            );
          })}
        </div>

        {/* Tide line, floating bottle and chapter rail */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10">
          <div data-floater className="absolute bottom-[2.9rem] left-0 h-[6.6rem] w-[15rem] will-change-transform lg:bottom-[3.1rem] lg:h-[9.5rem] lg:w-[22rem]">
            <Bottle3D ref={bottle} look={chapters[0].id} lying float fallback={cutouts[chapters[0].id]} className="h-full w-full" label="" />
          </div>

          <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[6.2rem] overflow-hidden lg:h-[7.2rem]">
            <svg
              viewBox="0 0 2400 120"
              preserveAspectRatio="none"
              className="absolute bottom-0 left-0 h-full w-[200%] animate-tide [animation-play-state:paused] group-data-[live]/journey:[animation-play-state:running]"
            >
              <path
                d="M0 28 Q 75 8 150 28 T 300 28 T 450 28 T 600 28 T 750 28 T 900 28 T 1050 28 T 1200 28 T 1350 28 T 1500 28 T 1650 28 T 1800 28 T 1950 28 T 2100 28 T 2250 28 T 2400 28 V120 H0 Z"
                fill="rgba(57,116,253,0.26)"
              />
              <path
                d="M0 28 Q 75 8 150 28 T 300 28 T 450 28 T 600 28 T 750 28 T 900 28 T 1050 28 T 1200 28 T 1350 28 T 1500 28 T 1650 28 T 1800 28 T 1950 28 T 2100 28 T 2250 28 T 2400 28"
                fill="none"
                stroke="#3974fd"
                strokeWidth="2.5"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
          </div>

          <nav aria-label="Chapters" className="pointer-events-auto relative mx-[0.6rem] mb-[0.6rem] overflow-hidden rounded-full bg-abyss/95 p-[0.3rem] text-white shadow-[0_0.5rem_1.6rem_rgba(0,13,51,0.35)] lg:mx-[1.4rem] lg:mb-[0.9rem]">
            <ol className="relative flex items-stretch gap-[0.25rem]">
              {chapters.map((chapter, index) => {
                const flavour = flavourById(chapter.id);
                const on = index === active;
                return (
                  <li key={chapter.id} className={`min-w-0 transition-[flex-grow] duration-500 ease-expo ${on ? "grow-[3] lg:grow" : "grow"} basis-0`}>
                    <button
                      type="button"
                      onClick={() => jump(index)}
                      aria-current={on ? "step" : undefined}
                      className="flex h-[2.3rem] w-full items-center justify-center gap-[0.5rem] rounded-full px-[0.6rem] text-[0.72rem] font-semibold uppercase tracking-[0.1em] transition-colors duration-500 lg:h-[2.4rem] lg:text-[0.78rem]"
                      style={on ? { backgroundColor: flavour.tab, color: "#012169" } : undefined}
                    >
                      <span className={on ? "opacity-70" : "opacity-50"}>CH {String(index + 1).padStart(2, "0")}</span>
                      <span className={`truncate ${on ? "" : "hidden opacity-80 lg:inline"}`}>{chapter.short}</span>
                    </button>
                  </li>
                );
              })}
            </ol>
            <span className="absolute inset-x-[1rem] bottom-[1px] h-[2px] overflow-hidden rounded-full bg-white/10">
              <span data-fill className="block h-full origin-left scale-x-0 bg-gold" />
            </span>
          </nav>
        </div>
      </div>
    </section>
  );
}
