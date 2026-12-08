/*
  Label artwork for the 3D bottle, painted on a 2D canvas and wrapped around the model.

  One canvas per flavour, shared by every bottle on the page. The canvas covers the
  bottle from just above the base to the top of the shoulder, all the way around:
  bare plastic stays transparent, the label is opaque, the embossed shoulder mark is faint white.
*/

// Slice of the bottle height (0 = base, 1 = top of cap) that the artwork covers.
export const SKIN_V0 = 0.13;
export const SKIN_V1 = 0.82;

const NAVY = "#012169";

// Drawing space: one unit is the same physical size across and down the bottle.
const W = 1352;
const H = 1000;
const LABEL_TOP = 290;
const LABEL_BOTTOM = 962;
const FACE = W / 4;
// The model's front faces u = 0.75; the opposite side sits at u = 0.25.
const FRONTS = [W * 0.75, W * 0.25];

const fruitDrink = (extra) => ({ kind: "fruit", bodyA: "#dff1fc", bodyB: "#74b2e6", glass: 0.9, ...extra });

export const looks = {
  "peach-passion": fruitDrink({
    cap: "#f28a5c",
    band: "#d4552b",
    panel: "#ee6a3d",
    flavour: ["PEACH & PASSION", "FLAVOUR"],
    art: "/images/home/passion-fruit.png",
    figure: ["12%", "FRUIT JUICE"],
  }),
  "mango-passion": fruitDrink({
    cap: "#f4cf2f",
    band: "#e09a00",
    panel: "#f2a900",
    flavour: ["MANGO & PASSION", "FLAVOUR"],
    art: "/images/home/mango.png",
    figure: ["6g", "SUGAR PER 100ML"],
  }),
  "pink-guava": fruitDrink({
    cap: "#69b92e",
    band: "#4c9418",
    panel: "#5fae22",
    flavour: ["PINK GUAVA", "FLAVOUR"],
    art: "/images/home/guava.png",
    figure: ["E+", "ELECTROLYTES"],
  }),
  "crispy-apple": fruitDrink({
    cap: "#dd2c3f",
    band: "#b3162a",
    panel: "#d81f36",
    flavour: ["CRISPY APPLE", "FLAVOUR"],
    art: "/images/products/apple-left.png",
    figure: ["B3·B5·B7", "ADDED VITAMINS"],
  }),
  "zero-edition": {
    kind: "zero",
    bodyA: "#e2f2fc",
    bodyB: "#78b4e8",
    glass: 0.9,
    cap: "#f4f6f8",
    band: NAVY,
    panel: "#fec52e",
    flavour: ["NO ADDED SUGAR", "8 KCAL PER 100ML"],
    art: "/images/home/mango.png",
    figure: ["0", "ADDED SUGAR"],
  },
  "ocean-plus": {
    kind: "plus",
    bodyA: "#fbfbf6",
    bodyB: "#c9cfbd",
    glass: 1,
    cap: "#f7f7f4",
    panel: "#7f9224",
    flavour: ["WELLNESS WATER", "LEMON & CACTUS FLAVOUR"],
  },
};

const cache = new Map();
const listeners = new Set();

// Bottles subscribe so they can re-upload a texture once fonts or fruit art arrive.
export function onSkinChange(callback) {
  listeners.add(callback);
  return () => listeners.delete(callback);
}

function fontStack() {
  const style = getComputedStyle(document.documentElement);
  const body = style.getPropertyValue("--font-poppins").trim() || "Poppins";
  const display = style.getPropertyValue("--font-bricolage").trim() || "Arial";
  return { body: `${body}, Arial, sans-serif`, display: `${display}, Arial, sans-serif` };
}

function spaced(ctx, text, x, y, spacing) {
  // letterSpacing on canvas is not universal yet, so space the glyphs by hand.
  let cursor = x;
  for (const glyph of text) {
    ctx.fillText(glyph, cursor, y);
    cursor += ctx.measureText(glyph).width + spacing;
  }
  return cursor - x;
}

function spacedWidth(ctx, text, spacing) {
  let total = 0;
  for (const glyph of text) total += ctx.measureText(glyph).width + spacing;
  return total - spacing;
}

function centred(ctx, text, x, y, spacing = 0) {
  const width = spacedWidth(ctx, text, spacing);
  const align = ctx.textAlign;
  ctx.textAlign = "left";
  spaced(ctx, text, x - width / 2, y, spacing);
  ctx.textAlign = align;
}

// The wordmark: lowercase, with the apostrophe tucked up high like the real one.
function wordmark(ctx, fonts, size, colour) {
  ctx.fillStyle = colour;
  ctx.textBaseline = "alphabetic";
  ctx.textAlign = "left";
  ctx.font = `500 ${size}px ${fonts.body}`;
  const parts = ["o", "cean"];
  const oWidth = ctx.measureText(parts[0]).width;
  const gap = size * 0.2;
  const total = oWidth + gap + ctx.measureText(parts[1]).width;
  let x = -total / 2;
  ctx.fillText(parts[0], x, 0);
  x += oWidth;
  ctx.beginPath();
  ctx.arc(x + gap * 0.5, -size * 0.52, size * 0.075, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillText(parts[1], x + gap, 0);
  return total;
}

function drop(ctx, x, y, size, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(x, y - size);
  ctx.bezierCurveTo(x + size * 0.2, y - size * 0.45, x + size * 0.62, y - size * 0.1, x + size * 0.62, y + size * 0.36);
  ctx.arc(x, y + size * 0.36, size * 0.62, 0, Math.PI);
  ctx.bezierCurveTo(x - size * 0.62, y - size * 0.1, x - size * 0.2, y - size * 0.45, x, y - size);
  ctx.fill();
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = size * 0.035;
  ctx.beginPath();
  ctx.moveTo(x - size * 0.3, y + size * 0.36);
  ctx.lineTo(x + size * 0.3, y + size * 0.36);
  ctx.moveTo(x, y + size * 0.06);
  ctx.lineTo(x, y + size * 0.66);
  ctx.stroke();
}

function paintFruitLabel(ctx, look, fonts, art) {
  const zero = look.kind === "zero";
  const panelInk = zero ? NAVY : "#ffffff";

  // Faint embossed mark on the shoulder.
  for (const front of FRONTS) {
    ctx.save();
    ctx.translate(front, 205);
    wordmark(ctx, fonts, 118, "rgba(255,255,255,0.5)");
    ctx.restore();
  }

  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, LABEL_TOP, W, LABEL_BOTTOM - LABEL_TOP);

  FRONTS.forEach((front, face) => {
    const panelX = front;

    // Coloured panel to the right of each wordmark.
    ctx.fillStyle = look.panel;
    ctx.fillRect(panelX, LABEL_TOP, FACE, LABEL_BOTTOM - LABEL_TOP);

    if (art && face === 0) {
      const artW = 250;
      const artH = (art.height / art.width) * artW;
      ctx.drawImage(art, panelX + FACE - artW - 18, LABEL_BOTTOM - artH - 30, artW, artH);
    }

    ctx.fillStyle = panelInk;
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    const tx = panelX + 26;

    if (face === 0) {
      ctx.font = `600 31px ${fonts.body}`;
      ["ADDED VITAMINS", "B3, B5, B7", "& ELECTROLYTES"].forEach((line, i) => spaced(ctx, line, tx, 438 + i * 38, 1.5));
      ctx.fillRect(tx, 536, FACE - 60, 3);
      ctx.font = `600 23px ${fonts.body}`;
      look.flavour.forEach((line, i) => spaced(ctx, line, tx, 574 + i * 29, 1.2));
      ctx.font = `500 15px ${fonts.body}`;
      spaced(ctx, zero ? "VITAMINS + ELECTROLYTES" : "12% FRUIT JUICE", tx, 646, 1);
    } else {
      // Back of the bottle: one big figure.
      ctx.font = `800 ${look.figure[0].length > 4 ? 62 : 150}px ${fonts.display}`;
      ctx.fillText(look.figure[0], tx - 4, 600);
      ctx.font = `600 24px ${fonts.body}`;
      spaced(ctx, look.figure[1], tx, 644, 2.5);
      ctx.fillRect(tx, 672, FACE - 60, 3);
      ctx.font = `500 17px ${fonts.body}`;
      ["READY TO SERVE", "FRUIT BEVERAGE", "SERVE CHILLED"].forEach((line, i) => spaced(ctx, line, tx, 712 + i * 25, 1.4));
    }

    // Vertical wordmark on the white panel.
    ctx.save();
    ctx.translate(front - FACE * 0.42, (LABEL_TOP + 60 + LABEL_BOTTOM) / 2);
    ctx.rotate(-Math.PI / 2);
    wordmark(ctx, fonts, 172, NAVY);
    ctx.restore();

    ctx.save();
    ctx.translate(front - FACE * 0.13, (LABEL_TOP + 60 + LABEL_BOTTOM) / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillStyle = NAVY;
    ctx.font = `600 33px ${fonts.body}`;
    centred(ctx, zero ? "ZERO EDITION" : "FRUIT DRINK", 0, 0, 9);
    ctx.restore();
  });

  // Flavour-coloured band across the top of the label.
  ctx.fillStyle = look.band;
  ctx.fillRect(0, LABEL_TOP, W, 58);
  ctx.fillStyle = "#ffffff";
  ctx.font = `600 19px ${fonts.body}`;
  ctx.textBaseline = "middle";
  const claim = "FRUIT FLAVOURS   •   ELECTROLYTES   •   B-VITAMINS   •   ";
  const claimWidth = spacedWidth(ctx, claim, 1.6) + 1.6;
  for (let x = 14; x < W; x += claimWidth) spaced(ctx, claim, x, LABEL_TOP + 30, 1.6);
  ctx.fillStyle = NAVY;
  ctx.fillRect(0, LABEL_TOP + 58, W, 5);
}

function paintPlus(ctx, look, fonts) {
  for (const front of FRONTS) {
    ctx.save();
    ctx.translate(front, 372);
    wordmark(ctx, fonts, 128, NAVY);
    ctx.restore();

    ctx.fillStyle = NAVY;
    ctx.textBaseline = "alphabetic";
    ctx.font = `500 40px ${fonts.body}`;
    centred(ctx, "PLUS", front, 428, 10);

    drop(ctx, front, 590, 108, look.panel);

    ctx.fillStyle = look.panel;
    ctx.font = `500 58px ${fonts.body}`;
    centred(ctx, "STRENGTH", front, 770, 3);

    ctx.fillStyle = NAVY;
    ctx.font = `600 22px ${fonts.body}`;
    look.flavour.forEach((line, i) => centred(ctx, line, front, 826 + i * 28, 2));
    ctx.fillRect(front - 60, 884, 120, 2);
    ctx.font = `500 17px ${fonts.body}`;
    centred(ctx, "LIGHTLY FLAVOURED", front, 914, 2);
  }
}

function paint(skin) {
  const { canvas, look } = skin;
  const ctx = canvas.getContext("2d");
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
  const fonts = fontStack();
  if (look.kind === "plus") paintPlus(ctx, look, fonts);
  else paintFruitLabel(ctx, look, fonts, skin.art);
  skin.version += 1;
}

// Returns { canvas, version, look } for a flavour id, painting it on first use.
export function getSkin(id, small = false) {
  const key = `${id}:${small ? "s" : "l"}`;
  if (cache.has(key)) return cache.get(key);

  const look = looks[id] || looks["peach-passion"];
  const canvas = document.createElement("canvas");
  canvas.width = small ? 512 : 1024;
  canvas.height = small ? 256 : 512;
  const skin = { canvas, look, version: 0, art: null };
  cache.set(key, skin);
  paint(skin);

  const repaint = () => {
    paint(skin);
    listeners.forEach((callback) => callback(key));
  };

  // Web fonts load lazily for canvas text: repaint once the weights we use are in.
  const fonts = fontStack();
  if (document.fonts?.load) {
    Promise.all([
      document.fonts.load(`500 40px ${fonts.body}`),
      document.fonts.load(`600 40px ${fonts.body}`),
      document.fonts.load(`800 40px ${fonts.display}`),
    ])
      .then(repaint)
      .catch(() => {});
  }

  if (look.art) {
    const image = new Image();
    image.decoding = "async";
    image.onload = () => {
      skin.art = image;
      repaint();
    };
    image.src = look.art;
  }

  return skin;
}

export const skinKey = (id, small) => `${id}:${small ? "s" : "l"}`;
