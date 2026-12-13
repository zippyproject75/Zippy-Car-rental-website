"use client";

import { Calculator, Check, Copy, Shuffle, Trash2, X } from "lucide-react";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { buttonClass } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import {
  calculateDiscountPreview,
  couponToDraft,
  createEmptyCouponDraft,
  generateRandomCouponCode,
  getEffectiveCouponStatus,
  getTodayBusinessDateKey,
  normalizeCouponCode,
  validateCouponDraft,
} from "@/lib/coupons";
import { formatInr } from "@/lib/formatting";
import type { Coupon, CouponDraft, CouponValidationErrors } from "@/types/coupon";
import { CouponStatusBadge } from "./CouponStatusBadge";
import { copyTextToClipboard } from "./clipboard";

const QUICK_DISCOUNTS = [5, 10, 15, 20, 25, 50] as const;

const inputBaseClass =
  "min-h-11 w-full rounded-control border bg-canvas px-3 py-2 text-sm text-ink outline-none focus-visible:ring-2 focus-visible:ring-focus";

export function CouponFormModal({
  mode,
  editingCoupon,
  existingCoupons,
  onClose,
  onSave,
  onDelete,
  onNotify,
}: {
  mode: "create" | "edit";
  editingCoupon: Coupon | null;
  existingCoupons: readonly Coupon[];
  onClose: () => void;
  onSave: (draft: CouponDraft, editingId?: string) => boolean | Promise<boolean>;
  onDelete?: (coupon: Coupon) => void;
  onNotify: (message: string) => void;
}) {
  const titleId = useId();
  const codeInputRef = useRef<HTMLInputElement>(null);

  const [draft, setDraft] = useState<CouponDraft>(() =>
    editingCoupon ? couponToDraft(editingCoupon) : createEmptyCouponDraft(),
  );
  const [errors, setErrors] = useState<CouponValidationErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [referenceAmountInput, setReferenceAmountInput] = useState("2000");
  const [copiedInForm, setCopiedInForm] = useState(false);

  useEffect(() => {
    codeInputRef.current?.focus();
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  function updateField<K extends keyof CouponDraft>(field: K, value: CouponDraft[K]) {
    setDraft((prev) => ({ ...prev, [field]: value }));
    if (field in errors) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  }

  function handleGenerateRandomCode() {
    try {
      const code = generateRandomCouponCode(existingCoupons, {
        excludeCode: editingCoupon?.code,
      });
      setDraft((prev) => ({ ...prev, code }));
      setErrors((prev) => ({ ...prev, code: undefined }));
      setCopiedInForm(false);
    } catch (error) {
      setErrors((prev) => ({
        ...prev,
        code: error instanceof Error ? error.message : "Could not generate a unique coupon code.",
      }));
    }
  }

  async function handleCopyCode() {
    const normalized = normalizeCouponCode(draft.code);
    if (!normalized) return;
    const ok = await copyTextToClipboard(normalized);
    if (ok) {
      setCopiedInForm(true);
      onNotify(`Coupon code "${normalized}" copied to clipboard.`);
      window.setTimeout(() => setCopiedInForm(false), 2000);
    }
  }

  function handleReferenceAmountChange(raw: string) {
    if (raw === "") {
      setReferenceAmountInput("");
      return;
    }
    const parsed = Number(raw);
    if (Number.isFinite(parsed) && parsed < 0) {
      setReferenceAmountInput("0");
      return;
    }
    setReferenceAmountInput(raw);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;
    const result = validateCouponDraft(draft, existingCoupons, editingCoupon?.id);
    if (!result.ok) {
      setErrors(result.errors);
      return;
    }

    const normalizedDraft: CouponDraft = {
      ...draft,
      code: result.value.code,
      discountPercentage: String(result.value.discountPercentage),
      description: result.value.description ?? "",
      maxUses: result.value.maxUses !== undefined ? String(result.value.maxUses) : "",
    };

    setSubmitting(true);
    try {
      const saved = await onSave(normalizedDraft, editingCoupon?.id);
      if (saved) {
        onClose();
      }
    } finally {
      setSubmitting(false);
    }
  }

  const parsedDiscount = Number(draft.discountPercentage);
  const validPreviewDiscount =
    Number.isFinite(parsedDiscount) && parsedDiscount > 0 && parsedDiscount <= 100
      ? parsedDiscount
      : 0;
  const parsedReference = Number(referenceAmountInput);
  const preview = calculateDiscountPreview(
    Number.isFinite(parsedReference) ? parsedReference : 0,
    validPreviewDiscount,
  );

  const normalizedPreviewCode = normalizeCouponCode(draft.code);
  const todayKey = getTodayBusinessDateKey();
  const effectiveStatus = getEffectiveCouponStatus(
    {
      status: draft.status,
      startDate: draft.startDate || todayKey,
      expiryDate: draft.expiryDate || todayKey,
    },
    todayKey,
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-3 sm:p-6"
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="max-h-[92dvh] w-full max-w-2xl overflow-y-auto rounded-card border border-line bg-raised text-ink shadow-raised"
      >
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-line bg-raised px-5 py-4 sm:px-6">
          <div>
            <p className="eyebrow">{mode === "create" ? "New promotion" : "Update promotion"}</p>
            <h2 id={titleId} className="mt-0.5 text-xl font-bold text-ink">
              {mode === "create" ? "Create Coupon" : `Edit Coupon — ${editingCoupon?.code ?? ""}`}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close coupon form"
            className="inline-flex size-10 items-center justify-center rounded-control border border-line bg-canvas text-ink-2 hover:bg-muted hover:text-ink"
          >
            <X aria-hidden className="size-4" />
          </button>
        </div>

        <form noValidate onSubmit={handleSubmit} className="space-y-6 p-5 sm:p-6">
          {/* Section A: Coupon Code Generation */}
          <div className="space-y-3 rounded-card border border-line bg-canvas/60 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label htmlFor="coupon-code-input" className="text-sm font-semibold text-ink">
                Coupon Code <span className="text-danger">*</span>
              </label>
              <button
                type="button"
                onClick={handleGenerateRandomCode}
                className={buttonClass("secondary", "sm")}
              >
                <Shuffle aria-hidden className="size-3.5" />
                GENERATE RANDOM CODE
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              <input
                ref={codeInputRef}
                id="coupon-code-input"
                type="text"
                value={draft.code}
                onChange={(event) => {
                  updateField("code", event.target.value.toUpperCase());
                  setCopiedInForm(false);
                }}
                onBlur={() => {
                  if (draft.code) {
                    updateField("code", normalizeCouponCode(draft.code));
                  }
                }}
                placeholder="e.g. ZIPPY100, SAVE20, WELCOME15"
                maxLength={32}
                aria-invalid={Boolean(errors.code)}
                aria-describedby={errors.code ? "coupon-code-error" : "coupon-code-help"}
                className={cn(
                  inputBaseClass,
                  "min-w-0 flex-1 font-mono text-base font-bold tracking-wider uppercase",
                  errors.code ? "border-danger" : "border-line",
                )}
              />
              <button
                type="button"
                onClick={() => void handleCopyCode()}
                disabled={!normalizedPreviewCode}
                className={buttonClass("secondary", "md", "shrink-0")}
                aria-label="Copy coupon code"
              >
                {copiedInForm ? (
                  <>
                    <Check aria-hidden className="size-4 text-success" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy aria-hidden className="size-4" />
                    Copy
                  </>
                )}
              </button>
            </div>

            {errors.code ? (
              <p id="coupon-code-error" className="text-xs font-medium text-danger" role="alert">
                {errors.code}
              </p>
            ) : (
              <p id="coupon-code-help" className="text-xs text-ink-3">
                Enter a custom code or generate a unique code automatically. Codes are automatically
                trimmed and stored in uppercase.
              </p>
            )}
          </div>

          {/* Section B: Discount Percentage (%) */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label htmlFor="coupon-discount-input" className="text-sm font-semibold text-ink">
                Discount Percentage (%) <span className="text-danger">*</span>
              </label>
              <div
                className="flex flex-wrap gap-1.5"
                role="group"
                aria-label="Quick discount percentages"
              >
                {QUICK_DISCOUNTS.map((preset) => {
                  const active = Number(draft.discountPercentage) === preset;
                  return (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => updateField("discountPercentage", String(preset))}
                      aria-pressed={active}
                      className={cn(
                        "rounded-control border px-2.5 py-1 text-xs font-semibold transition-colors",
                        active
                          ? "border-accent bg-accent text-on-accent"
                          : "border-line bg-canvas text-ink-2 hover:bg-muted hover:text-ink",
                      )}
                    >
                      {preset}%
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="relative">
              <input
                id="coupon-discount-input"
                type="number"
                inputMode="decimal"
                min={0.01}
                max={100}
                step="any"
                value={draft.discountPercentage}
                onChange={(event) => updateField("discountPercentage", event.target.value)}
                placeholder="e.g. 20"
                aria-invalid={Boolean(errors.discountPercentage)}
                aria-describedby={errors.discountPercentage ? "coupon-discount-error" : undefined}
                className={cn(
                  inputBaseClass,
                  "pr-10 tabular-nums font-semibold",
                  errors.discountPercentage ? "border-danger" : "border-line",
                )}
              />
              <span
                aria-hidden
                className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-sm font-semibold text-ink-3"
              >
                %
              </span>
            </div>

            {errors.discountPercentage ? (
              <p
                id="coupon-discount-error"
                className="text-xs font-medium text-danger"
                role="alert"
              >
                {errors.discountPercentage}
              </p>
            ) : (
              <p className="text-xs text-ink-3">
                Allowed range: greater than 0% up to 100%. This percentage is saved directly with
                the coupon for future booking calculations.
              </p>
            )}
          </div>

          {/* Section: Live Discount Preview */}
          <div className="rounded-card border border-accent/40 bg-muted/60 p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-center gap-2">
                <Calculator aria-hidden className="size-4 text-accent-ink" />
                <div>
                  <h3 className="text-sm font-semibold text-ink">
                    Live Discount Preview (Admin Simulation Only)
                  </h3>
                  <p className="text-xs text-ink-3">
                    Preview only — does not represent a fixed package price or modify live checkout
                    calculations.
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] sm:items-end">
              <label className="grid gap-1.5 text-xs font-medium text-ink-2">
                Reference Rental Amount (₹)
                <input
                  type="number"
                  min={0}
                  step="100"
                  value={referenceAmountInput}
                  onChange={(event) => handleReferenceAmountChange(event.target.value)}
                  className={cn(inputBaseClass, "border-line bg-raised tabular-nums")}
                />
              </label>

              <dl className="grid grid-cols-2 gap-x-4 gap-y-2 rounded-control border border-line bg-raised p-3 text-xs">
                <dt className="text-ink-2">Reference Amount</dt>
                <dd className="text-right font-semibold tabular-nums text-ink">
                  {formatInr(preview.referenceAmount, "en")}
                </dd>

                <dt className="text-ink-2">Coupon Discount</dt>
                <dd className="text-right font-semibold tabular-nums text-ink">
                  {preview.discountPercentage}%
                </dd>

                <dt className="text-ink-2">Discount Amount</dt>
                <dd className="text-right font-semibold tabular-nums text-success">
                  −{formatInr(preview.discountAmount, "en")}
                </dd>

                <dt className="border-t border-line pt-1.5 font-semibold text-ink">
                  Estimated After Discount
                </dt>
                <dd className="border-t border-line pt-1.5 text-right text-sm font-bold tabular-nums text-accent-ink">
                  {formatInr(preview.finalAmount, "en")}
                </dd>
              </dl>
            </div>
          </div>

          {/* Section C: Description */}
          <div className="space-y-1.5">
            <label htmlFor="coupon-description-input" className="text-sm font-semibold text-ink">
              Coupon Description <span className="text-xs font-normal text-ink-3">(Optional)</span>
            </label>
            <textarea
              id="coupon-description-input"
              rows={2}
              maxLength={240}
              value={draft.description}
              onChange={(event) => updateField("description", event.target.value)}
              placeholder="Special promotional discount for selected customers."
              aria-invalid={Boolean(errors.description)}
              className={cn(
                inputBaseClass,
                "min-h-20 resize-y",
                errors.description ? "border-danger" : "border-line",
              )}
            />
            {errors.description ? (
              <p className="text-xs font-medium text-danger" role="alert">
                {errors.description}
              </p>
            ) : null}
          </div>

          {/* Section D: Validity Dates */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="coupon-start-date" className="text-sm font-semibold text-ink">
                Start Date <span className="text-danger">*</span>
              </label>
              <input
                id="coupon-start-date"
                type="date"
                value={draft.startDate}
                onChange={(event) => updateField("startDate", event.target.value)}
                aria-invalid={Boolean(errors.startDate)}
                className={cn(
                  inputBaseClass,
                  "tabular-nums",
                  errors.startDate ? "border-danger" : "border-line",
                )}
              />
              {errors.startDate ? (
                <p className="text-xs font-medium text-danger" role="alert">
                  {errors.startDate}
                </p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="coupon-expiry-date" className="text-sm font-semibold text-ink">
                Expiry Date <span className="text-danger">*</span>
              </label>
              <input
                id="coupon-expiry-date"
                type="date"
                value={draft.expiryDate}
                min={draft.startDate || undefined}
                onChange={(event) => updateField("expiryDate", event.target.value)}
                aria-invalid={Boolean(errors.expiryDate)}
                className={cn(
                  inputBaseClass,
                  "tabular-nums",
                  errors.expiryDate ? "border-danger" : "border-line",
                )}
              />
              {errors.expiryDate ? (
                <p className="text-xs font-medium text-danger" role="alert">
                  {errors.expiryDate}
                </p>
              ) : null}
            </div>
          </div>

          {/* Section E & F: Status & Optional Usage Limit */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <span className="block text-sm font-semibold text-ink">Administrative Status</span>
              <div
                className="grid grid-cols-2 gap-2"
                role="group"
                aria-label="Administrative status"
              >
                {(["active", "inactive"] as const).map((statusOption) => {
                  const selected = draft.status === statusOption;
                  return (
                    <button
                      key={statusOption}
                      type="button"
                      onClick={() => updateField("status", statusOption)}
                      aria-pressed={selected}
                      className={cn(
                        "min-h-11 rounded-control border px-3 text-sm font-semibold capitalize transition-colors",
                        selected
                          ? "border-accent bg-accent text-on-accent"
                          : "border-line bg-canvas text-ink-2 hover:bg-muted",
                      )}
                    >
                      {statusOption}
                    </button>
                  );
                })}
              </div>
              <div className="flex flex-wrap items-center gap-2 pt-1 text-xs text-ink-2">
                <span>Derived effective status:</span>
                <CouponStatusBadge
                  coupon={{
                    status: draft.status,
                    startDate: draft.startDate || todayKey,
                    expiryDate: draft.expiryDate || todayKey,
                  }}
                  todayKey={todayKey}
                />
              </div>
              {effectiveStatus === "scheduled" ? (
                <p className="text-xs text-warning">
                  Scheduled: will become active automatically on {draft.startDate}.
                </p>
              ) : null}
              {effectiveStatus === "expired" ? (
                <p className="text-xs text-danger">
                  Expired: expiry date ({draft.expiryDate}) is in the past.
                </p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="coupon-max-uses" className="text-sm font-semibold text-ink">
                Maximum Usage Limit{" "}
                <span className="text-xs font-normal text-ink-3">(Optional)</span>
              </label>
              <input
                id="coupon-max-uses"
                type="number"
                min={1}
                step={1}
                value={draft.maxUses}
                onChange={(event) => updateField("maxUses", event.target.value)}
                placeholder="e.g. 100"
                aria-invalid={Boolean(errors.maxUses)}
                className={cn(
                  inputBaseClass,
                  "tabular-nums",
                  errors.maxUses ? "border-danger" : "border-line",
                )}
              />
              {errors.maxUses ? (
                <p className="text-xs font-medium text-danger" role="alert">
                  {errors.maxUses}
                </p>
              ) : (
                <p className="text-xs text-ink-3">
                  Stored on the coupon record for future booking integration.
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
            <div>
              {mode === "edit" && editingCoupon && onDelete ? (
                <button
                  type="button"
                  onClick={() => onDelete(editingCoupon)}
                  className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-control border border-danger/40 bg-danger-surface px-3.5 text-sm font-semibold text-danger transition-opacity hover:opacity-90 cursor-pointer"
                >
                  <Trash2 aria-hidden className="size-4" />
                  Delete Coupon
                </button>
              ) : null}
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button type="button" onClick={onClose} className={buttonClass("secondary", "md")}>
                Cancel
              </button>
              <button type="submit" className={buttonClass("primary", "md")}>
                {mode === "create" ? "Save Coupon" : "Update Coupon"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
