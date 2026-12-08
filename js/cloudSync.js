// =========================================================================
// CROSS-DEVICE CLOUD SYNC (FIREBASE AUTH GOOGLE SIGN-IN + CLOUD FIRESTORE)
// =========================================================================
// Zero-build modular Firebase Web SDK loaded from Google's official CDN only
// when Firebase config is present. Keeps Isla's clearing 100% functional
// offline and locally even when Firebase is not yet configured.

import {
  clearLocalFirebaseConfig,
  getActiveFirebaseConfig,
  parseFirebaseConfigSnippet,
  saveLocalFirebaseConfig,
} from "./firebaseConfig.js";
import { DEFAULT_AVATAR, normalizeState } from "./storage.js";

const FIREBASE_SDK_VERSION = "11.6.0";
const SYNCED_UID_KEY = "islas_cloud_synced_uid_v1";

let sdkModules = null;
let firebaseApp = null;
let auth = null;
let db = null;
let currentUser = null;
let unsubscribeAuth = null;
let unsubscribeDoc = null;
let lastUploadedUpdatedAt = null;
let syncState = "unconfigured"; // unconfigured | signed_out | connecting | synced | saving | error
let lastErrorMessage = "";
let statusListeners = new Set();
let remoteStateCallback = null;
let localStateGetter = null;

function notifyStatus() {
  const snapshot = getCloudSyncStatus();
  for (const fn of statusListeners) {
    try {
      fn(snapshot);
    } catch (err) {
      console.warn("Cloud status listener error:", err);
    }
  }
}

function setStatus(nextState, errorMessage = "") {
  syncState = nextState;
  lastErrorMessage = errorMessage;
  notifyStatus();
}

export function onCloudSyncStatusChange(fn) {
  statusListeners.add(fn);
  fn(getCloudSyncStatus());
  return () => statusListeners.delete(fn);
}

export function getCloudSyncStatus() {
  const { config, source } = getActiveFirebaseConfig();
  return {
    configured: Boolean(config),
    configSource: source,
    projectId: config?.projectId || "",
    state: syncState,
    error: lastErrorMessage,
    user: currentUser
      ? {
          uid: currentUser.uid,
          displayName: currentUser.displayName || "Family Reader",
          email: currentUser.email || "",
          photoURL: currentUser.photoURL || "",
        }
      : null,
  };
}

async function loadFirebaseSdk() {
  if (sdkModules) return sdkModules;
  const base = `https://www.gstatic.com/firebasejs/${FIREBASE_SDK_VERSION}`;
  const [appMod, authMod, fsMod] = await Promise.all([
    import(`${base}/firebase-app.js`),
    import(`${base}/firebase-auth.js`),
    import(`${base}/firebase-firestore.js`),
  ]);
  sdkModules = { appMod, authMod, fsMod };
  return sdkModules;
}

/**
 * Formats state to match firestore.rules strictly (exact keys, types & bounds).
 */
function buildFirestorePayload(rawState, uid) {
  const norm = normalizeState(rawState);
  const avatar = {
    skin: String(norm.avatar?.skin || DEFAULT_AVATAR.skin).slice(0, 40),
    hairColor: String(norm.avatar?.hairColor || DEFAULT_AVATAR.hairColor).slice(0, 40),
    hairStyle: String(norm.avatar?.hairStyle || DEFAULT_AVATAR.hairStyle).slice(0, 40),
    outfitColor: String(norm.avatar?.outfitColor || DEFAULT_AVATAR.outfitColor).slice(0, 40),
    satchelColor: String(norm.avatar?.satchelColor || DEFAULT_AVATAR.satchelColor).slice(0, 40),
    headAccessory: String(norm.avatar?.headAccessory || DEFAULT_AVATAR.headAccessory).slice(0, 40),
  };

  // Ensure plain JSON-serializable objects (no undefined values in Firestore)
  const cleanCats = JSON.parse(JSON.stringify(norm.cats.slice(0, 500)));
  const cleanBag = norm.bag.slice(0, 500).map((item) => String(item));
  const cleanSpecialFish = JSON.parse(JSON.stringify(norm.specialFish.slice(0, 200)));
  const cleanStructures = norm.structures.slice(0, 100).map((s) => String(s));
  const cleanEggs = norm.foundEggs.slice(0, 100).map((e) => String(e));

  const isoRegex = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{1,9})?(Z|[+-]\d{2}:\d{2})$/;
  const rawUpdatedAt = typeof norm.updatedAt === "string" ? norm.updatedAt.trim() : "";
  const safeUpdatedAt = isoRegex.test(rawUpdatedAt) ? rawUpdatedAt.slice(0, 64) : new Date().toISOString();

  return {
    version: 4,
    cats: cleanCats,
    points: Math.min(10000000, Math.max(0, Math.floor(norm.points || 0))),
    bag: cleanBag,
    fishFood: Math.min(100000, Math.max(0, Math.floor(norm.fishFood || 0))),
    specialFish: cleanSpecialFish,
    structures: cleanStructures,
    foundEggs: cleanEggs,
    avatar,
    updatedAt: safeUpdatedAt,
    updatedBy: String(uid),
  };
}

/**
 * Non-destructive union merge used ONLY the first time a device signs in to
 * an account so pre-existing local cats/progress are never lost.
 */
function mergeFirstSignInStates(localRaw, remoteRaw) {
  const local = normalizeState(localRaw);
  const remote = normalizeState(remoteRaw);

  const catMap = new Map();
  for (const c of remote.cats) {
    if (c && c.id) catMap.set(c.id, c);
  }
  let addedLocalCats = 0;
  for (const c of local.cats) {
    if (c && c.id && !catMap.has(c.id)) {
      catMap.set(c.id, c);
      addedLocalCats++;
    }
  }

  const fishMap = new Map();
  for (const f of remote.specialFish) {
    const key = f?.id || JSON.stringify(f);
    fishMap.set(key, f);
  }
  for (const f of local.specialFish) {
    const key = f?.id || JSON.stringify(f);
    if (!fishMap.has(key)) fishMap.set(key, f);
  }

  const structures = Array.from(new Set([...remote.structures, ...local.structures]));
  const foundEggs = Array.from(new Set([...remote.foundEggs, ...local.foundEggs]));

  const localTs = Date.parse(local.updatedAt || 0) || 0;
  const remoteTs = Date.parse(remote.updatedAt || 0) || 0;
  const preferLocalMeta = localTs > remoteTs && local.cats.length > 0;

  const merged = normalizeState({
    version: 4,
    cats: Array.from(catMap.values()),
    points: Math.max(remote.points, local.points),
    bag: remote.bag.length >= local.bag.length ? remote.bag : local.bag,
    fishFood: Math.max(remote.fishFood, local.fishFood),
    specialFish: Array.from(fishMap.values()),
    structures,
    foundEggs,
    avatar: preferLocalMeta ? local.avatar : remote.avatar,
    updatedAt: new Date().toISOString(),
  });

  const needsCloudUpload =
    addedLocalCats > 0 ||
    merged.points !== remote.points ||
    merged.fishFood !== remote.fishFood ||
    merged.specialFish.length !== remote.specialFish.length ||
    merged.structures.length !== remote.structures.length ||
    merged.foundEggs.length !== remote.foundEggs.length;

  return { merged, needsCloudUpload };
}

function formatFriendlyAuthError(err) {
  const code = err?.code || "";
  if (code === "auth/popup-closed-by-user" || code === "auth/cancelled-popup-request") {
    return "Sign-in window was closed before finishing. Click Sign in with Google to try again.";
  }
  if (code === "auth/unauthorized-domain") {
    const host = window.location.hostname || "this domain";
    return `Domain "${host}" is not authorized yet. In Firebase Console -> Authentication -> Settings -> Authorized domains, add "${host}".`;
  }
  if (code === "auth/operation-not-allowed") {
    return "Google Sign-In is not enabled yet. In Firebase Console -> Authentication -> Sign-in method, enable Google.";
  }
  if (code === "auth/invalid-api-key") {
    return "Invalid Firebase API key. Double-check your firebaseConfig snippet from Firebase Console.";
  }
  if (code === "permission-denied" || String(err?.message || "").includes("Missing or insufficient permissions")) {
    return "Firestore blocked the sync because security rules aren't published yet. Paste firestore.rules into Firebase Console -> Firestore Database -> Rules.";
  }
  return err?.message || "Could not connect to Cloud Sync.";
}

async function attachUserFirestoreSync(user) {
  if (!sdkModules || !db) return;
  const { doc, getDoc, setDoc, onSnapshot } = sdkModules.fsMod;
  const docRef = doc(db, "clearings", user.uid);

  setStatus("connecting");

  try {
    const localNow = localStateGetter ? normalizeState(localStateGetter()) : normalizeState(null);
    const snap = await getDoc(docRef);
    const previouslySyncedUid = window.localStorage.getItem(SYNCED_UID_KEY);

    if (!snap.exists()) {
      // Brand-new cloud account: upload whatever Isla has locally right now!
      const payload = buildFirestorePayload(localNow, user.uid);
      lastUploadedUpdatedAt = payload.updatedAt;
      await setDoc(docRef, payload);
      window.localStorage.setItem(SYNCED_UID_KEY, user.uid);
    } else {
      const remoteData = normalizeState(snap.data());
      if (previouslySyncedUid !== user.uid && (localNow.cats.length > 0 || localNow.points > 0 || localNow.foundEggs.length > 0)) {
        // First time linking this device to this Google account: union-merge so no local cats are lost
        const { merged, needsCloudUpload } = mergeFirstSignInStates(localNow, remoteData);
        if (remoteStateCallback) {
          await remoteStateCallback(merged, { reason: "initial-merge" });
        }
        if (needsCloudUpload) {
          const payload = buildFirestorePayload(merged, user.uid);
          lastUploadedUpdatedAt = payload.updatedAt;
          await setDoc(docRef, payload);
        }
      } else {
        // Already synced device (or empty local): use whichever timestamp is newer
        const localTs = Date.parse(localNow.updatedAt || 0) || 0;
        const remoteTs = Date.parse(remoteData.updatedAt || 0) || 0;
        if (remoteTs >= localTs || localNow.cats.length === 0) {
          if (remoteStateCallback) {
            await remoteStateCallback(remoteData, { reason: "cloud-load" });
          }
        } else {
          const payload = buildFirestorePayload(localNow, user.uid);
          lastUploadedUpdatedAt = payload.updatedAt;
          await setDoc(docRef, payload);
        }
      }
      window.localStorage.setItem(SYNCED_UID_KEY, user.uid);
    }

    // Start real-time listener so changes on iPad/phone appear live on Mac (and vice versa!)
    if (unsubscribeDoc) {
      unsubscribeDoc();
      unsubscribeDoc = null;
    }
    unsubscribeDoc = onSnapshot(
      docRef,
      (liveSnap) => {
        if (!liveSnap.exists()) return;
        const data = normalizeState(liveSnap.data());
        // Skip echo from our own write
        if (data.updatedAt && data.updatedAt === lastUploadedUpdatedAt) {
          setStatus("synced");
          return;
        }
        const localCurrent = localStateGetter ? normalizeState(localStateGetter()) : null;
        const localTs = Date.parse(localCurrent?.updatedAt || 0) || 0;
        const remoteTs = Date.parse(data.updatedAt || 0) || 0;
        if (remoteTs > localTs && remoteStateCallback) {
          remoteStateCallback(data, { reason: "live-sync" });
        }
        setStatus("synced");
      },
      (err) => {
        console.warn("Firestore live sync error:", err);
        setStatus("error", formatFriendlyAuthError(err));
      }
    );

    setStatus("synced");
  } catch (err) {
    console.warn("Initial cloud sync failed:", err);
    setStatus("error", formatFriendlyAuthError(err));
  }
}

export async function initCloudSync({ getLocalState, onRemoteState } = {}) {
  localStateGetter = getLocalState || null;
  remoteStateCallback = onRemoteState || null;

  const { config } = getActiveFirebaseConfig();
  if (!config) {
    setStatus("unconfigured");
    return false;
  }

  try {
    setStatus("connecting");
    const mods = await loadFirebaseSdk();
    const { initializeApp, getApps, deleteApp } = mods.appMod;
    const { getAuth, onAuthStateChanged, getRedirectResult } = mods.authMod;
    const { getFirestore } = mods.fsMod;

    // Clean up previous app instance if re-initializing after user pastes a new config
    if (unsubscribeDoc) {
      unsubscribeDoc();
      unsubscribeDoc = null;
    }
    if (unsubscribeAuth) {
      unsubscribeAuth();
      unsubscribeAuth = null;
    }
    const existing = getApps();
    if (existing.length > 0) {
      await Promise.all(existing.map((a) => deleteApp(a).catch(() => {})));
    }

    firebaseApp = initializeApp(config);
    auth = getAuth(firebaseApp);
    db = getFirestore(firebaseApp);

    // Handle redirect sign-in result (used automatically on iOS/mobile if popup was blocked)
    getRedirectResult(auth).catch((err) => {
      if (err) setStatus("error", formatFriendlyAuthError(err));
    });

    unsubscribeAuth = onAuthStateChanged(auth, async (user) => {
      currentUser = user;
      if (user) {
        await attachUserFirestoreSync(user);
      } else {
        if (unsubscribeDoc) {
          unsubscribeDoc();
          unsubscribeDoc = null;
        }
        setStatus("signed_out");
      }
    });

    return true;
  } catch (err) {
    console.warn("Firebase init error:", err);
    setStatus("error", formatFriendlyAuthError(err));
    return false;
  }
}

export async function signInWithGoogleCloud() {
  if (!auth || !sdkModules) {
    const ok = await initCloudSync({
      getLocalState: localStateGetter,
      onRemoteState: remoteStateCallback,
    });
    if (!ok || !auth) {
      throw new Error("Please connect your Firebase project config first.");
    }
  }
  const { GoogleAuthProvider, signInWithPopup, signInWithRedirect } = sdkModules.authMod;
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: "select_account" });

  setStatus("connecting");
  try {
    await signInWithPopup(auth, provider);
    return true;
  } catch (err) {
    if (err?.code === "auth/popup-blocked") {
      // Seamless mobile/Safari fallback
      await signInWithRedirect(auth, provider);
      return true;
    }
    const friendly = formatFriendlyAuthError(err);
    setStatus("error", friendly);
    throw new Error(friendly);
  }
}

export async function signOutCloud() {
  if (!auth || !sdkModules) return;
  const { signOut } = sdkModules.authMod;
  if (unsubscribeDoc) {
    unsubscribeDoc();
    unsubscribeDoc = null;
  }
  await signOut(auth);
  currentUser = null;
  setStatus("signed_out");
}

export async function pushStateToCloud(state) {
  if (!currentUser || !db || !sdkModules) return false;
  const { doc, setDoc } = sdkModules.fsMod;
  try {
    setStatus("saving");
    const payload = buildFirestorePayload(state, currentUser.uid);
    lastUploadedUpdatedAt = payload.updatedAt;
    await setDoc(doc(db, "clearings", currentUser.uid), payload);
    setStatus("synced");
    return true;
  } catch (err) {
    console.warn("Cloud save error:", err);
    setStatus("error", formatFriendlyAuthError(err));
    return false;
  }
}

export async function configureFirebaseFromSnippet(snippetText) {
  const parsed = parseFirebaseConfigSnippet(snippetText);
  saveLocalFirebaseConfig(parsed);
  await initCloudSync({
    getLocalState: localStateGetter,
    onRemoteState: remoteStateCallback,
  });
  return parsed;
}

export async function disconnectLocalFirebaseConfig() {
  if (currentUser) {
    await signOutCloud().catch(() => {});
  }
  clearLocalFirebaseConfig();
  firebaseApp = null;
  auth = null;
  db = null;
  setStatus("unconfigured");
}
