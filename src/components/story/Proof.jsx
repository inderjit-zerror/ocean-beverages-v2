"use client";

import Image from "next/image";
import { useRef } from "react";
import { ArrowUpRight } from "@/components/common/Icons";
import { gsap, useGSAP } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/device";
import { proof } from "@/data/story";

// What every bottle promises, as a grid of picture and colour tiles.
export default function Proof() {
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
    },
    { scope: root }
  );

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

      <ul className="mt-[2.5rem] grid grid-cols-2 gap-[0.75rem] lg:mt-[4rem] lg:grid-cols-4 lg:gap-[1rem]">
        {proof.map((item) => {
          const Tag = item.href ? "a" : "div";
          const wide = item.span === "wide";
          return (
            <li key={item.title} data-tile className={wide ? "col-span-2" : ""}>
              <Tag
                {...(item.href ? { href: item.href, "data-cursor": "Order" } : {})}
                data-tilt
                className={`group relative flex h-[17rem] flex-col justify-end overflow-hidden rounded-[1.5rem] p-[1.1rem] lg:h-[25rem] lg:rounded-[1.8rem] lg:p-[1.6rem] ${
                  item.kind === "photo" ? "text-white" : ""
                }`}
                style={item.kind === "tint" ? { backgroundColor: item.bg, color: item.ink } : undefined}
              >
                {item.kind === "photo" ? (
                  <>
                    <Image
                      src={item.image}
                      alt=""
                      fill
                      sizes={wide ? "(min-width: 1024px) 50vw, 100vw" : "(min-width: 1024px) 25vw, 50vw"}
                      className="object-cover transition-transform duration-[1.2s] ease-expo group-hover:scale-[1.06]"
                    />
                    <span className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,13,51,0)_35%,rgba(0,13,51,0.82)_100%)]" />
                  </>
                ) : (
                  <>
                    <span className="display absolute left-[1.1rem] top-[1.1rem] text-[13vw] normal-case lg:left-[1.6rem] lg:top-[1.5rem] lg:text-[5.6rem]" style={{ color: item.accent }}>
                      {item.figure}
                    </span>
                    {item.art && (
                      <Image
                        src={item.art.src}
                        width={item.art.w}
                        height={item.art.h}
                        alt=""
                        sizes="(min-width: 1024px) 10vw, 24vw"
                        className="absolute -right-[8%] top-[34%] h-auto w-[46%] rotate-[12deg] transition-transform duration-700 ease-expo group-hover:rotate-[-4deg] group-hover:scale-110"
                      />
                    )}
                  </>
                )}

                <span className="relative">
                  <span className="block font-display text-[1.35rem] font-bold leading-[1.05] tracking-[-0.02em] lg:text-[1.8rem]">{item.title}</span>
                  <span className="mt-[0.45rem] block max-w-[24rem] text-[0.92rem] leading-[1.45] opacity-80 lg:text-[1rem]">{item.copy}</span>
                </span>

                {item.href && (
                  <span className="absolute right-[1.1rem] top-[1.1rem] grid size-[2.6rem] place-items-center rounded-full bg-white text-navy transition-transform duration-500 ease-expo group-hover:rotate-45 lg:right-[1.5rem] lg:top-[1.5rem]">
                    <ArrowUpRight className="size-[1.05rem]" />
                  </span>
                )}
                <span data-glare className="absolute inset-0" />
              </Tag>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
