"use client";

import Image from "next/image";
import { useRef } from "react";
import Bottle from "@/components/common/Bottle";
import { gsap, useGSAP } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/device";
import { flavours, ranges } from "@/data/home";

const plus = flavours.find((flavour) => flavour.id === "ocean-plus");

function RangeText({ range, className = "" }) {
  return (
    <div data-reveal className={className}>
      <p className="eyebrow text-ocean">{range.tag}</p>
      <h3 className="display mt-[0.9rem] text-[14vw] text-navy lg:text-[6.4rem]">{range.name}</h3>
      <p className="mt-[1.2rem] max-w-[26rem] text-[1.05rem] leading-[1.55] text-navy/75 lg:text-[1.15rem]">{range.copy}</p>
    </div>
  );
}

// Editorial, off-grid layout: cards sit at different depths and drift at different speeds.
export default function Ranges() {
  const root = useRef(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;

      gsap.utils.toArray("[data-reveal]").forEach((el) => {
        gsap.from(el, {
          y: 50,
          autoAlpha: 0,
          duration: 1.1,
          ease: "expo.out",
          scrollTrigger: { trigger: el, start: "top 85%" },
        });
      });

      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px)", () => {
        // Whole cards drift…
        gsap.utils.toArray("[data-speed]").forEach((el) => {
          const speed = Number(el.dataset.speed);
          gsap.fromTo(
            el,
            { yPercent: speed },
            {
              yPercent: -speed,
              ease: "none",
              scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true },
            }
          );
        });
        // …and the photo inside each card drifts the other way.
        gsap.utils.toArray("[data-inner]").forEach((el) => {
          gsap.fromTo(
            el,
            { yPercent: -7 },
            {
              yPercent: 7,
              ease: "none",
              scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: true },
            }
          );
        });
      });
      return () => mm.revert();
    },
    { scope: root }
  );

  return (
    <section
      ref={root}
      id="ranges"
      data-header="light"
      className="relative overflow-clip bg-white px-[1rem] pb-[5rem] pt-[6rem] lg:px-[2.5rem] lg:pb-[9rem] lg:pt-[11rem]"
    >
      {/* Intro */}
      <div className="grid gap-[1.5rem] lg:grid-cols-12">
        <p data-reveal className="eyebrow text-ocean lg:col-span-2 lg:pt-[0.6rem]">
          Three ranges, one mission
        </p>
        <p
          data-reveal
          className="font-display text-[1.9rem] font-bold leading-[1.08] tracking-[-0.03em] text-navy lg:col-span-7 lg:text-[3.2rem]"
        >
          Fruit first. Lighter by design. Vitamins and electrolytes where the sugar used to be. Pick the range that fits
          your day.
        </p>
      </div>

      {/* Row 1: Fruit Drink */}
      <div className="mt-[4rem] grid items-end gap-[2rem] lg:mt-[7rem] lg:grid-cols-12">
        <figure data-speed="5" className="relative aspect-[4/5] overflow-hidden rounded-[1.6rem] lg:col-span-5 lg:rounded-[2rem]">
          <div data-inner className="absolute inset-[-8%]">
            <Image
              src="/images/cinematic/friends.jpg"
              alt="Two friends laughing on a rooftop at golden hour"
              fill
              sizes="(min-width: 1024px) 42vw, 100vw"
              className="object-cover"
            />
          </div>
        </figure>

        <div className="lg:col-span-6 lg:col-start-7 lg:pb-[3rem]">
          <RangeText range={ranges[0]} />
          <div
            data-speed="-9"
            className="relative mt-[2.5rem] hidden h-[19rem] w-[15rem] items-end justify-center rounded-[2rem] lg:ml-auto lg:flex"
            style={{ backgroundColor: flavours[1].bg }}
          >
            <Bottle
              bottle={flavours[1].bottles[0]}
              alt="O’cean Fruit Drink, Mango & Passion"
              sizes="15vw"
              className="absolute bottom-[1.2rem] h-[115%] w-auto rotate-[8deg] drop-shadow-[0_1rem_1.2rem_rgba(1,33,105,0.25)]"
            />
          </div>
        </div>
      </div>

      {/* Row 2: Zero Edition */}
      <div className="mt-[5rem] grid items-center gap-[2rem] lg:mt-[9rem] lg:grid-cols-12">
        <RangeText range={ranges[1]} className="order-2 lg:order-1 lg:col-span-4" />

        <div
          data-speed="7"
          className="relative order-1 flex aspect-[4/3] items-center justify-center overflow-hidden rounded-[1.6rem] bg-[radial-gradient(circle_at_50%_40%,#0b56f0_0%,#012169_70%)] lg:order-2 lg:col-span-7 lg:col-start-6 lg:rounded-[2rem]"
        >
          {/* Ice stage; the product stays a live layer so it can drift on scroll */}
          <Image src="/images/cinematic/zero-stage.jpg" alt="" fill sizes="(min-width: 1024px) 58vw, 100vw" className="object-cover" />
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,13,51,0)_45%,rgba(0,13,51,0.7)_100%)]" />
          <div data-inner className="relative mb-[10%] h-[78%]">
            <Image
              src="/images/products/fruit-water/peach-passion-zero.png"
              width={318}
              height={328}
              alt="O’cean Zero Edition, Peach & Passion"
              sizes="(min-width: 1024px) 40vw, 80vw"
              className="h-full w-auto"
            />
          </div>
          <p className="absolute bottom-[1.2rem] left-[1.4rem] font-display text-[1.2rem] font-bold tracking-[-0.02em] text-white lg:bottom-[1.8rem] lg:left-[2rem] lg:text-[1.5rem]">
            No added sugar.
            <br />
            <span className="text-gold">8 kcal per 100ml.</span>
          </p>
        </div>
      </div>

      {/* Row 3: O'cean Plus */}
      <div className="mt-[5rem] grid items-start gap-[2rem] lg:mt-[9rem] lg:grid-cols-12">
        <figure
          data-speed="-5"
          className="relative aspect-[5/4] overflow-hidden rounded-[1.6rem] lg:col-span-6 lg:mt-[6rem] lg:rounded-[2rem]"
        >
          <div data-inner className="absolute inset-[-8%]">
            <Image
              src="/images/cinematic/runner.jpg"
              alt="A runner pausing on a seaside promenade at sunrise"
              fill
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover"
            />
          </div>
        </figure>

        <div className="lg:col-span-5 lg:col-start-8">
          <div
            data-speed="8"
            className="relative flex h-[22rem] items-end justify-center gap-[1.5rem] overflow-hidden rounded-[1.6rem] lg:h-[26rem] lg:rounded-[2rem]"
            style={{ backgroundColor: plus.bg }}
          >
            {plus.bottles.map((bottle, i) => (
              <Bottle
                key={bottle.src}
                bottle={bottle}
                alt={i === 0 ? "O’cean Plus, Lemon & Cactus" : "O’cean Plus, Strawberry & Rhubarb"}
                sizes="(min-width: 1024px) 14vw, 36vw"
                className={`h-[78%] w-auto translate-y-[6%] drop-shadow-[0_1rem_1.2rem_rgba(60,70,10,0.25)] ${
                  i === 0 ? "rotate-[-6deg]" : "rotate-[6deg]"
                }`}
              />
            ))}
          </div>
          <RangeText range={ranges[2]} className="mt-[2rem] lg:mt-[3rem]" />
        </div>
      </div>
    </section>
  );
}
