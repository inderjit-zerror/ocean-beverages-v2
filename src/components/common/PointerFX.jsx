"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/device";
import { hasFinePointer } from "@/lib/webgl";

/*
  Desktop-only pointer layer. One set of listeners serves the whole page:
  - a liquid cursor: an exact dot plus a lagging droplet that stretches with speed
  - [data-cursor="Label"]  the droplet swells into a labelled gold bubble
  - [data-magnetic]        the element leans towards the pointer
  - [data-tilt]            the element tilts in 3D; a [data-glare] child follows the light
  Touch, pen-less tablets and reduced-motion users never run any of it.
*/

const FIELD = "input, textarea, select, [contenteditable='true']";
const LINK = "a, button, [role='button'], label, [data-magnetic]";

export default function PointerFX() {
  const dot = useRef(null);
  const ring = useRef(null);
  const shape = useRef(null);
  const halo = useRef(null);
  const bubble = useRef(null);
  const bubbleInner = useRef(null);
  const text = useRef(null);

  useEffect(() => {
    if (!hasFinePointer() || prefersReducedMotion()) return;

    const html = document.documentElement;
    html.classList.add("has-cursor");

    const follow = { duration: 0.5, ease: "power3.out" };
    const dotX = gsap.quickSetter(dot.current, "x", "px");
    const dotY = gsap.quickSetter(dot.current, "y", "px");
    const ringX = gsap.quickTo(ring.current, "x", follow);
    const ringY = gsap.quickTo(ring.current, "y", follow);
    const bubbleX = gsap.quickTo(bubble.current, "x", follow);
    const bubbleY = gsap.quickTo(bubble.current, "y", follow);
    const setRotate = gsap.quickSetter(shape.current, "rotation", "deg");
    const setScaleX = gsap.quickSetter(shape.current, "scaleX");
    const setScaleY = gsap.quickSetter(shape.current, "scaleY");

    let px = -200;
    let py = -200;
    let visible = false;
    let state = "";
    let pressed = false;
    let magnet = null;
    let tilt = null;
    const magnets = new WeakMap();

    const apply = (next, label = "") => {
      const ringScale = { idle: 1, link: 1.75, label: 0, field: 0 }[next];
      halo.current.style.scale = String(pressed ? ringScale * 0.78 : ringScale);
      dot.current.style.opacity = visible && (next === "idle" || next === "link") ? "1" : "0";
      ring.current.style.opacity = visible ? "1" : "0";
      bubbleInner.current.style.scale = next === "label" && visible ? (pressed ? "0.9" : "1") : "0";
      if (label) text.current.textContent = label;
      state = next;
    };

    // ---- magnetic -------------------------------------------------------
    const magnetOf = (el) => {
      let m = magnets.get(el);
      if (!m) {
        m = {
          x: gsap.quickTo(el, "x", { duration: 0.6, ease: "power3.out" }),
          y: gsap.quickTo(el, "y", { duration: 0.6, ease: "power3.out" }),
        };
        magnets.set(el, m);
      }
      return m;
    };
    const releaseMagnet = (el) => {
      if (!el) return;
      gsap.to(el, { x: 0, y: 0, duration: 0.9, ease: "elastic.out(1, 0.45)", overwrite: "auto" });
    };

    // ---- tilt -----------------------------------------------------------
    const releaseTilt = (el) => {
      if (!el) return;
      gsap.to(el, { rotationX: 0, rotationY: 0, duration: 0.9, ease: "power3.out", overwrite: "auto" });
      el.style.setProperty("--glare", "0");
    };

    const onMove = (event) => {
      if (event.pointerType && event.pointerType !== "mouse") return;
      px = event.clientX;
      py = event.clientY;
      dotX(px);
      dotY(py);
      ringX(px);
      ringY(py);
      bubbleX(px);
      bubbleY(py);

      if (!visible) {
        visible = true;
        apply(state || "idle");
      }

      if (magnet) {
        const rect = magnet.getBoundingClientRect();
        const cx = rect.left + rect.width / 2 - Number(gsap.getProperty(magnet, "x"));
        const cy = rect.top + rect.height / 2 - Number(gsap.getProperty(magnet, "y"));
        const m = magnetOf(magnet);
        m.x((px - cx) * 0.3);
        m.y((py - cy) * 0.3);
      }

      if (tilt) {
        const rect = tilt.getBoundingClientRect();
        const nx = (px - rect.left) / rect.width - 0.5;
        const ny = (py - rect.top) / rect.height - 0.5;
        gsap.to(tilt, {
          rotationY: nx * 12,
          rotationX: -ny * 10,
          transformPerspective: 900,
          duration: 0.6,
          ease: "power3.out",
          overwrite: "auto",
        });
        tilt.style.setProperty("--gx", `${(nx + 0.5) * 100}%`);
        tilt.style.setProperty("--gy", `${(ny + 0.5) * 100}%`);
        tilt.style.setProperty("--glare", "1");
      }
    };

    const onOver = (event) => {
      const el = event.target instanceof Element ? event.target : null;
      if (!el) return;

      const field = el.closest(FIELD);
      const labelled = el.closest("[data-cursor]");
      const link = el.closest(LINK);

      if (field) apply("field");
      else if (labelled && (!link || link === labelled || link.contains(labelled))) apply("label", labelled.dataset.cursor);
      else if (link) apply("link");
      else apply("idle");

      const nextMagnet = el.closest("[data-magnetic]");
      if (nextMagnet !== magnet) {
        releaseMagnet(magnet);
        magnet = nextMagnet;
      }
      const nextTilt = el.closest("[data-tilt]");
      if (nextTilt !== tilt) {
        releaseTilt(tilt);
        tilt = nextTilt;
      }
    };

    const onLeaveWindow = (event) => {
      if (event.relatedTarget) return;
      visible = false;
      releaseMagnet(magnet);
      releaseTilt(tilt);
      magnet = null;
      tilt = null;
      apply(state || "idle");
    };

    const onDown = () => {
      pressed = true;
      apply(state || "idle");
    };
    const onUp = () => {
      pressed = false;
      apply(state || "idle");
    };

    // The droplet stretches along its direction of travel, like a bead of water.
    const tick = () => {
      if (!visible) return;
      const dx = px - Number(gsap.getProperty(ring.current, "x"));
      const dy = py - Number(gsap.getProperty(ring.current, "y"));
      const stretch = Math.min(Math.hypot(dx, dy) / 110, 0.55);
      setRotate((Math.atan2(dy, dx) * 180) / Math.PI);
      setScaleX(1 + stretch);
      setScaleY(1 - stretch * 0.45);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerover", onOver, { passive: true });
    document.addEventListener("pointerout", onLeaveWindow, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    gsap.ticker.add(tick);

    return () => {
      html.classList.remove("has-cursor");
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerover", onOver);
      document.removeEventListener("pointerout", onLeaveWindow);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      gsap.ticker.remove(tick);
      releaseMagnet(magnet);
      releaseTilt(tilt);
    };
  }, []);

  return (
    <>
      {/* Blending must sit on the fixed element itself, or the transform isolates it */}
      <div
        ref={ring}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[300] opacity-0 mix-blend-difference transition-opacity duration-300"
      >
        <div ref={shape} className="absolute -left-[1.2rem] -top-[1.2rem] size-[2.4rem]">
          <div
            ref={halo}
            className="size-full rounded-full border-[1.5px] border-white transition-[scale] duration-500 ease-expo"
          />
        </div>
      </div>

      <div
        ref={dot}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[301] -ml-[0.2rem] -mt-[0.2rem] size-[0.4rem] rounded-full bg-white opacity-0 mix-blend-difference transition-opacity duration-200"
      />

      {/* GSAP moves the outer box; the CSS `scale` lives on the inner one so the two never collide */}
      <div ref={bubble} aria-hidden="true" className="pointer-events-none fixed left-0 top-0 z-[301]">
        <span
          ref={bubbleInner}
          className="absolute -left-[3.2rem] -top-[3.2rem] grid size-[6.4rem] place-items-center rounded-full bg-gold px-[0.6rem] text-center shadow-[0_0.8rem_2rem_rgba(0,13,51,0.25)]"
          style={{ scale: "0", transition: "scale 0.55s var(--ease-expo)" }}
        >
          <span ref={text} className="text-[0.72rem] font-semibold uppercase leading-[1.2] tracking-[0.12em] text-navy" />
        </span>
      </div>
    </>
  );
}
