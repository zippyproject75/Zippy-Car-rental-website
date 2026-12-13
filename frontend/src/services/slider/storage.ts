import { normalizeSlidePositions } from "@/lib/homepage-slider";
import type {
  HomepageSlide,
  ResolvedHomepageSlide,
  SliderDraftSlide,
} from "@/types/homepage-slider";

export const SLIDER_DB_NAME = "zippy_homepage_media";
export const SLIDER_DB_VERSION = 1;
export const SLIDER_IMAGE_STORE = "slider_images";
export const SLIDER_METADATA_KEY = "zippy_homepage_slider";
export const SLIDER_UPDATE_EVENT = "zippy:homepage-slider-updated";
export const SLIDER_BROADCAST_CHANNEL = "zippy_homepage_slider";

export interface SliderMetadataStorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export interface StoredSliderImageRecord {
  id: string;
  blob: Blob;
  mimeType: string;
  fileName: string;
  updatedAt: string;
}

export interface SliderMediaStoreLike {
  getBlob(imageId: string): Promise<Blob | null>;
  putImage(record: StoredSliderImageRecord): Promise<void>;
  deleteImage(imageId: string): Promise<void>;
}

function getDefaultMetadataStorage(): SliderMetadataStorageLike | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isValidSlideMetadata(value: unknown): value is HomepageSlide {
  if (!isRecord(value)) return false;
  return (
    typeof value.id === "string" &&
    value.id.length > 0 &&
    typeof value.imageId === "string" &&
    value.imageId.length > 0 &&
    typeof value.fileName === "string" &&
    value.fileName.length > 0 &&
    typeof value.mimeType === "string" &&
    typeof value.fileSize === "number" &&
    Number.isFinite(value.fileSize) &&
    value.fileSize > 0 &&
    typeof value.isActive === "boolean" &&
    typeof value.position === "number" &&
    Number.isFinite(value.position) &&
    typeof value.createdAt === "string" &&
    typeof value.updatedAt === "string"
  );
}

/** Opens the `zippy_homepage_media` IndexedDB database and ensures `slider_images` exists. */
function openSliderDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined" || !("indexedDB" in window)) {
      reject(new Error("IndexedDB is not available in this browser."));
      return;
    }

    const request = window.indexedDB.open(SLIDER_DB_NAME, SLIDER_DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(SLIDER_IMAGE_STORE)) {
        db.createObjectStore(SLIDER_IMAGE_STORE, { keyPath: "id" });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(request.error ?? new Error("Failed to open IndexedDB for homepage slider media."));
  });
}

function createIndexedDbMediaStore(): SliderMediaStoreLike {
  return {
    async getBlob(imageId: string): Promise<Blob | null> {
      const db = await openSliderDatabase();
      try {
        return await new Promise<Blob | null>((resolve, reject) => {
          const tx = db.transaction(SLIDER_IMAGE_STORE, "readonly");
          const store = tx.objectStore(SLIDER_IMAGE_STORE);
          const req = store.get(imageId);
          req.onsuccess = () => {
            const result = req.result as StoredSliderImageRecord | undefined;
            resolve(result?.blob instanceof Blob ? result.blob : null);
          };
          req.onerror = () =>
            reject(req.error ?? new Error("Failed to read slider image from IndexedDB."));
        });
      } finally {
        db.close();
      }
    },

    async putImage(record: StoredSliderImageRecord): Promise<void> {
      const db = await openSliderDatabase();
      try {
        await new Promise<void>((resolve, reject) => {
          const tx = db.transaction(SLIDER_IMAGE_STORE, "readwrite");
          const store = tx.objectStore(SLIDER_IMAGE_STORE);
          store.put(record);
          tx.oncomplete = () => resolve();
          tx.onerror = () =>
            reject(tx.error ?? new Error("Failed to store slider image in IndexedDB."));
          tx.onabort = () =>
            reject(tx.error ?? new Error("IndexedDB write transaction was aborted."));
        });
      } finally {
        db.close();
      }
    },

    async deleteImage(imageId: string): Promise<void> {
      const db = await openSliderDatabase();
      try {
        await new Promise<void>((resolve, reject) => {
          const tx = db.transaction(SLIDER_IMAGE_STORE, "readwrite");
          const store = tx.objectStore(SLIDER_IMAGE_STORE);
          store.delete(imageId);
          tx.oncomplete = () => resolve();
          tx.onerror = () =>
            reject(tx.error ?? new Error("Failed to remove slider image from IndexedDB."));
          tx.onabort = () =>
            reject(tx.error ?? new Error("IndexedDB delete transaction was aborted."));
        });
      } finally {
        db.close();
      }
    },
  };
}

export interface LoadSliderMetadataResult {
  slides: HomepageSlide[];
  corrupted: boolean;
}

/** Reads and validates slide metadata from localStorage without mutating stored data. */
export function loadSliderMetadata(
  storage: SliderMetadataStorageLike | null = getDefaultMetadataStorage(),
): LoadSliderMetadataResult {
  if (!storage) return { slides: [], corrupted: false };
  try {
    const raw = storage.getItem(SLIDER_METADATA_KEY);
    if (!raw) return { slides: [], corrupted: false };
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return { slides: [], corrupted: true };
    }

    const seenIds = new Set<string>();
    const valid: HomepageSlide[] = [];
    for (const item of parsed) {
      if (!isValidSlideMetadata(item)) continue;
      if (seenIds.has(item.id)) continue;
      seenIds.add(item.id);
      valid.push(item);
    }

    valid.sort((a, b) => a.position - b.position);
    return { slides: normalizeSlidePositions(valid), corrupted: false };
  } catch {
    return { slides: [], corrupted: true };
  }
}

/** Saves normalized slide metadata to localStorage. */
export function saveSliderMetadata(
  slides: readonly HomepageSlide[],
  storage: SliderMetadataStorageLike | null = getDefaultMetadataStorage(),
): boolean {
  if (!storage) return false;
  try {
    const normalized = normalizeSlidePositions(slides);
    storage.setItem(SLIDER_METADATA_KEY, JSON.stringify(normalized));
    return true;
  } catch {
    return false;
  }
}

/** Revokes object URLs created for resolved slides to prevent browser memory leaks. */
export function revokeResolvedSlideUrls(
  slides: readonly Pick<ResolvedHomepageSlide, "objectUrl">[],
): void {
  if (typeof URL === "undefined" || typeof URL.revokeObjectURL !== "function") return;
  for (const slide of slides) {
    if (slide.objectUrl.startsWith("blob:")) {
      try {
        URL.revokeObjectURL(slide.objectUrl);
      } catch {
        // Ignore already-revoked or invalid URLs.
      }
    }
  }
}

function createBlobObjectUrl(blob: Blob): string {
  if (typeof URL !== "undefined" && typeof URL.createObjectURL === "function") {
    return URL.createObjectURL(blob);
  }
  return "";
}

/** Broadcasts slider updates to both same-tab listeners and other open tabs in the same browser. */
export function notifyHomepageSliderUpdated(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(SLIDER_UPDATE_EVENT));
  if (typeof BroadcastChannel !== "undefined") {
    try {
      const channel = new BroadcastChannel(SLIDER_BROADCAST_CHANNEL);
      channel.postMessage({ type: "updated", at: Date.now() });
      channel.close();
    } catch {
      // BroadcastChannel may be unavailable in restricted browser contexts.
    }
  }
}

/** Subscribes to homepage slider configuration updates across same-tab and cross-tab sessions. */
export function subscribeToHomepageSliderUpdates(onUpdate: () => void): () => void {
  if (typeof window === "undefined") return () => {};

  const handleCustomEvent = () => onUpdate();
  const handleStorageEvent = (event: StorageEvent) => {
    if (event.key === SLIDER_METADATA_KEY || event.key === null) {
      onUpdate();
    }
  };

  window.addEventListener(SLIDER_UPDATE_EVENT, handleCustomEvent);
  window.addEventListener("storage", handleStorageEvent);

  let channel: BroadcastChannel | null = null;
  if (typeof BroadcastChannel !== "undefined") {
    try {
      channel = new BroadcastChannel(SLIDER_BROADCAST_CHANNEL);
      channel.onmessage = () => onUpdate();
    } catch {
      channel = null;
    }
  }

  return () => {
    window.removeEventListener(SLIDER_UPDATE_EVENT, handleCustomEvent);
    window.removeEventListener("storage", handleStorageEvent);
    if (channel) {
      try {
        channel.close();
      } catch {
        // Ignore close errors.
      }
    }
  };
}

export interface LoadedSliderSnapshot {
  slides: ResolvedHomepageSlide[];
  corrupted: boolean;
  missingImageCount: number;
}

/**
 * Loads saved slide metadata and resolves each slide's stored Blob from IndexedDB into an object URL.
 * Gracefully skips slides whose image blob is missing so the homepage never crashes.
 */
export async function loadResolvedSliderSlides(options?: {
  activeOnly?: boolean;
  metadataStorage?: SliderMetadataStorageLike | null;
  mediaStore?: SliderMediaStoreLike;
  createObjectUrl?: (blob: Blob) => string;
}): Promise<LoadedSliderSnapshot> {
  const metadataStorage =
    options?.metadataStorage === undefined ? getDefaultMetadataStorage() : options.metadataStorage;
  const mediaStore = options?.mediaStore ?? createIndexedDbMediaStore();
  const makeUrl = options?.createObjectUrl ?? createBlobObjectUrl;

  const { slides, corrupted } = loadSliderMetadata(metadataStorage);
  const candidates = options?.activeOnly
    ? [...slides].filter((s) => s.isActive).sort((a, b) => a.position - b.position)
    : [...slides].sort((a, b) => a.position - b.position);

  const resolved: ResolvedHomepageSlide[] = [];
  let missingImageCount = 0;

  for (const slide of candidates) {
    try {
      const blob = await mediaStore.getBlob(slide.imageId);
      if (!blob) {
        missingImageCount += 1;
        continue;
      }
      const objectUrl = makeUrl(blob);
      if (!objectUrl) {
        missingImageCount += 1;
        continue;
      }
      resolved.push({ ...slide, objectUrl });
    } catch {
      missingImageCount += 1;
    }
  }

  return { slides: resolved, corrupted, missingImageCount };
}

export interface SaveSliderConfigurationResult {
  ok: true;
  savedSlides: HomepageSlide[];
}

/**
 * Commits pending slider changes:
 * 1. Persists newly uploaded/replaced image Blobs into IndexedDB (`slider_images`).
 * 2. Persists normalized metadata (`position: 1..N`, `isActive`, etc.) into localStorage (`zippy_homepage_slider`).
 * 3. Deletes orphaned image Blobs from IndexedDB without touching blobs still used by remaining slides.
 * 4. Notifies live homepage listeners only after storage operations complete.
 */
export async function saveSliderConfiguration(
  draftSlides: readonly SliderDraftSlide[],
  options?: {
    metadataStorage?: SliderMetadataStorageLike | null;
    mediaStore?: SliderMediaStoreLike;
    now?: Date;
    notify?: boolean;
  },
): Promise<SaveSliderConfigurationResult> {
  const metadataStorage =
    options?.metadataStorage === undefined ? getDefaultMetadataStorage() : options.metadataStorage;
  const mediaStore = options?.mediaStore ?? createIndexedDbMediaStore();
  const nowIso = (options?.now ?? new Date()).toISOString();

  const { slides: previousSaved } = loadSliderMetadata(metadataStorage);
  const previousImageIds = new Set(previousSaved.map((slide) => slide.imageId));

  // 1. Write any pending uploaded/replaced blobs to IndexedDB first.
  for (const slide of draftSlides) {
    if (slide.pendingBlob) {
      await mediaStore.putImage({
        id: slide.imageId,
        blob: slide.pendingBlob,
        mimeType: slide.mimeType,
        fileName: slide.fileName,
        updatedAt: nowIso,
      });
    }
  }

  // 2. Build clean metadata records with sequential 1-based positions.
  const nextMetadata: HomepageSlide[] = normalizeSlidePositions(draftSlides).map((slide) => ({
    id: slide.id,
    imageId: slide.imageId,
    fileName: slide.fileName,
    mimeType: slide.mimeType,
    fileSize: slide.fileSize,
    width: slide.width,
    height: slide.height,
    isActive: slide.isActive,
    position: slide.position,
    createdAt: slide.createdAt,
    updatedAt: slide.hasPendingFile ? nowIso : slide.updatedAt,
  }));

  // 3. Persist metadata to localStorage; throw if persistence fails so unsaved state is preserved.
  const savedOk = saveSliderMetadata(nextMetadata, metadataStorage);
  if (!savedOk) {
    throw new Error("Could not save slider configuration to browser storage.");
  }

  // 4. Clean up orphaned image blobs that are no longer referenced by any saved slide.
  const nextImageIds = new Set(nextMetadata.map((slide) => slide.imageId));
  for (const oldImageId of previousImageIds) {
    if (!nextImageIds.has(oldImageId)) {
      try {
        await mediaStore.deleteImage(oldImageId);
      } catch {
        // Non-fatal cleanup error; metadata is already updated cleanly.
      }
    }
  }

  // 5. Notify mounted homepage slider components after persistence succeeds.
  if (options?.notify !== false) {
    notifyHomepageSliderUpdated();
  }

  return { ok: true, savedSlides: nextMetadata };
}
