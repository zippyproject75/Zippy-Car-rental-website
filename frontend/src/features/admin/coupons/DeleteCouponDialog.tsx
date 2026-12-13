"use client";

import { AlertTriangle } from "lucide-react";
import { useEffect, useId, useRef } from "react";
import { buttonClass } from "@/components/ui/button";
import type { Coupon } from "@/types/coupon";

export function DeleteCouponDialog({
  coupon,
  onCancel,
  onConfirm,
}: {
  coupon: Coupon;
  onCancel: () => void;
  onConfirm: (coupon: Coupon) => void;
}) {
  const titleId = useId();
  const cancelRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    cancelRef.current?.focus();
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onCancel();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onCancel]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4"
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) onCancel();
      }}
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="w-full max-w-md rounded-card border border-line bg-raised p-6 text-ink shadow-raised"
      >
        <div className="flex items-start gap-3">
          <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-danger-surface text-danger">
            <AlertTriangle aria-hidden className="size-5" />
          </span>
          <div>
            <h2 id={titleId} className="text-lg font-bold text-ink">
              Delete coupon {coupon.code}?
            </h2>
            <p className="mt-1.5 text-sm text-ink-2">
              This will permanently remove{" "}
              <span className="font-mono font-semibold text-ink">{coupon.code}</span> (
              {coupon.discountPercentage}% discount) from this browser&apos;s saved coupons. This
              action cannot be undone.
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap justify-end gap-3">
          <button
            ref={cancelRef}
            type="button"
            onClick={onCancel}
            className={buttonClass("secondary", "sm")}
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => onConfirm(coupon)}
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-control bg-danger px-4 text-sm font-semibold text-white transition-opacity hover:opacity-90 cursor-pointer"
          >
            Delete Coupon
          </button>
        </div>
      </div>
    </div>
  );
}
