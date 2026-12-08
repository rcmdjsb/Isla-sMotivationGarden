// Triple-layer persistence for Isla's Cat Clearing:
// Saves cats, Paw Points, Present Bag, Fish Food, Special Fish, Play Structures, Easter Eggs & Avatar across:
// 1) Browser localStorage (instant, works on GitHub Pages & localhost)
// 2) Browser IndexedDB mirror (durable backup even if localStorage is cleared separately)
// 3) Local file cats_data.json via /api/cats (when running locally with server.py)

const STORAGE_KEY = "islas_cat_clearing_v1";
const IDB_NAME = "islas_cat_clearing_db";
const IDB_STORE = "garden_state";

export const DEFAULT_AVATAR = {
  skin: "#f6cfb0",
  hairColor: "#69422b",
  hairStyle: "bob",
  outfitColor: "#528a74",
  satchelColor: "#c95b5b",
  headAccessory: "daisy",
};

export function normalizeState(raw) {
  if (Array.isArray(raw)) {
    return {
      version: 4,
      cats: raw,
      points: 0,
      bag: [],
      fishFood: 0,
      specialFish: [],
      structures: [],
      foundEggs: [],
      avatar: { ...DEFAULT_AVATAR },
      updatedAt: null,
    };
  }
  if (!raw || typeof raw !== "object") {
    return {
      version: 4,
      cats: [],
      points: 0,
      bag: [],
      fishFood: 0,
      specialFish: [],
      structures: [],
      foundEggs: [],
      avatar: { ...DEFAULT_AVATAR },
      updatedAt: null,
    };
  }
  return {
    version: 4,
    cats: Array.isArray(raw.cats) ? raw.cats : [],
    points: typeof raw.points === "number" && Number.isFinite(raw.points) ? Math.max(0, Math.floor(raw.points)) : 0,
    bag: Array.isArray(raw.bag) ? raw.bag : [],
    fishFood: typeof raw.fishFood === "number" && Number.isFinite(raw.fishFood) ? Math.max(0, Math.floor(raw.fishFood)) : 0,
    specialFish: Array.isArray(raw.specialFish) ? raw.specialFish : [],
    structures: Array.isArray(raw.structures) ? raw.structures : [],
    foundEggs: Array.isArray(raw.foundEggs) ? raw.foundEggs : [],
    avatar: raw.avatar && typeof raw.avatar === "object" ? { ...DEFAULT_AVATAR, ...raw.avatar } : { ...DEFAULT_AVATAR },
    updatedAt: raw.updatedAt || null,
  };
}

function readLocalState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return normalizeState(JSON.parse(raw));
  } catch (err) {
    console.warn("Could not read localStorage:", err);
  }
  return null;
}

function writeLocalState(state) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    console.warn("Could not write localStorage:", err);
  }
}

function openIdb() {
  return new Promise((resolve, reject) => {
    if (!window.indexedDB) return resolve(null);
    const req = window.indexedDB.open(IDB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(IDB_STORE)) {
        db.createObjectStore(IDB_STORE);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function readIdbState() {
  try {
    const db = await openIdb();
    if (!db) return null;
    return await new Promise((resolve) => {
      const tx = db.transaction(IDB_STORE, "readonly");
      const req = tx.objectStore(IDB_STORE).get("primary");
      req.onsuccess = () => resolve(req.result ? normalizeState(req.result) : null);
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

async function writeIdbState(state) {
  try {
    const db = await openIdb();
    if (!db) return;
    await new Promise((resolve) => {
      const tx = db.transaction(IDB_STORE, "readwrite");
      tx.objectStore(IDB_STORE).put(state, "primary");
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {
    // Ignore IDB errors in restricted environments
  }
}

function pickBestState(candidates) {
  const valid = candidates.filter(Boolean);
  if (valid.length === 0) return normalizeState(null);

  valid.sort((a, b) => {
    const ta = Date.parse(a.updatedAt || 0) || 0;
    const tb = Date.parse(b.updatedAt || 0) || 0;
    return tb - ta;
  });

  const newest = valid[0];
  if (newest.updatedAt) return newest;

  const byId = new Map();
  for (const st of valid) {
    for (const c of st.cats) {
      if (c && c.id && !byId.has(c.id)) byId.set(c.id, c);
    }
  }
  return normalizeState({ ...newest, cats: Array.from(byId.values()) });
}

async function syncToServer(state) {
  try {
    await fetch("/api/cats", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(state),
    });
  } catch {
    // Static mode (GitHub Pages)
  }
}

export async function loadGardenState() {
  const localState = readLocalState();
  const idbState = await readIdbState();
  let serverState = null;

  try {
    const res = await fetch("/api/cats", { method: "GET", cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      if (data && Array.isArray(data.cats)) {
        serverState = normalizeState(data);
      }
    }
  } catch {
    // Static hosting — localStorage + IndexedDB handle persistence
  }

  const best = pickBestState([localState, idbState, serverState]);
  writeLocalState(best);
  await writeIdbState(best);
  if (serverState !== null && best.updatedAt !== serverState.updatedAt) {
    await syncToServer(best);
  }
  return best;
}

export async function saveLocalOnlyState(state) {
  const normalized = normalizeState(state);
  writeLocalState(normalized);
  await writeIdbState(normalized);
  await syncToServer(normalized);
  return normalized;
}

export async function saveGardenState(state) {
  const normalized = normalizeState({
    ...state,
    updatedAt: new Date().toISOString(),
  });
  writeLocalState(normalized);
  await writeIdbState(normalized);
  await syncToServer(normalized);
  return normalized;
}

export function exportGardenToFile(state) {
  const payload = JSON.stringify(
    {
      clearing: "Isla's Cat Clearing",
      exportedAt: new Date().toISOString(),
      ...normalizeState(state),
    },
    null,
    2
  );
  const blob = new Blob([payload], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "islas-cat-clearing-backup.json";
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
