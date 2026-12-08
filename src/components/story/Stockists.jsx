"use client";

import Image from "next/image";
import { useRef } from "react";
import { ArrowUpRight } from "@/components/common/Icons";
import { gsap, useGSAP } from "@/lib/gsap";
import { isCoarsePointer, prefersReducedMotion } from "@/lib/device";
import { retailers } from "@/data/home";
import { cutouts } from "@/data/story";

// A bottle follows the pointer down the list, a different flavour for each app.
const FOLLOWERS = [
  "peach-passion",
  "mango-passion",
  "pink-guava",
  "crispy-apple",
  "zero-edition",
];
const MINUTES = 8;

// Sixty ticks round a clock face; the first eight light up.
const TICKS = Array.from({ length: 60 }, (_, i) => {
  const angle = ((i * 6 - 90) * Math.PI) / 180;
  const inner = i % 5 === 0 ? 78 : 85;
  const round = (n) => Math.round(n * 100) / 100;
  return {
    hot: i < MINUTES,
    x1: round(100 + Math.cos(angle) * inner),
    y1: round(100 + Math.sin(angle) * inner),
    x2: round(100 + Math.cos(angle) * 93),
    y2: round(100 + Math.sin(angle) * 93),
  };
});

/*
  Where to buy, as a quiet list instead of loud tiles: one row per delivery app,
  brand colour kept to a small logo chip. A clock face counts the minutes.
*/
export default function Stockists() {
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
      gsap.from("[data-fade]", {
        autoAlpha: 0,
        y: 24,
        duration: 1,
        stagger: 0.08,
        ease: "expo.out",
        scrollTrigger: { trigger: "[data-head]", start: "top 75%" },
      });

      // The clock: ticks light up one minute at a time while the figure counts.
      const figure = root.current.querySelector("[data-figure]");
      const count = { value: 0 };
      const step = 0.16;
      gsap
        .timeline({
          scrollTrigger: { trigger: "[data-dial]", start: "top 82%" },
        })
        .from(
          "[data-dial]",
          { scale: 0.86, autoAlpha: 0, duration: 1.2, ease: "expo.out" },
          0,
        )
        .fromTo(
          "[data-hot]",
          { opacity: 0.16 },
          { opacity: 1, duration: 0.3, stagger: step, ease: "power2.out" },
          0.3,
        )
        .fromTo(
          count,
          { value: 0 },
          {
            value: MINUTES,
            duration: MINUTES * step + 0.15,
            ease: "none",
            onUpdate: () => {
              figure.textContent = Math.round(count.value);
            },
          },
          0.3,
        );

      // Rows: the rule draws across, then the row rises in.
      gsap.from("[data-rule]", {
        scaleX: 0,
        duration: 1.3,
        stagger: 0.08,
        ease: "expo.out",
        scrollTrigger: { trigger: "[data-list]", start: "top 82%" },
      });
      gsap.from("[data-row-inner]", {
        yPercent: 60,
        autoAlpha: 0,
        duration: 1.1,
        stagger: 0.08,
        ease: "expo.out",
        scrollTrigger: { trigger: "[data-list]", start: "top 82%" },
      });

      if (isCoarsePointer()) return;

      // Desktop: a bottle trails the pointer across the list and swaps flavour per row.
      const list = root.current.querySelector("[data-list]");
      const follower = root.current.querySelector("[data-follower]");
      const shots = gsap.utils.toArray("[data-shot]", follower);
      const rows = gsap.utils.toArray("[data-row]", list);
      gsap.set(follower, {
        xPercent: 20,
        yPercent: -50,
        scale: 0.4,
        autoAlpha: 0,
      });
      gsap.set(shots, { autoAlpha: 0 });

      const toX = gsap.quickTo(follower, "x", {
        duration: 0.7,
        ease: "power3.out",
      });
      const toY = gsap.quickTo(follower, "y", {
        duration: 0.7,
        ease: "power3.out",
      });
      const toTurn = gsap.quickTo(follower, "rotation", {
        duration: 0.8,
        ease: "power3.out",
      });
      let lastX = 0;
      let settle = 0;
      let current = -1;

      const show = (index) => {
        if (index === current) return;
        current = index;
        shots.forEach((shot, i) =>
          gsap.to(shot, {
            autoAlpha: i === index ? 1 : 0,
            duration: 0.35,
            overwrite: true,
          }),
        );
      };

      const onMove = (event) => {
        const rect = list.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;
        toX(x);
        toY(y);
        toTurn(gsap.utils.clamp(-16, 16, (event.clientX - lastX) * 0.9));
        lastX = event.clientX;
        clearTimeout(settle);
        settle = setTimeout(() => toTurn(0), 120);
      };
      const onEnter = (event) => {
        const rect = list.getBoundingClientRect();
        lastX = event.clientX;
        gsap.set(follower, {
          x: event.clientX - rect.left,
          y: event.clientY - rect.top,
        });
        gsap.to(follower, {
          scale: 1,
          autoAlpha: 1,
          duration: 0.6,
          ease: "expo.out",
          overwrite: "auto",
        });
      };
      const onLeave = () => {
        current = -1;
        gsap.to(follower, {
          scale: 0.4,
          autoAlpha: 0,
          duration: 0.5,
          ease: "power3.in",
          overwrite: "auto",
        });
      };
      const rowEnters = rows.map((row, i) => {
        const handler = () => show(i % shots.length);
        row.addEventListener("pointerenter", handler);
        return handler;
      });

      list.addEventListener("pointermove", onMove, { passive: true });
      list.addEventListener("pointerenter", onEnter);
      list.addEventListener("pointerleave", onLeave);

      return () => {
        clearTimeout(settle);
        list.removeEventListener("pointermove", onMove);
        list.removeEventListener("pointerenter", onEnter);
        list.removeEventListener("pointerleave", onLeave);
        rows.forEach((row, i) =>
          row.removeEventListener("pointerenter", rowEnters[i]),
        );
      };
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      id="order"
      data-header="dark"
      className="relative overflow-clip bg-[#00113d] px-[1rem] pb-[5rem] pt-[5.5rem] text-white lg:px-[2.5rem] lg:pb-[9rem] lg:pt-[10rem]"
    >
      {/* Soft light from the top corner, nothing more */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_55%_at_85%_0%,rgba(57,116,253,0.28),rgba(57,116,253,0)_70%),radial-gradient(40%_40%_at_0%_100%,rgba(57,116,253,0.12),rgba(57,116,253,0)_70%)]"
      />

      <div className="relative grid gap-[3.5rem] lg:grid-cols-12 lg:gap-[2rem]">
        {/* Left: the promise and the clock */}
        <div data-head className="flex flex-col lg:col-span-5">
          <p
            data-fade
            className="eyebrow flex items-center gap-[0.6rem] text-white/60"
          >
            <span className="relative flex size-[0.5rem]">
              <span className="absolute inset-0 animate-ping rounded-full bg-sky opacity-60" />
              <span className="relative size-[0.5rem] rounded-full bg-sky" />
            </span>
            Order in minutes
          </p>

          <h2 className="display mt-[1.4rem] text-[14vw] lg:text-[6.4rem]">
            <span data-line className="line-mask">
              <span>Thirsty?</span>
            </span>
            <span data-line className="line-mask">
              <span className="text-white/40">It’s minutes</span>
            </span>
            <span data-line className="line-mask">
              <span className="text-white/40">away.</span>
            </span>
          </h2>

          <p
            data-fade
            className="mt-[1.6rem] max-w-[26rem] text-[1.05rem] leading-[1.6] text-white/65 lg:text-[1.15rem]"
          >
            O’cean is on the delivery apps you already use. Pick one, and your
            bottle shows up chilled.
          </p>

          <div className="mt-[3rem] flex items-center gap-[1.6rem] lg:mt-auto lg:pt-[4rem]">
            <div
              data-dial
              className="relative size-[9.5rem] shrink-0 lg:size-[12.5rem]"
            >
              <svg
                viewBox="0 0 200 200"
                className="absolute inset-0 size-full"
                aria-hidden="true"
              >
                <circle
                  cx="100"
                  cy="100"
                  r="99"
                  fill="none"
                  stroke="rgba(255,255,255,0.1)"
                />
                {TICKS.map((tick, i) => (
                  <line
                    key={i}
                    {...(tick.hot ? { "data-hot": "" } : {})}
                    x1={tick.x1}
                    y1={tick.y1}
                    x2={tick.x2}
                    y2={tick.y2}
                    stroke={tick.hot ? "#3974fd" : "rgba(255,255,255,0.16)"}
                    strokeWidth={tick.hot ? 3 : 1.5}
                    strokeLinecap="round"
                  />
                ))}
              </svg>
              {/* A small dot keeps circling the face */}
              <div
                aria-hidden="true"
                className="absolute inset-0 animate-[spin_8s_linear_infinite] motion-reduce:animate-none"
              >
                <span className="absolute left-1/2 top-[-0.2rem] size-[0.4rem] -translate-x-1/2 rounded-full bg-white shadow-[0_0_0.8rem_rgba(255,255,255,0.8)]" />
              </div>
              <p className="absolute inset-0 flex flex-col items-center justify-center">
                <span
                  data-figure
                  className="display text-[3.6rem] leading-[0.8] lg:text-[4.8rem]"
                >
                  {MINUTES}
                </span>
                <span className="eyebrow mt-[0.5rem] text-white/60">min</span>
              </p>
            </div>
            <p className="max-w-[13rem] text-[0.95rem] leading-[1.5] text-white/60">
              Chilled and delivered, depending on your pincode.
            </p>
          </div>
        </div>

        {/* Right: the apps */}
        <div className="lg:col-span-6 lg:col-start-7">
          <div
            data-fade
            className="flex items-center justify-between pb-[1.2rem] text-white/50"
          >
            <span className="eyebrow">Available on</span>
            <span className="eyebrow tabular-nums">
              0{retailers.length} apps
            </span>
          </div>

          <div data-list className="relative">
            <span
              data-rule
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-px origin-left bg-white/15"
            />

            {/* Rows sit above the follower so the names stay readable */}
            <ul className="relative z-[1]">
              {retailers.map((retailer, i) => (
                <li key={retailer.name} data-row className="relative">
                  <a
                    href={retailer.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Order O’cean on ${retailer.name} (opens in a new tab)`}
                    className="group relative block overflow-hidden"
                  >
                    {/* Hover wash rises from the rule */}
                    <span
                      aria-hidden="true"
                      className="absolute inset-0 origin-bottom scale-y-0 bg-white/[0.05] transition-transform duration-500 ease-expo group-hover:scale-y-100 group-focus-visible:scale-y-100"
                    />

                    <span
                      data-row-inner
                      className="relative grid grid-cols-[auto_1fr_auto] items-center gap-[1rem] py-[1.15rem] lg:grid-cols-[2.5rem_auto_1fr_auto] lg:gap-[1.6rem] lg:py-[1.6rem]"
                    >
                      <span className="eyebrow hidden tabular-nums text-white/35 transition-colors duration-500 group-hover:text-white lg:block">
                        0{i + 1}
                      </span>

                      <span
                        className="flex h-[3.1rem] w-[6.6rem] items-center justify-center gap-[0.45rem] rounded-[0.8rem] transition-transform duration-500 ease-expo group-hover:scale-[1.06] lg:h-[3.9rem] lg:w-[8.6rem] lg:rounded-[1rem]"
                        style={{ backgroundColor: retailer.tint }}
                      >
                        <Image
                          src={retailer.logo}
                          width={retailer.w}
                          height={retailer.h}
                          alt=""
                          sizes="9rem"
                          className={
                            retailer.label
                              ? "size-[1.5rem] rounded-[0.3rem] lg:size-[1.8rem]"
                              : "h-auto max-h-[1.6rem] w-auto max-w-[72%] lg:max-h-[1.9rem]"
                          }
                        />
                        {retailer.label && (
                          <span className="text-[0.62rem] font-bold leading-[1.05] text-navy lg:text-[0.72rem]">
                            Swiggy
                            <br />
                            Instamart
                          </span>
                        )}
                      </span>

                      <span className="min-w-0 transition-transform duration-500 ease-expo group-hover:translate-x-[0.5rem]">
                        <span className="block truncate font-display text-[1.2rem] font-semibold tracking-[-0.02em] lg:text-[1.75rem]">
                          {retailer.name}
                        </span>
                        <span className="mt-[0.15rem] block text-[0.82rem] text-white/45 lg:text-[0.9rem]">
                          Order in the app
                        </span>
                      </span>

                      <span className="flex items-center gap-[0.8rem]">
                        <span className="hidden text-[0.8rem] font-semibold uppercase tracking-[0.14em] text-white/0 transition-colors duration-500 group-hover:text-white/80 lg:block">
                          Order now
                        </span>
                        <span className="grid size-[2.5rem] place-items-center rounded-full border border-white/20 transition-[background-color,color,rotate,border-color] duration-500 ease-expo group-hover:rotate-45 group-hover:border-white group-hover:bg-white group-hover:text-[#00113d] lg:size-[2.9rem]">
                          <ArrowUpRight className="size-[1rem]" />
                        </span>
                      </span>
                    </span>
                  </a>
                  <span
                    data-rule
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-px origin-left bg-white/15"
                  />
                </li>
              ))}
            </ul>

            {/* Pointer follower, desktop only */}
            <div
              data-follower
              aria-hidden="true"
              className="pointer-events-none absolute left-0 top-0 z-0 hidden h-[15rem] w-[6rem] lg:block"
            >
              {FOLLOWERS.map((id) => {
                const bottle = cutouts[id];
                return (
                  <Image
                    key={id}
                    data-shot
                    src={bottle.src}
                    width={bottle.w}
                    height={bottle.h}
                    alt=""
                    sizes="7rem"
                    className="absolute inset-0 m-auto h-full w-auto opacity-0 drop-shadow-[0_1.2rem_1.6rem_rgba(0,0,0,0.45)]"
                  />
                );
              })}
            </div>
          </div>

          <p data-fade className="mt-[1.4rem] text-[0.85rem] text-white/40">
            Delivery times depend on your pincode and the app.
          </p>
        </div>
      </div>
    </section>
  );
}
