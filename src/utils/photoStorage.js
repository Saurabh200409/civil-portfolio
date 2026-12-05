const DB_NAME = "livora_portfolio_db";
const STORE_NAME = "photos";
const DB_VERSION = 1;

export const STORAGE_KEYS = {
  engineerPhoto: "livora_engineer_photo",
  projectGalleries: "livora_project_galleries",
};

const VIDEO_EXT_RE = /\.(mp4|webm|mov|m4v|ogg)(\?|$)/i;

export function isVideoUrl(url) {
  if (typeof url !== "string") return false;
  return url.startsWith("data:video/") || VIDEO_EXT_RE.test(url);
}

/**
 * Converts a raw stored entry (string URL, data URL, or { kind, blob })
 * into a UI-ready media item { url, isVideo, _raw }.
 */
export function hydrateMediaItem(entry) {
  if (!entry) return null;
  if (typeof entry === "string") {
    return { url: entry, isVideo: isVideoUrl(entry), _raw: entry };
  }
  if (entry.blob instanceof Blob) {
    const url = URL.createObjectURL(entry.blob);
    const isVideo = entry.kind === "video" || entry.blob.type.startsWith("video/");
    return { url, isVideo, _raw: entry };
  }
  if (typeof entry.url === "string") {
    return {
      url: entry.url,
      isVideo: Boolean(entry.isVideo || isVideoUrl(entry.url)),
      _raw: entry._raw || entry.url,
    };
  }
  return null;
}

/**
 * Converts File objects into hydrated media items backed by their raw Blobs
 * so large videos and high-res photos save reliably in IndexedDB.
 */
export function createMediaItemsFromFiles(files) {
  return files
    .filter((f) => f && (f.type.startsWith("image/") || f.type.startsWith("video/")))
    .map((file) => {
      const isVideo = file.type.startsWith("video/") || VIDEO_EXT_RE.test(file.name);
      const raw = { kind: isVideo ? "video" : "image", blob: file };
      return {
        url: URL.createObjectURL(file),
        isVideo,
        _raw: raw,
      };
    });
}

function serializeGalleriesForStorage(galleries) {
  const out = {};
  for (const [projectId, items] of Object.entries(galleries || {})) {
    if (!Array.isArray(items)) continue;
    out[projectId] = items
      .map((item) => (item && item._raw ? item._raw : item))
      .filter(Boolean);
  }
  return out;
}

function openPhotoDb() {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined" || !window.indexedDB) {
      reject(new Error("IndexedDB unavailable"));
      return;
    }
    const req = window.indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function idbGet(key) {
  const db = await openPhotoDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readonly");
    const req = tx.objectStore(STORE_NAME).get(key);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function idbSet(key, value) {
  const db = await openPhotoDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    tx.objectStore(STORE_NAME).put(value, key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

/**
 * Loads saved engineer photo and project media (images & videos) from IndexedDB,
 * migrating any legacy localStorage entries.
 */
export async function loadSavedPhotos() {
  let engineerPhoto = "";
  let rawGalleries = {};

  try {
    const [dbEngineer, dbGalleries] = await Promise.all([
      idbGet(STORAGE_KEYS.engineerPhoto),
      idbGet(STORAGE_KEYS.projectGalleries),
    ]);
    if (typeof dbEngineer === "string") {
      engineerPhoto = dbEngineer;
    } else if (dbEngineer && dbEngineer.blob instanceof Blob) {
      engineerPhoto = URL.createObjectURL(dbEngineer.blob);
    }
    if (dbGalleries && typeof dbGalleries === "object") {
      rawGalleries = dbGalleries;
    }
  } catch {
    // Fallback to localStorage below
  }

  try {
    const legacyEngineer = localStorage.getItem(STORAGE_KEYS.engineerPhoto);
    if (!engineerPhoto && legacyEngineer) {
      engineerPhoto = legacyEngineer;
      await idbSet(STORAGE_KEYS.engineerPhoto, legacyEngineer).catch(() => {});
    }
    const legacyGalleries = localStorage.getItem(STORAGE_KEYS.projectGalleries);
    if (Object.keys(rawGalleries).length === 0 && legacyGalleries) {
      const parsed = JSON.parse(legacyGalleries);
      if (parsed && typeof parsed === "object") {
        rawGalleries = parsed;
        await idbSet(STORAGE_KEYS.projectGalleries, parsed).catch(() => {});
      }
    }
  } catch {
    // Ignore storage read errors
  }

  const projectGalleries = {};
  for (const [projectId, entries] of Object.entries(rawGalleries)) {
    if (!Array.isArray(entries)) continue;
    projectGalleries[projectId] = entries.map(hydrateMediaItem).filter(Boolean);
  }

  return { engineerPhoto, projectGalleries };
}

/**
 * Persists engineer photo (Blob/string) or project media galleries in IndexedDB.
 */
export async function savePhotoEntry(key, value) {
  const payload =
    key === STORAGE_KEYS.projectGalleries
      ? serializeGalleriesForStorage(value)
      : value;

  try {
    await idbSet(key, payload);
    return true;
  } catch {
    if (typeof payload === "string") {
      try {
        localStorage.setItem(key, payload);
        return true;
      } catch {
        return false;
      }
    }
    return false;
  }
}
