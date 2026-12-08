"use client";

import Image from "next/image";
import { useRef } from "react";
import { ArrowUpRight } from "@/components/common/Icons";
import { gsap, useGSAP } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/device";
import { flavours, ORDER_ANCHOR } from "@/data/home";
import { cutouts, shelfIntro } from "@/data/story";

// The line-up: six cards riding a slow swell on desktop, a swipeable row on phones.
export default function Shelf() {
  const root = useRef(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;

      gsap.from("[data-rise] > span", {
        yPercent: 110,
        duration: 1.2,
        stagger: 0.1,
        ease: "expo.out",
        scrollTrigger: { trigger: "[data-head]", start: "top 80%" },
      });

      gsap.from("[data-card-inner]", {
        yPercent: 35,
        autoAlpha: 0,
        duration: 1.1,
        stagger: 0.07,
        ease: "expo.out",
        scrollTrigger: { trigger: "[data-row]", start: "top 85%" },
      });

      // Desktop only: the row rocks like a tide as it passes through the screen.
      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px)", () => {
        const swell = (phase) => (i) => `${Math.sin(i * 1.05 + phase) * 2.6 + 2.6}rem`;
        gsap.fromTo(
          "[data-card]",
          { y: swell(0) },
          {
            y: swell(Math.PI),
            ease: "sine.inOut",
            scrollTrigger: { trigger: "[data-row]", start: "top bottom", end: "bottom top", scrub: 0.6 },
          }
        );
      });
      return () => mm.revert();
    },
    { scope: root }
  );

  return (
    <section ref={root} id="shelf" data-header="light" className="relative overflow-clip bg-white pb-[5rem] pt-[6rem] text-navy lg:pb-[13rem] lg:pt-[11rem]">
      <div data-head className="grid gap-[1.6rem] px-[1rem] lg:grid-cols-12 lg:items-end lg:px-[2.5rem]">
        <div className="lg:col-span-8">
          <p className="eyebrow text-ocean">{shelfIntro.eyebrow}</p>
          <h2 className="display mt-[1rem] text-[14vw] lg:text-[9.6rem]">
            <span data-rise className="line-mask">
              <span>{shelfIntro.title[0]}</span>
            </span>
            <span data-rise className="line-mask">
              <span className="text-ocean">{shelfIntro.title[1]}</span>
            </span>
          </h2>
        </div>
        <p className="max-w-[24rem] text-[1.05rem] leading-[1.55] text-navy/70 lg:col-span-4 lg:justify-self-end lg:pb-[0.8rem]">{shelfIntro.copy}</p>
      </div>

      <ul
        data-row
        className="scroller_none mt-[3rem] flex snap-x snap-mandatory gap-[0.8rem] overflow-x-auto px-[1rem] pb-[1rem] lg:mt-[4rem] lg:grid lg:snap-none lg:grid-cols-6 lg:gap-[1rem] lg:overflow-visible lg:px-[2.5rem]"
      >
        {flavours.map((flavour) => {
          const bottle = cutouts[flavour.id];
          return (
            <li key={flavour.id} data-card className="w-[64vw] shrink-0 snap-center lg:w-auto">
              <a
                data-card-inner
                data-tilt
                data-cursor="Order"
                href={ORDER_ANCHOR}
                className="group relative flex aspect-[3/5] flex-col justify-between overflow-hidden rounded-[1.6rem] p-[1.1rem] lg:p-[1.2rem]"
                style={{ backgroundColor: flavour.bg, color: flavour.ink }}
              >
                <span className="flex items-center justify-between">
                  <span className="eyebrow opacity-70">{flavour.index}</span>
                  <span className="grid size-[2.2rem] place-items-center rounded-full bg-white text-navy transition-transform duration-500 ease-expo group-hover:rotate-45">
                    <ArrowUpRight className="size-[0.95rem]" />
                  </span>
                </span>

                <Image
                  src={bottle.src}
                  width={bottle.w}
                  height={bottle.h}
                  alt={`O’cean ${flavour.name}`}
                  sizes="(min-width: 1024px) 12vw, 36vw"
                  className="absolute left-1/2 top-[14%] h-[60%] w-auto -translate-x-1/2 drop-shadow-[0_1.4rem_1.4rem_rgba(1,33,105,0.22)] transition-transform duration-700 ease-expo group-hover:-translate-y-[4%] group-hover:rotate-[-7deg] group-hover:scale-[1.06]"
                />

                <span>
                  <span className="eyebrow block opacity-60">{flavour.range}</span>
                  <span className="display mt-[0.4rem] block text-[7.4vw] lg:text-[1.9rem]">{flavour.name}</span>
                </span>
                <span data-glare className="absolute inset-0" />
              </a>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
