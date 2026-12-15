"use client";

import { useEffect, useRef } from "react";
import { trackVehicleDetailView, trackVehicleListView } from "@/lib/analytics";

type Props =
  | { type: "list"; locale: string; vehicleCount: number }
  | { type: "detail"; locale: string; carSlug: string; carModel: string };

export function AnalyticsViewTracker(props: Props) {
  const firedKeyRef = useRef<string | null>(null);
  const key =
    props.type === "list"
      ? `list:${props.locale}:${props.vehicleCount}`
      : `detail:${props.locale}:${props.carSlug}`;

  useEffect(() => {
    if (firedKeyRef.current === key) return;
    firedKeyRef.current = key;
    if (props.type === "list") {
      trackVehicleListView(props.locale, props.vehicleCount);
    } else {
      trackVehicleDetailView(props.carSlug, props.carModel, props.locale);
    }
  }, [key, props]);

  return null;
}
