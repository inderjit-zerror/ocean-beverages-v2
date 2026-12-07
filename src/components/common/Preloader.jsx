"use client";

import { useRef, useState } from "react";
import Logo from "@/components/common/Logo";
import { gsap, useGSAP } from "@/lib/gsap";
import { markSiteReady } from "@/lib/ready";
import { prefersReducedMotion } from "@/lib/device";

// Short branded intro: the wordmark "fills up" like a bottle, then the curtain lifts.
export default function Preloader() {
  const root = useRef(null);
  const [done, setDone] = useState(false);

  useGSAP(
    () => {
      const html = document.documentElement;
      const reduced = prefersReducedMotion();

      if (html.dataset.ready === "1") {
        setDone(true);
        return;
      }

      window.scrollTo(0, 0);
      html.style.overflow = "hidden";

      const count = { value: 0 };
      const number = root.current.querySelector("[data-count]");

      const release = () => {
        html.style.overflow = "";
        markSiteReady();
      };

      const tl = gsap.timeline({
        onComplete: () => setDone(true),
      });

      tl.to(count, {
        value: 100,
        duration: reduced ? 0.3 : 1.5,
        ease: "power2.inOut",
        onUpdate: () => {
          number.textContent = String(Math.round(count.value)).padStart(3, "0");
        },
      })
        .fromTo(
          "[data-fill]",
          { clipPath: "inset(100% 0% 0% 0%)" },
          { clipPath: "inset(0% 0% 0% 0%)", duration: reduced ? 0.3 : 1.5, ease: "power2.inOut" },
          0
        )
        .to("[data-meta]", { autoAlpha: 0, duration: 0.3 }, ">-0.05")
        .add(release)
        .to(root.current, {
          yPercent: -100,
          duration: reduced ? 0.01 : 0.95,
          ease: "expo.inOut",
        });

      return () => {
        html.style.overflow = "";
      };
    },
    { scope: root }
  );

  if (done) return null;

  return (
    <div
      ref={root}
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-navy text-white will-change-transform"
      role="status"
      aria-label="Loading O’cean Beverages"
    >
      <div className="relative text-[18vw] lg:text-[8rem]">
        <Logo className="opacity-20" />
        <div data-fill className="absolute inset-0" style={{ clipPath: "inset(100% 0% 0% 0%)" }}>
          <Logo />
        </div>
      </div>

      <div
        data-meta
        className="absolute inset-x-[1rem] bottom-[1.4rem] flex items-end justify-between lg:inset-x-[2.5rem] lg:bottom-[2rem]"
      >
        <span className="eyebrow text-white/60">Chilling your drink</span>
        <span data-count className="display text-[3.2rem] text-gold lg:text-[4rem]">
          000
        </span>
      </div>

      <noscript>
        <style>{`[role="status"]{display:none}`}</style>
      </noscript>
    </div>
  );
}
