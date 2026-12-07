"use client";

import Image from "next/image";
import { useRef } from "react";
import LiquidCanvas from "@/components/common/LiquidCanvas";
import Marquee from "@/components/common/Marquee";
import Button from "@/components/common/Button";
import { gsap, useGSAP } from "@/lib/gsap";
import { onSiteReady } from "@/lib/ready";
import { isCoarsePointer, prefersReducedMotion } from "@/lib/device";
import { flavours, fruit, ORDER_ANCHOR } from "@/data/home";

const LETTERS = ["O", "’", "C", "E", "A", "N"];
const heroBottle = flavours[0].bottles[0];

const stats = [
  { figure: "E+", label: "Electrolytes" },
  { figure: "6g", label: "Sugar per 100ml" },
  { figure: "B3·B5·B7", label: "Added vitamins" },
];

export default function Hero() {
  const root = useRef(null);

  useGSAP(
    () => {
      const reduced = prefersReducedMotion();

      // --- Intro, held until the preloader lifts -------------------------
      const intro = gsap.timeline({ paused: true, defaults: { ease: "expo.out" } });

      if (reduced) {
        intro.from("[data-hero-fade]", { autoAlpha: 0, duration: 0.4 });
      } else {
        intro
          .from("[data-letter]", { yPercent: 115, duration: 1.3, stagger: 0.07 }, 0)
          .from("[data-bottle-intro]", { yPercent: 70, rotate: -14, duration: 1.6 }, 0.15)
          .from("[data-splash]", { scale: 0.5, autoAlpha: 0, duration: 1.4, transformOrigin: "50% 100%" }, 0.5)
          .from("[data-fruit]", { scale: 0, rotate: -40, duration: 1.2, stagger: 0.08, ease: "back.out(1.6)" }, 0.6)
          .from("[data-badge]", { scale: 0, rotate: -90, duration: 1.2, ease: "back.out(1.4)" }, 0.8)
          .from("[data-line] > span", { yPercent: 110, duration: 1.1, stagger: 0.08 }, 0.55)
          .from("[data-hero-fade]", { autoAlpha: 0, y: 24, duration: 1, stagger: 0.1 }, 0.9);
      }

      const off = onSiteReady(() => intro.play());

      if (reduced) return off;

      // Splashing the water (LiquidCanvas) makes the bottle and fruit bob.
      const section = root.current;
      const onSplash = (event) => {
        if (event.target instanceof Element && event.target.closest("a, button")) return;
        gsap.fromTo(
          "[data-fruit], [data-bottle-intro]",
          { y: 0 },
          { y: (i) => -12 - (i % 3) * 7, duration: 0.32, ease: "power2.out", yoyo: true, repeat: 1, stagger: 0.04, overwrite: "auto" }
        );
      };
      section.addEventListener("pointerdown", onSplash, { passive: true });
      const offAll = () => {
        off();
        section.removeEventListener("pointerdown", onSplash);
      };

      // --- Scroll: the scene drifts apart as you leave -------------------
      gsap
        .timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true },
        })
        .to("[data-bottle-scroll]", { yPercent: 16, rotate: 7 }, 0)
        .to("[data-word]", { yPercent: -22 }, 0)
        .to("[data-copy]", { yPercent: -60, autoAlpha: 0 }, 0)
        .to("[data-fruit-scroll]", { yPercent: (i) => -60 - i * 35 }, 0);

      // --- Pointer parallax, desktop only --------------------------------
      if (isCoarsePointer()) return offAll;

      const layers = gsap.utils.toArray("[data-depth]").map((el) => ({
        depth: Number(el.dataset.depth),
        x: gsap.quickTo(el, "x", { duration: 0.9, ease: "power3.out" }),
        y: gsap.quickTo(el, "y", { duration: 0.9, ease: "power3.out" }),
      }));

      const onMove = (event) => {
        const nx = event.clientX / window.innerWidth - 0.5;
        const ny = event.clientY / window.innerHeight - 0.5;
        for (const layer of layers) {
          layer.x(nx * layer.depth);
          layer.y(ny * layer.depth);
        }
      };

      section.addEventListener("pointermove", onMove, { passive: true });
      return () => {
        offAll();
        section.removeEventListener("pointermove", onMove);
      };
    },
    { scope: root }
  );

  return (
    <>
      <section
        ref={root}
        id="top"
        data-header="dark"
        data-cursor="Click to splash"
        className="relative h-[100svh] min-h-[40rem] overflow-hidden bg-[radial-gradient(120%_90%_at_50%_100%,#0b56f0_0%,#0241ce_40%,#012169_100%)] text-white"
      >
        <LiquidCanvas splash className="absolute inset-0 h-full w-full" />

        {/* Wordmark */}
        <div
          data-word
          aria-hidden="true"
          className="display absolute inset-x-0 top-[30svh] flex justify-center text-[31vw] leading-[0.8] lg:top-[10svh] lg:text-[29rem]"
        >
          {LETTERS.map((letter, i) => (
            <span key={i} className="overflow-hidden pb-[0.06em]">
              <span data-letter className="block will-change-transform">
                {letter}
              </span>
            </span>
          ))}
        </div>

        {/* Floating fruit */}
        <div className="pointer-events-none absolute inset-0">
          <div data-fruit-scroll className="absolute left-[4%] top-[52%] w-[24vw] lg:left-[20%] lg:top-[30%] lg:w-[13rem]">
            <div data-depth="-46">
              <Image data-fruit src={fruit.guava.src} width={fruit.guava.w} height={fruit.guava.h} alt="" sizes="(min-width: 1024px) 13vw, 24vw" className="h-auto w-full rotate-[-14deg]" />
            </div>
          </div>
          <div data-fruit-scroll className="absolute right-[3%] top-[58%] w-[22vw] lg:right-[19%] lg:top-[52%] lg:w-[12rem]">
            <div data-depth="60">
              <Image data-fruit src={fruit.mango.src} width={fruit.mango.w} height={fruit.mango.h} alt="" sizes="(min-width: 1024px) 12vw, 22vw" className="h-auto w-full rotate-[12deg]" />
            </div>
          </div>
          <div data-fruit-scroll className="absolute right-[26%] top-[16%] hidden w-[8rem] lg:block">
            <div data-depth="-30">
              <Image data-fruit src={fruit.lime.src} width={fruit.lime.w} height={fruit.lime.h} alt="" sizes="8vw" className="h-auto w-full rotate-[20deg]" />
            </div>
          </div>
        </div>

        {/* Bottle */}
        <div
          data-bottle-scroll
          className="absolute bottom-[4svh] left-1/2 h-[52svh] -translate-x-1/2 lg:bottom-[-11svh] lg:h-[min(86svh,50rem)]"
          style={{ aspectRatio: `${heroBottle.w} / ${heroBottle.h}` }}
        >
          <div data-depth="22" className="relative h-full w-full">
            <Image
              data-splash
              src={fruit.splash.src}
              width={fruit.splash.w}
              height={fruit.splash.h}
              alt=""
              sizes="(min-width: 1024px) 60vw, 120vw"
              className="absolute bottom-[4%] left-1/2 h-auto w-[310%] max-w-none -translate-x-1/2 opacity-90"
            />
            <div data-bottle-intro className="relative h-full w-full will-change-transform">
              <Image
                src={heroBottle.src}
                width={heroBottle.w}
                height={heroBottle.h}
                alt="O’cean Fruit Drink, Peach & Passion"
                priority
                sizes="(min-width: 1024px) 40vw, 60vw"
                className="h-full w-full drop-shadow-[0_2rem_2.5rem_rgba(0,13,51,0.45)]"
              />
            </div>

            {/* Rotating seal */}
            <div data-badge className="absolute -right-[38%] top-[6%] size-[7.5rem] lg:-right-[52%] lg:top-[14%] lg:size-[9.5rem]">
              <svg viewBox="0 0 120 120" className="size-full animate-spin-slow" aria-hidden="true">
                <defs>
                  <path id="hero-seal" d="M60,60 m-46,0 a46,46 0 1,1 92,0 a46,46 0 1,1 -92,0" />
                </defs>
                <circle cx="60" cy="60" r="59" fill="#fec52e" />
                <text fill="#012169" fontSize="11.5" fontWeight="600" letterSpacing="2.6" style={{ fontFamily: "var(--font-body)" }}>
                  <textPath href="#hero-seal">B VITAMINS • ELECTROLYTES • FRUIT DRINK •</textPath>
                </text>
              </svg>
              <span className="display absolute inset-0 grid place-items-center text-[2rem] text-navy lg:text-[2.6rem]">E+</span>
            </div>
          </div>
        </div>

        {/* Copy */}
        <div data-copy className="absolute inset-x-0 top-[11svh] px-[1rem] lg:inset-x-auto lg:bottom-[2.6rem] lg:left-[2.5rem] lg:top-auto lg:px-0">
          <p data-hero-fade className="eyebrow mb-[0.9rem] flex items-center gap-[0.6rem] text-gold">
            <span className="inline-block size-[0.5rem] rounded-full bg-gold" />
            Chilled. Smart. Hydrated.
          </p>
          <h1 className="display text-[min(9.4vw,3.6rem)] lg:text-[4.3rem]">
            <span data-line className="line-mask">
              <span>Smarter hydration</span>
            </span>
            <span data-line className="line-mask">
              <span>that keeps your</span>
            </span>
            <span data-line className="line-mask">
              <span>day moving.</span>
            </span>
          </h1>
        </div>

        <div data-copy className="absolute bottom-[2.6rem] right-[2.5rem] hidden w-[23rem] lg:block">
          <p data-hero-fade className="text-[1.05rem] leading-[1.5] text-white/85">
            Fruit drinks with vitamins and electrolytes, and wellness water with a plus. Whatever your movement, O’cean
            moves with you.
          </p>
          <ul data-hero-fade className="mt-[1.4rem] flex gap-[1.6rem] border-t border-white/25 pt-[1.1rem]">
            {stats.map((stat) => (
              <li key={stat.label}>
                <p className="display text-[1.7rem] text-gold">{stat.figure}</p>
                <p className="mt-[0.35rem] text-[0.78rem] uppercase tracking-[0.12em] text-white/70">{stat.label}</p>
              </li>
            ))}
          </ul>
          <div data-hero-fade className="mt-[1.4rem]">
            <Button href={ORDER_ANCHOR} variant="gold">
              Find it near you
            </Button>
          </div>
        </div>
      </section>

      <Marquee text="Chilled. Smart. Hydrated." className="bg-gold py-[0.85rem] text-navy" />
    </>
  );
}
