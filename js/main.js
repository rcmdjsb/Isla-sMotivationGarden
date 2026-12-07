import * as THREE from "three";
import { buildMeadow, createIslaAvatar, getGroundHeight } from "./meadow.js";
import {
  animateBookCat,
  animateMommaCat,
  computeCatMeadowPosition,
  createBookCat,
  createHeartSprite,
  createMommaCatWithHarp,
  updateNameTag,
} from "./catFactory.js";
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
import { exportCatsToFile, loadCats, saveCats } from "./storage.js";
import { meadowAudio } from "./audio.js";

// =========================================================================
// STATE
// =========================================================================
let cats = [];
const catMeshes = new Map(); // id -> THREE.Group
const floatingParticles = []; // hearts & arrival sparkles

let activeDetailCatId = null;
let selectedRating = 5;
let draftTraits = generateCatTraits(Date.now());
let audioInitialized = false;
let celebrationBoost = 0;

// Walking & camera state
const keysPressed = new Set();
let walkTarget = null;
let cameraYaw = 0;
let cameraPitch = 0.34;
let cameraDistance = 9.4;
let focusOverride = null; // { target: Vector3, timer: number }

// Proximity auto-greet hysteresis for Momma Cat
let hasAutoGreetedThisApproach = false;
let isNearMomma = false;

// =========================================================================
// THREE.JS SCENE SETUP
// =========================================================================
const container = document.getElementById("scene-container");
const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2("#d9ecd8", 0.0145);

const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 220);

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;
renderer.outputColorSpace = THREE.SRGBColorSpace;
container.appendChild(renderer.domElement);

// Warm sunlit storybook lighting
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

// Soft golden backlight rim
const rimLight = new THREE.DirectionalLight("#ffd9a8", 0.45);
rimLight.position.set(-16, 12, -18);
scene.add(rimLight);

// Build Meadow World, Momma Cat + Harp, and Isla's walkable avatar
const meadow = buildMeadow(scene);
const mommaCat = createMommaCatWithHarp();
scene.add(mommaCat);

const isla = createIslaAvatar();
isla.position.set(0, 0, 10.2);
isla.rotation.y = Math.PI; // Facing Momma Aurelia down the stepping stone path
scene.add(isla);

// =========================================================================
// PARTICLE EFFECTS (SPARKLES & HEARTS)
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

const proximityPrompt = document.getElementById("momma-proximity-prompt");
const celebrationToast = document.getElementById("celebration-toast");
const milestoneSubtitle = document.getElementById("milestone-subtitle");
const catCountLabel = document.getElementById("cat-count-label");
const btnToggleMusic = document.getElementById("btn-toggle-music");

function anyDialogOpen() {
  return dialogMomma.open || dialogBook.open || dialogDetail.open || dialogJournal.open;
}

function showToast(message) {
  celebrationToast.textContent = message;
  celebrationToast.classList.remove("hidden");
  window.clearTimeout(showToast._timer);
  showToast._timer = window.setTimeout(() => {
    celebrationToast.classList.add("hidden");
  }, 4600);
}

// Enable backdrop click-to-close & [data-close] buttons on all dialogs
for (const dlg of [dialogMomma, dialogBook, dialogDetail, dialogJournal]) {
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
  const { current } = getMilestone(count);
  milestoneSubtitle.textContent = `${current.emoji} ${current.title} • ${count} ${count === 1 ? "Book" : "Books"} Read`;
}

// =========================================================================
// DIALOG 1: MOMMA AURELIA'S WISDOM & READING DATA
// =========================================================================
const wisdomTabsEl = document.getElementById("wisdom-tabs");
const wisdomCardEl = document.getElementById("wisdom-card-content");
document.getElementById("momma-greeting-text").textContent = `"${MOMMA_CAT_INTRO.greeting}"`;
document.getElementById("momma-invitation-text").textContent = MOMMA_CAT_INTRO.invitation;

let activeWisdomIdx = 0;

function renderWisdomCard(index) {
  activeWisdomIdx = index;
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
  if (!dialogMomma.open) {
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
// DIALOG 2: ENTER A BOOK & GENERATE A NEW CAT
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

function openBookDialog() {
  unlockAudioOnce();
  walkTarget = null;
  bookForm.reset();
  setStarRating(5);
  draftTraits = generateCatTraits(Date.now() + cats.length * 7919);
  renderDraftCatPreview();
  dialogBook.showModal();
  window.setTimeout(() => inputBookTitle.focus(), 60);
}

document.getElementById("btn-open-log-book").addEventListener("click", openBookDialog);
document.getElementById("btn-journal-add-book").addEventListener("click", () => {
  dialogJournal.close();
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
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    traits: { ...draftTraits },
    position,
  };

  cats.push(newCat);
  await saveCats(cats);

  const mesh = addCatToScene(newCat, true);
  updateHudStats();
  dialogBook.close();

  // Magical arrival celebration!
  celebrationBoost = 1.0;
  meadowAudio.playCelebrationGlissando();
  window.setTimeout(() => meadowAudio.playGentleMeow(0.25), 550);
  spawnArrivalSparkles(position.x, getGroundHeight(position.x, position.z), position.z);

  // Smoothly focus camera on the brand-new cat & show celebration banner
  focusOverride = {
    target: new THREE.Vector3(position.x, 0.7, position.z),
    timer: 3.4,
  };
  showToast(`✨ ${catName} arrived in your clearing for reading "${bookTitle}"!`);

  // Gently walk Isla partway toward her new cat friend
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
// DIALOG 3: CLICKED CAT DETAILS (NAME + BOOK READ + PET + EDIT)
// =========================================================================
const detailView = document.getElementById("cat-detail-view");
const editForm = document.getElementById("cat-edit-form");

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

  document.getElementById("detail-coat-label").textContent = `${coat.label} • Wearing ${acc.label}`;
  document.getElementById("detail-cat-name").textContent = cat.name;
  document.getElementById("detail-personality").textContent = `${cat.name} ${cat.traits?.personality || "loves listening to stories in the clearing"}.`;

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

  // Play happy reaction in 3D scene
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

  await saveCats(cats);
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
  await saveCats(cats);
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
  left.textContent = `${current.emoji} ${current.title}`;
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
      "No cats in your meadow yet! Walk up to Momma Aurelia or click 'Add Another Book' to welcome your very first reading cat.";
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
  exportCatsToFile(cats);
  showToast("💾 Saved a backup file of Isla's cats!");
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
    await saveCats(cats);
    syncAllCatsToScene();
    openJournalDialog();
    showToast(`📂 Restored ${added} cat${added === 1 ? "" : "s"} into the clearing!`);
  } catch {
    showToast("Could not read that backup file.");
  }
  e.target.value = "";
});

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

function getClickableHitboxes() {
  const targets = [mommaCat.userData.hitBox, mommaCat.userData.nameTag];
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
    cameraYaw -= dx * 0.0065;
    cameraPitch = THREE.MathUtils.clamp(cameraPitch + dy * 0.005, 0.14, 0.88);
    return;
  }

  // Hover cursor feedback over Momma Cat or any meadow cat
  updatePointerNDC(e);
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(getClickableHitboxes(), false);
  container.classList.toggle("pointer-cat", hits.length > 0);
});

window.addEventListener("pointerup", (e) => {
  if (!isDragging) return;
  isDragging = false;
  if (anyDialogOpen()) return;

  const moveDist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
  if (moveDist > 7) return; // Was an orbit drag, not a click

  updatePointerNDC(e);
  raycaster.setFromCamera(pointer, camera);

  // 1) Check if Isla clicked Momma Aurelia or one of her reading cats
  const catHits = raycaster.intersectObjects(getClickableHitboxes(), false);
  if (catHits.length > 0) {
    const hitData = catHits[0].object.userData;
    if (hitData.isMommaCat) {
      openMommaDialog();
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

    // Keep walk destination just outside the stone dais center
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

  // Keep Isla gently inside the walkable clearing & outside Momma Cat's dais center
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

  // Animate Isla's walking limbs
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

function animate() {
  requestAnimationFrame(animate);
  const delta = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.getElapsedTime();

  updateIslaMovement(delta);

  // Check proximity to Momma Aurelia!
  const distToMomma = Math.hypot(isla.position.x, isla.position.z);
  meadowAudio.updateDistanceToMomma(distToMomma);

  if (distToMomma < 4.95) {
    isNearMomma = true;
    proximityPrompt.classList.toggle("hidden", anyDialogOpen());
    // Walking right up to Momma Aurelia automatically invites her to speak!
    if (distToMomma < 4.55 && !hasAutoGreetedThisApproach && !anyDialogOpen()) {
      hasAutoGreetedThisApproach = true;
      openMommaDialog();
    }
  } else {
    isNearMomma = false;
    proximityPrompt.classList.add("hidden");
    if (distToMomma > 6.3) {
      hasAutoGreetedThisApproach = false;
    }
  }

  // Animate Momma Cat playing the harp
  if (celebrationBoost > 0) celebrationBoost = Math.max(0, celebrationBoost - delta * 0.35);
  animateMommaCat(mommaCat, elapsed, delta, isla.position, celebrationBoost);

  // Animate all generated reading cats
  for (const catMesh of catMeshes.values()) {
    animateBookCat(catMesh, elapsed, delta, isla.position, getGroundHeight);
  }

  // Animate meadow life (wildflowers swaying, butterflies fluttering, clouds drifting, pollen floating)
  for (const child of meadow.wildflowers.children) {
    child.rotation.z = Math.sin(elapsed * 1.6 + child.userData.swayOffset) * 0.06;
  }

  for (const c of meadow.clouds.children) {
    c.position.x += c.userData.speed * delta;
    if (c.position.x > 64) c.position.x = -64;
  }

  for (const b of meadow.butterflies) {
    const d = b.userData;
    const t = elapsed * d.speed + d.phase;
    const bx = Math.cos(t) * d.orbitRadius + Math.sin(t * 2.1) * 1.4;
    const bz = Math.sin(t) * d.orbitRadius + Math.cos(t * 1.7) * 1.4;
    const by = getGroundHeight(bx, bz) + d.height + Math.sin(elapsed * 3 + d.phase) * 0.25;
    const prevX = b.position.x;
    const prevZ = b.position.z;
    b.position.set(bx, by, bz);
    b.rotation.y = Math.atan2(bx - prevX, bz - prevZ);
    const flap = Math.sin(elapsed * 18 + d.phase) * 0.85;
    d.leftPivot.rotation.z = flap;
    d.rightPivot.rotation.z = -flap;
  }

  const pollenPos = meadow.pollen.geometry.attributes.position;
  for (let i = 0; i < pollenPos.count; i++) {
    let py = pollenPos.getY(i) + delta * 0.16;
    if (py > 5.8) py = 0.4;
    pollenPos.setY(i, py);
  }
  pollenPos.needsUpdate = true;

  // Gentle lantern flicker
  meadow.lanternLights.forEach((l, idx) => {
    l.intensity = 1.7 + Math.sin(elapsed * 3.1 + idx * 1.7) * 0.22;
  });

  // Walk ripple marker fade
  if (meadow.walkMarker.material.opacity > 0.01) {
    meadow.walkMarker.material.opacity = Math.max(0, meadow.walkMarker.material.opacity - delta * 0.85);
    meadow.walkMarker.scale.addScalar(delta * 0.5);
  }

  // Update floating hearts & arrival sparkles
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

  // Smooth third-person camera following Isla (or temporarily showcasing a brand-new cat)
  let lookTarget = new THREE.Vector3(isla.position.x, isla.position.y + 1.05, isla.position.z);
  if (focusOverride) {
    focusOverride.timer -= delta;
    lookTarget = focusOverride.target.clone();
    if (focusOverride.timer <= 0) focusOverride = null;
  }

  smoothCameraLook.lerp(lookTarget, Math.min(1, delta * 6.5));
  const horizDist = Math.cos(cameraPitch) * cameraDistance;
  const desiredCamPos = new THREE.Vector3(
    smoothCameraLook.x + Math.sin(cameraYaw) * horizDist,
    smoothCameraLook.y + Math.sin(cameraPitch) * cameraDistance + 1.1,
    smoothCameraLook.z + Math.cos(cameraYaw) * horizDist
  );
  // Prevent camera from dipping below hills
  const minGroundY = getGroundHeight(desiredCamPos.x, desiredCamPos.z) + 1.0;
  desiredCamPos.y = Math.max(desiredCamPos.y, minGroundY);

  camera.position.lerp(desiredCamPos, Math.min(1, delta * 7.5));
  camera.lookAt(smoothCameraLook);

  renderer.render(scene, camera);
}

// =========================================================================
// BOOTSTRAP
// =========================================================================
async function init() {
  cats = await loadCats();
  syncAllCatsToScene();
  animate();
}

init();
