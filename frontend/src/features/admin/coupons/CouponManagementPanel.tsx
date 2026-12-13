"use client";

import {
  ArrowUpDown,
  Check,
  CheckCircle2,
  Copy,
  Eye,
  Pencil,
  Plus,
  Power,
  Search,
  Sparkles,
  Ticket,
  Trash2,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useMounted } from "@/components/layout/useMounted";
import { Notice } from "@/components/ui/Notice";
import { buttonClass } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { calculateCouponStats, filterAndSortCoupons, getTodayBusinessDateKey } from "@/lib/coupons";
import { formatDateKey } from "@/lib/formatting";
import {
  createAdminCoupon,
  deleteAdminCoupon,
  fetchAdminCoupons,
  updateAdminCoupon,
  updateAdminCouponStatus,
} from "@/services/coupons/api";
import {
  COUPONS_STORAGE_KEY,
  createStoredCoupon,
  deleteStoredCoupon,
  insertDemoCoupons,
  loadCouponsWithStatus,
  saveCoupons,
  setStoredCouponStatus,
  updateStoredCoupon,
} from "@/services/coupons/storage";
import type {
  Coupon,
  CouponDraft,
  CouponSortDirection,
  CouponSortField,
  CouponStatusFilter,
} from "@/types/coupon";
import { CouponDetailsModal } from "./CouponDetailsModal";
import { CouponFormModal } from "./CouponFormModal";
import { CouponStatusBadge } from "./CouponStatusBadge";
import { DeleteCouponDialog } from "./DeleteCouponDialog";
import { copyTextToClipboard } from "./clipboard";

const STATUS_FILTER_OPTIONS: { value: CouponStatusFilter; label: string }[] = [
  { value: "all", label: "All statuses" },
  { value: "active", label: "Active" },
  { value: "scheduled", label: "Scheduled" },
  { value: "inactive", label: "Inactive" },
  { value: "expired", label: "Expired" },
];

export function CouponManagementPanel() {
  const mounted = useMounted();
  const [storageState, setStorageState] = useState(() => loadCouponsWithStatus());
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<CouponStatusFilter>("all");
  const [sortBy, setSortBy] = useState<CouponSortField>("createdAt");
  const [sortDirection, setSortDirection] = useState<CouponSortDirection>("desc");

  const [formState, setFormState] = useState<
    { open: false } | { open: true; mode: "create" | "edit"; coupon: Coupon | null }
  >({ open: false });
  const [viewingCoupon, setViewingCoupon] = useState<Coupon | null>(null);
  const [deletingCoupon, setDeletingCoupon] = useState<Coupon | null>(null);

  const [feedback, setFeedback] = useState<{
    tone: "success" | "error";
    message: string;
  } | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    void fetchAdminCoupons().then((result) => {
      if (cancelled) return;
      if (result.ok) {
        setStorageState({ coupons: result.coupons, corrupted: false });
        saveCoupons(result.coupons);
      } else if (!result.unavailable) {
        showError(result.error);
      }
    });

    const handleStorage = (event: StorageEvent) => {
      if (event.key === COUPONS_STORAGE_KEY || event.key === null) {
        setStorageState(loadCouponsWithStatus());
      }
    };
    window.addEventListener("storage", handleStorage);
    return () => {
      cancelled = true;
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  useEffect(() => {
    if (!feedback) return;
    const timer = window.setTimeout(() => setFeedback(null), 5000);
    return () => window.clearTimeout(timer);
  }, [feedback]);

  function showSuccess(message: string) {
    setFeedback({ tone: "success", message });
  }

  function showError(message: string) {
    setFeedback({ tone: "error", message });
  }

  async function handleSaveCoupon(draft: CouponDraft, editingId?: string): Promise<boolean> {
    const apiResult = editingId
      ? await updateAdminCoupon(editingId, draft)
      : await createAdminCoupon(draft);

    if (apiResult.ok) {
      const nextCoupons = editingId
        ? storageState.coupons.map((c) => (c.id === apiResult.coupon.id ? apiResult.coupon : c))
        : [apiResult.coupon, ...storageState.coupons];
      setStorageState({ coupons: nextCoupons, corrupted: false });
      saveCoupons(nextCoupons);
      showSuccess(
        editingId
          ? `Coupon "${apiResult.coupon.code}" updated (${apiResult.coupon.discountPercentage}% discount).`
          : `Coupon "${apiResult.coupon.code}" created (${apiResult.coupon.discountPercentage}% discount).`,
      );
      return true;
    }

    if (!apiResult.unavailable) {
      showError(apiResult.error);
      return false;
    }

    const fallback = editingId ? updateStoredCoupon(editingId, draft) : createStoredCoupon(draft);
    if (!fallback.ok) {
      showError(fallback.error);
      return false;
    }
    setStorageState({ coupons: fallback.coupons, corrupted: false });
    showSuccess(
      editingId
        ? `Coupon "${fallback.coupon.code}" updated (${fallback.coupon.discountPercentage}% discount).`
        : `Coupon "${fallback.coupon.code}" created (${fallback.coupon.discountPercentage}% discount).`,
    );
    return true;
  }

  async function handleToggleStatus(coupon: Coupon) {
    const nextStatus = coupon.status === "active" ? "inactive" : "active";
    const apiResult = await updateAdminCouponStatus(coupon.id, nextStatus);
    if (apiResult.ok) {
      const nextCoupons = storageState.coupons.map((c) =>
        c.id === apiResult.coupon.id ? apiResult.coupon : c,
      );
      setStorageState({ coupons: nextCoupons, corrupted: false });
      saveCoupons(nextCoupons);
      showSuccess(
        nextStatus === "active"
          ? `Coupon "${coupon.code}" activated.`
          : `Coupon "${coupon.code}" deactivated.`,
      );
      return;
    }

    if (!apiResult.unavailable) {
      showError(apiResult.error);
      return;
    }

    const result = setStoredCouponStatus(coupon.id, nextStatus);
    if (!result.ok) {
      showError(result.error);
      return;
    }
    setStorageState({ coupons: result.coupons, corrupted: false });
    showSuccess(
      nextStatus === "active"
        ? `Coupon "${coupon.code}" activated.`
        : `Coupon "${coupon.code}" deactivated.`,
    );
  }

  async function handleConfirmDelete(coupon: Coupon) {
    const apiResult = await deleteAdminCoupon(coupon.id);
    if (apiResult.ok) {
      const nextCoupons = storageState.coupons.filter((c) => c.id !== coupon.id);
      setStorageState({ coupons: nextCoupons, corrupted: false });
      saveCoupons(nextCoupons);
      setDeletingCoupon(null);
      if (viewingCoupon?.id === coupon.id) {
        setViewingCoupon(null);
      }
      showSuccess(`Coupon "${coupon.code}" deleted.`);
      return;
    }

    if (!apiResult.unavailable) {
      showError(apiResult.error);
      setDeletingCoupon(null);
      return;
    }

    const result = deleteStoredCoupon(coupon.id);
    if (!result.ok) {
      showError(result.error);
      setDeletingCoupon(null);
      return;
    }
    setStorageState({ coupons: result.coupons, corrupted: false });
    setDeletingCoupon(null);
    if (viewingCoupon?.id === coupon.id) {
      setViewingCoupon(null);
    }
    showSuccess(`Coupon "${coupon.code}" deleted.`);
  }

  async function handleCopyCoupon(coupon: Coupon) {
    const ok = await copyTextToClipboard(coupon.code);
    if (ok) {
      setCopiedId(coupon.id);
      showSuccess(`Coupon code "${coupon.code}" copied to clipboard.`);
      window.setTimeout(() => {
        setCopiedId((current) => (current === coupon.id ? null : current));
      }, 2000);
    } else {
      showError("Could not copy coupon code to clipboard. Please copy it manually.");
    }
  }

  function handleLoadDemoCoupons() {
    const updated = insertDemoCoupons();
    setStorageState({ coupons: updated, corrupted: false });
    showSuccess("Demo coupons added to this browser for previewing.");
  }

  if (!mounted) {
    return (
      <section aria-label="Coupon Management" className="space-y-6">
        <div className="h-24 animate-pulse rounded-card border border-line bg-raised" />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[0, 1, 2, 3].map((idx) => (
            <div
              key={idx}
              className="h-24 animate-pulse rounded-card border border-line bg-raised"
            />
          ))}
        </div>
      </section>
    );
  }

  const coupons = storageState.coupons;
  const todayKey = getTodayBusinessDateKey();
  const stats = calculateCouponStats(coupons, todayKey);
  const visibleCoupons = filterAndSortCoupons(
    coupons,
    { search, statusFilter, sortBy, sortDirection },
    todayKey,
  );

  return (
    <section aria-labelledby="coupon-management-heading" className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 rounded-card border border-line bg-raised p-5 shadow-raised sm:p-6">
        <div>
          <p className="eyebrow">Promotions &amp; Discounts</p>
          <h2 id="coupon-management-heading" className="mt-1 text-2xl font-bold text-ink">
            Coupon Management
          </h2>
          <p className="mt-1 text-sm text-ink-2">
            Create, manage, and distribute promotional coupon codes.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setFormState({ open: true, mode: "create", coupon: null })}
            className={buttonClass("primary", "md")}
          >
            <Plus aria-hidden className="size-4" />
            Create Coupon
          </button>
        </div>
      </div>

      {/* Browser-local persistence note + any warnings/notifications */}
      {storageState.corrupted ? (
        <Notice tone="warning" title="Saved coupon data could not be read cleanly">
          Existing data in browser storage had an unexpected format and was ignored safely. Creating
          or saving a new coupon will reset storage cleanly.
        </Notice>
      ) : null}

      {feedback ? (
        <div
          role={feedback.tone === "error" ? "alert" : "status"}
          className={cn(
            "flex items-center justify-between gap-3 rounded-control border px-4 py-3 text-sm font-medium",
            feedback.tone === "success"
              ? "border-success/40 bg-success-surface text-success"
              : "border-danger/50 bg-danger-surface text-danger",
          )}
        >
          <span className="flex items-center gap-2">
            {feedback.tone === "success" ? (
              <CheckCircle2 aria-hidden className="size-4 shrink-0" />
            ) : null}
            {feedback.message}
          </span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="text-xs underline underline-offset-2 opacity-80 hover:opacity-100"
          >
            Dismiss
          </button>
        </div>
      ) : null}

      {/* Statistics Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Coupon statistics">
        <article className="rounded-card border border-line bg-raised p-5 shadow-raised">
          <p className="text-sm font-medium text-ink-2">Total Coupons</p>
          <p className="mt-2 font-display text-3xl font-bold tabular-nums text-ink">
            {stats.total}
          </p>
          <p className="mt-1 text-xs text-ink-3">
            {stats.scheduled > 0
              ? `Includes ${stats.scheduled} scheduled`
              : "Stored in this browser"}
          </p>
        </article>

        <article className="rounded-card border border-line bg-raised p-5 shadow-raised">
          <p className="text-sm font-medium text-ink-2">Active Coupons</p>
          <p className="mt-2 font-display text-3xl font-bold tabular-nums text-success">
            {stats.active}
          </p>
          <p className="mt-1 text-xs text-ink-3">Enabled &amp; within validity dates</p>
        </article>

        <article className="rounded-card border border-line bg-raised p-5 shadow-raised">
          <p className="text-sm font-medium text-ink-2">Inactive Coupons</p>
          <p className="mt-2 font-display text-3xl font-bold tabular-nums text-ink-2">
            {stats.inactive}
          </p>
          <p className="mt-1 text-xs text-ink-3">Disabled by administrator</p>
        </article>

        <article className="rounded-card border border-line bg-raised p-5 shadow-raised">
          <p className="text-sm font-medium text-ink-2">Expired Coupons</p>
          <p className="mt-2 font-display text-3xl font-bold tabular-nums text-danger">
            {stats.expired}
          </p>
          <p className="mt-1 text-xs text-ink-3">Past configured expiry date</p>
        </article>
      </div>

      {/* Filters, Search & Sort */}
      <div className="rounded-card border border-line bg-raised p-4 shadow-raised sm:p-5">
        <div className="grid gap-3 md:grid-cols-[minmax(0,1.4fr)_minmax(0,0.8fr)_minmax(0,0.9fr)_auto]">
          <label className="relative block">
            <span className="sr-only">Search by coupon code or description</span>
            <Search
              aria-hidden
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-3"
            />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by coupon code or description…"
              className="min-h-11 w-full rounded-control border border-line bg-canvas py-2 pr-3 pl-9 text-sm text-ink outline-none focus-visible:ring-2 focus-visible:ring-focus"
            />
          </label>

          <label className="block">
            <span className="sr-only">Filter by status</span>
            <select
              aria-label="Filter by coupon status"
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value as CouponStatusFilter)}
              className="min-h-11 w-full rounded-control border border-line bg-canvas px-3 py-2 text-sm text-ink outline-none focus-visible:ring-2 focus-visible:ring-focus"
            >
              {STATUS_FILTER_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="sr-only">Sort coupons by date</span>
            <select
              aria-label="Sort coupons by date"
              value={sortBy}
              onChange={(event) => setSortBy(event.target.value as CouponSortField)}
              className="min-h-11 w-full rounded-control border border-line bg-canvas px-3 py-2 text-sm text-ink outline-none focus-visible:ring-2 focus-visible:ring-focus"
            >
              <option value="createdAt">Sort by Created Date</option>
              <option value="expiryDate">Sort by Expiry Date</option>
            </select>
          </label>

          <button
            type="button"
            onClick={() => setSortDirection((current) => (current === "desc" ? "asc" : "desc"))}
            aria-label={`Sort order: ${sortDirection === "desc" ? "Descending" : "Ascending"}`}
            className={buttonClass("secondary", "md")}
          >
            <ArrowUpDown aria-hidden className="size-4" />
            {sortDirection === "desc" ? "Newest / Latest" : "Oldest / Soonest"}
          </button>
        </div>

        {/* Empty State */}
        {coupons.length === 0 ? (
          <div className="mt-6 rounded-card border border-dashed border-line-strong bg-canvas/50 px-6 py-12 text-center">
            <span className="mx-auto inline-flex size-12 items-center justify-center rounded-full bg-muted text-accent-ink">
              <Ticket aria-hidden className="size-6" />
            </span>
            <h3 className="mt-4 text-lg font-bold text-ink">No coupons created yet</h3>
            <p className="mx-auto mt-1.5 max-w-md text-sm text-ink-2">
              Create your first custom or randomly generated coupon code to configure promotional
              percentage discounts for Zippy customers.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setFormState({ open: true, mode: "create", coupon: null })}
                className={buttonClass("primary", "md")}
              >
                <Plus aria-hidden className="size-4" />
                Create Coupon
              </button>
              <button
                type="button"
                onClick={handleLoadDemoCoupons}
                className={buttonClass("secondary", "md")}
              >
                <Sparkles aria-hidden className="size-4" />
                Load Demo Coupons
              </button>
            </div>
          </div>
        ) : visibleCoupons.length === 0 ? (
          <div className="mt-6 rounded-card border border-dashed border-line bg-canvas/40 px-6 py-10 text-center">
            <p className="text-sm font-medium text-ink">No coupons match your current filters.</p>
            <p className="mt-1 text-xs text-ink-3">
              Try clearing your search query or switching the status filter.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setStatusFilter("all");
              }}
              className={buttonClass("secondary", "sm", "mt-4")}
            >
              Reset filters
            </button>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="mt-5 hidden overflow-x-auto md:block">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-line text-xs font-semibold uppercase tracking-wide text-ink-3">
                    <th className="py-3 pr-4">Coupon Code</th>
                    <th className="py-3 pr-4">Discount</th>
                    <th className="py-3 pr-4">Description</th>
                    <th className="py-3 pr-4">Created On</th>
                    <th className="py-3 pr-4">Expiry Date</th>
                    <th className="py-3 pr-4">Status</th>
                    <th className="py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {visibleCoupons.map((coupon) => {
                    const isCopied = copiedId === coupon.id;
                    const createdKey = coupon.createdAt.slice(0, 10);
                    return (
                      <tr key={coupon.id} className="hover:bg-canvas/60">
                        <td className="py-3.5 pr-4 align-middle">
                          <div className="flex items-center gap-2">
                            <span className="rounded-control border border-line bg-canvas px-2.5 py-1 font-mono text-sm font-bold tracking-wider text-ink">
                              {coupon.code}
                            </span>
                            <button
                              type="button"
                              onClick={() => void handleCopyCoupon(coupon)}
                              aria-label={`Copy coupon code ${coupon.code}`}
                              title="Copy coupon code"
                              className="inline-flex size-8 items-center justify-center rounded-control border border-line bg-canvas text-ink-2 hover:bg-muted hover:text-ink"
                            >
                              {isCopied ? (
                                <Check aria-hidden className="size-3.5 text-success" />
                              ) : (
                                <Copy aria-hidden className="size-3.5" />
                              )}
                            </button>
                          </div>
                          {coupon.isDemo ? (
                            <span className="mt-1 inline-block text-[11px] font-medium text-ink-3">
                              Demo coupon
                            </span>
                          ) : null}
                        </td>

                        <td className="py-3.5 pr-4 align-middle font-display text-base font-bold tabular-nums text-accent-ink whitespace-nowrap">
                          {coupon.discountPercentage}%
                        </td>

                        <td className="max-w-xs py-3.5 pr-4 align-middle text-ink-2">
                          <p className="line-clamp-2 text-xs leading-relaxed">
                            {coupon.description || "—"}
                          </p>
                          {coupon.maxUses !== undefined ? (
                            <p className="mt-0.5 text-[11px] text-ink-3">
                              Limit: {coupon.maxUses} uses
                            </p>
                          ) : null}
                        </td>

                        <td className="py-3.5 pr-4 align-middle text-xs tabular-nums text-ink-2 whitespace-nowrap">
                          {formatDateKey(createdKey, "en")}
                        </td>

                        <td className="py-3.5 pr-4 align-middle text-xs tabular-nums text-ink-2 whitespace-nowrap">
                          <div>{formatDateKey(coupon.expiryDate, "en")}</div>
                          <div className="text-[11px] text-ink-3">
                            Starts {formatDateKey(coupon.startDate, "en")}
                          </div>
                        </td>

                        <td className="py-3.5 pr-4 align-middle">
                          <CouponStatusBadge coupon={coupon} todayKey={todayKey} />
                        </td>

                        <td className="py-3.5 align-middle text-right">
                          <div className="inline-flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => setViewingCoupon(coupon)}
                              aria-label={`View details for ${coupon.code}`}
                              title="View details"
                              className="inline-flex size-9 items-center justify-center rounded-control border border-line bg-canvas text-ink-2 hover:bg-muted hover:text-ink"
                            >
                              <Eye aria-hidden className="size-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setFormState({ open: true, mode: "edit", coupon })}
                              aria-label={`Edit coupon ${coupon.code}`}
                              title="Edit coupon"
                              className="inline-flex size-9 items-center justify-center rounded-control border border-line bg-canvas text-ink-2 hover:bg-muted hover:text-ink"
                            >
                              <Pencil aria-hidden className="size-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleToggleStatus(coupon)}
                              aria-label={
                                coupon.status === "active"
                                  ? `Deactivate coupon ${coupon.code}`
                                  : `Activate coupon ${coupon.code}`
                              }
                              title={coupon.status === "active" ? "Deactivate" : "Activate"}
                              className={cn(
                                "inline-flex h-9 items-center gap-1 rounded-control border px-2.5 text-xs font-semibold",
                                coupon.status === "active"
                                  ? "border-line bg-canvas text-ink-2 hover:bg-muted hover:text-ink"
                                  : "border-success/40 bg-success-surface text-success hover:opacity-90",
                              )}
                            >
                              <Power aria-hidden className="size-3.5" />
                              {coupon.status === "active" ? "Deactivate" : "Activate"}
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeletingCoupon(coupon)}
                              aria-label={`Delete coupon ${coupon.code}`}
                              title="Delete coupon"
                              className="inline-flex h-9 items-center gap-1 rounded-control border border-danger/30 bg-danger-surface px-2.5 text-xs font-semibold text-danger hover:opacity-90 cursor-pointer"
                            >
                              <Trash2 aria-hidden className="size-3.5" />
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Card List */}
            <ul className="mt-5 grid gap-3 md:hidden">
              {visibleCoupons.map((coupon) => {
                const isCopied = copiedId === coupon.id;
                const createdKey = coupon.createdAt.slice(0, 10);
                return (
                  <li
                    key={coupon.id}
                    className="rounded-card border border-line bg-canvas/70 p-4 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-control border border-line bg-raised px-2.5 py-1 font-mono text-sm font-bold tracking-wider text-ink">
                          {coupon.code}
                        </span>
                        <span className="font-display text-base font-bold text-accent-ink">
                          {coupon.discountPercentage}% OFF
                        </span>
                      </div>
                      <CouponStatusBadge coupon={coupon} todayKey={todayKey} />
                    </div>

                    {coupon.description ? (
                      <p className="text-xs leading-relaxed text-ink-2">{coupon.description}</p>
                    ) : null}

                    <dl className="grid grid-cols-2 gap-2 text-xs text-ink-2">
                      <div>
                        <dt className="text-ink-3">Created On</dt>
                        <dd className="mt-0.5 font-medium text-ink">
                          {formatDateKey(createdKey, "en")}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-ink-3">Expiry Date</dt>
                        <dd className="mt-0.5 font-medium text-ink">
                          {formatDateKey(coupon.expiryDate, "en")}
                        </dd>
                      </div>
                    </dl>

                    <div className="flex flex-wrap gap-2 border-t border-line pt-3">
                      <button
                        type="button"
                        onClick={() => void handleCopyCoupon(coupon)}
                        className={buttonClass("secondary", "sm")}
                      >
                        {isCopied ? (
                          <Check aria-hidden className="size-3.5 text-success" />
                        ) : (
                          <Copy aria-hidden className="size-3.5" />
                        )}
                        {isCopied ? "Copied" : "Copy"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setViewingCoupon(coupon)}
                        className={buttonClass("secondary", "sm")}
                      >
                        <Eye aria-hidden className="size-3.5" />
                        Details
                      </button>
                      <button
                        type="button"
                        onClick={() => setFormState({ open: true, mode: "edit", coupon })}
                        className={buttonClass("secondary", "sm")}
                      >
                        <Pencil aria-hidden className="size-3.5" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleStatus(coupon)}
                        className={buttonClass("secondary", "sm")}
                      >
                        <Power aria-hidden className="size-3.5" />
                        {coupon.status === "active" ? "Deactivate" : "Activate"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeletingCoupon(coupon)}
                        className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-control border border-danger/40 bg-danger-surface px-3 text-sm font-semibold text-danger"
                      >
                        <Trash2 aria-hidden className="size-3.5" />
                        Delete
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          </>
        )}

        <p className="mt-5 border-t border-line pt-3 text-xs text-ink-3">
          Coupons are stored in the backend database and validated globally for all accounts and
          guest bookings.
        </p>
      </div>

      {/* Create / Edit Coupon Modal */}
      {formState.open ? (
        <CouponFormModal
          key={formState.coupon?.id ?? "create"}
          mode={formState.mode}
          editingCoupon={formState.coupon}
          existingCoupons={coupons}
          onClose={() => setFormState({ open: false })}
          onSave={handleSaveCoupon}
          onDelete={(coupon) => {
            setFormState({ open: false });
            setDeletingCoupon(coupon);
          }}
          onNotify={showSuccess}
        />
      ) : null}

      {/* Details Modal */}
      {viewingCoupon ? (
        <CouponDetailsModal
          coupon={viewingCoupon}
          onClose={() => setViewingCoupon(null)}
          onEdit={(coupon) => setFormState({ open: true, mode: "edit", coupon })}
          onDelete={(coupon) => {
            setViewingCoupon(null);
            setDeletingCoupon(coupon);
          }}
          onNotify={showSuccess}
        />
      ) : null}

      {/* Delete Confirmation Dialog */}
      {deletingCoupon ? (
        <DeleteCouponDialog
          coupon={deletingCoupon}
          onCancel={() => setDeletingCoupon(null)}
          onConfirm={handleConfirmDelete}
        />
      ) : null}
    </section>
  );
}
