// Dual persistence for Isla's Cat Clearing:
// 1) Browser localStorage (always works, instant)
// 2) Local server JSON file (/api/cats -> cats_data.json) when running via server.py

const STORAGE_KEY = "islas_cat_clearing_v1";

function readLocal() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed;
    if (parsed && Array.isArray(parsed.cats)) return parsed.cats;
  } catch (err) {
    console.warn("Could not read localStorage:", err);
  }
  return [];
}

function writeLocal(cats) {
  try {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ version: 1, updatedAt: new Date().toISOString(), cats })
    );
  } catch (err) {
    console.warn("Could not write localStorage:", err);
  }
}

function mergeCatLists(localCats, serverCats) {
  const byId = new Map();
  for (const cat of serverCats) {
    if (cat && cat.id) byId.set(cat.id, cat);
  }
  for (const cat of localCats) {
    if (!cat || !cat.id) continue;
    const existing = byId.get(cat.id);
    if (!existing) {
      byId.set(cat.id, cat);
    } else {
      const localTime = Date.parse(cat.updatedAt || cat.createdAt || 0) || 0;
      const serverTime = Date.parse(existing.updatedAt || existing.createdAt || 0) || 0;
      if (localTime >= serverTime) byId.set(cat.id, cat);
    }
  }
  return Array.from(byId.values()).sort((a, b) => {
    const ta = Date.parse(a.createdAt || 0) || 0;
    const tb = Date.parse(b.createdAt || 0) || 0;
    return ta - tb;
  });
}

export async function loadCats() {
  const localCats = readLocal();
  let serverCats = null;

  try {
    const res = await fetch("/api/cats", { method: "GET", cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      if (data && Array.isArray(data.cats)) {
        serverCats = data.cats;
      }
    }
  } catch {
    // Static mode without server.py — localStorage handles persistence
  }

  if (serverCats !== null) {
    const merged = mergeCatLists(localCats, serverCats);
    writeLocal(merged);
    if (merged.length !== serverCats.length) {
      syncToServer(merged);
    }
    return merged;
  }

  return localCats;
}

async function syncToServer(cats) {
  try {
    await fetch("/api/cats", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ version: 1, cats }),
    });
  } catch {
    // Ignore when running purely statically
  }
}

export async function saveCats(cats) {
  writeLocal(cats);
  await syncToServer(cats);
}

export function exportCatsToFile(cats) {
  const payload = JSON.stringify(
    {
      clearing: "Isla's Cat Clearing",
      exportedAt: new Date().toISOString(),
      version: 1,
      cats,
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
