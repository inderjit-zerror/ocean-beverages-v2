"use client";

import { useEffect, useRef } from "react";
import { isCoarsePointer, isLowEndDevice, prefersReducedMotion } from "@/lib/device";

/*
  A small raw-WebGL water surface (no three.js, ~2kb of shader).

  Kept cheap on purpose:
  - renders below CSS resolution and lets the browser upscale (water is soft anyway)
  - 30fps on weaker devices, and resolution drops again if frames run slow
  - only draws while on screen and while the tab is visible
  - reduced-motion users get a single still frame
  - if WebGL is missing the parent's CSS gradient simply stays visible
*/

const VERTEX = `
attribute vec2 aPos;
void main() {
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

const FRAGMENT = `
precision mediump float;

uniform vec2 uRes;
uniform float uTime;
uniform vec2 uMouse;
uniform float uPointer;
uniform vec3 uDeep;
uniform vec3 uMid;
uniform vec3 uLight;
uniform vec3 uDrops[4]; // x, y, start time of each click splash

// Four warped sine octaves: reads as slow-moving water.
float swell(vec2 p, float t) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    p += vec2(sin(p.y * 1.3 + t), cos(p.x * 1.1 - t)) * 0.45;
    v += a * sin(p.x + t * 0.7) * cos(p.y - t * 0.5);
    p = mat2(0.8, -0.6, 0.6, 0.8) * p * 1.7;
    a *= 0.5;
    t *= 1.15;
  }
  return v;
}

void main() {
  vec2 uv = gl_FragCoord.xy / uRes;
  float aspect = uRes.x / uRes.y;
  vec2 p = (uv - 0.5) * vec2(aspect, 1.0);

  // Ripple pushed out from the pointer.
  vec2 m = (uMouse - 0.5) * vec2(aspect, 1.0);
  float d = length(p - m);
  float ring = sin(d * 16.0 - uTime * 2.6) * smoothstep(0.55, 0.0, d) * uPointer;
  p += normalize(p - m + 0.0001) * ring * 0.035;

  // Click splashes: a ring of waves races outwards and fades.
  float splash = 0.0;
  for (int i = 0; i < 4; i++) {
    vec3 drop = uDrops[i];
    float age = uTime - drop.z;
    if (age < 0.0 || age > 3.2) continue;
    vec2 c = (drop.xy - 0.5) * vec2(aspect, 1.0);
    float r = length(p - c);
    float front = age * 0.62;
    float band = exp(-pow((r - front) * 8.0, 2.0)) * (1.0 - age / 3.2);
    float crest = sin((r - front) * 64.0);
    p += (p - c) / (r + 0.0001) * crest * band * 0.045;
    splash += band * (0.55 + 0.45 * crest);
  }

  float t = uTime * 0.22;
  float w = swell(p * 2.1, t);
  float w2 = swell(p * 2.1 + vec2(4.0, 1.0) + w * 0.35, t * 1.25);

  // Thin bright lines where the second field crosses zero: light caustics.
  float caustic = pow(1.0 - abs(w2), 7.0);

  vec3 col = mix(uDeep, uMid, smoothstep(-0.65, 0.75, w + uv.y * 0.7 - 0.35));
  col += uLight * caustic * 0.3;
  col += uLight * 0.1 * smoothstep(0.5, 0.0, d) * uPointer;
  col += uLight * splash * 0.32;

  // Gentle vignette keeps text at the edges readable.
  vec2 c = uv - 0.5;
  col *= 1.0 - dot(c, c) * 0.55;

  gl_FragColor = vec4(col, 1.0);
}`;

const hexToRgb = (hex) => {
  const n = parseInt(hex.replace("#", ""), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};

function compile(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export default function LiquidCanvas({
  deep = "#011a5c",
  mid = "#0241ce",
  light = "#8fbcff",
  speed = 1,
  interactive = true,
  splash = false,
  className = "",
}) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const reduced = prefersReducedMotion();
    const lowEnd = isLowEndDevice();
    const coarse = isCoarsePointer();

    let gl = null;
    let program = null;
    let buffer = null;
    let uniforms = {};
    let raf = 0;
    let running = false;
    let onScreen = false;
    let lastDraw = 0;
    let elapsed = 0;
    let shown = false;

    // Resolution multiplier relative to CSS pixels.
    let quality = lowEnd || coarse ? 0.5 : Math.min(window.devicePixelRatio || 1, 1.5) * 0.6;
    const frameGap = lowEnd || coarse ? 1000 / 30 : 0;

    // Rolling frame-time check: if we are slow, shrink the buffer (at most twice).
    let slowFrames = 0;
    let sampled = 0;
    let downgrades = 0;

    const mouse = { x: 0.5, y: 0.6, tx: 0.5, ty: 0.6, strength: 0, target: 0 };
    // Up to four splashes in flight; start times far in the past mean "inactive".
    const drops = new Float32Array(12).fill(-100);
    let dropIndex = 0;

    const setup = () => {
      gl = canvas.getContext("webgl", {
        alpha: false,
        antialias: false,
        depth: false,
        stencil: false,
        powerPreference: "low-power",
      });
      if (!gl) return false;

      const vs = compile(gl, gl.VERTEX_SHADER, VERTEX);
      const fs = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT);
      if (!vs || !fs) return false;

      program = gl.createProgram();
      gl.attachShader(program, vs);
      gl.attachShader(program, fs);
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return false;
      gl.useProgram(program);

      // One oversized triangle covers the viewport.
      buffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(program, "aPos");
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

      uniforms = {
        res: gl.getUniformLocation(program, "uRes"),
        time: gl.getUniformLocation(program, "uTime"),
        mouse: gl.getUniformLocation(program, "uMouse"),
        pointer: gl.getUniformLocation(program, "uPointer"),
        drops: gl.getUniformLocation(program, "uDrops"),
      };
      gl.uniform3fv(gl.getUniformLocation(program, "uDeep"), hexToRgb(deep));
      gl.uniform3fv(gl.getUniformLocation(program, "uMid"), hexToRgb(mid));
      gl.uniform3fv(gl.getUniformLocation(program, "uLight"), hexToRgb(light));
      return true;
    };

    const resize = () => {
      if (!gl) return;
      const w = Math.max(2, Math.round(canvas.clientWidth * quality));
      const h = Math.max(2, Math.round(canvas.clientHeight * quality));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        gl.viewport(0, 0, w, h);
      }
    };

    const draw = () => {
      gl.uniform2f(uniforms.res, canvas.width, canvas.height);
      gl.uniform1f(uniforms.time, elapsed);
      gl.uniform2f(uniforms.mouse, mouse.x, mouse.y);
      gl.uniform1f(uniforms.pointer, mouse.strength);
      gl.uniform3fv(uniforms.drops, drops);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (!shown) {
        shown = true;
        canvas.style.opacity = "1";
      }
    };

    const loop = (now) => {
      if (!running) return;
      raf = requestAnimationFrame(loop);

      const delta = now - lastDraw;
      if (delta < frameGap - 1) return;
      lastDraw = now;

      // Clamp so a background tab does not jump the animation forward.
      const step = Math.min(delta, 64);
      elapsed += (step / 1000) * speed;

      mouse.x += (mouse.tx - mouse.x) * 0.06;
      mouse.y += (mouse.ty - mouse.y) * 0.06;
      mouse.strength += (mouse.target - mouse.strength) * 0.05;

      draw();

      if (downgrades < 2 && frameGap === 0) {
        sampled += 1;
        if (delta > 26) slowFrames += 1;
        if (sampled >= 90) {
          if (slowFrames > 30) {
            quality *= 0.7;
            downgrades += 1;
            resize();
          }
          sampled = 0;
          slowFrames = 0;
        }
      }
    };

    const start = () => {
      if (running || !gl || reduced) return;
      running = true;
      lastDraw = performance.now();
      raf = requestAnimationFrame(loop);
    };

    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    const sync = () => {
      if (onScreen && !document.hidden) start();
      else stop();
    };

    if (!setup()) return;
    resize();

    if (reduced) {
      elapsed = 4;
      draw();
    }

    const resizeObserver = new ResizeObserver(() => {
      resize();
      if (reduced && gl) draw();
    });
    resizeObserver.observe(canvas);

    const viewObserver = new IntersectionObserver(
      ([entry]) => {
        onScreen = entry.isIntersecting;
        sync();
      },
      { rootMargin: "80px" }
    );
    viewObserver.observe(canvas);

    const onPointerMove = (event) => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      mouse.tx = (event.clientX - rect.left) / rect.width;
      mouse.ty = 1 - (event.clientY - rect.top) / rect.height;
      mouse.target = 1;
    };
    const onPointerLeave = () => {
      mouse.target = 0;
    };

    // Click or tap the water to splash it (links and buttons keep their own clicks).
    const onPointerDown = (event) => {
      if (!running) return;
      if (event.target instanceof Element && event.target.closest("a, button, input, textarea, select")) return;
      const rect = canvas.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width;
      const y = (event.clientY - rect.top) / rect.height;
      if (x < 0 || x > 1 || y < 0 || y > 1) return;
      drops.set([x, 1 - y, elapsed], (dropIndex % 4) * 3);
      dropIndex += 1;
    };
    const useSplash = splash && !reduced;
    if (useSplash) window.addEventListener("pointerdown", onPointerDown, { passive: true });

    const usePointer = interactive && !coarse && !reduced;
    if (usePointer) {
      window.addEventListener("pointermove", onPointerMove, { passive: true });
      document.addEventListener("pointerleave", onPointerLeave);
    }

    const onLost = (event) => {
      event.preventDefault();
      stop();
    };
    const onRestored = () => {
      if (setup()) {
        resize();
        sync();
      }
    };
    canvas.addEventListener("webglcontextlost", onLost);
    canvas.addEventListener("webglcontextrestored", onRestored);
    document.addEventListener("visibilitychange", sync);

    return () => {
      stop();
      resizeObserver.disconnect();
      viewObserver.disconnect();
      document.removeEventListener("visibilitychange", sync);
      canvas.removeEventListener("webglcontextlost", onLost);
      canvas.removeEventListener("webglcontextrestored", onRestored);
      if (useSplash) window.removeEventListener("pointerdown", onPointerDown);
      if (usePointer) {
        window.removeEventListener("pointermove", onPointerMove);
        document.removeEventListener("pointerleave", onPointerLeave);
      }
      if (gl) {
        gl.deleteBuffer(buffer);
        gl.deleteProgram(program);
      }
    };
  }, [deep, mid, light, speed, interactive, splash]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none block opacity-0 transition-opacity duration-700 ${className}`}
    />
  );
}
