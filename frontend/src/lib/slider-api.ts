import { backendApiUrl } from "@/lib/auth-api";
import type { ResolvedHomepageSlide } from "@/types/homepage-slider";

/**
 * Server-side loader for global active homepage slider slides persisted in PostgreSQL / Supabase.
 * Falls back cleanly to an empty list when the backend is unavailable.
 */
export async function getPublicSliderSlides(): Promise<ResolvedHomepageSlide[]> {
  try {
    const response = await fetch(backendApiUrl("/api/public/slider"), {
      cache: "no-store",
    });
    if (!response.ok) return [];
    const payload = (await response.json()) as { slides?: ResolvedHomepageSlide[] };
    return Array.isArray(payload.slides) ? payload.slides : [];
  } catch {
    return [];
  }
}
