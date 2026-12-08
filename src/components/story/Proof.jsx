"use client";

import Image from "next/image";
import { useRef, useSyncExternalStore } from "react";
import { ArrowUpRight } from "@/components/common/Icons";
import Bottle3D from "@/components/story/Bottle3D";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { isLowEndDevice, prefersReducedMotion } from "@/lib/device";
import { cutouts, proof } from "@/data/story";

// Live 3D bottles only where there is room and power for them; everywhere else the
// same cards use the bottle cut-outs, which still drift and bob.
const LIVE_QUERY = "(min-width: 1024px) and (pointer: fine)";
const subscribeLive = (onChange) => {
  const query = window.matchMedia(LIVE_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};
const getLive = () => window.matchMedia(LIVE_QUERY).matches && !isLowEndDevice();
const getLiveOnServer = () => false;

// Three across, two across, then one narrow and one wide.
const SPANS = ["lg:col-span-4", "lg:col-span-4", "lg:col-span-4", "lg:col-span-6", "lg:col-span-6", "lg:col-span-4", "lg:col-span-8"];

// Flavours the rolling bottle in the last card turns through.
const ROLL = ["peach-passion", "mango-passion", "pink-guava", "crispy-apple", "zero-edition"];
const ROW = [
  { id: "crispy-apple", height: "h-[86%]" },
  { id: "peach-passion", height: "h-full" },
  { id: "mango-passion", height: "h-[92%]" },
  { id: "pink-guava", height: "h-[82%]" },
];

// One bottle cut-out, placed by its wrapper. The wrapper drifts with the scroll and
// the picture itself bobs, so the two movements never fight over one transform.
function Shot({ id, className = "", sizes = "(min-width: 1024px) 26vw, 70vw" }) {
  const bottle = cutouts[id];
  return (
    <div data-drift className={className}>
      <Image
        data-bob
        src={bottle.src}
        width={bottle.w}
        height={bottle.h}
        alt=""
        sizes={sizes}
        className="h-full w-auto max-w-none transition-[scale] duration-700 ease-expo will-change-transform group-hover:scale-[1.05]"
      />
    </div>
  );
}

// What every bottle promises: a grid of quiet grey cards, each with a bottle moving inside it.
export default function Proof() {
  const root = useRef(null);
  const closeUp = useRef(null);
  const roller = useRef(null);
  const live = useSyncExternalStore(subscribeLive, getLive, getLiveOnServer);

  useGSAP(
    () => {
      // Frame the two live bottles: one tight on the cap and shoulder, one lying across its card.
      if (closeUp.current) {
        Object.assign(closeUp.current.state, { scale: 2.3, y: -1, tilt: 0.05 });
        closeUp.current.invalidate();
      }
      if (roller.current) {
        Object.assign(roller.current.state, { scale: 0.95, x: 0.1, y: -0.08, tilt: -0.07 });
        roller.current.invalidate();
      }

      if (prefersReducedMotion()) return;

      gsap.from("[data-rise] > span", {
        yPercent: 110,
        duration: 1.2,
        stagger: 0.1,
        ease: "expo.out",
        scrollTrigger: { trigger: "[data-head]", start: "top 80%" },
      });

      gsap.utils.toArray("[data-tile]").forEach((tile, i) => {
        gsap.from(tile, {
          y: 60,
          autoAlpha: 0,
          duration: 1.1,
          delay: (i % 3) * 0.08,
          ease: "expo.out",
          scrollTrigger: { trigger: tile, start: "top 90%" },
        });
      });

      // Idle motion: every bottle bobs on its own rhythm, only while the grid is on screen.
      const bobs = gsap.utils.toArray("[data-bob]").map((el, i) =>
        gsap.to(el, {
          yPercent: i % 2 ? 2.4 : -2.4,
          rotation: i % 2 ? -2.2 : 2.2,
          duration: 3 + (i % 4) * 0.6,
          ease: "sine.inOut",
          yoyo: true,
          repeat: -1,
          paused: true,
        })
      );

      // The rolling bottle changes flavour every few seconds.
      let turn = 0;
      let timer = 0;
      const next = () => {
        turn = (turn + 1) % ROLL.length;
        roller.current?.setLook(ROLL[turn]);
      };

      ScrollTrigger.create({
        trigger: "[data-grid]",
        start: "top bottom",
        end: "bottom top",
        onToggle: ({ isActive }) => {
          bobs.forEach((bob) => (isActive ? bob.play() : bob.pause()));
          clearInterval(timer);
          if (isActive && roller.current) timer = setInterval(next, 3200);
        },
      });

      if (!isLowEndDevice()) {
        // Bottles slide a little along their own length as the card crosses the screen.
        gsap.utils.toArray("[data-drift]").forEach((el) => {
          gsap.fromTo(
            el,
            { yPercent: 5 },
            {
              yPercent: -5,
              ease: "none",
              scrollTrigger: { trigger: el.closest("[data-tile]"), start: "top bottom", end: "bottom top", scrub: true },
            }
          );
        });
      }

      return () => clearInterval(timer);
    },
    { scope: root, dependencies: [live], revertOnUpdate: true }
  );

  const media = (id) => {
    switch (id) {
      case "caps":
        return <Shot id="peach-passion" className="absolute left-[40%] top-[-24%] h-[190%] rotate-[24deg]" />;
      case "juice":
        return live ? (
          <Bottle3D ref={closeUp} look="mango-passion" autoSpin={0.4} label="" className="absolute inset-0 h-full w-full" />
        ) : (
          <Shot id="mango-passion" className="absolute left-1/2 top-[34%] h-[210%] -translate-x-1/2" />
        );
      case "vitamins":
        return <Shot id="pink-guava" className="absolute left-[48%] top-[-8%] h-[175%] rotate-[38deg]" />;
      case "sugar":
        return (
          <div className="absolute inset-x-0 bottom-[-52%] flex h-[112%] lg:bottom-[-36%] items-end justify-center gap-[4%]">
            {ROW.map((bottle) => (
              <Shot key={bottle.id} id={bottle.id} className={bottle.height} sizes="(min-width: 1024px) 12vw, 22vw" />
            ))}
          </div>
        );
      case "zero":
        return <Shot id="zero-edition" className="absolute left-[50%] top-[30%] h-[105%] rotate-[-66deg] lg:left-[54%] lg:top-[-4%] lg:h-[125%]" />;
      case "electrolytes":
        return <Shot id="crispy-apple" className="absolute left-1/2 top-[44%] h-[230%] -translate-x-1/2 lg:top-[36%]" />;
      case "order":
        return live ? (
          <Bottle3D ref={roller} lying look={ROLL[0]} autoSpin={0.55} label="" className="absolute inset-0 h-full w-full" />
        ) : (
          <Shot id="peach-passion" className="absolute left-[26%] top-[-5%] h-[150%] rotate-[76deg] lg:left-[47%] lg:top-[-15%]" />
        );
      default:
        return null;
    }
  };

  return (
    <section ref={root} data-header="light" className="relative bg-white px-[1rem] pb-[5rem] pt-[5rem] text-navy lg:px-[2.5rem] lg:pb-[10rem] lg:pt-[9rem]">
      <div data-head className="grid gap-[1.4rem] lg:grid-cols-12 lg:items-end">
        <h2 className="display text-[13vw] lg:col-span-8 lg:text-[8.4rem]">
          <span data-rise className="line-mask">
            <span>Good taste.</span>
          </span>
          <span data-rise className="line-mask">
            <span className="text-ocean">Better reasons.</span>
          </span>
        </h2>
        <p className="max-w-[24rem] text-[1.05rem] leading-[1.55] text-navy/70 lg:col-span-4 lg:justify-self-end lg:pb-[0.8rem]">
          Everything we promise fits on the label. Here it is, a little bigger.
        </p>
      </div>

      <ul data-grid className="mt-[2.5rem] grid gap-[1.75rem] lg:mt-[4rem] lg:grid-cols-12 lg:gap-[2.13rem]">
        {proof.map((item, i) => {
          const Tag = item.href ? "a" : "div";
          return (
            <li key={item.id} data-tile className={SPANS[i]}>
              <Tag
                {...(item.href ? { href: item.href, "data-cursor": "Order" } : {})}
                className="group relative block h-[29.4rem] overflow-hidden rounded-[1.2rem] bg-[#e8e8e8] lg:h-[37.7rem] lg:rounded-[1.42rem]"
              >
                {media(item.id)}

                <span className="relative block max-w-[62%] p-[1.75rem] lg:max-w-[25rem] lg:p-[2.13rem]">
                  <span className="block text-[1.25rem] font-semibold leading-[1.5] tracking-[-0.035em]">{item.title}</span>
                  <span className="mt-[0.35rem] block text-[1.065rem] font-semibold leading-[1.5] text-navy/50">{item.copy}</span>
                </span>

                {item.href && (
                  <span className="absolute right-[1.4rem] top-[1.4rem] grid size-[2.6rem] place-items-center rounded-full bg-white text-navy transition-transform duration-500 ease-expo group-hover:rotate-45 lg:right-[1.8rem] lg:top-[1.8rem]">
                    <ArrowUpRight className="size-[1.05rem]" />
                  </span>
                )}
              </Tag>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
