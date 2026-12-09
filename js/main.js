import * as THREE from "three";
import { buildMeadow, createIslaAvatar, getGroundHeight, updateIslaAppearance } from "./meadow.js";
import {
  animateAuntieCat,
  animateBookCat,
  animateMommaCat,
  computeCatMeadowPosition,
  createAuntieCat,
  createBookCat,
  createEmojiSprite,
  createHeartSprite,
  createMommaCatWithHarp,
  refreshCatEquipment,
  updateNameTag,
} from "./catFactory.js";
import {
  CAT_CONSTELLATIONS,
  animateCatConstellations,
  buildCatConstellations,
} from "./constellations.js";
import {
  POND_CENTER,
  POND_RADIUS,
  animateFishPond,
  buildFishPond,
  getSpecialFishTier,
} from "./pond.js";
import { STRUCTURE_SPOTS, createPlayStructuresManager } from "./playStructures.js";
import { ISLA_EASTER_EGGS, buildEasterEggs } from "./easterEggs.js";
import { PODCAST_STATIONS, buildPodcastStations } from "./podcasts.js";
import { COTTAGE_CENTER, buildReadingCottage, getBookSpineColor } from "./cottage.js";
import { createDogAndBallController } from "./dogVisitor.js";
import {
  ACCESSORIES,
  AUNTIE_CAT_INTRO,
  CAT_BREEDS,
  COAT_PATTERNS,
  COAT_STYLES,
  EYE_COLORS,
  FOCUS_SUPERPOWER_CARDS,
  MOMMA_CAT_INTRO,
  READING_DATA_CARDS,
  generateCatTraits,
  getMilestone,
  hashString,
  resolveCatAppearance,
  suggestCatName,
} from "./readingData.js";
import { POINTS_PER_BOOK, STORE_ITEMS, getStoreItem } from "./storeData.js";
import {
  DEFAULT_AVATAR,
  exportGardenToFile,
  loadGardenState,
  saveGardenState,
  saveLocalOnlyState,
} from "./storage.js";
import {
  configureFirebaseFromSnippet,
  disconnectLocalFirebaseConfig,
  initCloudSync,
  onCloudSyncStatusChange,
  pushStateToCloud,
  signInWithGoogleCloud,
  signOutCloud,
} from "./cloudSync.js";
import { meadowAudio } from "./audio.js";

// =========================================================================
// STATE
// =========================================================================
let cats = [];
let pawPoints = 0;
let presentBag = []; // array of itemIds saved for later gifting
let fishFoodCount = 0;
let specialFish = []; // unlocked every 10 books read!
let unlockedStructures = []; // bought cat toys & unlocked play structures (cat wheel, catio, tower)
let foundEggs = []; // hidden Isla lore Easter Egg animals discovered
let avatarConfig = { ...DEFAULT_AVATAR };
let lastStateUpdatedAt = null;
const catMeshes = new Map(); // id -> THREE.Group
const floatingParticles = []; // hearts, treats & arrival sparkles

let activeDetailCatId = null;
let activeConstellationId = CAT_CONSTELLATIONS[0].id;
let activeStoreTab = "hat";
let selectedRating = 5;
let draftTraits = generateCatTraits(Date.now());
let audioInitialized = false;
let celebrationBoost = 0;

// Walking, jumping & camera state
const keysPressed = new Set();
let walkTarget = null;
let queuedWalkTarget = null;
let islaJumpHeight = 0;
let islaJumpVel = 0;
let islaThrowAnim = 0;
let cameraYaw = 0;
let cameraPitch = 0.34;
let targetCameraPitch = null;
let cameraDistance = 9.4;
let focusOverride = null; // { target: Vector3, timer: number }

// Sky starlight mode (0 = sunny meadow, 1 = twilight starlight sky)
let starlightMode = false;
let starlightAmount = 0;

// Proximity auto-greet hysteresis for Momma Cat & Auntie Juniper
let hasAutoGreetedThisApproach = false;
let isNearMomma = false;
let hasAutoGreetedAuntie = false;
let isNearAuntie = false;

// =========================================================================
// THREE.JS SCENE SETUP
// =========================================================================
const container = document.getElementById("scene-container");
const scene = new THREE.Scene();
const dayFogColor = new THREE.Color("#d9ecd8");
const nightFogColor = new THREE.Color("#1b274d");
scene.fog = new THREE.FogExp2(dayFogColor.getHex(), 0.008);

const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 360);

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;
renderer.outputColorSpace = THREE.SRGBColorSpace;
container.appendChild(renderer.domElement);

// Warm sunlit storybook lighting (smoothly shifts to moonlight in Starlight mode)
const hemiLight = new THREE.HemisphereLight("#cbe9ff", "#6da653", 1.12);
scene.add(hemiLight);

const sunLight = new THREE.DirectionalLight("#fff3d6", 2.05);
sunLight.position.set(18, 28, 16);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(2048, 2048);
sunLight.shadow.camera.near = 2;
sunLight.shadow.camera.far = 140;
const d = 52;
sunLight.shadow.camera.left = -d;
sunLight.shadow.camera.right = d;
sunLight.shadow.camera.top = d;
sunLight.shadow.camera.bottom = -d;
sunLight.shadow.bias = -0.0005;
scene.add(sunLight);

const rimLight = new THREE.DirectionalLight("#ffd9a8", 0.45);
rimLight.position.set(-16, 12, -18);
scene.add(rimLight);

// Sky palettes across the real 24-hour clock (Dawn, Daylight, Golden Evening, Cozy Starry Night)
const TIME_KEYFRAMES = [
  {
    hour: 0.0, // Midnight
    top: new THREE.Color("#0b1330"),
    mid: new THREE.Color("#16244f"),
    horizon: new THREE.Color("#2e3766"),
    bottom: new THREE.Color("#1e362e"),
    fog: new THREE.Color("#172245"),
    fogDensity: 0.0052,
    hemiSky: new THREE.Color("#6b8ce0"),
    hemiGround: new THREE.Color("#264234"),
    hemiInt: 0.68,
    sun: new THREE.Color("#b4cdff"),
    sunInt: 0.78,
    rim: new THREE.Color("#7ea4ff"),
    rimInt: 0.35,
    stars: 1.0,
    lantern: 3.4,
    clouds: 0.15,
    fireflies: 1.0,
  },
  {
    hour: 4.8, // Late Night before Dawn
    top: new THREE.Color("#0e1738"),
    mid: new THREE.Color("#1c2b5c"),
    horizon: new THREE.Color("#3b3e72"),
    bottom: new THREE.Color("#243d33"),
    fog: new THREE.Color("#1c264c"),
    fogDensity: 0.0055,
    hemiSky: new THREE.Color("#7896e0"),
    hemiGround: new THREE.Color("#2b4838"),
    hemiInt: 0.72,
    sun: new THREE.Color("#c0d4ff"),
    sunInt: 0.8,
    rim: new THREE.Color("#9ab4ff"),
    rimInt: 0.35,
    stars: 0.95,
    lantern: 3.2,
    clouds: 0.25,
    fireflies: 0.9,
  },
  {
    hour: 6.4, // Sunrise / Dawn
    top: new THREE.Color("#5a7fc2"),
    mid: new THREE.Color("#d9a2b8"),
    horizon: new THREE.Color("#ffd09e"),
    bottom: new THREE.Color("#88b074"),
    fog: new THREE.Color("#f0d1c0"),
    fogDensity: 0.0075,
    hemiSky: new THREE.Color("#ffd7c2"),
    hemiGround: new THREE.Color("#689455"),
    hemiInt: 0.96,
    sun: new THREE.Color("#ffc996"),
    sunInt: 1.55,
    rim: new THREE.Color("#ffb8a8"),
    rimInt: 0.55,
    stars: 0.35,
    lantern: 2.0,
    clouds: 0.85,
    fireflies: 0.25,
  },
  {
    hour: 9.0, // Morning Daylight
    top: new THREE.Color("#66b3e8"),
    mid: new THREE.Color("#b8e2f5"),
    horizon: new THREE.Color("#fff3d6"),
    bottom: new THREE.Color("#9ad086"),
    fog: new THREE.Color("#d9ecd8"),
    fogDensity: 0.008,
    hemiSky: new THREE.Color("#cbe9ff"),
    hemiGround: new THREE.Color("#6da653"),
    hemiInt: 1.12,
    sun: new THREE.Color("#fff3d6"),
    sunInt: 2.05,
    rim: new THREE.Color("#ffd9a8"),
    rimInt: 0.45,
    stars: 0.0,
    lantern: 1.35,
    clouds: 0.95,
    fireflies: 0.0,
  },
  {
    hour: 15.8, // Late Afternoon Sunlight
    top: new THREE.Color("#5ca9e0"),
    mid: new THREE.Color("#b4dcf0"),
    horizon: new THREE.Color("#ffebd0"),
    bottom: new THREE.Color("#95c87e"),
    fog: new THREE.Color("#dcead2"),
    fogDensity: 0.0078,
    hemiSky: new THREE.Color("#d2ecff"),
    hemiGround: new THREE.Color("#6da252"),
    hemiInt: 1.1,
    sun: new THREE.Color("#ffeac2"),
    sunInt: 2.0,
    rim: new THREE.Color("#ffd29c"),
    rimInt: 0.48,
    stars: 0.05,
    lantern: 1.5,
    clouds: 0.95,
    fireflies: 0.0,
  },
  {
    hour: 18.2, // Golden Evening / Sunset
    top: new THREE.Color("#3b4a8c"),
    mid: new THREE.Color("#c97987"),
    horizon: new THREE.Color("#ffae6b"),
    bottom: new THREE.Color("#6b8c52"),
    fog: new THREE.Color("#dba28c"),
    fogDensity: 0.0072,
    hemiSky: new THREE.Color("#ffb899"),
    hemiGround: new THREE.Color("#5a7c45"),
    hemiInt: 0.92,
    sun: new THREE.Color("#ffa55e"),
    sunInt: 1.65,
    rim: new THREE.Color("#ff8e7a"),
    rimInt: 0.6,
    stars: 0.48,
    lantern: 2.6,
    clouds: 0.8,
    fireflies: 0.55,
  },
  {
    hour: 20.0, // Twilight into Night
    top: new THREE.Color("#14204a"),
    mid: new THREE.Color("#25376e"),
    horizon: new THREE.Color("#564d80"),
    bottom: new THREE.Color("#2a4a3b"),
    fog: new THREE.Color("#222d54"),
    fogDensity: 0.0055,
    hemiSky: new THREE.Color("#7a94de"),
    hemiGround: new THREE.Color("#2f503c"),
    hemiInt: 0.74,
    sun: new THREE.Color("#b8d0ff"),
    sunInt: 0.88,
    rim: new THREE.Color("#8da8ff"),
    rimInt: 0.4,
    stars: 0.92,
    lantern: 3.2,
    clouds: 0.25,
    fireflies: 0.9,
  },
  {
    hour: 24.0, // Midnight wrap
    top: new THREE.Color("#0b1330"),
    mid: new THREE.Color("#16244f"),
    horizon: new THREE.Color("#2e3766"),
    bottom: new THREE.Color("#1e362e"),
    fog: new THREE.Color("#172245"),
    fogDensity: 0.0052,
    hemiSky: new THREE.Color("#6b8ce0"),
    hemiGround: new THREE.Color("#264234"),
    hemiInt: 0.68,
    sun: new THREE.Color("#b4cdff"),
    sunInt: 0.78,
    rim: new THREE.Color("#7ea4ff"),
    rimInt: 0.35,
    stars: 1.0,
    lantern: 3.4,
    clouds: 0.15,
    fireflies: 1.0,
  },
];

const NIGHT_STARGAZE = TIME_KEYFRAMES[0];
const pollenDayColor = new THREE.Color("#fff8c8");
const fireflyNightColor = new THREE.Color("#dcff85");

// Optional URL parameter ?hour=18.5 for previewing; defaults to Isla's real local clock time!
const urlHourParam = new URLSearchParams(window.location.search).get("hour");
const debugHourOverride = urlHourParam !== null && !Number.isNaN(Number(urlHourParam))
  ? ((Number(urlHourParam) % 24) + 24) % 24
  : null;

function getCurrentClockHour() {
  if (debugHourOverride !== null) return debugHourOverride;
  const now = new Date();
  return now.getHours() + now.getMinutes() / 60 + now.getSeconds() / 3600;
}

function getTimeOfDayBadge(hour) {
  if (hour >= 5.2 && hour < 7.5) return { emoji: "🌄", label: "Dawn" };
  if (hour >= 7.5 && hour < 12.0) return { emoji: "☀️", label: "Morning" };
  if (hour >= 12.0 && hour < 17.0) return { emoji: "☀️", label: "Afternoon" };
  if (hour >= 17.0 && hour < 19.75) return { emoji: "🌅", label: "Evening" };
  return { emoji: "🌙", label: "Night" };
}

function sampleTimeAtmosphere(hour) {
  let k0 = TIME_KEYFRAMES[0];
  let k1 = TIME_KEYFRAMES[TIME_KEYFRAMES.length - 1];
  for (let i = 0; i < TIME_KEYFRAMES.length - 1; i++) {
    if (hour >= TIME_KEYFRAMES[i].hour && hour <= TIME_KEYFRAMES[i + 1].hour) {
      k0 = TIME_KEYFRAMES[i];
      k1 = TIME_KEYFRAMES[i + 1];
      break;
    }
  }
  const span = Math.max(0.001, k1.hour - k0.hour);
  const rawT = (hour - k0.hour) / span;
  const t = rawT * rawT * (3 - 2 * rawT); // smoothstep

  return {
    top: k0.top.clone().lerp(k1.top, t),
    mid: k0.mid.clone().lerp(k1.mid, t),
    horizon: k0.horizon.clone().lerp(k1.horizon, t),
    bottom: k0.bottom.clone().lerp(k1.bottom, t),
    fog: k0.fog.clone().lerp(k1.fog, t),
    fogDensity: THREE.MathUtils.lerp(k0.fogDensity, k1.fogDensity, t),
    hemiSky: k0.hemiSky.clone().lerp(k1.hemiSky, t),
    hemiGround: k0.hemiGround.clone().lerp(k1.hemiGround, t),
    hemiInt: THREE.MathUtils.lerp(k0.hemiInt, k1.hemiInt, t),
    sun: k0.sun.clone().lerp(k1.sun, t),
    sunInt: THREE.MathUtils.lerp(k0.sunInt, k1.sunInt, t),
    rim: k0.rim.clone().lerp(k1.rim, t),
    rimInt: THREE.MathUtils.lerp(k0.rimInt, k1.rimInt, t),
    stars: THREE.MathUtils.lerp(k0.stars, k1.stars, t),
    lantern: THREE.MathUtils.lerp(k0.lantern, k1.lantern, t),
    clouds: THREE.MathUtils.lerp(k0.clouds, k1.clouds, t),
    fireflies: THREE.MathUtils.lerp(k0.fireflies, k1.fireflies, t),
  };
}

let currentLanternBase = 1.7;
let lastTimeBadgeLabel = "";

// Build Meadow World, Fish Pond, Reading Cottage, Play Structures, Podcast Stations, Hidden Easter Eggs, Sky Constellations, Momma Cat, Auntie Juniper, and Isla
const meadow = buildMeadow(scene);
const pond = buildFishPond(scene);
const cottage = buildReadingCottage(scene, getGroundHeight);
const playStructures = createPlayStructuresManager(scene, getGroundHeight);
const podcastStations = buildPodcastStations(scene, getGroundHeight);
const easterEggs = buildEasterEggs(scene, getGroundHeight);
const constellations = buildCatConstellations(scene);
const mommaCat = createMommaCatWithHarp();
scene.add(mommaCat);

const auntieCat = createAuntieCat();
scene.add(auntieCat);

const isla = createIslaAvatar(avatarConfig);
isla.position.set(0, 0, 14.2);
isla.rotation.y = Math.PI;
scene.add(isla);

// Goofy Meadow Pup & Bouncing Tennis Ball Controller
const dogController = createDogAndBallController(scene, getGroundHeight, {
  getIslaPos: () => isla.position,
  onDogArrive: () => {
    meadowAudio.playPlayfulBark(false);
    showToast("🐶 Oh no! A goofy meadow pup bounded in! Chase him away or press T / click 🎾 Throw Ball!");
  },
  onDogBark: (happy) => {
    meadowAudio.playPlayfulBark(happy);
  },
  onDogSpotBall: () => {
    meadowAudio.playPlayfulBark(true);
    showToast("🎾 Good throw! The goofy pup is zooming after your tennis ball!");
  },
  onDogShooed: async (reason) => {
    pawPoints += 10;
    await persistAll();
    updateHudStats();
    meadowAudio.playStarChime();
    const dp = dogController.dog.position;
    spawnArrivalSparkles(dp.x, dp.y + 0.6, dp.z);
    if (reason === "ball") {
      showToast("🎾 Awesome throw! The pup chased the tennis ball out of the clearing! Your cats are safe! (+10 Paw Points ⭐)");
    } else {
      showToast("🦸‍♀️ Brave Isla chased the goofy pup away! Your cats are climbing safely back down! (+10 Paw Points ⭐)");
    }
  },
});

const debugTriggerDog = new URLSearchParams(window.location.search).get("dog") === "1";

// =========================================================================
// PERSISTENCE HELPER (LOCAL + CROSS-DEVICE CLOUD SYNC)
// =========================================================================
function getCurrentGardenState() {
  return {
    version: 4,
    cats,
    points: pawPoints,
    bag: presentBag,
    fishFood: fishFoodCount,
    specialFish,
    structures: unlockedStructures,
    foundEggs,
    avatar: avatarConfig,
    updatedAt: lastStateUpdatedAt,
  };
}

async function persistAll() {
  const saved = await saveGardenState({
    cats,
    points: pawPoints,
    bag: presentBag,
    fishFood: fishFoodCount,
    specialFish,
    structures: unlockedStructures,
    foundEggs,
    avatar: avatarConfig,
  });
  lastStateUpdatedAt = saved.updatedAt;
  pushStateToCloud(saved).catch(() => {});
}

async function applyRemoteGardenState(remoteState, { reason = "live-sync" } = {}) {
  const incomingCats = Array.isArray(remoteState.cats) ? remoteState.cats : [];
  const incomingIds = new Set(incomingCats.map((c) => c.id));

  // Remove any cats that were removed on another device
  for (const existingId of Array.from(catMeshes.keys())) {
    if (!incomingIds.has(existingId)) {
      removeCatFromScene(existingId);
    }
  }

  // Add new cats or refresh existing cats' names & accessories
  const isLive = reason === "live-sync";
  let newlyAdded = 0;
  for (const record of incomingCats) {
    if (!record.position) {
      record.position = computeCatMeadowPosition(incomingCats);
    }
    const existingMesh = catMeshes.get(record.id);
    if (!existingMesh) {
      const m = addCatToScene(record, isLive);
      if (isLive && m) {
        spawnArrivalSparkles(m.position.x, m.position.y + 0.5, m.position.z);
      }
      newlyAdded++;
    } else {
      existingMesh.userData.catRecord = record;
      updateNameTag(existingMesh, record.name);
      refreshCatEquipment(existingMesh, record);
    }
  }

  cats = incomingCats;
  pawPoints = remoteState.points || 0;
  presentBag = Array.isArray(remoteState.bag) ? remoteState.bag : [];
  fishFoodCount = remoteState.fishFood || 0;
  specialFish = Array.isArray(remoteState.specialFish) ? remoteState.specialFish : [];
  unlockedStructures = Array.isArray(remoteState.structures) ? remoteState.structures : [];
  foundEggs = Array.isArray(remoteState.foundEggs) ? remoteState.foundEggs : [];
  avatarConfig = { ...DEFAULT_AVATAR, ...(remoteState.avatar || {}) };
  lastStateUpdatedAt = remoteState.updatedAt || lastStateUpdatedAt;

  updateIslaAppearance(isla, avatarConfig);
  pond.syncSpecialFish(specialFish);
  playStructures.sync(unlockedStructures);
  easterEggs.markFound(foundEggs);
  cottage.syncBooks(cats);
  updateHudStats();

  await saveLocalOnlyState(remoteState);

  if (reason === "live-sync") {
    if (newlyAdded > 0) {
      meadowAudio.playStarChime();
      showToast(`☁️ Synced ${newlyAdded} new cat${newlyAdded === 1 ? "" : "s"} from another device!`);
    } else {
      showToast("☁️ Synced Isla's clearing from another device!");
    }
  } else if (reason === "initial-merge" || reason === "cloud-load") {
    showToast("☁️ Loaded Isla's clearing from Google Cloud Sync!");
  }
}

// =========================================================================
// PARTICLE EFFECTS (SPARKLES, HEARTS & SPECIAL TREATS)
// =========================================================================
function spawnArrivalSparkles(x, y, z) {
  const colors = ["#ffe57f", "#ffb7d5", "#a8f0c6", "#fff8d6", "#b8dcff"];
  const geo = new THREE.OctahedronGeometry(0.11, 0);
  for (let i = 0; i < 28; i++) {
    const mat = new THREE.MeshBasicMaterial({
      color: colors[i % colors.length],
      transparent: true,
      opacity: 1,
    });
    const m = new THREE.Mesh(geo, mat);
    const angle = (i / 28) * Math.PI * 2 + Math.random() * 0.4;
    const speed = 1.2 + Math.random() * 2.1;
    m.position.set(x, y + 0.5, z);
    scene.add(m);
    floatingParticles.push({
      mesh: m,
      vx: Math.cos(angle) * speed,
      vy: 1.8 + Math.random() * 2.2,
      vz: Math.sin(angle) * speed,
      gravity: 3.0,
      age: 0,
      life: 1.4 + Math.random() * 0.6,
      spin: true,
    });
  }
}

function spawnHeartBurst(x, y, z) {
  for (let i = 0; i < 5; i++) {
    const sprite = createHeartSprite();
    sprite.position.set(
      x + (Math.random() - 0.5) * 0.6,
      y + 0.9 + Math.random() * 0.3,
      z + (Math.random() - 0.5) * 0.6
    );
    scene.add(sprite);
    floatingParticles.push({
      mesh: sprite,
      vx: (Math.random() - 0.5) * 0.45,
      vy: 1.05 + Math.random() * 0.45,
      vz: (Math.random() - 0.5) * 0.45,
      gravity: 0,
      age: 0,
      life: 1.35 + i * 0.12,
      spin: false,
    });
  }
}

function spawnTreatBurst(x, y, z, emoji = "🐟") {
  for (let i = 0; i < 6; i++) {
    const sprite = i % 2 === 0 ? createEmojiSprite(emoji) : createHeartSprite();
    sprite.position.set(
      x + (Math.random() - 0.5) * 0.7,
      y + 0.85 + Math.random() * 0.35,
      z + (Math.random() - 0.5) * 0.7
    );
    scene.add(sprite);
    floatingParticles.push({
      mesh: sprite,
      vx: (Math.random() - 0.5) * 0.65,
      vy: 1.25 + Math.random() * 0.55,
      vz: (Math.random() - 0.5) * 0.65,
      gravity: 0.25,
      age: 0,
      life: 1.5 + i * 0.1,
      spin: false,
    });
  }
}

// =========================================================================
// CAT SCENE SYNC
// =========================================================================
function addCatToScene(catRecord, animatePopIn = false) {
  if (catMeshes.has(catRecord.id)) return catMeshes.get(catRecord.id);
  const mesh = createBookCat(catRecord);
  if (animatePopIn) {
    mesh.userData.spawnScale = 0.01;
    mesh.userData.bodyGroup.scale.setScalar(0.01);
  }
  const gy = getGroundHeight(mesh.position.x, mesh.position.z);
  mesh.position.y = gy;
  scene.add(mesh);
  catMeshes.set(catRecord.id, mesh);
  return mesh;
}

function removeCatFromScene(catId) {
  const mesh = catMeshes.get(catId);
  if (mesh) {
    scene.remove(mesh);
    catMeshes.delete(catId);
  }
}

function syncAllCatsToScene() {
  for (const record of cats) {
    addCatToScene(record, false);
  }
  cottage.syncBooks(cats);
  updateHudStats();
}

// =========================================================================
// UI REFERENCES & DIALOG HELPERS
// =========================================================================
const dialogMomma = document.getElementById("dialog-momma");
const dialogBook = document.getElementById("dialog-book");
const dialogDetail = document.getElementById("dialog-cat-detail");
const dialogJournal = document.getElementById("dialog-journal");
const dialogConstellation = document.getElementById("dialog-constellation");
const dialogStore = document.getElementById("dialog-store");
const dialogPond = document.getElementById("dialog-pond");
const dialogAuntie = document.getElementById("dialog-auntie");
const dialogEasterEgg = document.getElementById("dialog-easter-egg");
const dialogAvatar = document.getElementById("dialog-avatar");
const dialogPodcast = document.getElementById("dialog-podcast");
const dialogBookshelf = document.getElementById("dialog-bookshelf");
const dialogCloudSync = document.getElementById("dialog-cloud-sync");

const allDialogs = [
  dialogMomma,
  dialogBook,
  dialogDetail,
  dialogJournal,
  dialogConstellation,
  dialogStore,
  dialogPond,
  dialogAuntie,
  dialogEasterEgg,
  dialogAvatar,
  dialogPodcast,
  dialogBookshelf,
  dialogCloudSync,
];

const proximityPrompt = document.getElementById("momma-proximity-prompt");
const auntieProximityPrompt = document.getElementById("auntie-proximity-prompt");
const cottageProximityPrompt = document.getElementById("cottage-proximity-prompt");
const celebrationToast = document.getElementById("celebration-toast");
const milestoneSubtitle = document.getElementById("milestone-subtitle");
const catCountLabel = document.getElementById("cat-count-label");
const hudPointsLabel = document.getElementById("hud-points-label");
const btnToggleMusic = document.getElementById("btn-toggle-music");
const btnToggleSky = document.getElementById("btn-toggle-sky");
const skyToggleLabel = document.getElementById("sky-toggle-label");

function anyDialogOpen() {
  return allDialogs.some((dlg) => dlg.open);
}

function showToast(message) {
  celebrationToast.textContent = message;
  celebrationToast.classList.remove("hidden");
  window.clearTimeout(showToast._timer);
  showToast._timer = window.setTimeout(() => {
    celebrationToast.classList.add("hidden");
  }, 4800);
}

for (const dlg of allDialogs) {
  dlg.addEventListener("click", (e) => {
    if (e.target === dlg) dlg.close();
  });
  dlg.querySelectorAll("[data-close]").forEach((btn) => {
    btn.addEventListener("click", () => dlg.close());
  });
}

function unlockAudioOnce() {
  if (!audioInitialized) {
    audioInitialized = true;
    meadowAudio.startAmbientHarp();
  }
}

// =========================================================================
// HUD & MILESTONE UPDATES
// =========================================================================
function updateHudStats() {
  const count = cats.length;
  catCountLabel.textContent = count === 1 ? "1 Cat" : `${count} Cats`;
  hudPointsLabel.textContent = `⭐ ${pawPoints}`;
  const { current } = getMilestone(count);
  const tod = getTimeOfDayBadge(getCurrentClockHour());
  lastTimeBadgeLabel = tod.label;
  milestoneSubtitle.textContent = `${tod.emoji} ${tod.label} • ${current.emoji} ${current.title} • ${count} ${count === 1 ? "Book" : "Books"}`;
}

// =========================================================================
// SKY STARLIGHT TOGGLE (LOOK UP AT ALL 16 CAT CONSTELLATIONS!)
// =========================================================================
function setStarlightMode(enable) {
  starlightMode = enable;
  btnToggleSky.classList.toggle("active", enable);
  const tod = getTimeOfDayBadge(getCurrentClockHour());
  skyToggleLabel.textContent = enable ? `Back to ${tod.label}` : "Sky Books";
  targetCameraPitch = enable ? -0.34 : 0.34;
  focusOverride = null;
  if (enable) {
    meadowAudio.playStarChime();
    showToast(`✨ Look up & drag all around! Click any of the ${CAT_CONSTELLATIONS.length} Cat Constellations for a book video!`);
  }
}

btnToggleSky.addEventListener("click", () => {
  unlockAudioOnce();
  setStarlightMode(!starlightMode);
});

// =========================================================================
// DIALOG 1: MOMMA AURELIA'S WISDOM & READING DATA
// =========================================================================
const wisdomTabsEl = document.getElementById("wisdom-tabs");
const wisdomCardEl = document.getElementById("wisdom-card-content");
document.getElementById("momma-greeting-text").textContent = `"${MOMMA_CAT_INTRO.greeting}"`;
document.getElementById("momma-invitation-text").textContent =
  MOMMA_CAT_INTRO.invitation +
  ` Plus, every new cat earns you +${POINTS_PER_BOOK} Paw Points to spend at the Cat Store on hats, collars, capes, and special treats!`;

function appendEmbeddedVideoCard(containerEl, videoInfo) {
  const statPill = document.createElement("div");
  statPill.className = "wisdom-stat-pill";
  statPill.textContent = `${videoInfo.icon} ${videoInfo.stat}`;
  containerEl.appendChild(statPill);

  const heading = document.createElement("h3");
  heading.textContent = videoInfo.headline;
  containerEl.appendChild(heading);

  const body = document.createElement("p");
  body.textContent = videoInfo.body;
  containerEl.appendChild(body);

  const frameWrap = document.createElement("div");
  frameWrap.className = "video-frame-wrap wisdom-video-wrap";
  const iframe = document.createElement("iframe");
  iframe.src = `https://www.youtube-nocookie.com/embed/${videoInfo.youtubeId}?rel=0`;
  iframe.title = videoInfo.title;
  iframe.allow =
    "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
  iframe.referrerPolicy = "strict-origin-when-cross-origin";
  iframe.allowFullscreen = true;
  frameWrap.appendChild(iframe);
  containerEl.appendChild(frameWrap);

  const linkRow = document.createElement("div");
  linkRow.className = "wisdom-video-footer";
  const src = document.createElement("span");
  src.className = "wisdom-source";
  src.textContent = `Video: ${videoInfo.source}`;
  const ytLink = document.createElement("a");
  ytLink.href = `https://www.youtube.com/watch?v=${videoInfo.youtubeId}`;
  ytLink.target = "_blank";
  ytLink.rel = "noopener noreferrer";
  ytLink.className = "btn btn-cream btn-small";
  ytLink.textContent = "▶ Open on YouTube ↗";
  linkRow.append(src, ytLink);
  containerEl.appendChild(linkRow);
}

function renderWisdomCard(index) {
  wisdomTabsEl.querySelectorAll(".wisdom-tab").forEach((tab, i) => {
    const active = i === index;
    tab.classList.toggle("active", active);
    tab.setAttribute("aria-selected", active ? "true" : "false");
  });

  wisdomCardEl.replaceChildren();

  // Last tab is Momma Aurelia's Reading Video!
  if (index === READING_DATA_CARDS.length) {
    meadowAudio.pauseForVideo();
    appendEmbeddedVideoCard(wisdomCardEl, MOMMA_CAT_INTRO.video);
    return;
  }

  meadowAudio.resumeAfterVideo();
  const card = READING_DATA_CARDS[index];

  const statPill = document.createElement("div");
  statPill.className = "wisdom-stat-pill";
  statPill.textContent = `${card.icon} ${card.stat}`;
  wisdomCardEl.appendChild(statPill);

  const heading = document.createElement("h3");
  heading.textContent = card.headline;
  wisdomCardEl.appendChild(heading);

  const body = document.createElement("p");
  body.textContent = card.body;
  wisdomCardEl.appendChild(body);

  if (card.chart) {
    const chartWrap = document.createElement("div");
    chartWrap.className = "data-chart";
    for (const row of card.chart) {
      const r = document.createElement("div");
      r.className = "chart-row";
      const lbl = document.createElement("span");
      lbl.className = "chart-label";
      lbl.textContent = row.label;
      const track = document.createElement("div");
      track.className = "chart-track";
      const bar = document.createElement("div");
      bar.className = row.highlight ? "chart-bar highlight" : "chart-bar";
      bar.style.width = `${Math.max(16, row.pct)}%`;
      bar.textContent = row.value;
      track.appendChild(bar);
      r.append(lbl, track);
      chartWrap.appendChild(r);
    }
    wisdomCardEl.appendChild(chartWrap);
  }

  if (card.highlights) {
    const ul = document.createElement("ul");
    ul.className = "wisdom-list";
    for (const item of card.highlights) {
      const li = document.createElement("li");
      li.textContent = item;
      ul.appendChild(li);
    }
    wisdomCardEl.appendChild(ul);
  }

  const src = document.createElement("p");
  src.className = "wisdom-source";
  src.textContent = `Reading Science Note: ${card.source}`;
  wisdomCardEl.appendChild(src);
}

READING_DATA_CARDS.forEach((card, idx) => {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "wisdom-tab";
  btn.setAttribute("role", "tab");
  btn.textContent = `${card.icon} ${card.badge}`;
  btn.addEventListener("click", () => renderWisdomCard(idx));
  wisdomTabsEl.appendChild(btn);
});
{
  const vidBtn = document.createElement("button");
  vidBtn.type = "button";
  vidBtn.className = "wisdom-tab wisdom-tab-video";
  vidBtn.setAttribute("role", "tab");
  vidBtn.textContent = `${MOMMA_CAT_INTRO.video.icon} ${MOMMA_CAT_INTRO.video.badge}`;
  vidBtn.addEventListener("click", () => renderWisdomCard(READING_DATA_CARDS.length));
  wisdomTabsEl.appendChild(vidBtn);
}
renderWisdomCard(0);

dialogMomma.addEventListener("close", () => {
  // Stop video cleanly if video tab was open & resume harp music
  const iframe = wisdomCardEl.querySelector("iframe");
  if (iframe) iframe.src = "about:blank";
  meadowAudio.resumeAfterVideo();
});

function openMommaDialog() {
  unlockAudioOnce();
  walkTarget = null;
  if (!dialogMomma.open) {
    renderWisdomCard(0);
    dialogMomma.showModal();
  }
}

document.getElementById("btn-open-momma").addEventListener("click", openMommaDialog);
document.getElementById("btn-proximity-talk").addEventListener("click", openMommaDialog);
document.getElementById("btn-momma-log-book").addEventListener("click", () => {
  dialogMomma.close();
  openBookDialog();
});

// =========================================================================
// DIALOG 2: ENTER A BOOK & GENERATE A NEW CAT (+50 PAW POINTS!)
// =========================================================================
const bookForm = document.getElementById("book-form");
const inputBookTitle = document.getElementById("input-book-title");
const inputBookAuthor = document.getElementById("input-book-author");
const inputCatName = document.getElementById("input-cat-name");
const inputBookNote = document.getElementById("input-book-note");
const previewSwatch = document.getElementById("preview-swatch");
const previewBreedHeading = document.getElementById("preview-breed-heading");
const previewTraitsText = document.getElementById("preview-traits-text");
const selectCatBreed = document.getElementById("select-cat-breed");
const selectCatPattern = document.getElementById("select-cat-pattern");
const starPicker = document.getElementById("star-picker");
let userCustomizedDraftLook = false;

function getRecentBreedIds() {
  return cats.slice(-3).map((c) => resolveCatAppearance(c.traits, c.id || c.name).breed.id);
}

for (const b of CAT_BREEDS) {
  const opt = document.createElement("option");
  opt.value = b.id;
  opt.textContent = `${b.emoji} ${b.label}`;
  selectCatBreed.appendChild(opt);
}
for (const p of COAT_PATTERNS) {
  const opt = document.createElement("option");
  opt.value = p.id;
  opt.textContent = p.label;
  selectCatPattern.appendChild(opt);
}

function renderDraftCatPreview() {
  const { breed, pattern, coat } = resolveCatAppearance(draftTraits, "draft");
  const eye = EYE_COLORS.find((e) => e.id === draftTraits.eyeId) || EYE_COLORS[0];
  const acc = ACCESSORIES.find((a) => a.id === draftTraits.accessoryId) || ACCESSORIES[0];
  previewSwatch.style.background = `linear-gradient(135deg, ${coat.primary} 48%, ${coat.secondary} 78%, ${coat.stripes || coat.secondary} 100%)`;
  previewBreedHeading.textContent = `${breed.emoji} ${breed.label} • ${pattern.label}`;
  previewTraitsText.textContent = `${coat.label} with ${eye.label} eyes & ${acc.label}`;
  selectCatBreed.value = breed.id;
  selectCatPattern.value = pattern.id;
}

selectCatBreed.addEventListener("change", () => {
  userCustomizedDraftLook = true;
  draftTraits = { ...draftTraits, breedId: selectCatBreed.value };
  renderDraftCatPreview();
});

selectCatPattern.addEventListener("change", () => {
  userCustomizedDraftLook = true;
  draftTraits = { ...draftTraits, patternId: selectCatPattern.value };
  renderDraftCatPreview();
});

function setStarRating(val) {
  selectedRating = val;
  starPicker.querySelectorAll(".star-btn").forEach((btn) => {
    const star = Number(btn.dataset.star);
    btn.classList.toggle("active", star <= val);
  });
}

starPicker.querySelectorAll(".star-btn").forEach((btn) => {
  btn.addEventListener("click", () => setStarRating(Number(btn.dataset.star)));
});

document.getElementById("btn-suggest-name").addEventListener("click", () => {
  inputCatName.value = suggestCatName(
    inputBookTitle.value,
    cats.map((c) => c.name)
  );
});

document.getElementById("btn-reroll-look").addEventListener("click", () => {
  userCustomizedDraftLook = true;
  draftTraits = generateCatTraits(Math.floor(Math.random() * 1e9), [draftTraits.breedId]);
  renderDraftCatPreview();
});

inputBookTitle.addEventListener("input", () => {
  if (!userCustomizedDraftLook && inputBookTitle.value.trim().length >= 3) {
    draftTraits = generateCatTraits(
      hashString(inputBookTitle.value.trim().toLowerCase() + cats.length),
      getRecentBreedIds()
    );
    renderDraftCatPreview();
  }
});

function openBookDialog(prefill = null) {
  unlockAudioOnce();
  walkTarget = null;
  bookForm.reset();
  setStarRating(5);
  userCustomizedDraftLook = false;

  if (prefill) {
    if (prefill.bookTitle) inputBookTitle.value = prefill.bookTitle;
    if (prefill.bookAuthor) inputBookAuthor.value = prefill.bookAuthor;
    draftTraits = generateCatTraits(
      hashString((prefill.bookTitle || "").toLowerCase() + cats.length),
      getRecentBreedIds()
    );
  } else {
    draftTraits = generateCatTraits(Date.now() + cats.length * 7919, getRecentBreedIds());
  }
  renderDraftCatPreview();
  dialogBook.showModal();
  window.setTimeout(() => (prefill?.bookTitle ? inputCatName.focus() : inputBookTitle.focus()), 60);
}

document.getElementById("btn-open-log-book").addEventListener("click", () => openBookDialog());
document.getElementById("btn-journal-add-book").addEventListener("click", () => {
  dialogJournal.close();
  openBookDialog();
});
document.getElementById("btn-store-add-book").addEventListener("click", () => {
  dialogStore.close();
  openBookDialog();
});

bookForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const bookTitle = inputBookTitle.value.trim();
  if (!bookTitle) {
    inputBookTitle.focus();
    return;
  }

  const existingNames = cats.map((c) => c.name);
  const catName = inputCatName.value.trim() || suggestCatName(bookTitle, existingNames);
  const position = computeCatMeadowPosition(cats);

  const newCat = {
    id: `cat_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    name: catName,
    bookTitle,
    bookAuthor: inputBookAuthor.value.trim(),
    bookNote: inputBookNote.value.trim(),
    rating: selectedRating,
    treatsCount: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    traits: { ...draftTraits },
    position,
  };

  cats.push(newCat);
  pawPoints += POINTS_PER_BOOK;
  await persistAll();

  const mesh = addCatToScene(newCat, true);
  cottage.syncBooks(cats);
  updateHudStats();
  dialogBook.close();

  // Exit starlight sky so Isla clearly sees her new cat arrive in the meadow
  if (starlightMode) setStarlightMode(false);

  celebrationBoost = 1.0;
  const songTitle = meadowAudio.playNewCatSong(cats.length, bookTitle);
  window.setTimeout(() => meadowAudio.playGentleMeow(0.25), 550);
  spawnArrivalSparkles(position.x, getGroundHeight(position.x, position.z), position.z);

  focusOverride = {
    target: new THREE.Vector3(position.x, 0.7, position.z),
    timer: 3.4,
  };
  const newCatAppearance = resolveCatAppearance(newCat.traits, newCat.id);
  const unlockedNewSpecialFish = cats.length > 0 && cats.length % 10 === 0;
  if (unlockedNewSpecialFish) {
    showToast(
      `🌟 ${cats.length} Books!! Welcome ${catName} the ${newCatAppearance.breed.emoji} ${newCatAppearance.breed.label} & a new Special Pond Fish! 🐟`
    );
  } else {
    showToast(
      `🎵 Welcome ${catName} (${newCatAppearance.breed.emoji} ${newCatAppearance.breed.label})! Momma plays "${songTitle}" (+${POINTS_PER_BOOK} ⭐)`
    );
  }

  const toCatX = position.x - isla.position.x;
  const toCatZ = position.z - isla.position.z;
  const dist = Math.hypot(toCatX, toCatZ);
  if (dist > 2.8) {
    walkTarget = new THREE.Vector3(
      position.x - (toCatX / dist) * 2.3,
      0,
      position.z - (toCatZ / dist) * 2.3
    );
  }
  mesh.userData.happyHop = 1.0;
});

// =========================================================================
// GIFTING HELPER (EQUIP HATS/COLLARS OR FEED SPECIAL FOOD TO ANY CAT)
// =========================================================================
async function giveItemToCat(itemId, catId, removeFromBagIndex = -1) {
  const item = getStoreItem(itemId);
  const cat = cats.find((c) => c.id === catId);
  const mesh = catMeshes.get(catId);
  if (!item || !cat) return false;

  if (removeFromBagIndex >= 0) {
    presentBag.splice(removeFromBagIndex, 1);
  }

  if (item.category === "hat") {
    cat.equippedHat = item.id;
    cat.updatedAt = new Date().toISOString();
    if (mesh) {
      refreshCatEquipment(mesh, cat);
      mesh.userData.happyHop = 1.0;
      spawnArrivalSparkles(mesh.position.x, mesh.position.y, mesh.position.z);
    }
    meadowAudio.playStarChime();
    showToast(`${item.emoji} ${cat.name} is now wearing the ${item.name}!`);
  } else if (item.category === "collar") {
    cat.equippedCollar = item.id;
    cat.updatedAt = new Date().toISOString();
    if (mesh) {
      refreshCatEquipment(mesh, cat);
      mesh.userData.happyHop = 1.0;
      spawnArrivalSparkles(mesh.position.x, mesh.position.y, mesh.position.z);
    }
    meadowAudio.playStarChime();
    showToast(`${item.emoji} ${cat.name} loves the new ${item.name}!`);
  } else if (item.category === "food") {
    cat.treatsCount = (cat.treatsCount || 0) + 1;
    cat.lastTreat = item.name;
    cat.updatedAt = new Date().toISOString();
    if (mesh) {
      mesh.userData.happyHop = 1.0;
      spawnTreatBurst(mesh.position.x, mesh.position.y, mesh.position.z, item.emoji);
    }
    meadowAudio.playGentleMeow(0.3);
    showToast(`${item.emoji} ${cat.name} ${item.reaction}`);
  }

  if (mesh) {
    focusOverride = {
      target: new THREE.Vector3(mesh.position.x, 0.7, mesh.position.z),
      timer: 2.4,
    };
  }

  await persistAll();
  updateHudStats();
  return true;
}

// =========================================================================
// DIALOG 3: CLICKED CAT DETAILS (NAME + BOOK READ + PET + GIFTS + EDIT)
// =========================================================================
const detailView = document.getElementById("cat-detail-view");
const editForm = document.getElementById("cat-edit-form");

function renderCatGiftsSection(cat) {
  const hatItem = cat.equippedHat ? getStoreItem(cat.equippedHat) : null;
  const collarItem = cat.equippedCollar ? getStoreItem(cat.equippedCollar) : null;

  const wornParts = [];
  if (hatItem) wornParts.push(`${hatItem.emoji} ${hatItem.name}`);
  if (collarItem) wornParts.push(`${collarItem.emoji} ${collarItem.name}`);
  document.getElementById("detail-wearing-summary").textContent =
    wornParts.length > 0 ? `Wearing: ${wornParts.join(" + ")}` : "🐾 Starter Meadow Look";

  const treats = cat.treatsCount || 0;
  document.getElementById("detail-treats-summary").textContent =
    `🐟 ${treats} ${treats === 1 ? "Treat" : "Treats"} Enjoyed`;

  const bagWrap = document.getElementById("detail-bag-gifts");
  bagWrap.replaceChildren();

  if (presentBag.length > 0) {
    presentBag.forEach((itemId, bagIdx) => {
      const item = getStoreItem(itemId);
      if (!item) return;
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "gift-chip-btn";
      chip.textContent = `🎁 Give ${item.emoji} ${item.name}`;
      chip.addEventListener("click", async () => {
        await giveItemToCat(itemId, cat.id, bagIdx);
        renderCatGiftsSection(cat);
      });
      bagWrap.appendChild(chip);
    });
  }
}

function openCatDetailDialog(catId) {
  unlockAudioOnce();
  const cat = cats.find((c) => c.id === catId);
  if (!cat) return;

  activeDetailCatId = catId;
  detailView.classList.remove("hidden");
  editForm.classList.add("hidden");

  const { breed, pattern, coat } = resolveCatAppearance(cat.traits, cat.id || cat.name);
  const acc = ACCESSORIES.find((a) => a.id === cat.traits?.accessoryId) || ACCESSORIES[0];

  const orb = document.getElementById("detail-coat-orb");
  orb.style.background = `linear-gradient(135deg, ${coat.primary} 52%, ${coat.secondary} 100%)`;

  document.getElementById("detail-coat-label").textContent = `${breed.emoji} ${breed.label} • ${pattern.label} (${coat.label}) • ${acc.label}`;
  document.getElementById("detail-cat-name").textContent = cat.name;
  document.getElementById("detail-personality").textContent =
    `${cat.name} ${cat.traits?.personality || "loves listening to stories in the clearing"}.`;

  document.getElementById("detail-book-title").textContent = cat.bookTitle;
  const authorEl = document.getElementById("detail-book-author");
  authorEl.textContent = cat.bookAuthor ? `by ${cat.bookAuthor}` : "";
  authorEl.classList.toggle("hidden", !cat.bookAuthor);

  const rating = Math.max(1, Math.min(5, cat.rating || 5));
  document.getElementById("detail-book-stars").textContent = "★".repeat(rating) + "☆".repeat(5 - rating);

  const noteEl = document.getElementById("detail-book-note");
  noteEl.textContent = cat.bookNote ? `"${cat.bookNote}"` : "";
  noteEl.classList.toggle("hidden", !cat.bookNote);

  const dateObj = new Date(cat.createdAt || Date.now());
  const formattedDate = Number.isNaN(dateObj.getTime())
    ? ""
    : dateObj.toLocaleDateString(undefined, { month: "long", day: "numeric", year: "numeric" });
  document.getElementById("detail-book-date").textContent = formattedDate
    ? `Welcomed to Isla's Clearing on ${formattedDate}`
    : "";

  document.getElementById("btn-pet-cat").textContent = `♥ Pet ${cat.name}`;
  renderCatGiftsSection(cat);

  const mesh = catMeshes.get(catId);
  if (mesh) {
    mesh.userData.happyHop = 1.0;
    meadowAudio.playGentleMeow((hashString(cat.name) % 5) * 0.1 - 0.2);
  }

  dialogDetail.showModal();
}

document.getElementById("btn-pet-cat").addEventListener("click", () => {
  const cat = cats.find((c) => c.id === activeDetailCatId);
  const mesh = catMeshes.get(activeDetailCatId);
  if (!cat || !mesh) return;
  mesh.userData.happyHop = 1.0;
  spawnHeartBurst(mesh.position.x, mesh.position.y, mesh.position.z);
  meadowAudio.playGentleMeow((Math.random() - 0.5) * 0.4);
  showToast(`♥ ${cat.name} purrs happily!`);
});

document.getElementById("btn-detail-open-store").addEventListener("click", () => {
  const targetId = activeDetailCatId;
  dialogDetail.close();
  openStoreDialog(targetId);
});

document.getElementById("btn-edit-cat").addEventListener("click", () => {
  const cat = cats.find((c) => c.id === activeDetailCatId);
  if (!cat) return;
  document.getElementById("edit-cat-name").value = cat.name;
  document.getElementById("edit-book-title").value = cat.bookTitle;
  document.getElementById("edit-book-author").value = cat.bookAuthor || "";
  document.getElementById("edit-book-note").value = cat.bookNote || "";
  detailView.classList.add("hidden");
  editForm.classList.remove("hidden");
});

document.getElementById("btn-cancel-edit").addEventListener("click", () => {
  editForm.classList.add("hidden");
  detailView.classList.remove("hidden");
});

editForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const cat = cats.find((c) => c.id === activeDetailCatId);
  if (!cat) return;
  cat.name = document.getElementById("edit-cat-name").value.trim() || cat.name;
  cat.bookTitle = document.getElementById("edit-book-title").value.trim() || cat.bookTitle;
  cat.bookAuthor = document.getElementById("edit-book-author").value.trim();
  cat.bookNote = document.getElementById("edit-book-note").value.trim();
  cat.updatedAt = new Date().toISOString();

  await persistAll();
  const mesh = catMeshes.get(cat.id);
  if (mesh) {
    mesh.userData.record = cat;
    updateNameTag(mesh, cat.name, cat.bookTitle);
  }
  cottage.syncBooks(cats);
  openCatDetailDialog(cat.id);
});

document.getElementById("btn-delete-cat").addEventListener("click", async () => {
  const cat = cats.find((c) => c.id === activeDetailCatId);
  if (!cat) return;
  const confirmed = window.confirm(`Remove ${cat.name} ("${cat.bookTitle}") from the clearing?`);
  if (!confirmed) return;

  cats = cats.filter((c) => c.id !== cat.id);
  removeCatFromScene(cat.id);
  cottage.syncBooks(cats);
  await persistAll();
  updateHudStats();
  dialogDetail.close();
  showToast(`${cat.name} wandered gently out of the clearing.`);
});

// =========================================================================
// DIALOG 4: READING JOURNAL & BACKUP TOOLS
// =========================================================================
function openJournalDialog() {
  unlockAudioOnce();
  const banner = document.getElementById("journal-milestone-banner");
  const grid = document.getElementById("journal-cat-grid");
  const { current, next } = getMilestone(cats.length);

  banner.replaceChildren();
  const top = document.createElement("div");
  top.className = "milestone-top";
  const left = document.createElement("span");
  left.textContent = `${current.emoji} ${current.title} • ⭐ ${pawPoints} pts • 🥚 ${foundEggs.length}/${ISLA_EASTER_EGGS.length} Secrets`;
  const right = document.createElement("span");
  right.textContent = next
    ? `${cats.length} / ${next.books} books to "${next.title}"`
    : `${cats.length} books read!`;
  top.append(left, right);

  const note = document.createElement("p");
  note.className = "milestone-note";
  note.textContent = current.note;

  const track = document.createElement("div");
  track.className = "milestone-progress-track";
  const fill = document.createElement("div");
  fill.className = "milestone-progress-fill";
  const pct = next
    ? Math.min(100, Math.round(((cats.length - current.books) / Math.max(1, next.books - current.books)) * 100))
    : 100;
  fill.style.width = `${Math.max(6, pct)}%`;
  track.appendChild(fill);
  banner.append(top, note, track);

  grid.replaceChildren();
  if (cats.length === 0) {
    const empty = document.createElement("div");
    empty.className = "journal-empty";
    empty.textContent =
      "No cats in your meadow yet! Walk up to Momma Aurelia, explore the Sky Books constellations, or click 'Add Another Book' to welcome your very first cat.";
    grid.appendChild(empty);
  } else {
    for (const cat of [...cats].reverse()) {
      const { breed, pattern, coat } = resolveCatAppearance(cat.traits, cat.id || cat.name);
      const card = document.createElement("button");
      card.type = "button";
      card.className = "journal-cat-card";

      const head = document.createElement("div");
      head.className = "journal-card-head";
      const dot = document.createElement("span");
      dot.className = "journal-dot";
      dot.style.background = `linear-gradient(135deg, ${coat.primary} 55%, ${coat.secondary} 100%)`;
      const nameEl = document.createElement("strong");
      nameEl.textContent = `${cat.name} (${breed.label})`;
      head.append(dot, nameEl);

      const bookEl = document.createElement("div");
      bookEl.className = "journal-book-title";
      bookEl.textContent = `📖 ${cat.bookTitle}`;

      const metaEl = document.createElement("div");
      metaEl.className = "journal-card-meta";
      metaEl.textContent = cat.bookAuthor ? `${pattern.label} • by ${cat.bookAuthor}` : `${pattern.label} • ${coat.label}`;

      card.append(head, bookEl, metaEl);
      card.addEventListener("click", () => {
        dialogJournal.close();
        const mesh = catMeshes.get(cat.id);
        if (mesh) {
          focusOverride = {
            target: new THREE.Vector3(mesh.position.x, 0.65, mesh.position.z),
            timer: 2.8,
          };
        }
        openCatDetailDialog(cat.id);
      });
      grid.appendChild(card);
    }
  }

  dialogJournal.showModal();
}

document.getElementById("btn-open-journal").addEventListener("click", openJournalDialog);

document.getElementById("btn-export-backup").addEventListener("click", () => {
  exportGardenToFile({
    cats,
    points: pawPoints,
    bag: presentBag,
    fishFood: fishFoodCount,
    specialFish,
    structures: unlockedStructures,
    foundEggs,
    avatar: avatarConfig,
  });
  showToast("💾 Saved a backup file of Isla's clearing!");
});

document.getElementById("input-import-backup").addEventListener("change", async (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  try {
    const text = await file.text();
    const parsed = JSON.parse(text);
    const incoming = Array.isArray(parsed) ? parsed : parsed.cats;
    if (!Array.isArray(incoming)) throw new Error("Invalid backup file");

    const byId = new Map(cats.map((c) => [c.id, c]));
    let added = 0;
    for (const c of incoming) {
      if (c && c.id && c.name && c.bookTitle && !byId.has(c.id)) {
        if (!c.position) c.position = computeCatMeadowPosition(Array.from(byId.values()));
        byId.set(c.id, c);
        added++;
      }
    }
    cats = Array.from(byId.values());
    if (typeof parsed.points === "number" && parsed.points > pawPoints) {
      pawPoints = parsed.points;
    }
    if (Array.isArray(parsed.bag) && parsed.bag.length > presentBag.length) {
      presentBag = parsed.bag;
    }
    if (typeof parsed.fishFood === "number" && parsed.fishFood > fishFoodCount) {
      fishFoodCount = parsed.fishFood;
    }
    if (Array.isArray(parsed.specialFish) && parsed.specialFish.length > specialFish.length) {
      specialFish = parsed.specialFish;
      pond.syncSpecialFish(specialFish);
    }
    if (Array.isArray(parsed.structures)) {
      const mergedStruct = new Set([...unlockedStructures, ...parsed.structures]);
      unlockedStructures = Array.from(mergedStruct);
      playStructures.sync(unlockedStructures);
    }
    if (Array.isArray(parsed.foundEggs)) {
      foundEggs = Array.from(new Set([...foundEggs, ...parsed.foundEggs]));
      easterEggs.markFound(foundEggs);
    }
    if (parsed.avatar && typeof parsed.avatar === "object") {
      avatarConfig = { ...DEFAULT_AVATAR, ...parsed.avatar };
      updateIslaAppearance(isla, avatarConfig);
    }
    await persistAll();
    syncAllCatsToScene();
    openJournalDialog();
    showToast(`📂 Restored ${added} cat${added === 1 ? "" : "s"} into the clearing!`);
  } catch {
    showToast("Could not read that backup file.");
  }
  e.target.value = "";
});

// =========================================================================
// DIALOG 5: SKY CAT CONSTELLATIONS (BOOK RECOMMENDATIONS + YOUTUBE VIDEO)
// =========================================================================
const constellationPillsEl = document.getElementById("constellation-pills");
const constellationIframe = document.getElementById("constellation-video-iframe");

function renderConstellationModal(constellationId) {
  const item = CAT_CONSTELLATIONS.find((c) => c.id === constellationId) || CAT_CONSTELLATIONS[0];
  activeConstellationId = item.id;

  constellationPillsEl.querySelectorAll(".constellation-pill").forEach((pill) => {
    const active = pill.dataset.id === item.id;
    pill.classList.toggle("active", active);
    pill.setAttribute("aria-selected", active ? "true" : "false");
    if (active) {
      pill.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
    }
  });

  document.getElementById("constellation-name-badge").textContent = `✦ ${item.constellationName} Constellation ✦`;
  document.getElementById("constellation-book-title").textContent = item.bookTitle;
  document.getElementById("constellation-book-author").textContent = `by ${item.bookAuthor}`;
  document.getElementById("constellation-vibe").textContent = item.readingVibe;
  document.getElementById("constellation-hook").textContent = item.adventureHook;
  document.getElementById("constellation-why").textContent = item.whyGreatForIsla;

  const embedUrl = `https://www.youtube-nocookie.com/embed/${item.youtubeId}?rel=0`;
  constellationIframe.src = embedUrl;
  constellationIframe.title = item.videoTitle;

  const ytLink = document.getElementById("constellation-youtube-link");
  ytLink.href = `https://www.youtube.com/watch?v=${item.youtubeId}`;

  const alreadyRead = cats.some(
    (c) => c.bookTitle.trim().toLowerCase() === item.bookTitle.trim().toLowerCase()
  );
  document.getElementById("constellation-already-read").classList.toggle("hidden", !alreadyRead);
}

CAT_CONSTELLATIONS.forEach((c) => {
  const pill = document.createElement("button");
  pill.type = "button";
  pill.className = "constellation-pill";
  pill.dataset.id = c.id;
  pill.setAttribute("role", "tab");
  pill.textContent = `✦ ${c.shortLabel}`;
  pill.addEventListener("click", () => renderConstellationModal(c.id));
  constellationPillsEl.appendChild(pill);
});

function openConstellationDialog(constellationId) {
  unlockAudioOnce();
  walkTarget = null;
  meadowAudio.playStarChime();
  // Pause Momma Aurelia's harp while watching the YouTube trailer
  window.setTimeout(() => meadowAudio.pauseForVideo(), 350);
  renderConstellationModal(constellationId);
  if (!dialogConstellation.open) dialogConstellation.showModal();
}

dialogConstellation.addEventListener("close", () => {
  // Stop YouTube video playback cleanly & resume harp music
  constellationIframe.src = "about:blank";
  meadowAudio.resumeAfterVideo();
});

document.getElementById("btn-prev-constellation").addEventListener("click", () => {
  const idx = CAT_CONSTELLATIONS.findIndex((c) => c.id === activeConstellationId);
  const nextIdx = (idx - 1 + CAT_CONSTELLATIONS.length) % CAT_CONSTELLATIONS.length;
  renderConstellationModal(CAT_CONSTELLATIONS[nextIdx].id);
});

document.getElementById("btn-next-constellation").addEventListener("click", () => {
  const idx = CAT_CONSTELLATIONS.findIndex((c) => c.id === activeConstellationId);
  const nextIdx = (idx + 1) % CAT_CONSTELLATIONS.length;
  renderConstellationModal(CAT_CONSTELLATIONS[nextIdx].id);
});

document.getElementById("btn-constellation-log-book").addEventListener("click", () => {
  const item = CAT_CONSTELLATIONS.find((c) => c.id === activeConstellationId);
  dialogConstellation.close();
  openBookDialog(item ? { bookTitle: item.bookTitle, bookAuthor: item.bookAuthor } : null);
});

// =========================================================================
// DIALOG 6: COZY CAT STORE (SPEND PAW POINTS ON HATS, COLLARS & FOOD!)
// =========================================================================
const storeSelectEl = document.getElementById("store-cat-select");
const storeGridEl = document.getElementById("store-items-grid");
const storeBalanceEl = document.getElementById("store-points-balance");
const storeTabsEl = document.getElementById("store-tabs");
const tabStoreBagEl = document.getElementById("tab-store-bag");

function populateStoreRecipientSelect(preferredCatId = null) {
  const currentVal = preferredCatId || storeSelectEl.value;
  storeSelectEl.replaceChildren();

  if (cats.length === 0) {
    const opt = document.createElement("option");
    opt.value = "__bag__";
    opt.textContent = "🎒 Save in Present Bag (for your first cat!)";
    storeSelectEl.appendChild(opt);
    return;
  }

  for (const c of cats) {
    const opt = document.createElement("option");
    opt.value = c.id;
    opt.textContent = `🐱 ${c.name} (${c.bookTitle})`;
    storeSelectEl.appendChild(opt);
  }
  const bagOpt = document.createElement("option");
  bagOpt.value = "__bag__";
  bagOpt.textContent = "🎒 Save in Present Bag for later";
  storeSelectEl.appendChild(bagOpt);

  if (currentVal && Array.from(storeSelectEl.options).some((o) => o.value === currentVal)) {
    storeSelectEl.value = currentVal;
  } else {
    storeSelectEl.value = cats[cats.length - 1].id;
  }
}

function renderStoreDialog() {
  storeBalanceEl.textContent = `⭐ ${pawPoints}`;
  tabStoreBagEl.textContent = `🎒 Present Bag (${presentBag.length})`;

  storeTabsEl.querySelectorAll("[data-store-tab]").forEach((btn) => {
    const active = btn.dataset.storeTab === activeStoreTab;
    btn.classList.toggle("active", active);
    btn.setAttribute("aria-selected", active ? "true" : "false");
  });

  storeGridEl.replaceChildren();

  if (activeStoreTab === "bag") {
    if (presentBag.length === 0) {
      const empty = document.createElement("div");
      empty.className = "journal-empty";
      empty.textContent =
        "Your Present Bag is empty! Buy hats, collars, or special treats from the Cat Store and save them here or give them right to your cats.";
      storeGridEl.appendChild(empty);
      return;
    }

    presentBag.forEach((itemId, idx) => {
      const item = getStoreItem(itemId);
      if (!item) return;
      const card = document.createElement("div");
      card.className = "store-item-card";

      const top = document.createElement("div");
      top.className = "store-item-top";
      const orb = document.createElement("div");
      orb.className = "store-emoji-orb";
      orb.textContent = item.emoji;
      const info = document.createElement("div");
      const h4 = document.createElement("h4");
      h4.textContent = item.name;
      const tag = document.createElement("div");
      tag.className = "store-price-tag";
      tag.textContent = "Owned • Ready to Gift";
      info.append(h4, tag);
      top.append(orb, info);

      const desc = document.createElement("p");
      desc.className = "store-item-desc";
      desc.textContent = item.description;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn btn-primary btn-small store-buy-btn";
      const chosenCat = cats.find((c) => c.id === storeSelectEl.value);
      btn.disabled = !chosenCat;
      btn.textContent = chosenCat ? `🎁 Give to ${chosenCat.name}` : "Add a Cat First";
      btn.addEventListener("click", async () => {
        if (!chosenCat) return;
        await giveItemToCat(item.id, chosenCat.id, idx);
        renderStoreDialog();
      });

      card.append(top, desc, btn);
      storeGridEl.appendChild(card);
    });
    return;
  }

  const filtered = STORE_ITEMS.filter((item) => item.category === activeStoreTab);
  const selectedRecipient = storeSelectEl.value;
  const chosenCat = cats.find((c) => c.id === selectedRecipient);

  // Hide cat recipient bar when browsing Meadow Toys & Play Structures
  const recipientBar = storeSelectEl.closest(".store-recipient-bar");
  if (recipientBar) {
    recipientBar.classList.toggle("hidden", activeStoreTab === "play");
  }

  for (const item of filtered) {
    const card = document.createElement("div");
    card.className = "store-item-card";

    const top = document.createElement("div");
    top.className = "store-item-top";
    const orb = document.createElement("div");
    orb.className = "store-emoji-orb";
    orb.textContent = item.emoji;
    const info = document.createElement("div");
    const h4 = document.createElement("h4");
    h4.textContent = item.name;
    const price = document.createElement("div");
    price.className = "store-price-tag";

    const alreadyBuilt = item.isStructure && unlockedStructures.includes(item.id);
    const booksNeeded = item.unlockBooks || 0;
    const isMilestoneLocked = item.isStructure && cats.length < booksNeeded;

    if (alreadyBuilt) {
      price.textContent = "✅ Placed in Isla's Clearing!";
    } else if (isMilestoneLocked) {
      price.textContent = `🔒 Unlocks at ${booksNeeded} Books • ⭐ ${item.price} pts`;
    } else if (item.isPondFood) {
      price.textContent = `⭐ ${item.price} pts • Owned: 🫧 ${fishFoodCount}`;
    } else {
      price.textContent = `⭐ ${item.price} Paw Points`;
    }
    info.append(h4, price);
    top.append(orb, info);

    const desc = document.createElement("p");
    desc.className = "store-item-desc";
    desc.textContent = item.description;

    const canAfford = pawPoints >= item.price;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className =
      alreadyBuilt
        ? "btn btn-cream btn-small store-buy-btn"
        : !isMilestoneLocked && canAfford
          ? "btn btn-gold btn-small store-buy-btn"
          : "btn btn-cream btn-small store-buy-btn";

    if (alreadyBuilt) {
      btn.disabled = false;
      btn.textContent = `👀 Visit ${item.name}`;
    } else if (isMilestoneLocked) {
      btn.disabled = true;
      btn.textContent = `Read ${booksNeeded - cats.length} more ${booksNeeded - cats.length === 1 ? "book" : "books"} to unlock`;
    } else if (!canAfford) {
      btn.disabled = true;
      btn.textContent = `Need ⭐ ${item.price - pawPoints} more pts`;
    } else if (item.isPondFood) {
      btn.textContent = `🫧 Buy Fish Food (${item.price} pts)`;
    } else if (item.isStructure) {
      btn.textContent = `✨ Place in Meadow (${item.price} pts)`;
    } else if (chosenCat) {
      btn.textContent =
        item.category === "food"
          ? `🍽️ Feed ${chosenCat.name} (${item.price} pts)`
          : `🎁 Gift to ${chosenCat.name} (${item.price} pts)`;
    } else {
      btn.textContent = `🎒 Buy for Bag (${item.price} pts)`;
    }

    btn.addEventListener("click", async () => {
      if (alreadyBuilt) {
        dialogStore.close();
        const m = playStructures.interact(item.id);
        if (m) {
          focusOverride = { target: new THREE.Vector3(m.position.x, m.position.y + 1.0, m.position.z), timer: 3.0 };
          spawnArrivalSparkles(m.position.x, m.position.y, m.position.z);
          meadowAudio.playStarChime();
          showToast(item.interactText || `${item.emoji} Playing with ${item.name}!`);
        }
        return;
      }

      if (isMilestoneLocked || pawPoints < item.price) return;
      pawPoints -= item.price;

      if (item.isPondFood) {
        fishFoodCount += 1;
        await persistAll();
        updateHudStats();
        meadowAudio.playStarChime();
        showToast(`🫧 Bought Sparkling Pond Fish Food! Click the Fish Pond to feed the fish! (Own ${fishFoodCount})`);
      } else if (item.isStructure) {
        unlockedStructures.push(item.id);
        await persistAll();
        updateHudStats();
        const mesh = playStructures.addNew(item.id);
        dialogStore.close();
        meadowAudio.playCelebrationGlissando();
        if (mesh) {
          spawnArrivalSparkles(mesh.position.x, mesh.position.y, mesh.position.z);
          focusOverride = {
            target: new THREE.Vector3(mesh.position.x, mesh.position.y + 1.1, mesh.position.z),
            timer: 3.6,
          };
        }
        showToast(`✨ ${item.emoji} ${item.name} is now in Isla's Cat Clearing! Click it to play!`);
        return;
      } else if (chosenCat) {
        await giveItemToCat(item.id, chosenCat.id, -1);
      } else {
        presentBag.push(item.id);
        await persistAll();
        updateHudStats();
        meadowAudio.playStarChime();
        showToast(`🛍️ Added ${item.emoji} ${item.name} to Isla's Present Bag!`);
      }
      renderStoreDialog();
    });

    card.append(top, desc, btn);
    storeGridEl.appendChild(card);
  }
}

storeTabsEl.querySelectorAll("[data-store-tab]").forEach((btn) => {
  btn.addEventListener("click", () => {
    activeStoreTab = btn.dataset.storeTab;
    renderStoreDialog();
  });
});

storeSelectEl.addEventListener("change", renderStoreDialog);

function openStoreDialog(preferredCatId = null, initialTab = null) {
  unlockAudioOnce();
  walkTarget = null;
  if (initialTab) activeStoreTab = initialTab;
  populateStoreRecipientSelect(preferredCatId);
  renderStoreDialog();
  if (!dialogStore.open) dialogStore.showModal();
}

document.getElementById("btn-open-store").addEventListener("click", () => openStoreDialog());

// =========================================================================
// DIALOG 7: MEADOW FISH POND (FEED FISH & ADD SPECIAL FISH EVERY 10 BOOKS!)
// =========================================================================
const specialFishForm = document.getElementById("special-fish-form");
const inputSpecialFishName = document.getElementById("input-special-fish-name");

function renderPondDialog() {
  document.getElementById("pond-food-count").textContent = `🫧 ${fishFoodCount}`;
  const feedBtn = document.getElementById("btn-feed-pond");
  feedBtn.disabled = fishFoodCount <= 0;
  feedBtn.textContent =
    fishFoodCount > 0 ? `🫧 Sprinkle Fish Food! (${fishFoodCount} left)` : "🫧 Out of Fish Food";

  const earnedSlots = Math.floor(cats.length / 10);
  const unclaimed = earnedSlots > specialFish.length;
  const nextTier = getSpecialFishTier(specialFish.length);

  const titleEl = document.getElementById("pond-milestone-title");
  const progEl = document.getElementById("pond-milestone-progress");
  const descEl = document.getElementById("pond-milestone-desc");
  const fillEl = document.getElementById("pond-progress-fill");

  if (unclaimed) {
    titleEl.textContent = `🎉 READY! Unlock ${nextTier.emoji} ${nextTier.species}!`;
    progEl.textContent = `${cats.length} / ${nextTier.booksRequired} books ✓`;
    descEl.textContent = `${nextTier.description} Name your special fish below to release it into the pond!`;
    fillEl.style.width = "100%";
    specialFishForm.classList.remove("hidden");
  } else {
    const booksIntoCycle = cats.length - specialFish.length * 10;
    const needed = nextTier.booksRequired;
    titleEl.textContent = `${nextTier.emoji} Next Special Fish: ${nextTier.species}`;
    progEl.textContent = `${cats.length} / ${needed} books`;
    descEl.textContent = `${nextTier.description} Read ${Math.max(0, needed - cats.length)} more books to add it to your pond!`;
    const pct = Math.min(100, Math.round((Math.max(0, booksIntoCycle) / 10) * 100));
    fillEl.style.width = `${Math.max(5, pct)}%`;
    specialFishForm.classList.add("hidden");
  }

  const listEl = document.getElementById("pond-fish-list");
  listEl.replaceChildren();

  const starterFish = [
    { name: "Tangerine", species: "Meadow Goldfish", emoji: "🐠", special: false },
    { name: "Coral", species: "Sunbeam Minnow", emoji: "🐟", special: false },
    { name: "Honeyfin", species: "Clover Koi", emoji: "🐠", special: false },
    { name: "Pebblefin", species: "Lakeside Shiner", emoji: "🐟", special: false },
    { name: "Blossom", species: "Lotus Goldfish", emoji: "🐠", special: false },
  ];

  for (const sf of specialFish) {
    const t = getSpecialFishTier((sf.tier || 1) - 1);
    const card = document.createElement("div");
    card.className = "pond-fish-card special";
    const icon = document.createElement("span");
    icon.className = "pond-fish-icon";
    icon.textContent = t.emoji;
    const textWrap = document.createElement("div");
    const nm = document.createElement("strong");
    nm.textContent = sf.name;
    const sp = document.createElement("span");
    sp.textContent = `${t.species} (${t.booksRequired}-Book Reward)`;
    textWrap.append(nm, sp);
    card.append(icon, textWrap);
    listEl.appendChild(card);
  }

  for (const f of starterFish) {
    const card = document.createElement("div");
    card.className = "pond-fish-card";
    const icon = document.createElement("span");
    icon.className = "pond-fish-icon";
    icon.textContent = f.emoji;
    const textWrap = document.createElement("div");
    const nm = document.createElement("strong");
    nm.textContent = f.name;
    const sp = document.createElement("span");
    sp.textContent = f.species;
    textWrap.append(nm, sp);
    card.append(icon, textWrap);
    listEl.appendChild(card);
  }
}

function openPondDialog() {
  unlockAudioOnce();
  walkTarget = null;
  renderPondDialog();
  if (!dialogPond.open) dialogPond.showModal();
}

document.getElementById("btn-feed-pond").addEventListener("click", async () => {
  if (fishFoodCount <= 0) return;
  fishFoodCount -= 1;
  await persistAll();
  pond.dropFishFood();
  dialogPond.close();
  meadowAudio.playStarChime();
  spawnTreatBurst(POND_CENTER.x, 0.3, POND_CENTER.z, "🐟");
  focusOverride = { target: new THREE.Vector3(POND_CENTER.x, 0.5, POND_CENTER.z), timer: 3.2 };
  showToast("🫧 Splash! All the fish swim up and leap for the Sparkling Fish Food!");
});

document.getElementById("btn-pond-buy-food").addEventListener("click", () => {
  dialogPond.close();
  openStoreDialog(null, "food");
});

specialFishForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const earnedSlots = Math.floor(cats.length / 10);
  if (earnedSlots <= specialFish.length) return;

  const tierCfg = getSpecialFishTier(specialFish.length);
  const name = inputSpecialFishName.value.trim() || tierCfg.species.split(" ")[0];
  const record = {
    id: `fish_${Date.now()}`,
    name,
    tier: tierCfg.tier,
    species: tierCfg.species,
    createdAt: new Date().toISOString(),
  };
  specialFish.push(record);
  await persistAll();
  pond.syncSpecialFish(specialFish);
  inputSpecialFishName.value = "";
  dialogPond.close();

  meadowAudio.playCelebrationGlissando();
  spawnArrivalSparkles(POND_CENTER.x, 0.4, POND_CENTER.z);
  focusOverride = { target: new THREE.Vector3(POND_CENTER.x, 0.5, POND_CENTER.z), timer: 3.5 };
  showToast(`${tierCfg.emoji} ${name} the ${tierCfg.species} splashed into Isla's Meadow Fish Pond!`);
});

// =========================================================================
// DIALOG 8: AUNTIE JUNIPER — FOCUS SUPERPOWER & READING WISDOM BY THE POND
// =========================================================================
const auntieTabsEl = document.getElementById("auntie-focus-tabs");
const auntieCardEl = document.getElementById("auntie-focus-card");
document.getElementById("auntie-greeting-text").textContent = `"${AUNTIE_CAT_INTRO.greeting}"`;
document.getElementById("auntie-promise-text").textContent = AUNTIE_CAT_INTRO.promise;

function renderAuntieFocusCard(index) {
  auntieTabsEl.querySelectorAll(".wisdom-tab").forEach((tab, i) => {
    const active = i === index;
    tab.classList.toggle("active", active);
    tab.setAttribute("aria-selected", active ? "true" : "false");
  });

  auntieCardEl.replaceChildren();

  // Last tab is Auntie Juniper's Focus Superpower Video!
  if (index === FOCUS_SUPERPOWER_CARDS.length) {
    meadowAudio.pauseForVideo();
    appendEmbeddedVideoCard(auntieCardEl, AUNTIE_CAT_INTRO.video);
    return;
  }

  meadowAudio.resumeAfterVideo();
  const card = FOCUS_SUPERPOWER_CARDS[index];

  const statPill = document.createElement("div");
  statPill.className = "wisdom-stat-pill";
  statPill.textContent = `${card.icon} ${card.stat}`;
  auntieCardEl.appendChild(statPill);

  const heading = document.createElement("h3");
  heading.textContent = card.headline;
  auntieCardEl.appendChild(heading);

  const body = document.createElement("p");
  body.textContent = card.body;
  auntieCardEl.appendChild(body);

  if (card.chart) {
    const chartWrap = document.createElement("div");
    chartWrap.className = "data-chart";
    for (const row of card.chart) {
      const r = document.createElement("div");
      r.className = "chart-row";
      const lbl = document.createElement("span");
      lbl.className = "chart-label";
      lbl.textContent = row.label;
      const track = document.createElement("div");
      track.className = "chart-track";
      const bar = document.createElement("div");
      bar.className = row.highlight ? "chart-bar highlight" : "chart-bar";
      bar.style.width = `${Math.max(16, row.pct)}%`;
      bar.textContent = row.value;
      track.appendChild(bar);
      r.append(lbl, track);
      chartWrap.appendChild(r);
    }
    auntieCardEl.appendChild(chartWrap);
  }

  if (card.highlights) {
    const ul = document.createElement("ul");
    ul.className = "wisdom-list";
    for (const item of card.highlights) {
      const li = document.createElement("li");
      li.textContent = item;
      ul.appendChild(li);
    }
    auntieCardEl.appendChild(ul);
  }

  const src = document.createElement("p");
  src.className = "wisdom-source";
  src.textContent = `Focus Science Note: ${card.source}`;
  auntieCardEl.appendChild(src);
}

FOCUS_SUPERPOWER_CARDS.forEach((card, idx) => {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "wisdom-tab";
  btn.setAttribute("role", "tab");
  btn.textContent = `${card.icon} ${card.badge}`;
  btn.addEventListener("click", () => renderAuntieFocusCard(idx));
  auntieTabsEl.appendChild(btn);
});
{
  const vidBtn = document.createElement("button");
  vidBtn.type = "button";
  vidBtn.className = "wisdom-tab wisdom-tab-video";
  vidBtn.setAttribute("role", "tab");
  vidBtn.textContent = `${AUNTIE_CAT_INTRO.video.icon} ${AUNTIE_CAT_INTRO.video.badge}`;
  vidBtn.addEventListener("click", () => renderAuntieFocusCard(FOCUS_SUPERPOWER_CARDS.length));
  auntieTabsEl.appendChild(vidBtn);
}
renderAuntieFocusCard(0);

dialogAuntie.addEventListener("close", () => {
  const iframe = auntieCardEl.querySelector("iframe");
  if (iframe) iframe.src = "about:blank";
  meadowAudio.resumeAfterVideo();
});

function openAuntieDialog() {
  unlockAudioOnce();
  walkTarget = null;
  meadowAudio.playStarChime();
  if (!dialogAuntie.open) {
    renderAuntieFocusCard(0);
    dialogAuntie.showModal();
  }
}

document.getElementById("btn-proximity-auntie").addEventListener("click", openAuntieDialog);
document.getElementById("btn-auntie-open-pond").addEventListener("click", () => {
  dialogAuntie.close();
  openPondDialog();
});
document.getElementById("btn-auntie-log-book").addEventListener("click", () => {
  dialogAuntie.close();
  openBookDialog();
});

// =========================================================================
// DIALOG 9: HIDDEN ISLA LORE EASTER EGGS (WOODLAND ANIMALS + VIDEOS!)
// =========================================================================
const eggVideoWrap = document.getElementById("egg-video-wrap");
const eggVideoIframe = document.getElementById("egg-video-iframe");
const eggYoutubeLink = document.getElementById("egg-youtube-link");

function renderEasterEggDialog(eggId) {
  const egg = ISLA_EASTER_EGGS.find((e) => e.id === eggId) || ISLA_EASTER_EGGS[0];
  document.getElementById("egg-animal-emoji").textContent = egg.animalEmoji;
  document.getElementById("egg-badge").textContent = `✨ Secret Isla Lore • ${egg.badge}`;
  document.getElementById("egg-story-title").textContent = egg.title;
  document.getElementById("egg-animal-name").textContent = `Told by ${egg.animalName}`;
  document.getElementById("egg-story-body").textContent = egg.story;
  document.getElementById("egg-fun-fact").textContent = `🌟 Fun Fact: ${egg.funFact}`;

  if (egg.youtubeId) {
    eggVideoWrap.classList.remove("hidden");
    eggVideoIframe.src = `https://www.youtube-nocookie.com/embed/${egg.youtubeId}?rel=0`;
    eggVideoIframe.title = egg.videoTitle || egg.title;
    eggYoutubeLink.href = `https://www.youtube.com/watch?v=${egg.youtubeId}`;
    eggYoutubeLink.classList.remove("hidden");
  } else {
    eggVideoWrap.classList.add("hidden");
    eggVideoIframe.src = "about:blank";
    eggYoutubeLink.classList.add("hidden");
  }

  document.getElementById("egg-tracker-count").textContent =
    `${foundEggs.length} / ${ISLA_EASTER_EGGS.length} Found`;

  const listEl = document.getElementById("egg-tracker-list");
  listEl.replaceChildren();
  let nextHint = "";

  for (const item of ISLA_EASTER_EGGS) {
    const discovered = foundEggs.includes(item.id);
    if (!discovered && !nextHint) nextHint = item.hint;
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = discovered
      ? item.id === egg.id
        ? "egg-chip active"
        : "egg-chip"
      : "egg-chip locked";
    chip.textContent = discovered ? `${item.animalEmoji} ${item.animalName.split(" ")[0]}` : "🥚 ???";
    if (discovered) {
      chip.addEventListener("click", () => renderEasterEggDialog(item.id));
    }
    listEl.appendChild(chip);
  }

  document.getElementById("egg-next-hint").textContent = nextHint
    ? `🧭 Next Clue: ${nextHint}`
    : "🎉 Amazing adventurer! You found all 6 hidden Isla secrets in the meadow!";
}

async function discoverEasterEgg(eggId) {
  unlockAudioOnce();
  walkTarget = null;
  const egg = ISLA_EASTER_EGGS.find((e) => e.id === eggId);
  if (!egg) return;

  const mesh = easterEggs.hop(eggId);
  const isFirstFind = !foundEggs.includes(eggId);

  if (isFirstFind) {
    foundEggs.push(eggId);
    pawPoints += egg.bonusPoints || 15;
    easterEggs.markFound(foundEggs);
    await persistAll();
    updateHudStats();
    meadowAudio.playCelebrationGlissando();
    if (mesh) spawnArrivalSparkles(mesh.position.x, mesh.position.y + 0.4, mesh.position.z);
    showToast(`🥚 Secret Found! ${egg.animalEmoji} ${egg.animalName} gave you +${egg.bonusPoints} Paw Points! ⭐`);
  } else {
    meadowAudio.playStarChime();
    if (mesh) spawnHeartBurst(mesh.position.x, mesh.position.y + 0.2, mesh.position.z);
  }

  renderEasterEggDialog(eggId);
  if (egg.youtubeId) {
    window.setTimeout(() => meadowAudio.pauseForVideo(), 350);
  }
  if (!dialogEasterEgg.open) dialogEasterEgg.showModal();
}

dialogEasterEgg.addEventListener("close", () => {
  eggVideoIframe.src = "about:blank";
  meadowAudio.resumeAfterVideo();
});

// =========================================================================
// DIALOG 10: CUSTOMIZE ISLA'S 3D AVATAR
// =========================================================================
const AVATAR_SKIN_TONES = ["#fde2c8", "#f6cfb0", "#e3b086", "#c68b5d", "#8d5938", "#5c3923"];
const AVATAR_HAIR_COLORS = ["#69422b", "#2a2220", "#d9a752", "#b8552f", "#8a5e3c", "#8e6cc9"];
const AVATAR_HAIR_STYLES = [
  { id: "bob", label: "Cozy Bob" },
  { id: "pigtails", label: "Twin Pigtails" },
  { id: "ponytail", label: "High Ponytail" },
  { id: "long", label: "Long Wavy" },
];
const AVATAR_OUTFITS = ["#528a74", "#c95b7a", "#4c86bf", "#d99b38", "#7d68ba", "#3a8f8c"];
const AVATAR_SATCHELS = ["#c95b5b", "#e3a83b", "#4c7fb8", "#4e9c6c", "#d67aa8", "#6e4b32"];
const AVATAR_HEAD_ACCS = [
  { id: "daisy", label: "🌼 Daisy Clip" },
  { id: "cat-ears", label: "🐱 Cat Ears" },
  { id: "flower-crown", label: "🌸 Flower Crown" },
  { id: "sunhat", label: "👒 Sunhat" },
  { id: "tiara", label: "👑 Gold Tiara" },
  { id: "none", label: "None" },
];

function renderAvatarCustomizer() {
  const buildSwatches = (elId, colors, key) => {
    const wrap = document.getElementById(elId);
    wrap.replaceChildren();
    for (const col of colors) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = avatarConfig[key] === col ? "color-swatch active" : "color-swatch";
      btn.style.background = col;
      btn.setAttribute("aria-label", col);
      btn.addEventListener("click", async () => {
        avatarConfig[key] = col;
        updateIslaAppearance(isla, avatarConfig);
        renderAvatarCustomizer();
        await persistAll();
      });
      wrap.appendChild(btn);
    }
  };

  const buildPills = (elId, options, key) => {
    const wrap = document.getElementById(elId);
    wrap.replaceChildren();
    for (const opt of options) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = avatarConfig[key] === opt.id ? "choice-pill active" : "choice-pill";
      btn.textContent = opt.label;
      btn.addEventListener("click", async () => {
        avatarConfig[key] = opt.id;
        updateIslaAppearance(isla, avatarConfig);
        renderAvatarCustomizer();
        await persistAll();
      });
      wrap.appendChild(btn);
    }
  };

  buildSwatches("avatar-skin-swatches", AVATAR_SKIN_TONES, "skin");
  buildSwatches("avatar-hair-color-swatches", AVATAR_HAIR_COLORS, "hairColor");
  buildPills("avatar-hair-style-pills", AVATAR_HAIR_STYLES, "hairStyle");
  buildSwatches("avatar-outfit-swatches", AVATAR_OUTFITS, "outfitColor");
  buildSwatches("avatar-satchel-swatches", AVATAR_SATCHELS, "satchelColor");
  buildPills("avatar-acc-pills", AVATAR_HEAD_ACCS, "headAccessory");
}

function openAvatarDialog() {
  unlockAudioOnce();
  walkTarget = null;
  renderAvatarCustomizer();
  if (!dialogAvatar.open) dialogAvatar.showModal();
}

document.getElementById("btn-open-avatar").addEventListener("click", openAvatarDialog);

// =========================================================================
// DIALOG 11: MEADOW PODCAST STATIONS (GREEKING OUT & WOW IN THE WORLD)
// =========================================================================
const podcastTabsEl = document.getElementById("podcast-station-tabs");
const podcastIframe = document.getElementById("podcast-player-iframe");
const podcastEpisodesEl = document.getElementById("podcast-episodes-list");

let activePodcastId = PODCAST_STATIONS[0].id;
let activePodcastEpisodeIdx = 0;

function renderPodcastStation(stationId, episodeIdx = 0) {
  const station = PODCAST_STATIONS.find((s) => s.id === stationId) || PODCAST_STATIONS[0];
  activePodcastId = station.id;
  activePodcastEpisodeIdx = Math.max(0, Math.min(episodeIdx, station.episodes.length - 1));
  const ep = station.episodes[activePodcastEpisodeIdx];

  podcastTabsEl.querySelectorAll(".wisdom-tab").forEach((btn) => {
    const active = btn.dataset.stationId === station.id;
    btn.classList.toggle("active", active);
    btn.setAttribute("aria-selected", active ? "true" : "false");
  });

  document.getElementById("podcast-emoji").textContent = station.emoji;
  document.getElementById("podcast-tagline").textContent = station.tagline;
  document.getElementById("podcast-heading").textContent = `🎧 ${station.name}`;
  document.getElementById("podcast-description").textContent = station.description;

  podcastIframe.src = `https://www.youtube-nocookie.com/embed/${ep.youtubeId}?rel=0`;
  podcastIframe.title = `${station.name} — ${ep.title}`;

  const link = document.getElementById("podcast-channel-link");
  link.href = station.channelUrl;
  link.textContent = station.channelLabel;

  podcastEpisodesEl.replaceChildren();
  station.episodes.forEach((item, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = idx === activePodcastEpisodeIdx ? "podcast-ep-btn active" : "podcast-ep-btn";
    const strong = document.createElement("strong");
    strong.textContent = `${idx === activePodcastEpisodeIdx ? "▶ " : ""}${item.title}`;
    const span = document.createElement("span");
    span.textContent = item.meta;
    btn.append(strong, span);
    btn.addEventListener("click", () => renderPodcastStation(station.id, idx));
    podcastEpisodesEl.appendChild(btn);
  });
}

PODCAST_STATIONS.forEach((st) => {
  const tab = document.createElement("button");
  tab.type = "button";
  tab.className = "wisdom-tab";
  tab.dataset.stationId = st.id;
  tab.setAttribute("role", "tab");
  tab.textContent = `${st.emoji} ${st.name}`;
  tab.addEventListener("click", () => renderPodcastStation(st.id, 0));
  podcastTabsEl.appendChild(tab);
});

function openPodcastDialog(stationId) {
  unlockAudioOnce();
  walkTarget = null;
  meadowAudio.playStarChime();
  window.setTimeout(() => meadowAudio.pauseForVideo(), 300);
  renderPodcastStation(stationId, 0);
  if (!dialogPodcast.open) dialogPodcast.showModal();
}

dialogPodcast.addEventListener("close", () => {
  podcastIframe.src = "about:blank";
  meadowAudio.resumeAfterVideo();
});

// =========================================================================
// DIALOG 12: ISLA'S READING HOUSE INTERACTIVE BOOKSHELF
// =========================================================================
function renderBookshelfModal() {
  document.getElementById("bookshelf-count").textContent = `📖 ${cats.length}`;
  const bookcase = document.getElementById("bookshelf-case");
  bookcase.replaceChildren();

  if (cats.length === 0) {
    const row = document.createElement("div");
    row.className = "wood-shelf-row";
    const empty = document.createElement("div");
    empty.className = "shelf-empty-note";
    empty.textContent =
      "Your cozy wooden bookshelf is ready and waiting! Every book you log adds a colorful hardcover book right onto this shelf.";
    row.appendChild(empty);
    bookcase.appendChild(row);
    return;
  }

  const perShelf = 11;
  const shelfCount = Math.max(2, Math.ceil(cats.length / perShelf));
  for (let s = 0; s < shelfCount; s++) {
    const row = document.createElement("div");
    row.className = "wood-shelf-row";
    const slice = cats.slice(s * perShelf, (s + 1) * perShelf);

    if (slice.length === 0) {
      const hint = document.createElement("div");
      hint.className = "shelf-empty-note";
      hint.textContent = "Room for your next adventure...";
      row.appendChild(hint);
    } else {
      slice.forEach((cat, localIdx) => {
        const globalIdx = s * perShelf + localIdx;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "book-spine-btn";
        btn.style.backgroundColor = getBookSpineColor(cat.bookTitle, globalIdx);
        const h = 116 + (hashString(cat.bookTitle + globalIdx) % 24);
        btn.style.height = `${h}px`;
        btn.title = `${cat.bookTitle}${cat.bookAuthor ? ` by ${cat.bookAuthor}` : ""} — Cat: ${cat.name}`;

        const spineText = document.createElement("span");
        spineText.className = "spine-title";
        spineText.textContent = cat.bookTitle;
        btn.appendChild(spineText);

        btn.addEventListener("click", () => {
          dialogBookshelf.close();
          openCatDetailDialog(cat.id);
        });
        row.appendChild(btn);
      });
    }
    bookcase.appendChild(row);
  }
}

function openBookshelfDialog() {
  unlockAudioOnce();
  walkTarget = null;
  renderBookshelfModal();
  if (!dialogBookshelf.open) dialogBookshelf.showModal();
}

document.getElementById("btn-proximity-bookshelf").addEventListener("click", openBookshelfDialog);
document.getElementById("btn-bookshelf-add-book").addEventListener("click", () => {
  dialogBookshelf.close();
  openBookDialog();
});

function triggerIslaJump() {
  if (anyDialogOpen() || islaJumpHeight > 0.02) return;
  unlockAudioOnce();
  islaJumpVel = 8.4;
  meadowAudio.playJumpBoing();
}

function triggerThrowTennisBall() {
  if (anyDialogOpen()) return;
  unlockAudioOnce();
  islaThrowAnim = 1.0;
  meadowAudio.playTennisThrow();
  dogController.throwTennisBall(isla.position, isla.rotation.y);
  if (dogController.getMode() === "hidden") {
    showToast("🎾 Boing! You tossed a bouncy tennis ball across the meadow!");
  }
}

document.getElementById("btn-throw-ball").addEventListener("click", triggerThrowTennisBall);

// =========================================================================
// MOBILE VIRTUAL JOYSTICK & TOUCH ACTION BUTTONS
// =========================================================================
const joystickZone = document.getElementById("mobile-joystick");
const joystickBase = joystickZone?.querySelector(".joystick-base");
const joystickKnob = document.getElementById("mobile-joystick-knob");
const btnMobileJump = document.getElementById("btn-mobile-jump");
const btnMobileBall = document.getElementById("btn-mobile-ball");

const joystickState = {
  active: false,
  pointerId: null,
  x: 0, // -1 (left) .. +1 (right)
  y: 0, // -1 (back) .. +1 (forward)
  centerX: 0,
  centerY: 0,
  maxRadius: 38,
};

function resetVirtualJoystick() {
  joystickState.active = false;
  joystickState.pointerId = null;
  joystickState.x = 0;
  joystickState.y = 0;
  if (joystickZone) joystickZone.classList.remove("is-active");
  if (joystickKnob) joystickKnob.style.transform = "translate3d(0px, 0px, 0px)";
}

function updateVirtualJoystick(clientX, clientY) {
  const dx = clientX - joystickState.centerX;
  const dy = clientY - joystickState.centerY;
  const dist = Math.hypot(dx, dy);
  const maxR = joystickState.maxRadius;
  const clampedDist = Math.min(dist, maxR);
  const angle = Math.atan2(dy, dx);
  const clampedX = dist > 0.001 ? Math.cos(angle) * clampedDist : 0;
  const clampedY = dist > 0.001 ? Math.sin(angle) * clampedDist : 0;

  if (joystickKnob) {
    joystickKnob.style.transform = `translate3d(${clampedX.toFixed(1)}px, ${clampedY.toFixed(1)}px, 0px)`;
  }

  const normMag = clampedDist / maxR;
  if (normMag < 0.12) {
    joystickState.x = 0;
    joystickState.y = 0;
    return;
  }
  const scaledMag = (normMag - 0.12) / (1 - 0.12);
  joystickState.x = Math.cos(angle) * scaledMag;
  joystickState.y = -Math.sin(angle) * scaledMag; // screen up = forward (+1)
}

if (joystickZone && joystickBase) {
  joystickZone.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    e.stopPropagation();
    unlockAudioOnce();
    if (anyDialogOpen()) return;
    if (joystickState.active) return;

    const rect = joystickBase.getBoundingClientRect();
    joystickState.active = true;
    joystickState.pointerId = e.pointerId;
    joystickState.centerX = rect.left + rect.width / 2;
    joystickState.centerY = rect.top + rect.height / 2;
    joystickState.maxRadius = Math.max(30, rect.width * 0.34);

    joystickZone.classList.add("is-active");
    try {
      joystickZone.setPointerCapture(e.pointerId);
    } catch {
      // ignore if capture unavailable
    }

    walkTarget = null;
    queuedWalkTarget = null;
    focusOverride = null;
    updateVirtualJoystick(e.clientX, e.clientY);
  });

  joystickZone.addEventListener("pointermove", (e) => {
    if (!joystickState.active || e.pointerId !== joystickState.pointerId) return;
    e.preventDefault();
    e.stopPropagation();
    if (anyDialogOpen()) {
      resetVirtualJoystick();
      return;
    }
    updateVirtualJoystick(e.clientX, e.clientY);
  });

  const endJoystick = (e) => {
    if (!joystickState.active || e.pointerId !== joystickState.pointerId) return;
    e.preventDefault();
    e.stopPropagation();
    resetVirtualJoystick();
  };
  joystickZone.addEventListener("pointerup", endJoystick);
  joystickZone.addEventListener("pointercancel", endJoystick);
  joystickZone.addEventListener("lostpointercapture", endJoystick);
}

function bindInstantMobileAction(btn, actionFn) {
  if (!btn) return;
  let lastPointerTrigger = 0;
  btn.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    e.stopPropagation();
    lastPointerTrigger = performance.now();
    btn.classList.add("is-pressed");
    actionFn();
  });
  const clearPress = () => btn.classList.remove("is-pressed");
  btn.addEventListener("pointerup", clearPress);
  btn.addEventListener("pointercancel", clearPress);
  btn.addEventListener("pointerleave", clearPress);
  btn.addEventListener("click", (e) => {
    e.stopPropagation();
    // Avoid double firing right after pointerdown, while still supporting keyboard/assistive click
    if (performance.now() - lastPointerTrigger < 450) return;
    actionFn();
  });
}

bindInstantMobileAction(btnMobileJump, triggerIslaJump);
bindInstantMobileAction(btnMobileBall, triggerThrowTennisBall);

// Enable touch controls automatically on touch devices or via ?touch=1 preview flag
const forceTouchParam = new URLSearchParams(window.location.search).get("touch") === "1";
if (forceTouchParam || (navigator.maxTouchPoints > 0 && window.innerWidth <= 1024)) {
  document.body.classList.add("touch-controls-on");
}

// Music mute toggle
btnToggleMusic.addEventListener("click", () => {
  if (!audioInitialized) {
    unlockAudioOnce();
    btnToggleMusic.textContent = "🔊";
    return;
  }
  const nextMuted = !meadowAudio.muted;
  meadowAudio.setMuted(nextMuted);
  btnToggleMusic.textContent = nextMuted ? "🔇" : "🔊";
});

// =========================================================================
// POINTER, MULTI-TOUCH CAMERA, PINCH-ZOOM, RAYCASTING & KEYBOARD CONTROLS
// =========================================================================
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
const activeCanvasPointers = new Map(); // pointerId -> { x, y }
let cameraDragPointerId = null;
let pointerDownPos = { x: 0, y: 0 };
let lastPointerPos = { x: 0, y: 0 };
let pinchStartDist = null;
let pinchStartCameraDist = cameraDistance;
let gestureUsedPinch = false;

function updatePointerNDC(e) {
  pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
  pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
}

function getTwoPointerDistance() {
  const pts = Array.from(activeCanvasPointers.values());
  if (pts.length < 2) return 0;
  return Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
}

function getInteractiveTargets() {
  const targets = [
    mommaCat.userData.hitBox,
    mommaCat.userData.nameTag,
    auntieCat.userData.hitBox,
    auntieCat.userData.nameTag,
    meadow.catStore.userData.hitBox,
    meadow.catStore.userData.nameTag,
    pond.hitBox,
    pond.nameTag,
    cottage.bookshelfHitBox,
    ...(cottage.isInside ? [] : [cottage.exteriorHitBox, cottage.nameTag]),
    ...podcastStations.hitboxes,
    ...easterEggs.hitboxes,
    ...playStructures.getHitboxes(),
    ...constellations.clickTargets,
  ];
  for (const m of catMeshes.values()) {
    targets.push(m.userData.hitBox);
    if (m.userData.nameTag) targets.push(m.userData.nameTag);
  }
  return targets;
}

renderer.domElement.addEventListener("pointerdown", (e) => {
  unlockAudioOnce();
  if (anyDialogOpen()) return;
  if (e.pointerId === joystickState.pointerId) return;

  activeCanvasPointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

  if (activeCanvasPointers.size === 1) {
    cameraDragPointerId = e.pointerId;
    pointerDownPos = { x: e.clientX, y: e.clientY };
    lastPointerPos = { x: e.clientX, y: e.clientY };
    gestureUsedPinch = false;
    pinchStartDist = null;
  } else if (activeCanvasPointers.size === 2) {
    // Enter smooth 2-finger pinch-to-zoom mode
    cameraDragPointerId = null;
    gestureUsedPinch = true;
    pinchStartDist = Math.max(20, getTwoPointerDistance());
    pinchStartCameraDist = cameraDistance;
  }
});

window.addEventListener("pointermove", (e) => {
  if (anyDialogOpen()) return;
  if (e.pointerId === joystickState.pointerId) return;

  if (activeCanvasPointers.has(e.pointerId)) {
    activeCanvasPointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (activeCanvasPointers.size === 2 && pinchStartDist) {
      const currDist = Math.max(20, getTwoPointerDistance());
      const scale = pinchStartDist / currDist;
      cameraDistance = THREE.MathUtils.clamp(pinchStartCameraDist * scale, 5.2, 18.5);
      return;
    }

    if (e.pointerId === cameraDragPointerId) {
      const dx = e.clientX - lastPointerPos.x;
      const dy = e.clientY - lastPointerPos.y;
      lastPointerPos = { x: e.clientX, y: e.clientY };
      targetCameraPitch = null;
      const yawSens = e.pointerType === "touch" ? 0.0085 : 0.0065;
      const pitchSens = e.pointerType === "touch" ? 0.0068 : 0.0055;
      cameraYaw -= dx * yawSens;
      cameraPitch = THREE.MathUtils.clamp(cameraPitch + dy * pitchSens, -0.48, 0.88);
      return;
    }
    return;
  }

  // Skip hover raycast on touch devices for smooth mobile FPS
  if (e.pointerType === "touch") return;

  // Hover cursor feedback over Momma Cat, Cat Store, Meadow Cats, and Sky Constellations
  updatePointerNDC(e);
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(getInteractiveTargets(), false);
  container.classList.toggle("pointer-cat", hits.length > 0);

  const hoveredConstellationId = hits[0]?.object?.userData?.constellationId || null;
  for (const g of constellations.constellationGroups) {
    g.userData.hovered = g.userData.info.id === hoveredConstellationId;
  }
});

function handleCanvasPointerEnd(e, isCancelled = false) {
  if (!activeCanvasPointers.has(e.pointerId)) return;
  activeCanvasPointers.delete(e.pointerId);

  if (activeCanvasPointers.size < 2) {
    pinchStartDist = null;
  }

  const wasCameraDrag = e.pointerId === cameraDragPointerId;
  if (wasCameraDrag) {
    cameraDragPointerId = null;
  }

  if (isCancelled || gestureUsedPinch || !wasCameraDrag || anyDialogOpen()) return;

  const moveDist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
  const tapThreshold = e.pointerType === "touch" ? 14 : 7;
  if (moveDist > tapThreshold) return;

  updatePointerNDC(e);
  raycaster.setFromCamera(pointer, camera);

  // 1) Check interactive world objects (Constellations, Momma Cat, Cat Store, Meadow Cats)
  const hits = raycaster.intersectObjects(getInteractiveTargets(), false);
  if (hits.length > 0) {
    const hitData = hits[0].object.userData;
    if (hitData.constellationId) {
      openConstellationDialog(hitData.constellationId);
      return;
    }
    if (hitData.isMommaCat) {
      openMommaDialog();
      return;
    }
    if (hitData.isAuntieCat) {
      openAuntieDialog();
      return;
    }
    if (hitData.isCatStore) {
      openStoreDialog();
      return;
    }
    if (hitData.isBookshelf) {
      openBookshelfDialog();
      return;
    }
    if (hitData.isCottage) {
      // Guide Isla cleanly to the stone doorstep first, then straight inside through the open front door!
      const distDoor = Math.hypot(
        isla.position.x - cottage.doorwayOutsideWorld.x,
        isla.position.z - cottage.doorwayOutsideWorld.z
      );
      if (distDoor > 2.0) {
        walkTarget = new THREE.Vector3(cottage.doorwayOutsideWorld.x, 0, cottage.doorwayOutsideWorld.z);
        queuedWalkTarget = new THREE.Vector3(cottage.insideCenterWorld.x, 0, cottage.insideCenterWorld.z);
      } else {
        walkTarget = new THREE.Vector3(cottage.insideCenterWorld.x, 0, cottage.insideCenterWorld.z);
        queuedWalkTarget = null;
      }
      showToast("🏡 Walking into Isla's Reading House to see your bookshelf!");
      return;
    }
    if (hitData.isFishPond) {
      openPondDialog();
      return;
    }
    if (hitData.podcastId) {
      openPodcastDialog(hitData.podcastId);
      return;
    }
    if (hitData.easterEggId) {
      discoverEasterEgg(hitData.easterEggId);
      return;
    }
    if (hitData.structureId) {
      const m = playStructures.interact(hitData.structureId);
      const item = getStoreItem(hitData.structureId);
      if (m) {
        spawnArrivalSparkles(m.position.x, m.position.y + 0.5, m.position.z);
        meadowAudio.playStarChime();
        showToast(item?.interactText || "✨ Play time in Isla's Clearing!");
      }
      return;
    }
    if (hitData.catId) {
      openCatDetailDialog(hitData.catId);
      return;
    }
  }

  // 2) Otherwise check meadow ground -> smooth click-to-walk across the 2x larger clearing, pond & outer house!
  const groundHits = raycaster.intersectObject(meadow.ground, false);
  if (groundHits.length > 0) {
    const pt = groundHits[0].point;
    const clampedX = THREE.MathUtils.clamp(pt.x, -45, 42);
    const clampedZ = THREE.MathUtils.clamp(pt.z, -40, 40);

    if (Math.hypot(clampedX, clampedZ) < 3.6) {
      const a = Math.atan2(clampedZ, clampedX);
      walkTarget = new THREE.Vector3(Math.cos(a) * 3.8, 0, Math.sin(a) * 3.8);
    } else if (Math.hypot(clampedX - POND_CENTER.x, clampedZ - POND_CENTER.z) < POND_RADIUS + 0.5) {
      const pa = Math.atan2(clampedZ - POND_CENTER.z, clampedX - POND_CENTER.x);
      walkTarget = new THREE.Vector3(
        POND_CENTER.x + Math.cos(pa) * (POND_RADIUS + 0.75),
        0,
        POND_CENTER.z + Math.sin(pa) * (POND_RADIUS + 0.75)
      );
    } else {
      walkTarget = new THREE.Vector3(clampedX, 0, clampedZ);
    }

    meadow.walkMarker.position.set(walkTarget.x, getGroundHeight(walkTarget.x, walkTarget.z) + 0.05, walkTarget.z);
    meadow.walkMarker.material.opacity = 0.85;
    meadow.walkMarker.scale.setScalar(1);
    focusOverride = null;
  }
}

window.addEventListener("pointerup", (e) => handleCanvasPointerEnd(e, false));
window.addEventListener("pointercancel", (e) => handleCanvasPointerEnd(e, true));

renderer.domElement.addEventListener(
  "wheel",
  (e) => {
    if (anyDialogOpen()) return;
    cameraDistance = THREE.MathUtils.clamp(cameraDistance + e.deltaY * 0.008, 5.2, 18.5);
  },
  { passive: true }
);

window.addEventListener("keydown", (e) => {
  if (anyDialogOpen()) return;
  unlockAudioOnce();
  const key = e.key.toLowerCase();
  if (["w", "a", "s", "d", "arrowup", "arrowdown", "arrowleft", "arrowright"].includes(key)) {
    keysPressed.add(key);
    walkTarget = null;
    queuedWalkTarget = null;
    focusOverride = null;
  } else if (e.code === "Space" || key === " ") {
    e.preventDefault();
    triggerIslaJump();
  } else if (key === "t") {
    triggerThrowTennisBall();
  } else if (key === "e" && isNearMomma) {
    openMommaDialog();
  } else if (key === "e" && isNearAuntie) {
    openAuntieDialog();
  } else if (key === "e" && cottage.isInside) {
    openBookshelfDialog();
  }
});

window.addEventListener("keyup", (e) => {
  keysPressed.delete(e.key.toLowerCase());
});

window.addEventListener("blur", () => {
  keysPressed.clear();
  resetVirtualJoystick();
  activeCanvasPointers.clear();
  cameraDragPointerId = null;
  pinchStartDist = null;
});

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// =========================================================================
// MAIN ANIMATION LOOP
// =========================================================================
const clock = new THREE.Clock();
const smoothCameraLook = new THREE.Vector3(0, 1.1, 6.5);

function updateIslaMovement(delta) {
  if (anyDialogOpen()) {
    if (joystickState.active) resetVirtualJoystick();
    return false;
  }

  let moveX = 0;
  let moveZ = 0;
  const forwardX = -Math.sin(cameraYaw);
  const forwardZ = -Math.cos(cameraYaw);
  const rightX = Math.cos(cameraYaw);
  const rightZ = -Math.sin(cameraYaw);

  if (keysPressed.has("w") || keysPressed.has("arrowup")) {
    moveX += forwardX;
    moveZ += forwardZ;
  }
  if (keysPressed.has("s") || keysPressed.has("arrowdown")) {
    moveX -= forwardX;
    moveZ -= forwardZ;
  }
  if (keysPressed.has("d") || keysPressed.has("arrowright")) {
    moveX += rightX;
    moveZ += rightZ;
  }
  if (keysPressed.has("a") || keysPressed.has("arrowleft")) {
    moveX -= rightX;
    moveZ -= rightZ;
  }

  // Virtual joystick analog movement (smooth partial walk -> full run!)
  if (joystickState.active && (Math.abs(joystickState.x) > 0.001 || Math.abs(joystickState.y) > 0.001)) {
    moveX += forwardX * joystickState.y + rightX * joystickState.x;
    moveZ += forwardZ * joystickState.y + rightZ * joystickState.x;
  }

  let moving = false;
  const walkSpeed = 6.8;

  if (Math.hypot(moveX, moveZ) > 0.01) {
    const len = Math.hypot(moveX, moveZ);
    const speedFactor = Math.min(1, len);
    moveX /= len;
    moveZ /= len;
    isla.position.x += moveX * walkSpeed * speedFactor * delta;
    isla.position.z += moveZ * walkSpeed * speedFactor * delta;
    const targetRot = Math.atan2(moveX, moveZ);
    let diff = targetRot - isla.rotation.y;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    isla.rotation.y += diff * Math.min(1, delta * 10);
    moving = true;
  } else if (walkTarget) {
    const dx = walkTarget.x - isla.position.x;
    const dz = walkTarget.z - isla.position.z;
    const dist = Math.hypot(dx, dz);
    if (dist > 0.16) {
      const step = Math.min(dist, walkSpeed * delta);
      isla.position.x += (dx / dist) * step;
      isla.position.z += (dz / dist) * step;
      const targetRot = Math.atan2(dx, dz);
      let diff = targetRot - isla.rotation.y;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      isla.rotation.y += diff * Math.min(1, delta * 10);
      moving = true;
    } else {
      walkTarget = queuedWalkTarget;
      queuedWalkTarget = null;
    }
  }

  // Keep Isla inside the 2x larger clearing, outer lakeside pond terrace & outer Reading House terrace
  const distFromCenter = Math.hypot(isla.position.x, isla.position.z);
  const distFromPond = Math.hypot(isla.position.x - POND_CENTER.x, isla.position.z - POND_CENTER.z);
  const distFromHouse = Math.hypot(isla.position.x - COTTAGE_CENTER.x, isla.position.z - COTTAGE_CENTER.z);
  if (distFromCenter < 3.45) {
    const a = Math.atan2(isla.position.z, isla.position.x);
    isla.position.x = Math.cos(a) * 3.45;
    isla.position.z = Math.sin(a) * 3.45;
  } else if (distFromCenter > 39 && distFromPond > 11.5 && distFromHouse > 11.5) {
    const a = Math.atan2(isla.position.z, isla.position.x);
    isla.position.x = Math.cos(a) * 39;
    isla.position.z = Math.sin(a) * 39;
  }

  if (distFromPond < POND_RADIUS + 0.5) {
    const pa = Math.atan2(isla.position.z - POND_CENTER.z, isla.position.x - POND_CENTER.x);
    isla.position.x = POND_CENTER.x + Math.cos(pa) * (POND_RADIUS + 0.5);
    isla.position.z = POND_CENTER.z + Math.sin(pa) * (POND_RADIUS + 0.5);
  }

  // Smooth solid-obstacle collision resolution so Isla walks around trees, sign, rocks, bench, store, Auntie Juniper & structures!
  const islaRadius = 0.42;
  const dynamicObstacles = [
    ...meadow.obstacles,
    ...cottage.wallColliders,
    ...podcastStations.obstacles,
    { x: auntieCat.position.x, z: auntieCat.position.z, r: 0.98 },
  ];
  for (const sid of unlockedStructures) {
    const sp = STRUCTURE_SPOTS[sid];
    if (!sp) continue;
    const sr = sid === "struct-catio" ? 2.1 : sid.startsWith("struct-") ? 1.15 : 0.52;
    dynamicObstacles.push({ x: sp.x, z: sp.z, r: sr });
  }

  for (let pass = 0; pass < 2; pass++) {
    for (const obs of dynamicObstacles) {
      const dx = isla.position.x - obs.x;
      const dz = isla.position.z - obs.z;
      const minDist = obs.r + islaRadius;
      const dist = Math.hypot(dx, dz);
      if (dist < minDist) {
        const nx = dist > 0.0001 ? dx / dist : 1;
        const nz = dist > 0.0001 ? dz / dist : 0;
        isla.position.x = obs.x + nx * minDist;
        isla.position.z = obs.z + nz * minDist;
        if (walkTarget && Math.hypot(walkTarget.x - obs.x, walkTarget.z - obs.z) < minDist + 0.25) {
          walkTarget = null;
        }
      }
    }
  }

  // Update Isla's jump gravity physics
  if (islaJumpHeight > 0 || islaJumpVel !== 0) {
    islaJumpVel -= 22.0 * delta;
    islaJumpHeight += islaJumpVel * delta;
    if (islaJumpHeight <= 0) {
      islaJumpHeight = 0;
      islaJumpVel = 0;
    }
  }
  if (islaThrowAnim > 0) {
    islaThrowAnim = Math.max(0, islaThrowAnim - delta * 3.5);
  }

  isla.position.y = getGroundHeight(isla.position.x, isla.position.z) + islaJumpHeight;

  const u = isla.userData;
  if (islaJumpHeight > 0.05) {
    // Joyful airborne jump pose!
    u.leftLeg.rotation.x = THREE.MathUtils.lerp(u.leftLeg.rotation.x, 0.45, Math.min(1, delta * 14));
    u.rightLeg.rotation.x = THREE.MathUtils.lerp(u.rightLeg.rotation.x, -0.35, Math.min(1, delta * 14));
    u.leftArm.rotation.x = THREE.MathUtils.lerp(u.leftArm.rotation.x, -2.2, Math.min(1, delta * 14));
    u.rightArm.rotation.x = THREE.MathUtils.lerp(u.rightArm.rotation.x, -2.2, Math.min(1, delta * 14));
    u.bodyPivot.position.y = 0;
  } else if (moving) {
    u.walkCycle += delta * 11;
    const s = Math.sin(u.walkCycle) * 0.52;
    u.leftLeg.rotation.x = s;
    u.rightLeg.rotation.x = -s;
    u.leftArm.rotation.x = -s * 0.7;
    u.rightArm.rotation.x = islaThrowAnim > 0 ? -1.8 * islaThrowAnim : s * 0.7;
    u.bodyPivot.position.y = Math.abs(Math.sin(u.walkCycle)) * 0.06;
  } else {
    u.leftLeg.rotation.x = THREE.MathUtils.lerp(u.leftLeg.rotation.x, 0, Math.min(1, delta * 10));
    u.rightLeg.rotation.x = THREE.MathUtils.lerp(u.rightLeg.rotation.x, 0, Math.min(1, delta * 10));
    u.leftArm.rotation.x = THREE.MathUtils.lerp(u.leftArm.rotation.x, 0, Math.min(1, delta * 10));
    u.rightArm.rotation.x =
      islaThrowAnim > 0
        ? -1.8 * islaThrowAnim
        : THREE.MathUtils.lerp(u.rightArm.rotation.x, 0, Math.min(1, delta * 10));
    u.bodyPivot.position.y = THREE.MathUtils.lerp(u.bodyPivot.position.y, 0, Math.min(1, delta * 8));
  }

  return moving;
}

function updateSkyAtmosphere(delta, elapsed) {
  const hour = getCurrentClockHour();
  const tod = getTimeOfDayBadge(hour);
  if (tod.label !== lastTimeBadgeLabel) {
    updateHudStats();
    if (starlightMode) skyToggleLabel.textContent = `Back to ${tod.label}`;
  }

  const live = sampleTimeAtmosphere(hour);
  const stargazeTarget = starlightMode ? 1 : 0;
  starlightAmount = THREE.MathUtils.lerp(starlightAmount, stargazeTarget, Math.min(1, delta * 2.6));

  // Blend real time-of-day sky with Starlight stargazing boost when Isla clicks "Sky Books"
  const blend = starlightAmount;
  const uniforms = meadow.sky.material.uniforms;
  uniforms.topColor.value.lerpColors(live.top, NIGHT_STARGAZE.top, blend);
  uniforms.midColor.value.lerpColors(live.mid, NIGHT_STARGAZE.mid, blend);
  uniforms.horizonColor.value.lerpColors(live.horizon, NIGHT_STARGAZE.horizon, blend);
  uniforms.bottomColor.value.lerpColors(live.bottom, NIGHT_STARGAZE.bottom, blend);

  scene.fog.color.lerpColors(live.fog, NIGHT_STARGAZE.fog, blend);
  scene.fog.density = THREE.MathUtils.lerp(live.fogDensity, NIGHT_STARGAZE.fogDensity, blend);

  hemiLight.color.lerpColors(live.hemiSky, NIGHT_STARGAZE.hemiSky, blend);
  hemiLight.groundColor.lerpColors(live.hemiGround, NIGHT_STARGAZE.hemiGround, blend);
  hemiLight.intensity = THREE.MathUtils.lerp(live.hemiInt, NIGHT_STARGAZE.hemiInt, blend);

  sunLight.color.lerpColors(live.sun, NIGHT_STARGAZE.sun, blend);
  sunLight.intensity = THREE.MathUtils.lerp(live.sunInt, NIGHT_STARGAZE.sunInt, blend);
  rimLight.color.lerpColors(live.rim, NIGHT_STARGAZE.rim, blend);
  rimLight.intensity = THREE.MathUtils.lerp(live.rimInt, NIGHT_STARGAZE.rimInt, blend);

  // Arc Sun & Moon across the sky based on real local hour
  // Sun rises ~6:00 (angle 0) -> peaks 12:30 (PI/2) -> sets ~19:00 (PI)
  const sunAngle = ((hour - 6.0) / 13.0) * Math.PI;
  const sunElev = Math.sin(sunAngle);
  const sunX = -Math.cos(sunAngle) * 125;
  const sunY = sunElev * 105;
  const sunZ = -95;
  meadow.celestial.sunGroup.position.set(sunX, sunY, sunZ);
  meadow.celestial.sunGroup.visible = sunY > -8 && blend < 0.72;
  if (sunElev > 0.05) {
    sunLight.position.set(
      THREE.MathUtils.clamp(sunX * 0.3, -38, 38),
      Math.max(16, sunY * 0.5),
      26
    );
  } else {
    sunLight.position.set(-20, 32, 20);
  }

  const nightHours = hour >= 19.0 ? hour - 19.0 : hour + 5.0;
  const moonAngle = (nightHours / 11.0) * Math.PI;
  const moonY = Math.sin(moonAngle) * 92;
  const moonX = -Math.cos(moonAngle) * 112;
  const moonVisible = (hour >= 18.2 || hour <= 6.5) || blend > 0.35;
  meadow.celestial.moonGroup.position.set(
    blend > 0.4 ? -45 : moonX,
    blend > 0.4 ? 66 : Math.max(14, moonY),
    -110
  );
  meadow.celestial.moonGroup.visible = moonVisible && meadow.celestial.moonGroup.position.y > 0;

  // Clouds fade out softly at night & in Starlight stargazing mode so all 16 Cat Constellations shine clearly!
  const cloudOpacity = Math.max(0, live.clouds * (1 - blend * 1.25));
  meadow.clouds.visible = cloudOpacity > 0.04;
  meadow.clouds.traverse((obj) => {
    if (obj.isMesh && obj.material) {
      obj.material.opacity = cloudOpacity;
    }
  });

  // Shift sunlit pollen motes into glowing golden-lime meadow fireflies in the evening & night!
  const fireflyLevel = Math.max(live.fireflies, blend);
  meadow.pollen.material.color.lerpColors(pollenDayColor, fireflyNightColor, fireflyLevel);
  meadow.pollen.material.size = THREE.MathUtils.lerp(0.28, 0.42 + Math.sin(elapsed * 3.5) * 0.06, fireflyLevel);

  currentLanternBase = THREE.MathUtils.lerp(live.lantern, NIGHT_STARGAZE.lantern, blend);
  return Math.max(live.stars, blend);
}

function animate() {
  requestAnimationFrame(animate);
  const delta = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.getElapsedTime();

  updateIslaMovement(delta);
  const starBrightness = updateSkyAtmosphere(delta, elapsed);

  // Smoothly animate camera pitch when toggling Starlight Sky mode
  if (targetCameraPitch !== null) {
    cameraPitch = THREE.MathUtils.lerp(cameraPitch, targetCameraPitch, Math.min(1, delta * 3.8));
    if (Math.abs(cameraPitch - targetCameraPitch) < 0.005) {
      cameraPitch = targetCameraPitch;
      targetCameraPitch = null;
    }
  }

  // Check proximity to Momma Aurelia
  const distToMomma = Math.hypot(isla.position.x, isla.position.z);
  meadowAudio.updateDistanceToMomma(distToMomma);

  if (distToMomma < 4.95) {
    isNearMomma = true;
    proximityPrompt.classList.toggle("hidden", anyDialogOpen());
    if (distToMomma < 4.55 && !hasAutoGreetedThisApproach && !anyDialogOpen()) {
      hasAutoGreetedThisApproach = true;
      openMommaDialog();
    }
  } else {
    isNearMomma = false;
    proximityPrompt.classList.add("hidden");
    if (distToMomma > 6.3) hasAutoGreetedThisApproach = false;
  }

  // Check proximity to Auntie Juniper by the lakeside Fish Pond!
  const distToAuntie = Math.hypot(
    isla.position.x - auntieCat.position.x,
    isla.position.z - auntieCat.position.z
  );
  if (distToAuntie < 4.5) {
    isNearAuntie = true;
    auntieProximityPrompt.classList.toggle("hidden", anyDialogOpen() || isNearMomma);
    if (distToAuntie < 3.6 && !hasAutoGreetedAuntie && !anyDialogOpen()) {
      hasAutoGreetedAuntie = true;
      openAuntieDialog();
    }
  } else {
    isNearAuntie = false;
    auntieProximityPrompt.classList.add("hidden");
    if (distToAuntie > 5.8) hasAutoGreetedAuntie = false;
  }

  // Update Isla's Reading House cutaway & interior bookshelf prompt!
  const cottageState = cottage.update(isla.position, delta);
  cottageProximityPrompt.classList.toggle("hidden", !cottageState.inside || anyDialogOpen());

  // Animate Momma Cat, Auntie Juniper, Fish Pond, Play Structures, Podcast Stations, Easter Eggs, Goofy Dog, Book Cats, and Sky Constellations
  if (celebrationBoost > 0) celebrationBoost = Math.max(0, celebrationBoost - delta * 0.35);
  animateMommaCat(mommaCat, elapsed, delta, isla.position, celebrationBoost);
  animateAuntieCat(auntieCat, elapsed, delta, isla.position);
  animateFishPond(pond, elapsed, delta);
  playStructures.animate(elapsed, delta);
  podcastStations.animate(elapsed, delta);
  easterEggs.animate(elapsed, delta, isla.position);
  dogController.update(elapsed, delta, isla.position, catMeshes, anyDialogOpen());
  animateCatConstellations(constellations, elapsed, delta, starBrightness);

  const catPondCallbacks = {
    onRipple: (rx, rz) => pond.spawnRipple(rx, rz),
    onCatchFish: (catMesh) => {
      const rx = (catMesh.position.x - POND_CENTER.x) * 0.72;
      const rz = (catMesh.position.z - POND_CENTER.z) * 0.72;
      pond.spawnRipple(rx, rz, "#fff0a8");
      spawnTreatBurst(catMesh.position.x, catMesh.position.y + 0.3, catMesh.position.z, "🐟");
      meadowAudio.playGentleMeow(0.2);
    },
  };

  const dogThreatInfo = {
    isThreatActive: dogController.isThreatActive(),
    dogPos: dogController.getDogPosition(),
    trees: meadow.treePositions,
  };

  for (const catMesh of catMeshes.values()) {
    animateBookCat(catMesh, elapsed, delta, isla.position, getGroundHeight, catPondCallbacks, dogThreatInfo);
  }

  // Meadow life
  for (const child of meadow.wildflowers.children) {
    child.rotation.z = Math.sin(elapsed * 1.6 + child.userData.swayOffset) * 0.06;
  }

  for (const c of meadow.clouds.children) {
    c.position.x += c.userData.speed * delta;
    if (c.position.x > 110) c.position.x = -110;
  }

  for (const b of meadow.butterflies) {
    const bd = b.userData;
    const t = elapsed * bd.speed + bd.phase;
    const bx = Math.cos(t) * bd.orbitRadius + Math.sin(t * 2.1) * 1.4;
    const bz = Math.sin(t) * bd.orbitRadius + Math.cos(t * 1.7) * 1.4;
    const by = getGroundHeight(bx, bz) + bd.height + Math.sin(elapsed * 3 + bd.phase) * 0.25;
    const prevX = b.position.x;
    const prevZ = b.position.z;
    b.position.set(bx, by, bz);
    b.rotation.y = Math.atan2(bx - prevX, bz - prevZ);
    const flap = Math.sin(elapsed * 18 + bd.phase) * 0.85;
    bd.leftPivot.rotation.z = flap;
    bd.rightPivot.rotation.z = -flap;
  }

  const pollenPos = meadow.pollen.geometry.attributes.position;
  for (let i = 0; i < pollenPos.count; i++) {
    let py = pollenPos.getY(i) + delta * 0.16;
    if (py > 5.8) py = 0.4;
    pollenPos.setY(i, py);
  }
  pollenPos.needsUpdate = true;

  // Lanterns glow warmest in the evening & night
  meadow.lanternLights.forEach((l, idx) => {
    l.intensity = currentLanternBase + Math.sin(elapsed * 3.1 + idx * 1.7) * 0.24;
  });

  if (meadow.walkMarker.material.opacity > 0.01) {
    meadow.walkMarker.material.opacity = Math.max(0, meadow.walkMarker.material.opacity - delta * 0.85);
    meadow.walkMarker.scale.addScalar(delta * 0.5);
  }

  // Floating hearts, treats & arrival sparkles
  for (let i = floatingParticles.length - 1; i >= 0; i--) {
    const p = floatingParticles[i];
    p.age += delta;
    if (p.age >= p.life) {
      scene.remove(p.mesh);
      p.mesh.material.dispose();
      floatingParticles.splice(i, 1);
      continue;
    }
    p.vy -= p.gravity * delta;
    p.mesh.position.x += p.vx * delta;
    p.mesh.position.y += p.vy * delta;
    p.mesh.position.z += p.vz * delta;
    if (p.spin) {
      p.mesh.rotation.x += delta * 4;
      p.mesh.rotation.y += delta * 5;
    }
    p.mesh.material.opacity = 1 - p.age / p.life;
  }

  // Smooth third-person camera supporting looking down over meadow AND tilting up into the starry sky!
  let desiredCamPos;
  let lookTarget;

  if (focusOverride) {
    focusOverride.timer -= delta;
    lookTarget = focusOverride.target.clone();
    const clampedPitch = Math.max(0.22, cameraPitch);
    const horizDist = Math.cos(clampedPitch) * cameraDistance;
    desiredCamPos = new THREE.Vector3(
      lookTarget.x + Math.sin(cameraYaw) * horizDist,
      lookTarget.y + Math.sin(clampedPitch) * cameraDistance + 1.1,
      lookTarget.z + Math.cos(cameraYaw) * horizDist
    );
    if (focusOverride.timer <= 0) focusOverride = null;
  } else if (cameraPitch < 0) {
    // Tilting UP to gaze at the Cat Constellations in the sky!
    const upTilt = -cameraPitch; // 0 .. 0.48
    const backDist = cameraDistance * 0.82;
    desiredCamPos = new THREE.Vector3(
      isla.position.x + Math.sin(cameraYaw) * backDist,
      isla.position.y + 1.85,
      isla.position.z + Math.cos(cameraYaw) * backDist
    );
    lookTarget = new THREE.Vector3(
      isla.position.x - Math.sin(cameraYaw) * 18,
      isla.position.y + 2.2 + Math.sin(upTilt) * 26,
      isla.position.z - Math.cos(cameraYaw) * 18
    );
  } else {
    lookTarget = new THREE.Vector3(isla.position.x, isla.position.y + 1.05, isla.position.z);
    const horizDist = Math.cos(cameraPitch) * cameraDistance;
    desiredCamPos = new THREE.Vector3(
      lookTarget.x + Math.sin(cameraYaw) * horizDist,
      lookTarget.y + Math.sin(cameraPitch) * cameraDistance + 1.1,
      lookTarget.z + Math.cos(cameraYaw) * horizDist
    );
  }

  const minGroundY = getGroundHeight(desiredCamPos.x, desiredCamPos.z) + 1.0;
  desiredCamPos.y = Math.max(desiredCamPos.y, minGroundY);

  smoothCameraLook.lerp(lookTarget, Math.min(1, delta * 6.5));
  camera.position.lerp(desiredCamPos, Math.min(1, delta * 7.5));
  camera.lookAt(smoothCameraLook);

  renderer.render(scene, camera);
}

// =========================================================================
// DIALOG 13: CLOUD SYNC & GOOGLE SIGN-IN UI
// =========================================================================
const btnOpenCloud = document.getElementById("btn-open-cloud");
const hudCloudDot = document.getElementById("hud-cloud-dot");
const hudCloudLabel = document.getElementById("hud-cloud-label");
const cloudErrorBanner = document.getElementById("cloud-error-banner");
const cloudPanelSignedIn = document.getElementById("cloud-panel-signed-in");
const cloudPanelSignedOut = document.getElementById("cloud-panel-signed-out");
const cloudPanelSetup = document.getElementById("cloud-panel-setup");
const cloudUserPhoto = document.getElementById("cloud-user-photo");
const cloudUserFallback = document.getElementById("cloud-user-fallback");
const cloudUserName = document.getElementById("cloud-user-name");
const cloudUserEmail = document.getElementById("cloud-user-email");
const cloudLiveStatus = document.getElementById("cloud-live-status");
const cloudOverrideBar = document.getElementById("cloud-local-override-bar");
const cloudProjectIdLabel = document.getElementById("cloud-project-id-label");
const inputFirebaseConfig = document.getElementById("input-firebase-config");
const btnGoogleSignIn = document.getElementById("btn-google-sign-in");
const btnCloudSignOut = document.getElementById("btn-cloud-sign-out");
const btnCloudSyncNow = document.getElementById("btn-cloud-sync-now");
const btnSaveFirebaseConfig = document.getElementById("btn-save-firebase-config");
const btnResetFirebaseConfig = document.getElementById("btn-reset-firebase-config");

function renderCloudSyncUI(status) {
  // Update top HUD button
  btnOpenCloud.classList.remove("is-synced", "is-error");
  if (status.user && (status.state === "synced" || status.state === "saving")) {
    btnOpenCloud.classList.add("is-synced");
    hudCloudDot.textContent = "☁️";
    hudCloudLabel.textContent = status.state === "saving" ? "Saving…" : "Synced";
    btnOpenCloud.title = `Synced with ${status.user.email || status.user.displayName}`;
  } else if (status.state === "connecting") {
    hudCloudDot.textContent = "☁️";
    hudCloudLabel.textContent = "Syncing…";
    btnOpenCloud.title = "Connecting to Google Cloud Sync…";
  } else if (status.state === "error") {
    btnOpenCloud.classList.add("is-error");
    hudCloudDot.textContent = "⚠️";
    hudCloudLabel.textContent = "Sync";
    btnOpenCloud.title = status.error || "Cloud Sync needs attention";
  } else {
    hudCloudDot.textContent = "☁️";
    hudCloudLabel.textContent = "Sync";
    btnOpenCloud.title = "Sign in with Google to save Isla's clearing across devices";
  }

  // Error banner inside dialog
  if (status.error) {
    cloudErrorBanner.textContent = status.error;
    cloudErrorBanner.classList.remove("hidden");
  } else {
    cloudErrorBanner.textContent = "";
    cloudErrorBanner.classList.add("hidden");
  }

  // Toggle panels
  const showSetup = !status.configured;
  const showSignedIn = status.configured && Boolean(status.user);
  const showSignedOut = status.configured && !status.user;

  cloudPanelSetup.classList.toggle("hidden", !showSetup);
  cloudPanelSignedIn.classList.toggle("hidden", !showSignedIn);
  cloudPanelSignedOut.classList.toggle("hidden", !showSignedOut);

  if (showSignedIn && status.user) {
    cloudUserName.textContent = status.user.displayName || "Family Reader";
    cloudUserEmail.textContent = status.user.email || "";
    if (status.user.photoURL) {
      cloudUserPhoto.src = status.user.photoURL;
      cloudUserPhoto.classList.remove("hidden");
      cloudUserFallback.classList.add("hidden");
    } else {
      cloudUserPhoto.classList.add("hidden");
      cloudUserFallback.classList.remove("hidden");
    }
    cloudLiveStatus.textContent =
      status.state === "saving"
        ? "● Saving to cloud…"
        : status.state === "connecting"
          ? "● Connecting…"
          : "● Live Sync Active";
  }

  // Show local config switcher bar only when configured via in-app local override
  const showOverrideBar = status.configured && status.configSource === "local";
  cloudOverrideBar.classList.toggle("hidden", !showOverrideBar);
  if (showOverrideBar) {
    cloudProjectIdLabel.textContent = status.projectId;
  }
}

onCloudSyncStatusChange(renderCloudSyncUI);

btnOpenCloud.addEventListener("click", () => {
  dialogCloudSync.showModal();
});

btnGoogleSignIn.addEventListener("click", async () => {
  btnGoogleSignIn.disabled = true;
  try {
    await signInWithGoogleCloud();
  } catch (err) {
    cloudErrorBanner.textContent = err?.message || "Could not sign in with Google.";
    cloudErrorBanner.classList.remove("hidden");
  } finally {
    btnGoogleSignIn.disabled = false;
  }
});

btnCloudSignOut.addEventListener("click", async () => {
  await signOutCloud();
  showToast("Signed out of Cloud Sync. Local copies stay safe on this device.");
});

btnCloudSyncNow.addEventListener("click", async () => {
  const ok = await pushStateToCloud(getCurrentGardenState());
  if (ok) {
    showToast("☁️ Isla's clearing is synced to the cloud!");
  }
});

btnSaveFirebaseConfig.addEventListener("click", async () => {
  try {
    cloudErrorBanner.classList.add("hidden");
    await configureFirebaseFromSnippet(inputFirebaseConfig.value);
    inputFirebaseConfig.value = "";
    showToast("☁️ Firebase connected! Click Sign in with Google to start syncing.");
  } catch (err) {
    cloudErrorBanner.textContent = err?.message || "Could not parse Firebase config.";
    cloudErrorBanner.classList.remove("hidden");
  }
});

btnResetFirebaseConfig.addEventListener("click", async () => {
  await disconnectLocalFirebaseConfig();
});

// =========================================================================
// BOOTSTRAP
// =========================================================================
async function init() {
  const saved = await loadGardenState();
  cats = saved.cats;
  pawPoints = saved.points;
  presentBag = saved.bag;
  fishFoodCount = saved.fishFood || 0;
  specialFish = saved.specialFish || [];
  unlockedStructures = saved.structures || [];
  foundEggs = saved.foundEggs || [];
  avatarConfig = { ...DEFAULT_AVATAR, ...(saved.avatar || {}) };
  lastStateUpdatedAt = saved.updatedAt || null;
  updateIslaAppearance(isla, avatarConfig);
  pond.syncSpecialFish(specialFish);
  playStructures.sync(unlockedStructures);
  easterEggs.markFound(foundEggs);
  syncAllCatsToScene();
  initCloudSync({
    getLocalState: getCurrentGardenState,
    onRemoteState: applyRemoteGardenState,
  });
  if (debugTriggerDog) {
    window.setTimeout(() => dogController.triggerVisitNow(catMeshes), 2200);
  }
  animate();
}

init();
