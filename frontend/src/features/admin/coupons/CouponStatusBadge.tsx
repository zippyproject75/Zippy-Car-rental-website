"use client";

import { getEffectiveCouponStatus } from "@/lib/coupons";
import { cn } from "@/lib/cn";
import type { Coupon, CouponEffectiveStatus } from "@/types/coupon";

const STATUS_STYLES: Record<
  CouponEffectiveStatus,
  { label: string; badgeClass: string; dotClass: string }
> = {
  active: {
    label: "Active",
    badgeClass: "border-success/40 bg-success-surface text-success",
    dotClass: "bg-success",
  },
  scheduled: {
    label: "Scheduled",
    badgeClass: "border-warning/40 bg-warning-surface text-warning",
    dotClass: "bg-warning",
  },
  expired: {
    label: "Expired",
    badgeClass: "border-danger/40 bg-danger-surface text-danger",
    dotClass: "bg-danger",
  },
  inactive: {
    label: "Inactive",
    badgeClass: "border-line-strong bg-muted text-ink-2",
    dotClass: "bg-ink-3",
  },
};

export function CouponStatusBadge({
  coupon,
  todayKey,
}: {
  coupon: Pick<Coupon, "status" | "startDate" | "expiryDate">;
  todayKey?: string;
}) {
  const effective = getEffectiveCouponStatus(coupon, todayKey);
  const config = STATUS_STYLES[effective];

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap",
        config.badgeClass,
      )}
    >
      <span aria-hidden className={cn("size-1.5 rounded-full", config.dotClass)} />
      {config.label}
    </span>
  );
}
