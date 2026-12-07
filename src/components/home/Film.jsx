"use client";

import { useEffect, useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/device";

// Brand film: a card that grows to fill the screen while the section stays pinned with CSS sticky.
export default function Film() {
  const root = useRef(null);
  const video = useRef(null);

  // Only download and play the film when it is actually near the viewport.
  useEffect(() => {
    const el = video.current;
    if (!el) return;
    const reduced = prefersReducedMotion();

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          if (el.preload !== "auto") el.preload = "auto";
          if (!reduced) el.play().catch(() => {});
        } else {
          el.pause();
        }
      },
      { rootMargin: "200px 0px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useGSAP(
    () => {
      if (prefersReducedMotion()) {
        gsap.set("[data-frame]", { scale: 1, borderRadius: 0 });
        return;
      }

      gsap
        .timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: root.current, start: "top top", end: "bottom bottom", scrub: 0.5 },
        })
        .fromTo("[data-frame]", { scale: 0.56, borderRadius: "3rem" }, { scale: 1, borderRadius: "0rem", duration: 0.65 }, 0)
        .fromTo("[data-side]", { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.25 }, 0)
        .fromTo("[data-caption] > *", { y: 60, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.25, stagger: 0.06 }, 0.5);
    },
    { scope: root }
  );

  return (
    <section ref={root} data-header="light" className="relative h-[200svh] bg-white lg:h-[240svh]">
      <div className="sticky top-0 flex h-[100svh] items-center justify-center overflow-hidden">
        {/* Words that sit either side of the small card */}
        <p
          data-side
          aria-hidden="true"
          className="display pointer-events-none absolute inset-x-0 top-[12svh] text-center text-[15vw] text-navy lg:top-1/2 lg:flex lg:-translate-y-1/2 lg:justify-between lg:px-[2.5rem] lg:text-[9rem]"
        >
          <span>Watch</span>
          <span className="hidden lg:inline">the film</span>
        </p>

        <div
          data-frame
          data-header="dark"
          className="relative h-full w-full origin-center overflow-hidden bg-navy will-change-transform"
          style={{ transform: "scale(0.56)", borderRadius: "3rem" }}
        >
          <video
            ref={video}
            className="absolute inset-0 h-full w-full object-cover"
            src="/videos/brand-film.mp4"
            poster="/images/film/poster-temp.jpg"
            muted
            loop
            playsInline
            preload="none"
            aria-label="Friends laughing and sharing O’cean bottles on a rooftop at sunset"
          />
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(1,33,105,0.15)_0%,rgba(1,33,105,0)_35%,rgba(1,33,105,0.85)_100%)]" />

          <div data-caption className="absolute inset-x-[1rem] bottom-[6.5rem] text-white lg:inset-x-[2.5rem] lg:bottom-[3rem]">
            <p className="eyebrow text-gold">Brand film</p>
            <h2 className="display mt-[0.8rem] text-[15vw] lg:text-[9.5rem]">
              Hydration,
              <br />
              shared.
            </h2>
            <p className="mt-[1.2rem] max-w-[26rem] text-[1.05rem] leading-[1.5] text-white/85 lg:text-[1.15rem]">
              Rooftops, road trips and long summer evenings. Watch how India keeps its cool with O’cean.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
