"use client";

import { Check, Copy, Share2, Trash2, X } from "lucide-react";
import { useEffect, useId, useState } from "react";
import { buttonClass } from "@/components/ui/button";
import { formatCouponShareText } from "@/lib/coupons";
import { formatDateKey, formatDateTime } from "@/lib/formatting";
import type { Coupon } from "@/types/coupon";
import { CouponStatusBadge } from "./CouponStatusBadge";
import { copyTextToClipboard } from "./clipboard";

export function CouponDetailsModal({
  coupon,
  onClose,
  onEdit,
  onDelete,
  onNotify,
}: {
  coupon: Coupon;
  onClose: () => void;
  onEdit: (coupon: Coupon) => void;
  onDelete: (coupon: Coupon) => void;
  onNotify: (message: string) => void;
}) {
  const titleId = useId();
  const [copiedType, setCopiedType] = useState<"code" | "share" | null>(null);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  async function handleCopy(kind: "code" | "share") {
    const text = kind === "code" ? coupon.code : formatCouponShareText(coupon);
    const ok = await copyTextToClipboard(text);
    if (ok) {
      setCopiedType(kind);
      onNotify(
        kind === "code"
          ? `Coupon code "${coupon.code}" copied to clipboard.`
          : `Shareable message for "${coupon.code}" copied to clipboard.`,
      );
      window.setTimeout(() => setCopiedType(null), 2000);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-3 sm:p-6"
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-card border border-line bg-raised text-ink shadow-raised"
      >
        <div className="flex items-center justify-between gap-4 border-b border-line px-5 py-4 sm:px-6">
          <div>
            <p className="eyebrow">Coupon Details</p>
            <h2 id={titleId} className="mt-0.5 font-mono text-xl font-bold tracking-wider text-ink">
              {coupon.code}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close coupon details"
            className="inline-flex size-10 items-center justify-center rounded-control border border-line bg-canvas text-ink-2 hover:bg-muted hover:text-ink"
          >
            <X aria-hidden className="size-4" />
          </button>
        </div>

        <div className="space-y-5 p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-accent/40 bg-muted/60 p-4">
            <div>
              <p className="text-xs font-medium text-ink-2">Configured Discount</p>
              <p className="mt-1 font-display text-3xl font-bold text-ink">
                {coupon.discountPercentage}% OFF
              </p>
            </div>
            <div className="flex flex-col items-end gap-1.5">
              <CouponStatusBadge coupon={coupon} />
              {coupon.isDemo ? (
                <span className="rounded-control border border-line bg-canvas px-2 py-0.5 text-[11px] font-medium text-ink-3">
                  Demo data
                </span>
              ) : null}
            </div>
          </div>

          <dl className="grid gap-3 text-sm sm:grid-cols-2">
            <div className="rounded-control border border-line bg-canvas p-3">
              <dt className="text-xs text-ink-3">Start Date</dt>
              <dd className="mt-1 font-medium text-ink">{formatDateKey(coupon.startDate, "en")}</dd>
            </div>
            <div className="rounded-control border border-line bg-canvas p-3">
              <dt className="text-xs text-ink-3">Expiry Date</dt>
              <dd className="mt-1 font-medium text-ink">
                {formatDateKey(coupon.expiryDate, "en")}
              </dd>
            </div>
            <div className="rounded-control border border-line bg-canvas p-3">
              <dt className="text-xs text-ink-3">Administrative Toggle</dt>
              <dd className="mt-1 font-medium capitalize text-ink">{coupon.status}</dd>
            </div>
            <div className="rounded-control border border-line bg-canvas p-3">
              <dt className="text-xs text-ink-3">Usage Limit (Future)</dt>
              <dd className="mt-1 font-medium text-ink">
                {coupon.maxUses !== undefined ? `${coupon.maxUses} uses` : "Unlimited"}
              </dd>
            </div>
          </dl>

          <div className="rounded-control border border-line bg-canvas p-3 text-sm">
            <p className="text-xs text-ink-3">Description</p>
            <p className="mt-1 text-ink">
              {coupon.description || "No description provided for this coupon."}
            </p>
          </div>

          <div className="rounded-control border border-line bg-canvas p-3 text-xs text-ink-3 space-y-1">
            <p>Created: {formatDateTime(new Date(coupon.createdAt), "en")}</p>
            <p>Last updated: {formatDateTime(new Date(coupon.updatedAt), "en")}</p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-4">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => void handleCopy("code")}
                className={buttonClass("primary", "sm")}
              >
                {copiedType === "code" ? (
                  <>
                    <Check aria-hidden className="size-4" />
                    Code Copied
                  </>
                ) : (
                  <>
                    <Copy aria-hidden className="size-4" />
                    Copy Code
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => void handleCopy("share")}
                className={buttonClass("secondary", "sm")}
              >
                {copiedType === "share" ? (
                  <>
                    <Check aria-hidden className="size-4 text-success" />
                    Summary Copied
                  </>
                ) : (
                  <>
                    <Share2 aria-hidden className="size-4" />
                    Copy Share Message
                  </>
                )}
              </button>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onEdit(coupon);
                }}
                className={buttonClass("ghost", "sm")}
              >
                Edit Coupon
              </button>
              <button
                type="button"
                onClick={() => onDelete(coupon)}
                className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-control border border-danger/40 bg-danger-surface px-3 text-sm font-semibold text-danger hover:opacity-90 cursor-pointer"
              >
                <Trash2 aria-hidden className="size-4" />
                Delete
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
