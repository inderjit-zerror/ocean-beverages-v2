// Content for the /story homepage. Copy and imagery change here, not in components.

import { flavours, fruit } from "@/data/home";

export const storyNav = [
  { label: "The idea", href: "#idea" },
  { label: "Six chapters", href: "#chapters" },
  { label: "The line-up", href: "#shelf" },
  { label: "Read the bottle", href: "#bottle" },
  { label: "Reviews", href: "#reviews" },
  { label: "Order in minutes", href: "#order" },
];

const img = (src, w, h) => ({ src, w, h });

// Clean cut-outs of the real bottles (generated from the client's product renders).
export const cutouts = {
  "peach-passion": img("/images/story/bottle-peach.webp", 369, 1100),
  "mango-passion": img("/images/story/bottle-mango.webp", 318, 948),
  "pink-guava": img("/images/story/bottle-guava.webp", 369, 1100),
  "crispy-apple": img("/images/story/bottle-apple.webp", 369, 1100),
  "zero-edition": img("/images/story/bottle-zero.webp", 236, 704),
  "ocean-plus": img("/images/story/bottle-plus-lemon.webp", 134, 420),
  "ocean-plus-strawberry": img("/images/story/bottle-plus-strawberry.webp", 134, 420),
};

// Soft, out-of-focus bottles that frame the hero.
export const giants = {
  left: img("/images/story/giant-apple.webp", 503, 1500),
  right: img("/images/story/giant-guava.webp", 503, 1500),
  farLeft: img("/images/story/giant-mango.webp", 503, 1500),
  farRight: img("/images/story/giant-peach.webp", 503, 1500),
};

const byId = Object.fromEntries(flavours.map((flavour) => [flavour.id, flavour]));
export const flavourById = (id) => byId[id];

// Opening statement, filled in word by word while scrolling. Each entry is a paragraph.
export const prologue = [
  "You drink water all day and still feel flat by four.",
  "It isn’t you. Water is only half the story.",
  "The other half is what carries it: electrolytes, the quiet minerals that decide where every sip ends up.",
  "Plain water leaves them out. Sweet drinks drown them in syrup.",
];

export const turn = {
  lead: "We thought a bottle could do better than plain or syrupy.",
  title: "So we bottled the other half.",
};

export const collage = [
  {
    title: "Fruit first. Then the clever part.",
    copy: "Every Fruit Drink starts with real fruit flavour, then gets vitamins B3, B5 and B7 and the electrolytes that put water to work.",
  },
  {
    title: "Light enough to finish. Good enough to reorder.",
    copy: "6g of sugar per 100ml in the Fruit Drink. None added in Zero Edition. Fruity, never syrupy.",
  },
];

/*
  The horizontal journey. One chapter per bottle.
  `blocks` are the panels that follow each chapter's title card:
    lead      small line
    shout     big statement
    figure    oversized number with a caption
    cards     a row of small cards
    photo     a tall picture
    bottles   product cut-outs with names
*/
export const chapters = [
  {
    id: "peach-passion",
    short: "Peach & Passion",
    title: ["It starts", "with fruit."],
    blocks: [
      { type: "lead", text: "Before the vitamins, before the electrolytes, there was one rule." },
      { type: "shout", text: "If it says peach, it should taste like peach." },
      { type: "photo", src: "/images/cinematic/peach.jpg", caption: "Ripe peach up front, a tangy passion fruit finish." },
      { type: "figure", figure: "12%", caption: "fruit juice in every Fruit Drink", copy: "Real fruit in the mix. Which is why nothing here tastes like candy." },
    ],
  },
  {
    id: "mango-passion",
    short: "Mango & Passion",
    title: ["Then we", "lightened it."],
    blocks: [
      { type: "lead", text: "Juice is lovely. It is also a lot. We wanted the taste without the weight." },
      { type: "figure", figure: "6g", caption: "sugar per 100ml", copy: "Lighter and more refreshing than a juice. Sunny, not sticky." },
      {
        type: "cards",
        title: "What changed",
        items: [
          { tag: "Kept", title: "The mango", copy: "It still tastes like actual mango." },
          { tag: "Cut", title: "The syrup", copy: "No heavy, sticky finish." },
          { tag: "Result", title: "A bottle you finish", copy: "And then go looking for another." },
        ],
      },
    ],
  },
  {
    id: "pink-guava",
    short: "Pink Guava",
    title: ["Water needs", "directions."],
    blocks: [
      { type: "lead", text: "Here is the part most bottles skip." },
      { type: "shout", text: "Electrolytes decide where your water goes." },
      { type: "photo", src: "/images/cinematic/guava.jpg", caption: "Soft, fragrant, properly guava." },
      { type: "lead", text: "Without them, a sip is just passing through. With them, it does more than wet your lips. So we put them in every Fruit Drink." },
    ],
  },
  {
    id: "crispy-apple",
    short: "Crispy Apple",
    title: ["Three Bs in", "every bottle."],
    blocks: [
      { type: "lead", text: "Then came the vitamins. Three of them, named on the front of the label, not hidden on the back." },
      {
        type: "cards",
        title: "Added to every Fruit Drink and Zero Edition",
        big: true,
        items: [
          { tag: "Vitamin", title: "B3", copy: "Niacin" },
          { tag: "Vitamin", title: "B5", copy: "Pantothenic acid" },
          { tag: "Vitamin", title: "B7", copy: "Biotin" },
        ],
      },
      { type: "shout", text: "Listed plainly. No small-print hunting." },
    ],
  },
  {
    id: "zero-edition",
    short: "Zero Edition",
    dark: true,
    title: ["Then we took", "it to zero."],
    blocks: [
      { type: "lead", text: "Some days you want all of it, minus the sugar. Fair enough." },
      { type: "figure", figure: "0", caption: "added sugar", copy: "Just 8 kcal per 100ml." },
      { type: "shout", text: "Same flavours. Same vitamins. Same electrolytes." },
      { type: "photo", src: "/images/cinematic/zero.jpg", caption: "Zero Edition. Nothing added, nothing missing." },
    ],
  },
  {
    id: "ocean-plus",
    short: "O’cean Plus",
    title: ["Water,", "with a plus."],
    blocks: [
      { type: "lead", text: "And for the days that just need water, we made water better too." },
      {
        type: "bottles",
        title: "O’cean Plus wellness water",
        items: [
          { id: "ocean-plus", name: "Lemon & Cactus" },
          { id: "ocean-plus-strawberry", name: "Strawberry & Rhubarb" },
        ],
      },
      { type: "shout", text: "Lightly flavoured. Built for every day." },
      { type: "end", lead: "Six bottles. One idea.", text: "Make every sip count." },
    ],
  },
];

export const shelfIntro = {
  eyebrow: "The line-up",
  title: ["Pick a flavour.", "Keep the habit."],
  copy: "Four Fruit Drinks, a Zero Edition and O’cean Plus wellness water. Start anywhere.",
};

// Bento grid: what every bottle promises.
export const proof = [
  {
    kind: "photo",
    span: "wide",
    image: "/images/cinematic/mango.jpg",
    title: "Tastes like the fruit on the label",
    copy: "Mango that tastes like mango, not candy. 12% fruit juice in every Fruit Drink.",
  },
  {
    kind: "tint",
    bg: "#012169",
    ink: "#ffffff",
    accent: "#fec52e",
    figure: "B3·B5·B7",
    title: "Three B vitamins",
    copy: "In every Fruit Drink and Zero Edition bottle.",
    art: fruit.passion,
  },
  {
    kind: "tint",
    bg: "#fec52e",
    ink: "#012169",
    accent: "#012169",
    figure: "E+",
    title: "Electrolytes",
    copy: "So the sip does more than wet your lips.",
    art: fruit.lime,
  },
  {
    kind: "tint",
    bg: "#d5f0f7",
    ink: "#012169",
    accent: "#0241ce",
    figure: "6g",
    title: "Sugar per 100ml",
    copy: "Lighter than a juice. Fruity, never syrupy.",
    art: fruit.guava,
  },
  {
    kind: "photo",
    image: "/images/cinematic/zero.jpg",
    title: "Zero Edition",
    copy: "No added sugar. 8 kcal per 100ml.",
  },
  {
    kind: "photo",
    span: "wide",
    image: "/images/cinematic/friends.jpg",
    title: "Chilled, and minutes away",
    copy: "On Blinkit, Swiggy Instamart, Zepto, Flipkart Minutes and JioMart.",
    href: "#order",
  },
];

export const finale = {
  lead: "This was never only about a drink. It is about what your water does after you swallow it.",
  lines: ["We don’t do plain.", "We don’t do syrupy.", "We do water", "that works."],
  outro: "Six bottles. Three ranges. One job.",
  ask: "Thirsty yet?",
  side: "Chilled. Smart. Hydrated.",
  bottles: ["pink-guava", "peach-passion", "zero-edition"],
};
