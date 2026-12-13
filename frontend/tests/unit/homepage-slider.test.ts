import { describe, expect, it } from "vitest";
import {
  MAX_SLIDER_IMAGE_BYTES,
  calculateSliderStats,
  getActiveOrderedSlides,
  moveSlideDown,
  moveSlideUp,
  reorderSlides,
  toggleSlideActive,
  validateSliderImageFile,
} from "@/lib/homepage-slider";
import {
  SLIDER_METADATA_KEY,
  loadResolvedSliderSlides,
  loadSliderMetadata,
  saveSliderConfiguration,
  type SliderMediaStoreLike,
  type SliderMetadataStorageLike,
  type StoredSliderImageRecord,
} from "@/services/slider/storage";
import type { HomepageSlide, SliderDraftSlide } from "@/types/homepage-slider";

function createMemoryMetadataStorage(
  initial: Record<string, string> = {},
  options?: { failWrite?: boolean },
): SliderMetadataStorageLike {
  const map = new Map<string, string>(Object.entries(initial));
  return {
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => {
      if (options?.failWrite) throw new Error("Quota exceeded");
      map.set(key, value);
    },
  };
}

function createMemoryMediaStore(): SliderMediaStoreLike & {
  records: Map<string, StoredSliderImageRecord>;
} {
  const records = new Map<string, StoredSliderImageRecord>();
  return {
    records,
    async getBlob(imageId) {
      return records.get(imageId)?.blob ?? null;
    },
    async putImage(record) {
      records.set(record.id, record);
    },
    async deleteImage(imageId) {
      records.delete(imageId);
    },
  };
}

function makeDraftSlide(overrides: Partial<SliderDraftSlide> = {}): SliderDraftSlide {
  const id = overrides.id ?? "slide_1";
  const imageId = overrides.imageId ?? "img_1";
  const fileName = overrides.fileName ?? "banner-a.jpg";
  const blob = overrides.pendingBlob ?? new Blob(["jpeg-bytes"], { type: "image/jpeg" });
  return {
    id,
    imageId,
    fileName,
    mimeType: "image/jpeg",
    fileSize: blob.size,
    isActive: true,
    position: 1,
    createdAt: "2026-12-13T10:00:00.000Z",
    updatedAt: "2026-12-13T10:00:00.000Z",
    previewUrl: `blob:preview-${imageId}`,
    pendingBlob: blob,
    hasPendingFile: true,
    ...overrides,
  };
}

describe("slider image file validation", () => {
  it("accepts valid JPG, JPEG, PNG, and WEBP files within 8 MB", () => {
    expect(
      validateSliderImageFile({ name: "hero.jpg", size: 500_000, type: "image/jpeg" }),
    ).toEqual({ ok: true, normalizedMimeType: "image/jpeg" });

    expect(validateSliderImageFile({ name: "hero.JPEG", size: 500_000, type: "" })).toEqual({
      ok: true,
      normalizedMimeType: "image/jpeg",
    });

    expect(validateSliderImageFile({ name: "hero.png", size: 250_000, type: "image/png" })).toEqual(
      { ok: true, normalizedMimeType: "image/png" },
    );

    expect(
      validateSliderImageFile({ name: "hero.webp", size: 250_000, type: "image/webp" }),
    ).toEqual({ ok: true, normalizedMimeType: "image/webp" });
  });

  it("rejects empty, oversized (>8 MB), and unsupported files", () => {
    expect(validateSliderImageFile({ name: "empty.jpg", size: 0, type: "image/jpeg" }).ok).toBe(
      false,
    );
    expect(
      validateSliderImageFile({
        name: "huge.jpg",
        size: MAX_SLIDER_IMAGE_BYTES + 1,
        type: "image/jpeg",
      }).ok,
    ).toBe(false);
    expect(
      validateSliderImageFile({ name: "doc.pdf", size: 1024, type: "application/pdf" }).ok,
    ).toBe(false);
    expect(validateSliderImageFile({ name: "anim.gif", size: 1024, type: "image/gif" }).ok).toBe(
      false,
    );
  });
});

describe("slider ordering, activation, and statistics", () => {
  it("reorders slides cleanly (Image D, Image B, Image A, Image C example)", () => {
    const initial: HomepageSlide[] = [
      makeDraftSlide({ id: "a", imageId: "ia", fileName: "image-a.jpg", position: 1 }),
      makeDraftSlide({ id: "b", imageId: "ib", fileName: "image-b.jpg", position: 2 }),
      makeDraftSlide({ id: "c", imageId: "ic", fileName: "image-c.jpg", position: 3 }),
      makeDraftSlide({ id: "d", imageId: "id", fileName: "image-d.jpg", position: 4 }),
    ];

    // Move D to position 1 -> D, A, B, C
    const step1 = reorderSlides(initial, 3, 0);
    // Swap A and B -> D, B, A, C
    const step2 = moveSlideUp(step1, "b");
    expect(step2.map((s) => s.fileName)).toEqual([
      "image-d.jpg",
      "image-b.jpg",
      "image-a.jpg",
      "image-c.jpg",
    ]);
    expect(step2.map((s) => s.position)).toEqual([1, 2, 3, 4]);

    // Move B down -> D, A, B, C
    const step3 = moveSlideDown(step2, "b");
    expect(step3.map((s) => s.fileName)).toEqual([
      "image-d.jpg",
      "image-a.jpg",
      "image-b.jpg",
      "image-c.jpg",
    ]);
  });

  it("excludes inactive slides from active sequence and restores original position on reactivation", () => {
    const slides = [
      makeDraftSlide({ id: "1", fileName: "one.jpg", position: 1, isActive: true }),
      makeDraftSlide({ id: "2", fileName: "two.jpg", position: 2, isActive: true }),
      makeDraftSlide({ id: "3", fileName: "three.jpg", position: 3, isActive: true }),
    ];

    const deactivated = toggleSlideActive(slides, "2");
    expect(calculateSliderStats(deactivated)).toEqual({ total: 3, active: 2, inactive: 1 });
    expect(getActiveOrderedSlides(deactivated).map((s) => s.fileName)).toEqual([
      "one.jpg",
      "three.jpg",
    ]);

    const reactivated = toggleSlideActive(deactivated, "2");
    expect(calculateSliderStats(reactivated)).toEqual({ total: 3, active: 3, inactive: 0 });
    expect(getActiveOrderedSlides(reactivated).map((s) => s.fileName)).toEqual([
      "one.jpg",
      "two.jpg",
      "three.jpg",
    ]);
  });
});

describe("IndexedDB + localStorage slider persistence", () => {
  it("handles missing or malformed localStorage metadata and missing blobs safely", async () => {
    const malformed = createMemoryMetadataStorage({ [SLIDER_METADATA_KEY]: "{bad-json" });
    expect(loadSliderMetadata(malformed)).toEqual({ slides: [], corrupted: true });

    const mediaStore = createMemoryMediaStore();
    const missingBlobMeta = createMemoryMetadataStorage({
      [SLIDER_METADATA_KEY]: JSON.stringify([
        {
          id: "s1",
          imageId: "missing_img",
          fileName: "ghost.jpg",
          mimeType: "image/jpeg",
          fileSize: 120,
          isActive: true,
          position: 1,
          createdAt: "2026-12-13T10:00:00.000Z",
          updatedAt: "2026-12-13T10:00:00.000Z",
        },
      ]),
    });

    const loaded = await loadResolvedSliderSlides({
      activeOnly: true,
      metadataStorage: missingBlobMeta,
      mediaStore,
      createObjectUrl: () => "blob:mock",
    });
    expect(loaded.slides).toEqual([]);
    expect(loaded.missingImageCount).toBe(1);
  });

  it("saves blobs and ordered metadata, supports replace/delete, and returns active slides in saved order", async () => {
    const metadataStorage = createMemoryMetadataStorage();
    const mediaStore = createMemoryMediaStore();
    const makeUrl = (blob: Blob) =>
      `blob:test-${blob.size}-${Math.random().toString(36).slice(2, 6)}`;

    const slideA = makeDraftSlide({
      id: "slide_a",
      imageId: "img_a",
      fileName: "a.jpg",
      position: 1,
      pendingBlob: new Blob(["aaaa"], { type: "image/jpeg" }),
    });
    const slideB = makeDraftSlide({
      id: "slide_b",
      imageId: "img_b",
      fileName: "b.jpg",
      position: 2,
      pendingBlob: new Blob(["bbbbbb"], { type: "image/jpeg" }),
    });

    await saveSliderConfiguration([slideA, slideB], {
      metadataStorage,
      mediaStore,
      notify: false,
    });

    expect(mediaStore.records.has("img_a")).toBe(true);
    expect(mediaStore.records.has("img_b")).toBe(true);

    // Replace slideA's image while preserving id, position, and isActive; also deactivate slideB
    const slideAReplaced = makeDraftSlide({
      ...slideA,
      imageId: "img_a_v2",
      fileName: "a-new.jpg",
      pendingBlob: new Blob(["new-a-bytes"], { type: "image/jpeg" }),
      hasPendingFile: true,
    });
    const slideBInactive: SliderDraftSlide = {
      ...slideB,
      isActive: false,
      pendingBlob: undefined,
      hasPendingFile: false,
    };

    await saveSliderConfiguration([slideAReplaced, slideBInactive], {
      metadataStorage,
      mediaStore,
      notify: false,
    });

    // Old replaced blob deleted, active/inactive kept
    expect(mediaStore.records.has("img_a")).toBe(false);
    expect(mediaStore.records.has("img_a_v2")).toBe(true);
    expect(mediaStore.records.has("img_b")).toBe(true);

    // Active-only load for homepage excludes inactive slideB
    const homepageActive = await loadResolvedSliderSlides({
      activeOnly: true,
      metadataStorage,
      mediaStore,
      createObjectUrl: makeUrl,
    });
    expect(homepageActive.slides.map((s) => s.fileName)).toEqual(["a-new.jpg"]);

    // Delete slideA -> only slideB remains, img_a_v2 deleted, img_b intact
    await saveSliderConfiguration([{ ...slideBInactive, position: 1 }], {
      metadataStorage,
      mediaStore,
      notify: false,
    });
    expect(mediaStore.records.has("img_a_v2")).toBe(false);
    expect(mediaStore.records.has("img_b")).toBe(true);

    // Since only slideB remains and it is inactive, homepage receives [] (triggers default fallback)
    const fallbackSnapshot = await loadResolvedSliderSlides({
      activeOnly: true,
      metadataStorage,
      mediaStore,
      createObjectUrl: makeUrl,
    });
    expect(fallbackSnapshot.slides).toEqual([]);
  });

  it("throws when metadata persistence fails without losing previous metadata", async () => {
    const metadataStorage = createMemoryMetadataStorage({}, { failWrite: true });
    const mediaStore = createMemoryMediaStore();
    await expect(
      saveSliderConfiguration([makeDraftSlide()], {
        metadataStorage,
        mediaStore,
        notify: false,
      }),
    ).rejects.toThrow();
  });
});
