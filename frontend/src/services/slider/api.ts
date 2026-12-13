import { normalizeSlidePositions } from "@/lib/homepage-slider";
import type { ResolvedHomepageSlide, SliderDraftSlide } from "@/types/homepage-slider";

export interface PublicSliderResult {
  ok: boolean;
  slides: ResolvedHomepageSlide[];
}

export interface AdminSliderResult {
  ok: boolean;
  slides: ResolvedHomepageSlide[];
  error?: string;
  unavailable?: boolean;
}

async function readErrorMessage(response: Response, fallback: string): Promise<string> {
  try {
    const payload = (await response.json()) as { error?: string; message?: string };
    if (
      typeof payload.message === "string" &&
      payload.message.trim().length > 0 &&
      (!payload.error || payload.error === "Internal Server Error")
    ) {
      return payload.message;
    }
    if (typeof payload.error === "string" && payload.error.trim().length > 0) {
      return payload.error;
    }
  } catch {
    // Ignore non-JSON bodies
  }
  return fallback;
}

export async function fetchPublicSliderSlides(): Promise<PublicSliderResult> {
  try {
    const response = await fetch("/api/public/slider", { cache: "no-store" });
    if (!response.ok) {
      return { ok: false, slides: [] };
    }
    const payload = (await response.json()) as { slides?: ResolvedHomepageSlide[] };
    return {
      ok: true,
      slides: Array.isArray(payload.slides) ? payload.slides : [],
    };
  } catch {
    return { ok: false, slides: [] };
  }
}

export async function fetchAdminSliderSlides(): Promise<AdminSliderResult> {
  try {
    const response = await fetch("/api/admin/slider", {
      credentials: "include",
      cache: "no-store",
    });
    if (!response.ok) {
      const error = await readErrorMessage(
        response,
        response.status === 401 || response.status === 403
          ? "Sign in as an administrator to manage global homepage slider images."
          : "Could not load homepage slider images from backend.",
      );
      return {
        ok: false,
        slides: [],
        error,
        unavailable: response.status === 404 || response.status >= 502,
      };
    }
    const payload = (await response.json()) as { slides?: ResolvedHomepageSlide[] };
    return {
      ok: true,
      slides: Array.isArray(payload.slides) ? payload.slides : [],
    };
  } catch {
    return {
      ok: false,
      slides: [],
      error: "Could not reach backend server.",
      unavailable: true,
    };
  }
}

function isLocalTempSlideId(id: string): boolean {
  return id.startsWith("slide_");
}

export async function saveAdminSliderChanges(
  draftSlides: readonly SliderDraftSlide[],
): Promise<AdminSliderResult> {
  const ordered = normalizeSlidePositions(draftSlides);
  const resolvedSequence: { id: string; isActive: boolean; position: number }[] = [];

  try {
    for (const [index, slide] of ordered.entries()) {
      const position = index + 1;
      let resolvedId = slide.id;

      if (slide.hasPendingFile && slide.pendingBlob) {
        const formData = new FormData();
        formData.append("photo", slide.pendingBlob, slide.fileName);

        const params = new URLSearchParams({
          width: String(Math.round(slide.width || 0)),
          height: String(Math.round(slide.height || 0)),
          isActive: String(slide.isActive),
          position: String(position),
        });

        const endpoint = isLocalTempSlideId(slide.id)
          ? `/api/admin/slider/upload?${params.toString()}`
          : `/api/admin/slider/${encodeURIComponent(slide.id)}/replace?${params.toString()}`;

        const uploadResponse = await fetch(endpoint, {
          method: "POST",
          credentials: "include",
          body: formData,
        });

        if (!uploadResponse.ok) {
          return {
            ok: false,
            slides: [],
            error: await readErrorMessage(uploadResponse, `Failed to upload "${slide.fileName}".`),
            unavailable: uploadResponse.status === 404 || uploadResponse.status >= 502,
          };
        }

        const uploadedPayload = (await uploadResponse.json()) as { slide?: ResolvedHomepageSlide };
        if (!uploadedPayload.slide?.id) {
          return {
            ok: false,
            slides: [],
            error: `Backend returned an invalid response after uploading "${slide.fileName}".`,
          };
        }
        resolvedId = uploadedPayload.slide.id;
      }

      resolvedSequence.push({
        id: resolvedId,
        isActive: slide.isActive,
        position,
      });
    }

    const sequenceResponse = await fetch("/api/admin/slider/sequence", {
      method: "PUT",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slides: resolvedSequence }),
    });

    if (!sequenceResponse.ok) {
      return {
        ok: false,
        slides: [],
        error: await readErrorMessage(
          sequenceResponse,
          "Could not save slider sequence to backend.",
        ),
        unavailable: sequenceResponse.status === 404 || sequenceResponse.status >= 502,
      };
    }

    const sequencePayload = (await sequenceResponse.json()) as {
      slides?: ResolvedHomepageSlide[];
    };
    return {
      ok: true,
      slides: Array.isArray(sequencePayload.slides) ? sequencePayload.slides : [],
    };
  } catch {
    return {
      ok: false,
      slides: [],
      error: "Could not reach backend server.",
      unavailable: true,
    };
  }
}
