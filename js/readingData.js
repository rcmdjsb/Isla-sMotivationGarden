// Wisdom, research-backed reading facts, milestones, and procedural cat lore for Isla's Cat Clearing

export const MOMMA_CAT_INTRO = {
  name: "Momma Aurelia",
  title: "Wise Keeper of the Clearing",
  greeting:
    "Welcome to your meadow, dear Isla. Pull up a patch of clover and listen to the harp for a moment...",
  invitation:
    "Every single time you finish a book, come right back here and tell me about it. The music of your story will call a brand-new, one-of-a-kind cat out of the sunlit grass to live in your clearing forever! You can walk up and click any cat anytime to remember its name and the book you read together.",
  video: {
    badge: "Watch Video",
    icon: "🎬",
    stat: "Kid-Friendly Reading Video",
    headline: "Why Reading Is a Magical Superpower for Kids",
    body: "Press play to watch a fun video with Momma Aurelia about how every book grows your brain, vocabulary, and imagination!",
    youtubeId: "GhxZymArP4E",
    title: "Benefits of Reading | Why is Reading Important for Children",
    source: "No More Blank Pages Kids (YouTube)",
  },
};

export const AUNTIE_CAT_INTRO = {
  name: "Auntie Juniper",
  title: "Keeper of the Quiet Pond",
  greeting:
    "Well hello there, adventurous Isla! Come sit by the water with me for a spell. Do you know the greatest secret of every brave explorer and clever cat?",
  promise:
    "Focus is a real-life superpower—and reading is the very best way to train it! Every time you settle in with a story, you build a calmer, sharper, stronger mind. Plus, every 10 books you read lets you release a magical Special Fish right into our pond!",
  video: {
    badge: "Watch Video",
    icon: "🎬",
    stat: "Focus Superpower Story Video",
    headline: "Focus Is My Superpower!",
    body: "Press play beside the quiet pond to watch a story about turning focus into your very own superpower!",
    youtubeId: "8r6XUM0ZOgE",
    title: "Focus Is My Superpower — Children's Book Video by Alicia Ortego",
    source: "Alicia Ortego (Official Author Channel on YouTube)",
  },
};

export const FOCUS_SUPERPOWER_CARDS = [
  {
    id: "superpower",
    icon: "🎯",
    badge: "Your Superpower",
    stat: "Focus = Real-Life Superpower",
    headline: "Aiming your attention is rarer—and stronger—than magic",
    body:
      "Watch how a cat sits totally still beside the pond, spotting a single shiny ripple before the perfect pounce. Today's world is full of buzzing, blinking screens that tug your attention everywhere—so learning to stay with ONE book gives you a genuine superpower!",
    highlights: [
      "Deep focus helps you notice tiny clues and details other people rush past",
      "A focused mind lets you finish hard puzzles, art projects, and big adventures",
      "The best readers aren't born focused—they train their focus one fun page at a time!",
    ],
    source: "Cognitive Attention & Deep Reading Research (Maryanne Wolf, Tufts/UCLA)",
  },
  {
    id: "muscle",
    icon: "💪",
    badge: "Focus Muscle",
    stat: "5 min → 10 min → 20 min",
    headline: "Reading literally trains your brain's focus muscle",
    body:
      "Unlike short videos that flash a new picture every 2 seconds, a book asks your brain to hold the whole adventure together inside your imagination. Neuroscientists found that reading strengthens the prefrontal cortex—your brain's 'captain' for focus and self-control!",
    chart: [
      { label: "Week 1 (5 min)", value: "Warming up!", pct: 35, highlight: false },
      { label: "Week 3 (12 min)", value: "Getting steady!", pct: 68, highlight: false },
      { label: "Habit (20 min)", value: "Deep Focus Superpower!", pct: 100, highlight: true },
    ],
    source: "Developmental Neuroscience of Sustained Attention & Reading Practice",
  },
  {
    id: "trick",
    icon: "🌊",
    badge: "Pond Ripple Trick",
    stat: "Just 2 Pages to Start",
    headline: "Auntie Juniper's secret for wiggly-brain days",
    body:
      "Even the wisest cats get restless paws sometimes! When it feels hard to settle down and read, try my Pond Ripple Trick: take 3 slow belly breaths, picture the water going smooth and glassy, and promise yourself you'll read just TWO pages.",
    highlights: [
      "Step 1: Pick a cozy spot away from noisy screens—just like this quiet pond",
      "Step 2: Take 3 slow breaths until your thoughts feel calm like still water",
      "Step 3: Read just 2 pages—once the adventure starts, your focus clicks right in!",
    ],
    source: "Mindful Reading & Attention Reset Strategies for Young Readers",
  },
  {
    id: "adventurers",
    icon: "🧭",
    badge: "Explorer Brain",
    stat: "Built for Big Adventures",
    headline: "Every real-world explorer relies on focus",
    body:
      "Wildlife trackers, astronauts, deep-sea divers, and storybook heroes all share one trait: they can tune out distractions and stay locked on their mission. Every book you read makes your adventurous spirit even braver and wiser!",
    highlights: [
      "Strong focus makes learning new sports, music, and science way faster",
      "Reading builds patience—helping you stay cool when an adventure gets tricky",
      "Start with illustrated adventures or graphic novels—every single page counts!",
    ],
    source: "Executive Function & Long-Term Learning Studies",
  },
];

export const READING_DATA_CARDS = [
  {
    id: "words",
    icon: "✨",
    badge: "Word Magic",
    stat: "1.8 Million Words / Year",
    headline: "Just 20 minutes a day unlocks a universe of words",
    body:
      "Researchers found that kids who read for 20 minutes a day hear and see about 1,800,000 words every single year! Kids who read 5 minutes a day see about 282,000 words, and 1 minute a day is only 8,000 words. Every page quietly fills your mind with sparkling new words.",
    chart: [
      { label: "20 min / day", value: "1,800,000 words", pct: 100, highlight: true },
      { label: "5 min / day", value: "282,000 words", pct: 22, highlight: false },
      { label: "1 min / day", value: "8,000 words", pct: 5, highlight: false },
    ],
    source: "Based on reading volume studies by Nagy, Herman & Shaywitz",
  },
  {
    id: "brain",
    icon: "🧠",
    badge: "Brain Superpower",
    stat: "Stronger Brain Pathways",
    headline: "Reading literally grows and wires your brain",
    body:
      "Brain scans (fMRI) at Emory University showed that reading a great story strengthens connections in the parts of your brain for language, memory, and imagination—and that glowing boost lasts for days even after you close the book!",
    highlights: [
      "Builds stronger neural 'bridges' between left and right brain regions",
      "Sharpens focus and deep concentration like training a superpower",
      "Boosts creativity because your brain paints every scene like a movie",
    ],
    source: "Emory University Neuroscience & Reading Connectivity Study",
  },
  {
    id: "calm",
    icon: "🌿",
    badge: "Peaceful Heart",
    stat: "68% Less Stress in 6 Minutes",
    headline: "Six minutes with a book calms your whole body",
    body:
      "A study from the University of Sussex found that reading for just 6 minutes lowered stress levels by up to 68%—slowing heart rates and relaxing muscles even faster than listening to music, sipping tea, or going for a walk!",
    chart: [
      { label: "Reading (6 min)", value: "68% calmer", pct: 68, highlight: true },
      { label: "Listening to music", value: "61% calmer", pct: 61, highlight: false },
      { label: "A cup of warm tea", value: "54% calmer", pct: 54, highlight: false },
      { label: "Taking a walk", value: "42% calmer", pct: 42, highlight: false },
    ],
    source: "University of Sussex Mindlab Cognitive Neuropsychology Study",
  },
  {
    id: "empathy",
    icon: "💛",
    badge: "Kindness & Courage",
    stat: "A Thousand Lives Lived",
    headline: "Stories help you understand hearts and minds",
    body:
      "Psychologists call reading fiction a 'flight simulator for empathy.' When you step inside a character's shoes, you practice understanding feelings, solving tricky problems, and being braver and kinder in real life too.",
    highlights: [
      "Readers score higher on empathy and understanding others' perspectives",
      "Meeting brave heroes in books helps you feel braver in new situations",
      "Kids who read for fun do better across every school subject—even math!",
    ],
    source: "Mar & Oatley (Empathy & Narrative Fiction); Institute of Education Cohort Study",
  },
];

export const READING_MILESTONES = [
  { books: 0, title: "Meadow Newcomer", emoji: "🌱", note: "Log your first book to welcome your very first cat!" },
  { books: 1, title: "Clover Reader", emoji: "🍀", note: "Your clearing has come alive with its first furry friend!" },
  { books: 3, title: "Sunbeam Storyteller", emoji: "☀️", note: "Three books! A tiny cozy pride is gathering around the harp." },
  { books: 5, title: "Blossom Bookworm", emoji: "🌸", note: "Five stories strong! The meadow wildflowers bloom brighter for you." },
  { books: 10, title: "Starlight Keeper", emoji: "🌟", note: "Ten whole books! Momma Aurelia plays a special melody in your honor." },
  { books: 20, title: "Grand Cat Librarian", emoji: "👑", note: "Twenty books! You have built a legendary sanctuary of stories." },
  { books: 50, title: "Mythic Meadow Sage", emoji: "✨", note: "Fifty books! Your mind holds whole worlds." },
];

export function getMilestone(bookCount) {
  let current = READING_MILESTONES[0];
  let next = READING_MILESTONES[1] || null;
  for (let i = 0; i < READING_MILESTONES.length; i++) {
    if (bookCount >= READING_MILESTONES[i].books) {
      current = READING_MILESTONES[i];
      next = READING_MILESTONES[i + 1] || null;
    }
  }
  return { current, next };
}

export const WHIMSICAL_CAT_NAMES = [
  "Clover", "Pippin", "Mochi", "Marigold", "Bramble", "Willow",
  "Juniper", "Biscuit", "Nimbus", "Maple", "Hazel", "Fig",
  "Pebble", "Buttercup", "Thistle", "Cinnamon", "Starlight", "Wren",
  "Acorn", "Poppy", "Nutmeg", "Meadow", "Cricket", "Honeydew",
  "Truffle", "Sage", "Dandelion", "Misty", "Lark", "Velvet",
  "Sorrel", "Waffle", "Saffron", "Oatmeal", "Petal", "Chai",
  "Fern", "Bumble", "Kestrel", "Clementine", "Muffin", "Dewdrop",
];

export const CAT_BREEDS = [
  {
    id: "maine-coon",
    label: "Maine Coon",
    emoji: "🦁",
    tagline: "Big majestic fluff with lynx ear tufts & lion mane",
    scaleMult: 1.18,
    bodyLength: 1.14,
    chonkMult: 1.06,
    legLength: 1.1,
    headScale: [1.06, 0.96, 1.05],
    earStyle: "tufted",
    earSize: 1.22,
    tailStyle: "plume",
    fluffRuff: true,
    snubFace: false,
    preferredPatterns: ["tabby-stripes", "marbled", "mitted", "calico"],
  },
  {
    id: "scottish-fold",
    label: "Scottish Fold",
    emoji: "🦉",
    tagline: "Round owl-like face with adorable folded-down ears",
    scaleMult: 0.98,
    bodyLength: 0.94,
    chonkMult: 1.1,
    legLength: 0.92,
    headScale: [1.16, 1.04, 1.02],
    earStyle: "folded",
    earSize: 0.95,
    tailStyle: "plush",
    fluffRuff: false,
    snubFace: false,
    preferredPatterns: ["solid-shimmer", "tabby-stripes", "bicolor", "mitted"],
  },
  {
    id: "siamese",
    label: "Siamese",
    emoji: "👑",
    tagline: "Sleek elegant build with tall flared ears & whip tail",
    scaleMult: 1.0,
    bodyLength: 1.12,
    chonkMult: 0.82,
    legLength: 1.16,
    headScale: [0.94, 0.95, 1.12],
    earStyle: "tall",
    earSize: 1.32,
    tailStyle: "slender",
    fluffRuff: false,
    snubFace: false,
    preferredPatterns: ["colorpoint", "mitted", "solid-shimmer"],
  },
  {
    id: "persian",
    label: "Persian",
    emoji: "☁️",
    tagline: "Cloud-like plush fluffball with tiny ears & button nose",
    scaleMult: 1.04,
    bodyLength: 0.9,
    chonkMult: 1.24,
    legLength: 0.84,
    headScale: [1.18, 1.04, 0.9],
    earStyle: "tiny",
    earSize: 0.72,
    tailStyle: "bottle-brush",
    fluffRuff: true,
    snubFace: true,
    preferredPatterns: ["solid-shimmer", "calico", "bicolor", "tortie"],
  },
  {
    id: "munchkin",
    label: "Munchkin",
    emoji: "🐾",
    tagline: "Playful tiny short legs with a long cozy body",
    scaleMult: 0.92,
    bodyLength: 1.16,
    chonkMult: 1.04,
    legLength: 0.54,
    headScale: [1.06, 0.98, 0.98],
    earStyle: "classic",
    earSize: 1.04,
    tailStyle: "upright",
    fluffRuff: false,
    snubFace: false,
    preferredPatterns: ["tuxedo", "tabby-stripes", "calico", "mitted", "bicolor"],
  },
  {
    id: "bengal",
    label: "Bengal",
    emoji: "🐆",
    tagline: "Athletic mini-leopard with sleek wild spots & rings",
    scaleMult: 1.06,
    bodyLength: 1.14,
    chonkMult: 0.9,
    legLength: 1.16,
    headScale: [1.0, 0.92, 1.08],
    earStyle: "rounded",
    earSize: 0.98,
    tailStyle: "thick-ringed",
    fluffRuff: false,
    snubFace: false,
    preferredPatterns: ["spotted", "marbled", "tabby-stripes"],
  },
  {
    id: "ragdoll",
    label: "Ragdoll",
    emoji: "🎀",
    tagline: "Gentle silky giant with fluffy cloud chest & sweeping tail",
    scaleMult: 1.13,
    bodyLength: 1.08,
    chonkMult: 1.12,
    legLength: 1.02,
    headScale: [1.1, 1.0, 1.0],
    earStyle: "classic",
    earSize: 1.02,
    tailStyle: "plume",
    fluffRuff: true,
    snubFace: false,
    preferredPatterns: ["colorpoint", "mitted", "bicolor"],
  },
  {
    id: "sphynx",
    label: "Sphynx",
    emoji: "🦇",
    tagline: "Velvety sleek build with huge bat ears & bright eyes",
    scaleMult: 0.96,
    bodyLength: 1.06,
    chonkMult: 0.8,
    legLength: 1.12,
    headScale: [0.95, 0.96, 1.06],
    earStyle: "bat",
    earSize: 1.52,
    tailStyle: "curled-tip",
    fluffRuff: false,
    snubFace: false,
    preferredPatterns: ["solid-shimmer", "colorpoint", "bicolor", "spotted"],
  },
  {
    id: "bobtail",
    label: "American Bobtail",
    emoji: "🐇",
    tagline: "Adventurous woodland explorer with a fluffy pom-pom tail",
    scaleMult: 1.05,
    bodyLength: 1.0,
    chonkMult: 1.08,
    legLength: 1.04,
    headScale: [1.08, 0.98, 1.02],
    earStyle: "tufted",
    earSize: 1.08,
    tailStyle: "bobtail",
    fluffRuff: true,
    snubFace: false,
    preferredPatterns: ["tabby-stripes", "spotted", "calico", "tortie", "marbled"],
  },
  {
    id: "british-shorthair",
    label: "British Shorthair",
    emoji: "🧸",
    tagline: "Plush teddy-bear cat with chubby cheeks & cozy grin",
    scaleMult: 1.04,
    bodyLength: 0.95,
    chonkMult: 1.18,
    legLength: 0.92,
    headScale: [1.18, 1.04, 1.0],
    earStyle: "rounded",
    earSize: 0.86,
    tailStyle: "plush",
    fluffRuff: false,
    snubFace: false,
    preferredPatterns: ["solid-shimmer", "tuxedo", "tabby-stripes", "bicolor", "mitted"],
  },
];

export const COAT_PATTERNS = [
  { id: "tabby-stripes", label: "Tiger Tabby Stripes" },
  { id: "spotted", label: "Leopard Rosettes" },
  { id: "calico", label: "Sunny Calico Patches" },
  { id: "tuxedo", label: "Classic Tuxedo & Socks" },
  { id: "colorpoint", label: "Toasted Colorpoint" },
  { id: "bicolor", label: "Cow-Spot Bicolor" },
  { id: "tortie", label: "Tortoiseshell Swirl" },
  { id: "marbled", label: "Cinnamon-Roll Marbled" },
  { id: "mitted", label: "Snowshoe Mitted" },
  { id: "solid-shimmer", label: "Velvet Star-Locket" },
];

export const COAT_STYLES = [
  { id: "ginger-tabby", label: "Ginger Marmalade", primary: "#e58a43", secondary: "#f9dfc0", stripes: "#a84b18", patch: "#c75d24", nose: "#e6858a" },
  { id: "tuxedo", label: "Midnight Ink", primary: "#292d38", secondary: "#faf8f4", stripes: "#151821", patch: "#495066", nose: "#e89ca3" },
  { id: "calico", label: "Sunny Calico", primary: "#f9f5ee", secondary: "#e6843c", stripes: "#b55a24", patch: "#363137", nose: "#f09aa0" },
  { id: "siamese", label: "Toasted Cream", primary: "#f4e7d2", secondary: "#5a4133", stripes: "#6e4e3d", patch: "#4a3328", points: true, nose: "#5d473a" },
  { id: "silver-tabby", label: "Moonlit Silver", primary: "#b8c3cf", secondary: "#f0f4f8", stripes: "#596575", patch: "#738091", nose: "#d88d94" },
  { id: "cloud-white", label: "Cloud-Soft White", primary: "#faf8f4", secondary: "#f5dde3", stripes: "#d6ccd2", patch: "#c7b9b0", nose: "#f2a4ae" },
  { id: "midnight", label: "Starry Blue-Slate", primary: "#4c5a73", secondary: "#d5e0f0", stripes: "#2a3345", patch: "#313c4f", nose: "#68627a" },
  { id: "lavender", label: "Dreamy Lilac", primary: "#bfb3cf", secondary: "#f2ebfa", stripes: "#7e6e94", patch: "#9886b0", nose: "#d89aa8" },
  { id: "cinnamon", label: "Warm Cinnamon", primary: "#ab6640", secondary: "#eed4bb", stripes: "#69381e", patch: "#874a2a", nose: "#c97b74" },
  { id: "cream", label: "Honey Buttercream", primary: "#f3d595", secondary: "#fff8e6", stripes: "#c99642", patch: "#dbab56", nose: "#eb9c98" },
  { id: "tortie", label: "Autumn Espresso", primary: "#423432", secondary: "#e48c3e", stripes: "#261d1c", patch: "#d1a34b", nose: "#7a534c" },
  { id: "peach", label: "Blossom Peach", primary: "#f2b08d", secondary: "#fff1e6", stripes: "#cf7851", patch: "#e0906c", nose: "#ee8f99" },
  { id: "golden-bengal", label: "Golden Leopard", primary: "#dfa352", secondary: "#fff0cc", stripes: "#6e3f16", patch: "#9e5c22", nose: "#cc7a68" },
  { id: "snow-lynx", label: "Frosted Snow-Lynx", primary: "#e4ebf0", secondary: "#7b8999", stripes: "#606e7d", patch: "#9aa8b8", points: true, nose: "#b58b92" },
];

export const EYE_COLORS = [
  { id: "emerald", label: "Emerald Green", color: "#3aa66b" },
  { id: "amber", label: "Honey Amber", color: "#e59a28" },
  { id: "sapphire", label: "Sky Sapphire", color: "#4e9ae6" },
  { id: "gold", label: "Sunbeam Gold", color: "#e8c43a" },
  { id: "teal", label: "Meadow Teal", color: "#3ba89c" },
  { id: "violet", label: "Storybook Violet", color: "#8e72d8" },
];

export const ACCESSORIES = [
  { id: "flower-crown", label: "a daisy flower crown" },
  { id: "scarf", label: "a cozy knitted scarf" },
  { id: "glasses", label: "tiny golden reading spectacles" },
  { id: "bowtie", label: "a dapper ribbon bowtie" },
  { id: "bell-collar", label: "a chiming golden bell collar" },
  { id: "wizard-hat", label: "a miniature starry reading cap" },
  { id: "leaf-sprout", label: "a lucky meadow clover sprout" },
  { id: "none", label: "soft sunlit whiskers" },
];

export const PERSONALITIES = [
  "loves curling up in sunbeams while listening to Momma Aurelia's harp",
  "chases golden butterflies between the daisies and clover",
  "purrs softly whenever Isla walks by with a new adventure in mind",
  "keeps a cozy watch over the wildflowers and stepping stones",
  "dreams of dragons, castles, and secret garden doorways",
  "gently twitches its ears whenever someone turns a page",
  "pads softly around the clearing looking for the warmest patch of grass",
  "watches the drifting clouds and invents stories about every single one",
];

// Simple deterministic string hash so the same book title inspires a consistent default look
export function hashString(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function suggestCatName(bookTitle = "", existingNames = []) {
  const taken = new Set(existingNames.map((n) => n.toLowerCase()));
  const pool = WHIMSICAL_CAT_NAMES.filter((n) => !taken.has(n.toLowerCase()));
  const list = pool.length > 0 ? pool : WHIMSICAL_CAT_NAMES;
  const seed = bookTitle.trim() ? hashString(bookTitle.trim().toLowerCase() + Math.random()) : Math.floor(Math.random() * 10000);
  return list[seed % list.length];
}

/**
 * Resolves breed, pattern, and coat objects for both newly created cats
 * and legacy saved cats that pre-date breeds/patterns.
 */
export function resolveCatAppearance(traits = {}, fallbackSeed = "cat") {
  const seed = hashString(String(fallbackSeed || traits.coatId || "cat"));
  const coat = COAT_STYLES.find((c) => c.id === traits.coatId) || COAT_STYLES[seed % COAT_STYLES.length];
  const breed =
    CAT_BREEDS.find((b) => b.id === traits.breedId) ||
    CAT_BREEDS[seed % CAT_BREEDS.length];

  let pattern = COAT_PATTERNS.find((p) => p.id === traits.patternId);
  if (!pattern) {
    if (coat.id === "calico") pattern = COAT_PATTERNS.find((p) => p.id === "calico");
    else if (coat.id === "tuxedo") pattern = COAT_PATTERNS.find((p) => p.id === "tuxedo");
    else if (coat.id === "siamese" || coat.points) pattern = COAT_PATTERNS.find((p) => p.id === "colorpoint");
    else if (coat.id === "tortie") pattern = COAT_PATTERNS.find((p) => p.id === "tortie");
    else if (coat.id === "golden-bengal") pattern = COAT_PATTERNS.find((p) => p.id === "spotted");
    else pattern = COAT_PATTERNS[(seed >>> 3) % COAT_PATTERNS.length];
  }
  return { breed, pattern: pattern || COAT_PATTERNS[0], coat };
}

export function generateCatTraits(seedValue, recentBreedIds = []) {
  const s = typeof seedValue === "number" ? (seedValue >>> 0) : hashString(String(seedValue));

  // Avoid repeating the most recently added breed(s) so Isla gets exciting variety!
  const recentSet = new Set(recentBreedIds.slice(-3));
  const freshBreeds = CAT_BREEDS.filter((b) => !recentSet.has(b.id));
  const breedPool = freshBreeds.length > 0 ? freshBreeds : CAT_BREEDS;
  const breed = breedPool[s % breedPool.length];

  // 70% chance to pick one of this breed's signature coat patterns, 30% wild storybook surprise!
  const patternRoll = (s >>> 5) % 10;
  let patternId;
  if (patternRoll < 7 && breed.preferredPatterns?.length) {
    patternId = breed.preferredPatterns[(s >>> 8) % breed.preferredPatterns.length];
  } else {
    patternId = COAT_PATTERNS[(s >>> 8) % COAT_PATTERNS.length].id;
  }

  // Pick a harmonious coat color palette for the chosen pattern
  let coat;
  if (patternId === "colorpoint") {
    const pointCoats = COAT_STYLES.filter((c) => ["siamese", "snow-lynx", "cream", "lavender", "cloud-white"].includes(c.id));
    coat = pointCoats[(s >>> 11) % pointCoats.length];
  } else if (patternId === "spotted") {
    const spotCoats = COAT_STYLES.filter((c) => ["golden-bengal", "silver-tabby", "cinnamon", "ginger-tabby", "snow-lynx", "cream"].includes(c.id));
    coat = spotCoats[(s >>> 11) % spotCoats.length];
  } else if (patternId === "calico") {
    const calCoats = COAT_STYLES.filter((c) => ["calico", "cloud-white", "cream", "peach"].includes(c.id));
    coat = calCoats[(s >>> 11) % calCoats.length];
  } else if (patternId === "tuxedo") {
    const tuxCoats = COAT_STYLES.filter((c) => ["tuxedo", "midnight", "silver-tabby", "cinnamon", "tortie"].includes(c.id));
    coat = tuxCoats[(s >>> 11) % tuxCoats.length];
  } else if (patternId === "tortie") {
    const tortCoats = COAT_STYLES.filter((c) => ["tortie", "cinnamon", "midnight", "ginger-tabby"].includes(c.id));
    coat = tortCoats[(s >>> 11) % tortCoats.length];
  } else {
    coat = COAT_STYLES[(s >>> 11) % COAT_STYLES.length];
  }

  // Siamese & Ragdolls lean toward vivid sapphire/teal eyes, others full spectrum
  let eye;
  if ((breed.id === "siamese" || breed.id === "ragdoll") && ((s >>> 14) % 3 !== 0)) {
    eye = EYE_COLORS.find((e) => e.id === "sapphire") || EYE_COLORS[2];
  } else {
    eye = EYE_COLORS[(s >>> 14) % EYE_COLORS.length];
  }

  const accessory = ACCESSORIES[(s >>> 17) % ACCESSORIES.length];
  const personality = PERSONALITIES[(s >>> 20) % PERSONALITIES.length];
  const scale = 0.92 + ((s >>> 22) % 16) / 100; // 0.92 to 1.07 (multiplied by breed.scaleMult)
  const chonk = 0.95 + ((s >>> 25) % 12) / 100; // 0.95 to 1.06 (multiplied by breed.chonkMult)
  const accentColors = ["#d95d67", "#4f9d8c", "#7c6bc4", "#e39b3b", "#e07aa0", "#4b8ec8"];
  const accentColor = accentColors[(s >>> 27) % accentColors.length];
  const oddEye = ((s >>> 29) % 8) === 0;
  return {
    breedId: breed.id,
    patternId,
    coatId: coat.id,
    eyeId: eye.id,
    accessoryId: accessory.id,
    accentColor,
    personality,
    scale: Number(scale.toFixed(2)),
    chonk: Number(chonk.toFixed(2)),
    oddEye,
  };
}
