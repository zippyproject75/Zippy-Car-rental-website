"use client";

import { useEffect, useRef, useState } from "react";
import {
  loadResolvedSliderSlides,
  revokeResolvedSlideUrls,
  subscribeToHomepageSliderUpdates,
} from "@/services/slider/storage";
import type { ResolvedHomepageSlide } from "@/types/homepage-slider";

/**
 * Loads active homepage hero slides from IndexedDB + localStorage and keeps them
 * synchronized whenever the admin saves updates in the same browser session.
 */
export function useHomepageSlider(enabled = true): {
  customSlides: ResolvedHomepageSlide[];
  ready: boolean;
} {
  const [customSlides, setCustomSlides] = useState<ResolvedHomepageSlide[]>([]);
  const [ready, setReady] = useState(false);
  const currentUrlsRef = useRef<ResolvedHomepageSlide[]>([]);

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;

    async function refresh() {
      const snapshot = await loadResolvedSliderSlides({ activeOnly: true });
      if (cancelled) {
        revokeResolvedSlideUrls(snapshot.slides);
        return;
      }
      const previous = currentUrlsRef.current;
      currentUrlsRef.current = snapshot.slides;
      setCustomSlides(snapshot.slides);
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
