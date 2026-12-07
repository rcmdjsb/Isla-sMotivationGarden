// Triple-layer persistence for Isla's Cat Clearing:
// Saves cats, Paw Points, and Isla's Present Bag across:
// 1) Browser localStorage (instant, works on GitHub Pages & localhost)
// 2) Browser IndexedDB mirror (durable backup even if localStorage is cleared separately)
// 3) Local file cats_data.json via /api/cats (when running locally with server.py)

const STORAGE_KEY = "islas_cat_clearing_v1";
const IDB_NAME = "islas_cat_clearing_db";
const IDB_STORE = "garden_state";

function normalizeState(raw) {
  if (Array.isArray(raw)) {
    return { version: 3, cats: raw, points: 0, bag: [], fishFood: 0, specialFish: [], structures: [], updatedAt: null };
  }
  if (!raw || typeof raw !== "object") {
    return { version: 3, cats: [], points: 0, bag: [], fishFood: 0, specialFish: [], structures: [], updatedAt: null };
  }
  return {
    version: 3,
    cats: Array.isArray(raw.cats) ? raw.cats : [],
    points: typeof raw.points === "number" && Number.isFinite(raw.points) ? Math.max(0, Math.floor(raw.points)) : 0,
    bag: Array.isArray(raw.bag) ? raw.bag : [],
    fishFood: typeof raw.fishFood === "number" && Number.isFinite(raw.fishFood) ? Math.max(0, Math.floor(raw.fishFood)) : 0,
    specialFish: Array.isArray(raw.specialFish) ? raw.specialFish : [],
    structures: Array.isArray(raw.structures) ? raw.structures : [],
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
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        version: 3,
        updatedAt: state.updatedAt || new Date().toISOString(),
        cats: state.cats,
        points: state.points,
        bag: state.bag,
        fishFood: state.fishFood || 0,
        specialFish: state.specialFish || [],
        structures: state.structures || [],
      })
    );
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

  // Sort newest updatedAt first
  valid.sort((a, b) => {
    const ta = Date.parse(a.updatedAt || 0) || 0;
    const tb = Date.parse(b.updatedAt || 0) || 0;
    return tb - ta;
  });

  // If the newest state has an explicit timestamp, trust it as canonical (so deletions stick!).
  // If none have updatedAt (legacy saves), union-merge cats.
  const newest = valid[0];
  if (newest.updatedAt) {
    return newest;
  }

  const byId = new Map();
  for (const st of valid) {
    for (const c of st.cats) {
      if (c && c.id && !byId.has(c.id)) byId.set(c.id, c);
    }
  }
  return normalizeState({
    ...newest,
    cats: Array.from(byId.values()),
  });
}

async function syncToServer(state) {
  try {
    await fetch("/api/cats", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        version: 3,
        updatedAt: state.updatedAt || new Date().toISOString(),
        cats: state.cats,
        points: state.points,
        bag: state.bag,
        fishFood: state.fishFood || 0,
        specialFish: state.specialFish || [],
        structures: state.structures || [],
      }),
    });
  } catch {
    // Ignore when running purely statically (e.g. GitHub Pages)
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
    // Static hosting (GitHub Pages) — localStorage + IndexedDB handle persistence
  }

  const best = pickBestState([localState, idbState, serverState]);

  // Self-heal all layers so every storage backend stays in sync
  writeLocalState(best);
  await writeIdbState(best);
  if (serverState !== null && best.updatedAt !== serverState.updatedAt) {
    await syncToServer(best);
  }
  return best;
}

export async function saveGardenState(state) {
  const normalized = normalizeState({
    ...state,
    updatedAt: new Date().toISOString(),
  });
  writeLocalState(normalized);
  await writeIdbState(normalized);
  await syncToServer(normalized);
}

export function exportGardenToFile(state) {
  const payload = JSON.stringify(
    {
      clearing: "Isla's Cat Clearing",
      exportedAt: new Date().toISOString(),
      version: 3,
      points: state.points || 0,
      bag: state.bag || [],
      fishFood: state.fishFood || 0,
      specialFish: state.specialFish || [],
      structures: state.structures || [],
      cats: state.cats || [],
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
