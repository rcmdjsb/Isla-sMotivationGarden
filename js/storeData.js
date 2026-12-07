// Paw Points & Cozy Cat Store catalog for Isla's Cat Clearing

export const POINTS_PER_BOOK = 50;

export const STORE_ITEMS = [
  // HATS & HEADWEAR (slot: "hat")
  {
    id: "hat-flower-crown",
    category: "hat",
    name: "Daisy Flower Crown",
    emoji: "🌸",
    price: 25,
    description: "A sunny ring of woven meadow daisies and blossoms.",
    color: "#ffd966",
  },
  {
    id: "hat-glasses",
    category: "hat",
    name: "Golden Reading Specs",
    emoji: "👓",
    price: 30,
    description: "Tiny round golden spectacles just like Momma Aurelia's!",
    color: "#e6b84c",
  },
  {
    id: "hat-wizard",
    category: "hat",
    name: "Starry Wizard Hat",
    emoji: "🧙‍♀️",
    price: 35,
    description: "A magical pointed cap shimmering with gold starlight.",
    color: "#6b5bc2",
  },
  {
    id: "hat-royal-crown",
    category: "hat",
    name: "Golden Storybook Crown",
    emoji: "👑",
    price: 40,
    description: "A gleaming miniature crown studded with emerald & ruby gems.",
    color: "#f2c144",
  },
  {
    id: "hat-explorer",
    category: "hat",
    name: "Explorer Adventure Hat",
    emoji: "🤠",
    price: 45,
    description: "A brave safari-explorer sun hat ready for wild quests!",
    color: "#b57c47",
  },
  {
    id: "hat-sprout",
    category: "hat",
    name: "Lucky Clover Sprout",
    emoji: "🍀",
    price: 20,
    description: "A bouncy green meadow clover perched right on top.",
    color: "#58b853",
  },

  // COLLARS & COZY WEAR (slot: "collar")
  {
    id: "collar-bowtie",
    category: "collar",
    name: "Dapper Ribbon Bowtie",
    emoji: "🎀",
    price: 20,
    description: "A bright berry-rose silk bowtie for fancy storytime.",
    color: "#d95d7a",
  },
  {
    id: "collar-bell",
    category: "collar",
    name: "Golden Bell Collar",
    emoji: "🔔",
    price: 25,
    description: "A soft teal velvet collar with a shiny golden jingle bell.",
    color: "#3f9c8f",
  },
  {
    id: "collar-scarf",
    category: "collar",
    name: "Cozy Meadow Scarf",
    emoji: "🧣",
    price: 30,
    description: "A warm hand-knitted autumn scarf for breezy adventures.",
    color: "#d96b43",
  },
  {
    id: "collar-cape",
    category: "collar",
    name: "Starlight Hero Cape",
    emoji: "⭐",
    price: 50,
    description: "A swooping midnight-blue adventure cape with a golden clasp!",
    color: "#3a56a8",
  },

  // SPECIAL CAT FOOD & TREATS (category: "food")
  {
    id: "food-salmon",
    category: "food",
    name: "Golden Salmon Bites",
    emoji: "🐟",
    price: 15,
    description: "Crispy wild-caught salmon nibbles that make cats leap with joy!",
    reaction: "crunches the Golden Salmon Bites and does a happy backflip!",
  },
  {
    id: "food-cream",
    category: "food",
    name: "Warm Honey Cream Bowl",
    emoji: "🥛",
    price: 15,
    description: "A cozy saucer of sweet clover-blossom cream.",
    reaction: "laps up the Warm Honey Cream Bowl with loud purrs!",
  },
  {
    id: "food-cookies",
    category: "food",
    name: "Catnip Star Cookies",
    emoji: "🍪",
    price: 20,
    description: "Star-shaped meadow cookies baked fresh near the blossom arch.",
    reaction: "munches the Catnip Star Cookies and chases golden sparkles!",
  },
  {
    id: "food-cake",
    category: "food",
    name: "Royal Fish Cake",
    emoji: "🎂",
    price: 35,
    description: "A three-tier celebration feast topped with a tiny salmon star!",
    reaction: "feasts on the Royal Fish Cake and purrs like a tiny engine!",
  },
];

export function getStoreItem(itemId) {
  return STORE_ITEMS.find((item) => item.id === itemId) || null;
}
