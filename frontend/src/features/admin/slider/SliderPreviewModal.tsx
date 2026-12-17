"use client";

import { Eye, X } from "lucide-react";
import { useEffect, useId, useMemo, useState } from "react";
import { HeroNew } from "@/components/sections/HeroNew";
import { buttonClass } from "@/components/ui/button";
import { getActiveOrderedSlides } from "@/lib/homepage-slider";
import { getPublicCars } from "@/lib/catalog";
import type { ResolvedHomepageSlide, SliderDraftSlide } from "@/types/homepage-slider";

export function SliderPreviewModal({
  draftSlides,
  hasUnsavedChanges,
  onClose,
}: {
  draftSlides: readonly SliderDraftSlide[];
  hasUnsavedChanges: boolean;
  onClose: () => void;
}) {
  const titleId = useId();
  const [cars, setCars] = useState<readonly import("@/types/car").Car[]>([]);

  useEffect(() => {
    // Fetch cars data for dynamic pricing in slider preview
    getPublicCars().then(setCars).catch(console.error);
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const activePreviewSlides: ResolvedHomepageSlide[] = useMemo(() => {
    return getActiveOrderedSlides(draftSlides).map((slide) => ({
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
      updatedAt: slide.updatedAt,
      objectUrl: slide.previewUrl,
    }));
  }, [draftSlides]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-2 sm:p-6"
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="max-h-[94dvh] w-full max-w-6xl overflow-y-auto rounded-card border border-line bg-raised text-ink shadow-raised"
      >
        <div className="sticky top-0 z-40 flex flex-wrap items-center justify-between gap-4 border-b border-line bg-raised px-5 py-3.5 sm:px-6">
          <div className="flex items-center gap-2.5">
            <Eye aria-hidden className="size-5 text-accent-ink" />
            <div>
              <h2 id={titleId} className="text-lg font-bold text-ink">
                Homepage Hero Slider Preview
              </h2>
              <p className="text-xs text-ink-2">
                {activePreviewSlides.length > 0
                  ? `Showing ${activePreviewSlides.length} active slide${activePreviewSlides.length === 1 ? "" : "s"} in configured sequence`
                  : "No active custom images — homepage is using the default 6-slide Zippy fallback."}
                {hasUnsavedChanges ? " (Includes unsaved draft changes)" : ""}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close slider preview"
            className={buttonClass("secondary", "sm")}
          >
            <X aria-hidden className="size-4" />
            Close Preview
          </button>
        </div>

        {/* Renders the exact homepage HeroNew component with active slides */}
        <div className="bg-[#0d0e12]">
          <HeroNew previewSlides={activePreviewSlides} cars={cars} />
        </div>
      </div>
    </div>
  );
}
