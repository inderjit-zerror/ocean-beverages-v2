"use client";

import Image from "next/image";
import { useRef } from "react";
import SnapRow from "@/components/common/SnapRow";
import { gsap, useGSAP } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/device";
import { insideCards } from "@/data/home";

const STATEMENT = ["Not a juice.", "Not just water.", "The smarter sip", "in between."];

// A one-breath positioning statement, then the facts as a swipeable row of cards.
export default function Inside() {
  const root = useRef(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;

      gsap.fromTo(
        "[data-say]",
        { opacity: 0.13 },
        {
          opacity: 1,
          ease: "none",
          stagger: 0.5,
          scrollTrigger: { trigger: "[data-statement]", start: "top 75%", end: "bottom 55%", scrub: 0.6 },
        }
      );

      gsap.from("[data-card]", {
        y: 90,
        autoAlpha: 0,
        rotate: 4,
        duration: 1.1,
        stagger: 0.09,
        ease: "expo.out",
        scrollTrigger: { trigger: "[data-cards]", start: "top 80%" },
      });
    },
    { scope: root }
  );

  return (
    <section ref={root} id="inside" data-header="light" className="relative bg-white pb-[5rem] pt-[6rem] lg:pb-[9rem] lg:pt-[11rem]">
      <h2
        data-statement
        className="display px-[1rem] text-center text-[13.5vw] text-navy lg:px-[2.5rem] lg:text-[10.5rem]"
      >
        {STATEMENT.map((line, i) => (
          <span key={line} data-say className={`block ${i >= 2 ? "text-ocean" : ""}`}>
            {line}
          </span>
        ))}
      </h2>

      <div data-cards className="mt-[5rem] lg:mt-[9rem]">
        <SnapRow
          label="What’s inside an O’cean"
          heading={
            <>
              <p className="eyebrow text-ocean">What’s inside</p>
              <h3 className="display mt-[0.9rem] text-[11vw] text-navy lg:text-[5.6rem]">The label, decoded</h3>
            </>
          }
        >
          {insideCards.map((card) => (
            <article
              key={card.label}
              data-card
              data-tilt
              className="relative flex h-[27rem] w-[78vw] shrink-0 snap-start flex-col justify-between overflow-hidden rounded-[1.6rem] p-[1.5rem] lg:h-[31rem] lg:w-[24rem] lg:rounded-[2rem] lg:p-[2rem]"
              style={{ backgroundColor: card.bg, color: card.ink }}
            >
              <div>
                <p className="eyebrow opacity-70">{card.label}</p>
                <p
                  className={`display mt-[1.2rem] ${card.figure.length > 4 ? "text-[4.6rem] lg:text-[5rem]" : "text-[8rem] lg:text-[9.5rem]"}`}
                  style={{ color: card.accent }}
                >
                  {card.figure}
                </p>
              </div>

              <span data-glare className="absolute inset-0 z-20" />

              <p className="relative z-10 max-w-[15rem] text-[1.05rem] font-medium leading-[1.45]">{card.copy}</p>

              <Image
                src={card.art.src}
                width={card.art.w}
                height={card.art.h}
                alt=""
                sizes="(min-width: 1024px) 12vw, 34vw"
                className="pointer-events-none absolute -bottom-[1.5rem] -right-[1.5rem] h-auto w-[44%] rotate-[-12deg]"
              />
            </article>
          ))}
        </SnapRow>
      </div>
    </section>
  );
}
