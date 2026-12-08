// =========================================================================
// FIREBASE CONFIGURATION FOR ISLA'S CAT CLEARING (CROSS-DEVICE CLOUD SYNC)
// =========================================================================
// Paste your Firebase Web App config values from:
// Firebase Console -> Project Settings -> General -> Your apps -> Web (</>)
//
// Note: Firebase web config values are public client identifiers (not secrets).
// Your family's data is protected by Google Sign-In + Firestore Security Rules
// (see firestore.rules in this repository).
//
// Once you paste your values below and push to GitHub, EVERY device
// (iPad, Mac, Chromebook, phone) will connect automatically with one-tap
// Google Sign-In!

export const FIREBASE_CONFIG = {
  apiKey: "",
  authDomain: "",
  projectId: "",
  storageBucket: "",
  messagingSenderId: "",
  appId: "",
};

const REQUIRED_KEYS = ["apiKey", "authDomain", "projectId", "appId"];
const LOCAL_CONFIG_KEY = "islas_firebase_config_override_v1";

export function isValidFirebaseConfig(cfg) {
  if (!cfg || typeof cfg !== "object") return false;
  return REQUIRED_KEYS.every((k) => {
    const v = cfg[k];
    return typeof v === "string" && v.trim().length > 4 && !v.includes("YOUR_");
  });
}

export function getActiveFirebaseConfig() {
  if (isValidFirebaseConfig(FIREBASE_CONFIG)) {
    return { config: { ...FIREBASE_CONFIG }, source: "file" };
  }
  try {
    const raw = window.localStorage.getItem(LOCAL_CONFIG_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (isValidFirebaseConfig(parsed)) {
        return { config: parsed, source: "local" };
      }
    }
  } catch {
    // ignore
  }
  return { config: null, source: "none" };
}

export function saveLocalFirebaseConfig(cfg) {
  if (!isValidFirebaseConfig(cfg)) {
    throw new Error("Please include apiKey, authDomain, projectId, and appId.");
  }
  const clean = {
    apiKey: String(cfg.apiKey || "").trim(),
    authDomain: String(cfg.authDomain || "").trim(),
    projectId: String(cfg.projectId || "").trim(),
    storageBucket: String(cfg.storageBucket || "").trim(),
    messagingSenderId: String(cfg.messagingSenderId || "").trim(),
    appId: String(cfg.appId || "").trim(),
  };
  window.localStorage.setItem(LOCAL_CONFIG_KEY, JSON.stringify(clean));
  return clean;
}

export function clearLocalFirebaseConfig() {
  try {
    window.localStorage.removeItem(LOCAL_CONFIG_KEY);
  } catch {
    // ignore
  }
}

/**
 * Parses either JSON or the raw JavaScript `const firebaseConfig = { ... };`
 * snippet copied directly from the Firebase Console.
 */
export function parseFirebaseConfigSnippet(input) {
  const text = String(input || "").trim();
  if (!text) throw new Error("Paste your firebaseConfig snippet first.");

  // Try direct JSON first
  try {
    const parsed = JSON.parse(text);
    if (isValidFirebaseConfig(parsed)) return parsed;
  } catch {
    // Fall through to JS object snippet extraction
  }

  // Extract key: "value" or "key": "value" pairs safely without eval
  const keys = ["apiKey", "authDomain", "projectId", "storageBucket", "messagingSenderId", "appId"];
  const extracted = {};
  for (const key of keys) {
    const regex = new RegExp(`["']?${key}["']?\\s*:\\s*["']([^"']+)["']`);
    const match = text.match(regex);
    if (match && match[1]) {
      extracted[key] = match[1].trim();
    }
  }

  if (!isValidFirebaseConfig(extracted)) {
    throw new Error(
      "Could not find apiKey, authDomain, projectId, and appId. Copy the full firebaseConfig = { ... } block from Firebase Console."
    );
  }
  return extracted;
}
