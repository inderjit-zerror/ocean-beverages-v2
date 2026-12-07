export const siteConfig = {
  name: "O’cean Beverages",
  description:
    "Fruit drinks with vitamins and electrolytes, and wellness water with a plus. Smarter hydration that keeps your day moving, delivered chilled in minutes.",
  url: "https://localhost:3000",
  locale: "en_IN",
  language: "en-IN",
  ogImage: "/og.png",
  keywords: [
    "O’cean Beverages",
    "fruit drink with electrolytes",
    "vitamin fruit drink",
    "zero sugar fruit drink",
    "wellness water",
  ],
  // Placeholder contact details carried over from the current site: replace before launch.
  contact: {
    phone: "+91 123456789",
    email: "Supportemail@gmail.com",
  },
  address: {
    street: "",
    city: "",
    state: "",
    postalCode: "",
    country: "IN",
  },
  socials: {
    facebook: "#",
    instagram: "#",
    twitter: "#",
    linkedin: "#",
  },
};

export const siteRoutes = [
  {
    path: "/",
    label: "Home",
    title: "Smarter hydration that keeps your day moving",
    description: siteConfig.description,
    priority: 1,
  },
  {
    path: "/about",
    label: "About",
    title: "About",
    description: "",
    priority: 0.8,
  },
  {
    path: "/contact",
    label: "Contact",
    title: "Contact",
    description: "",
    priority: 0.7,
  },
];
