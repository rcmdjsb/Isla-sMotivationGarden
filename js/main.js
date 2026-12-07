import * as THREE from "three";
import { buildMeadow, createIslaAvatar, getGroundHeight } from "./meadow.js";
import {
  animateBookCat,
  animateMommaCat,
  computeCatMeadowPosition,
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
  ACCESSORIES,
  COAT_STYLES,
  EYE_COLORS,
  MOMMA_CAT_INTRO,
  READING_DATA_CARDS,
  generateCatTraits,
  getMilestone,
  hashString,
  suggestCatName,
} from "./readingData.js";
import { POINTS_PER_BOOK, STORE_ITEMS, getStoreItem } from "./storeData.js";
import { exportGardenToFile, loadGardenState, saveGardenState } from "./storage.js";
import { meadowAudio } from "./audio.js";

// =========================================================================
// STATE
// =========================================================================
let cats = [];
let pawPoints = 0;
let presentBag = []; // array of itemIds saved for later gifting
const catMeshes = new Map(); // id -> THREE.Group
const floatingParticles = []; // hearts, treats & arrival sparkles

let activeDetailCatId = null;
let activeConstellationId = CAT_CONSTELLATIONS[0].id;
let activeStoreTab = "hat";
let selectedRating = 5;
let draftTraits = generateCatTraits(Date.now());
let audioInitialized = false;
let celebrationBoost = 0;

// Walking & camera state
const keysPressed = new Set();
let walkTarget = null;
let cameraYaw = 0;
let cameraPitch = 0.34;
let targetCameraPitch = null;
let cameraDistance = 9.4;
let focusOverride = null; // { target: Vector3, timer: number }

// Sky starlight mode (0 = sunny meadow, 1 = twilight starlight sky)
let starlightMode = false;
let starlightAmount = 0;

// Proximity auto-greet hysteresis for Momma Cat
let hasAutoGreetedThisApproach = false;
let isNearMomma = false;

// =========================================================================
// THREE.JS SCENE SETUP
// =========================================================================
const container = document.getElementById("scene-container");
const scene = new THREE.Scene();
const dayFogColor = new THREE.Color("#d9ecd8");
const nightFogColor = new THREE.Color("#1b274d");
scene.fog = new THREE.FogExp2(dayFogColor.getHex(), 0.0145);

const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 240);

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
sunLight.shadow.camera.far = 90;
const d = 28;
sunLight.shadow.camera.left = -d;
sunLight.shadow.camera.right = d;
sunLight.shadow.camera.top = d;
sunLight.shadow.camera.bottom = -d;
sunLight.shadow.bias = -0.0005;
scene.add(sunLight);

const rimLight = new THREE.DirectionalLight("#ffd9a8", 0.45);
rimLight.position.set(-16, 12, -18);
scene.add(rimLight);

// Sky color palettes for smooth Day <-> Starlight transitions
const DAY_SKY = {
  top: new THREE.Color("#68b5e8"),
  mid: new THREE.Color("#b8e2f5"),
  horizon: new THREE.Color("#fff3d6"),
  bottom: new THREE.Color("#9ad086"),
  hemiSky: new THREE.Color("#cbe9ff"),
  hemiGround: new THREE.Color("#6da653"),
  sun: new THREE.Color("#fff3d6"),
};
const NIGHT_SKY = {
  top: new THREE.Color("#0c1433"),
  mid: new THREE.Color("#1b2c5c"),
  horizon: new THREE.Color("#494878"),
  bottom: new THREE.Color("#29473a"),
  hemiSky: new THREE.Color("#6d8ce0"),
  hemiGround: new THREE.Color("#2e4f3c"),
  sun: new THREE.Color("#b8d0ff"),
};

// Build Meadow World, Sky Cat Constellations, Momma Cat + Harp, and Isla's avatar
const meadow = buildMeadow(scene);
const constellations = buildCatConstellations(scene);
const mommaCat = createMommaCatWithHarp();
scene.add(mommaCat);

const isla = createIslaAvatar();
isla.position.set(0, 0, 10.2);
isla.rotation.y = Math.PI;
scene.add(isla);

// =========================================================================
// PERSISTENCE HELPER
// =========================================================================
async function persistAll() {
  await saveGardenState({
    cats,
    points: pawPoints,
    bag: presentBag,
  });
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

const allDialogs = [dialogMomma, dialogBook, dialogDetail, dialogJournal, dialogConstellation, dialogStore];

const proximityPrompt = document.getElementById("momma-proximity-prompt");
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
  milestoneSubtitle.textContent = `${current.emoji} ${current.title} • ${count} ${count === 1 ? "Book" : "Books"} Read`;
}

// =========================================================================
// SKY STARLIGHT TOGGLE (LOOK UP AT CAT CONSTELLATIONS!)
// =========================================================================
function setStarlightMode(enable) {
  starlightMode = enable;
  btnToggleSky.classList.toggle("active", enable);
  skyToggleLabel.textContent = enable ? "Sunny Meadow" : "Sky Books";
  targetCameraPitch = enable ? -0.34 : 0.34;
  focusOverride = null;
  if (enable) {
    meadowAudio.playStarChime();
    showToast("✨ Look up! Click any Cat Constellation in the sky to watch a book trailer!");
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

function renderWisdomCard(index) {
  const card = READING_DATA_CARDS[index];
  wisdomTabsEl.querySelectorAll(".wisdom-tab").forEach((tab, i) => {
    const active = i === index;
    tab.classList.toggle("active", active);
    tab.setAttribute("aria-selected", active ? "true" : "false");
  });

  wisdomCardEl.replaceChildren();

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
renderWisdomCard(0);

function openMommaDialog() {
  unlockAudioOnce();
  walkTarget = null;
  if (!dialogMomma.open) dialogMomma.showModal();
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
const previewTraitsText = document.getElementById("preview-traits-text");
const starPicker = document.getElementById("star-picker");

function renderDraftCatPreview() {
  const coat = COAT_STYLES.find((c) => c.id === draftTraits.coatId) || COAT_STYLES[0];
  const eye = EYE_COLORS.find((e) => e.id === draftTraits.eyeId) || EYE_COLORS[0];
  const acc = ACCESSORIES.find((a) => a.id === draftTraits.accessoryId) || ACCESSORIES[0];
  previewSwatch.style.background = `linear-gradient(135deg, ${coat.primary} 55%, ${coat.secondary} 100%)`;
  previewTraitsText.textContent = `${coat.label} with ${eye.label} eyes & ${acc.label}`;
}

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
  draftTraits = generateCatTraits(Math.floor(Math.random() * 1e9));
  renderDraftCatPreview();
});

inputBookTitle.addEventListener("input", () => {
  if (inputBookTitle.value.trim().length >= 3) {
    draftTraits = generateCatTraits(hashString(inputBookTitle.value.trim().toLowerCase() + cats.length));
    renderDraftCatPreview();
  }
});

function openBookDialog(prefill = null) {
  unlockAudioOnce();
  walkTarget = null;
  bookForm.reset();
  setStarRating(5);

  if (prefill) {
    if (prefill.bookTitle) inputBookTitle.value = prefill.bookTitle;
    if (prefill.bookAuthor) inputBookAuthor.value = prefill.bookAuthor;
    draftTraits = generateCatTraits(hashString((prefill.bookTitle || "").toLowerCase() + cats.length));
  } else {
    draftTraits = generateCatTraits(Date.now() + cats.length * 7919);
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
  showToast(
    `🎵 Momma Aurelia plays "${songTitle}" for ${catName}! (+${POINTS_PER_BOOK} Paw Points ⭐)`
  );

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

  const coat = COAT_STYLES.find((c) => c.id === cat.traits?.coatId) || COAT_STYLES[0];
  const acc = ACCESSORIES.find((a) => a.id === cat.traits?.accessoryId) || ACCESSORIES[0];

  const orb = document.getElementById("detail-coat-orb");
  orb.style.background = `linear-gradient(135deg, ${coat.primary} 52%, ${coat.secondary} 100%)`;

  document.getElementById("detail-coat-label").textContent = `${coat.label} • ${acc.label}`;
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
  openCatDetailDialog(cat.id);
});

document.getElementById("btn-delete-cat").addEventListener("click", async () => {
  const cat = cats.find((c) => c.id === activeDetailCatId);
  if (!cat) return;
  const confirmed = window.confirm(`Remove ${cat.name} ("${cat.bookTitle}") from the clearing?`);
  if (!confirmed) return;

  cats = cats.filter((c) => c.id !== cat.id);
  removeCatFromScene(cat.id);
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
  left.textContent = `${current.emoji} ${current.title} • ⭐ ${pawPoints} Paw Points`;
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
      const coat = COAT_STYLES.find((c) => c.id === cat.traits?.coatId) || COAT_STYLES[0];
      const card = document.createElement("button");
      card.type = "button";
      card.className = "journal-cat-card";

      const head = document.createElement("div");
      head.className = "journal-card-head";
      const dot = document.createElement("span");
      dot.className = "journal-dot";
      dot.style.background = `linear-gradient(135deg, ${coat.primary} 55%, ${coat.secondary} 100%)`;
      const nameEl = document.createElement("strong");
      nameEl.textContent = cat.name;
      head.append(dot, nameEl);

      const bookEl = document.createElement("div");
      bookEl.className = "journal-book-title";
      bookEl.textContent = `📖 ${cat.bookTitle}`;

      const metaEl = document.createElement("div");
      metaEl.className = "journal-card-meta";
      metaEl.textContent = cat.bookAuthor ? `by ${cat.bookAuthor}` : coat.label;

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
  exportGardenToFile({ cats, points: pawPoints, bag: presentBag });
  showToast("💾 Saved a backup file of Isla's cats & Paw Points!");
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
    price.textContent = `⭐ ${item.price} Paw Points`;
    info.append(h4, price);
    top.append(orb, info);

    const desc = document.createElement("p");
    desc.className = "store-item-desc";
    desc.textContent = item.description;

    const canAfford = pawPoints >= item.price;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = canAfford ? "btn btn-gold btn-small store-buy-btn" : "btn btn-cream btn-small store-buy-btn";
    btn.disabled = !canAfford;

    if (!canAfford) {
      btn.textContent = `Need ⭐ ${item.price - pawPoints} more pts`;
    } else if (chosenCat) {
      btn.textContent =
        item.category === "food"
          ? `🍽️ Feed ${chosenCat.name} (${item.price} pts)`
          : `🎁 Gift to ${chosenCat.name} (${item.price} pts)`;
    } else {
      btn.textContent = `🎒 Buy for Bag (${item.price} pts)`;
    }

    btn.addEventListener("click", async () => {
      if (pawPoints < item.price) return;
      pawPoints -= item.price;

      if (chosenCat) {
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

function openStoreDialog(preferredCatId = null) {
  unlockAudioOnce();
  walkTarget = null;
  populateStoreRecipientSelect(preferredCatId);
  renderStoreDialog();
  if (!dialogStore.open) dialogStore.showModal();
}

document.getElementById("btn-open-store").addEventListener("click", () => openStoreDialog());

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
// POINTER, RAYCASTING & KEYBOARD CONTROLS
// =========================================================================
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let isDragging = false;
let pointerDownPos = { x: 0, y: 0 };
let lastPointerPos = { x: 0, y: 0 };

function updatePointerNDC(e) {
  pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
  pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
}

function getInteractiveTargets() {
  const targets = [
    mommaCat.userData.hitBox,
    mommaCat.userData.nameTag,
    meadow.catStore.userData.hitBox,
    meadow.catStore.userData.nameTag,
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
  isDragging = true;
  pointerDownPos = { x: e.clientX, y: e.clientY };
  lastPointerPos = { x: e.clientX, y: e.clientY };
});

window.addEventListener("pointermove", (e) => {
  if (anyDialogOpen()) return;
  if (isDragging) {
    const dx = e.clientX - lastPointerPos.x;
    const dy = e.clientY - lastPointerPos.y;
    lastPointerPos = { x: e.clientX, y: e.clientY };
    targetCameraPitch = null;
    cameraYaw -= dx * 0.0065;
    cameraPitch = THREE.MathUtils.clamp(cameraPitch + dy * 0.0055, -0.48, 0.88);
    return;
  }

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

window.addEventListener("pointerup", (e) => {
  if (!isDragging) return;
  isDragging = false;
  if (anyDialogOpen()) return;

  const moveDist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
  if (moveDist > 7) return;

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
    if (hitData.isCatStore) {
      openStoreDialog();
      return;
    }
    if (hitData.catId) {
      openCatDetailDialog(hitData.catId);
      return;
    }
  }

  // 2) Otherwise check meadow ground -> smooth click-to-walk!
  const groundHits = raycaster.intersectObject(meadow.ground, false);
  if (groundHits.length > 0) {
    const pt = groundHits[0].point;
    const r = Math.hypot(pt.x, pt.z);
    const maxR = 20;
    const clampedX = r > maxR ? (pt.x / r) * maxR : pt.x;
    const clampedZ = r > maxR ? (pt.z / r) * maxR : pt.z;

    if (Math.hypot(clampedX, clampedZ) < 3.6) {
      const a = Math.atan2(clampedZ, clampedX);
      walkTarget = new THREE.Vector3(Math.cos(a) * 3.8, 0, Math.sin(a) * 3.8);
    } else {
      walkTarget = new THREE.Vector3(clampedX, 0, clampedZ);
    }

    meadow.walkMarker.position.set(walkTarget.x, getGroundHeight(walkTarget.x, walkTarget.z) + 0.05, walkTarget.z);
    meadow.walkMarker.material.opacity = 0.85;
    meadow.walkMarker.scale.setScalar(1);
    focusOverride = null;
  }
});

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
    focusOverride = null;
  } else if (key === "e" && isNearMomma) {
    openMommaDialog();
  }
});

window.addEventListener("keyup", (e) => {
  keysPressed.delete(e.key.toLowerCase());
});

window.addEventListener("blur", () => keysPressed.clear());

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
  if (anyDialogOpen()) return false;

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

  let moving = false;
  const walkSpeed = 5.4;

  if (Math.hypot(moveX, moveZ) > 0.01) {
    const len = Math.hypot(moveX, moveZ);
    moveX /= len;
    moveZ /= len;
    isla.position.x += moveX * walkSpeed * delta;
    isla.position.z += moveZ * walkSpeed * delta;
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
      walkTarget = null;
    }
  }

  // Keep Isla inside walkable clearing & outside Momma Cat's dais
  const distFromCenter = Math.hypot(isla.position.x, isla.position.z);
  if (distFromCenter < 3.45) {
    const a = Math.atan2(isla.position.z, isla.position.x);
    isla.position.x = Math.cos(a) * 3.45;
    isla.position.z = Math.sin(a) * 3.45;
  } else if (distFromCenter > 21) {
    const a = Math.atan2(isla.position.z, isla.position.x);
    isla.position.x = Math.cos(a) * 21;
    isla.position.z = Math.sin(a) * 21;
  }

  isla.position.y = getGroundHeight(isla.position.x, isla.position.z);

  const u = isla.userData;
  if (moving) {
    u.walkCycle += delta * 11;
    const s = Math.sin(u.walkCycle) * 0.52;
    u.leftLeg.rotation.x = s;
    u.rightLeg.rotation.x = -s;
    u.leftArm.rotation.x = -s * 0.7;
    u.rightArm.rotation.x = s * 0.7;
    u.bodyPivot.position.y = Math.abs(Math.sin(u.walkCycle)) * 0.06;
  } else {
    u.leftLeg.rotation.x = THREE.MathUtils.lerp(u.leftLeg.rotation.x, 0, Math.min(1, delta * 10));
    u.rightLeg.rotation.x = THREE.MathUtils.lerp(u.rightLeg.rotation.x, 0, Math.min(1, delta * 10));
    u.leftArm.rotation.x = THREE.MathUtils.lerp(u.leftArm.rotation.x, 0, Math.min(1, delta * 10));
    u.rightArm.rotation.x = THREE.MathUtils.lerp(u.rightArm.rotation.x, 0, Math.min(1, delta * 10));
    u.bodyPivot.position.y = THREE.MathUtils.lerp(u.bodyPivot.position.y, 0, Math.min(1, delta * 8));
  }

  return moving;
}

function updateSkyAtmosphere(delta) {
  const target = starlightMode ? 1 : 0;
  starlightAmount = THREE.MathUtils.lerp(starlightAmount, target, Math.min(1, delta * 2.6));

  const uniforms = meadow.sky.material.uniforms;
  uniforms.topColor.value.lerpColors(DAY_SKY.top, NIGHT_SKY.top, starlightAmount);
  uniforms.midColor.value.lerpColors(DAY_SKY.mid, NIGHT_SKY.mid, starlightAmount);
  uniforms.horizonColor.value.lerpColors(DAY_SKY.horizon, NIGHT_SKY.horizon, starlightAmount);
  uniforms.bottomColor.value.lerpColors(DAY_SKY.bottom, NIGHT_SKY.bottom, starlightAmount);

  scene.fog.color.lerpColors(dayFogColor, nightFogColor, starlightAmount);
  scene.fog.density = THREE.MathUtils.lerp(0.0145, 0.0085, starlightAmount);

  hemiLight.color.lerpColors(DAY_SKY.hemiSky, NIGHT_SKY.hemiSky, starlightAmount);
  hemiLight.groundColor.lerpColors(DAY_SKY.hemiGround, NIGHT_SKY.hemiGround, starlightAmount);
  hemiLight.intensity = THREE.MathUtils.lerp(1.12, 0.72, starlightAmount);

  sunLight.color.lerpColors(DAY_SKY.sun, NIGHT_SKY.sun, starlightAmount);
  sunLight.intensity = THREE.MathUtils.lerp(2.05, 0.85, starlightAmount);

  // Gently clear daytime clouds away in Starlight mode so all 6 Cat Constellations shine unobstructed!
  const cloudOpacity = Math.max(0, 1 - starlightAmount * 1.25);
  meadow.clouds.visible = cloudOpacity > 0.02;
  meadow.clouds.traverse((obj) => {
    if (obj.isMesh && obj.material) {
      obj.material.opacity = cloudOpacity * 0.95;
    }
  });
}

function animate() {
  requestAnimationFrame(animate);
  const delta = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.getElapsedTime();

  updateIslaMovement(delta);
  updateSkyAtmosphere(delta);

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

  // Animate Momma Cat, Book Cats, and Sky Cat Constellations
  if (celebrationBoost > 0) celebrationBoost = Math.max(0, celebrationBoost - delta * 0.35);
  animateMommaCat(mommaCat, elapsed, delta, isla.position, celebrationBoost);
  animateCatConstellations(constellations, elapsed, delta, starlightAmount);

  for (const catMesh of catMeshes.values()) {
    animateBookCat(catMesh, elapsed, delta, isla.position, getGroundHeight);
  }

  // Meadow life
  for (const child of meadow.wildflowers.children) {
    child.rotation.z = Math.sin(elapsed * 1.6 + child.userData.swayOffset) * 0.06;
  }

  for (const c of meadow.clouds.children) {
    c.position.x += c.userData.speed * delta;
    if (c.position.x > 64) c.position.x = -64;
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

  // Lanterns glow even warmer in Starlight twilight mode
  const lanternBase = THREE.MathUtils.lerp(1.7, 3.2, starlightAmount);
  meadow.lanternLights.forEach((l, idx) => {
    l.intensity = lanternBase + Math.sin(elapsed * 3.1 + idx * 1.7) * 0.24;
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
// BOOTSTRAP
// =========================================================================
async function init() {
  const saved = await loadGardenState();
  cats = saved.cats;
  pawPoints = saved.points;
  presentBag = saved.bag;
  syncAllCatsToScene();
  animate();
}

init();
