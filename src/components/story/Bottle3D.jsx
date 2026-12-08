"use client";

import Image from "next/image";
import { useEffect, useImperativeHandle, useRef, useState } from "react";
import { gsap } from "@/lib/gsap";
import { createBottleRenderer } from "@/lib/bottle3d";
import { onSkinChange } from "@/lib/bottleSkins";
import { isLowEndDevice, prefersReducedMotion } from "@/lib/device";

const createHandle = (look) => ({
  state: { lookA: look, lookB: look, mix: 0, spin: 0, flip: 0, user: 0, tilt: 0, pitch: 0, scale: 1, x: 0, y: 0 },
  invalidate: () => {},
  setLook: () => {},
});

/*
  React wrapper around the WebGL bottle.

  - draws only when something changed, and only while on screen and the tab is visible
  - `autoSpin` / `float` add gentle idle motion (30fps on weaker devices, off for reduced motion)
  - `drag` lets people spin it with a finger or the mouse (vertical page scrolling still works)
  - the ref exposes { state, invalidate, setLook } so GSAP can drive it from scroll
  - without WebGL it falls back to the product photo
*/
export default function Bottle3D({
  ref,
  look = "peach-passion",
  lying = false,
  drag = false,
  autoSpin = 0,
  float = false,
  fallback,
  className = "",
  label = "O’cean bottle, shown in 3D",
}) {
  const canvasRef = useRef(null);
  const handle = useRef(null);
  const [failed, setFailed] = useState(false);

  // The handle exists from the first layout pass, so a parent can queue scroll tweens straight away.
  useImperativeHandle(ref, () => (handle.current ??= createHandle(look)), [look]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const api = (handle.current ??= createHandle(look));
    const state = api.state;

    const lowEnd = isLowEndDevice();
    const reduced = prefersReducedMotion();
    const animated = !reduced && (autoSpin !== 0 || float);
    const frameGap = lowEnd ? 1000 / 30 : 0;
    const maxDpr = lowEnd ? 1.25 : 2;

    let renderer = createBottleRenderer(canvas, { lowEnd });
    if (!renderer) {
      setFailed(true);
      return;
    }

    let raf = 0;
    let visible = false;
    let dirty = true;
    let last = 0;
    let clock = 0;
    let velocity = 0;
    let dragging = false;
    let shown = false;
    const frame = { lying };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
      const w = Math.max(2, Math.round(canvas.clientWidth * dpr));
      const h = Math.max(2, Math.round(canvas.clientHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      dirty = true;
      request();
    };

    const tick = (now) => {
      raf = 0;
      if (!renderer) return;
      const delta = Math.min(now - last, 64);

      // Throttle idle motion on weaker hardware; scroll-driven changes still draw at once.
      if (frameGap && !dirty && delta < frameGap - 1) {
        request();
        return;
      }
      last = now;

      let moving = false;
      if (animated) {
        clock += delta / 1000;
        moving = true;
      }
      if (!dragging && Math.abs(velocity) > 0.0004) {
        state.user += velocity * (delta / 16.7);
        velocity *= Math.pow(0.94, delta / 16.7);
        moving = true;
      }

      if (dirty || moving) {
        dirty = false;
        frame.lookA = state.lookA;
        frame.lookB = state.lookB;
        frame.mix = state.mix;
        frame.spin = state.spin + state.flip + state.user + clock * autoSpin;
        frame.tilt = state.tilt + (float ? Math.sin(clock * 0.9) * 0.05 : 0);
        frame.pitch = state.pitch;
        frame.scale = state.scale;
        frame.x = state.x;
        frame.y = state.y + (float ? Math.sin(clock * 1.5) * 0.018 : 0);
        renderer.draw(frame);
        if (!shown) {
          shown = true;
          canvas.style.opacity = "1";
        }
      }

      if (moving) request();
    };

    function request() {
      if (raf || !visible || document.hidden || !renderer) return;
      raf = requestAnimationFrame(tick);
    }

    api.invalidate = () => {
      dirty = true;
      request();
    };

    // Swap flavour with a quick spin, so the label change reads as a turn of the bottle.
    api.setLook = (id, { immediate = false } = {}) => {
      const current = state.mix > 0.5 ? state.lookB : state.lookA;
      if (id === state.lookB && state.mix > 0) return;
      if (id === current && state.mix === 0) return;
      gsap.killTweensOf(state, "mix,flip");
      if (immediate || reduced) {
        state.lookA = id;
        state.lookB = id;
        state.mix = 0;
        api.invalidate();
        return;
      }
      state.lookA = current;
      state.lookB = id;
      state.mix = 0;
      gsap.to(state, {
        mix: 1,
        flip: Math.round(state.flip / (Math.PI * 2)) * Math.PI * 2 + Math.PI * 2,
        duration: 0.9,
        ease: "power3.inOut",
        onUpdate: api.invalidate,
        onComplete: () => {
          state.lookA = id;
          state.mix = 0;
          api.invalidate();
        },
      });
    };

    resize();
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);

    const viewObserver = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible) {
          last = performance.now();
          dirty = true;
          request();
        }
      },
      { rootMargin: "120px" }
    );
    viewObserver.observe(canvas);

    const onVisibility = () => {
      if (!document.hidden) {
        last = performance.now();
        request();
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    // Labels repaint once fonts and fruit art finish loading.
    const offSkin = onSkinChange(api.invalidate);

    // Drag to spin.
    let lastX = 0;
    const onDown = (event) => {
      dragging = true;
      lastX = event.clientX;
      velocity = 0;
      canvas.setPointerCapture?.(event.pointerId);
    };
    const onMove = (event) => {
      if (!dragging) return;
      const dx = event.clientX - lastX;
      lastX = event.clientX;
      state.user += dx * 0.012;
      velocity = dx * 0.012;
      api.invalidate();
    };
    const onUp = () => {
      dragging = false;
      request();
    };
    if (drag) {
      canvas.addEventListener("pointerdown", onDown);
      canvas.addEventListener("pointermove", onMove);
      canvas.addEventListener("pointerup", onUp);
      canvas.addEventListener("pointercancel", onUp);
    }

    const onLost = (event) => {
      event.preventDefault();
      cancelAnimationFrame(raf);
      raf = 0;
      renderer = null;
    };
    const onRestored = () => {
      renderer = createBottleRenderer(canvas, { lowEnd });
      api.invalidate();
    };
    canvas.addEventListener("webglcontextlost", onLost);
    canvas.addEventListener("webglcontextrestored", onRestored);

    return () => {
      cancelAnimationFrame(raf);
      gsap.killTweensOf(state);
      resizeObserver.disconnect();
      viewObserver.disconnect();
      offSkin();
      document.removeEventListener("visibilitychange", onVisibility);
      canvas.removeEventListener("webglcontextlost", onLost);
      canvas.removeEventListener("webglcontextrestored", onRestored);
      if (drag) {
        canvas.removeEventListener("pointerdown", onDown);
        canvas.removeEventListener("pointermove", onMove);
        canvas.removeEventListener("pointerup", onUp);
        canvas.removeEventListener("pointercancel", onUp);
      }
      api.invalidate = () => {};
      api.setLook = () => {};
      renderer?.dispose();
      renderer = null;
    };
  }, [look, lying, drag, autoSpin, float]);

  if (failed && fallback) {
    return (
      <Image
        src={fallback.src}
        width={fallback.w}
        height={fallback.h}
        alt={label}
        sizes="40vw"
        className={`object-contain ${lying ? "rotate-90" : ""} ${className}`}
      />
    );
  }

  return (
    <canvas
      ref={canvasRef}
      role={label ? "img" : undefined}
      aria-label={label || undefined}
      aria-hidden={label ? undefined : true}
      data-cursor={drag ? "Drag to spin" : undefined}
      className={`block opacity-0 transition-opacity duration-700 ${drag ? "touch-pan-y" : "pointer-events-none"} ${className}`}
    />
  );
}
