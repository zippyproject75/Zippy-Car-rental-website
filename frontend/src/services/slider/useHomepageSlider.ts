"use client";

import { useEffect, useRef, useState } from "react";
import { fetchPublicSliderSlides } from "@/services/slider/api";
import {
  loadResolvedSliderSlides,
  revokeResolvedSlideUrls,
  subscribeToHomepageSliderUpdates,
} from "@/services/slider/storage";
import type { ResolvedHomepageSlide } from "@/types/homepage-slider";

/**
 * Loads active homepage hero slides globally from the backend API (with local fallback
 * if offline) and stays synchronized when the Admin Panel saves updates.
 */
export function useHomepageSlider(
  enabled = true,
  initialSlides?: ResolvedHomepageSlide[],
): {
  customSlides: ResolvedHomepageSlide[];
  ready: boolean;
} {
  const [customSlides, setCustomSlides] = useState<ResolvedHomepageSlide[]>(
    () => initialSlides ?? [],
  );
  const [ready, setReady] = useState(() => initialSlides !== undefined);
  const currentUrlsRef = useRef<ResolvedHomepageSlide[]>(initialSlides ?? []);

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;

    async function refresh() {
      const apiResult = await fetchPublicSliderSlides();
      const nextSlides = apiResult.ok
        ? apiResult.slides
        : (await loadResolvedSliderSlides({ activeOnly: true })).slides;

      if (cancelled) {
        revokeResolvedSlideUrls(nextSlides);
        return;
      }
      const previous = currentUrlsRef.current;
      currentUrlsRef.current = nextSlides;
      setCustomSlides(nextSlides);
      setReady(true);
      revokeResolvedSlideUrls(previous);
    }

    void refresh();
    const unsubscribe = subscribeToHomepageSliderUpdates(() => {
      void refresh();
    });

    return () => {
      cancelled = true;
      unsubscribe();
      revokeResolvedSlideUrls(currentUrlsRef.current);
      currentUrlsRef.current = [];
    };
  }, [enabled]);

  return { customSlides, ready };
}
