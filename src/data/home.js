// All homepage content lives here so copy and imagery can change without touching components.

export const ORDER_ANCHOR = "#order";

export const navLinks = [
  { label: "The line-up", href: "#lineup" },
  { label: "Three ranges", href: "#ranges" },
  { label: "Flavours", href: "#flavours" },
  { label: "What’s inside", href: "#inside" },
  { label: "Order in minutes", href: "#order" },
  { label: "Reviews", href: "#reviews" },
];

const img = (src, w, h) => ({ src, w, h });

export const fruit = {
  passion: img("/images/home/passion-fruit.png", 276, 180),
  lime: img("/images/home/lime.png", 415, 415),
  mango: img("/images/home/mango.png", 225, 202),
  guava: img("/images/home/guava.png", 297, 253),
  appleLeft: img("/images/products/apple-left.png", 218, 238),
  appleRight: img("/images/products/apple-right.png", 185, 239),
  strawberry: img("/images/hydration/cta/strawberry.png", 146, 150),
  splash: img("/images/home/splash.png", 904, 845),
};

// "shot" is the flavour's cinematic ad image (portrait 4:5, 4K masters live in /masters-4k).
export const flavours = [
  {
    id: "peach-passion",
    shot: "/images/cinematic/peach.jpg",
    studio: ["#ff9460", "#6e1f06"],
    index: "01",
    range: "Fruit Drink",
    name: "Peach & Passion",
    title: ["Peach", "& Passion"],
    line: "Ripe peach up front, a tangy passion fruit finish. The one people call their new obsession.",
    facts: ["Vitamins B3 · B5 · B7", "Electrolytes", "12% fruit juice"],
    bottles: [{ ...img("/images/home/bottle-peach.png", 348, 736) }],
    fruits: [],
    bg: "#ffe1d0",
    accent: "#ee6a3d",
    ink: "#012169",
    tab: "#f28a5c",
  },
  {
    id: "mango-passion",
    shot: "/images/cinematic/mango.jpg",
    studio: ["#ffcc2e", "#7a4800"],
    index: "02",
    range: "Fruit Drink",
    name: "Mango & Passion",
    title: ["Mango", "& Passion"],
    line: "Tastes like actual mango, not candy. Sunny, light and gone from the office fridge by Wednesday.",
    facts: ["Vitamins B3 · B5 · B7", "Electrolytes", "6g sugar per 100ml"],
    bottles: [{ ...img("/images/home/bottle-yellow.png", 301, 606) }],
    fruits: [fruit.mango],
    bg: "#fff0b8",
    accent: "#f2a900",
    ink: "#012169",
    tab: "#f7c531",
  },
  {
    id: "pink-guava",
    shot: "/images/cinematic/guava.jpg",
    studio: ["#9bd94a", "#1f4705"],
    index: "03",
    range: "Fruit Drink",
    name: "Pink Guava",
    title: ["Pink", "Guava"],
    line: "Soft, fragrant, properly guava. The easy swap for your evening soda, and the whole family follows.",
    facts: ["Vitamins B3 · B5 · B7", "Electrolytes", "Real fruit taste"],
    bottles: [{ ...img("/images/products/bottle-guava-framed.png", 538, 1139) }],
    fruits: [fruit.guava],
    bg: "#e2f5cc",
    accent: "#5fae22",
    ink: "#012169",
    tab: "#8ccf4d",
  },
  {
    id: "crispy-apple",
    shot: "/images/cinematic/apple.jpg",
    studio: ["#f5475c", "#58050f"],
    index: "04",
    range: "Fruit Drink",
    name: "Crispy Apple",
    title: ["Crispy", "Apple"],
    line: "Clean, crisp and bright. Like biting into a cold apple on a warm afternoon.",
    facts: ["Vitamins B3 · B5 · B7", "Electrolytes", "Never syrupy"],
    bottles: [{ ...img("/images/products/bottle-apple-framed.png", 565, 1194) }],
    fruits: [fruit.appleLeft],
    bg: "#ffd9dc",
    accent: "#d81f36",
    ink: "#012169",
    tab: "#ef5a6c",
  },
  {
    id: "zero-edition",
    shot: "/images/cinematic/zero.jpg",
    studio: ["#2a66ff", "#010a2b"],
    index: "05",
    range: "Zero Edition",
    name: "Zero Edition",
    title: ["Zero", "Edition"],
    line: "Same fruit flavours, vitamins and electrolytes. No added sugar, just 8 kcal per 100ml.",
    facts: ["No added sugar", "8 kcal per 100ml", "Vitamins + electrolytes"],
    bottles: [{ ...img("/images/home/bottle-zero.png", 228, 478) }],
    fruits: [fruit.mango],
    bg: "#01184d",
    accent: "#fec52e",
    ink: "#ffffff",
    tab: "#3974fd",
    dark: true,
  },
  {
    id: "ocean-plus",
    shot: "/images/cinematic/plus.jpg",
    studio: ["#c3d260", "#374305"],
    index: "06",
    range: "O’cean Plus",
    name: "O’cean Plus",
    title: ["O’cean", "Plus"],
    line: "Wellness water with a functional plus. Lightly flavoured, made for everyday hydration.",
    facts: ["Lemon & Cactus", "Strawberry & Rhubarb", "Lightly flavoured"],
    bottles: [
      { ...img("/images/products/plus/lemon-cactus.png", 166, 308) },
      { ...img("/images/products/plus/strawberry-rhubarb.png", 166, 300) },
    ],
    fruits: [fruit.lime],
    bg: "#edf2d8",
    accent: "#7f9224",
    ink: "#012169",
    tab: "#a9bb4a",
  },
];

// Scroll-filled manifesto. Strings are words; objects are inline picture "pills".
export const manifesto = [
  "Water is only half the story.",
  { pill: "/images/cinematic/runner.jpg", alt: "" },
  "Electrolytes decide where your water goes. O’cean adds them, plus vitamins B3, B5 and B7,",
  { pill: "/images/cinematic/friends.jpg", alt: "" },
  "so every sip actually works. Real fruit taste, never syrupy. Chilled, light and made for days that don’t slow down.",
];

export const ranges = [
  {
    id: "fruit-drink",
    tag: "Range 01",
    name: "Fruit Drink",
    copy: "Fruit flavours with added vitamins and electrolytes. Lighter and more refreshing than a juice, at 6g sugar per 100ml.",
  },
  {
    id: "zero-edition",
    tag: "Range 02",
    name: "Zero Edition",
    copy: "Everything you like about the Fruit Drink with no added sugar, and just 8 kcal per 100ml.",
  },
  {
    id: "ocean-plus",
    tag: "Range 03",
    name: "O’cean Plus",
    copy: "Our wellness water: lightly flavoured, with a functional plus, built for everyday hydration.",
  },
];

export const insideCards = [
  {
    figure: "B3·B5·B7",
    label: "Added B vitamins",
    copy: "Three B vitamins in every Fruit Drink and Zero Edition bottle.",
    bg: "#012169",
    ink: "#ffffff",
    accent: "#fec52e",
    art: fruit.passion,
  },
  {
    figure: "E+",
    label: "Electrolytes",
    copy: "They decide where your water goes, so the sip does more than wet your lips.",
    bg: "#fec52e",
    ink: "#012169",
    accent: "#012169",
    art: fruit.lime,
  },
  {
    figure: "6g",
    label: "Sugar per 100ml",
    copy: "Lighter and more refreshing than a juice. Fruity, never syrupy.",
    bg: "#d5f0f7",
    ink: "#012169",
    accent: "#0241ce",
    art: fruit.guava,
  },
  {
    figure: "12%",
    label: "Fruit juice",
    copy: "Real fruit in the mix, which is why mango tastes like mango.",
    bg: "#ffe1d0",
    ink: "#012169",
    accent: "#ee6a3d",
    art: fruit.mango,
  },
  {
    figure: "0",
    label: "Added sugar in Zero Edition",
    copy: "Same flavours, vitamins and electrolytes at 8 kcal per 100ml.",
    bg: "#0241ce",
    ink: "#ffffff",
    accent: "#fec52e",
    art: fruit.strawberry,
  },
];

// Callouts around the bottle. `top` is the position along the bottle height.
export const anatomy = [
  { side: "left", top: "6%", title: "Flavour-coded cap", copy: "Orange for peach, yellow for mango, green for guava, red for apple." },
  { side: "right", top: "24%", title: "Embossed shoulder", copy: "The o’cean mark, pressed into the bottle itself." },
  { side: "left", top: "40%", title: "The electrolyte band", copy: "Fruit flavours, electrolytes and B vitamins, called out up front." },
  { side: "right", top: "55%", title: "B3 · B5 · B7", copy: "Added vitamins listed plainly, no small-print hunting." },
  { side: "left", top: "74%", title: "12% fruit juice", copy: "Real fruit in a ready-to-serve drink." },
];

export const retailers = [
  { name: "Blinkit", href: "https://blinkit.com", logo: "/images/retailers/blinkit.svg", w: 2896, h: 765, tint: "#f8cb46" },
  { name: "Swiggy Instamart", href: "https://www.swiggy.com/instamart", logo: "/images/retailers/swiggy-icon.png", w: 72, h: 72, tint: "#ffe8dc", label: "Swiggy Instamart" },
  { name: "Zepto", href: "https://www.zeptonow.com", logo: "/images/retailers/zepto.svg", w: 90, h: 30, tint: "#52158f", dark: true },
  { name: "Flipkart Minutes", href: "https://www.flipkart.com", logo: "/images/retailers/flipkart-minutes.png", w: 876, h: 294, tint: "#2874f0", dark: true },
  { name: "JioMart", href: "https://www.jiomart.com", logo: "/images/retailers/jiomart.svg", w: 99, h: 32, tint: "#0078ad", dark: true },
];

/*
  Reviews slider. "flavour" picks the cinematic shot shown behind the card.
  "headline" is a short pull-quote lifted from the customer's own words.
  Set "image" (portrait, about 4:5) to show a photo instead, or "video" for a clip.
  Real customer photos belong here once you have them.
*/
export const reviews = [
  {
    name: "Priya S.",
    place: "Bengaluru",
    pick: "Crispy Apple",
    flavour: "crispy-apple",
    headline: "Real fruit taste, never syrupy.",
    quote: "Finally a drink my kids and I both reach for. Real fruit taste, never syrupy. We stock up every single week.",
  },
  {
    name: "Neha K.",
    place: "Delhi",
    pick: "Peach & Passion",
    flavour: "peach-passion",
    headline: "It showed up chilled in 9 minutes.",
    quote: "Ordered on Blinkit and it showed up chilled in 9 minutes. Peach & Passion is my new obsession.",
  },
  {
    name: "Arjun M.",
    place: "Mumbai",
    pick: "Fruit Water",
    flavour: "zero-edition",
    video: "/videos/reviews/bottle-review.mp4",
    headline: "Watch the review.",
    quote: "",
  },
  {
    name: "Rahul D.",
    place: "Pune",
    pick: "Pink Guava",
    flavour: "pink-guava",
    headline: "Swapped my evening soda. Not looking back.",
    quote: "Swapped my evening soda for Pink Guava. Not looking back. My whole family is hooked now.",
  },
  {
    name: "Nikhil R.",
    place: "Hyderabad",
    pick: "Zero Edition",
    flavour: "zero-edition",
    headline: "Zero Edition just works.",
    quote: "My go-to after a workout. Light, properly chilled and no added sugar. Zero Edition just works.",
  },
  {
    name: "Kabir S.",
    place: "Jaipur",
    pick: "Mango & Passion",
    flavour: "mango-passion",
    headline: "Tastes like actual mango, not candy.",
    quote: "Tastes like actual mango, not candy. I keep a few in the office fridge and they never last the week.",
  },
  {
    name: "Rohan V.",
    place: "Ahmedabad",
    pick: "O’cean Plus",
    flavour: "ocean-plus",
    headline: "Lemon & Cactus is so fresh.",
    quote: "Long site visits in the heat, and this is what I grab. Easy to drink, and Lemon & Cactus is so fresh.",
  },
];

// "What's your move?" picker: each moment answers with one flavour id from `flavours`.
export const moments = [
  { id: "workout", label: "Just finished a workout", pick: "zero-edition", reply: "Light, properly chilled and no added sugar. Zero Edition is the one you reach for after the last rep." },
  { id: "desk", label: "Long day at the desk", pick: "mango-passion", reply: "Keep Mango & Passion in the office fridge. Fair warning: it won’t last the week." },
  { id: "heat", label: "Out in the heat all day", pick: "ocean-plus", reply: "O’cean Plus Lemon & Cactus. Easy to drink, lightly flavoured and seriously fresh." },
  { id: "family", label: "Family lunch", pick: "pink-guava", reply: "Pink Guava. Put one on the table and the cola quietly disappears." },
  { id: "evening", label: "Evening wind-down", pick: "peach-passion", reply: "Peach & Passion, cold. Rooftop optional, highly recommended." },
  { id: "snack", label: "Need something crisp", pick: "crispy-apple", reply: "Crispy Apple. Clean, bright and exactly as crisp as it sounds." },
];
