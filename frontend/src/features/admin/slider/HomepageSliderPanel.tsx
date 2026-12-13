"use client";

import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Eye,
  GripVertical,
  Images,
  Plus,
  Power,
  RefreshCw,
  Save,
  Trash2,
} from "lucide-react";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { useMounted } from "@/components/layout/useMounted";
import { Notice } from "@/components/ui/Notice";
import { buttonClass } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import {
  calculateSliderStats,
  formatFileSize,
  generateSliderUid,
  moveSlideDown,
  moveSlideUp,
  normalizeSlidePositions,
  reorderSlides,
  toggleSlideActive,
} from "@/lib/homepage-slider";
import {
  fetchAdminSliderSlides,
  saveAdminSliderChanges,
} from "@/services/slider/api";
import {
  loadResolvedSliderSlides,
  notifyHomepageSliderUpdated,
  saveSliderConfiguration,
} from "@/services/slider/storage";
import type { ResolvedHomepageSlide, SliderDraftSlide } from "@/types/homepage-slider";
import { DeleteSlideDialog } from "./DeleteSlideDialog";
import { SliderPreviewModal } from "./SliderPreviewModal";
import { SliderUploadModal, type StagedUploadFile } from "./SliderUploadModal";

function revokeUrlIfBlob(url: string) {
  if (typeof URL !== "undefined" && url.startsWith("blob:")) {
    try {
      URL.revokeObjectURL(url);
    } catch {
      // Ignore already revoked URLs.
    }
  }
}

export function HomepageSliderPanel({
  onDirtyChange,
}: {
  onDirtyChange?: (dirty: boolean) => void;
}) {
  const mounted = useMounted();
  const [slides, setSlides] = useState<SliderDraftSlide[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [corruptedMetadata, setCorruptedMetadata] = useState(false);
  const [missingImages, setMissingImages] = useState(0);

  const [uploadState, setUploadState] = useState<
    { open: false } | { open: true; mode: "add" | "replace"; targetSlide: SliderDraftSlide | null }
  >({ open: false });
  const [deletingSlide, setDeletingSlide] = useState<SliderDraftSlide | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dragOverId, setDragOverId] = useState<string | null>(null);

  const [feedback, setFeedback] = useState<{
    tone: "success" | "error";
    message: string;
  } | null>(null);

  const trackedUrlsRef = useRef<Set<string>>(new Set());

  const trackUrls = useCallback((items: readonly SliderDraftSlide[]) => {
    for (const item of items) {
      if (item.previewUrl.startsWith("blob:")) {
        trackedUrlsRef.current.add(item.previewUrl);
      }
    }
  }, []);

  const applyResolvedSlides = useCallback(
    (
      resolved: readonly ResolvedHomepageSlide[],
      options?: { corrupted?: boolean; missingImageCount?: number },
    ) => {
      const loaded: SliderDraftSlide[] = resolved.map((item) => ({
        id: item.id,
        imageId: item.imageId,
        fileName: item.fileName,
        mimeType: item.mimeType,
        fileSize: item.fileSize,
        width: item.width,
        height: item.height,
        isActive: item.isActive,
        position: item.position,
        createdAt: item.createdAt,
        updatedAt: item.updatedAt,
        previewUrl: item.objectUrl,
      }));
      for (const oldUrl of trackedUrlsRef.current) {
        revokeUrlIfBlob(oldUrl);
      }
      trackedUrlsRef.current.clear();
      trackUrls(loaded);
      setSlides(loaded);
      setCorruptedMetadata(options?.corrupted ?? false);
      setMissingImages(options?.missingImageCount ?? 0);
      setHasUnsavedChanges(false);
      setLoading(false);
    },
    [trackUrls],
  );

  const loadFromBackendOrFallback = useCallback(async () => {
    const remote = await fetchAdminSliderSlides();
    if (remote.ok) {
      applyResolvedSlides(remote.slides);
      return;
    }
    if (remote.unavailable) {
      const snapshot = await loadResolvedSliderSlides({ activeOnly: false });
      applyResolvedSlides(snapshot.slides, {
        corrupted: snapshot.corrupted,
        missingImageCount: snapshot.missingImageCount,
      });
      return;
    }
    setFeedback({
      tone: "error",
      message: remote.error ?? "Could not load homepage slider images from backend.",
    });
    setLoading(false);
  }, [applyResolvedSlides]);

  const handleDiscardChanges = useCallback(async () => {
    setLoading(true);
    try {
      await loadFromBackendOrFallback();
    } finally {
      setLoading(false);
    }
  }, [loadFromBackendOrFallback]);

  useEffect(() => {
    if (!mounted) return;
    let cancelled = false;
    void (async () => {
      const remote = await fetchAdminSliderSlides();
      if (cancelled) return;
      if (remote.ok) {
        applyResolvedSlides(remote.slides);
        return;
      }
      if (remote.unavailable) {
        const snapshot = await loadResolvedSliderSlides({ activeOnly: false });
        if (cancelled) {
          for (const item of snapshot.slides) {
            revokeUrlIfBlob(item.objectUrl);
          }
          return;
        }
        applyResolvedSlides(snapshot.slides, {
          corrupted: snapshot.corrupted,
          missingImageCount: snapshot.missingImageCount,
        });
        return;
      }
      setFeedback({
        tone: "error",
        message: remote.error ?? "Could not load homepage slider images from backend.",
      });
      setLoading(false);
    })().catch(() => {
      if (!cancelled) setLoading(false);
    });

    const urlsSet = trackedUrlsRef.current;
    return () => {
      cancelled = true;
      for (const url of urlsSet) {
        revokeUrlIfBlob(url);
      }
      urlsSet.clear();
    };
  }, [mounted, applyResolvedSlides]);

  useEffect(() => {
    onDirtyChange?.(hasUnsavedChanges);
  }, [hasUnsavedChanges, onDirtyChange]);

  useEffect(() => {
    if (!hasUnsavedChanges) return;
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [hasUnsavedChanges]);

  useEffect(() => {
    if (!feedback) return;
    const timer = window.setTimeout(() => setFeedback(null), 6000);
    return () => window.clearTimeout(timer);
  }, [feedback]);

  function handleUploadConfirm(files: StagedUploadFile[]) {
    const nowIso = new Date().toISOString();

    if (uploadState.open && uploadState.mode === "replace" && uploadState.targetSlide) {
      const target = uploadState.targetSlide;
      const replacement = files[0];
      if (!replacement) return;

      trackedUrlsRef.current.add(replacement.previewUrl);
      setSlides((current) =>
        current.map((slide) => {
          if (slide.id !== target.id) return slide;
          if (slide.previewUrl !== replacement.previewUrl) {
            revokeUrlIfBlob(slide.previewUrl);
            trackedUrlsRef.current.delete(slide.previewUrl);
          }
          return {
            ...slide,
            imageId: generateSliderUid("img"),
            fileName: replacement.file.name,
            mimeType: replacement.mimeType,
            fileSize: replacement.file.size,
            width: replacement.width,
            height: replacement.height,
            previewUrl: replacement.previewUrl,
            pendingBlob: replacement.file,
            hasPendingFile: true,
            updatedAt: nowIso,
          };
        }),
      );
      setHasUnsavedChanges(true);
      setUploadState({ open: false });
      setFeedback({
        tone: "success",
        message: `Replaced image at Position ${target.position}. Click "Save Changes" to publish to the homepage.`,
      });
      return;
    }

    // Add one or more new slides at the end of the current sequence.
    setSlides((current) => {
      const additions: SliderDraftSlide[] = files.map((item, idx) => {
        trackedUrlsRef.current.add(item.previewUrl);
        return {
          id: generateSliderUid("slide"),
          imageId: generateSliderUid("img"),
          fileName: item.file.name,
          mimeType: item.mimeType,
          fileSize: item.file.size,
          width: item.width,
          height: item.height,
          isActive: true,
          position: current.length + idx + 1,
          createdAt: nowIso,
          updatedAt: nowIso,
          previewUrl: item.previewUrl,
          pendingBlob: item.file,
          hasPendingFile: true,
        };
      });
      return normalizeSlidePositions([...current, ...additions]);
    });

    setHasUnsavedChanges(true);
    setUploadState({ open: false });
    setFeedback({
      tone: "success",
      message:
        files.length === 1
          ? `Added "${files[0]!.file.name}" to the slider. Click "Save Changes" to update the homepage.`
          : `Added ${files.length} images to the slider. Click "Save Changes" to update the homepage.`,
    });
  }

  function handleMove(slideId: string, direction: "up" | "down") {
    setSlides((current) =>
      direction === "up" ? moveSlideUp(current, slideId) : moveSlideDown(current, slideId),
    );
    setHasUnsavedChanges(true);
  }

  function handleDropReorder(targetId: string) {
    if (!draggingId || draggingId === targetId) {
      setDraggingId(null);
      setDragOverId(null);
      return;
    }
    setSlides((current) => {
      const fromIndex = current.findIndex((s) => s.id === draggingId);
      const toIndex = current.findIndex((s) => s.id === targetId);
      if (fromIndex < 0 || toIndex < 0) return current;
      return reorderSlides(current, fromIndex, toIndex);
    });
    setHasUnsavedChanges(true);
    setDraggingId(null);
    setDragOverId(null);
  }

  function handleToggleActive(slideId: string) {
    setSlides((current) => toggleSlideActive(current, slideId));
    setHasUnsavedChanges(true);
  }

  function handleConfirmDelete(target: SliderDraftSlide) {
    setSlides((current) => {
      const remaining = current.filter((item) => item.id !== target.id);
      return normalizeSlidePositions(remaining);
    });
    revokeUrlIfBlob(target.previewUrl);
    trackedUrlsRef.current.delete(target.previewUrl);
    setDeletingSlide(null);
    setHasUnsavedChanges(true);
    setFeedback({
      tone: "success",
      message: `Removed "${target.fileName}" from draft. Click "Save Changes" to apply to the homepage.`,
    });
  }

  async function handleSaveChanges() {
    setFeedback(null);
    setSaving(true);
    try {
      const remoteResult = await saveAdminSliderChanges(slides);
      if (remoteResult.ok) {
        applyResolvedSlides(remoteResult.slides);
        notifyHomepageSliderUpdated();
        setFeedback({
          tone: "success",
          message: remoteResult.slides.some((s) => s.isActive)
            ? "Homepage hero slider saved globally for all visitors."
            : "Slider changes saved globally. Because no custom images are active, the homepage displays the default Zippy showcase.",
        });
        return;
      }

      if (!remoteResult.unavailable) {
        setFeedback({
          tone: "error",
          message:
            remoteResult.error ??
            "Failed to save homepage slider changes. Your draft changes are preserved so you can retry.",
        });
        return;
      }

      const result = await saveSliderConfiguration(slides);
      const metadataMap = new Map(result.savedSlides.map((s) => [s.id, s]));
      setSlides((current) =>
        normalizeSlidePositions(
          current.map((slide) => {
            const committed = metadataMap.get(slide.id);
            return {
              ...slide,
              position: committed?.position ?? slide.position,
              updatedAt: committed?.updatedAt ?? slide.updatedAt,
              pendingBlob: undefined,
              hasPendingFile: false,
            };
          }),
        ),
      );
      setHasUnsavedChanges(false);
      setCorruptedMetadata(false);
      setMissingImages(0);
      setFeedback({
        tone: "success",
        message: result.savedSlides.some((s) => s.isActive)
          ? "Homepage hero slider saved and updated."
          : "Slider changes saved. Because no custom images are active, the homepage displays the default Zippy showcase.",
      });
    } catch (error) {
      setFeedback({
        tone: "error",
        message:
          error instanceof Error
            ? error.message
            : "Failed to save homepage slider changes. Your draft changes are preserved so you can retry.",
      });
    } finally {
      setSaving(false);
    }
  }

  if (!mounted || loading) {
    return (
      <section aria-label="Homepage Hero Slider Management" className="space-y-6">
        <div className="h-28 animate-pulse rounded-card border border-line bg-raised" />
        <div className="grid gap-4 sm:grid-cols-3">
          {[0, 1, 2].map((idx) => (
            <div
              key={idx}
              className="h-24 animate-pulse rounded-card border border-line bg-raised"
            />
          ))}
        </div>
      </section>
    );
  }

  const stats = calculateSliderStats(slides);

  return (
    <section aria-labelledby="slider-management-heading" className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 rounded-card border border-line bg-raised p-5 shadow-raised sm:p-6">
        <div className="max-w-xl">
          <p className="eyebrow">Homepage Hero</p>
          <h2 id="slider-management-heading" className="mt-1 text-2xl font-bold text-ink">
            Homepage Hero Slider Management
          </h2>
          <p className="mt-1 text-sm text-ink-2">
            Upload, manage, and rearrange the images displayed on your Zippy homepage.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setUploadState({ open: true, mode: "add", targetSlide: null })}
            className={buttonClass("secondary", "md")}
          >
            <Plus aria-hidden className="size-4" />
            ADD NEW SLIDER IMAGE
          </button>

          <button
            type="button"
            onClick={() => setPreviewOpen(true)}
            className={buttonClass("secondary", "md")}
          >
            <Eye aria-hidden className="size-4" />
            Preview Homepage Slider
          </button>

          <button
            type="button"
            onClick={() => void handleSaveChanges()}
            disabled={!hasUnsavedChanges || saving}
            className={buttonClass("primary", "md")}
          >
            <Save aria-hidden className="size-4" />
            {saving ? "Saving…" : "Save Changes"}
          </button>
        </div>
      </div>

      {/* Warnings / Unsaved Indicator / Feedback */}
      {corruptedMetadata ? (
        <Notice tone="warning" title="Saved slider metadata was reset">
          Stored slider metadata in browser storage had an invalid format and was safely ignored.
        </Notice>
      ) : null}

      {missingImages > 0 ? (
        <Notice tone="warning" title="Some slide images could not be loaded">
          {missingImages} slide image{missingImages === 1 ? "" : "s"} could not be found in browser
          IndexedDB storage and were skipped safely.
        </Notice>
      ) : null}

      {hasUnsavedChanges ? (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-3 rounded-control border border-warning/40 bg-warning-surface px-4 py-3 text-sm text-ink"
        >
          <span className="font-medium">
            You have unsaved slider changes. Click <strong>Save Changes</strong> to publish them to
            the homepage.
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void handleDiscardChanges()}
              disabled={saving}
              className="text-xs font-semibold text-ink-2 underline underline-offset-4 hover:text-ink"
            >
              Discard changes
            </button>
            <button
              type="button"
              onClick={() => void handleSaveChanges()}
              disabled={saving}
              className={buttonClass("primary", "sm")}
            >
              <Save aria-hidden className="size-3.5" />
              {saving ? "Saving…" : "Save Changes"}
            </button>
          </div>
        </div>
      ) : null}

      {feedback ? (
        <div
          role={feedback.tone === "error" ? "alert" : "status"}
          className={cn(
            "flex items-center justify-between gap-3 rounded-control border px-4 py-3 text-sm font-medium",
            feedback.tone === "success"
              ? "border-success/40 bg-success-surface text-success"
              : "border-danger/50 bg-danger-surface text-danger",
          )}
        >
          <span className="flex items-center gap-2">
            {feedback.tone === "success" ? (
              <CheckCircle2 aria-hidden className="size-4 shrink-0" />
            ) : null}
            {feedback.message}
          </span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="text-xs underline underline-offset-2 opacity-80 hover:opacity-100"
          >
            Dismiss
          </button>
        </div>
      ) : null}

      {/* Statistics Cards */}
      <div className="grid gap-4 sm:grid-cols-3" aria-label="Homepage slider statistics">
        <article className="rounded-card border border-line bg-raised p-5 shadow-raised">
          <p className="text-sm font-medium text-ink-2">Total Images</p>
          <p className="mt-2 font-display text-3xl font-bold tabular-nums text-ink">
            {stats.total}
          </p>
          <p className="mt-1 text-xs text-ink-3">Configured globally on backend</p>
        </article>

        <article className="rounded-card border border-line bg-raised p-5 shadow-raised">
          <p className="text-sm font-medium text-ink-2">Active Images</p>
          <p className="mt-2 font-display text-3xl font-bold tabular-nums text-success">
            {stats.active}
          </p>
          <p className="mt-1 text-xs text-ink-3">
            {stats.active > 0
              ? "Displayed on homepage in order"
              : "Default fallback currently active"}
          </p>
        </article>

        <article className="rounded-card border border-line bg-raised p-5 shadow-raised">
          <p className="text-sm font-medium text-ink-2">Inactive Images</p>
          <p className="mt-2 font-display text-3xl font-bold tabular-nums text-ink-2">
            {stats.inactive}
          </p>
          <p className="mt-1 text-xs text-ink-3">Hidden from homepage, preserved in storage</p>
        </article>
      </div>

      {/* Existing Slider Images */}
      <div className="rounded-card border border-line bg-raised p-5 shadow-raised sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
          <div>
            <h3 className="text-lg font-bold text-ink">Slider Sequence &amp; Images</h3>
            <p className="mt-0.5 text-xs text-ink-3">
              Drag cards or use Move Up / Move Down to set the exact order shown on the homepage.
            </p>
          </div>
          {slides.length > 0 && stats.active === 0 ? (
            <span className="rounded-full border border-warning/40 bg-warning-surface px-3 py-1 text-xs font-semibold text-warning">
              All images inactive — homepage uses default fallback
            </span>
          ) : null}
        </div>

        {slides.length === 0 ? (
          <div className="mt-6 rounded-card border border-dashed border-line-strong bg-canvas/50 px-6 py-12 text-center">
            <span className="mx-auto inline-flex size-12 items-center justify-center rounded-full bg-muted text-accent-ink">
              <Images aria-hidden className="size-6" />
            </span>
            <h4 className="mt-4 text-lg font-bold text-ink">No custom slider images uploaded</h4>
            <p className="mx-auto mt-1.5 max-w-lg text-sm text-ink-2">
              The homepage hero currently displays the default Zippy Pune vehicle showcase. Upload
              JPG, JPEG, PNG, or WEBP banner images to customize the homepage slider directly.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => setUploadState({ open: true, mode: "add", targetSlide: null })}
                className={buttonClass("primary", "md")}
              >
                <Plus aria-hidden className="size-4" />
                ADD NEW SLIDER IMAGE
              </button>
              <button
                type="button"
                onClick={() => setPreviewOpen(true)}
                className={buttonClass("secondary", "md")}
              >
                <Eye aria-hidden className="size-4" />
                Preview Default Slider
              </button>
            </div>
          </div>
        ) : (
          <ul className="mt-5 space-y-4">
            {slides.map((slide, index) => {
              const isFirst = index === 0;
              const isLast = index === slides.length - 1;
              return (
                <li
                  key={slide.id}
                  draggable
                  onDragStart={() => setDraggingId(slide.id)}
                  onDragOver={(event) => {
                    event.preventDefault();
                    if (dragOverId !== slide.id) {
                      setDragOverId(slide.id);
                    }
                  }}
                  onDragLeave={() => {
                    if (dragOverId === slide.id) setDragOverId(null);
                  }}
                  onDrop={(event) => {
                    event.preventDefault();
                    handleDropReorder(slide.id);
                  }}
                  onDragEnd={() => {
                    setDraggingId(null);
                    setDragOverId(null);
                  }}
                  className={cn(
                    "grid gap-4 rounded-card border bg-canvas/70 p-4 transition-colors sm:grid-cols-[auto_13rem_minmax(0,1fr)] sm:items-center",
                    dragOverId === slide.id && draggingId !== slide.id
                      ? "border-accent ring-2 ring-accent/30"
                      : "border-line",
                    draggingId === slide.id ? "opacity-60" : "opacity-100",
                  )}
                >
                  {/* Drag Handle + Position Number */}
                  <div className="flex items-center justify-between gap-2 sm:flex-col sm:justify-center">
                    <span
                      title="Drag to reorder"
                      aria-hidden
                      className="inline-flex size-9 cursor-grab items-center justify-center rounded-control border border-line bg-raised text-ink-3 active:cursor-grabbing"
                    >
                      <GripVertical className="size-4" />
                    </span>
                    <span className="rounded-control border border-line bg-raised px-2.5 py-1 text-xs font-bold tabular-nums text-ink">
                      Position {slide.position}
                    </span>
                  </div>

                  {/* 16:9 Image Preview */}
                  <div className="relative aspect-[16/9] w-full overflow-hidden rounded-control border border-line bg-[#0d0e12]">
                    <Image
                      src={slide.previewUrl}
                      unoptimized
                      fill
                      sizes="(max-width: 640px) 100vw, 220px"
                      alt={`Slider position ${slide.position}: ${slide.fileName}`}
                      className={cn(
                        "size-full object-cover object-center transition-opacity",
                        slide.isActive ? "opacity-100" : "opacity-45 grayscale",
                      )}
                    />
                  </div>

                  {/* Slide Info + Actions */}
                  <div className="min-w-0 space-y-3">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-ink">
                          Position {slide.position} — {slide.fileName}
                        </p>
                        <p className="mt-0.5 text-xs tabular-nums text-ink-3">
                          {slide.width && slide.height
                            ? `${slide.width}×${slide.height} px · `
                            : ""}
                          {formatFileSize(slide.fileSize)} · {slide.mimeType}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        {slide.hasPendingFile ? (
                          <span className="rounded-full border border-warning/40 bg-warning-surface px-2.5 py-0.5 text-[11px] font-semibold text-warning">
                            Pending save
                          </span>
                        ) : null}
                        <span
                          className={cn(
                            "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold",
                            slide.isActive
                              ? "border-success/40 bg-success-surface text-success"
                              : "border-line-strong bg-muted text-ink-2",
                          )}
                        >
                          <span
                            aria-hidden
                            className={cn(
                              "size-1.5 rounded-full",
                              slide.isActive ? "bg-success" : "bg-ink-3",
                            )}
                          />
                          {slide.isActive ? "Active" : "Inactive"}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleMove(slide.id, "up")}
                        disabled={isFirst}
                        aria-label={`Move ${slide.fileName} up`}
                        className={buttonClass("secondary", "sm")}
                      >
                        <ArrowUp aria-hidden className="size-3.5" />
                        Move Up
                      </button>

                      <button
                        type="button"
                        onClick={() => handleMove(slide.id, "down")}
                        disabled={isLast}
                        aria-label={`Move ${slide.fileName} down`}
                        className={buttonClass("secondary", "sm")}
                      >
                        <ArrowDown aria-hidden className="size-3.5" />
                        Move Down
                      </button>

                      <button
                        type="button"
                        onClick={() => handleToggleActive(slide.id)}
                        className={cn(
                          "inline-flex min-h-10 items-center justify-center gap-1.5 rounded-control border px-3 text-sm font-semibold cursor-pointer",
                          slide.isActive
                            ? "border-line-strong bg-raised text-ink hover:bg-muted"
                            : "border-success/40 bg-success-surface text-success hover:opacity-90",
                        )}
                      >
                        <Power aria-hidden className="size-3.5" />
                        {slide.isActive ? "Deactivate" : "Activate"}
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          setUploadState({ open: true, mode: "replace", targetSlide: slide })
                        }
                        className={buttonClass("secondary", "sm")}
                      >
                        <RefreshCw aria-hidden className="size-3.5" />
                        Replace
                      </button>

                      <button
                        type="button"
                        onClick={() => setDeletingSlide(slide)}
                        aria-label={`Delete ${slide.fileName}`}
                        className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-control border border-danger/40 bg-danger-surface px-3 text-sm font-semibold text-danger hover:opacity-90 cursor-pointer"
                      >
                        <Trash2 aria-hidden className="size-3.5" />
                        Delete
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}

        <p className="mt-5 border-t border-line pt-3 text-xs text-ink-3">
          Slider images are uploaded to Supabase Storage and slide sequence metadata is saved in the
          backend PostgreSQL database. Changes apply globally across all accounts, browsers, and
          logged-out visitors.
        </p>
      </div>

      {/* Upload / Replace Image Modal */}
      {uploadState.open ? (
        <SliderUploadModal
          mode={uploadState.mode}
          replacingSlide={uploadState.targetSlide}
          onCancel={() => setUploadState({ open: false })}
          onConfirm={handleUploadConfirm}
        />
      ) : null}

      {/* Live Preview Modal */}
      {previewOpen ? (
        <SliderPreviewModal
          draftSlides={slides}
          hasUnsavedChanges={hasUnsavedChanges}
          onClose={() => setPreviewOpen(false)}
        />
      ) : null}

      {/* Delete Confirmation Dialog */}
      {deletingSlide ? (
        <DeleteSlideDialog
          slide={deletingSlide}
          onCancel={() => setDeletingSlide(null)}
          onConfirm={handleConfirmDelete}
        />
      ) : null}
    </section>
  );
}
