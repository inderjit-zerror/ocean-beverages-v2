"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import Bottle from "@/components/common/Bottle";
import { ArrowLeft, ArrowRight, Play } from "@/components/common/Icons";
import { gsap, useGSAP } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/device";
import { flavours, reviews } from "@/data/home";

const TOTAL = String(reviews.length).padStart(2, "0");
const flavourOf = (id) => flavours.find((item) => item.id === id) || flavours[0];

/*
  Backdrop for a card, in order of preference:
  1. a clip      2. a photo (the review's own, else the flavour's cinematic shot)
  3. a "studio shot" drawn in CSS: the real bottle under a coloured spotlight.
*/
function Backdrop({ review, flavour }) {
  const video = useRef(null);

  // Clips download and play only while their card is on screen.
  useEffect(() => {
    const el = video.current;
    if (!el) return;
    const reduced = prefersReducedMotion();
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !reduced) el.play().catch(() => {});
        else el.pause();
      },
      { threshold: 0.4 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  if (review.video) {
    return (
      <video
        ref={video}
        className="absolute inset-0 h-full w-full object-cover"
        src={review.video}
        poster={review.poster}
        muted
        loop
        playsInline
        preload="none"
        aria-label={`Video review from ${review.name}`}
      />
    );
  }

  const photo = review.image || flavour.shot;
  if (photo) {
    return (
      <Image
        src={photo}
        alt=""
        fill
        sizes="(min-width: 1024px) 48vw, 86vw"
        draggable={false}
        className="object-cover"
      />
    );
  }

  const [spot, shade] = flavour.studio;
  return (
    <div
      className="absolute inset-0"
      style={{ background: `radial-gradient(75% 55% at 50% 34%, ${spot} 0%, ${shade} 100%)` }}
    >
      {/* Light pool on the "floor" under the bottle */}
      <span
        className="absolute left-1/2 top-[66%] h-[9%] w-[58%] -translate-x-1/2 rounded-[50%] opacity-60 blur-[1.2rem]"
        style={{ background: shade }}
      />
      <div className="absolute left-1/2 top-[7%] h-[62%] -translate-x-1/2 transition-transform duration-[1.2s] ease-expo group-hover:-translate-y-[2%] group-hover:rotate-[-3deg]">
        <Bottle
          bottle={flavour.bottles[0]}
          alt=""
          sizes="(min-width: 1024px) 22vw, 44vw"
          className="h-full w-auto rotate-[5deg] drop-shadow-[0_2rem_2rem_rgba(0,0,0,0.38)]"
        />
      </div>
    </div>
  );
}

function ReviewCard({ review, index }) {
  const flavour = flavourOf(review.flavour);

  return (
    <li
      data-card
      className="group relative aspect-[3/5] w-[86vw] min-[600px]:aspect-[4/5] shrink-0 snap-start overflow-hidden rounded-[1.4rem] bg-abyss text-white lg:w-[calc(50%-0.625rem)] lg:rounded-[1.8rem]"
    >
      <Backdrop review={review} flavour={flavour} />

      {/* Fade so the words always read, whatever sits behind them */}
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(0,13,51,0.3)_0%,rgba(0,13,51,0)_20%,rgba(0,13,51,0)_50%,rgba(0,13,51,0.7)_72%,rgba(0,13,51,0.95)_100%)]" />

      <div className="absolute inset-x-[1.2rem] top-[1.2rem] flex items-center justify-between lg:inset-x-[2rem] lg:top-[1.8rem]">
        <span
          className="rounded-full px-[0.9rem] py-[0.4rem] text-[0.75rem] font-semibold uppercase tracking-[0.14em]"
          style={{ backgroundColor: flavour.tab, color: "#012169" }}
        >
          {review.pick}
        </span>
        <span className="eyebrow text-white/80">
          {String(index + 1).padStart(2, "0")} / {TOTAL}
        </span>
      </div>

      {review.video && (
        <span className="pointer-events-none absolute left-1/2 top-[42%] grid size-[4.5rem] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white/20 backdrop-blur-sm">
          <Play className="size-[1.5rem]" />
        </span>
      )}

      <figure className="absolute inset-x-[1.2rem] bottom-[1.3rem] lg:inset-x-[2rem] lg:bottom-[2rem]">
        <blockquote>
          <p className="display max-w-[30rem] text-[1.75rem] leading-[0.95] min-[600px]:text-[2.2rem] lg:text-[3.1rem]">“{review.headline}”</p>
          {review.quote && (
            <p className="mt-[0.9rem] max-w-[32rem] text-[0.95rem] leading-[1.5] text-white/80 lg:mt-[1.2rem] lg:text-[1.05rem]">
              {review.quote}
            </p>
          )}
        </blockquote>
        <figcaption className="mt-[1.2rem] border-t border-white/25 pt-[1rem] lg:mt-[1.6rem] lg:pt-[1.2rem]">
          <span className="display block text-[1.5rem] lg:text-[1.9rem]">{review.name}</span>
          <span className="mt-[0.3rem] block text-[0.85rem] text-white/65">{review.place}</span>
        </figcaption>
      </figure>
    </li>
  );
}

// Tall, cinematic review cards: two side by side on desktop, swipeable everywhere.
export default function Reviews() {
  const root = useRef(null);
  const rail = useRef(null);
  const bar = useRef(null);
  const [edge, setEdge] = useState({ start: true, end: false });

  // Progress bar + arrow state follow the native scroll position.
  useEffect(() => {
    const el = rail.current;
    if (!el) return;
    let frame = 0;

    const measure = () => {
      frame = 0;
      const max = el.scrollWidth - el.clientWidth;
      const progress = max > 0 ? el.scrollLeft / max : 0;
      if (bar.current) bar.current.style.transform = `scaleX(${0.12 + progress * 0.88})`;
      setEdge((prev) => {
        const next = { start: el.scrollLeft <= 4, end: el.scrollLeft >= max - 4 };
        return prev.start === next.start && prev.end === next.end ? prev : next;
      });
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };

    measure();
    el.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  // Mouse users can grab the rail and throw it; touch keeps native swiping.
  useEffect(() => {
    const el = rail.current;
    if (!el) return;
    let startX = 0;
    let startLeft = 0;
    let dragging = false;
    let moved = false;

    const onDown = (event) => {
      if (event.pointerType !== "mouse" || event.button !== 0) return;
      dragging = true;
      moved = false;
      startX = event.clientX;
      startLeft = el.scrollLeft;
    };
    const onMove = (event) => {
      if (!dragging) return;
      const dx = event.clientX - startX;
      if (!moved && Math.abs(dx) > 4) {
        moved = true;
        // Snapping fights a drag; switch it off until the pointer lets go.
        el.style.scrollSnapType = "none";
        el.style.scrollBehavior = "auto";
      }
      if (moved) el.scrollLeft = startLeft - dx;
    };
    const onUp = () => {
      if (!dragging) return;
      dragging = false;
      if (!moved) return;
      const card = el.firstElementChild;
      const gap = parseFloat(getComputedStyle(el).columnGap) || 0;
      const step = card ? card.getBoundingClientRect().width + gap : el.clientWidth;
      const left = Math.round(el.scrollLeft / step) * step;
      el.style.scrollSnapType = "";
      el.style.scrollBehavior = "";
      el.scrollTo({ left, behavior: "smooth" });
    };

    el.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerup", onUp);
    return () => {
      el.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
  }, []);

  // Arrows step one card; past the last card they wrap back to the first.
  const move = (direction) => {
    const el = rail.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    if (direction > 0 && el.scrollLeft >= max - 4) {
      el.scrollTo({ left: 0, behavior: "smooth" });
      return;
    }
    if (direction < 0 && el.scrollLeft <= 4) {
      el.scrollTo({ left: max, behavior: "smooth" });
      return;
    }
    const card = el.firstElementChild;
    const gap = parseFloat(getComputedStyle(el).columnGap) || 0;
    el.scrollBy({ left: direction * (card.getBoundingClientRect().width + gap), behavior: "smooth" });
  };

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;

      gsap.from("[data-line] > span", {
        yPercent: 110,
        duration: 1.2,
        stagger: 0.1,
        ease: "expo.out",
        scrollTrigger: { trigger: "[data-head]", start: "top 82%" },
      });
      gsap.from("[data-card]", {
        y: 90,
        autoAlpha: 0,
        duration: 1.2,
        stagger: 0.1,
        ease: "expo.out",
        scrollTrigger: { trigger: rail.current, start: "top 82%" },
      });
    },
    { scope: root }
  );

  const arrow =
    "absolute top-1/2 z-10 hidden size-[3.6rem] -translate-y-1/2 place-items-center rounded-full bg-white text-navy shadow-[0_0.5rem_1.6rem_rgba(0,13,51,0.3)] transition-[background-color,transform] duration-300 ease-expo hover:scale-110 hover:bg-gold lg:grid";

  return (
    <section
      ref={root}
      id="reviews"
      data-header="light"
      className="relative bg-white pb-[5rem] pt-[5rem] text-navy lg:pb-[9rem] lg:pt-[10rem]"
    >
      <div data-head className="flex flex-col gap-[1.2rem] px-[1rem] lg:flex-row lg:items-end lg:justify-between lg:px-[2.5rem]">
        <h2 className="display text-[13.5vw] lg:text-[8.6rem]">
          <span data-line className="line-mask">
            <span>Loved from</span>
          </span>
          <span data-line className="line-mask">
            <span>Mumbai to Delhi</span>
          </span>
        </h2>
        <p className="max-w-[20rem] text-[1.05rem] leading-[1.5] text-navy/70 lg:pb-[1rem] lg:text-right lg:text-[1.15rem]">
          <span className="display block text-[2.6rem] text-ocean lg:text-[3.4rem]">18.2M+</span>
          people and counting. Here is what a few of them say.
        </p>
      </div>

      <div className="relative mt-[2.5rem] lg:mt-[4.5rem]">
        <ul
          ref={rail}
          data-cursor="Drag"
          aria-label="Customer reviews"
          tabIndex={0}
          className="scroller_none flex select-none snap-x snap-mandatory gap-[0.9rem] overflow-x-auto overscroll-x-contain px-[1rem] [scroll-padding-inline:1rem] lg:gap-[1.25rem] lg:px-[2.5rem] lg:[scroll-padding-inline:2.5rem]"
        >
          {reviews.map((review, i) => (
            <ReviewCard key={review.name} review={review} index={i} />
          ))}
        </ul>

        <button type="button" aria-label="Previous review" onClick={() => move(-1)} className={`${arrow} left-[1rem] ${edge.start ? "opacity-60" : ""}`}>
          <ArrowLeft className="size-[1.3rem]" />
        </button>
        <button type="button" aria-label="Next review" onClick={() => move(1)} className={`${arrow} right-[1rem]`}>
          <ArrowRight className="size-[1.3rem]" />
        </button>
      </div>

      <div className="mx-[1rem] mt-[1.6rem] h-[0.2rem] overflow-hidden rounded-full bg-navy/10 lg:mx-[2.5rem] lg:mt-[2.2rem]">
        <div ref={bar} className="h-full origin-left rounded-full bg-ocean transition-transform duration-300 ease-out" style={{ transform: "scaleX(0.12)" }} />
      </div>
    </section>
  );
}
