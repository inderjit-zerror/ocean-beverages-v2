// Composite the real O'cean bottles into the generated scenes, then grade and export.
// node compose.js <genDir> <projectDir> [onlyId]
const sharp = require("sharp");
const fs = require("fs");
const path = require("path");

const [genDir, projectDir, only] = process.argv.slice(2);
const pub = path.join(projectDir, "public", "images");
const webDir = path.join(pub, "cinematic");
const masterDir = path.join(projectDir, "masters-4k");
fs.mkdirSync(webDir, { recursive: true });
fs.mkdirSync(masterDir, { recursive: true });

const CLEAR = { r: 0, g: 0, b: 0, alpha: 0 };

const scenes = [
  { id: "peach", bg: "peach.png", bottle: "home/bottle-peach.png", angle: 7, glow: "#ffb37a", shadowY: 0.7 },
  { id: "mango", bg: "mango.png", bottle: "home/bottle-yellow.png", angle: -6, glow: "#ffe07a", shadowY: 0.74 },
  { id: "guava", bg: "guava.png", bottle: "products/bottle-guava.png", angle: 6, glow: "#d6ff9a", shadowY: 0.7 },
  { id: "apple", bg: "apple.png", bottle: "products/bottle-apple.png", angle: -7, glow: "#ffb0a0", shadowY: 0.7 },
  { id: "zero", bg: "zero.png", bottle: "home/bottle-zero.png", angle: 6, glow: "#8fc0ff", shadowY: 0.82 },
  { id: "plus", bg: "plus.png", bottle: "products/plus/lemon-cactus.png", angle: -6, glow: "#f1f5a0", shadowY: 0.84 },
  // Scenes without a product
  { id: "zero-stage", bg: "zero-wide.png" },
  { id: "friends", bg: "friends.png" },
  { id: "runner", bg: "runner.png" },
];

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));

// Cut the baked-in drop shadow out of a render, crop to the bottle, fix stretched exports.
async function cleanBottle(scene) {
  let img = sharp(path.join(pub, scene.bottle)).ensureAlpha();
  const meta = await img.metadata();
  const { data, info } = await img.raw().toBuffer({ resolveWithObject: true });
  const { width, height } = info;
  const lo = 150;
  const hi = 235;
  let x0 = width, y0 = height, x1 = 0, y1 = 0;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      const a = data[i + 3];
      const out = a <= lo ? 0 : a >= hi ? 255 : Math.round(((a - lo) / (hi - lo)) * 255);
      if (out > 16) {
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
    }
  }
  return sharp(data, { raw: info })
    .extract({ left: x0, top: y0, width: x1 - x0 + 1, height: y1 - y0 + 1 })
    .png()
    .toBuffer();
}

// Upscale, sharpen, and let the scene's light colour spill onto the bottle.
async function lightBottle(buffer, targetH, glow, angle) {
  const { data, info } = await sharp(buffer)
    .resize({ height: targetH, kernel: "lanczos3" })
    .sharpen({ sigma: 1.4, m1: 0.6, m2: 2.2 })
    .raw()
    .toBuffer({ resolveWithObject: true });
  const [gr, gg, gb] = hex(glow);
  const { width, height } = info;
  for (let y = 0; y < height; y++) {
    // A touch darker towards the base, like a real top light.
    const fall = 1 - 0.16 * Math.pow(y / height, 1.6);
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      const a = data[i + 3];
      data[i + 3] = a <= 150 ? 0 : a >= 235 ? 255 : Math.round(((a - 150) / 85) * 255);
      if (!data[i + 3]) continue;
      // Side falloff gives the bottle some roundness.
      const side = 1 - 0.1 * Math.pow(Math.abs((x / width) * 2 - 1), 2.2);
      const k = fall * side;
      data[i] = Math.min(255, (data[i] * 0.86 + (data[i] * gr) / 255 * 0.14) * k * 1.04);
      data[i + 1] = Math.min(255, (data[i + 1] * 0.86 + (data[i + 1] * gg) / 255 * 0.14) * k * 1.04);
      data[i + 2] = Math.min(255, (data[i + 2] * 0.86 + (data[i + 2] * gb) / 255 * 0.14) * k * 1.04);
    }
  }
  return sharp(data, { raw: info }).rotate(angle, { background: CLEAR }).png().toBuffer();
}

function grain(width, height, amount) {
  const buf = Buffer.alloc(width * height * 3);
  let s = 1234567;
  for (let i = 0; i < width * height; i++) {
    // xorshift, averaged twice for a softer, film-like distribution
    s ^= s << 13; s ^= s >>> 17; s ^= s << 5;
    const a = (s >>> 0) / 4294967295;
    s ^= s << 13; s ^= s >>> 17; s ^= s << 5;
    const b = (s >>> 0) / 4294967295;
    const v = Math.round(128 + (a + b - 1) * amount);
    buf[i * 3] = v;
    buf[i * 3 + 1] = v;
    buf[i * 3 + 2] = v;
  }
  return sharp(buf, { raw: { width, height, channels: 3 } }).png({ compressionLevel: 1 }).toBuffer();
}

const svg = (w, h, body) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">${body}</svg>`);

async function build(scene) {
  const meta = await sharp(path.join(genDir, scene.bg)).metadata();
  const portrait = meta.height > meta.width;
  const scale = 3840 / Math.max(meta.width, meta.height);
  const W = Math.round(meta.width * scale);
  const H = Math.round(meta.height * scale);

  const bg = await sharp(path.join(genDir, scene.bg))
    .resize(W, H, { kernel: "lanczos3" })
    .sharpen({ sigma: 1.1, m1: 0.4, m2: 1.6 })
    .png({ compressionLevel: 1 })
    .toBuffer();

  const layers = [];

  if (scene.bottle) {
    const targetH = Math.round(H * 0.47);
    const bottle = await lightBottle(await cleanBottle(scene), targetH, scene.glow, scene.angle);
    const bm = await sharp(bottle).metadata();
    const left = Math.round(W * 0.5 - bm.width / 2);
    const top = Math.round(H * 0.355 - bm.height / 2);

    // Glow behind the bottle so it separates from the set
    layers.push({
      input: svg(W, H, `<defs><radialGradient id="g"><stop offset="0" stop-color="${scene.glow}" stop-opacity="0.5"/><stop offset="1" stop-color="${scene.glow}" stop-opacity="0"/></radialGradient></defs><ellipse cx="${W * 0.5}" cy="${H * 0.36}" rx="${bm.width * 1.25}" ry="${bm.height * 0.62}" fill="url(#g)"/>`),
      blend: "screen",
    });
    // Soft shadow where it hovers over the stage
    layers.push({
      input: await sharp(svg(W, H, `<ellipse cx="${W * 0.5}" cy="${H * scene.shadowY}" rx="${bm.width * 0.62}" ry="${H * 0.022}" fill="#000" fill-opacity="0.6"/>`))
        .blur(W * 0.018)
        .png()
        .toBuffer(),
    });
    layers.push({ input: bottle, left, top });

    // Splash highlights from the set pass in front of the bottle
    const spray = await sharp(bg)
      .extract({ left, top, width: bm.width, height: bm.height })
      .linear(2.4, -2.4 * 178)
      .ensureAlpha()
      .composite([{ input: bottle, blend: "dest-in" }])
      .png()
      .toBuffer();
    layers.push({ input: spray, left, top, blend: "screen" });
  }

  layers.push({
    input: svg(W, H, `<defs><radialGradient id="v" cx="50%" cy="45%" r="78%"><stop offset="0.55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.5"/></radialGradient></defs><rect width="${W}" height="${H}" fill="url(#v)"/>`),
  });
  layers.push({ input: await grain(W, H, 26), blend: "overlay" });

  const master = await sharp(bg).composite(layers).removeAlpha().png({ compressionLevel: 1 }).toBuffer();

  await sharp(master).jpeg({ quality: 93, chromaSubsampling: "4:4:4", mozjpeg: true }).toFile(path.join(masterDir, `${scene.id}-4k.jpg`));
  const webLong = 2560;
  await sharp(master)
    .resize(portrait ? { height: webLong } : { width: webLong })
    .jpeg({ quality: 86, mozjpeg: true })
    .toFile(path.join(webDir, `${scene.id}.jpg`));
  console.log(scene.id, `${W}x${H}`);
}

(async () => {
  for (const scene of scenes) {
    if (only && scene.id !== only) continue;
    await build(scene);
  }
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
