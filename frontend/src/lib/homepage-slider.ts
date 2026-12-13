import type { HomepageSlide, SliderStats } from "@/types/homepage-slider";

export const MAX_SLIDER_IMAGE_BYTES = 8 * 1024 * 1024; // 8 MB

export const ACCEPTED_SLIDER_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;

export const ACCEPTED_SLIDER_EXTENSIONS = [".jpg", ".jpeg", ".png", ".webp"] as const;

export const RECOMMENDED_HERO_DIMENSIONS = {
  width: 1376,
  height: 768,
  idealWidth: 1600,
  idealHeight: 900,
  aspectRatioLabel: "16:9 widescreen landscape",
} as const;

export interface ImageFileValidationResult {
  ok: boolean;
  error?: string;
  normalizedMimeType?: string;
}

function getFileExtension(fileName: string): string {
  const index = fileName.lastIndexOf(".");
  return index >= 0 ? fileName.slice(index).toLowerCase() : "";
}

/** Validates uploaded slider image file type, non-empty payload, and 8 MB limit. */
export function validateSliderImageFile(
  file: Pick<File, "name" | "size" | "type">,
): ImageFileValidationResult {
  if (!file || !file.name) {
    return { ok: false, error: "Select an image file to upload." };
  }

  if (file.size <= 0) {
    return { ok: false, error: "The selected file is empty (0 bytes). Choose a valid image." };
  }

  if (file.size > MAX_SLIDER_IMAGE_BYTES) {
    const sizeMb = (file.size / (1024 * 1024)).toFixed(1);
    return {
      ok: false,
      error: `Image is too large (${sizeMb} MB). Maximum allowed size is 8 MB.`,
    };
  }

  const mime = file.type.toLowerCase().trim();
  const ext = getFileExtension(file.name);

  if (
    mime === "image/jpeg" ||
    mime === "image/jpg" ||
    (!mime && (ext === ".jpg" || ext === ".jpeg"))
  ) {
    return { ok: true, normalizedMimeType: "image/jpeg" };
  }
  if (mime === "image/png" || (!mime && ext === ".png")) {
    return { ok: true, normalizedMimeType: "image/png" };
  }
  if (mime === "image/webp" || (!mime && ext === ".webp")) {
    return { ok: true, normalizedMimeType: "image/webp" };
  }

  return {
    ok: false,
    error: "Unsupported file format. Please upload a JPG, JPEG, PNG, or WEBP image.",
  };
}

/** Generates a unique identifier for a slider configuration entry or stored image blob. */
export function generateSliderUid(prefix: "slide" | "img"): string {
  if (globalThis.crypto?.randomUUID) {
    return `${prefix}_${globalThis.crypto.randomUUID()}`;
  }
  const bytes = new Uint8Array(8);
  globalThis.crypto?.getRandomValues?.(bytes);
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  return `${prefix}_${Date.now().toString(36)}_${hex || "local"}`;
}

/** Normalizes slide `position` values sequentially starting from 1. */
export function normalizeSlidePositions<T extends Pick<HomepageSlide, "position">>(
  slides: readonly T[],
): T[] {
  return slides.map((slide, index) => ({
    ...slide,
    position: index + 1,
  }));
}

/** Moves a slide one step earlier (up) in the sequence and re-numbers positions. */
export function moveSlideUp<T extends HomepageSlide>(slides: readonly T[], slideId: string): T[] {
  const index = slides.findIndex((slide) => slide.id === slideId);
  if (index <= 0) return [...slides];
  return reorderSlides(slides, index, index - 1);
}

/** Moves a slide one step later (down) in the sequence and re-numbers positions. */
export function moveSlideDown<T extends HomepageSlide>(slides: readonly T[], slideId: string): T[] {
  const index = slides.findIndex((slide) => slide.id === slideId);
  if (index < 0 || index >= slides.length - 1) return [...slides];
  return reorderSlides(slides, index, index + 1);
}

/** Reorders a slide from `fromIndex` to `toIndex` and re-numbers positions sequentially. */
export function reorderSlides<T extends HomepageSlide>(
  slides: readonly T[],
  fromIndex: number,
  toIndex: number,
): T[] {
  if (
    fromIndex < 0 ||
    toIndex < 0 ||
    fromIndex >= slides.length ||
    toIndex >= slides.length ||
    fromIndex === toIndex
  ) {
    return [...slides];
  }
  const copy = [...slides];
  const [moved] = copy.splice(fromIndex, 1);
  if (!moved) return [...slides];
  copy.splice(toIndex, 0, moved);
  return normalizeSlidePositions(copy);
}

/** Toggles an individual slide's active status without altering its saved position. */
export function toggleSlideActive<T extends HomepageSlide>(
  slides: readonly T[],
  slideId: string,
  nowIso: string = new Date().toISOString(),
): T[] {
  return slides.map((slide) =>
    slide.id === slideId ? { ...slide, isActive: !slide.isActive, updatedAt: nowIso } : slide,
  );
}

/** Filters active slides and sorts them strictly by their saved `position`. */
export function getActiveOrderedSlides<T extends HomepageSlide>(slides: readonly T[]): T[] {
  return [...slides].filter((slide) => slide.isActive).sort((a, b) => a.position - b.position);
}

/** Computes Total, Active, and Inactive slide statistics dynamically. */
export function calculateSliderStats(
  slides: readonly Pick<HomepageSlide, "isActive">[],
): SliderStats {
  let active = 0;
  for (const slide of slides) {
    if (slide.isActive) active += 1;
  }
  return {
    total: slides.length,
    active,
    inactive: slides.length - active,
  };
}

/** Formats file sizes cleanly for admin cards and upload previews. */
export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 KB";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
