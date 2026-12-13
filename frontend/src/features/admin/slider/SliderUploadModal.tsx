"use client";

import { AlertCircle, CheckCircle2, ImagePlus, RefreshCw, Upload, X } from "lucide-react";
import Image from "next/image";
import { useEffect, useId, useRef, useState, type ChangeEvent, type DragEvent } from "react";
import { buttonClass } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import {
  ACCEPTED_SLIDER_EXTENSIONS,
  RECOMMENDED_HERO_DIMENSIONS,
  formatFileSize,
  validateSliderImageFile,
} from "@/lib/homepage-slider";
import type { SliderDraftSlide } from "@/types/homepage-slider";

export interface StagedUploadFile {
  file: File;
  mimeType: string;
  previewUrl: string;
  width?: number;
  height?: number;
}

function readImageDimensions(url: string): Promise<{ width?: number; height?: number }> {
  return new Promise((resolve) => {
    if (typeof window === "undefined") {
      resolve({});
      return;
    }
    const img = new window.Image();
    img.onload = () => resolve({ width: img.naturalWidth, height: img.naturalHeight });
    img.onerror = () => resolve({});
    img.src = url;
  });
}

function revokeStagedPreviews(items: readonly StagedUploadFile[]) {
  for (const item of items) {
    if (item.previewUrl.startsWith("blob:")) {
      try {
        URL.revokeObjectURL(item.previewUrl);
      } catch {
        // Ignore already revoked URLs.
      }
    }
  }
}

export function SliderUploadModal({
  mode,
  replacingSlide,
  onCancel,
  onConfirm,
}: {
  mode: "add" | "replace";
  replacingSlide: SliderDraftSlide | null;
  onCancel: () => void;
  onConfirm: (files: StagedUploadFile[]) => void;
}) {
  const titleId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const stagedRef = useRef<StagedUploadFile[]>([]);
  const [staged, setStaged] = useState<StagedUploadFile[]>([]);
  const [errors, setErrors] = useState<string[]>([]);
  const [draggingOver, setDraggingOver] = useState(false);

  useEffect(() => {
    stagedRef.current = staged;
  }, [staged]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        revokeStagedPreviews(stagedRef.current);
        onCancel();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      revokeStagedPreviews(stagedRef.current);
    };
  }, [onCancel]);

  async function processFiles(fileList: FileList | null) {
    if (!fileList || fileList.length === 0) return;

    const selectedFiles = mode === "replace" ? [fileList[0]!] : Array.from(fileList);
    const nextErrors: string[] = [];
    const nextStaged: StagedUploadFile[] = [];

    for (const file of selectedFiles) {
      const validation = validateSliderImageFile(file);
      if (!validation.ok || !validation.normalizedMimeType) {
        nextErrors.push(`${file.name || "Selected file"}: ${validation.error}`);
        continue;
      }
      const previewUrl = URL.createObjectURL(file);
      const dims = await readImageDimensions(previewUrl);
      nextStaged.push({
        file,
        mimeType: validation.normalizedMimeType,
        previewUrl,
        width: dims.width,
        height: dims.height,
      });
    }

    if (nextStaged.length > 0) {
      revokeStagedPreviews(stagedRef.current);
      stagedRef.current = nextStaged;
      setStaged(nextStaged);
    }
    setErrors(nextErrors);
  }

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    void processFiles(event.target.files);
    event.target.value = "";
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDraggingOver(false);
    void processFiles(event.dataTransfer.files);
  }

  function handleClose() {
    revokeStagedPreviews(stagedRef.current);
    stagedRef.current = [];
    onCancel();
  }

  function handleApply() {
    if (staged.length === 0) {
      setErrors(["Select at least one valid JPG, JPEG, PNG, or WEBP image."]);
      return;
    }
    const items = [...staged];
    stagedRef.current = [];
    onConfirm(items);
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-3 sm:p-6"
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) handleClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="max-h-[92dvh] w-full max-w-2xl overflow-y-auto rounded-card border border-line bg-raised text-ink shadow-raised"
      >
        <div className="flex items-center justify-between gap-4 border-b border-line px-5 py-4 sm:px-6">
          <div>
            <p className="eyebrow">
              {mode === "replace" ? "Replace Slide Media" : "Upload Slider Image"}
            </p>
            <h2 id={titleId} className="mt-0.5 text-xl font-bold text-ink">
              {mode === "replace"
                ? `Replace Position ${replacingSlide?.position ?? ""} Image`
                : "Add New Slider Image"}
            </h2>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close image upload dialog"
            className="inline-flex size-10 items-center justify-center rounded-control border border-line bg-canvas text-ink-2 hover:bg-muted hover:text-ink"
          >
            <X aria-hidden className="size-4" />
          </button>
        </div>

        <div className="space-y-5 p-5 sm:p-6">
          {mode === "replace" && replacingSlide ? (
            <div className="rounded-control border border-line bg-canvas/70 p-3 text-xs text-ink-2">
              Replacing <span className="font-semibold text-ink">{replacingSlide.fileName}</span> at{" "}
              <span className="font-semibold text-ink">Position {replacingSlide.position}</span>.
              Its position and active status ({replacingSlide.isActive ? "Active" : "Inactive"})
              will be preserved.
            </div>
          ) : null}

          <div
            onDragOver={(event) => {
              event.preventDefault();
              setDraggingOver(true);
            }}
            onDragLeave={() => setDraggingOver(false)}
            onDrop={handleDrop}
            className={cn(
              "rounded-card border-2 border-dashed p-6 text-center transition-colors",
              draggingOver
                ? "border-accent bg-accent/10"
                : "border-line-strong bg-canvas/50 hover:border-accent/60",
            )}
          >
            <input
              ref={inputRef}
              type="file"
              accept={`image/jpeg,image/png,image/webp,${ACCEPTED_SLIDER_EXTENSIONS.join(",")}`}
              multiple={mode === "add"}
              onChange={handleFileChange}
              className="sr-only"
              aria-label="Select slider image file"
            />
            <span className="mx-auto inline-flex size-12 items-center justify-center rounded-full bg-muted text-accent-ink">
              {staged.length > 0 ? (
                <RefreshCw aria-hidden className="size-5" />
              ) : (
                <ImagePlus aria-hidden className="size-6" />
              )}
            </span>
            <p className="mt-3 text-sm font-semibold text-ink">
              {staged.length > 0
                ? "Replace selection before saving"
                : mode === "add"
                  ? "Choose JPG / JPEG images from your computer"
                  : "Choose a replacement JPG / JPEG image from your computer"}
            </p>
            <p className="mt-1 text-xs text-ink-3">
              Drag and drop {mode === "add" ? "one or more files" : "a file"} here, or click below
              to browse.
            </p>
            <div className="mt-4">
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className={buttonClass("secondary", "sm")}
              >
                <Upload aria-hidden className="size-4" />
                {staged.length > 0 ? "Choose Different File" : "Browse Files"}
              </button>
            </div>
            <p className="mt-3 text-xs text-ink-3">
              Recommended dimensions:{" "}
              <strong className="text-ink">
                {RECOMMENDED_HERO_DIMENSIONS.idealWidth}×{RECOMMENDED_HERO_DIMENSIONS.idealHeight}{" "}
                px
              </strong>{" "}
              or{" "}
              <strong className="text-ink">
                {RECOMMENDED_HERO_DIMENSIONS.width}×{RECOMMENDED_HERO_DIMENSIONS.height} px
              </strong>{" "}
              ({RECOMMENDED_HERO_DIMENSIONS.aspectRatioLabel}). Max 8 MB. Supports JPG, JPEG, PNG,
              WEBP.
            </p>
          </div>

          {errors.length > 0 ? (
            <div
              role="alert"
              className="space-y-1 rounded-control border border-danger/50 bg-danger-surface p-3 text-xs text-danger"
            >
              {errors.map((err, idx) => (
                <p key={idx} className="flex items-start gap-2 font-medium">
                  <AlertCircle aria-hidden className="mt-0.5 size-3.5 shrink-0" />
                  <span>{err}</span>
                </p>
              ))}
            </div>
          ) : null}

          {staged.length > 0 ? (
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-success">
                <CheckCircle2 aria-hidden className="size-4" />
                <span>
                  {staged.length === 1
                    ? "Image preview ready"
                    : `${staged.length} images ready to add`}
                </span>
              </div>
              <div
                className={cn("grid gap-3", staged.length > 1 ? "sm:grid-cols-2" : "grid-cols-1")}
              >
                {staged.map((item, idx) => (
                  <div
                    key={`${item.file.name}-${idx}`}
                    className="overflow-hidden rounded-card border border-line bg-canvas"
                  >
                    {/* Preview matches the 16:9 homepage hero aspect ratio */}
                    <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#0d0e12]">
                      <Image
                        src={item.previewUrl}
                        unoptimized
                        fill
                        sizes="(max-width: 640px) 90vw, 600px"
                        alt={`Preview of ${item.file.name}`}
                        className="size-full object-cover object-center"
                      />
                    </div>
                    <div className="flex items-center justify-between gap-2 px-3 py-2.5 text-xs">
                      <span className="truncate font-semibold text-ink">{item.file.name}</span>
                      <span className="shrink-0 tabular-nums text-ink-3">
                        {item.width && item.height ? `${item.width}×${item.height} · ` : ""}
                        {formatFileSize(item.file.size)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-line pt-4">
            <button type="button" onClick={handleClose} className={buttonClass("secondary", "md")}>
              Cancel
            </button>
            <button
              type="button"
              onClick={handleApply}
              disabled={staged.length === 0}
              className={buttonClass("primary", "md")}
            >
              {mode === "replace"
                ? "Apply Replacement"
                : staged.length > 1
                  ? `Add ${staged.length} Images`
                  : "Add to Slider"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
