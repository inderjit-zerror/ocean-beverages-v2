"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import Bottle3D from "@/components/story/Bottle3D";
import { ArrowLeft, ArrowRight } from "@/components/common/Icons";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { isCoarsePointer, prefersReducedMotion } from "@/lib/device";
import { flavours, reviews } from "@/data/home";
import { cutouts } from "@/data/story";

const COUNT = reviews.length;
const HOLD = 6.5; // seconds each review stays up before the next one
const pad = (n) => String(n).padStart(2, "0");
const flavourOf = (id) => flavours.find((item) => item.id === id) || flavours[0];

function Stars() {
  return (
    <span className="flex gap-[0.2rem] text-gold" aria-label="Rated 5 out of 5">
      {Array.from({ length: 5 }, (_, i) => (
        <svg key={i} viewBox="0 0 20 20" className="size-[0.95rem]" aria-hidden="true">
          <path
            fill="currentColor"
            d="M10 1.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L10 14.8l-5.2 2.8 1-5.8L1.5 7.7l5.9-.8z"
          />
        </svg>
      ))}
    </span>
  );
}

/*
  Reviews on one screen: a single 3D bottle in a coloured spotlight that turns and
  changes flavour with each review, the quote on one side, the person on the other,
  and the city behind it all. Plays through on its own, pauses on hover or off screen.
*/
export default function Voices() {
  const root = useRef(null);
  const bottle = useRef(null);
  const timer = useRef(null);
  const live = useRef({ inView: false, hover: false });
  const first = useRef(true);
  const [active, setActive] = useState(0);

  const step = (direction) => setActive((current) => (current + direction + COUNT) % COUNT);

  // Play the autoplay timer only while the section is on screen and nobody is hovering it.
  const sync = () => {
    const { inView, hover } = live.current;
    const run = inView && !hover && !document.hidden;
    const tween = timer.current;
    if (tween) run ? tween.play() : tween.pause();
    root.current?.querySelectorAll("video").forEach((video) => {
      if (inView && video.closest("[data-who]")?.dataset.active === "true") video.play().catch(() => {});
      else video.pause();
    });
  };

  // --- Change of review -------------------------------------------------------
  useEffect(() => {
    const scope = root.current;
    const reduced = prefersReducedMotion();
    const review = reviews[active];
    const [spot, shade] = flavourOf(review.flavour).studio;
    const instant = first.current || reduced;
    first.current = false;

    bottle.current?.setLook(review.flavour, { immediate: instant });
    gsap.to(scope, { "--spot": spot, "--shade": shade, duration: instant ? 0 : 1.3, ease: "power2.out", overwrite: "auto" });

    const groups = ["[data-quote]", "[data-who]", "[data-city]"].map((selector) => gsap.utils.toArray(selector, scope));
    groups.flat().forEach((el) => {
      const index = Number(el.dataset.index);
      el.dataset.active = String(index === active);
      el.setAttribute("aria-hidden", String(index !== active));
    });

    const [quotes, people, cities] = groups;
    if (instant) {
      gsap.set([...quotes, ...people], { autoAlpha: (i, el) => (Number(el.dataset.index) === active ? 1 : 0) });
      gsap.set(cities, { autoAlpha: (i) => (i === active ? 1 : 0), yPercent: 0 });
    } else {
      const outgoing = (list) => list.filter((el, i) => i !== active && Number(gsap.getProperty(el, "opacity")) > 0);

      gsap.to(outgoing(quotes), { autoAlpha: 0, y: -18, duration: 0.35, ease: "power2.in", overwrite: true });
      gsap.to(outgoing(people), { autoAlpha: 0, x: 18, duration: 0.35, ease: "power2.in", overwrite: true });
      gsap.to(outgoing(cities), { autoAlpha: 0, yPercent: -30, duration: 0.6, ease: "power3.in", overwrite: true });

      const quote = quotes[active];
      gsap.set(quote, { autoAlpha: 1, y: 0, overwrite: true });
      gsap.fromTo(quote.querySelectorAll("[data-word]"), { yPercent: 110 }, { yPercent: 0, duration: 1, stagger: 0.035, ease: "expo.out", delay: 0.25 });
      gsap.fromTo(quote.querySelectorAll("[data-soft]"), { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.9, stagger: 0.08, ease: "expo.out", delay: 0.45 });

      gsap.fromTo(people[active], { autoAlpha: 0, x: -18 }, { autoAlpha: 1, x: 0, duration: 0.9, ease: "expo.out", delay: 0.4, overwrite: true });
      gsap.fromTo(cities[active], { autoAlpha: 0, yPercent: 30 }, { autoAlpha: 1, yPercent: 0, duration: 1.2, ease: "expo.out", delay: 0.2, overwrite: true });
    }

    // Progress: earlier reviews full, the current one fills, later ones empty.
    const fills = gsap.utils.toArray("[data-fill]", scope);
    gsap.set(fills, { scaleX: (i) => (i < active ? 1 : 0) });
    if (reduced) {
      gsap.set(fills[active], { scaleX: 1 });
    } else {
      timer.current = gsap.fromTo(
        fills[active],
        { scaleX: 0 },
        { scaleX: 1, duration: HOLD, ease: "none", paused: true, onComplete: () => setActive((current) => (current + 1) % COUNT) }
      );
    }
    sync();

    return () => {
      timer.current?.kill();
      timer.current = null;
    };
  }, [active]);

  // --- Section-level motion ----------------------------------------------------
  useGSAP(
    () => {
      const section = root.current;

      ScrollTrigger.create({
        trigger: section,
        start: "top 70%",
        end: "bottom 30%",
        onToggle: ({ isActive }) => {
          live.current.inView = isActive;
          sync();
        },
      });
      document.addEventListener("visibilitychange", sync);

      if (prefersReducedMotion()) return () => document.removeEventListener("visibilitychange", sync);

      gsap.from("[data-head] [data-line] > span", {
        yPercent: 110,
        duration: 1.2,
        stagger: 0.1,
        ease: "expo.out",
        scrollTrigger: { trigger: section, start: "top 70%" },
      });
      gsap.from("[data-stage]", {
        scale: 0.85,
        autoAlpha: 0,
        duration: 1.6,
        ease: "expo.out",
        scrollTrigger: { trigger: section, start: "top 70%" },
      });

      if (isCoarsePointer()) return () => document.removeEventListener("visibilitychange", sync);

      // Desktop: the bottle leans toward the pointer and the city drifts the other way.
      const lean = gsap.quickTo(bottle.current.state, "tilt", { duration: 1, ease: "power3.out", onUpdate: () => bottle.current?.invalidate() });
      const cityX = gsap.quickTo("[data-cities]", "x", { duration: 1.2, ease: "power3.out" });
      const onMove = (event) => {
        const nx = event.clientX / window.innerWidth - 0.5;
        lean(nx * -0.16);
        cityX(nx * -40);
      };
      const onEnter = () => {
        live.current.hover = true;
        sync();
      };
      const onLeave = () => {
        live.current.hover = false;
        lean(0);
        sync();
      };

      section.addEventListener("pointermove", onMove, { passive: true });
      section.addEventListener("pointerenter", onEnter);
      section.addEventListener("pointerleave", onLeave);
      return () => {
        document.removeEventListener("visibilitychange", sync);
        section.removeEventListener("pointermove", onMove);
        section.removeEventListener("pointerenter", onEnter);
        section.removeEventListener("pointerleave", onLeave);
      };
    },
    { scope: root }
  );

  // Swipe between reviews on touch screens.
  const swipe = useRef(null);
  const onPointerDown = (event) => {
    if (event.pointerType === "mouse" || event.target.closest("button, a")) return;
    swipe.current = { x: event.clientX, y: event.clientY };
  };
  const onPointerUp = (event) => {
    const start = swipe.current;
    swipe.current = null;
    if (!start) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4) step(dx < 0 ? 1 : -1);
  };

  const [spot0, shade0] = flavourOf(reviews[0].flavour).studio;

  return (
    <section
      ref={root}
      id="reviews"
      data-header="dark"
      aria-roledescription="carousel"
      aria-label="Customer reviews"
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      onPointerCancel={() => {
        swipe.current = null;
      }}
      style={{ "--spot": spot0, "--shade": shade0 }}
      className="relative h-[100svh] min-h-[36rem] touch-pan-y select-none overflow-hidden bg-[radial-gradient(52%_62%_at_50%_46%,var(--spot)_0%,var(--shade)_68%,#020617_100%)] text-white"
    >
      {/* Grain-free vignette and a floor, so the bottle stands somewhere */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_90%_at_50%_40%,rgba(2,6,23,0)_55%,rgba(2,6,23,0.55)_100%)]" />

      {/* The city, huge and faint, behind everything */}
      <div
        data-cities
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-[44%] grid -translate-y-1/2 place-items-center lg:top-[48%]"
      >
        {reviews.map((review, i) => (
          <span
            key={review.name}
            data-city
            data-index={i}
            className={`display col-start-1 row-start-1 whitespace-nowrap text-[23vw] text-white/[0.09] lg:text-[17rem] ${i === 0 ? "" : "invisible opacity-0"}`}
          >
            {review.place}
          </span>
        ))}
      </div>

      <div className="relative flex h-full flex-col px-[1rem] pb-[5.2rem] pt-[5.2rem] lg:px-[2.5rem] lg:pb-[5.6rem] lg:pt-[6.6rem]">
        {/* Head */}
        <div data-head className="relative z-10 flex items-end justify-between gap-[1rem]">
          <div>
            <p className="eyebrow text-white/60">Reviews</p>
            <h2 className="display mt-[0.7rem] text-[9.4vw] lg:text-[4.1rem]">
              <span data-line className="line-mask">
                <span>Loved from</span>
              </span>
              <span data-line className="line-mask">
                <span>Mumbai to Delhi</span>
              </span>
            </h2>
          </div>
          <p className="hidden text-right text-[0.95rem] leading-[1.45] text-white/65 lg:block">
            <span className="display block text-[2.6rem] text-white">18.2M+</span>
            people and counting
          </p>
        </div>

        {/* The bottle: in the flow on phones, centre stage on desktop */}
        <div
          data-stage
          className="relative min-h-0 flex-1 lg:absolute lg:bottom-[20%] lg:left-1/2 lg:top-[8%] lg:w-[34rem] lg:flex-none lg:-translate-x-1/2"
        >
          <span aria-hidden="true" className="absolute inset-x-[18%] top-[12%] bottom-[12%] rounded-full bg-[radial-gradient(closest-side,rgba(255,255,255,0.18),rgba(255,255,255,0))]" />
          <span aria-hidden="true" className="absolute bottom-[3%] left-1/2 h-[6%] w-[42%] -translate-x-1/2 rounded-[50%] bg-[radial-gradient(closest-side,rgba(0,0,0,0.5),rgba(0,0,0,0))]" />
          <Bottle3D
            ref={bottle}
            look={reviews[0].flavour}
            autoSpin={0.16}
            float
            fallback={cutouts[reviews[0].flavour]}
            label=""
            className="h-full w-full"
          />
        </div>

        {/* Quote and person */}
        <div className="relative z-10 mt-[0.6rem] grid shrink-0 gap-[0.9rem] lg:mt-0 lg:flex-1 lg:grid-cols-12 lg:items-center lg:gap-[2rem]">
          <div className="grid lg:col-span-4">
            {reviews.map((review, i) => (
              <blockquote
                key={review.name}
                data-quote
                data-index={i}
                className={`col-start-1 row-start-1 self-end lg:self-center ${i === 0 ? "" : "invisible opacity-0"}`}
              >
                <span data-soft className="hidden lg:block">
                  <Stars />
                </span>
                <p className="display text-[1.75rem] leading-[0.95] lg:mt-[1.2rem] lg:text-[3.3rem]">
                  {`“${review.headline}”`.split(" ").map((word, w) => (
                    <Fragment key={w}>
                      <span className="inline-block overflow-hidden pb-[0.08em] align-top">
                        <span data-word className="inline-block">
                          {word}
                        </span>
                      </span>{" "}
                    </Fragment>
                  ))}
                </p>
                {review.quote && (
                  <p data-soft className="mt-[0.6rem] line-clamp-2 max-w-[28rem] [@media(max-height:700px)]:hidden lg:[@media(max-height:700px)]:block text-[0.92rem] leading-[1.5] text-white/70 lg:mt-[1.2rem] lg:line-clamp-none lg:text-[1.05rem]">
                    {review.quote}
                  </p>
                )}
              </blockquote>
            ))}
          </div>

          <div className="grid lg:col-span-3 lg:col-start-10">
            {reviews.map((review, i) => {
              const flavour = flavourOf(review.flavour);
              return (
                <div
                  key={review.name}
                  data-who
                  data-index={i}
                  className={`col-start-1 row-start-1 flex items-center gap-[0.9rem] lg:flex-col lg:items-start lg:gap-[1.2rem] ${i === 0 ? "" : "invisible opacity-0"}`}
                >
                  {review.video && (
                    <video
                      className="h-[4.4rem] w-[3.4rem] shrink-0 rounded-[0.7rem] object-cover lg:h-[13rem] lg:w-[10rem] lg:rounded-[1.1rem]"
                      src={review.video}
                      muted
                      loop
                      playsInline
                      preload="metadata"
                      aria-label={`Video review from ${review.name}`}
                    />
                  )}
                  <span
                    aria-hidden="true"
                    className="display grid size-[2.8rem] shrink-0 place-items-center rounded-full text-[1.2rem] text-navy lg:size-[3.6rem] lg:text-[1.5rem]"
                    style={{ backgroundColor: flavour.tab }}
                  >
                    {review.name[0]}
                  </span>
                  <span className="min-w-0">
                    <span className="display block text-[1.3rem] lg:text-[2rem]">{review.name}</span>
                    <span className="mt-[0.2rem] block text-[0.85rem] text-white/60 lg:text-[0.95rem]">
                      {review.place} · picked {review.pick}
                    </span>
                  </span>
                  <span className="eyebrow ml-auto shrink-0 tabular-nums text-white/50 lg:ml-0">
                    {pad(i + 1)} / {pad(COUNT)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Controls */}
        <div className="relative z-10 mt-[1.1rem] flex shrink-0 items-end gap-[1rem] lg:mt-0 lg:gap-[2rem]">
          <ol className="grid flex-1 grid-cols-7 gap-[0.35rem] lg:gap-[1rem]">
            {reviews.map((review, i) => (
              <li key={review.name}>
                <button
                  type="button"
                  onClick={() => setActive(i)}
                  aria-label={`Review ${i + 1} of ${COUNT}: ${review.name}, ${review.place}`}
                  aria-current={i === active ? "true" : undefined}
                  className="group block w-full py-[0.6rem] text-left"
                >
                  <span className="block h-[2px] overflow-hidden rounded-full bg-white/20">
                    <span data-fill className="block h-full origin-left scale-x-0 bg-white" />
                  </span>
                  <span
                    className={`mt-[0.8rem] hidden truncate text-[0.92rem] font-semibold transition-colors duration-500 lg:block ${
                      i === active ? "text-white" : "text-white/45 group-hover:text-white/80"
                    }`}
                  >
                    {review.name}
                  </span>
                  <span className="hidden truncate text-[0.8rem] text-white/40 lg:block">{review.place}</span>
                </button>
              </li>
            ))}
          </ol>

          <div className="flex shrink-0 gap-[0.5rem]">
            <button
              type="button"
              aria-label="Previous review"
              onClick={() => step(-1)}
              className="grid size-[2.8rem] place-items-center rounded-full border border-white/25 transition-[background-color,color,border-color] duration-300 hover:border-white hover:bg-white hover:text-navy lg:size-[3.4rem]"
            >
              <ArrowLeft className="size-[1.1rem]" />
            </button>
            <button
              type="button"
              aria-label="Next review"
              onClick={() => step(1)}
              className="grid size-[2.8rem] place-items-center rounded-full bg-white text-navy transition-[background-color,scale] duration-300 hover:scale-105 hover:bg-gold lg:size-[3.4rem]"
            >
              <ArrowRight className="size-[1.1rem]" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
