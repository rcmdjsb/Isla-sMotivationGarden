import * as THREE from "three";

// 16 curated book recommendations tailored for an adventurous 3rd-grade girl who isn't a big reader yet.
// Every single YouTube video ID has been verified via YouTube oEmbed.
export const CAT_CONSTELLATIONS = [
  // =========================================================================
  // LOWER HORIZON RING (10 constellations evenly spaced 360° around the sky)
  // =========================================================================
  {
    id: "princess-in-black",
    constellationName: "The Masked Hero Cat",
    shortLabel: "The Princess in Black",
    bookTitle: "The Princess in Black",
    bookAuthor: "Shannon Hale & Dean Hale",
    readingVibe: "Full-Color Action Chapters • Secret Hero",
    adventureHook:
      "Princess Magnolia looks sweet and proper—until her glitter alarm rings! Then she leaps down a secret chute as the ninja-fighting Princess in Black to battle goofy monsters!",
    whyGreatForIsla:
      "Big, colorful artwork on every page and speedy action scenes that feel like watching a cartoon!",
    youtubeId: "-fV5z8ljjmw",
    videoTitle: "The Princess in Black Series — Official Book Trailer (Candlewick Press)",
    starColor: "#ffd1ff",
    nebulaColor: "#a882ff",
    azimuth: -0.32,
    elevation: 0.34,
    distance: 58,
    pose: "leaping",
  },
  {
    id: "zita-spacegirl",
    constellationName: "The Star-Explorer Cat",
    shortLabel: "Zita the Spacegirl",
    bookTitle: "Zita the Spacegirl",
    bookAuthor: "Ben Hatke",
    readingVibe: "Graphic Novel • Intergalactic Quest",
    adventureHook:
      "When her best friend gets whisked away by an alien portal, brave Zita doesn't hesitate—she jumps right after him into a wild galaxy of giant mice, robots, and cosmic monsters!",
    whyGreatForIsla:
      "A thrilling graphic novel told in comic panels—super easy to dive into and impossible to put down!",
    youtubeId: "2FbFjGdhryE",
    videoTitle: "Zita the Spacegirl — Official Book Trailer (First Second Books)",
    starColor: "#9ee8ff",
    nebulaColor: "#58b8ff",
    azimuth: 0.32,
    elevation: 0.34,
    distance: 58,
    pose: "stargazing",
  },
  {
    id: "dragon-masters",
    constellationName: "The Dragon-Rider Cat",
    shortLabel: "Dragon Masters",
    bookTitle: "Dragon Masters: Rise of the Earth Dragon",
    bookAuthor: "Tracey West",
    readingVibe: "Illustrated Fast-Paced Fantasy • Dragons",
    adventureHook:
      "A glowing Dragon Stone chooses kids from across the kingdom to train in a hidden castle and bond with their very own magical dragons!",
    whyGreatForIsla:
      "Made especially for 3rd-grade adventure fans—big text, illustrations on every spread, and cliffhanger chapters!",
    youtubeId: "-g7cwhc7L8U",
    videoTitle: "Dragon Masters — Official Series Trailer (Scholastic)",
    starColor: "#a8ffcb",
    nebulaColor: "#4fd6a0",
    azimuth: 0.94,
    elevation: 0.32,
    distance: 60,
    pose: "winged",
  },
  {
    id: "catstronauts",
    constellationName: "The Moon-Mission Cat",
    shortLabel: "CatStronauts",
    bookTitle: "CatStronauts: Mission Moon",
    bookAuthor: "Drew Brockington",
    readingVibe: "Graphic Novel • Cats in Outer Space",
    adventureHook:
      "When the whole world runs out of power, the bravest team of astronaut cats blasts off in a rocket to build a solar power plant on the Moon!",
    whyGreatForIsla:
      "Cats in spacesuits, hilarious teamwork, and comic panels that fly by from cover to cover!",
    youtubeId: "HHzDWdHxgIY",
    videoTitle: "CatStronauts: Mission Moon — Book Trailer",
    starColor: "#a8e6ff",
    nebulaColor: "#5aa2ff",
    azimuth: 1.57,
    elevation: 0.33,
    distance: 60,
    pose: "pouncing",
  },
  {
    id: "investigators",
    constellationName: "The Spy-Scout Cat",
    shortLabel: "InvestiGators",
    bookTitle: "InvestiGators",
    bookAuthor: "John Patrick Green",
    readingVibe: "Full-Color Graphic Novel • Secret Agents",
    adventureHook:
      "Mango and Brash are sewer-surfing alligator secret agents armed with wild spy gadgets, crazy disguises, and hilarious detective clues!",
    whyGreatForIsla:
      "Packed with silly jokes, bright comic panels, and nonstop mystery-solving action!",
    youtubeId: "A2pGuIquY84",
    videoTitle: "InvestiGators — Official Series Trailer (First Second Books)",
    starColor: "#9dffb0",
    nebulaColor: "#42c778",
    azimuth: 2.2,
    elevation: 0.32,
    distance: 60,
    pose: "balancing",
  },
  {
    id: "wings-of-fire",
    constellationName: "The Flame-Wing Cat",
    shortLabel: "Wings of Fire Graphic Novel",
    bookTitle: "Wings of Fire: The Dragonet Prophecy (Graphic Novel)",
    bookAuthor: "Tui T. Sutherland & Mike Holmes",
    readingVibe: "Epic Graphic Novel • Dragon Quests",
    adventureHook:
      "Five young dragons raised in a secret mountain cave escape into a vast continent of sky kingdoms, rainforests, and ancient prophecies!",
    whyGreatForIsla:
      "Gorgeous full-color comic artwork brings epic dragon adventure to life without big walls of text!",
    youtubeId: "j1hS_lAiQFk",
    videoTitle: "Wings of Fire Graphic Novel — Official Book Trailer (Scholastic)",
    starColor: "#ffb884",
    nebulaColor: "#f26b4e",
    azimuth: 2.83,
    elevation: 0.34,
    distance: 60,
    pose: "winged",
  },
  {
    id: "magic-tree-house",
    constellationName: "The Time-Traveler Cat",
    shortLabel: "Magic Tree House",
    bookTitle: "Magic Tree House: Dinosaurs Before Dark",
    bookAuthor: "Mary Pope Osborne",
    readingVibe: "Fast Chapter Adventure • Time Travel",
    adventureHook:
      "Adventurous Annie climbs into a mysterious treehouse full of books—and suddenly the treehouse spins through time straight into the land of real dinosaurs!",
    whyGreatForIsla:
      "Short chapters that always end on an exciting twist, starring a fearless girl who loves exploring!",
    youtubeId: "e27wrDkdWns",
    videoTitle: "Magic Tree House: Dinosaurs Before Dark — Trailer",
    starColor: "#ffe28a",
    nebulaColor: "#e6a84c",
    azimuth: -2.83,
    elevation: 0.34,
    distance: 60,
    pose: "curious",
  },
  {
    id: "bad-guys",
    constellationName: "The Mischief-Hero Cat",
    shortLabel: "The Bad Guys",
    bookTitle: "The Bad Guys",
    bookAuthor: "Aaron Blabey",
    readingVibe: "Highly Illustrated • Hilarious Heist",
    adventureHook:
      "Mr. Wolf and his goofy crew of 'bad guys' (a shark, piranha, and snake) decide to pull off their wildest mission ever—becoming good-guy heroes!",
    whyGreatForIsla:
      "Almost every page is bursting with funny drawings and speech bubbles—one of the quickest, funniest reads in 3rd grade!",
    youtubeId: "pYMmsqWzcB0",
    videoTitle: "The Bad Guys by Aaron Blabey — Official Series Trailer (Scholastic)",
    starColor: "#ffca9e",
    nebulaColor: "#e07a5f",
    azimuth: -2.2,
    elevation: 0.32,
    distance: 60,
    pose: "stretching",
  },
  {
    id: "wild-robot",
    constellationName: "The Island-Explorer Cat",
    shortLabel: "The Wild Robot",
    bookTitle: "The Wild Robot",
    bookAuthor: "Peter Brown",
    readingVibe: "Tiny 2-Page Chapters • Wild Survival",
    adventureHook:
      "After a shipwreck, a robot named Roz wakes up alone on a wild mountain island. To survive storms and steep cliffs, she learns the secrets of bears, otters, and a tiny gosling.",
    whyGreatForIsla:
      "Super short, punchy chapters (many just 2 pages!) packed with outdoor wilderness adventure and heart.",
    youtubeId: "r-ulgQ7fx-0",
    videoTitle: "The Wild Robot — Book Trailer",
    starColor: "#ffe9a8",
    nebulaColor: "#75d98a",
    azimuth: -1.57,
    elevation: 0.33,
    distance: 60,
    pose: "sitting",
  },
  {
    id: "zoey-sassafras",
    constellationName: "The Curiosity Cat",
    shortLabel: "Zoey & Sassafras",
    bookTitle: "Zoey and Sassafras: Dragons and Marshmallows",
    bookAuthor: "Asia Citro",
    readingVibe: "Short Illustrated Chapters • Mystery & Magic",
    adventureHook:
      "Zoey has a secret: she and her cat Sassafras can see magical creatures! When a sick baby dragon shows up at their barn, Zoey runs wild science experiments to save him.",
    whyGreatForIsla:
      "Fast, funny chapters with lots of pictures, an awesome cat sidekick, and real mystery-solving adventure!",
    youtubeId: "UTSUXkc7udI",
    videoTitle: "Book Trailer — Zoey and Sassafras: Dragons and Marshmallows",
    starColor: "#ffe37a",
    nebulaColor: "#ff9ec4",
    azimuth: -0.94,
    elevation: 0.32,
    distance: 60,
    pose: "curious",
  },

  // =========================================================================
  // UPPER CELESTIAL RING (8 constellations staggered high across the dome)
  // =========================================================================
  {
    id: "warriors-into-the-wild",
    constellationName: "The ThunderClan Cat",
    shortLabel: "Warriors: Into the Wild",
    bookTitle: "Warriors: Into the Wild",
    bookAuthor: "Erin Hunter",
    readingVibe: "Wild Cat Adventure • Also a Full-Color Graphic Novel!",
    adventureHook:
      "Rusty is a curious house cat who dreams of the wild forest beyond his fence—until he steps into the woods and joins ThunderClan, a brave clan of wild warrior cats!",
    whyGreatForIsla:
      "Epic wild-cat adventure full of bravery, secret clans, and friendship—and there's even a full-color Graphic Novel edition (The Prophecies Begin) that makes jumping right in super fun!",
    youtubeId: "4dUeUWFWmro",
    videoTitle: "WARRIORS Series by Erin Hunter — Official Book Trailer (HarperCollins)",
    starColor: "#ffbe6b",
    nebulaColor: "#e8683a",
    azimuth: 0.0,
    elevation: 0.57,
    distance: 57,
    pose: "pouncing",
  },
  {
    id: "i-survived",
    constellationName: "The Brave-Survivor Cat",
    shortLabel: "I Survived Series",
    bookTitle: "I Survived the Sinking of the Titanic, 1912",
    bookAuthor: "Lauren Tarshis",
    readingVibe: "Thrilling Historical Adventure • Chapter & Graphic Novels!",
    adventureHook:
      "Step right inside history's wildest moments—from escaping the Titanic and erupting volcanoes to shark attacks and epic storms—through the eyes of brave kids who survived!",
    whyGreatForIsla:
      "Edge-of-your-seat action, super short chapters, AND awesome full-color Graphic Novel editions—one of the #1 adventure series for 3rd graders!",
    youtubeId: "q-xhxU85IK4",
    videoTitle: "I Survived by Lauren Tarshis — Official Series Trailer (Scholastic)",
    starColor: "#ff9e7a",
    nebulaColor: "#e65c4f",
    azimuth: 0.785,
    elevation: 0.58,
    distance: 58,
    pose: "leaping",
  },
  {
    id: "cat-kid-comic",
    constellationName: "The Comic-Creator Cat",
    shortLabel: "Cat Kid Comic Club",
    bookTitle: "Cat Kid Comic Club",
    bookAuthor: "Dav Pilkey",
    readingVibe: "Laugh-Out-Loud Graphic Novel • Cats & Comics",
    adventureHook:
      "Li'l Petey the kitten starts a wild comic-book club for 21 energetic baby frogs! Expect silly inventions, wild stunts, and giggles on every single page.",
    whyGreatForIsla:
      "Full-color comic adventure starring a kitten—zero boring walls of text, and it might even inspire Isla to draw her own comics!",
    youtubeId: "BK3CZ1eyR1Q",
    videoTitle: "Cat Kid Comic Club by Dav Pilkey — Official Book Trailer (Scholastic)",
    starColor: "#ffc4a3",
    nebulaColor: "#ff8c9e",
    azimuth: 1.57,
    elevation: 0.58,
    distance: 58,
    pose: "stretching",
  },
  {
    id: "unicorn-diaries",
    constellationName: "The Star-Horn Cat",
    shortLabel: "Unicorn Diaries",
    bookTitle: "Unicorn Diaries: Bo's Magical New Friend",
    bookAuthor: "Rebecca Elliott",
    readingVibe: "Full-Color Diary Chapters • Sparkle Quest",
    adventureHook:
      "Bo the unicorn lives in Sparklegrove Forest where every unicorn discovers a special magic wish power—and a brave woodland rescue mission awaits!",
    whyGreatForIsla:
      "Full-color illustrations on every page, diary-style short entries, and magical forest exploration!",
    youtubeId: "-O6SNraEJF8",
    videoTitle: "Unicorn Diaries #1: Bo's Magical New Friend — Official Scholastic Trailer",
    starColor: "#f7c2ff",
    nebulaColor: "#d47aff",
    azimuth: 2.355,
    elevation: 0.58,
    distance: 58,
    pose: "crowned",
  },
  {
    id: "last-firehawk",
    constellationName: "The Ember-Quest Cat",
    shortLabel: "The Last Firehawk",
    bookTitle: "The Last Firehawk: The Ember Stone",
    bookAuthor: "Katrina Charman",
    readingVibe: "Illustrated Early Fantasy • Brave Owl Hero",
    adventureHook:
      "Tag is a young owl who dreams of becoming a brave warrior—when dark shadows threaten Perodia, he teams up with a daring squirrel to find the magical Ember Stone!",
    whyGreatForIsla:
      "Short, thrilling chapters with maps, illustrations on every spread, and pure outdoor quest excitement!",
    youtubeId: "ilb6HXMMBXQ",
    videoTitle: "The Last Firehawk: The Ember Stone — Book Trailer",
    starColor: "#ffd07a",
    nebulaColor: "#ff7f50",
    azimuth: 3.14,
    elevation: 0.58,
    distance: 58,
    pose: "pouncing",
  },
  {
    id: "dog-man",
    constellationName: "The Comic-Hero Cat",
    shortLabel: "Dog Man",
    bookTitle: "Dog Man",
    bookAuthor: "Dav Pilkey",
    readingVibe: "Full-Color Graphic Novel • Action Comedy",
    adventureHook:
      "Part dog, part hero, all adventure! Dog Man leaps across rooftops to outsmart Petey the world's most mischievous cat and save the city with hilarious twists!",
    whyGreatForIsla:
      "The #1 book for turning kids who aren't big readers into total bookworms—fast, visual, and wildly funny!",
    youtubeId: "Q2btiI9a31g",
    videoTitle: "Dog Man — Official Planet Pilkey Book Trailer",
    starColor: "#9ee0ff",
    nebulaColor: "#4da3ff",
    azimuth: -2.355,
    elevation: 0.58,
    distance: 58,
    pose: "leaping",
  },
  {
    id: "mia-mayhem",
    constellationName: "The Super-Leap Cat",
    shortLabel: "Mia Mayhem Is a Superhero!",
    bookTitle: "Mia Mayhem Is a Superhero!",
    bookAuthor: "Kara West",
    readingVibe: "Illustrated Early Chapter • Kid Superhero",
    adventureHook:
      "Eight-year-old Mia finds out she has real superpowers and gets invited to an awesome secret After-School Superhero Program—with obstacle courses and flying lessons!",
    whyGreatForIsla:
      "Stars an energetic 8-year-old adventurer with big illustrations, breezy chapters, and total girl-power energy!",
    youtubeId: "KwUBhCmzu3I",
    videoTitle: "Mia Mayhem Is a Superhero! — Library Book Talk",
    starColor: "#ffb3d9",
    nebulaColor: "#ff66a3",
    azimuth: -1.57,
    elevation: 0.58,
    distance: 58,
    pose: "balancing",
  },
  {
    id: "mercy-watson",
    constellationName: "The Buttered-Toast Cat",
    shortLabel: "Mercy Watson",
    bookTitle: "Mercy Watson to the Rescue",
    bookAuthor: "Kate DiCamillo",
    readingVibe: "Full-Color Illustrated • Silly Rescue",
    adventureHook:
      "Mercy is a fearless pig who LOVES hot buttered toast—and when a midnight bed crash wakes the whole neighborhood, Mercy accidentally launches a hilarious fire-truck rescue!",
    whyGreatForIsla:
      "Big friendly font, vibrant artwork on every spread, and goofy runaway adventure that's effortless to finish!",
    youtubeId: "j8HQ4mdVdeQ",
    videoTitle: "Mercy Watson to the Rescue — Book Trailer",
    starColor: "#fff099",
    nebulaColor: "#f2b84b",
    azimuth: -0.785,
    elevation: 0.58,
    distance: 58,
    pose: "sleeping",
  },
];

// 10 distinct recognizable star-map cat poses
const CAT_STAR_PATTERNS = {
  curious: {
    stars: [
      [-1.5, 2.1], [-1.1, 1.1], [0.0, 1.25], [1.1, 1.1], [1.5, 2.1],
      [1.7, 0.7], [1.1, -0.3], [0.0, -0.55], [-1.1, -0.3], [-1.7, 0.7],
      [-0.65, 0.55], [0.65, 0.55], [0.0, 0.1], [-1.3, -2.1], [1.2, -2.1],
      [2.2, -1.6], [3.1, -0.7], [2.9, 0.45],
    ],
    edges: [
      [9, 0], [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9],
      [8, 13], [13, 14], [14, 6], [14, 15], [15, 16], [16, 17],
    ],
    brightIndices: [0, 4, 10, 11, 12, 17],
  },

  leaping: {
    stars: [
      [-2.5, 1.9], [-1.9, 1.15], [-1.2, 1.85], [-1.1, 0.75], [-2.3, 0.3],
      [-2.8, -0.8], [-1.4, -0.4], [0.4, 0.55], [1.7, 0.05], [0.9, -1.0],
      [2.4, -1.35], [2.6, 0.85], [3.5, 1.65], [-1.85, 0.75],
    ],
    edges: [
      [4, 0], [0, 1], [1, 2], [2, 3], [3, 7], [7, 8], [8, 11], [11, 12],
      [4, 6], [6, 5], [6, 9], [9, 10], [10, 8],
    ],
    brightIndices: [0, 2, 5, 12, 13],
  },

  stargazing: {
    stars: [
      [-1.5, 2.2], [-0.7, 1.5], [0.0, 2.3], [0.35, 1.2], [-1.65, 1.1],
      [-0.9, 0.45], [0.8, 0.35], [1.4, -1.0], [-0.7, -1.7], [0.7, -1.7],
      [2.3, -0.7], [2.9, 0.4], [2.4, 1.4], [-2.9, 2.3], [-0.85, 1.15],
    ],
    edges: [
      [4, 0], [0, 1], [1, 2], [2, 3], [3, 6], [6, 7], [7, 9], [9, 8], [8, 5], [5, 4],
      [7, 10], [10, 11], [11, 12],
    ],
    brightIndices: [0, 2, 12, 13, 14],
  },

  winged: {
    stars: [
      [-1.8, 1.85], [-1.2, 1.1], [-0.6, 1.85], [-0.5, 0.6], [-2.0, 0.55],
      [-1.4, -0.35], [0.8, 0.45], [1.6, -0.6], [-1.3, -1.65], [1.1, -1.65],
      [2.6, -0.25], [3.3, 0.85], [0.2, 2.25], [1.5, 2.05], [1.9, 1.05], [-1.35, 0.8],
    ],
    edges: [
      [4, 0], [0, 1], [1, 2], [2, 3], [3, 6], [6, 7], [7, 9], [9, 8], [8, 5], [5, 4],
      [7, 10], [10, 11], [3, 12], [12, 13], [13, 14], [14, 6],
    ],
    brightIndices: [0, 2, 11, 12, 13, 15],
  },

  sitting: {
    stars: [
      [-1.2, 2.2], [-0.45, 1.45], [0.25, 2.2], [0.55, 1.15], [-1.45, 1.05],
      [-0.85, 0.25], [0.95, 0.15], [1.35, -1.2], [-0.95, -1.8], [0.65, -1.8],
      [2.25, -1.55], [2.8, -0.55], [2.2, 0.35], [-0.6, 1.1],
    ],
    edges: [
      [4, 0], [0, 1], [1, 2], [2, 3], [3, 6], [6, 7], [7, 9], [9, 8], [8, 5], [5, 4],
      [7, 10], [10, 11], [11, 12],
    ],
    brightIndices: [0, 2, 8, 12, 13],
  },

  stretching: {
    stars: [
      [-2.3, 1.2], [-1.6, 0.65], [-1.1, 1.3], [-2.5, 0.15], [-1.5, -0.6],
      [-2.9, -1.25], [0.2, 0.25], [1.55, 1.1], [1.85, -1.15], [0.35, -0.75],
      [2.25, 1.95], [1.75, 2.65], [-1.8, 0.4],
    ],
    edges: [
      [3, 0], [0, 1], [1, 2], [2, 6], [6, 7], [7, 8], [8, 9], [9, 4], [4, 5], [4, 3],
      [7, 10], [10, 11],
    ],
    brightIndices: [0, 2, 5, 11, 12],
  },

  // Rocket-pouncing adventurous cat
  pouncing: {
    stars: [
      [-2.1, 2.1], [-1.4, 1.4], [-0.7, 2.15], [-0.55, 1.05], [-2.2, 0.95],
      [-2.6, 0.0], [-1.2, 0.1], [0.6, 0.85], [1.8, -0.15], [0.5, -0.85],
      [2.2, -1.45], [2.9, 0.55], [3.5, 1.35], [-1.5, 1.15],
    ],
    edges: [
      [4, 0], [0, 1], [1, 2], [2, 3], [3, 7], [7, 8], [8, 10], [10, 9], [9, 6], [6, 5], [6, 4],
      [8, 11], [11, 12],
    ],
    brightIndices: [0, 2, 5, 12, 13],
  },

  // Crowned / Unicorn-horned magical cat!
  crowned: {
    stars: [
      [-1.4, 1.9], [-0.8, 1.1], [0.0, 2.65], [0.8, 1.1], [1.4, 1.9],
      [1.55, 0.55], [0.95, -0.35], [-0.95, -0.35], [-1.55, 0.55],
      [-0.55, 0.5], [0.55, 0.5], [-1.1, -1.95], [1.1, -1.95],
      [2.1, -1.3], [2.8, -0.2], [2.4, 0.9],
    ],
    edges: [
      [8, 0], [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8],
      [7, 11], [11, 12], [12, 6], [12, 13], [13, 14], [14, 15],
    ],
    brightIndices: [0, 2, 4, 9, 10, 15],
  },

  // Balancing agile spy-cat walking a starbeam
  balancing: {
    stars: [
      [-2.1, 1.9], [-1.45, 1.2], [-0.85, 1.9], [-0.7, 0.75], [-2.2, 0.75],
      [-1.4, -0.25], [0.7, 0.3], [1.7, 0.1], [-1.35, -1.55], [0.0, -1.55],
      [1.45, -1.55], [2.7, 0.9], [3.3, 1.85], [-1.5, 0.95],
    ],
    edges: [
      [4, 0], [0, 1], [1, 2], [2, 3], [3, 6], [6, 7], [7, 10], [10, 9], [9, 8], [8, 5], [5, 4],
      [7, 11], [11, 12],
    ],
    brightIndices: [0, 2, 8, 12, 13],
  },

  // Cozy curled cat with crescent tail
  sleeping: {
    stars: [
      [-1.7, 1.6], [-1.0, 0.9], [-0.3, 1.6], [0.0, 0.65], [-1.95, 0.45],
      [-1.3, -0.55], [0.9, 0.85], [2.05, 0.15], [1.9, -1.05], [0.35, -1.45],
      [-1.2, -1.25], [1.1, -0.45], [-1.15, 0.55],
    ],
    edges: [
      [4, 0], [0, 1], [1, 2], [2, 3], [3, 6], [6, 7], [7, 8], [8, 9], [9, 10], [10, 5], [5, 4],
      [9, 11],
    ],
    brightIndices: [0, 2, 7, 11, 12],
  },
};

function createStarSpriteTexture(hexColor = "#ffe888") {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  const cx = size / 2;
  const cy = size / 2;

  const glow = ctx.createRadialGradient(cx, cy, 4, cx, cy, 60);
  glow.addColorStop(0, "#ffffff");
  glow.addColorStop(0.28, hexColor);
  glow.addColorStop(0.65, hexColor + "55");
  glow.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, size, size);

  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.moveTo(cx, cy - 42);
  ctx.quadraticCurveTo(cx + 5, cy - 5, cx + 42, cy);
  ctx.quadraticCurveTo(cx + 5, cy + 5, cx, cy + 42);
  ctx.quadraticCurveTo(cx - 5, cy + 5, cx - 42, cy);
  ctx.quadraticCurveTo(cx - 5, cy - 5, cx, cy - 42);
  ctx.closePath();
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createNebulaBackdropTexture(hexColor = "#8cb8ff") {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 122);
  grad.addColorStop(0, "rgba(22, 34, 78, 0.62)");
  grad.addColorStop(0.55, hexColor + "36");
  grad.addColorStop(1, "rgba(22, 34, 78, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createConstellationLabelSprite(constellationName, shortLabel, starColor) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 132;
  const ctx = canvas.getContext("2d");

  const r = 30;
  ctx.fillStyle = "rgba(18, 26, 54, 0.86)";
  ctx.strokeStyle = starColor;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(r + 12, 12);
  ctx.lineTo(500 - r, 12);
  ctx.quadraticCurveTo(500, 12, 500, 12 + r);
  ctx.lineTo(500, 120 - r);
  ctx.quadraticCurveTo(500, 120, 500 - r, 120);
  ctx.lineTo(r + 12, 120);
  ctx.quadraticCurveTo(12, 120, 12, 120 - r);
  ctx.lineTo(12, 12 + r);
  ctx.quadraticCurveTo(12, 12, r + 12, 12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.fillStyle = starColor;
  ctx.font = "bold 26px Georgia, serif";
  ctx.fillText(`✦ ${constellationName} ✦`, 256, 52);

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 30px -apple-system, BlinkMacSystemFont, sans-serif";
  const clipped = shortLabel.length > 26 ? shortLabel.slice(0, 24) + "…" : shortLabel;
  ctx.fillText(`▶ ${clipped}`, 256, 97);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({
    map: tex,
    transparent: true,
    depthWrite: false,
    fog: false,
  });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(9.4, 2.45, 1);
  return sprite;
}

function createBackgroundTwinkleStars() {
  const count = 480;
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.random() * Math.PI * 0.46 + 0.06;
    const r = 155 + Math.random() * 20;
    positions[i * 3] = Math.sin(theta) * Math.cos(phi) * r;
    positions[i * 3 + 1] = Math.sin(phi) * r;
    positions[i * 3 + 2] = -Math.cos(theta) * Math.cos(phi) * r;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));

  const tex = createStarSpriteTexture("#ffffff");
  const mat = new THREE.PointsMaterial({
    map: tex,
    color: "#fff8e4",
    size: 1.5,
    transparent: true,
    opacity: 0.25,
    depthWrite: false,
    fog: false,
  });

  return new THREE.Points(geo, mat);
}

export function buildCatConstellations(scene) {
  const root = new THREE.Group();
  const constellationGroups = [];
  const clickTargets = [];

  const bgStars = createBackgroundTwinkleStars();
  root.add(bgStars);

  for (let idx = 0; idx < CAT_CONSTELLATIONS.length; idx++) {
    const info = CAT_CONSTELLATIONS[idx];
    const pattern = CAT_STAR_PATTERNS[info.pose] || CAT_STAR_PATTERNS.curious;
    const group = new THREE.Group();

    const skyDist = info.distance * 1.55;
    const x = Math.sin(info.azimuth) * Math.cos(info.elevation) * skyDist;
    const y = Math.sin(info.elevation) * skyDist + 6.0;
    const z = -Math.cos(info.azimuth) * Math.cos(info.elevation) * skyDist;
    group.position.set(x, y, z);
    group.lookAt(0, 2.5, 10);

    const scale = 2.75;

    const nebulaTex = createNebulaBackdropTexture(info.nebulaColor);
    const nebulaSprite = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: nebulaTex,
        transparent: true,
        opacity: 0.78,
        depthWrite: false,
        fog: false,
      })
    );
    nebulaSprite.scale.set(22.5, 18.5, 1);
    nebulaSprite.position.set(0.3, 0.3, -0.4);
    group.add(nebulaSprite);

    const linePoints = [];
    for (const [a, b] of pattern.edges) {
      const sa = pattern.stars[a];
      const sb = pattern.stars[b];
      linePoints.push(
        new THREE.Vector3(sa[0] * scale, sa[1] * scale, 0),
        new THREE.Vector3(sb[0] * scale, sb[1] * scale, 0)
      );
    }
    const lineGeo = new THREE.BufferGeometry().setFromPoints(linePoints);
    const lineMat = new THREE.LineBasicMaterial({
      color: info.starColor,
      transparent: true,
      opacity: 0.85,
      fog: false,
    });
    const lines = new THREE.LineSegments(lineGeo, lineMat);
    group.add(lines);

    const starTex = createStarSpriteTexture(info.starColor);
    const brightSet = new Set(pattern.brightIndices);
    const starSprites = [];

    pattern.stars.forEach(([sx, sy], sIdx) => {
      const isBright = brightSet.has(sIdx);
      const smat = new THREE.SpriteMaterial({
        map: starTex,
        transparent: true,
        opacity: 0.96,
        depthWrite: false,
        fog: false,
      });
      const star = new THREE.Sprite(smat);
      const baseSize = isBright ? 3.0 : 1.9;
      star.scale.set(baseSize, baseSize, 1);
      star.position.set(sx * scale, sy * scale, 0.12);
      star.userData = { baseSize, phase: idx * 1.9 + sIdx * 0.85 };
      group.add(star);
      starSprites.push(star);
    });

    const labelSprite = createConstellationLabelSprite(
      info.constellationName,
      info.shortLabel,
      info.starColor
    );
    labelSprite.position.set(0.2, -7.8, 0.2);
    labelSprite.scale.set(13.8, 3.6, 1);
    labelSprite.userData = { constellationId: info.id };
    group.add(labelSprite);
    clickTargets.push(labelSprite);

    const hitPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(20.0, 15.8),
      new THREE.MeshBasicMaterial({ visible: false, side: THREE.DoubleSide })
    );
    hitPlane.position.set(0.3, 0.1, 0.25);
    hitPlane.userData = { constellationId: info.id };
    group.add(hitPlane);
    clickTargets.push(hitPlane);

    group.userData = {
      info,
      lines,
      nebulaSprite,
      starSprites,
      labelSprite,
      hitPlane,
      hovered: false,
      baseY: y,
      phase: idx * 1.3,
    };

    root.add(group);
    constellationGroups.push(group);
  }

  scene.add(root);

  return {
    root,
    bgStars,
    constellationGroups,
    clickTargets,
  };
}

export function animateCatConstellations(constellations, elapsed, delta, starlightAmount = 0) {
  constellations.bgStars.material.opacity = THREE.MathUtils.lerp(0.18, 0.96, starlightAmount);

  for (const g of constellations.constellationGroups) {
    const u = g.userData;
    const hoverBoost = u.hovered ? 1.24 : 1.0;

    g.position.y = u.baseY + Math.sin(elapsed * 0.7 + u.phase) * 0.35;

    for (const s of u.starSprites) {
      const twinkle = 0.82 + Math.sin(elapsed * 2.8 + s.userData.phase) * 0.22;
      const sz = s.userData.baseSize * twinkle * hoverBoost * (1 + starlightAmount * 0.16);
      s.scale.set(sz, sz, 1);
    }

    const targetLineOp = Math.min(1, (0.74 + starlightAmount * 0.26) * (u.hovered ? 1.25 : 1));
    u.lines.material.opacity = THREE.MathUtils.lerp(u.lines.material.opacity, targetLineOp, Math.min(1, delta * 8));

    const targetNebOp = u.hovered ? 0.96 : THREE.MathUtils.lerp(0.72, 0.54, starlightAmount);
    u.nebulaSprite.material.opacity = THREE.MathUtils.lerp(
      u.nebulaSprite.material.opacity,
      targetNebOp,
      Math.min(1, delta * 8)
    );

    const targetLabelScaleX = u.hovered ? 15.0 : 13.8;
    const targetLabelScaleY = u.hovered ? 3.9 : 3.6;
    u.labelSprite.scale.x = THREE.MathUtils.lerp(u.labelSprite.scale.x, targetLabelScaleX, Math.min(1, delta * 10));
    u.labelSprite.scale.y = THREE.MathUtils.lerp(u.labelSprite.scale.y, targetLabelScaleY, Math.min(1, delta * 10));
  }
}
