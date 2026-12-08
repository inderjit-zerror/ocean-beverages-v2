/*
  A real-time 3D O'cean bottle in raw WebGL (no three.js, a few kb).

  The bottle is a lathe: a 2D profile spun around its axis. The label comes from a
  2D canvas (see bottleSkins.js). Shading is a studio-style fake: soft key light,
  two strip highlights that follow the bottle whichever way it lies, and a bright rim.

  Cheap by design: about 6k triangles, one draw call, one small texture.
*/

import { createProgram, hexToRgb } from "@/lib/webgl";
import { getSkin, skinKey, SKIN_V0, SKIN_V1 } from "@/lib/bottleSkins";

// Profile as [height, radius], with the bottle one unit tall.
const BODY = [
  [0.0, 0.0],
  [0.0, 0.09],
  [0.012, 0.124],
  [0.036, 0.151],
  [0.07, 0.163],
  [0.118, 0.165],
  [0.146, 0.161],
  [0.156, 0.158],
  [0.3, 0.158],
  [0.48, 0.158],
  [0.62, 0.158],
  [0.63, 0.161],
  [0.642, 0.154],
  [0.658, 0.164],
  [0.7, 0.167],
  [0.76, 0.162],
  [0.8, 0.148],
  [0.84, 0.123],
  [0.872, 0.096],
  [0.895, 0.079],
  [0.908, 0.074],
  [0.926, 0.072],
];

const CAP = [
  [0.906, 0.07],
  [0.908, 0.094],
  [0.93, 0.097],
  [0.976, 0.096],
  [0.992, 0.09],
  [1.0, 0.079],
  [1.0, 0.0],
];

const FOV = (22 * Math.PI) / 180;

const VERTEX = `
attribute vec3 aPos;
attribute vec3 aNormal;
attribute vec3 aUvPart;
uniform mat4 uModel;
uniform mat4 uProj;
varying vec3 vNormal;
varying vec3 vView;
varying vec3 vUvPart;
void main() {
  vec4 p = uModel * vec4(aPos, 1.0);
  vView = p.xyz;
  vNormal = (uModel * vec4(aNormal, 0.0)).xyz;
  vUvPart = aUvPart;
  gl_Position = uProj * p;
}`;

const FRAGMENT = `
precision mediump float;
uniform sampler2D uSkinA;
uniform sampler2D uSkinB;
uniform float uMix;
uniform vec3 uCapA;
uniform vec3 uCapB;
uniform vec3 uBodyA0;
uniform vec3 uBodyA1;
uniform vec3 uBodyB0;
uniform vec3 uBodyB1;
uniform vec2 uGlass;
uniform vec2 uAcross;
uniform vec2 uSkinRange;
varying vec3 vNormal;
varying vec3 vView;
varying vec3 vUvPart;

void main() {
  vec3 n = normalize(vNormal);
  vec3 v = normalize(-vView);
  float ndv = clamp(dot(n, v), 0.0, 1.0);
  float edge = 1.0 - ndv;

  // Soft key light from the upper left, wrapped so nothing goes black.
  float diff = clamp(dot(n, normalize(vec3(-0.45, 0.65, 0.62))) * 0.5 + 0.5, 0.0, 1.0);

  // Position across the bottle's width, -1 to 1, whichever way it is lying.
  float c = dot(n.xy, uAcross);
  float strips = smoothstep(0.17, 0.02, abs(c + 0.46)) * 0.5
    + smoothstep(0.06, 0.0, abs(c - 0.68)) * 0.42
    + smoothstep(0.03, 0.0, abs(c + 0.82)) * 0.25;

  float y = vUvPart.y;
  vec3 col;
  float alpha = 1.0;

  if (vUvPart.z > 0.5) {
    // Cap: matte plastic with a ribbed skirt.
    vec3 cap = mix(uCapA, uCapB, uMix);
    float rib = 0.5 + 0.5 * sin(vUvPart.x * 6.2832 * 64.0);
    float skirt = step(0.91, y) * (1.0 - step(0.984, y));
    cap *= 1.0 - 0.13 * rib * skirt;
    col = cap * (0.5 + 0.62 * diff) + strips * 0.22 + pow(edge, 3.0) * 0.12;
  } else {
    vec3 inner = mix(uBodyA0, uBodyB0, uMix);
    vec3 outer = mix(uBodyA1, uBodyB1, uMix);
    float glass = mix(uGlass.x, uGlass.y, uMix);

    vec3 pet = mix(inner, outer, pow(edge, 1.25));
    pet *= 0.8 + 0.26 * diff;
    // Air gap above the fill line reads a touch lighter.
    pet = mix(pet, vec3(0.95, 0.98, 1.0), smoothstep(0.805, 0.82, y) * 0.35 * step(glass, 0.97));

    float sv = (y - uSkinRange.x) / (uSkinRange.y - uSkinRange.x);
    vec2 suv = vec2(vUvPart.x, sv);
    vec4 skin = mix(texture2D(uSkinA, suv), texture2D(uSkinB, suv), uMix);
    float covered = skin.a * step(0.0, sv) * step(sv, 1.0);

    vec3 label = skin.rgb * (0.66 + 0.4 * diff) * (1.0 - 0.16 * pow(edge, 2.0));
    col = mix(pet, label, covered);

    float gloss = mix(1.0, 0.4, covered);
    col += strips * gloss;
    col += pow(edge, 3.0) * 0.3 * (1.0 - covered * 0.6);

    alpha = mix(glass, 1.0, max(covered, pow(edge, 1.6)));
  }

  gl_FragColor = vec4(col * alpha, alpha);
}`;

// --- tiny matrix helpers (column-major, like WebGL expects) ---------------------

function multiply(a, b) {
  const out = new Float32Array(16);
  for (let col = 0; col < 4; col++) {
    for (let row = 0; row < 4; row++) {
      out[col * 4 + row] =
        a[row] * b[col * 4] + a[4 + row] * b[col * 4 + 1] + a[8 + row] * b[col * 4 + 2] + a[12 + row] * b[col * 4 + 3];
    }
  }
  return out;
}

function rotation(axis, angle) {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  const m = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
  if (axis === "x") {
    m[5] = c; m[6] = s; m[9] = -s; m[10] = c;
  } else if (axis === "y") {
    m[0] = c; m[2] = -s; m[8] = s; m[10] = c;
  } else {
    m[0] = c; m[1] = s; m[4] = -s; m[5] = c;
  }
  return m;
}

function translation(x, y, z) {
  return new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]);
}

function scaling(s) {
  return new Float32Array([s, 0, 0, 0, 0, s, 0, 0, 0, 0, s, 0, 0, 0, 0, 1]);
}

function perspective(fov, aspect, near, far) {
  const f = 1 / Math.tan(fov / 2);
  const out = new Float32Array(16);
  out[0] = f / aspect;
  out[5] = f;
  out[10] = (far + near) / (near - far);
  out[11] = -1;
  out[14] = (2 * far * near) / (near - far);
  return out;
}

// --- geometry -------------------------------------------------------------------

// Catmull-Rom through the profile points so the shoulder and base come out round.
function smoothProfile(points, steps) {
  const out = [];
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(i - 1, 0)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(i + 2, points.length - 1)];
    for (let s = 0; s < steps; s++) {
      const t = s / steps;
      const t2 = t * t;
      const t3 = t2 * t;
      const blend = (a, b, c, d) =>
        0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
      out.push([blend(p0[0], p1[0], p2[0], p3[0]), Math.max(0, blend(p0[1], p1[1], p2[1], p3[1]))]);
    }
  }
  out.push(points[points.length - 1]);
  return out;
}

// Spin a profile around the Y axis. `hard` keeps crisp edges (each segment gets its own normals).
function lathe(profile, segments, part, hard, vertices, indices) {
  const rings = [];
  if (hard) {
    for (let i = 0; i < profile.length - 1; i++) {
      const [y0, r0] = profile[i];
      const [y1, r1] = profile[i + 1];
      const len = Math.hypot(y1 - y0, r1 - r0) || 1;
      const normal = [(y1 - y0) / len, -(r1 - r0) / len];
      rings.push([y0, r0, normal], [y1, r1, normal]);
    }
  } else {
    for (let i = 0; i < profile.length; i++) {
      const prev = profile[Math.max(i - 1, 0)];
      const next = profile[Math.min(i + 1, profile.length - 1)];
      const dy = next[0] - prev[0];
      const dr = next[1] - prev[1];
      const len = Math.hypot(dy, dr) || 1;
      rings.push([profile[i][0], profile[i][1], [dy / len, -dr / len]]);
    }
  }

  const base = vertices.length / 9;
  for (const [y, r, normal] of rings) {
    for (let s = 0; s <= segments; s++) {
      const u = s / segments;
      const angle = u * Math.PI * 2;
      const cx = Math.cos(angle);
      const cz = -Math.sin(angle);
      vertices.push(cx * r, y - 0.5, cz * r, cx * normal[0], normal[1], cz * normal[0], u, y, part);
    }
  }

  const stride = segments + 1;
  const step = hard ? 2 : 1;
  for (let ring = 0; ring < rings.length - 1; ring += step) {
    for (let s = 0; s < segments; s++) {
      const a = base + ring * stride + s;
      const b = a + stride;
      indices.push(a, b, a + 1, a + 1, b, b + 1);
    }
  }
}

function buildBottle(segments) {
  const vertices = [];
  const indices = [];
  lathe(smoothProfile(BODY, 4), segments, 0, false, vertices, indices);
  lathe(CAP, segments, 1, true, vertices, indices);
  return { vertices: new Float32Array(vertices), indices: new Uint16Array(indices) };
}

// --- renderer -------------------------------------------------------------------

export function createBottleRenderer(canvas, { lowEnd = false } = {}) {
  const gl = canvas.getContext("webgl", {
    alpha: true,
    antialias: true,
    premultipliedAlpha: true,
    depth: true,
    stencil: false,
    powerPreference: "low-power",
  });
  if (!gl) return null;

  const program = createProgram(gl, VERTEX, FRAGMENT);
  if (!program) return null;
  gl.useProgram(program);

  const mesh = buildBottle(lowEnd ? 32 : 56);
  const vbo = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
  gl.bufferData(gl.ARRAY_BUFFER, mesh.vertices, gl.STATIC_DRAW);
  const ibo = gl.createBuffer();
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, mesh.indices, gl.STATIC_DRAW);

  const stride = 9 * 4;
  const attribute = (name, size, offset) => {
    const loc = gl.getAttribLocation(program, name);
    if (loc < 0) return;
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, size, gl.FLOAT, false, stride, offset * 4);
  };
  attribute("aPos", 3, 0);
  attribute("aNormal", 3, 3);
  attribute("aUvPart", 3, 6);

  const uniform = (name) => gl.getUniformLocation(program, name);
  const u = {
    model: uniform("uModel"),
    proj: uniform("uProj"),
    mix: uniform("uMix"),
    capA: uniform("uCapA"),
    capB: uniform("uCapB"),
    bodyA0: uniform("uBodyA0"),
    bodyA1: uniform("uBodyA1"),
    bodyB0: uniform("uBodyB0"),
    bodyB1: uniform("uBodyB1"),
    glass: uniform("uGlass"),
    across: uniform("uAcross"),
  };
  gl.uniform1i(uniform("uSkinA"), 0);
  gl.uniform1i(uniform("uSkinB"), 1);
  gl.uniform2f(uniform("uSkinRange"), SKIN_V0, SKIN_V1);

  gl.enable(gl.DEPTH_TEST);
  gl.clearColor(0, 0, 0, 0);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);

  const aniso = gl.getExtension("EXT_texture_filter_anisotropic");
  const textures = new Map();

  // Upload (or refresh) a flavour's label and bind it to a texture unit.
  const bind = (unit, id) => {
    const skin = getSkin(id, lowEnd);
    const key = skinKey(id, lowEnd);
    let entry = textures.get(key);
    gl.activeTexture(gl.TEXTURE0 + unit);
    if (!entry) {
      entry = { texture: gl.createTexture(), version: -1 };
      textures.set(key, entry);
      gl.bindTexture(gl.TEXTURE_2D, entry.texture);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 4);
    } else {
      gl.bindTexture(gl.TEXTURE_2D, entry.texture);
    }
    if (entry.version !== skin.version) {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, skin.canvas);
      gl.generateMipmap(gl.TEXTURE_2D);
      entry.version = skin.version;
    }
    return skin.look;
  };

  /*
    state: {
      lookA, lookB, mix   flavour ids and the blend between them
      spin                rotation around the bottle's own axis (radians)
      tilt, pitch         lean left/right and towards the camera
      lying               true lays the bottle on its side, cap to the right
      scale, x, y         size and offset, in bottle heights
    }
  */
  const draw = (state) => {
    const width = canvas.width;
    const height = canvas.height;
    if (!width || !height) return;
    gl.viewport(0, 0, width, height);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    const aspect = width / height;
    // Frame the bottle with a little air, whichever way round it is.
    const span = state.lying ? Math.max(1.16 / aspect, 0.46) : Math.max(1.16, 0.46 / aspect);
    const distance = span / (2 * Math.tan(FOV / 2));

    let model = rotation("y", state.spin || 0);
    model = multiply(rotation("x", state.pitch || 0), model);
    model = multiply(rotation("z", (state.tilt || 0) - (state.lying ? Math.PI / 2 : 0)), model);
    model = multiply(scaling(state.scale || 1), model);
    model = multiply(translation(state.x || 0, state.y || 0, -distance), model);

    // Screen-space direction across the bottle, for the strip highlights.
    const ax = model[4];
    const ay = model[5];
    const len = Math.hypot(ax, ay);
    if (len > 0.001) gl.uniform2f(u.across, ay / len, -ax / len);
    else gl.uniform2f(u.across, 1, 0);

    gl.uniformMatrix4fv(u.model, false, model);
    gl.uniformMatrix4fv(u.proj, false, perspective(FOV, aspect, Math.max(0.05, distance - 0.9), distance + 0.9));

    const a = bind(0, state.lookA);
    const b = bind(1, state.lookB || state.lookA);
    gl.uniform1f(u.mix, state.mix || 0);
    gl.uniform3fv(u.capA, hexToRgb(a.cap));
    gl.uniform3fv(u.capB, hexToRgb(b.cap));
    gl.uniform3fv(u.bodyA0, hexToRgb(a.bodyA));
    gl.uniform3fv(u.bodyA1, hexToRgb(a.bodyB));
    gl.uniform3fv(u.bodyB0, hexToRgb(b.bodyA));
    gl.uniform3fv(u.bodyB1, hexToRgb(b.bodyB));
    gl.uniform2f(u.glass, a.glass, b.glass);

    gl.drawElements(gl.TRIANGLES, mesh.indices.length, gl.UNSIGNED_SHORT, 0);
  };

  const dispose = () => {
    textures.forEach((entry) => gl.deleteTexture(entry.texture));
    gl.deleteBuffer(vbo);
    gl.deleteBuffer(ibo);
    gl.deleteProgram(program);
    // The context itself is left alone: the same canvas may get a new renderer straight
    // away (effects re-run), and a context that was thrown away cannot be reused.
  };

  return { draw, dispose };
}
