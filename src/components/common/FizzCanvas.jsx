"use client";

import { useEffect, useRef } from "react";
import { isCoarsePointer, isLowEndDevice, prefersReducedMotion } from "@/lib/device";
import { createProgram, hexToRgb } from "@/lib/webgl";

/*
  Interactive carbonation: bubbles drawn as WebGL point sprites over their section.

  - bubbles rise and wobble; the pointer pushes them aside and stirs them as it moves
  - a click or tap releases a burst of fizz from that spot
  - bubbles are ink-coloured over light backgrounds and turn white lower down,
    where the section fades into blue
  Cheap by design: one draw call, a few hundred floats a frame, 1x resolution,
  30fps on weaker devices, paused off screen, nothing at all for reduced motion.
*/

const VERTEX = `
attribute vec4 aBubble; // x, y in CSS px, radius in CSS px, alpha
uniform vec2 uRes;
uniform float uDpr;
uniform float uLightFrom;
varying float vAlpha;
varying float vLight;
void main() {
  vec2 clip = aBubble.xy / uRes * 2.0 - 1.0;
  gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
  gl_PointSize = aBubble.z * 2.0 * uDpr;
  vAlpha = aBubble.w;
  vLight = smoothstep(uLightFrom, 1.0, aBubble.y / uRes.y);
}`;

const FRAGMENT = `
precision mediump float;
uniform vec3 uInk;
varying float vAlpha;
varying float vLight;
void main() {
  vec2 c = gl_PointCoord * 2.0 - 1.0;
  float d = length(c);
  if (d > 1.0) discard;
  float rim = smoothstep(0.6, 0.95, d) * (1.0 - smoothstep(0.95, 1.0, d));
  float spec = smoothstep(0.36, 0.0, length(c - vec2(-0.36, -0.42)));
  float body = 0.05 + 0.12 * d * d;
  vec3 tint = mix(uInk, vec3(1.0), vLight);
  vec3 col = mix(tint, vec3(1.0), spec);
  float a = (rim * 0.8 + body + spec * 0.9) * vAlpha;
  gl_FragColor = vec4(col * a, a);
}`;

const rand = (min, max) => min + Math.random() * (max - min);

export default function FizzCanvas({ ink = "#0241ce", lightFrom = 0.62, className = "" }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || prefersReducedMotion()) return;

    const lowEnd = isLowEndDevice();
    const coarse = isCoarsePointer();
    const AMBIENT = lowEnd || coarse ? 45 : 110;
    const BURST = lowEnd || coarse ? 30 : 60;
    const TOTAL = AMBIENT + BURST;
    const frameGap = lowEnd || coarse ? 1000 / 30 : 0;
    const dpr = lowEnd || coarse ? 1 : Math.min(window.devicePixelRatio || 1, 1.25);

    const gl = canvas.getContext("webgl", {
      alpha: true,
      premultipliedAlpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: "low-power",
    });
    if (!gl) return;
    const program = createProgram(gl, VERTEX, FRAGMENT);
    if (!program) return;
    gl.useProgram(program);

    const data = new Float32Array(TOTAL * 4);
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW);
    const loc = gl.getAttribLocation(program, "aBubble");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 4, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(program, "uRes");
    gl.uniform1f(gl.getUniformLocation(program, "uDpr"), dpr);
    gl.uniform1f(gl.getUniformLocation(program, "uLightFrom"), lightFrom);
    gl.uniform3fv(gl.getUniformLocation(program, "uInk"), hexToRgb(ink));
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.clearColor(0, 0, 0, 0);

    let width = 1;
    let height = 1;

    // ---- particles ------------------------------------------------------
    const bubbles = Array.from({ length: TOTAL }, (_, i) => ({ ambient: i < AMBIENT, life: 0 }));

    const spawnAmbient = (b, anywhere) => {
      b.r = 2 + Math.random() ** 2.2 * 13;
      b.x = rand(0, width);
      // More bubbles towards the bottom, where the drink is.
      b.y = anywhere ? height * (1 - Math.random() ** 1.6) : height + b.r + rand(0, 120);
      b.rise = -(18 + b.r * 3.2 + rand(0, 26));
      b.vx = 0;
      b.vy = 0;
      b.phase = rand(0, Math.PI * 2);
      b.alpha = rand(0.45, 1);
      b.life = Infinity;
    };
    const spawnBurst = (b, x, y) => {
      const angle = rand(0, Math.PI * 2);
      const speed = rand(120, 420);
      b.r = rand(1.5, 7);
      b.x = x;
      b.y = y;
      b.vx = Math.cos(angle) * speed;
      b.vy = Math.sin(angle) * speed - 80;
      b.rise = -rand(40, 110);
      b.phase = rand(0, Math.PI * 2);
      b.alpha = 1;
      b.maxLife = rand(0.9, 1.7);
      b.life = b.maxLife;
    };

    const resize = () => {
      const w = Math.max(1, canvas.clientWidth);
      const h = Math.max(1, canvas.clientHeight);
      const first = width === 1 && height === 1;
      width = w;
      height = h;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(uRes, width, height);
      if (first) for (const b of bubbles) if (b.ambient) spawnAmbient(b, true);
    };

    // ---- pointer --------------------------------------------------------
    const pointer = { cx: -9999, cy: -9999, x: -9999, y: -9999, px: -9999, py: -9999, active: false };

    const onMove = (event) => {
      pointer.cx = event.clientX;
      pointer.cy = event.clientY;
      pointer.active = true;
    };
    const onDown = (event) => {
      if (!running) return;
      if (event.target instanceof Element && event.target.closest("a, button, input, textarea, select")) return;
      const rect = canvas.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      if (x < 0 || y < 0 || x > rect.width || y > rect.height) return;

      let released = 0;
      for (const b of bubbles) {
        if (b.ambient) {
          // Nearby bubbles get blown outwards.
          const dx = b.x - x;
          const dy = b.y - y;
          const d = Math.hypot(dx, dy) || 1;
          if (d < 260) {
            const f = (1 - d / 260) * 520;
            b.vx += (dx / d) * f;
            b.vy += (dy / d) * f;
          }
        } else if (b.life <= 0 && released < 24) {
          spawnBurst(b, x, y);
          released += 1;
        }
      }
    };

    // ---- loop -----------------------------------------------------------
    let raf = 0;
    let running = false;
    let onScreen = false;
    let last = 0;
    let clock = 0;

    const step = (dt) => {
      clock += dt;
      const rect = canvas.getBoundingClientRect();
      pointer.px = pointer.x;
      pointer.py = pointer.y;
      pointer.x = pointer.cx - rect.left;
      pointer.y = pointer.cy - rect.top;
      const inside = pointer.active && pointer.x > 0 && pointer.y > 0 && pointer.x < width && pointer.y < height;
      const pvx = inside ? (pointer.x - pointer.px) / Math.max(dt, 0.001) : 0;
      const pvy = inside ? (pointer.y - pointer.py) / Math.max(dt, 0.001) : 0;
      const damping = Math.pow(0.04, dt);
      const R = 150;

      for (let i = 0; i < TOTAL; i++) {
        const b = bubbles[i];
        const o = i * 4;

        if (!b.ambient && b.life <= 0) {
          data[o + 2] = 0;
          data[o + 3] = 0;
          continue;
        }

        if (inside) {
          const dx = b.x - pointer.x;
          const dy = b.y - pointer.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < R * R) {
            const d = Math.sqrt(d2) || 1;
            const f = 1 - d / R;
            b.vx += (dx / d) * f * 1400 * dt + pvx * f * 0.06;
            b.vy += (dy / d) * f * 1400 * dt + pvy * f * 0.06;
          }
        }

        b.vx *= damping;
        b.vy *= damping;
        b.x += (b.vx + Math.sin(clock * 1.7 + b.phase) * (6 + b.r)) * dt;
        b.y += (b.rise + b.vy) * dt;

        let alpha = b.alpha;
        if (b.ambient) {
          if (b.y < -b.r - 10) spawnAmbient(b, false);
          if (b.x < -30) b.x += width + 60;
          else if (b.x > width + 30) b.x -= width + 60;
          // Fade in as they come up from the bottom edge.
          alpha *= Math.min(1, (height + b.r - b.y) / 80);
        } else {
          b.life -= dt;
          alpha *= Math.max(0, b.life / b.maxLife);
        }

        data[o] = b.x;
        data[o + 1] = b.y;
        data[o + 2] = b.r;
        data[o + 3] = alpha;
      }

      gl.bufferSubData(gl.ARRAY_BUFFER, 0, data);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.POINTS, 0, TOTAL);
    };

    const loop = (now) => {
      if (!running) return;
      raf = requestAnimationFrame(loop);
      const delta = now - last;
      if (delta < frameGap - 1) return;
      last = now;
      step(Math.min(delta, 50) / 1000);
    };

    const sync = () => {
      const should = onScreen && !document.hidden;
      if (should && !running) {
        running = true;
        last = performance.now();
        raf = requestAnimationFrame(loop);
      } else if (!should && running) {
        running = false;
        cancelAnimationFrame(raf);
      }
    };

    resize();
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
    const viewObserver = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      sync();
    });
    viewObserver.observe(canvas);

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    document.addEventListener("visibilitychange", sync);
    canvas.style.opacity = "1";

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      resizeObserver.disconnect();
      viewObserver.disconnect();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      document.removeEventListener("visibilitychange", sync);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    };
  }, [ink, lightFrom]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none block opacity-0 transition-opacity duration-700 ${className}`}
    />
  );
}
