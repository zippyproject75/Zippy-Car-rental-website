import type { Coupon, CouponAdminStatus, CouponDraft } from "@/types/coupon";

export type AdminCouponsResult =
  | { ok: true; coupons: Coupon[] }
  | { ok: false; error: string; unavailable?: boolean };

export type AdminCouponMutationResult =
  | { ok: true; coupon: Coupon }
  | { ok: false; error: string; unavailable?: boolean };

export type AdminCouponDeleteResult =
  | { ok: true }
  | { ok: false; error: string; unavailable?: boolean };

export type PublicCouponValidationResult =
  | { valid: true; coupon: Coupon }
  | { valid: false; error: string; unavailable?: boolean };

async function readError(response: Response, fallback: string): Promise<string> {
  try {
    const body = (await response.json()) as { error?: string; message?: string };
    if (
      typeof body.message === "string" &&
      body.message.trim().length > 0 &&
      (!body.error || body.error === "Internal Server Error")
    ) {
      return body.message;
    }
    if (typeof body.error === "string" && body.error.trim().length > 0) {
      return body.error;
    }
  } catch {
    // Ignore non-JSON error responses
  }
  return fallback;
}

function buildCouponPayload(draft: CouponDraft, isDemo?: boolean) {
  const trimmedMaxUses = draft.maxUses.trim();
  const parsedMaxUses = trimmedMaxUses ? Number(trimmedMaxUses) : undefined;
  const trimmedDescription = draft.description.trim();
  return {
    code: draft.code.trim().toUpperCase(),
    discountPercentage: Number(draft.discountPercentage),
    ...(trimmedDescription ? { description: trimmedDescription } : {}),
    startDate: draft.startDate,
    expiryDate: draft.expiryDate,
    status: draft.status,
    ...(parsedMaxUses && Number.isInteger(parsedMaxUses) && parsedMaxUses > 0
      ? { maxUses: parsedMaxUses }
      : {}),
    ...(isDemo !== undefined ? { isDemo } : {}),
  };
}

export async function fetchAdminCoupons(): Promise<AdminCouponsResult> {
  try {
    const response = await fetch("/api/admin/coupons", {
      credentials: "include",
      cache: "no-store",
    });
    if (!response.ok) {
      return {
        ok: false,
        error: await readError(response, "Could not load coupons from backend."),
        unavailable: response.status === 404 || response.status >= 502,
      };
    }
    const payload = (await response.json()) as { coupons?: Coupon[] };
    return {
      ok: true,
      coupons: Array.isArray(payload.coupons) ? payload.coupons : [],
    };
  } catch {
    return { ok: false, error: "Could not reach backend server.", unavailable: true };
  }
}

export async function createAdminCoupon(
  draft: CouponDraft,
  options?: { isDemo?: boolean },
): Promise<AdminCouponMutationResult> {
  try {
    const response = await fetch("/api/admin/coupons", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(buildCouponPayload(draft, options?.isDemo)),
    });
    if (!response.ok) {
      return {
        ok: false,
        error: await readError(response, "Could not create coupon."),
        unavailable: response.status === 404 || response.status >= 502,
      };
    }
    const payload = (await response.json()) as { coupon?: Coupon };
    if (!payload.coupon) {
      return { ok: false, error: "Invalid coupon response from backend." };
    }
    return { ok: true, coupon: payload.coupon };
  } catch {
    return { ok: false, error: "Could not reach backend server.", unavailable: true };
  }
}

export async function updateAdminCoupon(
  id: string,
  draft: CouponDraft,
): Promise<AdminCouponMutationResult> {
  try {
    const response = await fetch(`/api/admin/coupons/${encodeURIComponent(id)}`, {
      method: "PUT",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(buildCouponPayload(draft)),
    });
    if (!response.ok) {
      return {
        ok: false,
        error: await readError(response, "Could not update coupon."),
        unavailable: response.status === 404 || response.status >= 502,
      };
    }
    const payload = (await response.json()) as { coupon?: Coupon };
    if (!payload.coupon) {
      return { ok: false, error: "Invalid coupon response from backend." };
    }
    return { ok: true, coupon: payload.coupon };
  } catch {
    return { ok: false, error: "Could not reach backend server.", unavailable: true };
  }
}

export async function updateAdminCouponStatus(
  id: string,
  status: CouponAdminStatus,
): Promise<AdminCouponMutationResult> {
  try {
    const response = await fetch(`/api/admin/coupons/${encodeURIComponent(id)}/status`, {
      method: "PATCH",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (!response.ok) {
      return {
        ok: false,
        error: await readError(response, "Could not update coupon status."),
        unavailable: response.status === 404 || response.status >= 502,
      };
    }
    const payload = (await response.json()) as { coupon?: Coupon };
    if (!payload.coupon) {
      return { ok: false, error: "Invalid coupon response from backend." };
    }
    return { ok: true, coupon: payload.coupon };
  } catch {
    return { ok: false, error: "Could not reach backend server.", unavailable: true };
  }
}

export async function deleteAdminCoupon(id: string): Promise<AdminCouponDeleteResult> {
  try {
    const response = await fetch(`/api/admin/coupons/${encodeURIComponent(id)}`, {
      method: "DELETE",
      credentials: "include",
    });
    if (!response.ok && response.status !== 204) {
      return {
        ok: false,
        error: await readError(response, "Could not delete coupon."),
        unavailable: response.status === 404 || response.status >= 502,
      };
    }
    return { ok: true };
  } catch {
    return { ok: false, error: "Could not reach backend server.", unavailable: true };
  }
}

export async function validatePublicCouponCode(
  code: string,
): Promise<PublicCouponValidationResult> {
  try {
    const response = await fetch(
      `/api/public/coupons/validate?code=${encodeURIComponent(code)}`,
      { cache: "no-store" },
    );
    if (response.status === 502 || response.status === 503 || response.status === 504) {
      return { valid: false, error: "Coupon service unreachable.", unavailable: true };
    }
    const payload = (await response.json().catch(() => null)) as
      | { valid?: boolean; coupon?: Coupon; error?: string }
      | null;
    if (response.ok && payload?.valid && payload.coupon) {
      return { valid: true, coupon: payload.coupon };
    }
    if (response.status === 404 && !payload) {
      return { valid: false, error: "Coupon service unavailable.", unavailable: true };
    }
    return {
      valid: false,
      error: payload?.error ?? "Invalid coupon code. Please check and try again.",
    };
  } catch {
    return { valid: false, error: "Coupon service unreachable.", unavailable: true };
  }
}
