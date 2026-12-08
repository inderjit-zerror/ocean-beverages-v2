"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { isLowEndDevice, prefersReducedMotion } from "@/lib/device";
import { collage, prologue, turn } from "@/data/story";

// Words that turn brand blue once they light up.
const ACCENT = new Set(["half", "electrolytes,", "electrolytes"]);

/*
  The set-up: a long statement that fills in as you read, the turn of the story,
  then a loose collage of pictures and two short notes. Ends on a full-width shot
  that hands over to the chapters.
*/
export default function Prologue() {
  const root = useRef(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;

      gsap.fromTo(
        "[data-word]",
        { opacity: 0.14 },
        {
          opacity: 1,
          ease: "none",
          stagger: 0.5,
          scrollTrigger: { trigger: "[data-statement]", start: "top 76%", end: "bottom 55%", scrub: 0.5 },
        }
      );

      gsap.from("[data-turn] [data-rise] > span", {
        yPercent: 110,
        duration: 1.3,
        stagger: 0.1,
        ease: "expo.out",
        scrollTrigger: { trigger: "[data-turn]", start: "top 75%" },
      });
      gsap.from("[data-turn-lead]", {
        autoAlpha: 0,
        y: 24,
        duration: 1,
        ease: "expo.out",
        scrollTrigger: { trigger: "[data-turn]", start: "top 80%" },
      });

      gsap.utils.toArray("[data-note]").forEach((note) => {
        gsap.from(note, {
          autoAlpha: 0,
          y: 40,
          duration: 1.1,
          ease: "expo.out",
          scrollTrigger: { trigger: note, start: "top 85%" },
        });
      });

      // Pictures unmask from the bottom, then drift at slightly different speeds.
      gsap.utils.toArray("[data-shot]").forEach((shot) => {
        gsap.fromTo(
          shot,
          { clipPath: "inset(100% 0% 0% 0% round 1.6rem)" },
          {
            clipPath: "inset(0% 0% 0% 0% round 1.6rem)",
            duration: 1.4,
            ease: "expo.out",
            scrollTrigger: { trigger: shot, start: "top 88%" },
          }
        );
      });

      if (isLowEndDevice()) return;

      gsap.utils.toArray("[data-drift]").forEach((el) => {
        gsap.fromTo(
          el,
          { yPercent: Number(el.dataset.drift) },
          {
            yPercent: -Number(el.dataset.drift),
            ease: "none",
            scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true },
          }
        );
      });

      gsap.fromTo(
        "[data-band-image]",
        { yPercent: -10 },
        {
          yPercent: 10,
          ease: "none",
          scrollTrigger: { trigger: "[data-band]", start: "top bottom", end: "bottom top", scrub: true },
        }
      );
    },
    { scope: root }
  );

  return (
    <section ref={root} id="idea" data-header="light" className="relative bg-white text-navy">
      {/* Statement */}
      <div className="grid gap-[2rem] px-[1rem] pt-[6rem] lg:grid-cols-12 lg:px-[2.5rem] lg:pt-[11rem]">
        <p className="eyebrow text-ocean lg:col-span-2 lg:pt-[1rem]">The idea</p>
        <div data-statement className="display text-[9.6vw] leading-[0.96] lg:col-span-9 lg:text-[5.7rem]">
          {prologue.map((paragraph, p) => (
            <p key={p} className="mb-[0.55em] last:mb-0">
              {paragraph.split(" ").map((word, w) => (
                <span key={w}>
                  <span data-word className={`inline-block ${ACCENT.has(word) ? "text-ocean" : ""}`}>
                    {word}
                  </span>{" "}
                </span>
              ))}
            </p>
          ))}
        </div>
      </div>

      {/* The turn */}
      <div data-turn className="px-[1rem] pt-[7rem] text-center lg:px-[2.5rem] lg:pt-[13rem]">
        <p data-turn-lead className="mx-auto max-w-[30rem] text-[1.15rem] leading-[1.45] text-navy/60 lg:text-[1.35rem]">
          {turn.lead}
        </p>
        <h2 className="display mx-auto mt-[1.4rem] max-w-[14ch] text-[14.5vw] lg:max-w-none lg:text-[10.5rem]">
          <span data-rise className="line-mask">
            <span>So we bottled</span>
          </span>
          <span data-rise className="line-mask">
            <span className="text-ocean">the other half.</span>
          </span>
        </h2>
      </div>

      {/* Collage */}
      <div className="grid gap-[2.5rem] px-[1rem] pb-[5rem] pt-[4rem] lg:grid-cols-12 lg:gap-[1.5rem] lg:px-[2.5rem] lg:pb-[10rem] lg:pt-[8rem]">
        <div className="lg:col-span-4">
          <div data-note className="max-w-[24rem]">
            <h3 className="font-display text-[1.6rem] font-bold leading-[1.1] tracking-[-0.02em] lg:text-[1.9rem]">{collage[0].title}</h3>
            <p className="mt-[0.9rem] text-[1.05rem] leading-[1.55] text-navy/70">{collage[0].copy}</p>
          </div>
          <div data-drift="6" className="mt-[2.5rem] lg:mt-[4rem]">
            <div data-shot className="relative aspect-[4/5] w-[78%] overflow-hidden rounded-[1.6rem] lg:w-[86%]">
              <Image src="/images/cinematic/friends.jpg" alt="Two friends laughing on a rooftop at sunset" fill sizes="(min-width: 1024px) 28vw, 78vw" className="object-cover" />
            </div>
          </div>
        </div>

        <div data-drift="-5" className="lg:col-span-5 lg:mt-[12rem]">
          <div data-shot className="relative ml-auto aspect-[4/5] w-[88%] overflow-hidden rounded-[1.6rem] lg:w-full">
            <Image src="/images/cinematic/apple.jpg" alt="O’cean Crispy Apple in a splash of water and cut apples" fill sizes="(min-width: 1024px) 40vw, 88vw" className="object-cover" />
          </div>
        </div>

        <div className="lg:col-span-3 lg:mt-[4rem]">
          <div data-drift="10">
            <div data-shot className="relative aspect-[4/5] w-[64%] overflow-hidden rounded-[1.6rem] lg:w-full">
              <Image src="/images/cinematic/plus.jpg" alt="O’cean Plus wellness water with lemon and cactus" fill sizes="(min-width: 1024px) 23vw, 64vw" className="object-cover" />
            </div>
          </div>
          <div data-note className="mt-[2.5rem] max-w-[24rem] lg:mt-[4rem]">
            <h3 className="font-display text-[1.6rem] font-bold leading-[1.1] tracking-[-0.02em] lg:text-[1.9rem]">{collage[1].title}</h3>
            <p className="mt-[0.9rem] text-[1.05rem] leading-[1.55] text-navy/70">{collage[1].copy}</p>
          </div>
        </div>
      </div>

      {/* Hand-over shot */}
      <div data-band data-header="dark" className="relative h-[62svh] overflow-hidden lg:h-[86svh]">
        <Image
          data-band-image
          src="/images/cinematic/runner.jpg"
          alt="A runner pausing by the sea at sunrise"
          fill
          sizes="100vw"
          className="scale-[1.22] object-cover"
        />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,13,51,0)_40%,rgba(0,13,51,0.75)_100%)]" />
        <p className="display absolute bottom-[1.6rem] left-[1rem] max-w-[12ch] text-[11vw] text-white lg:bottom-[3rem] lg:left-[2.5rem] lg:max-w-none lg:text-[6rem]">
          Whatever your movement,
          <br className="hidden lg:block" /> O’cean moves with you.
        </p>
      </div>
    </section>
  );
}
