"use client";

import Image from "next/image";
import { useRef } from "react";
import LiquidCanvas from "@/components/common/LiquidCanvas";
import Bottle3D from "@/components/story/Bottle3D";
import { gsap, useGSAP } from "@/lib/gsap";
import { onSiteReady } from "@/lib/ready";
import { isCoarsePointer, prefersReducedMotion } from "@/lib/device";
import { cutouts, giants } from "@/data/story";

const LETTERS = ["O", "’", "C", "E", "A", "N"];

// Opening shot: a sunlit studio pool, two out-of-focus bottles in the foreground,
// and one live 3D bottle you can spin, standing in front of the wordmark.
export default function StoryHero() {
  const root = useRef(null);
  const bottle = useRef(null);

  useGSAP(
    () => {
      const reduced = prefersReducedMotion();
      const redraw = () => bottle.current?.invalidate();
      const state = bottle.current.state;

      // --- Intro, held until the preloader lifts -------------------------
      const intro = gsap.timeline({ paused: true, defaults: { ease: "expo.out" } });

      if (reduced) {
        intro.from("[data-hero-fade]", { autoAlpha: 0, duration: 0.4 });
      } else {
        state.y = -1.25;
        state.spin = -4.2;
        state.tilt = 0.35;
        intro
          .from("[data-letter]", { yPercent: 115, duration: 1.3, stagger: 0.07 }, 0)
          .to(state, { y: 0, spin: 0, tilt: 0, duration: 2, ease: "expo.out", onUpdate: redraw }, 0.1)
          .from("[data-giant='left']", { xPercent: -70, rotate: -18, duration: 1.8 }, 0.15)
          .from("[data-giant='right']", { xPercent: 70, rotate: 18, duration: 1.8 }, 0.2)
          .from("[data-far]", { autoAlpha: 0, scale: 0.7, duration: 1.6, stagger: 0.1 }, 0.4)
          .from("[data-line] > span", { yPercent: 110, duration: 1.1, stagger: 0.08 }, 0.6)
          .from("[data-hero-fade]", { autoAlpha: 0, y: 24, duration: 1, stagger: 0.1 }, 0.9);
      }

      const off = onSiteReady(() => intro.play());
      if (reduced) return off;

      // --- Scroll: the scene opens up as you leave ------------------------
      const scroll = { spin: 0, y: 0 };
      gsap
        .timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true },
        })
        .to("[data-giant-scroll='left']", { xPercent: -45, yPercent: -12 }, 0)
        .to("[data-giant-scroll='right']", { xPercent: 45, yPercent: -20 }, 0)
        .to("[data-word]", { yPercent: -28 }, 0)
        .to("[data-copy]", { yPercent: -50, autoAlpha: 0 }, 0)
        .to(
          scroll,
          {
            spin: 2.6,
            y: -0.12,
            onUpdate: () => {
              state.pitch = scroll.y * -1.2;
              state.user = scroll.spin;
              redraw();
            },
          },
          0
        );

      // --- Pointer parallax, desktop only --------------------------------
      if (isCoarsePointer()) return off;

      const section = root.current;
      const layers = gsap.utils.toArray("[data-depth]").map((el) => ({
        depth: Number(el.dataset.depth),
        x: gsap.quickTo(el, "x", { duration: 1, ease: "power3.out" }),
        y: gsap.quickTo(el, "y", { duration: 1, ease: "power3.out" }),
      }));
      const lean = gsap.quickTo(state, "tilt", { duration: 1, ease: "power3.out", onUpdate: redraw });

      const onMove = (event) => {
        const nx = event.clientX / window.innerWidth - 0.5;
        const ny = event.clientY / window.innerHeight - 0.5;
        for (const layer of layers) {
          layer.x(nx * layer.depth);
          layer.y(ny * layer.depth);
        }
        if (intro.progress() === 1) lean(nx * -0.12);
      };

      section.addEventListener("pointermove", onMove, { passive: true });
      return () => {
        off();
        section.removeEventListener("pointermove", onMove);
      };
    },
    { scope: root }
  );

  return (
    <section
      ref={root}
      id="top"
      data-header="light"
      className="relative h-[100svh] min-h-[40rem] overflow-hidden bg-[linear-gradient(180deg,#f6fcfe_0%,#dff3f9_55%,#bfe6f3_100%)] text-navy"
    >
      <LiquidCanvas className="absolute inset-0 h-full w-full" deep="#b4def0" mid="#e3f5fb" light="#ffffff" speed={0.7} />

      {/* Distant bottles, small and soft */}
      <div className="pointer-events-none absolute inset-0 hidden lg:block">
        <div data-far className="absolute left-[21%] top-[9svh] h-[46svh] opacity-70">
          <div data-depth="-18" className="h-full">
            <Image src={giants.farLeft.src} width={giants.farLeft.w} height={giants.farLeft.h} alt="" sizes="12vw" className="h-full w-auto rotate-[-8deg]" />
          </div>
        </div>
        <div data-far className="absolute right-[20%] top-[20svh] h-[40svh] opacity-70">
          <div data-depth="-14" className="h-full">
            <Image src={giants.farRight.src} width={giants.farRight.w} height={giants.farRight.h} alt="" sizes="10vw" className="h-full w-auto rotate-[7deg]" />
          </div>
        </div>
      </div>

      {/* Wordmark */}
      <div
        data-word
        aria-hidden="true"
        className="display absolute inset-x-0 top-[27svh] flex justify-center text-[30vw] leading-[0.8] lg:top-[12svh] lg:text-[23.5rem]"
      >
        {LETTERS.map((letter, i) => (
          <span key={i} className="overflow-hidden pb-[0.06em]">
            <span data-letter className="block will-change-transform">
              {letter}
            </span>
          </span>
        ))}
      </div>

      {/* The live bottle */}
      <div className="absolute bottom-[-4svh] left-1/2 h-[66svh] w-[min(96vw,34rem)] -translate-x-1/2 lg:bottom-[-9svh] lg:h-[92svh] lg:w-[42rem]">
        <span className="absolute bottom-[7%] left-1/2 h-[5%] w-[46%] -translate-x-1/2 rounded-[100%] bg-[radial-gradient(closest-side,rgba(1,33,105,0.3),rgba(1,33,105,0))]" />
        <Bottle3D ref={bottle} look="peach-passion" drag autoSpin={0.22} fallback={cutouts["peach-passion"]} className="h-full w-full" label="O’cean Fruit Drink, Peach & Passion, shown in 3D. Drag to spin." />
      </div>

      {/* Foreground bottles, out of focus */}
      <div className="pointer-events-none absolute inset-0">
        <div data-giant-scroll="left" className="absolute -left-[46vw] top-[36svh] h-[86svh] lg:-left-[9rem] lg:top-[-4svh] lg:h-[150svh]">
          <div data-depth="46" className="h-full">
            <Image data-giant="left" src={giants.left.src} width={giants.left.w} height={giants.left.h} alt="" priority sizes="(min-width: 1024px) 36vw, 60vw" className="h-full w-auto rotate-[11deg]" />
          </div>
        </div>
        <div data-giant-scroll="right" className="absolute -right-[46vw] top-[48svh] h-[86svh] lg:-right-[10rem] lg:top-[10svh] lg:h-[150svh]">
          <div data-depth="60" className="h-full">
            <Image data-giant="right" src={giants.right.src} width={giants.right.w} height={giants.right.h} alt="" priority sizes="(min-width: 1024px) 36vw, 60vw" className="h-full w-auto rotate-[-10deg]" />
          </div>
        </div>
      </div>

      {/* Copy */}
      <div data-copy className="absolute inset-x-0 top-[10svh] px-[1rem] text-center lg:inset-x-auto lg:bottom-[2.6rem] lg:left-[2.5rem] lg:top-auto lg:px-0 lg:text-left">
        <p data-hero-fade className="eyebrow mb-[0.9rem] inline-flex items-center gap-[0.6rem] text-ocean">
          <span className="inline-block size-[0.5rem] rounded-full bg-ocean" />
          The O’cean story
        </p>
        <h1 className="display text-[min(11vw,4rem)] lg:text-[5.2rem]">
          <span data-line className="line-mask">
            <span>Every sip</span>
          </span>
          <span data-line className="line-mask">
            <span>has a job.</span>
          </span>
        </h1>
      </div>
    </section>
  );
}
