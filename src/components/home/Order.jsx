"use client";

import Image from "next/image";
import { useRef } from "react";
import { ArrowUpRight } from "@/components/common/Icons";
import { gsap, useGSAP } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/device";
import { retailers } from "@/data/home";

// Where to buy: quick-commerce partners, each one tap away.
export default function Order() {
  const root = useRef(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;

      gsap.from("[data-line] > span", {
        yPercent: 110,
        duration: 1.2,
        stagger: 0.1,
        ease: "expo.out",
        scrollTrigger: { trigger: "[data-head]", start: "top 80%" },
      });

      // The big "8" counts up once.
      const counter = { value: 0 };
      const figure = root.current.querySelector("[data-figure]");
      gsap.to(counter, {
        value: 8,
        duration: 1.6,
        ease: "power3.out",
        onUpdate: () => {
          figure.textContent = Math.round(counter.value);
        },
        scrollTrigger: { trigger: figure, start: "top 85%" },
      });

      gsap.from("[data-tile]", {
        y: 70,
        autoAlpha: 0,
        duration: 1,
        stagger: 0.08,
        ease: "expo.out",
        scrollTrigger: { trigger: "[data-tiles]", start: "top 85%" },
      });
    },
    { scope: root }
  );

  return (
    <section
      ref={root}
      id="order"
      data-header="dark"
      className="relative overflow-clip bg-navy px-[1rem] pb-[5rem] pt-[5rem] text-white lg:px-[2.5rem] lg:pb-[8rem] lg:pt-[9rem]"
    >
      <div data-head className="grid gap-[2rem] lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-8">
          <p className="eyebrow text-gold">Order in minutes</p>
          <h2 className="display mt-[1rem] text-[15vw] lg:text-[10.5rem]">
            <span data-line className="line-mask">
              <span>Thirsty? It’s</span>
            </span>
            <span data-line className="line-mask">
              <span className="text-gold">minutes away.</span>
            </span>
          </h2>
        </div>

        <div className="flex items-end gap-[1.2rem] lg:col-span-4 lg:justify-end">
          <p className="display text-[9rem] leading-[0.75] text-sky lg:text-[13rem]">
            <span data-figure>8</span>
          </p>
          <p className="pb-[0.4rem] text-[1rem] leading-[1.35] text-white/80 lg:text-[1.1rem]">
            <span className="display block text-[2rem] text-white">min</span>
            chilled and delivered,
            <br />
            depending on your pincode
          </p>
        </div>
      </div>

      <ul data-tiles className="mt-[3rem] grid grid-cols-2 gap-[0.75rem] lg:mt-[5rem] lg:grid-cols-5 lg:gap-[1rem]">
        {retailers.map((retailer, i) => (
          <li key={retailer.name} data-tile data-tilt className={i === 0 ? "col-span-2 lg:col-span-1" : ""}>
            <a
              href={retailer.href}
              target="_blank"
              rel="noopener noreferrer"
              data-cursor="Order"
              className="group relative flex h-[11rem] flex-col justify-between overflow-hidden rounded-[1.4rem] p-[1.1rem] transition-transform duration-500 ease-expo hover:-translate-y-[0.5rem] lg:h-[17rem] lg:rounded-[1.8rem] lg:p-[1.5rem]"
              style={{ backgroundColor: retailer.tint, color: retailer.dark ? "#ffffff" : "#012169" }}
            >
              <span className="flex items-center justify-between">
                <span className="eyebrow opacity-70">0{i + 1}</span>
                <span className="grid size-[2.4rem] place-items-center rounded-full bg-white text-navy transition-transform duration-500 ease-expo group-hover:rotate-45">
                  <ArrowUpRight className="size-[1rem]" />
                </span>
              </span>

              <span className="flex items-center gap-[0.7rem]">
                <Image
                  src={retailer.logo}
                  width={retailer.w}
                  height={retailer.h}
                  alt={retailer.label ? "" : retailer.name}
                  sizes="(min-width: 1024px) 14vw, 40vw"
                  className={retailer.label ? "h-[2.6rem] w-auto rounded-[0.6rem]" : "h-auto max-h-[2.6rem] w-auto max-w-[72%]"}
                />
                {retailer.label && (
                  <span className="font-display text-[1.2rem] font-bold leading-[1] tracking-[-0.02em]">
                    Swiggy
                    <br />
                    Instamart
                  </span>
                )}
              </span>

              <span className="text-[0.85rem] font-semibold uppercase tracking-[0.1em] opacity-80">Order now</span>
              <span data-glare className="absolute inset-0" />
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
